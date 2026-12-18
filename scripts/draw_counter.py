"""Draws the counter at the left of the desk and the objects kept on it (see D-064).

The objects come from the author's pack, cut out of the dark squares they were drawn on.

Usage: python scripts/draw_counter.py   (needs Pillow)
"""

import random
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
PACK = ROOT / "tela" / "collateral-damage-pecas" / "sprites" / "balcao"
SPRITES = ROOT / "src" / "assets" / "office" / "balcao"
OUTLINE = (20, 14, 9, 255)
WIDTH, HEIGHT = 136, 216
#: Left edge, top, right edge and bottom of the places in the wooden front: map, microphone, manual.
PLACES = [(5, 111, 43, 160), (47, 111, 89, 160), (93, 111, 131, 160)]


def noisy(rng, color, spread=3):
    shift = rng.randint(-spread, spread)
    return tuple(max(0, min(255, channel + shift)) for channel in color) + (255,)


def fill(image, rng, area, color, spread=3):
    left, top, right, bottom = area
    for y in range(top, bottom + 1):
        for x in range(left, right + 1):
            image.putpixel((x, y), noisy(rng, color, spread))


def fill_wood(image, rng, area, color):
    """Long horizontal grain."""
    left, top, right, bottom = area
    fill(image, rng, area, color, 2)
    for _ in range((bottom - top) * 2):
        x, y = rng.randint(left, right), rng.randint(top, bottom)
        shade = rng.choice((-9, -6, 6))
        for step in range(rng.randint(6, 26)):
            if x + step <= right:
                image.putpixel((x + step, y), tuple(c + shade for c in color) + (255,))


def draw_counter():
    art = Image.new("RGBA", (WIDTH, HEIGHT), OUTLINE)
    rng = random.Random(11)
    draw = ImageDraw.Draw(art)

    # The top, seen from above, with a steel edge and the slot under the glass.
    fill(art, rng, (1, 1, WIDTH - 3, 101), (92, 100, 80), 2)
    draw.rectangle((1, 1, WIDTH - 3, 4), fill="#7d8468")
    draw.line((1, 1, WIDTH - 3, 1), fill="#a3a98a")
    draw.rectangle((1, 5, WIDTH - 3, 6), fill="#474d3c")
    draw.rectangle((24, 11, 110, 13), fill="#14120e")
    draw.line((24, 14, 110, 14), fill="#767d63")
    for left in (3, 119):
        for x in range(left, left + 13, 3):
            draw.line((x, 8, x, 18), fill="#474d3c")
            draw.line((x + 1, 8, x + 1, 18), fill="#767d63")
    # Scratches and stains of many years.
    for _ in range(26):
        x, y = rng.randint(4, 126), rng.randint(20, 97)
        length = rng.randint(1, 5)
        draw.line((x, y, x + length, y + rng.choice((0, 0, 1))), fill=rng.choice(("#515845", "#6c745b")))
    draw.arc((88, 64, 106, 82), 20, 310, fill="#525946")

    # The lip of the counter, then the wood below it.
    draw.rectangle((1, 98, WIDTH - 3, 101), fill="#7f866a")
    draw.line((1, 98, WIDTH - 3, 98), fill="#a3a98a")
    draw.rectangle((1, 102, WIDTH - 3, 103), fill="#20160e")
    fill_wood(art, rng, (1, 104, WIDTH - 3, 164), (84, 54, 32))
    draw.line((1, 104, WIDTH - 3, 104), fill="#3b2415")

    for left, top, right, bottom in PLACES:
        draw.rectangle((left - 1, top - 1, right + 1, bottom + 1), fill="#2a190e")
        draw.line((left - 1, bottom + 2, right + 1, bottom + 2), fill="#8a5c38")
        draw.line((right + 2, top - 1, right + 2, bottom + 1), fill="#744a2b")
        fill(art, rng, (left, top, right, bottom), (36, 24, 16), 2)
        draw.rectangle((left, top, right, top + 3), fill="#170f09")
        draw.line((left, top, left, bottom), fill="#170f09")

    # The shelf where the loose things stand.
    draw.rectangle((1, 165, WIDTH - 3, 167), fill="#9a6a42")
    draw.line((1, 165, WIDTH - 3, 165), fill="#bb8757")
    draw.rectangle((1, 168, WIDTH - 3, 169), fill="#2a190e")
    fill_wood(art, rng, (1, 170, WIDTH - 3, 206), (58, 36, 22))
    draw.rectangle((1, 170, WIDTH - 3, 174), fill="#2e1c11")
    draw.rectangle((1, 207, WIDTH - 3, 213), fill="#8a5c38")
    draw.line((1, 207, WIDTH - 3, 207), fill="#b07c4e")
    art.save(SPRITES / "balcao.png")


def cut_out(name, height=42):
    """The object alone, with a dark outline, out of its square."""
    square = Image.open(PACK / f"ferramenta_{name}.png").convert("RGBA").crop((0, 0, 38, height))
    size = square.size
    solid = Image.new("L", size, 0)
    for y in range(1, height - 1):
        for x in range(2, 36):
            if sum(square.getpixel((x, y))[:3]) >= 110:
                solid.putpixel((x, y), 255)
    # What the dark background reaches from the corner is outside; dark parts inside stay.
    outside = solid.copy()
    ImageDraw.floodfill(outside, (0, 0), 128)
    inside = outside.point(lambda value: 0 if value == 128 else 255)
    art = Image.new("RGBA", size)
    for y in range(1, height - 1):
        for x in range(1, 37):
            if inside.getpixel((x, y)):
                art.putpixel((x, y), square.getpixel((x, y)))
            elif any(inside.getpixel((x + dx, y + dy)) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                art.putpixel((x, y), OUTLINE)
    return art.crop(art.getbbox())


def draw_objects():
    for name in ("interfone", "cafe", "catalogo", "lupa", "manual", "mapa"):
        art = cut_out(name)
        art.save(SPRITES / f"objeto_{name}.png")
        print(name, art.size)
    # Someone waits for the next client: the light of the intercom is on.
    intercom = Image.open(SPRITES / "objeto_interfone.png")
    draw = ImageDraw.Draw(intercom)
    draw.rectangle((11, 4, 18, 6), fill="#ff6a3c")
    draw.line((12, 4, 16, 4), fill="#ffd9a0")
    intercom.save(SPRITES / "objeto_interfone_aceso.png")


def draw_microphone(is_on):
    """A heavy desk microphone, seen from the side of the inspector: 34x46."""
    art = Image.new("RGBA", (34, 46))
    draw = ImageDraw.Draw(art)
    # Neck and base
    draw.rectangle((12, 27, 21, 38), fill=OUTLINE)
    draw.rectangle((13, 27, 20, 38), fill="#6a5f48")
    draw.line((14, 28, 14, 38), fill="#a3946f")
    draw.rectangle((4, 37, 29, 45), fill=OUTLINE)
    draw.rectangle((5, 38, 28, 44), fill="#57503f")
    draw.line((5, 38, 28, 38), fill="#95896a")
    draw.rectangle((13, 41, 20, 42), fill="#2b261c")
    # Head
    draw.rectangle((5, 1, 28, 28), fill=OUTLINE)
    draw.rectangle((4, 3, 29, 26), fill=OUTLINE)
    draw.rectangle((6, 2, 27, 27), fill="#8d7c55")
    draw.rectangle((5, 4, 28, 25), fill="#8d7c55")
    draw.line((6, 2, 27, 2), fill="#c9b684")
    draw.rectangle((7, 5, 26, 24), fill="#2d271a")
    for y in range(5, 25, 4):
        draw.line((7, y, 26, y), fill="#a89567")
    for x in range(7, 27, 4):
        draw.line((x, 5, x, 24), fill="#a89567")
    draw.line((7, 25, 26, 25), fill="#6a5c3c")
    for x in (0, 31):
        draw.rectangle((x, 9, x + 2, 15), fill=OUTLINE)
        draw.rectangle((x, 10, x + 2, 14), fill="#63c7d8" if is_on else "#3b4a4a")
        if is_on:
            draw.line((x, 11, x + 2, 11), fill="#d8fbff")
    art.save(SPRITES / ("microfone_ligado.png" if is_on else "microfone.png"))


def draw_empty_mug():
    """Before the coffee is bought, or after it is drunk."""
    mug = Image.open(SPRITES / "objeto_cafe.png")
    empty = Image.open(SPRITES / "cafe_vazio.png").convert("RGBA").crop((0, 0, 38, 42))
    full = Image.open(PACK / "ferramenta_cafe.png").convert("RGBA").crop((0, 0, 38, 42))
    # Same cut as the full mug, so both stand in the same place, without the steam.
    left, top = find(mug, full)
    for y in range(mug.height):
        for x in range(mug.width):
            if not mug.getpixel((x, y))[3]:
                continue
            if y + top < 9:
                mug.putpixel((x, y), (0, 0, 0, 0))
            elif mug.getpixel((x, y)) != OUTLINE:
                mug.putpixel((x, y), empty.getpixel((x + left, y + top)))
    mug.save(SPRITES / "objeto_cafe_vazio.png")


def find(part, whole):
    """Where a cut-out was in its square."""
    points = [(x, y) for y in range(part.height) for x in range(part.width)]
    points = [point for point in points if part.getpixel(point)[3] and part.getpixel(point) != OUTLINE]
    for top in range(whole.height - part.height + 1):
        for left in range(whole.width - part.width + 1):
            if all(part.getpixel((x, y)) == whole.getpixel((x + left, y + top)) for x, y in points):
                return left, top
    raise ValueError("The cut-out does not match its square")


def draw_light():
    """Around the top of the counter while a paper is held over it: 132x98."""
    art = Image.new("RGBA", (132, 98))
    draw = ImageDraw.Draw(art)
    for inset, alpha in enumerate((70, 150, 255, 255, 130, 60)):
        draw.rectangle((inset, inset, 131 - inset, 97 - inset), outline=(246, 226, 160, alpha))
    art.save(SPRITES.parent / "estados" / "brilho_balcao.png")


if __name__ == "__main__":
    draw_counter()
    draw_objects()
    draw_empty_mug()
    draw_microphone(False)
    draw_microphone(True)
    draw_light()
