# 美容台游戏展示卡 · 原稿裁切 v1

2026-10-31 用户选定 `design/concepts/salon-showcase-v2.png`，明确要求「按这个裁切，做中英版替换进去」。原稿与完整提示词保留在 `design/concepts/`，不覆盖。

`export.py` 仅从原稿裁出独立洗澡、吹干场景，保留两只宠物及背景原像素，不重绘、不生成替代插画。裁框为 `(14, 305, 1360, 872)`；标题、副标题、按钮、数字及底栏均排除。插画放到与其他游戏相同的 4:3 画布底部，上部以纯色留白承接实时文案。中英文共用同一插画，文字、数值、小费罐图标、按钮、圆角和边框由 `GameCard` 与 i18n 渲染。

- 无损母版：`salon-background-v1.png`。
- 网页版：`web/src/ui/art/game-cards-poster-v1/salon.webp`，1000 × 750，质量 92。
- 复现：仓库根目录执行 `uv run --with pillow python assets/illustrations/salon-game-card-original-v1/export.py`。
- `manifest.json` 记录来源、裁框、排布、SHA-256 与原像素一致性校验。

入口沿用当前「进店 / Enter」：进入升级后台后才开门营业，避免把进入后台描述为立即开始当天对局。统计读取真实进度，截图示例值不写入线上数据。
