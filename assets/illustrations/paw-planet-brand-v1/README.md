# 毛孩子星球 · 品牌素材 v1

来源：用户选定 `design/concepts/paw-planet-neighbors-v1.png`（第2版），授权精修中英字标、背景裁切并本地接入。使用内置 ImageGen 独立生成；不切取整页UI。

- `wordmarks-original-v1.png`：透明双行中英字标母版，完整请求见同名 prompt。
- `login-background-v1.png`：1060×1484 无字宠物星球背景，完整请求见同名 prompt。
- Web派生：`web/src/ui/art/paw-planet-v1/`。
- 字标先裁切上下两行：zh x25 y65 w1630 h425；en x25 y510 w1630 h420；再按透明边缘 trim，lossless WebP。保持原图不变。
- 背景裁切 x0 y450 w1060 h1034，等比导出900px宽、quality90 WebP，去掉多余顶部留白。完整脸部保留；界面按比例展示，表单覆盖星球下缘。
- 所有表单、说明、导航和按钮均用真实组件。登录框不包含在素材内。

英文修订记录：v2 将 Planet 的 a 内部镂空改成星形，但用户反馈像 o；v3 按用户标注保留双层 a 的炭黑上弯钩与右竖，用橙色五角星构成下半部。当前引用 `wordmark-en-v3.webp`，v1/v2原图留档。

v4 按用户进一步说明，恢复完整双层 a 的外轮廓与下部黑色碗形，在其内部的负空间使用橙色五角星，不再用星星替代笔画。当前引用 `wordmark-en-v4.webp`，旧版均保留。

v5：用户要求回到第一稿，将英文单词上方星星右移至a/n之间。英文恢复原双层a与普通内孔；中文仍引用v1原母版导出，未换生成修订的中文行。当前英文为 wordmark-en-v5.webp。
