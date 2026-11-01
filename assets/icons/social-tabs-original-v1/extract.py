"""Extract the user-approved bottom tab icons; no redraw or recolouring.

Only alpha and anti-aliased boundary decontamination are computed. Opaque RGB
stays identical to the source. Each column uses one fixed window for both
states (aligned on the icon body, room for the active accent rays), so the
inactive and active icons keep the same scale and position when exported.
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
OUT = ROOT / 'assets/icons/library-original-png-v2/masters/22-social-tabs'
WIDTH, HEIGHT = 440, 300
ACTIVE_BOTTOM, INACTIVE_BOTTOM = 811, 390  # 选中态主体比未选中态低 421px，标签行在窗口之外
COLUMNS = [('community', 298), ('play', 767), ('home', 1230)]  # 未选中态主体的水平中心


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
    for name, center in COLUMNS:
        for suffix, bottom in (('', INACTIVE_BOTTOM), ('-active', ACTIVE_BOTTOM)):
            box = (center - WIDTH // 2, bottom - HEIGHT, center + WIDTH // 2, bottom)
            output, preserved = extract(np.asarray(sheet.crop(box)))
            asset = f'tab-{name}{suffix}'
            output.save(OUT / f'{asset}.png', optimize=True)
            records.append({'id': asset, 'crop': box, 'size': output.size, 'opaque_rgb_identical_pixels': preserved})
            print(asset, output.size, 'opaque RGB preserved:', preserved)
    (HERE / 'extraction.json').write_text(json.dumps({'source_sha256': sha256(SOURCE.read_bytes()).hexdigest(), 'source_dimensions': sheet.size, 'assets': records}, indent=2) + '\n')


if __name__ == '__main__':
    main()
