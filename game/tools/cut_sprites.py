"""Build game sprites.

1. Temporary placeholders cropped from the concept sheets in art/source/.
2. Your generated art in art/raw/ replaces them, using the same names.
3. js/data/manifest.js is rewritten so the game knows what exists.

Run from anywhere:  python tools/cut_sprites.py
"""
import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SOURCE, RAW, OUT = ROOT / "art/source", ROOT / "art/raw", ROOT / "art/sprites"
MANIFEST = ROOT / "js/data/manifest.js"

# name: (sheet, box, remove_background)
CROPS = {
    "piggy_face_happy": (1, (364, 51, 531, 226), True),
    "piggy_face_shy": (1, (531, 46, 673, 226), True),
    "piggy_face_pouty": (1, (672, 46, 816, 226), True),
    "piggy_face_excited": (1, (815, 46, 993, 226), True),
    "piggy_face_confused": (1, (368, 268, 530, 463), True),
    "piggy_face_crying": (1, (530, 268, 690, 463), True),
    "piggy_face_angry": (1, (690, 268, 848, 463), True),
    "piggy_face_sleepy": (1, (848, 268, 994, 463), True),
    "him_face_smile": (1, (1005, 58, 1171, 229), True),
    "him_face_serious": (1, (1180, 58, 1353, 229), True),
    "him_face_shy": (1, (1358, 58, 1515, 229), True),
    "him_face_surprised": (1, (1006, 268, 1171, 462), True),
    "him_face_kiss": (1, (1175, 268, 1353, 462), True),
    "him_face_embarrassed": (1, (1359, 268, 1515, 462), True),
    "piggy_idle": (2, (655, 862, 738, 996), True),
    "piggy_celebrate": (2, (748, 858, 840, 996), True),
    "him_idle": (2, (945, 843, 1022, 996), True),
    "him_wave": (2, (1030, 843, 1107, 996), True),
    "title_couple": (1, (63, 42, 345, 504), True),
    "couple_hug": (3, (16, 500, 280, 686), False),
    "couple_selfie": (3, (292, 500, 497, 686), False),
    "couple_cuddle": (3, (505, 500, 840, 686), False),
}

# Generated sheets, read left to right, top to bottom.
SHEETS = {
    "piggy_faces": ["piggy_face_" + n for n in
                    "happy shy pouty excited confused crying angry sleepy".split()],
    "him_faces": ["him_face_" + n for n in
                  "smile serious shy surprised kiss embarrassed tease laugh".split()],
    "piggy_moves": ["piggy_" + n for n in
                    "idle walk1 walk2 walk3 walk4 jump celebrate sad".split()],
    "him_moves": ["him_" + n for n in
                  "idle walk1 walk2 wave tease throw celebrate open".split()],
    "props": "flower bee choco heartchoco chilli broccoli letter key".split(),
}


def remove_background(img, thresh):
    """Make the flat area connected to the border transparent."""
    rgb = img.convert("RGB")
    pad = Image.new("RGB", (rgb.width + 2, rgb.height + 2), rgb.getpixel((1, 1)))
    pad.paste(rgb, (1, 1))
    marker = (255, 0, 254)
    border = [(x, y) for x in range(0, pad.width, 6) for y in (0, pad.height - 1)]
    border += [(x, y) for y in range(0, pad.height, 6) for x in (0, pad.width - 1)]
    for xy in border:
        if pad.getpixel(xy) != marker:
            ImageDraw.floodfill(pad, xy, marker, thresh=thresh)
    pad = pad.crop((1, 1, pad.width - 1, pad.height - 1))
    diff = ImageChops.difference(pad, Image.new("RGB", pad.size, marker))
    r, g, b = diff.split()
    alpha = ImageChops.lighter(ImageChops.lighter(r, g), b).point(lambda v: 255 if v else 0)
    out = img.convert("RGBA")
    out.putalpha(alpha.filter(ImageFilter.GaussianBlur(0.6)))
    return out


def chroma_key(img):
    """Remove a saturated green or blue screen, including enclosed gaps."""
    rgba = img.convert("RGBA")
    if rgba.getpixel((2, 2))[3] == 0:  # already transparent
        return rgba
    key = rgba.getpixel((2, 2))[:3]
    if max(key) - min(key) < 120:  # not a screen colour: fall back to flood fill
        return remove_background(rgba, 40)
    px = rgba.load()
    main = key.index(max(key))
    others = [i for i in range(3) if i != main]
    for y in range(rgba.height):
        for x in range(rgba.width):
            p = px[x, y]
            excess = p[main] - max(p[others[0]], p[others[1]])
            if excess > 90:
                px[x, y] = (0, 0, 0, 0)
            elif excess > 30:  # soft edge: fade and remove the colour spill
                c = list(p)
                c[main] = max(p[others[0]], p[others[1]])
                c[3] = int(p[3] * (90 - excess) / 60)
                px[x, y] = tuple(c)
    return rgba


def runs(mask, axis, min_gap):
    """Spans along an axis that contain pixels, merging small gaps."""
    size = (1, mask.height) if axis == "y" else (mask.width, 1)
    line = mask.convert("F").resize(size, Image.BOX).load()
    length = mask.height if axis == "y" else mask.width
    spans = []
    for i in range(length):
        value = line[0, i] if axis == "y" else line[i, 0]
        if value > 0.3:
            if spans and i - spans[-1][1] <= min_gap:
                spans[-1][1] = i + 1
            else:
                spans.append([i, i + 1])
    return [s for s in spans if s[1] - s[0] > 20]


def split_sheet(img, names, label):
    mask = img.split()[3].point(lambda v: 255 if v > 40 else 0)
    cells = []
    for top, bottom in runs(mask, "y", 8):
        row = mask.crop((0, top, mask.width, bottom))
        for left, right in runs(row, "x", 8):
            cells.append(img.crop((left, top, right, bottom)))
    if len(cells) != len(names):
        print(f"  !! {label}: expected {len(names)} items, found {len(cells)}. "
              "Regenerate with wider gaps between items. Sheet skipped.")
        return {}
    return dict(zip(names, cells))


def trim(img):
    box = img.split()[3].point(lambda v: 255 if v > 20 else 0).getbbox()
    return img.crop(box) if box else img


def save(name, img, max_side=600):
    img.thumbnail((max_side, max_side), Image.LANCZOS)
    img.save(OUT / f"{name}.png", optimize=True)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.iterdir():
        if old.suffix in (".png", ".jpg"):
            old.unlink()

    sheets = {}
    for name, (n, box, cut) in CROPS.items():
        if n not in sheets:
            sheets[n] = Image.open(SOURCE / f"sheet{n}.png").convert("RGB")
        crop = sheets[n].crop(box)
        save(name, trim(remove_background(crop, 22)) if cut else crop.convert("RGBA"))

    for path in sorted(RAW.glob("*")):
        if path.suffix.lower() not in (".png", ".jpg", ".jpeg", ".webp"):
            continue
        stem = path.stem.lower()
        print("raw:", path.name)
        img = Image.open(path)
        if stem.startswith("bg_"):
            img = img.convert("RGB")
            img.thumbnail((900, 1600), Image.LANCZOS)
            img.save(OUT / f"{stem}.jpg", quality=86)
        elif stem in SHEETS:
            keyed = chroma_key(img)
            for name, cell in split_sheet(keyed, SHEETS[stem], path.name).items():
                save(name, trim(cell))
        elif stem.startswith("couple_"):
            save(stem, img.convert("RGBA"), 1200)
        else:
            save(stem, trim(chroma_key(img)))

    files = {p.stem: f"art/sprites/{p.name}" for p in sorted(OUT.iterdir())
             if p.suffix in (".png", ".jpg")}
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST.write_text(
        "// Written by tools/cut_sprites.py. Do not edit.\n"
        f"window.ASSET_MANIFEST = {json.dumps(files, indent=2)};\n", encoding="utf-8")
    print(f"{len(files)} sprites ready")


if __name__ == "__main__":
    main()
