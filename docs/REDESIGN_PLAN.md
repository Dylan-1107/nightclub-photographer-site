service
发牌：hero split；palette putty-black-teal；type host；nav-centre；footer-columns；close-type；rhythm space；buttons solid；mark stack；moment picture-develops；无 grounds/effect/scene。暖石色留出中性观看背景，蓝绿色只用于操作，作品自身的现场灯光保持原色。首个 trade photography 无此枚举，未产生牌面；改用规范支持的 studio，取首张配色、首张字体。nav-mega recipe 适用 6–12 功能页，本页仅四个入口；从其余允许项重新随机发牌得 nav-centre（evidence/deal-nav-replacement.txt）。

时间：2026-12-05 07:43 Asia/Shanghai
分支：Dylan-1107/codex-redesign
规范：D:/muse/taste-skill，v2.5.1，f6b7657（脱离 HEAD 固定版本）。

使用说明（先于实现）

访客打开静态网站，首屏看见梁昌茂的夜店摄影服务和一张真实作品。点击“联系摄影师”到微信联系区域，看到 OuO1511，可复制微信号，再自行到微信联系。点击照片放大；点击视频才加载、播放压缩视频；左右按钮、方向键和上下左右滑动切换，Esc 关闭后回到原先作品。不自动发送消息。

维护者仍编辑 portfolio.json 与 videos.json。portfolio.json 的次序为展示与查看器次序；videos.json 只补充同名视频的登记元数据，优先播放 portfolio.json 登记的压缩文件。运行 python scripts/prepare_assets.py 生成独立网页副本与 media-web.json，不改 photos、thumbs、videos_compressed 原文件。静态首页预渲染精选作品，app.js 从数据加载完整作品集，脚本关闭时仍可打开精选媒体。

设计草图

- hero，摄影服务与姓名，联系表 01 的真实现场人物摄影，use，1440/平板/390 均 1 屏。
- services，现场摄影/活动影像回顾/竖屏短视频剪辑，联系表 05 的彩纸现场画面，use，1 屏；picture-develops 用照片从黑白到原色体现现场摄影，使用 kit 原动效。不列价格，因任务禁止编造。
- photo-works，照片作品，联系表 04、09、10、11、16、23 的 6 张横幅精选照片 work grid，work，桌面 1 屏、手机 2 屏；窄屏一列，全部 25 张在查看器里。
- video-works，视频作品，既有排序前四条视频海报，slot，桌面 1 屏、手机 2 屏；窄屏单列。全部 14 条可切换。
- booking，微信联系，联系表 19 的真实现场照片，use，1 屏；只讲事实，不承诺档期、地区、费用与回复时间。
- footer.closing，close-type 与 footer-columns 共用 1 屏，type；导航列与页头一致。

接口草图

MediaItem = portfolio.json 既有字段 + 网页衍生图映射（不替换原 file）；WebAsset = {source, sha256, variants:[{file,width,height,bytes}]}。
loadPortfolio(): Promise<{photos:MediaItem[], videos:MediaItem[]}>；mergeVideoMetadata(portfolio, videos): MediaItem[]；openViewer(kind, index, trigger): void；showAdjacentMedia(step): void；closeViewer(): void；copyWechat(): Promise<void>。

取舍：保留静态技术栈和原 JSON，不引入框架。首页精选配完整查看器，避免一次下载所有原图；所有媒体保持可达。采用原生 dialog 管理焦点和 Esc；用户点击才打开作品查看器，不添加营销弹窗。原图单独保留，通过 SHA-256 核验。

事实表

- 姓名：梁昌茂；身份：夜店摄影师（旧页与本次任务）。
- 服务场景：夜店 / 酒吧 / 嘉宾驻场 / 活动现场 / 品牌派对（旧页与本次任务）。
- 服务内容：现场摄影 / 活动影像回顾 / 竖屏短视频剪辑（本次任务）。
- 联系方式：微信 OuO1511（旧页与本次任务）。
- 素材：portfolio.json 25 张照片、14 条压缩视频；videos.json 8 条旧视频登记，与前者按标题对应。
- 未知：服务城市、可接日期、交付时间、价格、客户授权名单、评价、获奖经历、独立域名。均不虚构。

Voice：facts-only 为主，借用 freelancer 的直接口语；第一人称只用于自我介绍，标题用具体名词，按钮用动词+对象；不用诗意标语、评价性形容词、反转句、承诺数字或虚构经历。

验收：原规范 copy-lint、consistency、layout check、shoot、perf 与 gate；五档尺寸截图；真实浏览器功能验收；原图哈希与媒体登记完整性；UPDATE_LOG 留档后提交推送本分支；R2 发一封含原始 GATE 行与截图位置的完工信；王姐独立复核。

2026-12-05 08:07 Asia/Shanghai 验证后调整：服务与联系照片填满各自内容窗；平板堆叠时图片占剩余空间，修正 768 超高。照片与视频用规范 work grid 的列间距，手机按 g2m 分成两个整屏组，六张照片/四条视频均保留。海报 contain 保留完整画面；网页副本固定 800 宽避免错误的 cover 尺寸选择。页脚保留 close-type，加入三条实际沟通提示填补无意义空白。

浏览器功能核验工具用法（先于实现，2026-12-05 08:09 Asia/Shanghai）：node scripts/verify_interactions.mjs；工具提供仅绑定 127.0.0.1 的临时静态服务，依次调用原版 shoot.mjs 开一个无窗口 Chrome。测试页在同源 iframe 打开原站，通过真实 DOM 点击、图片解码、视频解码与播放，验证 JSON 次序、25/14 全量访问、返回焦点、手机导航、复制结果和加载失败重试。测试页 POST 仅包含断言结果，落 evidence/after/interactions.json；不修改站点、kit 或检查器。合成方向键/触摸事件只能证明应用事件处理，实体手机手势、系统剪贴板和微信添加仍由主人复核。
接口：serveProject(request,response)、runWidth(width)、testFrame(frame)、report(results)，复用规范已有浏览器启动/截图，不新装框架。

2026-12-05 19:23 Asia/Shanghai 剩余性能修复：原版 perf 将图片 naturalWidth 与实际显示宽度比较，超过2.2倍计数；此前服务/联系固定1280宽、十张缩略图固定800宽，390档实际342宽，产生12个oversized。沿用既有400/800/1280网页副本与media-web.json，不重新生成或改原素材；静态img声明对应布局的srcset/sizes，updateGallery仅同步JSON里的候选集，保留栏宽声明。低于首屏的照片lazy/async，查看器继续用1280网页副本。页脚沟通提示定稿为日期、地点两条，COPY同步删除第三条。

2026-12-05 19:35 Asia/Shanghai 选图清晰度补充（先于实现）：完整一致性复验发现，cover 画框不能只按栏宽选图。网页的使用方式、版式、素材均沿用；syncImageSize(image): void 根据真实画框和原图比例，将 sizes 同步为 max(画框宽, 画框高×原图宽高比)，ResizeObserver 在画框变化时重算，JSON 更新宽高后也调用。这样窄高画框能取得足够像素，390又不必固定下载1280宽。沿用现有网页副本，不生成裁切图，不修改原素材或检查器。验证工具直接解码 currentSrc 对应的独立图片，比较实际文件像素与 cover 所需像素；同时保留原版 perf 与 consistency 的独立结果。

2026-12-05 20:01 Asia/Shanghai 远端核对复用工具（先于实现）：发信前和收尾提交后都要核对同一分支，因此保留 scripts/verify_remote.ps1。用法：pwsh -File scripts/verify_remote.ps1 -OutFile .taste-skill/tmp/remote-final.json。只读检查授权分支、HEAD、origin 对应分支与工作树干净状态；成功才将时间和完整提交号写到项目内指定路径，不输出远端地址或凭据。失败以非零退出，不 push、不修复。OutFile: string → 核对 JSON；默认产物在已忽略的项目临时目录，避免将自身写入动作变成下一次的脏工作树。

