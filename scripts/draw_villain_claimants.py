"""The villains who come to the booth as clients, in the style of draw_claimant_portraits.py.

Run from the project root: python scripts/draw_villain_claimants.py
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from draw_claimant_portraits import BOTTOM, GOLD, INK, OLIVE, PALE, TAN, WHITE, Portrait  # noqa: E402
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


def henchmen():
    """Two henchmen: a jumpsuit of the Sindicato and a mask that hides nothing."""
    for person in (
        Person("henchman-jurandir", TAN, "short", "black", "uniform", SYNDICATE, GOLD, "adult", mouth="calm", extras=["stubble", "mask", "worried"]),
        Person("henchman-rosineide", OLIVE, "ponytail", "auburn", "uniform", SYNDICATE, GOLD, "adult", mouth="smile", extras=["mask", "earrings", "lashes"]),
    ):
        draw_person(person)


if __name__ == "__main__":
    mecha_doom()
    pyro_maniac()
    henchmen()
