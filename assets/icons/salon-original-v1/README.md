# 毛孩子美容台 · 图标集原稿提取

2026-10-31 用户选定 `design/concepts/salon-icons-v2.png`（18 枚：洗澡池、吹风位、修剪台、配饰盒、等候长椅、小费罐、日历、圆脸、方脸、小狮子、蝴蝶结、小围巾、SPA 香氛、锁、暂停、好评、客人数、秒表），并明确授权按原图裁切进图标库。v2 只把 v1 的方脸改为方块轮廓，其余与 v1 相同；未使用重绘结果。

- `source.png`：选定图标集的逐字节副本。
- `extract.py`：按三条图标横带与每列左右边界裁切（图标下方的中文标签在裁切范围外），只计算透明度与边缘底色混合；不透明 RGB 保留原值，被描边围住的白色填充保持不透明。
- `extraction.json`：源图 SHA256、尺寸、裁切框、输出尺寸及保留原 RGB 的像素数。
- 透明母版位于 `../library-original-png-v2/masters/23-salon/`，文件名为 `salon-*`；游戏导出经 `export_web.py --group 23-salon` 等比缩小进入 `web/src/ui/icons/png/`，界面统一使用 `Icon`。

图标名称文字、金额与数字一律由组件显示；游戏内小费不使用任何货币符号。

复现：用已安装 Pillow 12.3.0、NumPy 2.3.5 的 Python（3.10 及以上）执行本目录 `extract.py`，再执行 `export_web.py --group 23-salon`。
