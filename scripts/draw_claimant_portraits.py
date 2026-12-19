"""Draws the clients at the booth, to match Dona Marlene from the art pack: 104x118, shown at 3x.

Everything is drawn in flat colors; `light` then shades it all from the left, with the pack's
checkered dither. Run from the project root: python scripts/draw_claimant_portraits.py
"""

from pathlib import Path

from PIL import Image, ImageDraw

OUTPUT = Path("src/assets/office/cliente")
SIZE = (104, 118)
BOTTOM = 108
CENTER = 54

# Skin: base, shadow, line, highlight.
PALE = ("#e8b48e", "#c98d68", "#8a5438", "#f6cfae")
TAN = ("#d29766", "#b07547", "#6f4224", "#e6b384")
OLIVE = ("#c68a58", "#a06a3e", "#63391f", "#dba674")
BROWN = ("#a86c43", "#85502e", "#4e2b18", "#c48658")
DARK = ("#7c4c32", "#5f3723", "#351c11", "#976242")

WHITE = "#f3ead6"
INK = "#1d1412"

# The faces after the stamp: sad when denied, angry when accused of fraud. None is the greeting.
MOODS = (None, "sad", "angry")
GOLD = "#e0b23a"


class Portrait:
    """`mood` is set by `draw_moods` and replaces the brows and the mouth of the recipe."""

    mood = None

    def __init__(self, skin):
        self.image = Image.new("RGBA", SIZE)
        self.draw = ImageDraw.Draw(self.image)
        self.skin, self.shadow, self.line, self.glow = skin

    # --- Primitives, all in pixels of the sprite ---

    def rect(self, x0, y0, x1, y1, color):
        self.draw.rectangle((x0, y0, x1, y1), fill=color)

    def oval(self, x0, y0, x1, y1, color):
        self.draw.ellipse((x0, y0, x1, y1), fill=color)

    def poly(self, points, color):
        self.draw.polygon(points, fill=color)

    def path(self, points, color, width=1):
        self.draw.line(points, fill=color, width=width)

    def paths(self, lines, color):
        for points in lines:
            self.path(points, color)

    def dots(self, points, color):
        self.draw.point(points, fill=color)

    def mirror(self, points):
        return [(2 * CENTER - x, y) for x, y in points]

    def both(self, points, color):
        """A shape and its reflection."""
        self.poly(points, color)
        self.poly(self.mirror(points), color)

    def pattern(self, base, color, is_marked):
        """Recolors the pixels of `base` that `is_marked(x, y)` picks."""
        target = (*Image.new("RGB", (1, 1), base).getpixel((0, 0)), 255)
        for y in range(SIZE[1]):
            for x in range(SIZE[0]):
                if is_marked(x, y) and self.image.getpixel((x, y)) == target:
                    self.dots([(x, y)], color)

    # --- Body ---

    def body(self, color, wide=0):
        side = [(9 - wide, BOTTOM), (11 - wide, 98), (14 - wide, 90), (25 - wide, 82), (40, 76), (54, 76)]
        self.poly(side + self.mirror(side)[::-1], color)

    def neck(self, wide=0):
        self.rect(45 - wide, 66, 63 + wide, 80, self.skin)
        self.rect(45 - wide, 71, 63 + wide, 75, self.shadow)

    def neckline(self, color, depth=96, wide=10):
        """The shirt or skin seen between the two sides of a coat."""
        self.poly([(CENTER - wide, 76), (CENTER + wide, 76), (CENTER, depth)], color)

    def lapels(self, color, depth=98):
        self.both([(44, 75), (38, 79), (44, 88), (41, 90), (53, depth), (53, 94)], color)

    def collar(self, color, drop=86):
        self.both([(44, 74), (41, 78), (45, drop), (53, 80)], color)

    def apron(self, color, strap):
        self.poly([(35, 86), (46, 90), (62, 90), (73, 86), (80, BOTTOM), (28, BOTTOM)], color)
        self.path([(35, 86), (41, 76)], strap, 3)
        self.path([(73, 86), (67, 76)], strap, 3)

    # --- Head ---

    def head(self, width=24, top=28, chin=72, jaw=13):
        left, right = CENTER - width, CENTER + width
        self.oval(left, top, right, top + 44, self.skin)
        cheek = top + 24
        side = [(left, cheek), (left + 2, cheek + 8), (CENTER - jaw, chin - 3), (CENTER - jaw + 5, chin)]
        self.poly(side + self.mirror(side)[::-1], self.skin)
        # Light on the forehead and the cheekbone.
        self.oval(40, 36, 52, 41, self.glow)
        self.oval(left + 5, 52, left + 12, 56, self.glow)

    def ears(self, width=24, y=46):
        for x in (CENTER - width - 2, CENTER + width - 2):
            self.oval(x, y, x + 4, y + 10, self.skin)
            self.rect(x + 2, y + 3, x + 2, y + 6, self.shadow)

    def eyes(self, iris="#3a2418", lid=0, bags=False, lashes=False):
        for x in (41, 60):
            self.rect(x, 46, x + 7, 49, WHITE)
            self.rect(x + 3, 46, x + 5, 49, iris)
            self.rect(x + 4, 47, x + 4, 48, INK)
            self.dots([(x + 3, 46)], "#ffffff")
            self.rect(x - 1, 45, x + 8, 45, self.line)
            if lid:
                self.rect(x, 45, x + 7, 45 + lid, self.shadow)
                self.rect(x, 45 + lid, x + 7, 45 + lid, self.line)
            self.rect(x + 1, 50, x + 6, 50, self.shadow)
            if bags:
                self.path([(x, 52), (x + 2, 53), (x + 6, 53), (x + 7, 52)], self.shadow)
        if lashes:
            self.path([(38, 44), (40, 45)], INK)
            self.path([(69, 45), (71, 44)], INK)
            self.rect(40, 45 + lid, 49, 45 + lid, INK)
            self.rect(59, 45 + lid, 68, 45 + lid, INK)

    def brows(self, color, tilt=0, thick=1, y=41):
        """Positive tilt worries; negative tilt frowns."""
        if self.mood:
            tilt, thick = (2 if self.mood == "sad" else -2), max(thick, 2)
        for step in range(thick):
            self.path([(40, y + tilt + step), (49, y - tilt + step)], color)
            self.path([(59, y - tilt + step), (68, y + tilt + step)], color)

    def nose(self, wide=0, long=0):
        self.path([(56, 47), (57, 54 + long)], self.shadow)
        self.rect(50 - wide, 57 + long, 58 + wide, 59 + long, self.shadow)
        self.rect(52, 53 + long, 54, 57 + long, self.glow)
        self.rect(50 - wide, 59 + long, 52 - wide, 59 + long, self.line)
        self.rect(56 + wide, 59 + long, 58 + wide, 59 + long, self.line)

    def mouth(self, kind="calm", color="#8a3a34"):
        kind = self.mood or kind
        if kind == "angry":
            self.poly([(45, 68), (48, 63), (60, 63), (63, 68)], INK)
            self.rect(49, 64, 59, 65, "#fbf6e8")
            self.path([(44, 69), (45, 68)], self.line)
            self.path([(63, 68), (64, 69)], self.line)
        elif kind == "grin":
            self.poly([(44, 63), (64, 62), (61, 68), (48, 68)], INK)
            self.rect(47, 63, 61, 65, "#fbf6e8")
            self.path([(43, 62), (44, 63)], self.line)
            self.path([(64, 62), (65, 60)], self.line)
        elif kind == "smile":
            self.path([(45, 63), (47, 65), (61, 65), (63, 63)], self.line)
            self.rect(48, 66, 60, 67, color)
        elif kind == "sad":
            self.path([(46, 67), (48, 65), (60, 65), (62, 67)], self.line)
            self.rect(49, 66, 59, 67, color)
        else:
            self.rect(46, 64, 62, 65, color)
            self.rect(48, 66, 60, 66, self.shadow)

    def wrinkles(self):
        self.path([(44, 37), (62, 37)], self.shadow)
        self.path([(46, 34), (60, 34)], self.shadow)
        for points in ([(41, 57), (42, 61), (44, 63)], [(36, 47), (38, 48)], [(36, 50), (38, 49)]):
            self.path(points, self.shadow)
            self.path(self.mirror(points), self.shadow)

    def glasses(self, color, shape="square"):
        for x in (37, 57):
            self.path([(x + 4, 51), (x + 10, 44)], "#9fb9bd")
            if shape == "round":
                self.draw.ellipse((x + 1, 41, x + 13, 53), outline=color)
            else:
                self.draw.rounded_rectangle((x, 42, x + 14, 53), radius=3, outline=color)
        if shape == "cat":
            self.both([(37, 46), (32, 39), (43, 42)], color)
        self.path([(51, 46), (57, 46)], color)
        self.path([(31, 46), (37, 46)], color)
        self.path([(71, 46), (77, 46)], color)

    # --- Finish ---

    def light(self):
        """Brightest on the left, in bands that blend through a checkerboard."""
        bands = [(26, 1.14), (46, 1.05), (60, 0.93), (74, 0.78), (200, 0.62)]
        for y in range(SIZE[1]):
            for x in range(SIZE[0]):
                red, green, blue, alpha = self.image.getpixel((x, y))
                if not alpha:
                    continue
                is_light = (x + y) % 2 == 0
                at = x + (4 if is_light else -4)
                factor = next(value for limit, value in bands if at < limit)
                factor *= 1.03 if is_light else 0.98
                pixel = tuple(min(255, round(value * factor)) for value in (red, green, blue))
                self.image.putpixel((x, y), (*pixel, 255))

    def save(self, name):
        self.draw.rectangle((0, BOTTOM + 1, SIZE[0], SIZE[1]), fill=(0, 0, 0, 0))
        self.light()
        suffix = f"-{self.mood}" if self.mood else ""
        self.image.save(OUTPUT / f"claimant-{name}{suffix}.png")


def draw_moods(draw_all):
    """Runs `draw_all` once for each mood."""
    for mood in MOODS:
        Portrait.mood = mood
        draw_all()
    Portrait.mood = None


# --- The fixed cases ---


def ze_da_banca():
    p = Portrait(TAN)
    white, grey = "#e9e4da", "#b9b2a6"
    p.body("#7d8f6a")
    p.neck()
    p.collar("#efe6cf", 88)
    # The newsstand apron, with a paper in its pocket.
    p.apron("#8c4a32", "#6b3523")
    p.rect(48, 91, 60, 99, "#e8e2d0")
    for y in (93, 95):
        p.rect(50, y, 58, y, "#8f887a")
    p.rect(45, 97, 63, 108, "#6b3523")
    p.ears()
    p.head(24, 28, 72, 14)
    p.both([(30, 40), (34, 38), (33, 52), (30, 50)], grey)
    p.wrinkles()
    p.eyes(lid=1)
    p.brows(white, 1, 3, 40)
    p.nose(2, 1)
    p.mouth("smile")
    # A mustache that has seen thirty years of headlines.
    p.poly([(54, 60), (46, 61), (39, 66), (41, 69), (50, 67), (54, 65), (58, 67), (67, 69), (69, 66), (62, 61)], white)
    p.paths([[(44, 65), (50, 63)], [(58, 63), (64, 65)], [(42, 67), (47, 66)]], grey)
    # Flat cap.
    cap, cap_dark = "#6f6a5e", "#4b473f"
    p.poly([(26, 33), (29, 22), (40, 14), (62, 13), (76, 20), (81, 31), (80, 36), (27, 37)], cap)
    p.pattern(cap, "#8d8777", lambda x, y: (x + 2 * y) % 5 == 0)
    p.poly([(24, 35), (38, 32), (68, 32), (82, 35), (74, 40), (54, 37), (33, 40)], cap_dark)
    p.rect(52, 12, 56, 14, cap_dark)
    # The pencil behind the ear.
    p.path([(76, 46), (84, 37)], "#e8a93a", 2)
    p.save("ze-da-banca")


def draw_trambique(name, jacket, check, shirt, hair, is_cousin=False, outfit=None):
    """Two cousins, one tailor. `outfit` is how Valdir comes back: rich, or straight from jail."""
    p = Portrait(OLIVE)
    p.body(jacket, 1)
    if outfit == "jail":
        p.pattern(jacket, check, lambda x, y: y % 9 < 4)
    else:
        p.pattern(jacket, check, lambda x, y: x % 9 == 0 or y % 8 == 0)
    p.neck()
    p.neckline(p.skin, 104, 12)
    p.both([(42, 73), (34, 78), (43, 94), (53, 106), (49, 90)], shirt)
    p.dots([(51, 92), (54, 94), (57, 92), (53, 96)], p.line)
    if outfit == "jail":
        # The number he still wears.
        p.rect(64, 96, 82, 103, WHITE)
        p.paths([[(67, 98), (67, 101)], [(70, 98), (72, 98), (71, 101)], [(75, 98), (75, 101)], [(78, 98), (80, 98), (79, 101)]], INK)
    else:
        p.path([(44, 80), (47, 88), (54, 92), (61, 88), (64, 80)], GOLD, 2)
        p.rect(52, 92, 56, 96, "#ffd95e")
    if outfit == "rich":
        p.path([(41, 80), (44, 92), (54, 100), (64, 92), (67, 80)], GOLD, 3)
        p.rect(49, 98, 59, 107, "#ffd95e")
        p.path([(57, 100), (51, 100), (51, 102), (57, 102), (57, 105), (51, 105)], "#8a5a12")
        p.path([(54, 99), (54, 106)], "#8a5a12")
    p.ears()
    p.head(22, 29, 73, 12)
    p.eyes(lid=1)
    if p.mood:
        p.brows(hair, 0, 2, 40)
    else:
        p.path([(40, 41), (49, 42)], hair, 2)
        p.path([(59, 39), (64, 36), (68, 38)], hair, 2)
    p.nose(0, 1)
    p.mouth("grin")
    if p.mood != "sad":
        p.rect(57, 63, 58, 65, "#ffcf3d")
    p.path([(45, 61), (53, 60)], hair)
    p.path([(55, 60), (64, 59)], hair)
    p.path([(40, 58), (42, 62)], p.shadow)
    # Hair that took a whole jar of gel.
    p.poly([(31, 46), (31, 30), (36, 21), (48, 17), (64, 18), (74, 24), (77, 34), (77, 46), (74, 40), (72, 32), (58, 30), (42, 31), (35, 34), (34, 42)], hair)
    p.paths([[(36, 27), (48, 20), (62, 20)], [(38, 29), (50, 23), (68, 24)], [(50, 27), (72, 28)]], "#6d625e")
    if is_cousin:
        # Dark glasses and a goatee: a whole new person.
        for x in (37, 56):
            p.draw.rounded_rectangle((x, 43, x + 15, 53), radius=4, fill="#17151a")
            p.path([(x + 3, 50), (x + 8, 45)], "#6a6f80")
        p.path([(50, 45), (58, 45)], "#17151a", 2)
        p.path([(31, 46), (37, 46)], "#17151a")
        p.path([(71, 46), (77, 46)], "#17151a")
        p.poly([(49, 69), (59, 69), (57, 76), (51, 76)], hair)
    p.save(name)


def valdir_trambique():
    draw_trambique("valdir-trambique", "#c08a2c", "#8c5a1c", "#7a3f7c", "#241a18")


def valdir_rich():
    draw_trambique("valdir-trambique-rich", "#6a3f8f", "#8f62b5", "#f1ead8", "#241a18", outfit="rich")


def valdir_jail():
    draw_trambique("valdir-trambique-jail", "#e8e4d8", "#34363f", "#e8e4d8", "#241a18", outfit="jail")


def valter_trambique():
    draw_trambique("valter-trambique", "#4f8a6a", "#2f5f48", "#c8642e", "#7a4a26", is_cousin=True)


def frankie_reyes():
    p = Portrait(BROWN)
    jacket, cap, hair = "#34405f", "#2c3350", "#1e1614"
    p.body(jacket)
    p.neck()
    p.neckline(WHITE, 102, 11)
    p.lapels("#262f4a", 104)
    p.collar("#fffaf0", 84)
    p.poly([(51, 80), (57, 80), (56, 84), (59, 101), (54, 106), (49, 101), (52, 84)], "#17181f")
    p.rect(28, 96, 29, 97, GOLD)
    p.rect(28, 103, 29, 104, GOLD)
    p.ears()
    p.head(23, 28, 73, 13)
    p.both([(31, 36), (34, 36), (34, 50), (32, 50)], hair)
    p.pattern(p.skin, p.shadow, lambda x, y: y > 61 and (x + 2 * y) % 4 == 0)
    p.eyes(lid=1, bags=True)
    p.brows(hair, 1, 2)
    p.nose(1)
    p.mouth("sad", "#7a3b30")
    p.path([(41, 58), (42, 62)], p.shadow)
    p.path([(67, 58), (66, 62)], p.shadow)
    # The driver's cap, pulled low.
    p.poly([(25, 27), (28, 17), (42, 11), (66, 11), (80, 17), (83, 27), (77, 33), (31, 33)], cap)
    p.path([(28, 18), (42, 12), (66, 12)], "#56618a")
    p.rect(31, 29, 77, 34, "#14161f")
    p.rect(31, 29, 77, 29, GOLD)
    p.poly([(31, 35), (77, 35), (73, 39), (54, 41), (35, 39)], "#0f1017")
    p.path([(36, 37), (50, 38)], "#5a6078")
    p.oval(50, 19, 58, 27, GOLD)
    p.oval(52, 21, 56, 25, "#8c3a2e")
    p.save("frankie-reyes")


def frankie_collector():
    """O Cobrador: the same man, in a welder's coat, with the headlight of his sedan on the face."""
    p = Portrait(BROWN)
    coat, plate, chrome = "#2a2d38", "#5c6068", "#b9bec6"
    p.body(coat, 5)
    p.neck()
    p.collar("#1f212a", 88)
    p.lapels("#1f212a", 104)
    # Pieces of the car welded on the shoulders.
    p.both([(9, 100), (14, 88), (31, 80), (38, 84), (30, 96), (20, 102)], plate)
    p.paths([[(14, 90), (31, 82)], [(19, 100), (33, 88)]], "#e08a3a")
    p.paths([[(77, 82), (94, 90)], [(75, 88), (89, 100)]], "#e08a3a")
    p.ears()
    p.head(23, 24, 74, 13)
    p.both([(31, 34), (36, 24), (54, 19), (54, 27), (37, 34), (34, 48)], "#1e1614")
    p.pattern(p.skin, p.shadow, lambda x, y: y > 60 and (x + 2 * y) % 3 == 0)
    p.brows("#1e1614", 1, 2)
    p.mouth("calm", "#7a3b30")
    # The strap, the chrome rim and the lamp, over both eyes.
    p.rect(29, 43, 79, 47, "#17181f")
    p.oval(36, 27, 72, 60, "#17181f")
    p.oval(37, 28, 71, 59, chrome)
    p.oval(40, 31, 68, 56, "#e8c766")
    p.oval(43, 33, 65, 54, "#ffe9a0")
    p.oval(48, 37, 60, 49, "#fffbe6")
    p.paths([[(47, 32), (47, 55)], [(54, 31), (54, 56)], [(61, 32), (61, 55)]], "#d9b95c")
    p.save("frankie-collector")


# --- The drawn clients ---


def osvaldo_pinheiro():
    p = Portrait(PALE)
    grey, dark = "#8f8a84", "#5f5a56"
    p.body("#e2b23c", 4)
    p.neck(3)
    p.collar("#f2c95a", 88)
    p.path([(54, 84), (54, BOTTOM)], "#a87a1e")
    # Taxi squares across the chest.
    p.pattern("#e2b23c", INK, lambda x, y: 97 <= y <= 104 and (x // 4 + (y - 97) // 4) % 2 == 0)
    p.ears(26)
    p.head(26, 26, 74, 18)
    p.path([(45, 72), (54, 74), (63, 72)], p.shadow)
    p.both([(27, 36), (31, 32), (32, 50), (28, 50)], grey)
    p.paths([[(36, 28), (48, 24), (62, 26)], [(38, 30), (52, 26), (66, 29)]], grey)
    p.path([(44, 36), (62, 36)], p.shadow)
    p.eyes("#4a6a4a")
    p.brows(dark, 0, 2)
    p.nose(2)
    p.mouth("calm")
    p.poly([(45, 61), (54, 60), (64, 61), (66, 65), (54, 64), (43, 65)], dark)
    p.both([(34, 56), (40, 55), (39, 59)], "#e39c80")
    p.save("osvaldo-pinheiro")


def celia_nakamura():
    p = Portrait(PALE)
    hair = "#2a242e"
    p.poly([(26, 70), (26, 34), (34, 20), (54, 14), (74, 20), (82, 34), (82, 70), (72, 74), (36, 74)], hair)
    p.body("#e4ebeb")
    p.neck()
    p.neckline("#5fb0b5", 98, 10)
    p.lapels("#c5d0d1", 104)
    p.rect(26, 94, 38, 95, "#aab8ba")
    p.rect(28, 88, 29, 95, "#3a6ea5")
    p.rect(33, 89, 34, 95, "#c8403a")
    p.head(22, 28, 71, 10)
    p.eyes("#2a1a16", lid=1, lashes=True)
    p.brows(hair, 0, 1, 40)
    p.nose(-1)
    p.mouth("smile", "#b8504e")
    # A straight fringe, and the bob closing on the cheeks.
    p.poly([(30, 38), (33, 24), (54, 16), (75, 24), (78, 38)], hair)
    p.both([(26, 34), (33, 32), (34, 56), (37, 70), (27, 70)], hair)
    p.paths([[(38, 24), (50, 19), (60, 19)], [(40, 27), (44, 36)], [(29, 44), (30, 62)], [(62, 25), (64, 36)]], "#6b6478")
    p.glasses("#b4483e", "round")
    # The mask, pulled under the chin.
    p.poly([(38, 71), (54, 73), (70, 71), (66, 80), (54, 83), (42, 80)], "#a8d8dc")
    p.path([(42, 75), (54, 77), (66, 75)], "#78b3b9")
    p.save("celia-nakamura")


def tobias_ferraz():
    p = Portrait(TAN)
    hair, curl = "#5a3420", "#8d5833"
    for x, y in ((27, 34), (25, 44), (26, 54), (30, 62), (81, 34), (83, 44), (82, 54), (78, 62)):
        p.oval(x - 8, y - 8, x + 8, y + 8, hair)
    p.body("#3f5a48")
    p.neck()
    p.neckline("#e0d3ae", 98, 10)
    p.rect(43, 73, 65, 82, "#e0d3ae")
    p.rect(43, 76, 65, 76, "#b9aa80")
    p.lapels("#2f4536", 104)
    # An eighth note on the lapel.
    p.rect(30, 88, 31, 98, GOLD)
    p.oval(26, 96, 31, 100, GOLD)
    p.path([(31, 88), (35, 92)], GOLD, 2)
    p.head(22, 29, 72, 11)
    p.eyes("#4f6b3a")
    p.brows(hair, 1, 2, 39)
    p.nose(0, 1)
    p.mouth("smile")
    p.poly([(48, 69), (60, 69), (58, 75), (54, 77), (50, 75)], hair)
    p.path([(46, 62), (53, 61), (55, 61), (62, 62)], hair, 2)
    for x, y, r in ((34, 28, 8), (42, 21, 8), (53, 18, 9), (64, 21, 8), (74, 28, 8), (48, 27, 5), (60, 27, 5)):
        p.oval(x - r, y - r, x + r, y + r, hair)
    for x, y in ((30, 26), (40, 18), (52, 14), (64, 18), (74, 26), (48, 25), (22, 44), (24, 58), (84, 42), (82, 58), (58, 24)):
        p.draw.arc((x - 4, y - 3, x + 4, y + 5), 180, 350, fill=curl)
    p.glasses("#2b2523", "round")
    p.save("tobias-ferraz")


def ivone_batista():
    p = Portrait(DARK)
    scarf, scarf_dark = "#e07a92", "#b2506c"
    p.body("#f0dcdc")
    p.neck()
    p.neckline(p.skin, 90, 10)
    p.apron("#d8647e", scarf_dark)
    # A cupcake on the bib.
    p.poly([(48, 100), (60, 100), (58, 107), (50, 107)], "#f3d9a0")
    p.oval(47, 94, 61, 102, "#fff3ea")
    p.oval(52, 91, 56, 95, "#c8322b")
    p.ears()
    p.head(24, 29, 73, 15)
    p.eyes("#2a1610", lashes=True)
    p.brows("#241512", 0, 2, 40)
    p.nose(2)
    p.mouth("smile", "#b04a4a")
    # Flour on the cheek.
    p.dots([(36, 56), (37, 54), (38, 57), (39, 55), (40, 58), (41, 56), (38, 59), (35, 58)], "#fff8ef")
    p.poly([(28, 38), (31, 24), (42, 15), (64, 15), (76, 24), (80, 38), (68, 33), (54, 31), (40, 33)], scarf)
    for x, y in ((38, 24), (48, 19), (60, 20), (70, 27), (44, 28), (56, 26), (33, 32), (66, 31)):
        p.rect(x, y, x + 1, y + 1, "#fff3ea")
    p.poly([(60, 15), (72, 4), (78, 11), (66, 18)], scarf_dark)
    p.poly([(60, 15), (51, 5), (60, 3), (66, 14)], scarf)
    p.rect(60, 12, 66, 18, scarf_dark)
    for x in (30, 77):
        p.rect(x, 57, x + 1, 60, GOLD)
    p.save("ivone-batista")


def rubens_calado():
    p = Portrait(BROWN)
    hair, hair_light = "#a5a09b", "#d2cdc7"
    p.body("#7a2f35")
    p.neck()
    p.neckline(WHITE, 100, 11)
    p.lapels("#5a2026", 104)
    p.collar("#fff8ea", 85)
    p.both([(54, 82), (46, 78), (46, 87)], GOLD)
    p.head(23, 28, 73, 14)
    p.eyes("#3a2418")
    p.brows("#8b8580", 0, 2, 40)
    p.nose(1)
    p.mouth("grin")
    p.path([(41, 58), (42, 62)], p.shadow)
    p.path([(67, 58), (66, 62)], p.shadow)
    # Radio hair: nobody sees it, he combs it anyway.
    p.poly([(31, 42), (30, 30), (34, 18), (46, 12), (64, 12), (76, 18), (79, 30), (77, 42), (74, 33), (62, 29), (44, 31), (35, 34)], hair)
    p.paths([[(36, 25), (46, 16), (62, 15)], [(39, 28), (50, 21), (68, 20)], [(48, 28), (60, 24), (74, 27)]], hair_light)
    # Headphones and their microphone.
    p.draw.arc((26, 6, 82, 74), 190, 350, fill="#2b2b31", width=4)
    for x in (23, 75):
        p.draw.rounded_rectangle((x, 38, x + 10, 60), radius=4, fill="#2b2b31")
        p.rect(x + 3, 42, x + 7, 56, "#c8403a")
    p.path([(29, 58), (33, 70), (40, 72)], "#2b2b31", 2)
    p.oval(39, 69, 46, 75, "#55555d")
    p.save("rubens-calado")


def graca_monteiro():
    p = Portrait(PALE)
    hair, hair_light = "#a8452a", "#d06a3c"
    p.poly([(26, 88), (24, 60), (26, 34), (36, 19), (54, 14), (72, 19), (82, 34), (84, 60), (82, 88), (70, 84), (38, 84)], hair)
    p.body("#f0e3c0")
    p.neck()
    p.neckline(p.skin, 90, 11)
    p.apron("#4f8052", "#3a6440")
    for x, color in ((48, "#f2c744"), (54, "#e2607a"), (60, "#f0f0f0")):
        p.rect(x, 95, x, 102, "#8fc06a")
        p.oval(x - 2, 92, x + 2, 96, color)
    p.rect(44, 101, 64, 108, "#3a6440")
    p.head(22, 28, 71, 10)
    p.eyes("#3f7d4a", lashes=True)
    p.brows(hair, 1, 1, 40)
    p.nose(-1)
    p.mouth("smile", "#c4504e")
    p.dots([(38, 54), (40, 56), (42, 54), (44, 56), (64, 56), (66, 54), (68, 56), (70, 54)], p.shadow)
    p.poly([(30, 46), (30, 30), (40, 18), (56, 15), (70, 19), (78, 32), (78, 46), (74, 38), (62, 27), (46, 32), (35, 38)], hair)
    p.both([(24, 50), (31, 42), (33, 60), (37, 80), (31, 92), (25, 86)], hair)
    p.paths([[(34, 30), (44, 21), (58, 18)], [(38, 33), (50, 25), (60, 23)], [(28, 52), (29, 76)], [(32, 64), (34, 84)], [(79, 54), (78, 78)]], hair_light)
    for dx, dy in ((-4, 0), (4, 0), (0, -4), (0, 4)):
        p.oval(36 + dx - 3, 29 + dy - 3, 36 + dx + 3, 29 + dy + 3, "#ffe6ee")
    p.oval(34, 27, 38, 31, "#f2c744")
    p.save("graca-monteiro")


def edgar_wolff():
    p = Portrait(PALE)
    white, grey = "#e6e2dc", "#b3aea8"
    p.body("#5b5f52")
    p.neck()
    p.neckline(WHITE, 102, 11)
    p.lapels("#474b40", 104)
    p.collar("#fffaf0", 84)
    p.both([(54, 82), (45, 78), (45, 88)], "#7a2f35")
    p.rect(52, 80, 56, 85, "#5a2026")
    # Watch chain.
    p.path([(22, 98), (30, 104), (40, 100)], GOLD)
    p.ears(22)
    for x in (22, 70):
        p.oval(x, 32, x + 16, 52, white)
    p.head(22, 25, 73, 11)
    p.oval(40, 29, 52, 34, p.glow)
    p.wrinkles()
    p.eyes("#4a6d8c")
    p.brows(white, 1, 2, 40)
    p.nose(0, 2)
    p.mouth("calm")
    p.poly([(47, 69), (61, 69), (58, 77), (54, 80), (50, 77)], white)
    p.paths([[(51, 72), (52, 77)], [(56, 71), (56, 77)], [(25, 38), (27, 46)], [(82, 38), (81, 46)]], grey)
    # The watchmaker's loupe over one eye.
    p.oval(56, 40, 72, 55, "#2b2523")
    p.oval(58, 42, 70, 53, GOLD)
    p.oval(60, 44, 68, 51, "#bfe0e6")
    p.path([(62, 49), (66, 45)], "#ffffff")
    p.path([(71, 44), (77, 40)], "#2b2523", 2)
    p.save("edgar-wolff")


def sonia_duarte():
    p = Portrait(DARK)
    hair, hair_light = "#4a2a1c", "#7a4a2e"
    p.poly([(28, 64), (25, 46), (27, 30), (38, 17), (56, 13), (72, 18), (81, 30), (83, 46), (80, 64), (70, 68), (38, 68)], hair)
    p.body("#6d7480")
    p.neck()
    p.neckline("#f0e0c8", 100, 11)
    p.lapels("#555b66", 104)
    for x, y in ((44, 79), (46, 83), (50, 86), (54, 87), (58, 86), (62, 83), (64, 79)):
        p.oval(x - 1, y - 1, x + 1, y + 1, "#fff6e6")
    p.rect(24, 94, 35, 95, "#474c56")
    p.path([(28, 87), (28, 94)], "#c8322b", 2)
    p.head(22, 29, 72, 11)
    p.eyes("#2a1610", lid=1, lashes=True)
    p.brows(hair, -1, 1, 40)
    p.nose(1)
    p.mouth("calm", "#a8433f")
    p.poly([(31, 48), (30, 32), (40, 19), (58, 16), (72, 21), (78, 34), (77, 48), (74, 36), (64, 30), (50, 27), (40, 35)], hair)
    p.paths([[(33, 34), (42, 23), (56, 19)], [(52, 24), (66, 24), (75, 34)], [(28, 40), (29, 58)]], hair_light)
    p.glasses("#c9a24a")
    # The chain of the reading glasses.
    p.path([(32, 47), (29, 60), (33, 74)], GOLD)
    p.path([(76, 47), (79, 60), (75, 74)], GOLD)
    p.save("sonia-duarte")


def nelson_brito():
    p = Portrait(OLIVE)
    beard, beard_light = "#9a948c", "#c9c3ba"
    coat, coat_dark = "#e0b02e", "#b3861c"
    p.body(coat, 3)
    p.neck(1)
    p.both([(40, 72), (28, 78), (36, 92), (53, 92), (48, 80)], coat_dark)
    p.path([(54, 86), (54, BOTTOM)], coat_dark, 2)
    for y in (96, 104):
        p.rect(57, y, 62, y + 1, "#4e3a14")
    p.ears()
    p.head(24, 28, 73, 14)
    p.wrinkles()
    p.eyes("#4f8296", lid=1)
    p.brows(beard, 0, 3, 40)
    # The beard wraps the jaw; the mouth opens in it.
    p.poly([(30, 50), (34, 54), (40, 60), (48, 59), (54, 61), (60, 59), (68, 60), (74, 54), (78, 50), (77, 64), (70, 76), (60, 84), (54, 86), (48, 84), (38, 76), (31, 64)], beard)
    p.paths([[(34, 58), (38, 70)], [(40, 64), (43, 76)], [(48, 70), (49, 81)], [(56, 71), (56, 82)], [(64, 66), (62, 77)], [(72, 60), (69, 70)]], beard_light)
    if p.mood:
        p.mouth()
    else:
        p.rect(48, 65, 60, 67, "#7a3b30")
    p.path([(45, 63), (54, 61), (63, 63)], beard_light, 2)
    p.nose(1)
    p.dots([(38, 55), (40, 56), (67, 55)], "#d8794e")
    hat, hat_dark = "#4f6a6e", "#36494d"
    p.poly([(32, 31), (35, 16), (44, 11), (64, 11), (73, 16), (76, 31)], hat)
    p.poly([(20, 39), (31, 28), (77, 28), (88, 39), (78, 37), (54, 34), (30, 37)], hat_dark)
    p.path([(24, 36), (34, 29), (50, 28)], "#6f8d91")
    # Lures stuck in the hat.
    p.path([(42, 20), (42, 25), (46, 25), (46, 22)], "#e6e6e6")
    p.rect(57, 20, 61, 22, "#d8543a")
    p.path([(62, 21), (65, 25)], "#e6e6e6")
    p.save("nelson-brito")


def yara_campos():
    p = Portrait(BROWN)
    hair, hair_light = "#241d20", "#5a4e54"
    p.poly([(29, 56), (27, 36), (36, 20), (54, 15), (72, 20), (81, 36), (79, 56)], hair)
    p.body("#3f8f94")
    p.neck()
    p.neckline(p.skin, 92, 11)
    p.path([(43, 76), (54, 93), (65, 76)], "#2c6b70", 2)
    # Stethoscope, and a paw on the pocket.
    p.path([(42, 77), (40, 90), (44, 99)], "#2b2b31", 2)
    p.path([(66, 77), (68, 88), (64, 98)], "#2b2b31", 2)
    p.oval(40, 98, 48, 106, "#c9ced2")
    p.oval(42, 100, 46, 104, "#8a9094")
    p.oval(75, 97, 82, 102, WHITE)
    for x, y in ((73, 94), (76, 92), (79, 92), (82, 94)):
        p.rect(x, y, x + 1, y + 1, WHITE)
    p.ears(22)
    p.head(22, 28, 71, 10)
    p.eyes("#3a2012", lashes=True)
    p.brows(hair, 0, 2, 40)
    p.nose(0)
    p.mouth("smile", "#a04640")
    p.poly([(30, 46), (30, 32), (40, 19), (54, 16), (69, 19), (78, 32), (78, 46), (74, 36), (64, 27), (54, 24), (44, 27), (35, 36)], hair)
    p.paths([[(34, 32), (44, 22), (53, 19)], [(55, 19), (66, 23), (74, 32)], [(54, 16), (54, 23)]], hair_light)
    # The braid, over the shoulder.
    for y in range(58, 100, 7):
        p.oval(25, y, 35, y + 9, hair)
        p.path([(26, y + 3), (30, y + 6), (34, y + 3)], hair_light)
    p.poly([(27, 102), (33, 102), (31, 107), (29, 107)], hair)
    p.rect(27, 99, 33, 101, "#d8643a")
    p.save("yara-campos")


def heitor_salles():
    p = Portrait(TAN)
    shirt, beard, beard_light = "#b23a34", "#3a2820", "#664a3c"
    p.body(shirt, 5)
    p.pattern(shirt, "#8f2a28", lambda x, y: x % 8 < 2)
    p.neck(6)
    p.apron("#f0ece2", "#d8d2c4")
    for x, y in ((40, 98), (43, 103), (66, 100), (69, 95)):
        p.rect(x, y, x + 1, y + 1, shirt)
    p.ears(26)
    p.head(26, 23, 75, 19)
    p.oval(38, 27, 52, 33, p.glow)
    p.path([(44, 37), (64, 37)], p.shadow)
    p.eyes("#3a2418")
    p.brows(beard, -1, 3, 40)
    p.poly([(28, 46), (32, 52), (40, 61), (54, 59), (68, 61), (76, 52), (80, 46), (79, 64), (72, 75), (62, 81), (46, 81), (36, 75), (29, 64)], beard)
    p.paths([[(33, 58), (36, 68)], [(40, 66), (42, 75)], [(50, 73), (51, 79)], [(60, 72), (60, 79)], [(70, 62), (68, 72)]], beard_light)
    if p.mood:
        p.mouth()
    else:
        p.rect(47, 65, 61, 67, "#9a4a3e")
    p.nose(3)
    p.save("heitor-salles")


def lucia_andrade():
    p = Portrait(PALE)
    grey, light = "#8d8a92", "#c3c0c8"
    p.oval(42, 6, 66, 26, grey)
    p.poly([(28, 52), (27, 36), (35, 22), (54, 16), (73, 22), (81, 36), (80, 52)], grey)
    p.body("#7d3848")
    p.neck()
    p.neckline("#efe2cc", 100, 11)
    p.lapels("#642a38", 106)
    p.both([(45, 74), (41, 79), (48, 87), (54, 80)], "#fff6e2")
    p.oval(50, 79, 58, 87, GOLD)
    p.oval(52, 81, 56, 85, "#3f8f94")
    p.ears(22)
    p.head(22, 28, 71, 10)
    p.wrinkles()
    p.eyes("#50708a", lid=1)
    p.brows("#77747c", -1, 1, 39)
    p.nose(-1, 1)
    p.mouth("calm", "#a8484c")
    p.poly([(30, 46), (30, 33), (40, 21), (54, 18), (69, 21), (78, 33), (78, 46), (73, 37), (62, 30), (54, 27), (46, 30), (36, 37)], grey)
    p.paths([[(33, 34), (43, 25), (52, 21)], [(56, 21), (66, 25), (75, 34)], [(46, 13), (54, 9), (61, 12)], [(47, 18), (55, 14), (63, 18)]], light)
    # A pencil holds the bun.
    p.path([(37, 8), (71, 22)], "#e8a93a", 2)
    p.rect(35, 6, 38, 9, "#d8643a")
    p.glasses("#6a3474", "cat")
    for x in (31, 76):
        p.rect(x, 57, x + 1, 59, "#fff6e6")
    p.save("lucia-andrade")


def mauro_teles():
    p = Portrait(DARK)
    cloth, cloth_dark, hair = "#c8382e", "#942420", "#1d1311"
    p.body("#f4efe4")
    p.neck(1)
    p.poly([(42, 74), (66, 74), (62, 84), (54, 89), (46, 84)], cloth)
    p.path([(46, 79), (54, 83), (62, 79)], cloth_dark)
    p.path([(62, 87), (62, BOTTOM)], "#c9c1b0", 2)
    for y in (92, 101):
        for x in (46, 55):
            p.oval(x, y, x + 3, y + 3, "#3a3432")
    # Tomato sauce.
    p.rect(28, 96, 30, 97, cloth)
    p.rect(32, 101, 33, 102, cloth)
    p.ears()
    p.head(24, 29, 74, 15)
    p.both([(30, 38), (33, 36), (34, 50), (31, 50)], hair)
    p.eyes("#2a1610")
    p.brows(hair, 1, 2, 40)
    p.nose(2)
    p.mouth("smile", "#9a4640")
    # A mustache with both ends curled up.
    p.poly([(54, 60), (45, 61), (40, 64), (46, 65), (54, 63), (62, 65), (68, 64), (63, 61)], hair)
    p.path([(40, 64), (37, 62), (37, 59), (39, 58)], hair, 2)
    p.path([(68, 64), (71, 62), (71, 59), (69, 58)], hair, 2)
    # Bandana, knotted on the side.
    p.poly([(29, 37), (31, 24), (42, 16), (64, 16), (76, 24), (79, 37), (66, 33), (42, 33)], cloth)
    p.path([(30, 35), (42, 31), (66, 31), (78, 35)], cloth_dark)
    for x, y in ((38, 25), (46, 20), (56, 21), (66, 24), (50, 27), (60, 28), (72, 30), (34, 31)):
        p.rect(x, y, x + 1, y, WHITE)
    p.poly([(77, 33), (89, 30), (86, 36)], cloth)
    p.poly([(77, 35), (87, 43), (80, 42)], cloth_dark)
    p.rect(76, 32, 80, 37, cloth_dark)
    p.save("mauro-teles")

def norma_reyes():
    p = Portrait(BROWN)
    hair, hair_light = "#1e1614", "#4d3a34"
    p.oval(41, 8, 67, 26, hair)
    p.poly([(29, 52), (28, 36), (36, 22), (54, 17), (72, 22), (80, 36), (79, 52)], hair)
    p.body("#dfe7ea")
    p.neck()
    p.neckline(p.skin, 92, 11)
    p.path([(43, 76), (54, 93), (65, 76)], "#8fb0bd", 2)
    # A nurse's badge and watch.
    p.rect(27, 92, 37, 99, "#f7fbfc")
    p.rect(31, 93, 33, 98, "#c8322b")
    p.rect(29, 95, 35, 96, "#c8322b")
    p.ears(22)
    p.head(22, 28, 72, 11)
    p.eyes("#3a2012", lid=1, bags=True)
    p.brows(hair, 2, 1, 40)
    p.nose(0)
    p.mouth("sad", "#8f443c")
    p.poly([(31, 44), (31, 33), (40, 22), (54, 19), (68, 22), (77, 33), (77, 44), (73, 35), (62, 28), (54, 26), (46, 28), (35, 35)], hair)
    p.paths([[(34, 32), (44, 24), (54, 21)], [(58, 22), (68, 26), (75, 35)], [(46, 14), (54, 11), (62, 14)]], hair_light)
    p.paths([[(33, 44), (32, 56)], [(76, 44), (77, 54)]], hair)
    p.save("norma-reyes")


def mr_vance():
    p = Portrait(PALE)
    hair, hair_light = "#77787f", "#b4b6bd"
    p.body("#3a3d49", 1)
    p.neck()
    p.neckline(WHITE, 104, 12)
    p.lapels("#2b2d38", 106)
    p.collar("#ffffff", 85)
    p.poly([(51, 80), (57, 80), (56, 84), (59, 101), (54, 107), (49, 101), (52, 84)], "#a3242c")
    p.path([(52, 88), (56, 92)], "#d9626a")
    p.path([(51, 95), (57, 100)], "#d9626a")
    # The company pin and a folded handkerchief.
    p.oval(28, 86, 32, 90, GOLD)
    p.poly([(24, 99), (28, 94), (31, 97), (34, 94), (36, 99)], "#f7f2e6")
    p.ears(22)
    p.head(22, 27, 74, 12)
    p.eyes("#6f93a8", lid=1)
    p.brows("#5c5d64", -2, 2, 41)
    p.nose(-1, 1)
    if p.mood:
        p.mouth()
    else:
        p.path([(45, 65), (58, 65), (63, 62)], p.line)
        p.rect(48, 66, 58, 66, p.shadow)
    p.path([(41, 57), (43, 63)], p.shadow)
    p.path([(67, 57), (66, 61)], p.shadow)
    p.path([(53, 38), (53, 42)], p.shadow)
    # Not one hair out of place, not one to spare.
    p.poly([(31, 48), (31, 32), (37, 21), (50, 16), (64, 17), (75, 25), (77, 36), (77, 48), (74, 40), (71, 32), (60, 27), (44, 29), (36, 34), (34, 42)], hair)
    p.paths([[(34, 32), (44, 22), (60, 19)], [(37, 32), (50, 24), (68, 23)], [(46, 27), (62, 25), (74, 33)], [(32, 38), (32, 46)]], hair_light)
    p.save("mr-vance")


def dirceu_amaral():
    p = Portrait(BROWN)
    cap, cap_dark, hair = "#2f5f9a", "#214672", "#2a1d18"
    p.body("#e8c64a")
    p.neck()
    p.collar("#2f5f9a", 88)
    p.path([(54, 84), (54, BOTTOM)], "#b8952a")
    # The strap of the mail bag, and an envelope.
    p.poly([(68, 77), (76, 80), (44, BOTTOM), (34, BOTTOM)], "#7a4a2a")
    p.rect(24, 92, 36, 100, "#f7f2e2")
    p.path([(24, 92), (30, 97), (36, 92)], "#a89a78")
    p.ears()
    p.head(23, 28, 73, 13)
    p.both([(31, 36), (34, 36), (34, 48), (32, 48)], hair)
    p.eyes("#3a2012")
    p.brows(hair, 0, 2, 41)
    p.nose(1)
    p.mouth("grin")
    p.poly([(30, 33), (33, 20), (44, 14), (64, 14), (75, 20), (78, 33)], cap)
    p.path([(36, 22), (46, 17), (60, 17)], "#6f9ad0")
    p.poly([(28, 34), (40, 31), (68, 31), (80, 34), (70, 39), (54, 37), (38, 39)], cap_dark)
    p.poly([(48, 21), (60, 21), (60, 28), (48, 28)], "#e8c64a")
    p.path([(48, 21), (54, 25), (60, 21)], cap_dark)
    p.save("dirceu-amaral")


def zulmira_pontes():
    p = Portrait(PALE)
    white, shade = "#e9e6ee", "#b9b4c4"
    for x, y in ((31, 40), (30, 50), (34, 30), (77, 40), (78, 50), (74, 30)):
        p.oval(x - 8, y - 8, x + 8, y + 8, white)
    p.body("#8a6aa0")
    p.neck()
    # A crochet shawl, pinned at the neck.
    p.poly([(38, 75), (70, 75), (86, 88), (94, 100), (54, 104), (14, 100), (22, 88)], "#d9b9a0")
    p.pattern("#d9b9a0", "#b08d74", lambda x, y: (x + y) % 6 == 0 or (x - y) % 6 == 0)
    p.oval(50, 78, 58, 86, "#c8506a")
    p.head(22, 28, 71, 11)
    p.wrinkles()
    p.eyes("#5a7a94", lid=1)
    p.brows(shade, 1, 1, 39)
    p.nose(0)
    p.mouth("smile", "#c0605c")
    for x, y, r in ((36, 27, 7), (45, 21, 8), (56, 19, 8), (66, 22, 8), (73, 28, 6)):
        p.oval(x - r, y - r, x + r, y + r, white)
    for x, y in ((34, 27), (44, 20), (56, 17), (67, 21), (29, 42), (29, 52), (79, 42), (79, 52), (50, 26), (62, 27)):
        p.draw.arc((x - 4, y - 3, x + 4, y + 5), 180, 350, fill=shade)
    p.glasses("#c05a78", "round")
    p.save("zulmira-pontes")


def kenji_morita():
    p = Portrait(TAN)
    hair, hair_light = "#26212b", "#56506a"
    p.body("#6b7250")
    p.neck()
    p.neckline("#2d2d33", 92, 11)
    for side in (1, -1):
        p.rect(CENTER + side * 28 - 7, 92, CENTER + side * 28 + 7, 102, "#555b3e")
        p.rect(CENTER + side * 28 - 7, 94, CENTER + side * 28 + 7, 94, "#8a9168")
    # The camera around the neck.
    p.path([(42, 77), (46, 94)], "#1c1c20", 2)
    p.path([(66, 77), (62, 94)], "#1c1c20", 2)
    p.draw.rounded_rectangle((40, 93, 68, 108), radius=2, fill="#1c1c20")
    p.rect(40, 96, 68, 97, "#8b8f98")
    p.rect(49, 90, 59, 94, "#33343a")
    p.oval(47, 95, 61, 108, "#8b8f98")
    p.oval(49, 97, 59, 106, "#22405a")
    p.oval(51, 98, 54, 101, "#bfe0f0")
    p.ears(22)
    p.head(22, 29, 72, 11)
    p.eyes("#2a1a16")
    p.brows(hair, 0, 2, 41)
    p.nose(0)
    p.mouth("smile")
    p.pattern(p.skin, p.shadow, lambda x, y: 66 < y < 74 and x % 3 == 0 and y % 2 == 0)
    p.poly([(30, 46), (26, 36), (31, 30), (29, 22), (38, 22), (41, 13), (50, 18), (58, 11), (63, 18), (73, 15), (73, 23), (81, 27), (77, 34), (80, 42), (77, 47), (74, 38), (68, 33), (62, 38), (57, 31), (50, 38), (46, 32), (40, 37), (35, 35)], hair)
    p.paths([[(36, 28), (43, 20)], [(48, 27), (55, 18)], [(60, 27), (67, 20)], [(70, 30), (75, 27)]], hair_light)
    p.save("kenji-morita")


def bruna_leal():
    p = Portrait(TAN)
    hair, scarf, denim, denim_dark = "#6a3a22", "#d8503a", "#4a6a94", "#34507a"
    p.poly([(29, 62), (26, 44), (30, 28), (54, 16), (78, 28), (82, 44), (79, 62)], hair)
    p.body("#ece6da")
    p.neck()
    p.neckline(p.skin, 86, 10)
    p.poly([(36, 90), (72, 90), (80, BOTTOM), (28, BOTTOM)], denim)
    p.path([(36, 91), (32, 78)], denim, 5)
    p.path([(72, 91), (76, 78)], denim, 5)
    p.rect(35, 89, 39, 93, GOLD)
    p.rect(69, 89, 73, 93, GOLD)
    p.rect(45, 97, 63, 108, denim_dark)
    # A wrench in the bib.
    p.rect(52, 93, 55, 101, "#c2c7cc")
    p.oval(49, 87, 58, 95, "#c2c7cc")
    p.rect(52, 86, 55, 91, denim)
    p.ears(22)
    p.head(22, 28, 72, 11)
    p.eyes("#4f6b3a", lashes=True)
    p.brows(hair, -1, 2, 40)
    p.nose(0)
    p.mouth("smile", "#b04c48")
    # Grease.
    p.path([(36, 57), (42, 59)], "#3a2a26", 2)
    p.path([(62, 37), (66, 38)], "#3a2a26", 2)
    p.poly([(29, 37), (33, 23), (44, 16), (64, 16), (75, 23), (79, 37), (66, 31), (42, 31)], scarf)
    p.path([(31, 34), (42, 28), (66, 28), (77, 34)], "#a5362a")
    p.poly([(50, 19), (44, 8), (53, 11), (54, 17)], scarf)
    p.poly([(58, 19), (65, 8), (56, 11), (54, 17)], "#a5362a")
    p.rect(51, 15, 57, 21, "#a5362a")
    p.save("bruna-leal")


def padre_anselmo():
    p = Portrait(PALE)
    hair = "#b98a4e"
    p.body("#2b2a30", 3)
    p.neck(2)
    p.rect(42, 74, 66, 82, "#1d1c21")
    p.rect(49, 74, 59, 82, "#fbf8f0")
    p.path([(54, 84), (54, BOTTOM)], "#15141a")
    for y in (88, 95, 102):
        p.rect(55, y, 56, y + 1, "#6a6874")
    p.path([(40, 78), (46, 98), (36, 102)], "#8a6a34")
    p.rect(33, 98, 35, 107, GOLD)
    p.rect(30, 100, 38, 102, GOLD)
    p.ears(24)
    p.head(24, 27, 74, 17)
    p.path([(46, 72), (54, 74), (62, 72)], p.shadow)
    p.both([(29, 48), (28, 36), (34, 30), (36, 36), (33, 48)], hair)
    p.poly([(44, 30), (52, 26), (62, 28), (58, 31)], hair)
    p.eyes("#5f7f5a")
    p.brows("#8f6a3a", 1, 2, 39)
    p.nose(2)
    p.mouth("smile", "#b45a52")
    p.both([(33, 57), (40, 55), (40, 61)], "#e8a088")
    p.glasses("#55504a", "round")
    p.save("padre-anselmo")


def marlene_moods():
    """Dona Marlene came drawn in the art pack: only her brows and mouth are redrawn."""
    art = Image.open(OUTPUT / "dona_marlene.png").convert("RGBA")
    for mood in MOODS[1:]:
        Portrait.mood = mood
        image = art.copy()
        # Skin from right above covers the old brows and lips.
        for x0, x1 in ((44, 49), (60, 65)):
            image.paste(art.crop((x0, 38, x1, 40)), (x0, 40))
        image.paste(art.crop((46, 60, 62, 64)), (46, 64))
        face = Portrait(BROWN)
        face.brows("#633422", 0, 2, 38)
        face.mouth("calm", "#9e403d")
        face.light()
        image.alpha_composite(face.image)
        image.save(OUTPUT / f"dona_marlene-{mood}.png")
    Portrait.mood = None


def draw_all():
    for draw_client in (
        ze_da_banca,
        valdir_trambique,
        valdir_rich,
        valdir_jail,
        valter_trambique,
        frankie_reyes,
        frankie_collector,
        norma_reyes,
        mr_vance,
        osvaldo_pinheiro,
        celia_nakamura,
        tobias_ferraz,
        ivone_batista,
        rubens_calado,
        graca_monteiro,
        edgar_wolff,
        sonia_duarte,
        nelson_brito,
        yara_campos,
        heitor_salles,
        lucia_andrade,
        mauro_teles,
        dirceu_amaral,
        zulmira_pontes,
        kenji_morita,
        bruna_leal,
        padre_anselmo,
    ):
        draw_client()


if __name__ == "__main__":
    draw_moods(draw_all)
    marlene_moods()
