"""Extract the user-approved salon icon set; no redraw or recolouring.

Only alpha and anti-aliased boundary decontamination are computed. Opaque RGB
stays identical to the source; white fill enclosed by ink stays opaque. Crops
cover each icon band only, so the Chinese labels under the icons are excluded.
"""
from collections import deque
from hashlib import sha256
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SOURCE = HERE / 'source.png'
OUT = ROOT / 'assets/icons/library-original-png-v2/masters/23-salon'
PAD = 6
# 图标所在的三条横带（标签行在外），每行六列的左右边界由像素扫描得到。
ROWS = [
    ((39, 259), ['salon-bath', 'salon-dryer', 'salon-trim', 'salon-accessory-box', 'salon-bench', 'salon-tip-jar'],
     [(51, 280), (363, 585), (625, 858), (929, 1137), (1204, 1445), (1521, 1707)]),
    ((344, 538), ['salon-calendar', 'salon-style-round', 'salon-style-square', 'salon-style-lion', 'salon-bow', 'salon-scarf'],
     [(69, 253), (331, 569), (637, 837), (912, 1155), (1213, 1427), (1505, 1724)]),
    ((611, 801), ['salon-spa', 'salon-lock', 'salon-pause', 'salon-good', 'salon-guests', 'salon-stopwatch'],
     [(77, 276), (382, 514), (644, 818), (922, 1104), (1189, 1449), (1531, 1712)]),
]


def components(mask):
    seen = np.zeros_like(mask)
    result = []
    h, w = mask.shape
    for y, x in zip(*np.nonzero(mask)):
        if seen[y, x]:
            continue
        seen[y, x] = True
        queue = deque([(int(y), int(x))])
        pixels = []
        while queue:
            a, b = queue.popleft()
            pixels.append((a, b))
            for c, d in ((a-1,b), (a+1,b), (a,b-1), (a,b+1)):
                if 0 <= c < h and 0 <= d < w and mask[c,d] and not seen[c,d]:
                    seen[c,d] = True
                    queue.append((c,d))
        result.append(pixels)
    return result


def morph(mask, expand):
    operation = ImageFilter.MaxFilter(3) if expand else ImageFilter.MinFilter(3)
    return np.asarray(Image.fromarray(mask.astype('uint8') * 255).filter(operation)) > 0


def filled(mask):
    """Close holes enclosed by ink, so the white fill inside outline icons stays opaque."""
    out = mask.copy()
    h, w = mask.shape
    for pixels in components(~mask):
        if all(0 < y < h-1 and 0 < x < w-1 for y,x in pixels):
            yy, xx = zip(*pixels)
            out[yy,xx] = True
    return out


def extract(rgb):
    values = rgb.astype(float)
    background = np.median(np.concatenate([values[0], values[-1], values[:,0], values[:,-1]]), axis=0)
    ink = np.abs(values - background).sum(axis=2) > 30
    body = np.zeros_like(ink)
    for pixels in components(ink):
        if len(pixels) > 20:  # 丢弃底色里的孤立噪点
            yy, xx = zip(*pixels)
            body[yy,xx] = True
    mask = filled(body)
    core = morph(mask, False)
    support = morph(mask, True)
    alpha = core.astype(float)
    colors = values.copy()
    core_y, core_x = np.nonzero(core)
    for y,x in zip(*np.nonzero(support & ~core)):
        near = np.argmin((core_y-y)**2+(core_x-x)**2)
        foreground = values[core_y[near], core_x[near]]
        vector = foreground-background
        opacity = np.clip(np.dot(values[y,x]-background, vector) / max(np.dot(vector,vector), 1), 0, 1)
        alpha[y,x] = opacity
        if opacity > .01:
            colors[y,x] = (values[y,x]-(1-opacity)*background) / opacity
    opacity8 = (alpha*255).round().astype('uint8')
    opacity8[opacity8 < 8] = 0
    colors[opacity8 == 255] = rgb[opacity8 == 255]
    colors[opacity8 == 0] = 0
    rgba = np.dstack([np.clip(colors,0,255).round().astype('uint8'), opacity8])
    opaque = rgba[:,:,3] == 255
    assert np.array_equal(rgba[:,:,:3][opaque], rgb[opaque])
    return Image.fromarray(rgba), int(opaque.sum())


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    sheet = Image.open(SOURCE).convert('RGB')
    records = []
    for (top, bottom), names, columns in ROWS:
        for name, (left, right) in zip(names, columns):
            box = (left - PAD, top - PAD, right + PAD + 1, bottom + PAD + 1)
            output, preserved = extract(np.asarray(sheet.crop(box)))
            output = output.crop(output.getbbox())
            output.save(OUT / f'{name}.png', optimize=True)
            records.append({'id': name, 'crop': box, 'size': output.size, 'opaque_rgb_identical_pixels': preserved})
            print(name, output.size, 'opaque RGB preserved:', preserved)
    (HERE / 'extraction.json').write_text(json.dumps({'source_sha256': sha256(SOURCE.read_bytes()).hexdigest(), 'source_dimensions': sheet.size, 'assets': records}, indent=2) + '\n')


if __name__ == '__main__':
    main()
