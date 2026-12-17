"""Draws the catalog portraits of the supers, in the format of the art pack: 36x38, shown at 3x.

Arachno-Vigil comes from the pack itself; the others are drawn here in the same style.
Run from the project root: python scripts/draw_super_portraits.py
"""

from pathlib import Path

from PIL import Image, ImageDraw

OFFICE = Path("src/assets/office")
OUTPUT = OFFICE / "supers"
SIZE = (36, 38)
OUTLINE = "#1c1410"


def new_portrait(dark, light):
    """The striped backdrop of the pack's portraits."""
    image = Image.new("RGB", SIZE, dark)
    draw = ImageDraw.Draw(image)
    for x in range(2, SIZE[0], 5):
        draw.line((x, 0, x, SIZE[1]), fill=light)
    return image, draw


def save(image, name):
    ImageDraw.Draw(image).rectangle((0, 0, SIZE[0] - 1, SIZE[1] - 1), outline=OUTLINE)
    image.save(OUTPUT / f"super-{name}.png")


def draw_captain_comet():
    image, draw = new_portrait("#3c6ea6", "#4a7db5")
    skin, shade, deep = "#f0bd92", "#d4956a", "#a96a48"
    suit, suit_dark, cape, cape_dark = "#f1ece0", "#c9c0ad", "#c8322b", "#8c1f1f"
    hair, hair_light, hair_dark = "#e8b23a", "#ffdc7a", "#a8741c"

    # Cape, then the suit over it.
    draw.polygon([(1, 37), (1, 31), (7, 27), (28, 27), (34, 31), (34, 37)], fill=cape)
    draw.polygon([(1, 37), (1, 34), (5, 31), (6, 37)], fill=cape_dark)
    draw.polygon([(34, 37), (34, 34), (30, 31), (29, 37)], fill=cape_dark)
    draw.polygon([(9, 37), (8, 31), (13, 28), (22, 28), (27, 31), (26, 37)], fill=suit)
    draw.polygon([(26, 37), (27, 31), (24, 30), (23, 37)], fill=suit_dark)
    # The comet on the chest.
    draw.polygon([(11, 36), (17, 30), (20, 34)], fill="#ffb13a")
    draw.ellipse((16, 30, 21, 35), fill="#c8322b")
    draw.rectangle((18, 31, 19, 32), fill="#ffe28a")
    # Neck, head and a jaw wider than the forehead.
    draw.rectangle((14, 25, 21, 28), fill=shade)
    draw.rectangle((10, 9, 25, 22), fill=skin)
    draw.rectangle((9, 13, 9, 18), fill=shade)
    draw.rectangle((26, 13, 26, 18), fill=shade)
    draw.polygon([(10, 20), (25, 20), (25, 23), (22, 26), (13, 26), (10, 23)], fill=skin)
    draw.rectangle((23, 10, 25, 22), fill=shade)
    draw.line((22, 26, 25, 23), fill=shade)
    draw.line((17, 25, 18, 25), fill=deep)
    # A swept quiff.
    draw.polygon([(9, 12), (9, 6), (13, 2), (24, 2), (27, 5), (26, 12), (24, 9), (13, 9), (11, 12)], fill=hair)
    draw.polygon([(12, 6), (15, 3), (23, 3), (19, 5), (15, 7)], fill=hair_light)
    draw.line((14, 8, 24, 8), fill=hair_dark)
    draw.line((26, 6, 26, 11), fill=hair_dark)
    # Eyes hot from the last laser.
    draw.line((12, 12, 15, 12), fill=hair_dark)
    draw.line((20, 12, 23, 12), fill=hair_dark)
    for x in (12, 20):
        draw.rectangle((x, 14, x + 3, 15), fill="#ff4a2e")
        draw.rectangle((x + 1, 14, x + 2, 14), fill="#ffe9a8")
    draw.line((17, 16, 17, 18), fill=shade)
    draw.line((17, 18, 18, 18), fill=deep)
    # The most expensive smile in town.
    draw.rectangle((12, 20, 23, 22), fill=deep)
    draw.rectangle((13, 20, 22, 21), fill="#ffffff")
    draw.point((21, 20), fill="#bfe8ff")
    save(image, "captain-comet")


def draw_absolute_zero():
    image, draw = new_portrait("#27405c", "#31506f")
    skin, light, shade, deep = "#8fc4de", "#c4e6f3", "#5f96b8", "#34607f"
    ice, ice_light, ice_dark = "#bfeaf6", "#ffffff", "#6fb6d4"
    coat, coat_dark, trim = "#1f2d4a", "#141d33", "#dff4fa"

    draw.polygon([(1, 37), (2, 32), (9, 28), (26, 28), (33, 32), (34, 37)], fill=coat)
    draw.polygon([(34, 37), (33, 32), (27, 29), (25, 37)], fill=coat_dark)
    draw.rectangle((14, 24, 21, 29), fill=shade)
    draw.rectangle((11, 10, 24, 22), fill=skin)
    draw.polygon([(11, 21), (24, 21), (23, 24), (19, 27), (16, 27), (12, 24)], fill=skin)
    draw.rectangle((22, 11, 24, 21), fill=shade)
    draw.line((23, 24, 20, 27), fill=shade)
    draw.line((12, 11, 12, 19), fill=light)
    # Hair of crystals, each with a lit side.
    for x, top, half, base in ((10, 5, 2, 14), (14, 1, 3, 11), (19, 3, 2, 10), (23, 0, 3, 12), (26, 7, 1, 15)):
        draw.polygon([(x - half, base), (x, top), (x + half, base)], fill=ice)
        draw.line((x, top, x - half + 1, base), fill=ice_light)
        draw.line((x + 1, top + 3, x + half, base), fill=ice_dark)
    # Half closed eyes: bored to death.
    for x in (12, 19):
        draw.line((x, 14, x + 4, 14), fill=deep)
        draw.rectangle((x, 15, x + 4, 16), fill="#f4fcff")
        draw.rectangle((x + 2, 15, x + 3, 16), fill="#1b6fa8")
        draw.line((x, 15, x + 4, 15), fill=shade)
    draw.line((17, 17, 17, 19), fill=shade)
    draw.line((17, 19, 18, 19), fill=deep)
    draw.line((15, 23, 20, 23), fill=deep)
    # A collar up to the chin, trimmed with frost.
    draw.polygon([(6, 37), (7, 25), (10, 23), (15, 31), (15, 37)], fill=coat)
    draw.polygon([(29, 37), (28, 25), (25, 23), (20, 31), (20, 37)], fill=coat_dark)
    draw.line((7, 25, 10, 23), fill=trim)
    draw.line((10, 23, 15, 31), fill=trim)
    draw.line((28, 25, 25, 23), fill=trim)
    draw.line((25, 23, 20, 31), fill=trim)
    draw.rectangle((16, 32, 19, 37), fill=deep)
    draw.polygon([(17, 31), (18, 31), (20, 34), (18, 37), (17, 37), (15, 34)], fill=ice)
    draw.line((17, 32, 16, 34), fill=ice_light)
    save(image, "absolute-zero")


def draw_mecha_doom():
    image, draw = new_portrait("#5b2323", "#6d2c2a")
    iron, light, dark, black = "#7d8087", "#b4b8bd", "#4c4e57", "#1d1b1c"
    rust, glow, hot = "#b0562a", "#ff5a2e", "#ffe28a"

    # Chimneys and their smoke.
    for x in (3, 29):
        draw.rectangle((x - 1, 2, x + 2, 5), fill="#8a7a74")
        draw.rectangle((x + 1, 1, x + 4, 3), fill="#a3938b")
        draw.rectangle((x, 7, x + 3, 22), fill=dark)
        draw.line((x, 7, x, 22), fill=iron)
        draw.rectangle((x - 1, 6, x + 4, 7), fill=black)
        draw.line((x, 12, x + 3, 12), fill=rust)
    # Circular saws on the shoulders.
    for center in (5, 30):
        for dx, dy in ((0, -7), (5, -5), (7, 0), (-5, -5), (-7, 0), (3, -7), (-3, -7), (7, -3), (-7, -3)):
            draw.rectangle((center + dx - 1, 31 + dy, center + dx, 32 + dy), fill=light)
        draw.ellipse((center - 6, 26, center + 6, 38), fill=light, outline=dark)
        draw.ellipse((center - 2, 30, center + 2, 34), fill=black)
        draw.point((center, 32), fill=rust)
    draw.polygon([(10, 37), (11, 29), (24, 29), (25, 37)], fill=dark)
    draw.rectangle((14, 31, 21, 37), fill=black)
    draw.rectangle((15, 32, 20, 36), fill=glow)
    draw.rectangle((16, 33, 19, 35), fill=hot)
    for y in (33, 35):
        draw.line((14, y, 21, y), fill=black)
    # The iron mask: flat crown, square jaw.
    draw.polygon([(9, 25), (9, 8), (13, 4), (22, 4), (26, 8), (26, 25), (22, 29), (13, 29)], fill=iron)
    draw.polygon([(26, 25), (26, 8), (22, 4), (21, 4), (23, 9), (23, 25), (20, 29), (22, 29)], fill=dark)
    draw.line((10, 8, 13, 5), fill=light)
    draw.line((10, 8, 10, 24), fill=light)
    draw.rectangle((16, 2, 19, 9), fill=rust)
    draw.line((16, 2, 16, 9), fill="#d67a42")
    # Brows bent in anger over burning eyes.
    draw.polygon([(10, 11), (16, 14), (16, 18), (11, 17)], fill=black)
    draw.polygon([(25, 11), (19, 14), (19, 18), (24, 17)], fill=black)
    draw.line((12, 14, 15, 16), fill=glow)
    draw.line((12, 15, 15, 17), fill=glow)
    draw.line((23, 14, 20, 16), fill=glow)
    draw.line((23, 15, 20, 17), fill=glow)
    draw.point([(14, 16), (21, 16)], fill=hot)
    draw.rectangle((17, 15, 18, 20), fill=light)
    # A grille for a mouth.
    draw.rectangle((12, 21, 23, 26), fill=black)
    for x in range(13, 23, 2):
        draw.line((x, 22, x, 25), fill=light)
    draw.line((12, 21, 23, 21), fill=dark)
    draw.point([(11, 19), (24, 19), (11, 27), (24, 27), (12, 8), (23, 8)], fill=black)
    save(image, "mecha-doom")


def crop_arachno_vigil():
    sheet = Image.open(OFFICE / "papeis" / "catalogo_supers.png").convert("RGB")
    save(sheet.crop((12, 24, 12 + SIZE[0], 24 + SIZE[1])), "arachno-vigil")


if __name__ == "__main__":
    OUTPUT.mkdir(exist_ok=True)
    draw_captain_comet()
    draw_absolute_zero()
    draw_mecha_doom()
    crop_arachno_vigil()
