"""Draws the people who come to the street on the last night, over `rua_fundo.png`.

Same build as the line outside (`fila_pessoa_*.png`), with the clothes of each portrait.
Usage: python scripts/draw_last_night.py
"""

from pathlib import Path

from PIL import Image, ImageDraw

OUTPUT = Path("src/assets/office/rua/ultima_noite")
WIDTH, HEIGHT = 18, 36


def shade(color: str, factor: float) -> tuple[int, int, int]:
    return tuple(min(255, round(value * factor)) for value in bytes.fromhex(color[1:]))


def person(skin: str, hair: str, coat: str, legs: str = "#2a2d38"):
    """Someone standing, facing the window."""
    image = Image.new("RGBA", (WIDTH, HEIGHT))
    draw = ImageDraw.Draw(image)
    draw.ellipse((1, 32, 16, 35), fill=(0, 0, 0, 90))
    for x in (5, 10):
        draw.rectangle((x, 24, x + 2, 32), fill=legs)
        draw.rectangle((x, 33, x + 2, 33), fill="#15151a")
    draw.rectangle((3, 10, 14, 24), fill=coat)
    draw.rectangle((12, 10, 14, 24), fill=shade(coat, 0.7))
    draw.rectangle((1, 11, 2, 20), fill=shade(coat, 1.15))
    draw.rectangle((15, 11, 16, 20), fill=shade(coat, 0.6))
    for x in (1, 15):
        draw.rectangle((x, 21, x + 1, 22), fill=skin)
    draw.rectangle((5, 2, 12, 9), fill=skin)
    draw.rectangle((11, 2, 12, 9), fill=shade(skin, 0.8))
    draw.rectangle((5, 1, 12, 3), fill=hair)
    for x in (7, 10):
        draw.point((x, 6), fill="#1b1512")
    return image, draw


def celeste():
    image, draw = person("#e2b08c", "#9b9a94", "#3f8f45")
    draw.rectangle((7, 0, 10, 0), fill="#b4b3ad")
    draw.rectangle((6, 13, 11, 25), fill="#efeadb")
    draw.rectangle((7, 10, 10, 12), fill="#efeadb")
    # Flowers, from the shop that stayed open.
    draw.rectangle((0, 17, 2, 21), fill="#3c7a3a")
    for x, y, color in ((0, 14, "#e0483e"), (2, 15, "#f2c53d"), (1, 16, "#e77fb0"), (3, 13, "#e0483e")):
        draw.rectangle((x, y, x + 1, y + 1), fill=color)
    return image


def helena():
    image, draw = person("#d9a07a", "#6b3d24", "#3d6288")
    draw.rectangle((4, 2, 4, 10), fill="#6b3d24")
    draw.rectangle((13, 2, 13, 10), fill="#54301c")
    draw.rectangle((7, 10, 10, 10), fill="#efeadb")
    return image


def marlene():
    image, draw = person("#8d5436", "#2c1c18", "#653a75", "#3b2440")
    draw.rectangle((4, 2, 4, 8), fill="#2c1c18")
    draw.rectangle((13, 2, 13, 8), fill="#20130f")
    draw.rectangle((4, 24, 13, 29), fill="#4a2a57")
    for x in (6, 11):
        draw.line((x, 10, x, 20), fill="#c9a038")
    return image


def severino():
    image, draw = person("#c98f68", "#ecebe4", "#3d78c4")
    draw.rectangle((5, 0, 12, 2), fill="#f0bd34")
    draw.rectangle((4, 3, 13, 3), fill="#c9962a")
    draw.rectangle((7, 8, 10, 8), fill="#ecebe4")
    draw.rectangle((5, 13, 7, 14), fill="#f0bd34")
    return image


def pedro():
    image, draw = person("#edc3a0", "#edc3a0", "#c0281f")
    for x in (6, 9):
        draw.rectangle((x, 5, x + 2, 7), outline="#6a5b50")
    draw.rectangle((6, 19, 11, 22), fill="#95201a")
    # He forgot to take off the gloves of the costume.
    for x in (1, 15):
        draw.rectangle((x, 21, x + 1, 22), fill="#2c4fa3")
    return image


def frankie():
    image, draw = person("#8a5638", "#1b1a20", "#2f3f6b")
    draw.rectangle((4, 0, 13, 2), fill="#2b3a66")
    draw.rectangle((4, 3, 13, 3), fill="#141a2c")
    draw.rectangle((8, 1, 9, 2), fill="#e0a530")
    draw.rectangle((7, 10, 10, 12), fill="#efeadb")
    draw.rectangle((8, 11, 9, 16), fill="#14161f")
    return image


def valdir():
    image, draw = person("#c98a56", "#231a18", "#cf962f")
    for y in (13, 17, 21):
        draw.line((3, y, 14, y), fill="#a06f1f")
    for x in (5, 12):
        draw.line((x, 10, x, 24), fill="#a06f1f")
    draw.polygon(((6, 10), (11, 10), (9, 14), (8, 14)), fill="#7a3f94")
    # The camera, at last telling the truth.
    draw.rectangle((6, 16, 11, 19), fill="#24262b")
    draw.rectangle((8, 17, 9, 18), fill="#9fc6da")
    return image


OUTPUT.mkdir(parents=True, exist_ok=True)
for draw_person in (celeste, helena, marlene, severino, pedro, frankie, valdir):
    draw_person().save(OUTPUT / f"{draw_person.__name__}.png")
