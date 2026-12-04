"""从已登记的真实素材生成网页副本，并记录来源哈希；原素材只读。"""

import argparse
import hashlib
import json
from datetime import datetime, timedelta, timezone
from pathlib import Path

from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parents[1]
BEIJING = timezone(timedelta(hours=8), "Asia/Shanghai")


def registered_sources():
    items = json.loads((ROOT / "portfolio.json").read_text(encoding="utf-8-sig"))
    return list(dict.fromkeys(item["file"] if item["kind"] == "photo" else item["poster"] for item in items))


def contact_sheet(sources):
    tile_w, tile_h, columns = 240, 210, 5
    canvas = Image.new("RGB", (columns * tile_w, ((len(sources) + columns - 1) // columns) * tile_h), "#dedad3")
    draw = ImageDraw.Draw(canvas)
    for index, source in enumerate(sources):
        with Image.open(ROOT / source) as original:
            frame = ImageOps.exif_transpose(original).convert("RGB")
            frame.thumbnail((tile_w - 16, tile_h - 32))
        x, y = index % columns * tile_w, index // columns * tile_h
        canvas.paste(frame, (x + (tile_w - frame.width) // 2, y))
        draw.text((x + 8, y + tile_h - 25), f"{index + 1:02d}  {'PHOTO' if '/photos/' in source else 'VIDEO'}", fill="#0a0a0a")
    target = ROOT / "evidence" / "contact-sheet.jpg"
    target.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(target, quality=88)
    print(f"真实素材联系表：{target}")


def build(sources):
    target = ROOT / "assets" / "web"
    target.mkdir(parents=True, exist_ok=True)
    manifest = {"generatedAt": datetime.now(BEIJING).isoformat(), "assets": {}}
    for index, source in enumerate(sources):
        source_path = ROOT / source
        digest = hashlib.sha256(source_path.read_bytes()).hexdigest()
        variants = []
        with Image.open(source_path) as original:
            image = ImageOps.exif_transpose(original).convert("RGB")
            widths = (400, 800, 1280) if "/photos/" in source else (400, 800)
            for width in widths:
                if width > image.width:
                    continue
                resized = image.resize((width, round(image.height * width / image.width)), Image.Resampling.LANCZOS)
                filename = f"media-{index + 1:02d}-{width}.webp"
                resized.save(target / filename, format="WEBP", quality=76, method=6)
                variants.append({"file": f"assets/web/{filename}", "width": resized.width, "height": resized.height, "bytes": (target / filename).stat().st_size})
        manifest["assets"][source] = {"source": source, "sha256": digest, "originalBytes": source_path.stat().st_size, "variants": variants}
    (ROOT / "media-web.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"已另存 {sum(len(item['variants']) for item in manifest['assets'].values())} 个网页副本；原素材 {len(sources)} 个只读。")


def verify():
    manifest = json.loads((ROOT / "media-web.json").read_text(encoding="utf-8"))
    errors = []
    for source, item in manifest["assets"].items():
        if hashlib.sha256((ROOT / source).read_bytes()).hexdigest() != item["sha256"]:
            errors.append(f"原素材发生变化：{source}")
        for variant in item["variants"]:
            with Image.open(ROOT / variant["file"]) as image:
                if image.size != (variant["width"], variant["height"]):
                    errors.append(f"尺寸不符：{variant['file']}")
    result = {"checkedAt": datetime.now(BEIJING).isoformat(), "originals": len(manifest["assets"]), "mismatches": errors}
    (ROOT / "evidence" / "asset-verification.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(result, ensure_ascii=False))
    if errors:
        raise SystemExit(1)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--contact-sheet", action="store_true")
    parser.add_argument("--verify", action="store_true")
    options = parser.parse_args()
    if options.verify:
        verify()
    elif options.contact_sheet:
        contact_sheet(registered_sources())
    else:
        build(registered_sources())
