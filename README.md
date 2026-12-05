梁昌茂的夜店摄影师作品集。静态页面由 `index.html`、`styles.css`、`app.js` 组成，联系渠道只有微信 OuO1511。

维护作品

- `portfolio.json` 是照片、视频及次序的主登记；`videos.json` 补充同名旧视频元数据。
- 原素材在 `assets/photos`、`assets/thumbs`、`assets/videos_compressed`，保持原文件不变。
- `python scripts/prepare_assets.py` 另存网页尺寸 WebP 和 `media-web.json`，需要 Python 与 Pillow。
- 首页预渲染 6 张照片和前 4 条视频；完整 25 张照片、14 条视频通过作品查看器访问。新增作品时同步维护首页精选、数量的静态回退内容。
- 图片与视频点击后放大；关闭查看器可返回原链接。微信按钮只复制号码，不自动发送消息。

本地验证

- `python scripts/prepare_assets.py --verify`：压图前后的来源哈希与副本尺寸。
- `python scripts/verify_integrity.py`：素材登记、原文件、规范 kit 和当前分支。
- `node scripts/verify_interactions.mjs`：复用 taste 原版 `shoot.mjs` 在无窗口 Chrome 内验证媒体、菜单、焦点与失败重试。需要 Node 22+、Chrome，以及同级 `D:/muse/taste-skill` 的 v2.5.1。
- 完整规范检查和证据见 `docs/DELIVERY.md`；正式 gate 最多三轮，不能修改检查器或清空轮数。

维护纪律

只在 `Dylan-1107/codex-redesign` 分支工作。每次修改追加北京时间的 `UPDATE_LOG.txt`，然后 commit、push 当前分支；主线合并由主人决定。
