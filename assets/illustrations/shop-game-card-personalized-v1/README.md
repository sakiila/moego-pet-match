# 全明星游戏卡 · 自家宠物空位背景

用内置 ImageGen 编辑已有内容插画 `web/src/ui/art/game-cards-poster-v1/shop.webp`，移除右侧大狗主角并补全背景，保留左侧猫咪、背景九格小头像、店面和花园。不是页面切图，标题、说明、统计与按钮仍由组件和 i18n 渲染。

`background.png` 为生成母版，完整请求在 `background-prompt.txt`，来源与尺寸在 `manifest.json`。按原 4:3 比例导出 1000 × 750 WebP 到 `web/src/ui/art/game-cards-poster-v1/shop-empty-v1.webp`；原 `shop.webp` 保留作完整兜底图。

`PetGameCover` 在右侧空位实时叠加已上架的自家宠物透明贴纸。角色保持原身份和原素材，组件按透明可见下缘对齐；加载未完成、读取失败或图片失败时保留原版封面，不显示空位背景。美容台沿用既有空浴盆素材和前景泡泡。
