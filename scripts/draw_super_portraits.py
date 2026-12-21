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

def draw_iron_titan():
    """A strongman past his prime: the costume kept its size, he did not."""
    image, draw = new_portrait("#6a5a2c", "#7a6a38")
    skin, light, shade, deep = "#c98f64", "#e2ae82", "#a06a45", "#6e4429"
    beard, beard_light = "#8f8c8a", "#c9c6c2"
    iron, iron_light, iron_dark = "#7d8890", "#b8c4ca", "#4a545c"

    # Shoulders wider than the frame, under dented iron plates.
    draw.rectangle((0, 29, 35, 37), fill="#8a2f2a")
    draw.polygon([(12, 37), (14, 28), (21, 28), (23, 37)], fill=skin)
    for x0, x1, plate in ((0, 10, iron), (25, 35, iron_dark)):
        draw.ellipse((x0 - 3, 25, x1 + 2, 42), fill=plate, outline=iron_dark)
    draw.arc((-2, 26, 11, 40), 190, 290, fill=iron_light)
    draw.point([(4, 31), (5, 32), (30, 31)], fill=OUTLINE)
    draw.rectangle((10, 23, 25, 30), fill=shade)
    # A square head, with the beard of a retired wrestler.
    draw.rectangle((9, 8, 26, 21), fill=skin)
    draw.rectangle((24, 9, 26, 21), fill=shade)
    draw.line((10, 12, 10, 18), fill=light)
    draw.rectangle((7, 13, 8, 18), fill=shade)
    draw.rectangle((27, 13, 28, 18), fill=shade)
    draw.polygon([(9, 17), (12, 19), (23, 19), (26, 17), (26, 25), (22, 30), (13, 30), (9, 25)], fill=beard)
    for x in (11, 14, 18, 22):
        draw.line((x, 22, x + 1, 27), fill=beard_light)
    draw.rectangle((14, 22, 21, 23), fill=deep)
    draw.rectangle((13, 19, 22, 20), fill=beard_light)
    # The iron band, dented like the rest.
    draw.rectangle((9, 5, 26, 10), fill=iron)
    draw.polygon([(10, 5), (12, 2), (23, 2), (25, 5)], fill=iron_dark)
    draw.line((10, 6, 24, 6), fill=iron_light)
    draw.rectangle((23, 6, 26, 10), fill=iron_dark)
    draw.point([(11, 8), (17, 8), (24, 8)], fill=OUTLINE)
    draw.polygon([(19, 5), (21, 8), (22, 5)], fill=OUTLINE)
    # Heavy brows, tired eyes, and a nose broken twice.
    draw.rectangle((11, 12, 16, 13), fill=beard)
    draw.rectangle((19, 12, 24, 13), fill=beard)
    for x in (12, 20):
        draw.rectangle((x, 14, x + 3, 15), fill="#f2e8d8")
        draw.rectangle((x + 1, 14, x + 2, 15), fill="#3d5a6a")
        draw.line((x, 16, x + 3, 16), fill=shade)
    draw.line((17, 13, 18, 15), fill=shade)
    draw.rectangle((16, 16, 19, 18), fill=shade)
    draw.point((16, 16), fill=light)
    draw.line((23, 15, 25, 18), fill=deep)
    save(image, "iron-titan")


def draw_pyro_maniac():
    """A welder's hood and a grin, lit from below by the wrong color of fire."""
    image, draw = new_portrait("#2a2440", "#352d50")
    coat, coat_light, rubber, rubber_light = "#3a3230", "#5a4d46", "#23262c", "#4d545e"
    blue, sky, white, violet = "#2f7df0", "#7cc8ff", "#eafaff", "#5a3fc8"

    # Flames behind him.
    for x, top, half in ((4, 12, 4), (10, 4, 4), (18, 0, 5), (26, 5, 4), (32, 13, 4)):
        draw.polygon([(x - half, 37), (x - half, top + 9), (x, top), (x + half, top + 9), (x + half, 37)], fill=violet)
        draw.polygon([(x - half + 1, 37), (x - half + 1, top + 12), (x, top + 4), (x + half - 1, top + 12), (x + half - 1, 37)], fill=blue)
    draw.polygon([(2, 37), (4, 31), (11, 27), (25, 27), (31, 31), (34, 37)], fill=coat)
    draw.line((4, 31, 11, 27), fill=coat_light)
    draw.polygon([(12, 27), (18, 34), (24, 27)], fill=rubber)
    # Hair standing up, singed at the tips.
    for x, top in ((11, 5), (14, 2), (18, 4), (22, 1), (25, 5)):
        draw.polygon([(x - 2, 12), (x, top), (x + 2, 12)], fill="#e6ddd0")
        draw.point((x, top), fill="#4a3a34")
    draw.rectangle((10, 10, 25, 22), fill="#e0b79a")
    draw.rectangle((23, 10, 25, 22), fill="#b98a70")
    # Goggles, with the fire in them.
    draw.rectangle((8, 12, 27, 14), fill=rubber)
    for x in (9, 18):
        draw.ellipse((x, 9, x + 8, 17), fill=rubber_light)
        draw.ellipse((x + 1, 10, x + 7, 16), fill=blue)
        draw.polygon([(x + 2, 15), (x + 4, 11), (x + 6, 15)], fill=sky)
        draw.point((x + 4, 14), fill=white)
    # The gas mask hangs under a smile that is too wide.
    draw.polygon([(11, 18), (24, 18), (22, 23), (13, 23)], fill="#5a2a24")
    draw.rectangle((12, 18, 23, 19), fill="#fff6e0")
    for x in (14, 17, 20):
        draw.line((x, 18, x, 19), fill="#b9a98a")
    draw.polygon([(10, 23), (25, 23), (22, 30), (13, 30)], fill=rubber)
    draw.line((10, 23, 25, 23), fill=rubber_light)
    draw.ellipse((14, 24, 21, 31), fill=rubber_light)
    for x in (16, 18, 20):
        draw.line((x, 26, x, 29), fill=OUTLINE)
    # A lit match in front.
    draw.line((30, 37, 30, 29), fill="#d9b36a")
    draw.ellipse((28, 23, 32, 29), fill=sky)
    draw.rectangle((30, 26, 30, 28), fill=white)
    save(image, "pyro-maniac")


def draw_collector():
    """What became of half a sedan, and of its owner."""
    image, draw = new_portrait("#3a1c1e", "#4a2526")
    red, red_light, red_dark = "#a83428", "#d8604a", "#6c1e1a"
    chrome, chrome_light, chrome_dark = "#9aa2a8", "#dfe6ea", "#565d64"
    cap, cap_light, glow = "#232a40", "#46506e", "#ffcf5a"

    # Car doors for shoulders, still with their handles.
    draw.polygon([(0, 37), (0, 28), (6, 25), (13, 28), (14, 37)], fill=red)
    draw.polygon([(35, 37), (35, 28), (29, 25), (22, 28), (21, 37)], fill=red_dark)
    draw.line((0, 28, 6, 25), fill=red_light)
    draw.rectangle((3, 32, 8, 33), fill=chrome_light)
    draw.rectangle((27, 32, 32, 33), fill=chrome)
    draw.rectangle((14, 27, 21, 37), fill="#17181f")
    draw.line((15, 30, 20, 30), fill=chrome_dark)
    draw.line((15, 33, 20, 33), fill=chrome_dark)
    # A hood beaten into a mask, with the weld still showing.
    draw.polygon([(9, 12), (26, 12), (26, 23), (22, 29), (13, 29), (9, 23)], fill=red)
    draw.polygon([(23, 12), (26, 12), (26, 23), (22, 29), (20, 29), (23, 23)], fill=red_dark)
    draw.line((10, 13, 10, 22), fill=red_light)
    for y in range(13, 22, 2):
        draw.point([(17, y), (18, y + 1)], fill=chrome_light)
    # One headlight works.
    draw.ellipse((10, 13, 16, 19), fill=chrome)
    draw.ellipse((11, 14, 15, 18), fill=glow)
    draw.rectangle((12, 15, 13, 16), fill="#fffbe6")
    draw.polygon([(0, 18), (9, 15), (9, 18), (0, 24)], fill="#6e4a30")
    draw.ellipse((19, 13, 25, 19), fill=chrome_dark)
    draw.ellipse((20, 14, 24, 18), fill="#1d1b1c")
    draw.line((20, 15, 23, 18), fill=chrome)
    # The grille.
    draw.rectangle((12, 22, 23, 27), fill=chrome_dark)
    for x in range(13, 23, 2):
        draw.line((x, 22, x, 26), fill=chrome_light)
    draw.line((12, 22, 23, 22), fill=chrome)
    # He kept the cap.
    draw.polygon([(6, 8), (8, 3), (13, 1), (22, 1), (27, 3), (29, 8), (26, 11), (9, 11)], fill=cap)
    draw.line((8, 3, 13, 1), fill=cap_light)
    draw.line((13, 1, 21, 1), fill=cap_light)
    draw.rectangle((9, 9, 26, 10), fill="#14161f")
    draw.line((9, 9, 26, 9), fill="#e0b23a")
    draw.polygon([(9, 11), (26, 11), (23, 13), (12, 13)], fill="#0f1017")
    draw.ellipse((15, 4, 20, 8), fill="#e0b23a")
    draw.line((15, 7, 20, 4), fill=OUTLINE)
    save(image, "collector")



def draw_spectral_lady():
    """Dama Espectral: hooded phantom with glowing cyan-green ectoplasm eyes and veil."""
    image, draw = new_portrait("#1f1636", "#2a1f47")
    hood, hood_dark, hood_light = "#2c2246", "#18102b", "#4c3b73"
    glow, glow_bright, mist = "#38e8b0", "#b8ffea", "#209978"

    # Cloak and hood silhouette.
    draw.polygon([(1, 37), (3, 28), (10, 24), (25, 24), (32, 28), (34, 37)], fill=hood)
    draw.polygon([(25, 24), (32, 28), (34, 37), (26, 37)], fill=hood_dark)
    draw.polygon([(7, 26), (6, 13), (11, 4), (24, 4), (29, 13), (28, 26)], fill=hood)
    draw.line((11, 4, 24, 4), fill=hood_light)
    draw.line((7, 13, 10, 5), fill=hood_light)
    # Hollow shadowed face inside the hood.
    draw.polygon([(10, 24), (10, 11), (14, 7), (21, 7), (25, 11), (25, 24), (18, 27)], fill="#100a1e")
    # Spectral mist wisps around the collar.
    for x, y in ((8, 31), (13, 29), (18, 31), (23, 29), (27, 32)):
        draw.rectangle((x, y, x + 2, y + 2), fill=mist)
        draw.point((x + 1, y), fill=glow)
    # Glowing ectoplasmic eyes.
    for x in (12, 20):
        draw.rectangle((x, 14, x + 3, 16), fill=glow)
        draw.rectangle((x + 1, 14, x + 2, 15), fill=glow_bright)
    # Faint translucent veil shimmer.
    draw.line((14, 21, 21, 21), fill=mist)
    draw.line((15, 23, 20, 23), fill=glow)
    save(image, "spectral-lady")


def draw_mimic():
    """O Mímico: theatrical split-mask chameleon villain in teal, gold, and purple."""
    image, draw = new_portrait("#1d3538", "#26464a")
    cloak, cloak_dark = "#3b2854", "#231636"
    gold, teal, pale = "#e8b83a", "#2eb8a6", "#f0e6d2"

    draw.polygon([(1, 37), (4, 28), (11, 25), (24, 25), (31, 28), (34, 37)], fill=cloak)
    draw.polygon([(24, 25), (31, 28), (34, 37), (25, 37)], fill=cloak_dark)
    # High theatrical collar.
    draw.polygon([(7, 27), (10, 20), (14, 26)], fill=gold)
    draw.polygon([(28, 27), (25, 20), (21, 26)], fill=gold)
    # Split mask: left pale comedy, right teal tragedy.
    draw.polygon([(10, 24), (10, 9), (18, 6), (18, 26)], fill=pale)
    draw.polygon([(18, 6), (25, 9), (25, 24), (18, 26)], fill=teal)
    draw.line((18, 6, 18, 26), fill=OUTLINE)
    # Eyes.
    draw.rectangle((12, 13, 15, 15), fill=OUTLINE)
    draw.point((13, 14), fill=gold)
    draw.rectangle((20, 13, 23, 15), fill=OUTLINE)
    draw.point((21, 14), fill="#ff6a6a")
    # Split smile / frown.
    draw.line((12, 20, 16, 21), fill=OUTLINE)
    draw.line((19, 21, 23, 19), fill=OUTLINE)
    save(image, "mimic")


def draw_chronos():
    """Cronos: bronze clockwork hood with brass monocle and glowing hourglass crest."""
    image, draw = new_portrait("#2e2618", "#3d3320")
    bronze, bronze_dark, brass = "#9c7236", "#5e431c", "#e6c15a"
    glow, skin = "#7de8ff", "#d8c4a8"

    draw.polygon([(1, 37), (4, 28), (11, 25), (24, 25), (31, 28), (34, 37)], fill=bronze)
    draw.polygon([(24, 25), (31, 28), (34, 37), (25, 37)], fill=bronze_dark)
    # Hourglass crest on chest.
    draw.polygon([(15, 29), (20, 29), (17, 33)], fill=brass)
    draw.polygon([(15, 36), (20, 36), (17, 32)], fill=brass)
    draw.point((17, 31), fill=glow)
    # Hood and face.
    draw.polygon([(8, 25), (8, 10), (13, 4), (22, 4), (27, 10), (27, 25)], fill=bronze_dark)
    draw.rectangle((11, 10, 24, 23), fill=skin)
    # White beard / age lines.
    draw.polygon([(11, 20), (24, 20), (21, 26), (14, 26)], fill="#e6e2d8")
    # Brass clockwork monocle on right eye.
    draw.rectangle((12, 14, 15, 16), fill=OUTLINE)
    draw.point((13, 15), fill=glow)
    draw.ellipse((19, 12, 25, 18), fill=brass, outline=OUTLINE)
    draw.rectangle((21, 14, 23, 16), fill=glow)
    save(image, "chronos")


def draw_dr_isotope():
    """Doutor Isótopo: hazmat helmet with glowing neon-green radioactive visor."""
    image, draw = new_portrait("#162b1c", "#1f3d28")
    suit, suit_dark = "#d9c23b", "#8f7a1c"
    rad, rad_bright = "#52ff4a", "#d8ffd4"

    draw.polygon([(1, 37), (4, 28), (11, 25), (24, 25), (31, 28), (34, 37)], fill=suit)
    draw.polygon([(24, 25), (31, 28), (34, 37), (25, 37)], fill=suit_dark)
    # Radioactive chest emblem.
    draw.ellipse((14, 29, 21, 36), fill=OUTLINE)
    draw.ellipse((16, 31, 19, 34), fill=rad)
    # Bulky hazmat helmet.
    draw.ellipse((7, 5, 28, 26), fill=suit, outline=OUTLINE)
    # Glowing green visor.
    draw.rectangle((10, 11, 25, 20), fill="#143818", outline=OUTLINE)
    draw.rectangle((12, 13, 23, 18), fill=rad)
    draw.line((13, 14, 19, 14), fill=rad_bright)
    save(image, "dr-isotope")


def draw_earthquake():
    """Terremoto: jagged granite-armored Syndicate heavyweight with glowing magma cracks."""
    image, draw = new_portrait("#33231a", "#453024")
    rock, rock_dark, rock_light = "#6e5c52", "#453831", "#99857a"
    magma = "#ff6b24"

    draw.polygon([(1, 37), (2, 26), (9, 23), (26, 23), (33, 26), (34, 37)], fill=rock)
    draw.polygon([(24, 23), (33, 26), (34, 37), (25, 37)], fill=rock_dark)
    # Blocky stone head.
    draw.polygon([(8, 24), (7, 10), (12, 4), (23, 4), (28, 10), (27, 24)], fill=rock)
    draw.line((12, 4, 23, 4), fill=rock_light)
    # Glowing magma cracks on chest and brow.
    draw.line((15, 25, 18, 31), fill=magma)
    draw.line((18, 31, 14, 36), fill=magma)
    draw.line((10, 9, 16, 11), fill=magma)
    # Fierce orange eyes.
    draw.rectangle((11, 14, 15, 16), fill=magma)
    draw.rectangle((20, 14, 24, 16), fill=magma)
    draw.rectangle((13, 20, 22, 22), fill=rock_dark)
    save(image, "earthquake")


def draw_voltage():
    """Voltagem: a young hero in a blue suit, hair standing up with static, a bolt on the chest."""
    image, draw = new_portrait("#1e2a4a", "#26365c")
    suit, suit_dark, bolt, spark = "#2f6fd6", "#1d4a99", "#ffe24a", "#bfe8ff"
    skin, shade = "#e8b48c", "#c48c66"

    draw.polygon([(1, 37), (4, 28), (11, 25), (24, 25), (31, 28), (34, 37)], fill=suit)
    draw.polygon([(24, 25), (31, 28), (34, 37), (25, 37)], fill=suit_dark)
    # The bolt on the chest.
    draw.polygon([(19, 27), (14, 32), (17, 32), (15, 37), (21, 31), (18, 31)], fill=bolt)
    draw.rectangle((14, 22, 21, 26), fill=shade)
    draw.rectangle((10, 10, 25, 23), fill=skin)
    draw.rectangle((23, 10, 25, 23), fill=shade)
    # Hair in spikes, full of static.
    for x, top in ((9, 3), (12, 0), (16, 2), (20, 0), (24, 2), (27, 5)):
        draw.polygon([(x - 2, 11), (x, top), (x + 2, 11)], fill="#f2e6a0")
    draw.rectangle((9, 8, 26, 11), fill="#f2e6a0")
    for x, y in ((5, 6), (30, 3), (31, 14), (4, 17)):
        draw.line((x, y, x + 2, y + 2), fill=spark)
    # Goggles pushed up, eyes crackling.
    draw.rectangle((10, 13, 25, 16), fill="#14213d")
    for x in (11, 19):
        draw.rectangle((x, 14, x + 4, 15), fill=spark)
    # A grin, a little too sure of itself.
    draw.line((13, 20, 22, 20), fill="#7a3a2a")
    draw.line((22, 20, 23, 19), fill="#7a3a2a")
    save(image, "voltage")


def draw_urban_phoenix():
    """Fênix Urbana: a hero of the block, with hair like a flame and a scarf of embers."""
    image, draw = new_portrait("#4a1e14", "#5c2a1a")
    jacket, jacket_dark, flame, ember, light = "#c2451f", "#8a2c12", "#f2842a", "#ffc94a", "#fff4c8"
    skin, shade = "#b97a52", "#94603e"

    # Wings of fire behind her.
    draw.polygon([(0, 30), (2, 14), (9, 22), (8, 30)], fill=flame)
    draw.polygon([(35, 30), (33, 14), (26, 22), (27, 30)], fill=flame)
    draw.polygon([(1, 30), (3, 19), (7, 25)], fill=ember)
    draw.polygon([(34, 30), (32, 19), (28, 25)], fill=ember)
    draw.polygon([(1, 37), (4, 28), (11, 25), (24, 25), (31, 28), (34, 37)], fill=jacket)
    draw.polygon([(24, 25), (31, 28), (34, 37), (25, 37)], fill=jacket_dark)
    # A scarf of embers.
    draw.rectangle((11, 24, 24, 27), fill=ember)
    draw.line((12, 25, 23, 25), fill=light)
    draw.rectangle((10, 9, 25, 23), fill=skin)
    draw.rectangle((23, 9, 25, 23), fill=shade)
    # Hair rising like a flame.
    draw.polygon([(8, 12), (10, 4), (14, 7), (17, 0), (20, 6), (24, 2), (27, 12)], fill=flame)
    draw.polygon([(11, 10), (14, 9), (17, 3), (20, 9), (23, 6), (24, 10)], fill=ember)
    # Calm eyes, a half smile.
    draw.rectangle((12, 14, 15, 15), fill="#2a1408")
    draw.rectangle((20, 14, 23, 15), fill="#2a1408")
    draw.point((14, 14), fill=light)
    draw.point((22, 14), fill=light)
    draw.line((15, 20, 21, 20), fill="#6a2a1a")
    draw.point((21, 19), fill="#6a2a1a")
    save(image, "urban-phoenix")


def draw_shadow_mistress():
    """Mestra das Sombras: a hooded thief, only the eyes and a smile out of the dark."""
    image, draw = new_portrait("#120e1c", "#1c1630")
    cloak, cloak_light, violet, glass = "#2a2040", "#3d3060", "#9a6ad8", "#bfefff"

    draw.polygon([(1, 37), (3, 26), (10, 22), (25, 22), (32, 26), (34, 37)], fill=cloak)
    draw.line((3, 26, 10, 22), fill=cloak_light)
    # The hood, deep and pointed.
    draw.polygon([(7, 27), (8, 10), (17, 1), (27, 10), (28, 27)], fill=cloak)
    draw.line((17, 1, 8, 10), fill=cloak_light)
    draw.polygon([(11, 25), (11, 12), (17, 7), (24, 12), (24, 25)], fill="#06040a")
    # Eyes and a smile.
    draw.rectangle((13, 15, 15, 16), fill=violet)
    draw.rectangle((20, 15, 22, 16), fill=violet)
    draw.point((14, 15), fill="#f0e6ff")
    draw.point((21, 15), fill="#f0e6ff")
    draw.line((14, 21, 21, 21), fill="#d8c8f0")
    draw.point((13, 20), fill="#d8c8f0")
    draw.point((22, 20), fill="#d8c8f0")
    # A shard of glass in the hand.
    draw.polygon([(28, 33), (31, 26), (32, 34)], fill=glass)
    draw.line((31, 26, 32, 34), fill="#ffffff")
    save(image, "shadow-mistress")


def draw_living_acid():
    """Ácido Vivo: a man melting into green, in what is left of a lab coat."""
    image, draw = new_portrait("#14240e", "#1e3416")
    goo, goo_light, goo_dark, coat, coat_dark = "#4fd14a", "#b6ff8a", "#2a7a26", "#d8d4c4", "#9a9682"

    draw.polygon([(1, 37), (4, 28), (11, 25), (24, 25), (31, 28), (34, 37)], fill=coat)
    draw.polygon([(24, 25), (31, 28), (34, 37), (25, 37)], fill=coat_dark)
    # Holes eaten in the coat.
    for x, y in ((6, 32), (27, 30), (12, 35)):
        draw.ellipse((x, y, x + 3, y + 2), fill=goo_dark)
    draw.polygon([(14, 25), (17, 34), (21, 25)], fill=goo)
    # A head of green goo, dripping.
    draw.ellipse((8, 4, 27, 25), fill=goo)
    draw.ellipse((10, 5, 18, 12), fill=goo_light)
    for x, length in ((10, 5), (15, 3), (23, 6), (26, 4)):
        draw.line((x, 22, x, 22 + length), fill=goo)
        draw.point((x, 23 + length), fill=goo_light)
    # Dark eyes and a sour mouth.
    draw.ellipse((11, 12, 15, 16), fill="#0e1a0a")
    draw.ellipse((20, 12, 24, 16), fill="#0e1a0a")
    draw.point((12, 13), fill="#eaffd8")
    draw.point((21, 13), fill="#eaffd8")
    draw.arc((13, 18, 22, 24), 200, 340, fill="#0e1a0a")
    save(image, "living-acid")


def crop_arachno_vigil():
    sheet = Image.open(OFFICE / "papeis" / "catalogo_supers.png").convert("RGB")
    save(sheet.crop((12, 24, 12 + SIZE[0], 24 + SIZE[1])), "arachno-vigil")


if __name__ == "__main__":
    OUTPUT.mkdir(exist_ok=True)
    draw_captain_comet()
    draw_absolute_zero()
    draw_mecha_doom()
    draw_iron_titan()
    draw_pyro_maniac()
    draw_collector()
    draw_spectral_lady()
    draw_mimic()
    draw_chronos()
    draw_dr_isotope()
    draw_earthquake()
    draw_voltage()
    draw_urban_phoenix()
    draw_shadow_mistress()
    draw_living_acid()
    crop_arachno_vigil()
