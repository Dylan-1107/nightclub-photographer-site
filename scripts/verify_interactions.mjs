// 复用原版 shoot.mjs 的单浏览器核验；不改页面、kit 或检查器。
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skill = path.resolve(root, '../../../taste-skill/skills/taste-skill');
const output = path.join(root, 'evidence/after');
fs.mkdirSync(output, { recursive: true });
const results = [];
const errors = [];
const attempts = new Map();
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.mp4': 'video/mp4' };
let reported = null;
let hold = [];
const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (request.method === 'POST' && url.pathname === '/__result') {
    let body = '';
    for await (const chunk of request) {
      body += chunk;
      if (body.length > 100000) { response.writeHead(413).end(); return; }
    }
    try {
      reported = JSON.parse(body);
      results.push(reported);
      response.writeHead(200).end('saved');
      for (const waiting of hold) waiting.writeHead(204).end();
      hold = [];
    } catch { response.writeHead(400).end(); }
    return;
  }
  if (url.pathname === '/__hold') { hold.push(response); return; }
  if (request.method !== 'GET') { response.writeHead(405).end(); return; }
  const fixture = url.pathname.match(/^\/fixtures\/(data-error|media-error)\//)?.[1];
  let pathname = decodeURIComponent(url.pathname.replace(/^\/fixtures\/(data-error|media-error)\//, '/'));
  if (pathname === '/') pathname = '/scripts/verify-interactions.html';
  if (fixture === 'data-error' && pathname === '/portfolio.json') { response.writeHead(503).end('test data failure'); return; }
  if (fixture === 'media-error' && pathname === '/assets/web/media-04-1280.webp') {
    const key = url.pathname;
    const count = attempts.get(key) || 0;
    attempts.set(key, count + 1);
    if (count === 0) { response.writeHead(503).end('test media failure'); return; }
  }
  const file = path.resolve(root, '.' + pathname);
  const relative = path.relative(root, file);
  if (relative.startsWith('..') || path.isAbsolute(relative) || relative.split(path.sep).some(part => part.startsWith('.')) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    response.writeHead(404).end(); return;
  }
  const size = fs.statSync(file).size;
  const range = request.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
  const headers = { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes' };
  if (range) {
    const start = Number(range[1]), end = Math.min(Number(range[2] || size - 1), size - 1);
    if (start >= size || start > end) { response.writeHead(416).end(); return; }
    response.writeHead(206, { ...headers, 'Content-Length': end - start + 1, 'Content-Range': `bytes ${start}-${end}/${size}` });
    fs.createReadStream(file, { start, end }).pipe(response);
  } else {
    response.writeHead(200, { ...headers, 'Content-Length': size });
    fs.createReadStream(file).pipe(response);
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
try {
  for (const width of [1440, 390]) {
    reported = null;
    attempts.clear();
    const log = [];
    const child = spawn(process.execPath, [path.join(skill, 'scripts/shoot.mjs'), '--url', `http://127.0.0.1:${port}/?width=${width}`, '--w', String(width), '--out', path.join(output, `functions-${width}.png`), '--profile', path.join(root, `.taste-skill/chrome-functions-${width}`), '--no-tiles'], { cwd: root, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    child.stdout.on('data', chunk => log.push(chunk.toString()));
    child.stderr.on('data', chunk => log.push(chunk.toString()));
    const code = await new Promise(resolve => child.on('close', resolve));
    fs.writeFileSync(path.join(output, `functions-${width}.txt`), log.join(''));
    if (code || !reported) errors.push(`${width}: shoot exit ${code}; browser report ${reported ? 'received' : 'missing'}`);
    console.log(`${width}: ${reported?.checks?.filter(check => check.pass).length || 0} PASS, ${reported?.checks?.filter(check => !check.pass).length || 0} FAIL; screenshot exit ${code}`);
  }
} finally {
  for (const waiting of hold) waiting.writeHead(204).end();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
const result = { checkedAt: new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Shanghai' }) + ' +08:00', browser: '原版 taste-skill shoot.mjs，单实例无窗口 Chrome', results, errors };
fs.writeFileSync(path.join(output, 'interactions.json'), JSON.stringify(result, null, 2) + '\n');
if (errors.length || results.some(result => result.checks.some(check => !check.pass))) process.exitCode = 1;
