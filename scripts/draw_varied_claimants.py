"""Builds more drawn clients from parts: hair, clothes, age and extras, in the style of
draw_claimant_portraits.py, whose Portrait does the drawing. Each recipe is one person.

Run from the project root: python scripts/draw_varied_claimants.py
"""

import sys
from dataclasses import dataclass, field
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from draw_claimant_portraits import (  # noqa: E402
    BOTTOM,
    BROWN,
    CENTER,
    DARK,
    GOLD,
    INK,
    OLIVE,
    PALE,
    TAN,
    WHITE,
    Portrait,
    draw_moods,
)

HAIR = {
    "black": ("#211a1c", "#4a4048"),
    "brown": ("#5a3420", "#84553a"),
    "auburn": ("#8e3a22", "#c0603a"),
    "blond": ("#c9a04a", "#e8c878"),
    "grey": ("#8f8a84", "#bdb7b0"),
    "white": ("#d8d4cc", "#f4f1ea"),
}


@dataclass
class Person:
    name: str
    skin: tuple
    hair: str
    hair_color: str
    outfit: str
    color: str
    accent: str = WHITE
    age: str = "adult"  # young, adult or old
    iris: str = "#3a2418"
    mouth: str = "calm"
    extras: list = field(default_factory=list)


def dark(color, by=0.72):
    value = color.lstrip("#")
    return "#" + "".join(f"{min(255, round(int(value[i:i + 2], 16) * by)):02x}" for i in (0, 2, 4))


# --- Hair drawn behind the head, then on top of it ---


def back_hair(p, style, color):
    if style == "long":
        p.poly([(25, 92), (24, 56), (27, 32), (37, 19), (54, 15), (71, 19), (81, 32), (84, 56), (83, 92), (68, 86), (40, 86)], color)
    elif style == "bob":
        p.poly([(26, 70), (26, 34), (34, 20), (54, 14), (74, 20), (82, 34), (82, 70), (72, 74), (36, 74)], color)
    elif style == "ponytail":
        p.poly([(74, 30), (86, 34), (90, 52), (86, 72), (80, 60), (78, 42)], color)
    elif style == "curly":
        for x, y in ((27, 34), (25, 46), (27, 58), (81, 34), (83, 46), (81, 58)):
            p.oval(x - 8, y - 8, x + 8, y + 8, color)


def front_hair(p, style, color, light):
    if style in ("short", "messy", "ponytail", "bun"):
        p.poly([(31, 44), (30, 30), (36, 20), (48, 15), (62, 15), (74, 21), (78, 31), (78, 44), (75, 34), (62, 29), (44, 30), (34, 35)], color)
        p.paths([[(37, 26), (47, 19), (60, 19)], [(46, 26), (60, 22), (71, 26)]], light)
        if style == "messy":
            for x in (36, 44, 52, 60, 68):
                p.poly([(x - 4, 20), (x + 1, 9), (x + 4, 19)], color)
        if style == "bun":
            p.oval(44, 2, 64, 18, color)
            p.path([(48, 7), (58, 6)], light)
    elif style == "slick":
        # Combed straight back with gel: close to the head, no fringe, a shine on top.
        p.poly([(31, 42), (30, 30), (36, 20), (48, 15), (62, 15), (73, 20), (78, 30), (78, 42), (76, 32), (66, 26), (42, 26), (32, 32)], color)
        p.paths([[(38, 22), (54, 18), (70, 22)], [(36, 27), (54, 23), (72, 27)]], light)
    elif style in ("sidepart", "parted"):
        p.poly([(31, 44), (30, 29), (37, 19), (50, 15), (64, 16), (75, 22), (78, 32), (78, 44), (75, 33), (46, 31), (40, 27), (34, 34)], color)
        p.path([(40, 27), (46, 18)], p.shadow)
        p.paths([[(48, 24), (62, 20), (72, 25)], [(50, 28), (70, 29)]], light)
    elif style == "bald":
        p.both([(28, 36), (32, 34), (33, 52), (29, 52)], color)
        p.oval(44, 30, 56, 34, p.glow)
    elif style == "combover":
        p.both([(28, 36), (32, 34), (33, 52), (29, 52)], color)
        for y in (28, 31, 34):
            p.path([(33, y + 4), (54, y - 2), (74, y + 2)], color)
    elif style in ("long", "bob"):
        p.poly([(30, 38), (33, 24), (54, 16), (75, 24), (78, 38), (64, 30), (44, 30)], color)
        p.both([(26, 34), (33, 32), (34, 56), (34, 72), (27, 72)], color)
        p.paths([[(38, 24), (50, 19), (60, 19)], [(29, 44), (30, 62)]], light)
    elif style == "curly":
        for x, y, r in ((34, 28, 8), (42, 21, 8), (53, 18, 9), (64, 21, 8), (74, 28, 8), (48, 27, 5), (60, 27, 5)):
            p.oval(x - r, y - r, x + r, y + r, color)
        for x, y in ((30, 26), (40, 18), (52, 14), (64, 18), (74, 26), (22, 46), (84, 44)):
            p.draw.arc((x - 4, y - 3, x + 4, y + 5), 180, 350, fill=light)


# --- Clothes ---


def outfit(p, kind, color, accent):
    shade = dark(color)
    if kind == "suit":
        p.body(color)
        p.neck()
        p.neckline(WHITE, 102, 11)
        p.lapels(shade, 104)
        p.collar("#fffaf0", 84)
        p.poly([(51, 80), (57, 80), (56, 84), (59, 101), (54, 106), (49, 101), (52, 84)], accent)
    elif kind == "bowtie":
        p.body(color)
        p.neck()
        p.neckline(WHITE, 102, 11)
        p.lapels(shade, 104)
        p.collar("#fffaf0", 84)
        p.both([(54, 82), (46, 78), (46, 87)], accent)
    elif kind == "blazer":
        p.body(color)
        p.neck()
        p.neckline(accent, 96, 10)
        p.lapels(shade, 104)
    elif kind == "shirt":
        p.body(color, 1)
        p.neck()
        p.collar(shade, 88)
        p.path([(54, 84), (54, BOTTOM)], shade)
        for y in (90, 97, 104):
            p.dots([(56, y)], accent)
    elif kind == "sweater":
        p.body(color, 2)
        p.neck()
        p.collar(accent, 84)
        p.pattern(color, shade, lambda x, y: y > 88 and x % 4 == 0)
    elif kind == "hoodie":
        p.body(color, 3)
        p.poly([(30, 84), (36, 72), (54, 78), (72, 72), (78, 84), (54, 90)], shade)
        p.neck()
        p.neckline(p.skin, 84, 8)
        p.path([(48, 86), (47, 98)], accent, 2)
        p.path([(60, 86), (61, 98)], accent, 2)
        p.rect(40, 100, 68, BOTTOM, shade)
    elif kind == "uniform":
        p.body(color, 2)
        p.neck()
        p.collar(shade, 86)
        p.path([(54, 84), (54, BOTTOM)], shade)
        p.rect(30, 92, 40, 100, accent)
        p.rect(32, 94, 38, 98, color)
        p.rect(14, 84, 26, 86, accent)
        p.rect(82, 84, 94, 86, accent)
    elif kind == "firefighter":
        p.body(color, 3)
        p.neck(1)
        p.collar(shade, 86)
        p.rect(8, 98, 100, 101, accent)
        p.rect(8, 99, 100, 99, "#c8c8c8")
        p.path([(54, 84), (54, BOTTOM)], INK)
    elif kind == "apron":
        p.body(color)
        p.neck()
        p.collar(dark(color, 1.2), 86)
        p.apron(accent, dark(accent))
    elif kind == "cardigan":
        # A knitted cardigan, open over a light blouse, with big buttons.
        p.body(color, 2)
        p.neck()
        p.neckline(accent, 104, 12)
        p.both([(42, 76), (46, 76), (52, BOTTOM), (47, BOTTOM)], shade)
        p.pattern(color, shade, lambda x, y: y > 90 and y % 4 == 0)
        for y in (92, 101, 110):
            p.oval(43, y - 1, 46, y + 2, dark(shade))
    elif kind == "jacket":
        # A work jacket with a zip half down, over a shirt, and a pocket on the chest.
        p.body(color, 1)
        p.neck()
        p.neckline(accent, 94, 9)
        p.collar(shade, 88)
        p.path([(54, 94), (54, BOTTOM)], dark(shade), 2)
        p.rect(30, 94, 42, 102, shade)
        p.path([(30, 94), (42, 94)], dark(shade))
    elif kind == "vest":
        # A shirt with rolled sleeves, and a buttoned vest over it.
        p.body(accent, 1)
        p.neck()
        p.collar("#fffaf0", 86)
        p.both([(26, 82), (44, 76), (52, 96), (52, BOTTOM), (24, BOTTOM)], color)
        p.path([(54, 96), (54, BOTTOM)], shade)
        for y in (100, 107):
            p.dots([(51, y)], dark(color))
    elif kind == "chef":
        p.body("#f4f0e6", 2)
        p.neck()
        p.collar("#e6e0d2", 84)
        for x in (46, 62):
            for y in (90, 98, 106):
                p.oval(x - 1, y - 1, x + 1, y + 1, "#b8b0a0")
        p.poly([(44, 74), (54, 80), (64, 74), (62, 80), (54, 84), (46, 80)], accent)


# --- Faces and extras ---


def face(p, person):
    p.ears()
    width = 23 if person.age != "old" else 24
    p.head(width, 28, 73, 13)
    lashes = "lashes" in person.extras
    p.eyes(person.iris, lid=1 if person.age != "young" else 0, bags=person.age != "young", lashes=lashes)
    if person.age == "old":
        p.wrinkles()
    brow = HAIR[person.hair_color][0] if person.hair != "bald" else HAIR[person.hair_color][0]
    p.brows(brow, 1 if "worried" in person.extras else 0, 2, 40)
    p.nose(1 if person.age == "old" else 0, 1 if person.age == "old" else 0)
    p.mouth(person.mouth, "#b04a4a" if "lipstick" in person.extras else "#8a3a34")


def extras(p, person):
    hair, light = HAIR[person.hair_color]
    if "freckles" in person.extras:
        p.dots([(38, 54), (40, 56), (42, 54), (66, 54), (68, 56), (70, 54), (39, 58), (69, 58)], p.shadow)
    if "blush" in person.extras:
        p.both([(34, 56), (40, 55), (39, 59)], "#e39c80")
    if "stubble" in person.extras:
        p.pattern(p.skin, p.shadow, lambda x, y: y > 60 and (x + 2 * y) % 3 == 0)
    if "beard" in person.extras:
        p.poly([(31, 52), (34, 62), (42, 72), (54, 76), (66, 72), (74, 62), (77, 52), (70, 60), (62, 68), (46, 68), (38, 60)], hair)
        p.path([(46, 61), (62, 61)], hair, 2)
    if "mustache" in person.extras:
        p.poly([(54, 60), (45, 61), (40, 65), (44, 66), (54, 63), (64, 66), (68, 65), (63, 61)], hair)
    if "twirl" in person.extras:
        p.poly([(54, 60), (44, 61), (38, 58), (36, 61), (44, 65), (54, 63), (64, 65), (72, 61), (70, 58), (64, 61)], hair)
    if "earrings" in person.extras:
        for x in (29, 78):
            p.oval(x, 56, x + 3, 61, GOLD)
    if "mask" in person.extras:
        # A villain's mask: it hides the eyebrows and nothing else.
        p.poly([(33, 42), (54, 44), (75, 42), (73, 53), (54, 51), (35, 53)], INK)
        for x in (41, 60):
            p.rect(x, 46, x + 7, 49, WHITE)
            p.rect(x + 3, 46, x + 5, 49, person.iris)
        # With the eyebrows hidden, the mask itself droops or frowns.
        if p.mood == "sad":
            p.both([(40, 45), (49, 45), (40, 48)], INK)
        elif p.mood == "angry":
            p.both([(40, 45), (49, 45), (49, 48)], INK)
    if "glasses" in person.extras:
        p.glasses("#2b2523")
    if "round-glasses" in person.extras:
        p.glasses("#8a5a2a", "round")
    if "cat-glasses" in person.extras:
        p.glasses("#b4483e", "cat")
    if "pencil" in person.extras:
        p.path([(76, 46), (84, 37)], "#e8a93a", 2)
    if "headset" in person.extras:
        p.draw.arc((26, 6, 82, 74), 190, 350, fill="#2b2b31", width=3)
        p.draw.rounded_rectangle((23, 40, 31, 56), radius=3, fill="#2b2b31")


def hat(p, person):
    if "cap" in person.extras:
        cap = person.accent
        p.poly([(27, 33), (29, 21), (40, 14), (62, 13), (76, 20), (80, 33)], cap)
        p.rect(52, 11, 56, 13, dark(cap))
        p.poly([(22, 34), (52, 31), (82, 34), (80, 38), (24, 38)], dark(cap))
    if "toque" in person.extras:
        p.rect(34, 24, 74, 32, "#f4f0e6")
        for x, y in ((40, 14), (54, 10), (68, 14)):
            p.oval(x - 10, y - 9, x + 10, y + 11, "#f4f0e6")
        p.path([(34, 30), (74, 30)], "#d8d0c0")
    if "helmet" in person.extras:
        p.poly([(25, 36), (27, 22), (38, 12), (54, 9), (70, 12), (81, 22), (83, 36)], person.color)
        p.rect(23, 34, 85, 37, dark(person.color))
        p.oval(48, 15, 60, 25, GOLD)
    if "scarf" in person.extras:
        # A silk scarf tied at the neck, one end hanging.
        p.poly([(44, 72), (64, 72), (66, 79), (54, 83), (42, 79)], person.accent)
        p.poly([(56, 80), (62, 80), (63, 92), (57, 90)], dark(person.accent))
    if "headscarf" in person.extras:
        scarf = person.accent
        p.poly([(28, 38), (31, 24), (42, 15), (64, 15), (76, 24), (80, 38), (68, 33), (54, 31), (40, 33)], scarf)
        for x, y in ((38, 24), (50, 19), (62, 21), (45, 28), (70, 28)):
            p.rect(x, y, x + 1, y + 1, WHITE)


def draw(person):
    p = Portrait(person.skin)
    hair, light = HAIR[person.hair_color]
    covered = any(item in person.extras for item in ("cap", "toque", "helmet", "headscarf"))
    if not covered:
        back_hair(p, person.hair, hair)
    outfit(p, person.outfit, person.color, person.accent)
    face(p, person)
    if not covered:
        front_hair(p, person.hair, hair, light)
    elif person.hair not in ("bald", "combover"):
        p.both([(29, 38), (33, 36), (33, 50), (30, 50)], hair)
    extras(p, person)
    hat(p, person)
    p.save(person.name)


PEOPLE = [
    Person("wanderley-couto", PALE, "combover", "grey", "suit", "#6a5a48", "#8c2a2a", "old", mouth="smile", extras=["mustache", "glasses"]),
    Person("katia-siqueira", TAN, "ponytail", "blond", "hoodie", "#e2608a", "#ffffff", "young", "#3a6ea5", "grin", ["lashes", "blush"]),
    Person("josue-paiva", DARK, "bald", "black", "uniform", "#2f3a5a", GOLD, mouth="calm", extras=["beard", "worried"]),
    Person("marli-teixeira", PALE, "bun", "grey", "sweater", "#7a5a8a", "#e8dcc8", "old", "#4a6a4a", "calm", ["cat-glasses", "lipstick"]),
    Person("thiago-bastos", OLIVE, "short", "black", "shirt", "#f0e0b0", "#c8403a", "young", mouth="grin", extras=["cap", "freckles"]),
    Person("rosangela-dias", BROWN, "curly", "auburn", "apron", "#e8dcd0", "#8a4a9a", mouth="smile", extras=["earrings", "lashes", "lipstick"]),
    Person("antero-pires", PALE, "sidepart", "brown", "bowtie", "#7a5a2e", "#3a6ea5", "adult", "#3a5a8a", "grin", ["mustache"]),
    Person("daiane-lopes", DARK, "long", "black", "hoodie", "#4f8a5a", "#e0d3ae", "young", mouth="calm", extras=["lashes", "headset"]),
    Person("severino-mota", TAN, "short", "white", "uniform", "#3f6fb0", "#e0b23a", "old", mouth="smile", extras=["cap", "mustache"]),
    Person("helena-brandao", PALE, "bob", "brown", "blazer", "#55606a", "#f3ead6", "adult", "#4a6a4a", "calm", ["earrings", "lipstick"]),
    Person("otavio-reis", OLIVE, "short", "black", "chef", "#ffffff", "#c8403a", mouth="grin", extras=["toque", "twirl"]),
    Person("neide-almeida", BROWN, "short", "black", "apron", "#d8a040", "#3f8f5a", "old", mouth="smile", extras=["headscarf", "earrings"]),
    Person("rogerio-fontes", TAN, "messy", "brown", "hoodie", "#26262c", "#e2b23c", "young", mouth="calm", extras=["stubble"]),
    Person("leonor-vaz", PALE, "curly", "white", "sweater", "#c8a0b8", "#f3ead6", "old", "#5a7a9a", "smile", ["round-glasses", "blush"]),
    Person("igor-nunes", PALE, "messy", "black", "hoodie", "#6a6e78", "#c8c8c8", "young", mouth="calm", extras=["glasses", "worried"]),
    Person("paula-rangel", BROWN, "ponytail", "black", "firefighter", "#b8503a", "#e8d84a", "adult", mouth="smile", extras=["helmet"]),
    Person("benedito-cruz", DARK, "bald", "white", "apron", "#5a6a7a", "#7a4a2a", "old", mouth="calm", extras=["mustache", "round-glasses", "pencil"]),
    Person("fernanda-kato", PALE, "long", "black", "blazer", "#2f7a7a", "#f3ead6", "adult", mouth="grin", extras=["lashes", "earrings"]),
    Person("gilberto-saraiva", OLIVE, "sidepart", "black", "bowtie", "#6a2f8a", "#e0b23a", "adult", mouth="grin", extras=["twirl"]),
    Person("jussara-prado", TAN, "bun", "brown", "sweater", "#3a6ea5", "#f3ead6", "adult", "#3a2418", "calm", ["glasses", "worried"]),
]

def draw_all():
    for person in PEOPLE:
        draw(person)


if __name__ == "__main__":
    draw_moods(draw_all)
    print(len(PEOPLE), "clients")
