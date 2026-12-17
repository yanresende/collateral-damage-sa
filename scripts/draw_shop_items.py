"""Draws the items of the office shop: their pictures and what they change in the office (see D-036).

Usage: python scripts/draw_shop_items.py   (needs Pillow)
"""

import random
from pathlib import Path

from PIL import Image, ImageDraw

SPRITES = Path(__file__).resolve().parent.parent / "src" / "assets" / "office"
SHOP = SPRITES / "loja"
OUTLINE = "#1c150c"
NOTE_COLORS = ["#f1ead2", "#e8b23a", "#e07a3c", "#5cae7c", "#5a8fc8", "#a878d8"]


def load(path):
    return Image.open(SPRITES / path).convert("RGBA")


def draw_empty_mug():
    """The mug the office already has, before anyone buys coffee."""
    mug = load("balcao/ferramenta_cafe.png")
    panel = mug.getpixel((3, 8))
    for y in range(9):
        for x in range(2, 36):
            mug.putpixel((x, y), mug.getpixel((x, y + 20)) if x < 5 else panel)
    for y in range(10, 18):
        for x in range(9, 26):
            red, green, blue, alpha = mug.getpixel((x, y))
            if red + green + blue < 300:
                mug.putpixel((x, y), (104, 97, 82, alpha) if y < 14 else (138, 130, 111, alpha))
    mug.save(SPRITES / "balcao" / "cafe_vazio.png")


def draw_tidy_board():
    """The cork board with room for the notes on the right, and the boss's note made smaller."""
    board = load("cenario/mural.png")
    rng = random.Random(7)
    cork = [board.getpixel((x, y)) for x in range(61, 73) for y in range(74, 104)]
    for left, top, right, bottom in ((72, 12, 146, 102), (14, 72, 62, 107)):
        for y in range(top, bottom):
            for x in range(left, right):
                board.putpixel((x, y), rng.choice(cork))
    draw = ImageDraw.Draw(board)
    draw.rectangle((14, 76, 63, 107), fill="#6e4526")
    draw.rectangle((12, 74, 61, 105), fill="#e8c24a")
    draw.rectangle((12, 104, 61, 105), fill="#c9a236")
    draw.rectangle((35, 72, 38, 75), fill="#c8342c")
    draw.point((36, 73), fill="#f4a090")
    board.save(SPRITES / "cenario" / "mural_organizado.png")


def draw_armored_glass():
    """Goes over the glass of the booth: steel frame, bolts and a thin wire mesh."""
    glass = Image.new("RGBA", (136, 118))
    draw = ImageDraw.Draw(glass)
    draw.rectangle((0, 0, 135, 107), fill=(120, 190, 180, 22))
    for offset in range(-108, 136, 18):
        draw.line((offset, 0, offset + 107, 107), fill=(200, 225, 220, 42))
        draw.line((offset + 107, 0, offset, 107), fill=(200, 225, 220, 42))
    for inset, color in ((0, "#3b4146"), (1, "#79838a"), (2, "#98a3a9"), (3, "#565f65"), (4, "#23272a")):
        draw.rectangle((inset, inset, 135 - inset, 107 - inset), outline=color)
    for x in (2, 45, 88, 131):
        for y in (2, 103):
            draw.rectangle((x - 1, y - 1, x + 2, y + 2), fill="#23272a")
            draw.rectangle((x - 1, y - 1, x + 1, y + 1), fill="#c3ccd0")
            draw.point((x + 1, y + 1), fill="#79838a")
    # The counter display stays uncovered.
    glass.paste((0, 0, 0, 0), (92, 5, 131, 23))
    glass.save(SPRITES / "cliente" / "vidro_blindado.png")


def draw_terminal():
    """A beige terminal of the nineties: keyboard and monitor, 70x35."""
    art = Image.new("RGBA", (70, 35))
    draw = ImageDraw.Draw(art)
    draw.rectangle((3, 31, 69, 34), fill=(0, 0, 0, 90))
    # Monitor
    draw.rectangle((36, 0, 68, 32), fill=OUTLINE)
    draw.rectangle((37, 1, 67, 31), fill="#c9bd9e")
    draw.line((37, 1, 67, 1), fill="#ece3c9")
    draw.rectangle((64, 2, 67, 31), fill="#a3977a")
    draw.rectangle((39, 4, 62, 23), fill=OUTLINE)
    draw.rectangle((40, 5, 61, 22), fill="#0f2a1a")
    for y, width in ((7, 9), (10, 16), (13, 12), (16, 14)):
        draw.line((42, y, 42 + width, y), fill="#4fd87a")
    draw.rectangle((42, 19, 44, 20), fill="#b8ffd0")
    draw.rectangle((40, 27, 52, 28), fill="#8d8268")
    draw.rectangle((59, 27, 61, 28), fill="#4fd87a")
    # Keyboard
    draw.polygon([(5, 18), (33, 18), (34, 31), (0, 31)], fill=OUTLINE)
    draw.polygon([(6, 19), (32, 19), (33, 29), (2, 29)], fill="#c9bd9e")
    draw.line((2, 30, 33, 30), fill="#a3977a")
    for row, y in enumerate((20, 23, 26)):
        for x in range(8 - row, 31, 3):
            draw.rectangle((x, y, x + 1, y + 1), fill="#f1ead2" if (x + row) % 5 else "#7d7360")
    art.save(SPRITES / "balcao" / "terminal.png")
    return art


def draw_shop_pictures(terminal):
    """One 72x44 picture for each item, on the same dark background as the tools."""

    def picture():
        art = Image.new("RGBA", (72, 44), "#2a1c12")
        ImageDraw.Draw(art).rectangle((0, 40, 71, 43), fill="#1e130b")
        return art

    board = picture()
    draw = ImageDraw.Draw(board)
    draw.rectangle((10, 3, 61, 39), fill="#4a2c17")
    draw.rectangle((12, 5, 59, 37), fill="#b87a42")
    for index, color in enumerate(NOTE_COLORS):
        x, y = 15 + index % 3 * 15, 8 + index // 3 * 15
        draw.rectangle((x + 1, y + 1, x + 12, y + 12), fill="#7c4e28")
        draw.rectangle((x, y, x + 11, y + 11), fill=color)
        for line in (4, 6, 8):
            draw.line((x + 2, y + line, x + 9 - line % 4, y + line), fill="#4a3a26")
        draw.rectangle((x + 5, y, x + 6, y + 1), fill="#c8342c")
    board.save(SHOP / "cork-notes.png")

    coffee = picture()
    mug = load("balcao/ferramenta_cafe.png").crop((3, 1, 36, 39))
    background = mug.getpixel((1, 8))
    for y in range(mug.height):
        for x in range(mug.width):
            pixel = mug.getpixel((x, y))
            if pixel[3] and sum(abs(a - b) for a, b in zip(pixel[:3], background[:3])) < 30:
                mug.putpixel((x, y), (0, 0, 0, 0))
    coffee.alpha_composite(mug, (19, 3))
    coffee.save(SHOP / "coffee.png")

    glass = picture()
    draw = ImageDraw.Draw(glass)
    draw.rectangle((14, 3, 57, 39), fill="#23272a")
    draw.rectangle((15, 4, 56, 38), fill="#98a3a9")
    draw.rectangle((18, 7, 53, 35), fill="#4f7f80")
    draw.polygon([(22, 35), (36, 7), (43, 7), (29, 35)], fill="#78a9a6")
    for x, y in ((16, 5), (54, 5), (16, 36), (54, 36)):
        draw.rectangle((x, y, x + 1, y + 1), fill="#3b4146")
    # The bullet that did not get through.
    for dx, dy in ((-5, -3), (5, -4), (6, 3), (-4, 5), (0, -6), (1, 6)):
        draw.line((44, 24, 44 + dx, 24 + dy), fill="#d8efec")
    draw.rectangle((43, 23, 45, 25), fill="#e8b23a")
    glass.save(SHOP / "armored-glass.png")

    computer = picture()
    computer.alpha_composite(terminal, (1, 6))
    computer.save(SHOP / "search-terminal.png")


if __name__ == "__main__":
    SHOP.mkdir(exist_ok=True)
    draw_empty_mug()
    draw_tidy_board()
    draw_armored_glass()
    draw_shop_pictures(draw_terminal())
