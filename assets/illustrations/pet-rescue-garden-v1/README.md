# 一笔护崽 · 花园素材 v1

2026-10-30 用户确认采用小花园风格及四种宠物状态，并要求接入现有新结构。

`masters/` 保留 6 张透明 PNG 与风格参考图；`prompts/` 保存内置 ImageGen 的完整请求。平静状态逐字节复用 Deedee 的既有正式贴纸，害怕、开心、被叮、蜜蜂与蜂巢为本次内置 ImageGen 的独立生成结果。未覆盖原宠物素材，不把代码的 MIT 许可扩大到宠物肖像。

`manifest.json` 保存母版 SHA-256 与展示版路径。展示版只做等比 WebP 导出（宠物 384px、蜂与巢 256px，保留透明背景），位于 `web/mini-games/pet-rescue/assets/`。母版与提示词来自已归档的独立原型 `assets/releases/garden-v1/`。界面、地形、挂点和线条仍由代码绘制，没有从概念图切取 UI。
