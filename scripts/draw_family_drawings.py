"""Bia's drawings: crayon on a sheet of school paper, one for each mood of the family.

Run from the project root: python scripts/draw_family_drawings.py
"""

import random
from pathlib import Path

from PIL import Image, ImageDraw

OUTPUT = Path(__file__).resolve().parent.parent / "src" / "assets" / "office" / "familia"
SIZE = (48, 36)

PAPER = "#fbf8ee"
RULE = "#c9d8ec"
SKIN = "#f0b98a"
RED = "#d8322e"
YELLOW = "#f2c21e"
GREEN = "#4caa3c"
BLUE = "#3a72d0"
PINK = "#ea6fa4"
BROWN = "#8a5428"
GREY = "#8c8c96"
INK = "#2a2a34"


class Sheet:
    def __init__(self, seed):
        self.random = random.Random(seed)
        self.image = Image.new("RGBA", SIZE, (0, 0, 0, 0))
        self.draw = ImageDraw.Draw(self.image)
        # A torn sheet: straight on three sides, ragged on top where it left the notebook.
        self.draw.rectangle((0, 1, SIZE[0] - 1, SIZE[1] - 1), fill=PAPER)
        for x in range(0, SIZE[0], 2):
            self.draw.point((x, 1 if self.random.random() < 0.5 else 0), fill=PAPER)
        for y in range(7, SIZE[1], 5):
            self.draw.line((1, y, SIZE[0] - 2, y), fill=RULE)
        self.draw.line((5, 1, 5, SIZE[1] - 1), fill="#efb3b3")

    def line(self, points, color):
        """Crayon wobbles: each stroke is drawn twice, the second one a little off."""
        self.draw.line(points, fill=color)
        if self.random.random() < 0.5:
            moved = [(x + self.random.choice((0, 1)), y) for x, y in points]
            self.draw.line(moved, fill=color)

    def scribble(self, box, color, step=2):
        """Fills a box the way a child does: in diagonal strokes that miss a little."""
        x0, y0, x1, y1 = box
        for start in range(x0 - (y1 - y0), x1, step):
            points = [(x, y0 + x - start) for x in range(start, start + (y1 - y0) + 1)]
            points = [(x, y) for x, y in points if x0 <= x <= x1 and y0 <= y <= y1]
            for x, y in points:
                if self.random.random() < 0.88:
                    self.draw.point((x, y), fill=color)

    def ring(self, center, radius, color, fill=None):
        x, y = center
        self.draw.ellipse((x - radius, y - radius, x + radius, y + radius), outline=color, fill=fill)

    def person(self, x, top, height, shirt, smile=True, hair=INK, arm_up=None):
        head = max(2, height // 6)
        self.ring((x, top + head), head, INK, SKIN)
        self.draw.point((x - 1, top + head - 1), fill=INK)
        self.draw.point((x + 1, top + head - 1), fill=INK)
        mouth_y = top + head + 1
        if smile:
            self.draw.point((x - 1, mouth_y), fill=RED)
            self.draw.point((x, mouth_y + (1 if head > 2 else 0)), fill=RED)
            self.draw.point((x + 1, mouth_y), fill=RED)
        else:
            self.draw.point((x - 1, mouth_y + 1), fill=INK)
            self.draw.point((x, mouth_y), fill=INK)
            self.draw.point((x + 1, mouth_y + 1), fill=INK)
        self.line([(x - head, top), (x, top - 1), (x + head, top)], hair)
        neck = top + 2 * head + 1
        waist = neck + height // 3
        foot = top + height
        self.scribble((x - head + 1, neck, x + head - 1, waist), shirt, 1)
        self.line([(x, neck), (x, waist)], shirt)
        self.line([(x, waist), (x - 2, foot)], INK)
        self.line([(x, waist), (x + 2, foot)], INK)
        left = (x - head - 2, neck + 2) if arm_up != "left" else (x - head - 2, neck - 2)
        right = (x + head + 2, neck + 2) if arm_up != "right" else (x + head + 2, neck - 2)
        self.line([left, (x, neck + 1), right], SKIN)
        return left, right

    def sun(self, x, y):
        self.ring((x, y), 3, YELLOW, YELLOW)
        for dx, dy in ((5, 0), (-5, 0), (0, 5), (0, -5), (4, 4), (-4, 4), (4, -4), (-4, -4)):
            self.draw.point((x + dx, y + dy), fill=YELLOW)

    def ground(self, color=GREEN):
        for x in range(1, SIZE[0] - 1):
            self.draw.point((x, 32 + (x // 7) % 2), fill=color)
            if self.random.random() < 0.3:
                self.draw.point((x, 31), fill=color)

    def save(self, name):
        self.image.save(OUTPUT / f"desenho_{name}.png")


def cape():
    """Dad with a cape, holding her hand, under a sun bigger than the city."""
    s = Sheet(1)
    s.sun(11, 8)
    s.ground()
    s.draw.polygon([(19, 15), (24, 15), (29, 28), (15, 29)], fill=RED)
    _, hand = s.person(21, 9, 23, BLUE)
    s.person(32, 19, 13, PINK, hair=BROWN)
    s.line([hand, (29, 23)], SKIN)
    # A heart, so nobody has doubts.
    for x, y in ((38, 6), (40, 6), (37, 7), (38, 7), (39, 7), (40, 7), (41, 7), (38, 8), (39, 8), (40, 8), (39, 9)):
        s.draw.point((x, y), fill=RED)
    s.save("cape")


def desk():
    """Dad behind a desk, under a pile of paper taller than the building."""
    s = Sheet(2)
    s.ring((12, 9), 4, INK, PAPER)
    s.line([(12, 9), (12, 6)], INK)
    s.line([(12, 9), (14, 9)], INK)
    s.person(24, 13, 20, BLUE, smile=False)
    s.scribble((15, 23, 34, 30), BROWN, 1)
    s.line([(15, 23), (34, 23)], BROWN)
    s.line([(17, 30), (17, 33)], BROWN)
    s.line([(32, 30), (32, 33)], BROWN)
    for level, y in enumerate(range(22, 2, -2)):
        lean = (level // 3) % 2
        s.draw.line((35 + lean, y - 1, 43 + lean, y - 1), fill="#ffffff")
        s.draw.line((35 + lean, y, 43 + lean, y), fill=GREY)
    # Bia waves from the door.
    s.draw.rectangle((2 + 4, 14, 2 + 9, 31), outline=BROWN)
    s.person(10, 22, 10, PINK, hair=BROWN, arm_up="right")
    s.save("desk")


def rain():
    """Home under the rain, and Bia alone with a sock puppet."""
    s = Sheet(3)
    s.ground(GREY)
    s.draw.rectangle((8, 19, 20, 31), outline=INK)
    s.scribble((9, 20, 19, 30), "#e8d6a8", 2)
    s.line([(6, 19), (14, 12), (22, 19)], RED)
    s.draw.rectangle((12, 25, 15, 31), outline=BROWN)
    for x, y in ((11, 5), (16, 4), (21, 5), (14, 7), (19, 7)):
        s.ring((x, y), 3, GREY, GREY)
    for x in range(9, 25, 3):
        for y in (11, 16, 21):
            s.draw.line((x, y + x % 2, x - 1, y + 2 + x % 2), fill=BLUE)
    s.person(34, 18, 14, PINK, smile=False, hair=BROWN)
    # The sock puppet, with two buttons for eyes.
    s.draw.ellipse((38, 22, 43, 29), fill=GREY)
    s.draw.point((39, 24), fill=INK)
    s.draw.point((41, 24), fill=INK)
    s.save("rain")


if __name__ == "__main__":
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for draw_sheet in (cape, desk, rain):
        draw_sheet()
