# 美容台海报 · Marley v3

2026-10-31 用户要求把美容台海报里的 Deedee 换成其他宠物。本版采用已有黑色狗狗 Marley（主人 Rachel Shaw，`pet_5746e9824aff`），与一笔护崽中的 Deedee 区分。

用 Codex 内置 ImageGen 定向替换左侧浴盆中的狗头，身份参考为已入库贴纸 `assets/pets/stickers-b-head-active-v1/1024/pet_5746e9824aff.png`。保留黑色短毛、棕眼、灰白口鼻与垂耳，头部到下巴为止；右侧猫咪、浴盆、场景和排版沿用 v2。AI 编辑不声称与源图逐像素一致。

- `salon-background-v3.png`：生成母版。
- `salon-background-v3-prompt.txt`：完整请求。
- `manifest.json`：来源、宠物身份参考与 SHA-256。
- `web/src/ui/art/game-cards-poster-v1/salon-v3.webp`：等比导出 1000 × 750，质量 92。

中英文共用此背景，标题、说明、进度和按钮继续由原组件与 i18n 渲染。旧版留档，不修改宠物名录或线上宠物资料。
