GATE: PASS

交付时间：2026-12-05 20:05 Asia/Shanghai。执行端：Codex。状态：页面剩余修复与核验已交卷，R2 发信失败，等待王姐独立复核；本报告不代替验收结论。

分支：`Dylan-1107/codex-redesign`。页面实现提交：`7ae6a7b`；截图与亲看记录提交：`bb9ba2c`。交付文档、原始 gate 结果和发信回执随后提交到同一分支，最终提交以该分支 HEAD 为准。没有操作或合并 main。

**这次收尾改了什么**

沿用今早的页面、发牌和架构。给已有网页副本补全 `srcset/sizes`、低于首屏的 lazy/async；JSON 更新候选集后，按真实画框计算 cover 所需宽度 `max(画框宽, 画框高×素材宽高比)`，画框变化时重算。这样手机不再固定下载大副本，窄高画框也有足够像素。查看器继续使用 1280 宽网页副本。未重新生成或改动任何照片原图、海报原件、视频、登记 JSON、kit 或检查器。

`docs/COPY.md` 已同步页脚定稿，只保留“活动日期 / 想在哪天拍”和“活动地点 / 准备在哪里拍”。

**正式 gate 与预算**

唯一一次正式调用：

```powershell
node D:/muse/taste-skill/skills/taste-skill/scripts/gate.mjs index.html --profile .taste-skill/gate/chrome-resumed
```

原 `build.json` 预算为 3，未重新 start、new 或修改预算。第一次正式调用直接 PASS。原版工具在 PASS 分支先返回，因此 `gate.json` 自记 `round: 0`、`max: 3`、`status: pass`；manual history 只有本次调用。这些字段原样保留，没有人工改成 1。原版工具自动将标记改名为 `build.done.json`。

正式 gate 检查 1440/390、320 溢出、copy、kit 与检查器规避等；它不覆盖完整五档检查、慢网全流程或 perf。其 0 个 open FAIL、2 条 WAIVED、6 条非阻塞 WARN，不能代替下述五档结果。完整 stdout 见 [gate-round-1.txt](../evidence/after/gate-round-1.txt)，状态见 [.taste-skill/gate.json](../.taste-skill/gate.json)，原始浏览器报告及裁图见 [.taste-skill/gate/consistency](../.taste-skill/gate/consistency)。本文末尾逐字收录 stdout。

**仍保留的 FAIL：1 条，未 waiver**

五档完整 consistency 结果为 **1 FAIL / 18 WARN**，不是全部通过。原文：[consistency-cover.txt](../evidence/after/consistency-cover.txt)，逐项 JSON：[report.json](../.taste-skill/consistency-cover/report.json)。唯一 FAIL 在 768×1024：

```text
FAIL button-styles   footer.footer.closing > div.wrap > div.closing__cta.close--type > a.btn.btn--primary  "联系摄影师"
one button style (soft, fill #256f82) in 2 heights: 44, 64px ("联系摄影师" 64px, "联系摄影师" 44px)
```

原版 `assets/system.css:1017` 规定 close-type 大按钮在 640 以上为 `min(50%, 640px)`；768 档容器 672，按钮为 336×64。原版 `consistency.mjs:10907` 的唯一大按钮豁免要求宽度至少 `min(360, 0.85×viewport)`，这里是 360，因而没有把 336 宽的原版大按钮识别为允许的大尺寸。该冲突未通过修改 kit、检查器、版式或新增 waiver 掩盖。请王姐复核取舍；正式 gate 不测 768，因此没有收录此项。裁图：[768-03-button-styles.jpg](../.taste-skill/consistency-cover/768-03-button-styles.jpg)。

**两条精确 waiver**

沿用今早的 [.taste-skill/waivers.json](../.taste-skill/waivers.json)，未增加；正式 gate 已逐条打印 WAIVED。

| check | target | 原因与边界 |
|---|---|---|
| hero-lines | `section.hero h1` | 定稿标题“夜店摄影师／梁昌茂”为 8 个汉字，五档均为 2 行。检查器替换为 45 个中文字符后，1440 为 7 行、390 为 6 行。原版 gate 的 hero-lines 说明允许定稿标题真实合格后精确豁免。 |
| hero-maxchars | `section.hero.hero--split` | 390 定稿 hero 为 844px，照片结束于 820px；仅替换成 45 字后长到 895px。只豁免该压力测试结果，未缩字、隐藏内容或关闭 stress。 |

五档 layout 仍按默认压力测试运行，退出码为 1；原文 [layout-resumed.txt](../evidence/after/layout-resumed.txt)。1440 的 hero-lines、390 的 hero-lines/hero-maxchars 原始发现保留，1024/820/768 无发现。真实标题和真实段高均合格。

**本次最终检查读数**

| 检查 | 结果 | 证据 |
|---|---|---|
| 页面 copy-lint | 0 FAIL / 0 WARN | [copy-resumed.txt](../evidence/after/copy-resumed.txt) |
| COPY 文案草稿 | 0 FAIL / 0 WARN | [copy-draft-resumed.txt](../evidence/after/copy-draft-resumed.txt) |
| 1440 完整 consistency | 0 FAIL / 6 WARN | [consistency-cover.txt](../evidence/after/consistency-cover.txt) |
| 1024 完整 consistency | 0 FAIL / 3 WARN | 同上 |
| 820 完整 consistency | 0 FAIL / 3 WARN | 同上 |
| 768 完整 consistency | 1 FAIL / 3 WARN | 同上；原版按钮阈值冲突 |
| 390 完整 consistency | 0 FAIL / 3 WARN | 同上；含慢网 WARN |
| 320 溢出、碰撞与触摸目标检查 | 0 FAIL | 同上 |
| 原版 perf，1440/390 | `SUMMARY index.html: 0 FAIL, 0 WARN  -> PASS` | [perf-cover.txt](../evidence/after/perf-cover.txt)、[JSON](../evidence/after/perf-cover.json) |
| 浏览器功能，1440 | 9 PASS / 0 FAIL | [interactions.json](../evidence/after/interactions.json) |
| 浏览器功能，390 | 10 PASS / 0 FAIL | 同上 |
| 原照片、海报 SHA-256 | 39/39 一致，0 mismatch | [asset-verification.json](../evidence/asset-verification.json) |
| 登记、网页副本、kit、分支 | 25 照片 / 14 视频；103 副本；13 原版 kit；0 问题 | [integrity.json](../evidence/after/integrity.json) |

perf：1440 总传输 778.2 KiB、图片 572 KiB、35 请求；390 总传输 425.3 KiB、图片 219.5 KiB、33 请求。两档 oversized、below-fold 未 lazy、broken requests 均为 0，CLS 均为 0。LCP 为本机 CPU/SwiftShader 三次读数的中位数 72/64ms，只能作本机相对检查，不能宣称公网或实体设备性能。

功能覆盖：JSON 与前四视频顺序；25/25 照片真实解码及双向循环；14/14 视频有效帧、首条静音真实播放进度；关闭停止和返回触发链接焦点；照片/视频切换事件；视频底部原生控件区不误切；手机导航与锚点；作品首次 503 后重试；JSON 503 时保留静态媒体入口；复制成功/失败提示。

本次增加独立 Image 解码 `currentSrc`，直接读实际文件像素，避免 srcset 的 naturalWidth 密度校正影响判断。13/13 首页图片都使用网页副本；实际文件像素相对画框的最大放大系数为桌面 0.79、手机 0.96，均小于 1；手机同时满足原版 perf 的尺寸阈值。

**所有历史 FAIL 与修复状态**

原始失败没有删除或覆盖为成功结果。相同规则在多个尺寸、多个作品上重复出现，下面按规则列全；具体每条 selector、消息与裁图均保存在对应原始 stdout/JSON。

| 阶段 | 原始 FAIL | 当前状态和原始证据 |
|---|---|---|
| 首轮完整 consistency | 35：card-layout×11、section-gaps×2、photo-upscale×11、empty-area×2、section-height×5、one-section×3、button-styles×1；另 21 WARN | 前六类已修；button-styles 仍保留。 [consistency-first.txt](../evidence/after/consistency-first.txt)、[原 JSON](../.taste-skill/consistency/report.json) |
| 中间 quick 修复检查 | 0 FAIL / 8 WARN | 仅 1440/390 的中间检查，不替代后续完整结果。[consistency-fix.txt](../evidence/after/consistency-fix.txt) |
| 今早后续完整 consistency | 2：768 button-styles、390 footer section-height；另 16 WARN | 390 页脚删第三条重复提示后，同法复验通过；768 保留。[consistency-final.txt](../evidence/after/consistency-final.txt) |
| 今早 perf | 1：390 oversized images=12；另 2 WARN | 本次同法修复，最终 0 FAIL/0 WARN。[perf.txt](../evidence/after/perf.txt)、[原 JSON](../evidence/after/perf.json) |
| 本次仅按栏宽选择副本 | perf 0 FAIL/0 WARN，但完整 consistency 18 FAIL：photo-upscale×17、button-styles×1；另 17 WARN | 17 项 cover 所需高度像素不足已修；768 保留。没有只引用 perf PASS 隐去一致性失败。[perf-resumed.txt](../evidence/after/perf-resumed.txt)、[consistency-resumed.txt](../evidence/after/consistency-resumed.txt)、[原 JSON](../.taste-skill/consistency-resumed/report.json) |
| 本次按画框计算副本 | 完整 consistency 1 FAIL / 18 WARN；perf 0 FAIL / 0 WARN | 最终结果；唯一 FAIL 为上述 768 button-styles。[consistency-cover.txt](../evidence/after/consistency-cover.txt) |
| 早期 layout | edge-left、edge-right，以及 hero-lines、hero-maxchars | 网格列线已修；压力测试两类按上述精确 waiver 公开。[layout-check.txt](../evidence/after/layout-check.txt)、[今早复验](../evidence/after/layout-final.txt)、[本次复验](../evidence/after/layout-resumed.txt) |
| 初版功能工具 | 1440、390 各 5 FAIL：方向键/手势与 JSON 分支的 `win is not a constructor`、播放未获用户激活、复制失败未选中、作品失败提示超时 | 初版原样保留；工具修正后重新运行真实页面，最终为 9/10 PASS、均 0 FAIL。播放测试明确静音、剪贴板明确模拟，不当成实体操作。[interactions-first.json](../evidence/after/interactions-first.json)、[最终 JSON](../evidence/after/interactions.json) |

早期 Python 缺 tzdata 的执行错误及 git 未配置身份的提交失败，也已在 UPDATE_LOG 的 07:39/07:51 条目留档；后续使用标准库北京时间偏移和本仓已有身份完成，不改测试配置绕过。

**保留 WARN 的逐类说明**

完整五档共 18 条：

- scroll-reveal×5：发生在发牌的 picture-develops moment 内，原版动效要求；完整 reduced-motion 检查通过。
- copy-headline×2：中文标题已明确含类别与姓名，检查器的词数/类别识别仍给 WARN；独立 copy-lint 为 0 WARN。
- photo-set×5：真实不同场次的灯光与色调不同；保留作品原色，未为消 WARN 改原图或统一调色。
- skip-link×1：首个 Tab 目标确为中文“跳到正文”，href 为正文入口；检查器未识别中文名称。
- action-repeat×2：1440/1024 的导航和 hero 各一个“联系摄影师”；未在首屏额外放第三个。
- empty-area×2：820 页脚空白约 50%、768 约 40%，仍为 WARN。沿用 close-type/space，未编造额外业务内容填充；请王姐复核观感。
- empty-visual×1：390 在 1.6Mbit/s 慢网，从菜单直接跳联系段后 1 秒，35KB 的 media-19-800.webp 仍未绘出。正常截图和解码通过，慢网直跳体验仍有这一限制；未声称所有网络下无空白。原裁图：[390-slow-01-empty-visual.jpg](../.taste-skill/consistency-cover/390-slow-01-empty-visual.jpg)。

正式 gate 的 6 条 WARN 是其自身 1440/390 quick 检查的汇总，完整原文随 stdout 保留，不与完整五档的 18 条混写。

**截图和亲看范围**

| 视口 | 完整页面 | 实际尺寸 |
|---|---|---|
| 1440×900 | [1440.png](../evidence/after/1440.png) | 1440×5400，6 屏 |
| 1024×768 | [1024.png](../evidence/after/1024.png) | 1024×4608，6 屏 |
| 820×1180 | [820.png](../evidence/after/820.png) | 820×7080，6 屏 |
| 768×1024 | [768.png](../evidence/after/768.png) | 768×6144，6 屏 |
| 390×844 | [390.png](../evidence/after/390.png) | 390×6752，8 屏 |

完工信要求的绝对路径：

- `D:\muse\Orca\nightclub-photographer-site\codex-redesign\evidence\after\1440.png`
- `D:\muse\Orca\nightclub-photographer-site\codex-redesign\evidence\after\390.png`

本次已亲看新的五档整图；1024/768 的首屏、服务、照片、视频、联系段按可读尺寸查看；390 的 [八个分段](../evidence/after/tiles) 逐张查看，包括两屏照片、两屏视频、联系与页脚；另看 1440 服务与页脚分段。未见文字溢出、遮挡或未绘出的照片。平板三列照片的 cover 裁切沿用现有版式；完整作品在查看器可达。视频海报 contain，保留原画面与原海报自带黑边。

分段与位置：[sections.json](../evidence/after/tiles/sections.json)；平板逐段原图：[evidence/layout-resumed](../evidence/layout-resumed)。`share.jpg` 为本次 1440 hero tile 的副本。

**检查边界**

使用 taste-skill 原版无窗口 Chrome 脚本，一次一个浏览器；规范仓库固定 v2.5.1 / f6b7657，kit 哈希一致。未改 checker、未识别自动化环境、未重发牌、未重新整体重构。

方向键、照片与视频触摸为合成事件，只证明事件处理；原生 dialog 取消通过 requestClose，未逐项用实体键盘按 Esc；剪贴板成功/失败两分支为模拟系统 API。首条视频静音真实播放，不等于所有设备带声自动播放成功。未验实体手机、iOS/Safari、其他浏览器、设备高 DPR、真实系统剪贴板、微信添加、正式域名分享卡片、生产部署或公网弱网性能。没有提交任何表单或实际向微信发消息。正式 gate quick 不覆盖的交互项由上述完整 consistency 与功能工具补充，仍受这些边界限制。

**事实、假设与待主人补的素材**

checker 的 assumed 为 PASS；页面 `data-assumed` 为 0。事实仅使用现站/任务确认的梁昌茂、夜店摄影师、五类服务场景、三类影像服务、微信 OuO1511，以及真实登记的 25/14 数量。没有编造客户、评价、价格、城市、档期、交付时限、奖项、邮箱或电话；没有新造品牌名，因此无需品牌名检索。没有表单及 `.example` 联系地址。

照片和视频全部来自 `assets/photos`、`assets/thumbs`、`assets/videos_compressed` 及原 JSON 登记，未用图库图、AI 图或占位图冒充。首页九张照片、四张视频海报均为真实来源，全部 25/14 可在查看器访问；视频前四保持 v14、v01、v07、v03。103 网页副本映射在 `media-web.json`；生成/只读核验工具为 `scripts/prepare_assets.py`。没有等待替换的客户素材槽位。

需要主人确认：正式域名未知，未加 canonical；OG 图片为相对路径 `share.jpg`，部署后需确认绝对访问与分享表现。微信二维码未提供，页面未伪造二维码，非现有功能的必需材料。照片、海报、视频已齐，无必须补拍或补交的作品。服务城市、档期、价格等继续不填写，只有主人决定补充时才更新。

发牌保持：service / other；split；putty-black-teal（暖石色中性观看背景、蓝绿色操作）；Host Grotesk，中文由设备中文无衬线字体补足；nav-centre、footer-columns、close-type、space、solid、stack、picture-develops；无 grounds/effect/scene。Voice：facts-only，具体、直接、口语；copy-lint 无保留 WARN。首轮审计、随机记录及先行设计见 [AUDIT.md](AUDIT.md)、[REDESIGN_PLAN.md](REDESIGN_PLAN.md)、[COPY.md](COPY.md)。

**交卷与通知**

**发信失败。** 已先将交付文档、截图、原始结果和核对工具提交推送，发信前核验本地与远端均为 `2a0a16520914df9cf5a5f160a9713853c8dfff9e`、工作树干净。随后使用 `D:\muse\zcode-letters\notify.cmd`，任务“夜店摄影师作品集站 tasteskill 2.5.1 重构”、状态 `done` 发送；首次失败后按说明原样重试一次，两次均退出 1，均为 `UnicodeEncodeError: 'ascii' codec can't encode characters in position 57-65: ordinal not in range(128)`。失败发生在工具的 HTTP 请求字符串 ASCII 编码阶段，没有收到 `letter sent: … (HTTP 200)`，未确认送达。

两次原始输出保存在 [letter-receipt.txt](../evidence/after/letter-receipt.txt)；未送达的完整正文在 [letter-body.txt](../evidence/after/letter-body.txt)，含分支、交付提交、GATE 原文结论、两张绝对截图路径、假设/待补素材和检查边界。信箱 [LETTER.md](D:/muse/zcode-letters/LETTER.md) 明确要求：“发送失败：原样重试一次。还失败，就在交卷回复里标「发信失败」并照常交付，不要改脚本、不要找别的发送路径。”因此停止重试，未改信箱工具、凭据或发送通道。该发送故障与页面 gate 结果分开记录，王姐尚未独立验收。

发信前与收尾提交后复用 `scripts/verify_remote.ps1`；核对 JSON 留在 `.taste-skill/tmp/remote-before-letter.json` 和 `.taste-skill/tmp/remote-final.json`。这些本地读数按项目既有规则忽略，避免将核对自身制造为新的脏工作树；报告中的完整提交号可直接与 GitHub 分支核对。

还没合并

**正式 gate stdout 原文**

```text
gate: checking index.html (service); this takes a few minutes on a CPU Chrome
gate: no open FAIL
  WAIVED hero-lines section.hero h1: 本页定稿中文标题为“夜店摄影师／梁昌茂”，8 个汉字，在 1440、1024、820、768、390 五档真实截图均为 2 行。检查器把标题扩成 45 个中文字符才出现 6–8 行；gate.mjs 的 hero-lines 修复说明明确允许最终标题确定且实际合格时逐项豁免。未缩字、隐藏或修改检查器。
  WAIVED hero-maxchars section.hero.hero--split section.hero.hero--split "夜店摄影师梁昌茂 为夜店 酒吧与现场活动拍摄照片 制作活动: 390x844 下真实标题 8 个汉字为 2 行，hero 实测 844px、照片完整结束在 820px。只有检查器替换为 45 个中文字符后才长到 895px；该替换稿不是页面内容，所有真实五档尺寸均整屏，因此只豁免这一个中文压力测试结果。
  6 WARN (not blocking), first: scroll-reveal section#services > div.wrap.grid > figur; copy-headline h1#hero-h "夜店摄影师 梁昌茂"; photo-set div.gallery-group.group:nth-of-type(2) >; skip-link header.nav.nav--centre > div.wrap.nav__b; action-repeat header.nav.nav--centre > div.wrap.nav__b
GATE: PASS
```

