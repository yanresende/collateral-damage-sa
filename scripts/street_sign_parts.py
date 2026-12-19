"""The pieces of the street sign films: the sign, the supers and the effects.

Used by `draw_street_signs.py`, which tells the gag of each day.
"""

import math
import random
from pathlib import Path

from PIL import Image, ImageDraw

STREET = Path("src/assets/office/rua")
#: The street seen from the office, shown at 3x.
W, H = 124, 105
#: The sign: where its post meets the sidewalk, and the middle of its board.
X, GROUND, BOARD_Y = 105, 87, 53
BW, BH = 31, 17
INK = "#1c1410"
POST, POST_LIGHT, POST_DARK = "#6d7278", "#9aa0a5", "#474b50"
WOOD, WOOD_LIGHT, WOOD_DARK = "#8a5a30", "#b07c48", "#5c3a1e"
CLEAR = (0, 0, 0, 0)

FONT = {
    "N": ("##.", "#.#", "#.#", "#.#", "#.#"),
    "A": (".#.", "#.#", "###", "#.#", "#.#"),
    "O": ("###", "#.#", "#.#", "#.#", "###"),
    "Q": ("###", "#.#", "#.#", "###", "..#"),
    "U": ("#.#", "#.#", "#.#", "#.#", "###"),
    "E": ("###", "#..", "##.", "#..", "###"),
    "B": ("##.", "#.#", "##.", "#.#", "##."),
    "R": ("##.", "#.#", "##.", "#.#", "#.#"),
    "P": ("###", "#.#", "###", "#..", "#.."),
    "D": ("##.", "#.#", "#.#", "#.#", "##."),
}


def blank(size=(W, H)):
    return Image.new("RGBA", size)


def part(t, start, end):
    """How far `t` is between two frames, from 0 to 1."""
    return max(0.0, min(1.0, (t - start) / (end - start)))


def mix(a, b, k):
    return a + (b - a) * k


def put(image, sprite, cx, cy, turn=0, scale=(1, 1), alpha=1.0):
    """Pastes `sprite` by its center, turned clockwise in degrees."""
    if alpha <= 0 or min(scale) <= 0:
        return
    if scale != (1, 1):
        size = (max(1, round(sprite.width * scale[0])), max(1, round(sprite.height * scale[1])))
        sprite = sprite.resize(size, Image.NEAREST)
    if turn:
        sprite = sprite.rotate(-turn, Image.NEAREST, expand=True)
    if alpha < 1:
        sprite = sprite.copy()
        sprite.putalpha(sprite.getchannel("A").point(lambda value: int(value * alpha)))
    layer = blank(image.size)
    layer.paste(sprite, (round(cx - sprite.width / 2), round(cy - sprite.height / 2)))
    image.alpha_composite(layer)


def stand(image, sprite, x, feet, **kwargs):
    put(image, sprite, x, feet - sprite.height / 2, **kwargs)


def tint(sprite, color, strength):
    """Covers the sprite, and only it, with `color`."""
    cover = Image.new("RGBA", sprite.size, (*color, int(strength)))
    return Image.composite(Image.alpha_composite(sprite, cover), sprite, sprite.getchannel("A"))


# The sign


def write(draw, text, y, color=INK, middle=BW // 2):
    x = middle - (len(text) * 4 - 1) // 2
    for letter in text:
        for row, line in enumerate(FONT[letter]):
            for column, dot in enumerate(line):
                if dot == "#":
                    draw.point((x + column, y + row), fill=color)
        x += 4


def make_board(day, words=("NAO", "QUEBRE"), fill="#f0cf3c", edge="#c79f22"):
    board = blank((BW, BH))
    draw = ImageDraw.Draw(board)
    draw.rectangle((0, 0, BW - 1, BH - 1), fill=fill, outline=INK)
    draw.line((1, BH - 2, BW - 2, BH - 2), fill=edge)
    write(draw, words[0], 4)
    write(draw, words[1], 10)
    if words[0] == "NAO":
        draw.point([(14, 2), (15, 2), (16, 2)], fill=INK)
    # It is always the same board, and the repairs leave scars.
    if day >= 3:
        draw.line((1, 3, 4, 0), fill="#e8e2d0", width=2)
    if day >= 6:
        draw.line([(27, 0), (25, 3), (27, 5)], fill=INK)
    if day >= 9:
        draw.line((25, 2, 29, 4), fill="#e08a7a", width=2)
    if day >= 13:
        draw.rectangle((1, 12, 3, 15), fill="#a9b0b4")
        draw.point([(1, 12), (3, 15)], fill=INK)
    if day >= 17:
        draw.line([(5, 0), (7, 4), (5, 7)], fill=INK)
    if day >= 21:
        draw.rectangle((1, 6, 3, 9), fill=WOOD_LIGHT)
        draw.point((2, 8), fill=INK)
    if day >= 25:
        draw.line([(28, 16), (30, 14)], fill=CLEAR, width=2)
    return board


def make_post(height=GROUND - BOARD_Y, width=3):
    post = blank((width, height))
    draw = ImageDraw.Draw(post)
    draw.rectangle((0, 0, width - 1, height - 1), fill=POST)
    draw.line((0, 0, 0, height), fill=POST_LIGHT)
    draw.line((width - 1, 0, width - 1, height), fill=POST_DARK)
    return post


def make_sign(board, post=None):
    """Board and post in one sprite; the bottom center is the foot of the post."""
    post = post or make_post()
    height = GROUND - BOARD_Y + BH // 2 + 1
    sign = blank((BW, height))
    sign.paste(post, (BW // 2 - post.width // 2, height - post.height))
    sign.alpha_composite(board, (0, 0))
    return sign


def put_sign(image, sign, turn=0, dx=0, dy=0, **kwargs):
    """The sign, turned around its foot."""
    angle = math.radians(turn)
    half = sign.height / 2
    put(image, sign, X + dx + math.sin(angle) * half, GROUND + dy - math.cos(angle) * half, turn, **kwargs)


def stump(image, height):
    """What is left of the post."""
    stand(image, make_post(height), X, GROUND)


def halves(sprite, column):
    left, right = sprite.copy(), sprite.copy()
    left.paste(CLEAR, (column, 0, sprite.width, sprite.height))
    right.paste(CLEAR, (0, 0, column, sprite.height))
    return left, right


# Effects


def burst(image, seed, t, at, colors, count=18, speed=2.2, gravity=0.3, stays=False, size=2):
    """Bits thrown from `at`, `t` frames ago. With `stays`, they end up on the ground."""
    if t < 0:
        return
    rng = random.Random(seed)
    draw = ImageDraw.Draw(image)
    for _ in range(count):
        angle, force = rng.uniform(math.pi, 2 * math.pi), rng.uniform(0.3, 1) * speed
        color, side = rng.choice(colors), rng.randint(1, size)
        stop = GROUND + 4 + rng.randint(-3, 3)
        x, y = at[0] + rng.uniform(-6, 6), at[1] + rng.uniform(-5, 5)
        vx, vy, landed = math.cos(angle) * force, math.sin(angle) * force, False
        for _ in range(int(t) * 2):
            x, y, vy = x + vx, y + vy, vy + gravity
            if y >= stop:
                y, landed = stop, True
                break
        if stays or not landed:
            x, y = round(x), round(y)
            draw.rectangle((x, y, x + side - 1, y + side - 1), fill=color)


def puff(image, seed, t, at, colors=("#d9d4c8", "#b8b2a4", "#f1ede2"), length=9, reach=12):
    """A cloud that opens and goes away."""
    if not 0 <= t < length:
        return
    rng = random.Random(seed)
    draw = ImageDraw.Draw(image)
    grown = t / length
    for _ in range(12):
        angle, far = rng.uniform(0, 2 * math.pi), rng.uniform(0.3, 1) * reach * (0.35 + grown)
        radius = rng.uniform(2, 5) * (1 - grown)
        x, y = at[0] + math.cos(angle) * far, at[1] + math.sin(angle) * far * 0.6
        draw.ellipse((x - radius, y - radius, x + radius, y + radius), fill=rng.choice(colors))


def beam(image, *points):
    draw = ImageDraw.Draw(image)
    draw.line(points, fill="#ff3b22", width=3)
    draw.line(points, fill="#ffd9a8", width=1)


def flames(image, t, x0, x1, base, height, colors=("#2c62e0", "#5aa8ff", "#e6f6ff")):
    rng = random.Random(t)
    draw = ImageDraw.Draw(image)
    for color, share in zip(colors, (1, 0.65, 0.3)):
        for x in range(round(x0), round(x1) + 1, 2):
            top = height * share * rng.uniform(0.5, 1)
            draw.line((x, base, x + rng.randint(-1, 1), base - top), fill=color, width=2)


# The supers, as tall as the people in line


def make_super(name):
    body = blank((30, 42))
    d = ImageDraw.Draw(body)

    def base(suit, dark, legs, skin, boots, wide=0):
        d.rectangle((10, 30, 13, 41), fill=legs)
        d.rectangle((16, 30, 19, 41), fill=legs)
        d.rectangle((9, 39, 13, 41), fill=boots)
        d.rectangle((16, 39, 20, 41), fill=boots)
        d.rectangle((8 - wide, 16, 21 + wide, 30), fill=suit)
        d.rectangle((19 + wide, 17, 21 + wide, 30), fill=dark)
        d.rectangle((5 - wide, 17, 7 - wide, 28), fill=suit)
        d.rectangle((22 + wide, 17, 24 + wide, 28), fill=dark)
        d.rectangle((5 - wide, 27, 7 - wide, 29), fill=skin)
        d.rectangle((22 + wide, 27, 24 + wide, 29), fill=skin)
        d.rectangle((10, 6, 19, 15), fill=skin)

    if name == "comet":
        d.polygon([(7, 16), (22, 16), (27, 38), (2, 38)], fill="#c8322b")
        base("#f1ece0", "#c9c0ad", "#f1ece0", "#f0bd92", "#c8322b")
        d.rectangle((9, 3, 20, 7), fill="#e8b23a")
        d.rectangle((11, 2, 18, 3), fill="#ffdc7a")
        d.point([(12, 10), (13, 10), (16, 10), (17, 10)], fill="#ff4a2e")
        d.line((12, 13, 17, 13), fill="#ffffff")
        d.polygon([(11, 25), (15, 19), (18, 23)], fill="#ffb13a")
        d.rectangle((8, 29, 21, 30), fill="#c8322b")
    elif name == "zero":
        base("#1f2d4a", "#141d33", "#26385a", "#8fc4de", "#dff4fa")
        for x, top in ((10, 3), (13, 0), (16, 2), (19, 1)):
            d.polygon([(x - 2, 8), (x, top), (x + 2, 8)], fill="#bfeaf6")
            d.line((x, top, x - 1, 7), fill="#ffffff")
        d.line((11, 10, 13, 10), fill="#1b6fa8")
        d.line((16, 10, 18, 10), fill="#1b6fa8")
        d.line((13, 13, 16, 13), fill="#34607f")
        d.line((8, 16, 21, 16), fill="#dff4fa")
        d.rectangle((14, 20, 15, 24), fill="#bfeaf6")
    elif name == "titan":
        base("#8a2f2a", "#6b2320", "#5a5048", "#c98f64", "#4a545c", wide=2)
        d.ellipse((1, 14, 9, 22), fill="#7d8890", outline="#4a545c")
        d.ellipse((20, 14, 28, 22), fill="#7d8890", outline="#4a545c")
        d.ellipse((8, 22, 21, 32), fill="#9c3a33")
        d.rectangle((9, 3, 20, 7), fill="#7d8890")
        d.line((10, 4, 18, 4), fill="#b8c4ca")
        d.rectangle((10, 12, 19, 17), fill="#8f8c8a")
        d.line((13, 13, 16, 13), fill="#6e4429")
        d.point([(12, 9), (17, 9)], fill=INK)
    elif name == "mecha":
        base("#7d8087", "#4c4e57", "#4c4e57", "#b4b8bd", "#1d1b1c", wide=2)
        d.polygon([(9, 15), (9, 5), (12, 3), (18, 3), (20, 5), (20, 15)], fill="#7d8087")
        d.rectangle((14, 0, 15, 6), fill="#b0562a")
        d.rectangle((10, 8, 19, 9), fill="#1d1b1c")
        d.point([(11, 9), (12, 9), (17, 9), (18, 9)], fill="#ff5a2e")
        for x in range(11, 19, 2):
            d.line((x, 12, x, 14), fill="#1d1b1c")
        d.rectangle((11, 19, 18, 24), fill="#1d1b1c")
        d.rectangle((12, 20, 17, 23), fill="#ff5a2e")
        d.rectangle((2, 8, 4, 17), fill="#4c4e57")
        d.rectangle((25, 8, 27, 17), fill="#4c4e57")
    elif name == "pyro":
        base("#5a4a44", "#3a302c", "#3a3230", "#e8b48a", "#1d1b1c")
        d.polygon([(8, 9), (9, 2), (12, 5), (14, 0), (17, 5), (20, 1), (21, 9)], fill="#3d6cf0")
        d.polygon([(10, 8), (12, 5), (14, 3), (17, 6), (19, 8)], fill="#e6ddd0")
        for x in (10, 15):
            d.rectangle((x, 8, x + 4, 11), fill="#1b2d60")
            d.rectangle((x + 1, 9, x + 2, 10), fill="#8fd0ff")
        d.rectangle((12, 13, 17, 14), fill="#ffffff")
        d.line((20, 17, 9, 29), fill="#b0562a")
    elif name == "spectral":
        d.polygon([(8, 14), (21, 14), (25, 41), (21, 38), (17, 41), (13, 38), (9, 41), (4, 38)], fill="#4a3d78")
        d.polygon([(8, 15), (9, 4), (14, 1), (20, 4), (21, 15)], fill="#6a58a6")
        d.rectangle((11, 6, 18, 14), fill="#151022")
        d.rectangle((12, 9, 13, 10), fill="#5df0c8")
        d.rectangle((16, 9, 17, 10), fill="#5df0c8")
        d.line((14, 13, 15, 13), fill="#2a9f80")
        d.point([(9, 26), (14, 29), (19, 25), (12, 34), (18, 33)], fill="#5df0c8")
    elif name == "mimic":
        base("#3d2c5e", "#2b1e45", "#2b1e45", "#f1e4d0", "#c79f22")
        d.rectangle((15, 5, 19, 15), fill="#35b0a2")
        d.line((10, 5, 19, 5), fill=INK)
        d.line((15, 5, 15, 15), fill=INK)
        d.point([(12, 9), (17, 9)], fill=INK)
        d.line((11, 12, 13, 13), fill=INK)
        d.line((16, 13, 18, 12), fill=INK)
        d.line((8, 16, 21, 16), fill="#e8b23a")
    elif name == "chronos":
        base("#8a6426", "#5f4418", "#5f4418", "#d9c8a8", "#3a2a12")
        d.polygon([(8, 16), (8, 5), (12, 1), (18, 1), (21, 5), (21, 16)], fill="#5a3c1a")
        d.rectangle((11, 6, 18, 15), fill="#d9c8a8")
        d.rectangle((15, 7, 18, 10), fill="#6fd8f0")
        d.point((12, 9), fill=INK)
        d.polygon([(11, 12), (18, 12), (15, 20)], fill="#ece8de")
        d.ellipse((11, 20, 18, 27), fill="#e8d27a", outline=INK)
        d.line([(14, 22), (14, 24), (16, 24)], fill=INK)
    elif name == "isotope":
        base("#d8c23a", "#9f8c20", "#d8c23a", "#d8c23a", "#1d1b1c")
        d.ellipse((7, 1, 22, 16), fill="#d8c23a", outline=INK)
        d.rectangle((10, 5, 19, 12), fill=INK)
        d.rectangle((11, 6, 18, 11), fill="#5dff4a")
        d.line((12, 7, 15, 7), fill="#d8ffd0")
        d.ellipse((11, 19, 18, 26), fill=INK)
        d.rectangle((13, 21, 16, 24), fill="#5dff4a")
    elif name == "quake":
        base("#6e5a4c", "#4d3e34", "#5c4a3e", "#7d6858", "#4d3e34", wide=3)
        d.rectangle((8, 4, 21, 16), fill="#7d6858")
        d.rectangle((10, 8, 13, 10), fill="#ff6a22")
        d.rectangle((16, 8, 19, 10), fill="#ff6a22")
        d.line((11, 13, 18, 13), fill="#3a2d25")
        d.line([(14, 17), (12, 21), (16, 25), (13, 30)], fill="#ff6a22")
    return body


NAMES = ("comet", "zero", "titan", "mecha", "pyro", "spectral", "mimic", "chronos", "isotope", "quake")
SUPERS = {name: make_super(name) for name in NAMES}
#: From the art pack, without the thread, which is drawn to the top of the window.
ARACHNO = Image.open(STREET / "heroi_aracno_vigia.png").convert("RGBA").crop((0, 16, 45, 51))


def walker(image, name, t, stop=70, enters=(0, 9), leaves=(29, 38), **kwargs):
    """Walks in from the left, stands at `stop`, and walks back."""
    if not enters[0] < t < leaves[1]:
        return
    x = mix(-18, stop, part(t, *enters)) if t < leaves[0] else mix(stop, -18, part(t, *leaves))
    is_walking = t < enters[1] or t > leaves[0]
    stand(image, SUPERS[name], x, GROUND + 4 - (t % 2 if is_walking else 0), **kwargs)


def swing(image, t, path):
    """Arachno-Vigil on the thread, through `path`: a list of (frame, x, y)."""
    for (t0, x0, y0), (t1, x1, y1) in zip(path, path[1:]):
        if t0 < t <= t1:
            x, y = mix(x0, x1, part(t, t0, t1)), mix(y0, y1, part(t, t0, t1))
            ImageDraw.Draw(image).line((x + 6, y - 14, x + 26, -2), fill="#f4f1e6")
            put(image, ARACHNO, x, y)
            return
