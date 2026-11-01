"""按已确认稿裁出插画；不重绘宠物，不保留文字或按钮。用 uv run --with pillow 执行。"""
from pathlib import Path
import hashlib
import json
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
SOURCE = ROOT / 'design/concepts/salon-showcase-v2.png'
OUT = Path(__file__).resolve().parent
WEB = ROOT / 'web/src/ui/art/game-cards-poster-v1/salon.webp'
# 裁框仅含洗护插画：文字在 y < 280，操作栏自 y = 873 开始。
BOX = (14, 305, 1360, 872)
image = Image.open(SOURCE).convert('RGB')
assert image.size == (1374, 1145), 'Source dimensions changed; review crop before exporting'
art = image.crop(BOX)
# 复用其他海报的 4:3 容器，上部补纯色留白供实时中英文标题覆盖。
canvas = Image.new('RGB', (1348, 1011), '#fff9ee')
canvas.paste(art, (1, canvas.height - art.height))
master = OUT / 'salon-background-v1.png'
canvas.save(master)
WEB.parent.mkdir(parents=True, exist_ok=True)
canvas.resize((1000, 750), Image.Resampling.LANCZOS).save(WEB, quality=92)
manifest = {
    'source': str(SOURCE.relative_to(ROOT)),
    'sourceSize': list(image.size),
    'sourceSha256': hashlib.sha256(SOURCE.read_bytes()).hexdigest(),
    'cropBox': list(BOX),
    'cropSize': list(art.size),
    'placement': [1, canvas.height - art.height],
    'canvasSize': list(canvas.size),
    'canvasFill': '#fff9ee',
    'master': master.name,
    'masterSha256': hashlib.sha256(master.read_bytes()).hexdigest(),
    'web': str(WEB.relative_to(ROOT)),
    'webSize': [1000, 750],
    'webSha256': hashlib.sha256(WEB.read_bytes()).hexdigest(),
    'pixelPreserved': canvas.crop((1, canvas.height-art.height, 1+art.width, canvas.height)).tobytes() == art.tobytes(),
}
(OUT / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
print(json.dumps(manifest, ensure_ascii=False, indent=2))
