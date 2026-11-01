# 社交为主改版 · 底部三栏图标原稿提取

2026-10-30 用户选定 `design/concepts/social-first-tab-icons-v1.png`（社区气泡爪印、一起玩手柄爪印、我家房子爱心，各含未选中与选中两态），并明确授权按原图裁切进图标库。未使用重新生成或重绘结果。

- `source.png`：选定图稿的逐字节副本。
- `extract.py`：确定性裁切与去底，仅计算透明度及边缘底色混合；不透明 RGB 保留原值，被描边围住的白色填充保持不透明。
- `extraction.json`：源图 SHA256、尺寸、裁切框、输出尺寸及保留原 RGB 的像素数。
- 透明母版位于 `../library-original-png-v2/masters/22-social-tabs/`：`tab-community`、`tab-play`、`tab-home` 及各自的 `-active`。每列两态共用同一个 440 × 300 窗口（按主体对齐，为选中态动势线留出空间），标签文字在窗口之外。
- 游戏导出经 `export_web.py` 等比缩小进入 `web/src/ui/icons/png/`；该组列入 `KEEP_CANVAS_GROUPS`，导出时不按可见范围裁切，两态切换时大小与位置不跳动。界面统一使用 `Icon`。

栏名文字由组件实现，不使用图稿中的字。

复现：用已安装 Pillow 12.3.0、NumPy 2.3.5 的 Python（3.10 及以上）执行本目录 `extract.py`，再执行 `export_web.py --group 22-social-tabs`。
