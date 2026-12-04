# 旧页审查

2026-12-05 07:43 Asia/Shanghai，分支 Dylan-1107/codex-redesign。

证据：evidence/before/1440.png、evidence/before/390.png，已逐张打开检查；copy-lint 原始输出 evidence/before/copy-lint.txt。

- 文案检查 0 FAIL、1 WARN，copy-eyebrows：5 个眉题标签。
- 桌面首屏右侧无作品，画面重心偏左，多个段落进入同一屏。
- 手机上正文约 10–12px、主按钮约 38px，阅读和触摸空间不足。
- 大量原图直接作为缩略图请求，截图出现多处未绘出的照片。照片实际 0.7–8.9MiB，不能将“每张 2–4MB”当成精确文件读数。
- 原有紫色发光、渐变、背景网格与 tasteskill 的 service / other 不符。
- 旧查看器有键盘与触摸切换，但不是原生 dialog，缺少可靠的焦点返回和焦点约束。
- 原片目录以及 25 张照片、14 条视频的登记必须保留；原来的前四视频顺序保持不变。

已先读完整 SKILL.md、copy.md、copy-voice.md、system.md、layout-v4.md、sections.md，再读动效、照片、卡片、相关 section recipes 和 gate 说明。规范仓库固定 v2.5.1，未改动检查器。
