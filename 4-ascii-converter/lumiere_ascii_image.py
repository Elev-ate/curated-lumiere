
import argparse
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

CHARS = " .:-=+*cs#%@"
CW, CH = 6, 10


def load_font():
    for name in (
        "DejaVuSansMono-Bold.ttf",
        "Menlo.ttc",
        "cour.ttf",
    ):
        try:
            return ImageFont.truetype(name, 10)
        except OSError:
            pass
    return ImageFont.load_default()


def build_atlas():
    font = load_font()
    atlas = []

    for ch in CHARS:
        img = Image.new("L", (CW, CH), 0)
        ImageDraw.Draw(img).text(
            (0, -1), ch, fill=255, font=font
        )
        atlas.append(np.array(img, dtype=np.float32) / 255)

    return np.stack(atlas)


def convert_image(input_path, output_path, cols):
    image = cv2.imread(str(input_path))

    if image is None:
        raise ValueError(f"Cannot open image: {input_path}")

    h, w = image.shape[:2]
    rows = max(1, round(cols * h / w * CW / CH))

    small = cv2.resize(
        image, (cols, rows), interpolation=cv2.INTER_AREA
    )

    gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
    idx = (
        gray.astype(np.float32) / 256 * len(CHARS)
    ).astype(int)
    idx = np.clip(idx, 0, len(CHARS) - 1)

    hsv = cv2.cvtColor(
        small, cv2.COLOR_BGR2HSV
    ).astype(np.float32)

    hsv[..., 1] = np.clip(hsv[..., 1] * 1.4, 0, 255)
    hsv[..., 2] = np.clip(hsv[..., 2] * 1.3 + 30, 0, 255)

    colour = cv2.cvtColor(
        hsv.astype(np.uint8), cv2.COLOR_HSV2BGR
    ).astype(np.float32)

    atlas = build_atlas()

    mask = atlas[idx].transpose(
        0, 2, 1, 3
    ).reshape(rows * CH, cols * CW, 1)

    big = np.repeat(
        np.repeat(colour, CH, axis=0), CW, axis=1
    )

    art = (big * (0.3 + 0.7 * mask)).astype(np.uint8)

    art_rgb = cv2.cvtColor(art, cv2.COLOR_BGR2RGB)
    Image.fromarray(art_rgb).save(output_path, quality=95)

    print(f"Done: {output_path} ({cols} x {rows} characters)")


def main():
    parser = argparse.ArgumentParser(
        description="Lumiere colourful ASCII image converter"
    )

    parser.add_argument("input")
    parser.add_argument("output", nargs="?", default="output/ascii_image.png")
    parser.add_argument("--cols", type=int, default=180)

    args = parser.parse_args()

    if args.cols < 1:
        parser.error("--cols must be positive")

    input_path = Path(args.input)
    output_path = Path(args.output)

    output_path.parent.mkdir(parents=True, exist_ok=True)

    convert_image(input_path, output_path, args.cols)


if __name__ == "__main__":
    main()
