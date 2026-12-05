const viewer = document.querySelector('#viewer');
const stage = document.querySelector('#viewerStage');
const count = document.querySelector('#viewerCount');
const viewerStatus = document.querySelector('#viewerStatus');
const closeButton = document.querySelector('#closeViewer');
const PHOTO_SELECTION = [3, 8, 9, 10, 15, 22];
const WECHAT = 'OuO1511';
let collection = { photo: [], video: [] };
let currentKind = null;
let currentIndex = 0;
let returnFocus = null;
let touchOrigin = null;

// 旧视频登记只补充元数据，播放文件和排序以 portfolio.json 为准。
function mergeVideoMetadata(portfolio, metadata) {
  const registered = new Map(metadata.map(item => [item.title, item]));
  return portfolio.map(item => item.kind === 'video' ? { ...registered.get(item.title), ...item } : item);
}

function imageVariant(asset, width) {
  return asset.variants.find(variant => variant.width >= width) || asset.variants.at(-1);
}

// cover 的实际画面可能比画框宽；按画框和素材比例选副本，避免竖高框放大横图。
function syncImageSize(image) {
  const sourceWidth = Number(image.getAttribute('width'));
  const sourceHeight = Number(image.getAttribute('height'));
  if (getComputedStyle(image).objectFit !== 'cover' || !sourceWidth || !sourceHeight) return;
  const width = Math.ceil(Math.max(image.clientWidth, image.clientHeight * sourceWidth / sourceHeight));
  if (width > 0 && image.sizes !== `${width}px`) image.sizes = `${width}px`;
}

const responsiveImages = document.querySelectorAll('img[data-source="client"][srcset]');
const imageSizeObserver = new ResizeObserver(entries => entries.forEach(entry => syncImageSize(entry.target)));
responsiveImages.forEach(image => {
  syncImageSize(image);
  imageSizeObserver.observe(image);
});

function updateGallery(kind, indices) {
  const links = document.querySelectorAll(`[data-gallery="${kind}"] > a`);
  links.forEach((link, position) => {
    const index = indices[position];
    const item = collection[kind][index];
    if (!item) return;
    const image = link.querySelector('img');
    const variant = imageVariant(item.web, 800);
    link.dataset.viewIndex = String(index);
    link.href = kind === 'photo' ? imageVariant(item.web, 1280).file : item.file;
    link.setAttribute('aria-label', `${kind === 'photo' ? '查看照片' : '播放视频'} ${index + 1}`);
    // 候选来自既有网页副本；cover 再根据实际画框计算需要的画面宽度。
    image.srcset = item.web.variants.map(candidate => `${candidate.file} ${candidate.width}w`).join(', ');
    image.src = variant.file;
    image.width = variant.width;
    image.height = variant.height;
    syncImageSize(image);
  });
}

async function loadPortfolio() {
  const [portfolioResponse, metadataResponse, webResponse] = await Promise.all([
    fetch('portfolio.json'), fetch('videos.json'), fetch('media-web.json')
  ]);
  if (!portfolioResponse.ok || !metadataResponse.ok || !webResponse.ok) throw new Error('作品登记读取失败');
  const [portfolio, metadata, web] = await Promise.all([portfolioResponse.json(), metadataResponse.json(), webResponse.json()]);
  const items = mergeVideoMetadata(portfolio, Array.isArray(metadata) ? metadata : metadata.videos || []);
  for (const item of items) {
    const asset = web.assets[item.kind === 'photo' ? item.file : item.poster];
    if (!asset?.variants?.length) throw new Error(`缺少网页副本：${item.file}`);
    collection[item.kind].push({ ...item, web: asset });
  }
  document.querySelector('[data-portfolio-count]').textContent = `${collection.photo.length} 张照片、${collection.video.length} 条视频，均为本人作品。`;
  updateGallery('photo', PHOTO_SELECTION);
  updateGallery('video', [0, 1, 2, 3]);
  document.documentElement.dataset.portfolioReady = 'true';
  return collection;
}

function stopMedia() {
  touchOrigin = null;
  const video = stage.querySelector('video');
  if (video) {
    video.pause();
    video.removeAttribute('src');
    video.load();
  }
  stage.replaceChildren();
}

function renderMedia() {
  stopMedia();
  viewerStatus.textContent = '';
  const item = collection[currentKind][currentIndex];
  count.textContent = `${currentKind === 'photo' ? '照片作品' : '视频作品'} ${currentIndex + 1} / ${collection[currentKind].length}`;
  const media = document.createElement(currentKind === 'photo' ? 'img' : 'video');
  const failed = () => {
    if (!media.isConnected) return;
    viewerStatus.textContent = '作品加载失败，请重试。';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'btn btn--secondary viewer__retry';
    retry.textContent = '重新加载作品';
    retry.addEventListener('click', renderMedia, { once: true });
    stage.replaceChildren(retry);
  };
  media.addEventListener('error', failed, { once: true });
  if (currentKind === 'photo') {
    media.alt = `梁昌茂现场摄影作品，第 ${currentIndex + 1} 张`;
    media.src = imageVariant(item.web, 1280).file;
  } else {
    media.controls = true;
    media.playsInline = true;
    media.preload = 'metadata';
    media.setAttribute('aria-label', '现场视频作品');
    media.poster = imageVariant(item.web, 800).file;
    media.src = item.file;
  }
  stage.append(media);
  // 点击后才加载视频；省流量时等用户按播放，不提前请求视频。
  if (currentKind === 'video' && !navigator.connection?.saveData) media.play().catch(() => {});
}

function openViewer(kind, index, trigger) {
  if (!collection[kind]?.[index]) return false;
  currentKind = kind;
  currentIndex = index;
  returnFocus = trigger;
  if (!viewer.open) viewer.showModal();
  renderMedia();
  closeButton.focus({ preventScroll: true });
  return true;
}

function showAdjacentMedia(step) {
  const items = collection[currentKind];
  if (!viewer.open || !items?.length) return;
  currentIndex = (currentIndex + step + items.length) % items.length;
  renderMedia();
}

function closeViewer() { viewer.close(); }

document.querySelectorAll('[data-view-kind]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    // 数据暂时不可用时保留媒体链接本身的访问能力。
    if (openViewer(link.dataset.viewKind, Number(link.dataset.viewIndex), link)) event.preventDefault();
  });
});
closeButton.addEventListener('click', closeViewer);
document.querySelector('#previousMedia').addEventListener('click', () => showAdjacentMedia(-1));
document.querySelector('#nextMedia').addEventListener('click', () => showAdjacentMedia(1));
viewer.addEventListener('close', () => {
  stopMedia();
  currentKind = null;
  returnFocus?.focus({ preventScroll: true });
});
viewer.addEventListener('keydown', event => {
  // 让视频自己的进度、音量方向键保持原生行为。
  if (event.target.matches('video')) return;
  const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
  if (step) { event.preventDefault(); showAdjacentMedia(step); }
});
stage.addEventListener('touchstart', event => {
  touchOrigin = null;
  if (event.target.closest('button')) return;
  // 视频画面继续支持原有上下左右切换；底部原生进度与音量控制区域不触发切片。
  const video = event.target.closest('video');
  if (video && event.changedTouches[0].clientY >= video.getBoundingClientRect().bottom - 64) return;
  touchOrigin = { x: event.changedTouches[0].clientX, y: event.changedTouches[0].clientY };
}, { passive: true });
stage.addEventListener('touchend', event => {
  if (!touchOrigin) return;
  const dx = event.changedTouches[0].clientX - touchOrigin.x;
  const dy = event.changedTouches[0].clientY - touchOrigin.y;
  touchOrigin = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 55) return;
  showAdjacentMedia((Math.abs(dx) >= Math.abs(dy) ? dx : dy) < 0 ? 1 : -1);
}, { passive: true });
stage.addEventListener('touchcancel', () => { touchOrigin = null; });

async function copyWechat() {
  const status = document.querySelector('#copyStatus');
  try {
    await navigator.clipboard.writeText(WECHAT);
    status.textContent = '已复制微信号，请到微信添加。';
  } catch {
    status.textContent = '暂时无法复制，请长按微信号复制。';
    const range = document.createRange();
    range.selectNodeContents(document.querySelector('#wechat'));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }
}
document.querySelector('#copyWechat').addEventListener('click', copyWechat);

// 当前段落沿用系统的下划线状态，不另加导航动效或滚动控制。
function trackCurrentSection() {
  const links = [...document.querySelectorAll('.nav__links > .nav__item > .nav__link')];
  const targets = links.map(link => document.querySelector(link.getAttribute('href')));
  const mark = () => {
    const line = innerHeight * 0.35;
    const index = targets.findIndex(target => {
      const rect = target.getBoundingClientRect();
      return rect.top <= line && rect.bottom > line;
    });
    links.forEach((link, position) => {
      if (position === index) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  };
  let queued = false;
  addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; mark(); });
  }, { passive: true });
  addEventListener('resize', mark);
  mark();
}

function localizeMenu() {
  const toggle = document.querySelector('.nav__toggle');
  const label = () => { toggle.setAttribute('aria-label', toggle.getAttribute('aria-expanded') === 'true' ? '关闭导航' : '打开导航'); };
  new MutationObserver(label).observe(toggle, { attributes: true, attributeFilter: ['aria-expanded'] });
  label();
  document.querySelectorAll('.nav__expand').forEach(button => button.setAttribute('aria-label', '展开摄影服务链接'));
}
const initializePage = () => { trackCurrentSection(); localizeMenu(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initializePage, { once: true });
else initializePage();

loadPortfolio().catch(error => {
  document.documentElement.dataset.portfolioReady = 'false';
  console.error('作品集读取失败，精选媒体仍可直接打开。', error);
});
