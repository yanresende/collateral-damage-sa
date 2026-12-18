"""The villains who come to the booth as clients, in the style of draw_claimant_portraits.py.

Run from the project root: python scripts/draw_villain_claimants.py
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from draw_claimant_portraits import BOTTOM, GOLD, INK, OLIVE, PALE, TAN, WHITE, Portrait, draw_moods  # noqa: E402
from draw_varied_claimants import Person, draw as draw_person  # noqa: E402

# Brushed steel in place of skin: base, shadow, line, highlight.
STEEL = ("#9aa2ab", "#6d747d", "#2c3036", "#d2d8de")
SYNDICATE = "#5b2a7a"


def fissure(p, x, y, color=GOLD):
    """The Sindicato da Fissura badge: a crack through a circle."""
    p.oval(x - 6, y - 6, x + 6, y + 6, INK)
    p.oval(x - 5, y - 5, x + 5, y + 5, SYNDICATE)
    p.path([(x - 1, y - 5), (x + 2, y - 1), (x - 2, y + 1), (x + 1, y + 5)], color)


def mecha_doom():
    p = Portrait(STEEL)
    armor, plate = "#3d4048", "#565a64"
    p.body(armor, 4)
    p.poly([(14, 92), (30, 84), (40, 96), (26, 104)], plate)
    p.poly(p.mirror([(14, 92), (30, 84), (40, 96), (26, 104)]), plate)
    for x, y in ((22, 94), (30, 100), (86, 94), (78, 100)):
        p.oval(x - 1, y - 1, x + 1, y + 1, "#9aa2ab")
    fissure(p, 54, 96)
    p.rect(44, 66, 64, 80, "#2c3036")
    for y in (69, 73, 77):
        p.rect(44, y, 64, y, "#6d747d")
    # Bolts where the ears would be.
    for x in (27, 77):
        p.rect(x, 42, x + 4, 56, "#565a64")
        p.oval(x, 47, x + 4, 51, "#c4cad2")
    p.head(25, 26, 72, 16)
    p.rect(30, 30, 78, 33, "#6d747d")
    p.poly([(44, 26), (54, 18), (64, 26)], "#6d747d")
    # The visor, red and angry by design.
    p.rect(35, 43, 73, 51, INK)
    p.rect(37, 45, 71, 49, "#c8322b")
    p.rect(39, 46, 50, 47, "#ff8a6a")
    p.rect(58, 46, 69, 47, "#ff8a6a")
    # Steel lids over the visor are all the expression he has.
    if p.mood == "sad":
        p.both([(35, 43), (54, 43), (35, 49)], p.shadow)
    elif p.mood == "angry":
        p.both([(35, 43), (54, 43), (54, 49)], p.shadow)
    # A grille for a mouth.
    p.rect(44, 58, 64, 67, "#2c3036")
    for x in range(46, 64, 3):
        p.rect(x, 59, x, 66, "#6d747d")
    p.path([(36, 38), (42, 40)], "#2c3036")
    p.path([(72, 38), (66, 40)], "#2c3036")
    p.save("mecha-doom")


def pyro_maniac():
    p = Portrait(PALE)
    suit, flame, flame_light = "#2a5aa8", "#3f8cf0", "#a8d8ff"
    # Hair in blue fire, the only color he trusts.
    for x, y, tip in ((30, 30, 8), (38, 24, 4), (46, 20, 0), (54, 18, -2), (62, 20, 0), (70, 24, 4), (78, 30, 8)):
        p.poly([(x - 6, y + 8), (x, y + tip - 12), (x + 6, y + 8)], flame)
        p.poly([(x - 3, y + 8), (x, y + tip - 5), (x + 3, y + 8)], flame_light)
    p.body(suit, 2)
    p.neck()
    p.collar("#1c3a70", 86)
    p.poly([(46, 92), (54, 86), (62, 92), (58, 104), (50, 104)], "#f0a020")
    p.poly([(50, 96), (54, 90), (58, 96), (54, 102)], "#ffe08a")
    p.ears()
    p.head(23, 28, 72, 13)
    p.eyes("#2a5aa8", lid=0)
    p.brows("#1d1412", -2, 2, 40)
    p.nose(0)
    p.mouth("grin")
    # Welding goggles pushed up, and a match behind the ear.
    p.rect(36, 31, 72, 36, "#3a3430")
    for x in (40, 58):
        p.oval(x, 29, x + 10, 38, "#3a3430")
        p.oval(x + 2, 31, x + 8, 36, "#f0a020")
    p.path([(77, 47), (84, 36)], "#e8d8b0", 2)
    p.rect(83, 34, 85, 36, "#c8322b")
    p.save("pyro-maniac")


def story_people():
    """Story clients from days 8 to 19."""
    for person in (
        Person("celeste-amaral", PALE, "bun", "grey", "apron", "#4f8a4a", "#f3ead6", "old", mouth="calm", extras=["round-glasses", "earrings"]),
        Person("osvaldo-brito", TAN, "combover", "grey", "shirt", "#e0b23a", "#2a2522", "old", mouth="calm", extras=["mustache", "worried"]),
        Person("dona-lurdes", OLIVE, "bun", "grey", "cardigan", "#7a3b6e", "#f3ead6", "old", mouth="stern", extras=["glasses", "earrings", "scarf"]),
        Person("celso-bastos", PALE, "slick", "black", "suit", "#2f3542", "#c8322b", "mid", mouth="stern", extras=["glasses"]),
        Person("helena-vasconcelos", TAN, "bob", "brown", "sweater", "#3c5878", "#e8dfc8", "mid", mouth="calm", extras=["earrings", "worried"]),
        Person("ademir-furtado", OLIVE, "slick", "brown", "suit", "#4a5d4e", "#e0b23a", "mid", mouth="grin", extras=["mustache"]),
        Person("vera-lins", PALE, "bob", "black", "jacket", "#5c4033", "#e8dfc8", "mid", mouth="stern", extras=["glasses"]),
        Person("impostor-mimic", TAN, "parted", "black", "jacket", "#2eb8a6", "#e8b83a", "mid", mouth="grin", extras=["glasses"]),
        Person("marquinhos", OLIVE, "curly", "brown", "shirt", "#d96b27", "#f3ead6", "young", mouth="grin", extras=["cap"]),
        Person("gilson-pecanha", TAN, "combover", "brown", "vest", "#6e4b3a", "#e8dfc8", "mid", mouth="grin", extras=["mustache"]),
        Person("pedro-soares", PALE, "parted", "brown", "hoodie", "#b0261e", "#2b4d8c", "young", mouth="calm", extras=["round-glasses", "worried"]),
        Person("waldemar-paiva", OLIVE, "bald", "grey", "shirt", "#5a6b7c", "#f3ead6", "old", mouth="grin", extras=["glasses", "mustache"]),
        Person("claudio-rival", PALE, "slick", "black", "suit", "#3a4a5e", "#e0b23a", "mid", mouth="grin", extras=["glasses"]),
    ):
        draw_person(person)


def captain_comet():
    """The hero in person: square jaw, red cape, a comet on the chest and a smile for the cameras."""
    p = Portrait(PALE)
    red, blue = "#c8322b", "#2a4fa8"
    p.body(red, 4)
    p.body(blue, 0)
    p.neck(2)
    p.collar(red, 82)
    # The comet on the chest.
    p.oval(46, 88, 62, 104, GOLD)
    p.poly([(54, 92), (58, 97), (54, 102), (50, 97)], red)
    p.path([(36, 88), (46, 96)], GOLD, 2)
    p.ears(25)
    p.head(25, 26, 74, 15)
    p.eyes("#2a6fc0", lid=1)
    p.brows("#3a2418", -1, 2, 40)
    p.nose(1)
    p.mouth("grin")
    # A chin dimple and a perfect wave of hair.
    p.rect(53, 69, 55, 70, p.shadow)
    p.poly([(28, 40), (32, 24), (48, 16), (66, 18), (80, 30), (80, 40), (72, 30), (56, 28), (40, 34)], "#3a2418")
    p.poly([(44, 22), (58, 18), (70, 22), (60, 26), (48, 28)], "#6a4a30")
    p.save("captain-comet")


def henchmen():
    """Two henchmen: a jumpsuit of the Sindicato and a mask that hides nothing."""
    for person in (
        Person("henchman-jurandir", TAN, "short", "black", "uniform", SYNDICATE, GOLD, "adult", mouth="calm", extras=["stubble", "mask", "worried"]),
        Person("henchman-rosineide", OLIVE, "ponytail", "auburn", "uniform", SYNDICATE, GOLD, "adult", mouth="smile", extras=["mask", "earrings", "lashes"]),
    ):
        draw_person(person)


def draw_all():
    mecha_doom()
    pyro_maniac()
    henchmen()
    story_people()
    captain_comet()


if __name__ == "__main__":
    draw_moods(draw_all)
