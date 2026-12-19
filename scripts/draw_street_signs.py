"""Draws the gag of the street sign: one film per day, from the fix of the morning to the wreck.

Each film is a strip of FRAMES frames. The first is the sign as it stands in the morning; the
last is how it stays until the end of the day. The texts are in `src/data/streetSigns.json`.
Run from the project root: python scripts/draw_street_signs.py
"""

import math
import random

from PIL import Image, ImageDraw

from street_sign_parts import *  # noqa: F403

#: Also in `src/components/booth/useStreetSign.tsx`.
FRAMES = 40
OUTPUT = STREET / "placa"
FROST, EMBER = (170, 226, 245), (255, 110, 40)
DIRT = ("#5c4a3e", "#7d6858", "#3a2d25")


def day1(image, t, board):
    """New. Arachno-Vigil swings by and takes it along."""
    if t < 17:
        put_sign(image, make_sign(board))
    else:
        stump(image, 22)
        dt = t - 17
        y = BOARD_Y - 3 * dt + 0.15 * dt * dt * 2
        if dt > 4 and y > 86:
            put(image, board, 90, 88, 12)
        else:
            put(image, board, X - 0.7 * dt, y, 37 * dt)
    swing(image, t, [(4, -20, 20), (11, 45, 52), (17, 92, 56), (28, 150, 5)])


def day2(image, t, board):
    """Shiny bolts on the board. Captain Comet cuts the post."""
    sign = make_sign(board)
    draw = ImageDraw.Draw(sign)
    for x, y in ((9, 2), (21, 2), (9, 15), (21, 15)):
        draw.rectangle((x, y - 1, x + 1, y), fill="#ffffff", outline="#8fa0aa")
    cut = 18
    top, bottom = sign.copy(), sign.copy()
    top.paste(CLEAR, (0, 27, BW, sign.height))
    bottom.paste(CLEAR, (0, 0, BW, 27))
    put_sign(image, bottom)
    slide = part(t, cut + 2, cut + 9)
    put_sign(image, top, turn=-9 * slide, dx=-8 * slide, dy=15 * slide * slide)
    walker(image, "comet", t)
    if 12 <= t < cut:
        beam(image, (72, 59), (mix(90, 123, part(t, 12, cut - 1)), 71))
    if t >= 14:
        ImageDraw.Draw(image).line((X - 1, 71, X + 1, 71), fill="#ff6a3a" if t < 34 else "#a8452c")


def day3(image, t, board):
    """Chain and padlock. Absolute Zero turns it to crumbs; the padlock holds."""
    hit = 24
    if t < hit:
        sign = make_sign(board)
        put_sign(image, tint(sign, FROST, 200 * part(t, 12, 18)), dx=(t % 2) if t > 19 else 0)
    else:
        burst(image, 3, t - hit, (X, 58), ("#bfeaf6", "#ffffff", "#8fd0e8", "#f0cf3c"), 46, 2.4, stays=True)
    y = mix(66, 79, part(t, hit, hit + 5))
    draw = ImageDraw.Draw(image)
    for i in range(10):
        sag = 2 - abs(i - 4.5) / 2.2
        draw.rectangle((X - 10 + i * 2, y + sag, X - 9 + i * 2, y + sag + 1), fill="#e6ebee" if i % 2 else "#6f787d")
    draw.arc((X - 2, y + 2, X + 2, y + 7), 180, 360, fill="#e6ebee")
    draw.rectangle((X - 3, y + 5, X + 3, y + 10), fill="#e8b23a", outline=INK)
    walker(image, "zero", t)
    if 10 < t < 19:
        rng = random.Random(t)
        for _ in range(16):
            x = rng.uniform(80, X + 6)
            draw.point((x, 62 + rng.uniform(-10, 10) * (x - 78) / 25), fill="#ffffff")


def day4(image, t, board):
    """A thicker post. Iron Titan, tired, leans on it."""
    lean = part(t, 14, 26)
    if lean == 0:
        put_sign(image, make_sign(board, make_post(width=7)))
    else:
        tip = (X + 10 * lean, mix(BOARD_Y, 80, lean))
        draw = ImageDraw.Draw(image)
        draw.line([(X, GROUND - 1), (X + 1, 74), tip], fill=POST, width=6, joint="curve")
        draw.line((X - 3, GROUND - 1, X - 2, 75), fill=POST_LIGHT)
        put(image, board, *tip, 66 * lean)
    walker(image, "titan", t, stop=mix(82, 90, lean), leaves=(31, 39), turn=14 * part(t, 11, 14) * (t < 31))


def day5(image, t, board):
    """Wooden props. The Pyro-Maniac is delighted."""
    burnt = part(t, 16, 28)
    draw = ImageDraw.Draw(image)
    if burnt < 1:
        shown = blank()
        d = ImageDraw.Draw(shown)
        put_sign(shown, make_sign(board))
        for side in (-1, 1):
            d.line((X, 64, X + side * 13, GROUND), fill=WOOD_DARK, width=4)
            d.line((X, 64, X + side * 13, GROUND), fill=WOOD_LIGHT, width=2)
        d.line((X - 9, 78, X + 9, 78), fill=WOOD, width=3)
        shown.paste(CLEAR, (0, 0, W, round(mix(40, GROUND, burnt)) if burnt else 0))
        image.alpha_composite(shown)
    if 15 < t < 32:
        flames(image, t, X - 13, X + 13, GROUND, mix(12, 44, part(t, 15, 20)) * (1 - 0.9 * part(t, 25, 32)))
    if t >= 24:
        draw.polygon([(X - 13, 89), (X - 4, 83), (X + 5, 82), (X + 14, 89)], fill="#2f2d2b")
        draw.line((X - 6, 86, X + 6, 85), fill="#8a8682")
        draw.point([(X - 3, 87), (X + 5, 87)], fill="#5aa8ff")
    walker(image, "pyro", t, stop=74)
    if 10 < t <= 15:
        x, y = mix(84, X, part(t, 10, 15)), 66 + (t - 12) ** 2
        draw.rectangle((x, y, x + 2, y + 2), fill="#e6f6ff", outline="#5aa8ff")


def day6(image, t, board):
    """A concrete base. The giant robot steps on it without noticing."""
    hit = 16
    draw = ImageDraw.Draw(image)
    if t < hit:
        put_sign(image, make_sign(board))
        draw.rectangle((X - 10, 72, X + 10, GROUND + 1), fill="#c4c0b4", outline="#6f6b62")
        draw.point([(X - 5, 77), (X + 3, 80), (X + 6, 75), (X - 2, 84)], fill="#7f7b70")
    else:
        burst(image, 6, t - hit, (X, 82), ("#c4c0b4", "#7f7b70", "#e0dccf"), 26, 2.2, stays=True)
        draw.ellipse((X - 19, 83, X + 17, 93), fill="#4a4842")
        put(image, board, X - 1, 88, scale=(1.05, 0.5))
    if 11 < t < 38:
        foot = mix(-75, 0, part(t, 11, hit) ** 2) if t < 30 else mix(0, -90, part(t, 30, 38))
        y = GROUND + foot + (t % 2 if hit <= t < 20 else 0)
        draw.rectangle((X - 10, y - 110, X + 8, y - 14), fill="#7d8087", outline=INK)
        draw.line((X - 7, y - 110, X - 7, y - 15), fill="#b4b8bd", width=2)
        for joint in range(4):
            draw.line((X - 10, y - 30 - joint * 18, X + 8, y - 30 - joint * 18), fill="#4c4e57", width=2)
        draw.polygon([(X - 18, y), (X - 13, y - 15), (X + 11, y - 15), (X + 17, y)], fill="#4c4e57", outline=INK)
        draw.line((X - 12, y - 12, X + 10, y - 12), fill="#b0562a", width=2)
    puff(image, 66, t - hit, (X, 86), reach=24)


def day7(image, t, board):
    """On a spring, it always comes back. Iron Titan's punch does too."""
    turns = {11: 25, 12: 45, 13: 30, 14: -20, 15: -62, 16: -40, 17: 35, 18: 60, 19: -55, 20: 62, 21: -70, 22: 72, 23: -78}
    angle = math.radians(turns.get(t, 0))
    foot = (math.sin(angle) * 10, 10 - math.cos(angle) * 10)
    draw = ImageDraw.Draw(image)
    for i in range(6):
        x, y = X + foot[0] * i / 6, GROUND - i * 2 + foot[1] * i / 6
        draw.line((x - 4, y, x + 4, y - 1), fill="#e6ebee" if i % 2 else "#5c646a")
    sign = make_sign(board, make_post(GROUND - BOARD_Y - 11))
    if t < 24:
        put_sign(image, sign, turns.get(t, 0), *foot)
    else:
        dt = t - 24
        put(image, sign, X - 3.5 * dt, 60 - 9 * dt + 0.1 * dt * dt, 41 * dt)
    if t < 15:
        walker(image, "titan", t, stop=76)
    elif t < 30:
        k = part(t, 15, 19)
        put(image, SUPERS["titan"], mix(76, 50, k), mix(GROUND - 17, GROUND - 5, k), -90 * k)
        if t > 19 and t % 4 < 2:
            draw.point([(26, 66), (32, 62), (38, 66), (32, 68)], fill="#ffe28a")
    else:
        walker(image, "titan", t, stop=50, enters=(0, 1), leaves=(30, 39))
    puff(image, 7, t - 10, (91, 56), reach=8, length=4)
    puff(image, 8, t - 15, (84, 56), reach=8, length=4)


def day8(image, t, board):
    """A fan poster, so that Comet spares it. He autographs it, with his eyes."""
    poster = blank((15, 19))
    d = ImageDraw.Draw(poster)
    d.rectangle((0, 0, 14, 18), fill="#fff6e4", outline=INK)
    d.rectangle((4, 4, 10, 10), fill="#f0bd92")
    d.rectangle((4, 2, 10, 4), fill="#e8b23a")
    d.point([(5, 6), (9, 6)], fill="#ff4a2e")
    d.line((5, 8, 9, 8), fill="#ffffff")
    d.rectangle((3, 12, 11, 16), fill="#c8322b")
    d.polygon([(7, 16), (5, 13), (7, 14), (9, 13)], fill="#ffd9d4")

    sign = make_sign(board)
    written = part(t, 14, 24)
    if written:
        path = [(3, 13), (7, 4), (10, 12), (13, 5), (16, 13), (19, 5), (22, 11), (27, 6)]
        reach = max(2, round(len(path) * written))
        ImageDraw.Draw(sign).line(path[:reach], fill=CLEAR, width=3)
        if t < 24:
            beam(image, (70, 59), (X - 15 + path[reach - 1][0], BOARD_Y - 8 + path[reach - 1][1]))
    if t < 28:
        put_sign(image, sign)
    else:
        stump(image, 28)
        left, right = halves(sign.crop((0, 0, BW, BH)), 15)
        k = part(t, 28, 32)
        put(image, left, X - 10 * k, mix(BOARD_Y, 88, k * k), -70 * k)
        put(image, right, X + 4 * k, mix(BOARD_Y, 88, k * k), 60 * k)
    put(image, poster, X, 73)
    walker(image, "comet", t, stop=68, leaves=(27, 38))
    if 9 < t < 14:
        ImageDraw.Draw(image).polygon([(84, 44), (80, 39), (82, 37), (84, 39), (86, 37), (88, 39)], fill="#ff6a7a")


def day9(image, t, board):
    """A little fence. Arachno-Vigil pulls the whole thing out, with the root."""
    lift = 0 if t < 20 else (t - 20) ** 2 * 0.6
    draw = ImageDraw.Draw(image)
    if t >= 20:
        draw.ellipse((X - 12, 84, X + 12, 91), fill="#2e2a24")
        burst(image, 9, t - 20, (X, 84), DIRT, 24, 2, stays=True)
    if lift < 130:
        if t >= 20:
            draw.polygon([(X - 14, GROUND - lift), (X + 14, GROUND - lift), (X + 2, GROUND + 14 - lift)], fill="#5c4a3e")
        put_sign(image, make_sign(board), dy=-lift)
        for x in range(X - 15, X + 17, 6):
            draw.rectangle((x, 71 - lift, x + 2, GROUND + 1 - lift), fill="#ffffff", outline="#9a958a")
        for y in (76, 82):
            draw.line((X - 16, y - lift, X + 17, y - lift), fill="#ffffff", width=2)
        if t > 10:
            draw.line((X, BOARD_Y - 8 - lift, X - 12, -2), fill="#f4f1e6")
    swing(image, t, [(3, 20, -20), (10, 74, 26), (19, 74, 32), (27, 92, -50)])


def day10(image, t, board):
    """An umbrella against debris. Iron Titan throws a car. The umbrella is fine."""
    umbrella = blank((39, 13))
    d = ImageDraw.Draw(umbrella)
    d.pieslice((0, 0, 38, 24), 180, 360, fill="#c8322b", outline=INK)
    d.pieslice((12, 0, 26, 24), 180, 360, fill="#f1ede2")
    car = blank((40, 20))
    d = ImageDraw.Draw(car)
    d.polygon([(8, 9), (13, 1), (27, 1), (33, 9)], fill="#8fd0e8", outline=INK)
    d.rectangle((0, 8, 39, 15), fill="#3d8a4f", outline=INK)
    d.line((20, 1, 20, 9), fill=INK)
    for x in (6, 27):
        d.ellipse((x, 11, x + 7, 18), fill=INK)
        d.point((x + 3, 14), fill="#b8c0c5")

    hit = 22
    if t < hit:
        put_sign(image, make_sign(board))
        put(image, umbrella, X, 38)
    walker(image, "titan", t, stop=56, enters=(2, 12), leaves=(27, 38))
    if 2 < t < 15:
        put(image, car, mix(-18, 56, part(t, 2, 12)), 42)
    elif 15 <= t < hit:
        k = part(t, 14, hit)
        put(image, car, mix(58, X, k), mix(42, 80, k) - 40 * math.sin(math.pi * k), 180 * k)
    elif t >= hit:
        put(image, board, X - 13, 90, -14)
        put(image, car, X, 80, 180)
        fall = part(t, hit, hit + 13)
        put(image, umbrella, X + (3 * math.sin(t) if fall < 1 else 0), mix(14, 64, fall))
    puff(image, 10, t - hit, (X, 84), reach=22)


def day11(image, t, board):
    """A security camera. It films the Pyro-Maniac sending the sign to space."""
    draw = ImageDraw.Draw(image)
    draw.rectangle((85, 44, 87, GROUND), fill=POST_DARK)
    camera = blank((15, 9))
    d = ImageDraw.Draw(camera)
    d.rectangle((0, 1, 10, 7), fill="#f1ede2", outline=INK)
    d.rectangle((11, 2, 14, 6), fill=INK)
    d.point((2, 3), fill="#ff3b22")
    put(image, camera, 88, 42, -50 * part(t, 18, 26))
    if t >= 18:
        draw.ellipse((X - 9, 84, X + 9, 89), fill="#2f2d2b")
    lift = 0 if t < 18 else (t - 18) ** 2 * 0.8
    if lift < 130:
        sway = math.sin(t) * 2 if t >= 18 else 0
        put_sign(image, make_sign(board), dx=sway, dy=-lift)
        if t > 10:
            x, y = X + 3 + sway, 60 - lift
            draw.rectangle((x, y, x + 6, y + 20), fill="#c8322b", outline=INK)
            draw.polygon([(x, y), (x + 3, y - 7), (x + 6, y)], fill="#f1ede2", outline=INK)
            if t < 18:
                draw.rectangle((x + 2, 82 + t % 3, x + 3, 83 + t % 3), fill="#ffe28a")
            else:
                flames(image, t, x - 1, x + 7, y + 36, 16, ("#5aa8ff", "#8fd0ff", "#ffffff"))
                puff(image, t, 2, (X, min(GROUND, 96 - lift)), reach=12)
    burst(image, 111, t - 31 if t < 38 else -1, (X - 6, 24), ("#ffe28a", "#5aa8ff", "#ff6a7a"), 26, 2.4, 0.05)
    walker(image, "pyro", t, stop=84, enters=(0, 8), leaves=(13, 24))


def day12(image, t, board):
    """Neon paint. The Spectral Lady goes through it, and it passes away."""
    neon = make_sign(board, make_post())
    d = ImageDraw.Draw(neon)
    d.rectangle((0, 0, BW - 1, BH - 1), outline="#ff5ad2")
    d.rectangle((14, BH, 16, neon.height - 1), fill="#ff5ad2")
    draw = ImageDraw.Draw(image)
    ghost, rise = part(t, 16, 21), part(t, 22, 38)
    if ghost == 0:
        put_sign(image, neon)
    elif rise < 1:
        dx = 4 * math.sin(t / 2) * ghost
        put_sign(image, tint(neon, (120, 255, 210), 190 * ghost), dx=dx, dy=-62 * rise, alpha=1 - 0.35 * ghost - 0.5 * rise)
        if t > 22:
            draw.ellipse((X - 8 + dx, 36 - 62 * rise, X + 8 + dx, 41 - 62 * rise), outline="#ffe28a")
    if t > 24:
        # Rest in peace.
        draw.rectangle((X - 1, 72, X + 1, GROUND), fill=WOOD_LIGHT)
        draw.rectangle((X - 6, 76, X + 6, 78), fill=WOOD_LIGHT)
        for i, x in enumerate(range(X - 9, X + 10, 3)):
            draw.rectangle((x, 86 + i % 2, x + 1, 87 + i % 2), fill="#ff6a7a" if i % 2 else "#ffffff")
    if 2 < t < 30:
        put(image, SUPERS["spectral"], mix(-16, 140, part(t, 2, 30)), 66 + 3 * math.sin(t / 3), alpha=0.85)


def day13(image, t, board):
    """An alarm. Absolute Zero freezes the noise, and the sign slides away on the ice."""
    draw = ImageDraw.Draw(image)
    is_ringing = 5 < t < 17
    slide = part(t, 23, 33) ** 2
    if t > 14:
        reach = part(t, 14, 21)
        draw.polygon([(82, 92), (90, 83), (90 + 40 * reach, 83), (82 + 48 * reach, 92)], fill="#bfeaf6")
        draw.line((92, 86, 92 + 26 * reach, 86), fill="#ffffff")
    if slide < 1:
        x = X + 60 * slide
        put_sign(image, make_sign(board), dx=x - X + (t % 2 if is_ringing else 0))
        alarm = blank((11, 8))
        d = ImageDraw.Draw(alarm)
        d.pieslice((1, 0, 9, 12), 180, 360, fill="#ffd9a8" if is_ringing and t % 2 else "#e0402c", outline=INK)
        d.rectangle((0, 6, 10, 7), fill=INK)
        put(image, alarm, x, 41)
        if t > 15:
            block = Image.new("RGBA", (BW + 6, 1 + round(54 * part(t, 15, 21))), (*FROST, 150))
            ImageDraw.Draw(block).rectangle((0, 0, block.width - 1, block.height - 1), outline="#ffffff")
            stand(image, block, x, GROUND + 2)
    if is_ringing:
        for side in (-1, 1):
            for far in (9, 13):
                if (t + far) % 3:
                    draw.line((X + side * far, 36, X + side * (far + 2), 34), fill="#ff5a4a")
                    draw.line((X + side * far, 41, X + side * (far + 3), 41), fill="#ff5a4a")
    walker(image, "zero", t, stop=mix(70, 80, part(t, 20, 24)), enters=(4, 13))


def day14(image, t, board):
    """A spare right behind. Mecha-Doom's saw goes through both."""
    hit = 17
    sign = make_sign(board)
    places = ((6, -8), (-3, 1))
    draw = ImageDraw.Draw(image)
    if t < hit:
        for dx, dy in places:
            put_sign(image, sign, dx=dx, dy=dy)
    else:
        for dx, dy in places:
            stand(image, make_post(14), X + dx, GROUND + dy)
            draw.line((X + dx - 1, GROUND - 14 + dy, X + dx + 1, GROUND - 14 + dy), fill="#ffe28a" if t < 26 else POST_LIGHT)
        fall = part(t, hit, hit + 8)
        put(image, board, X + 6, mix(BOARD_Y - 8, 84, fall**2), 170 * fall)
        put(image, board, X - 3 - 12 * fall, mix(BOARD_Y, 90, fall**2), -20 * fall)
        burst(image, 14, t - hit, (X, 73), ("#ffe28a", "#ffb13a", "#ffffff"), 14, 2.5)
    walker(image, "mecha", t, stop=58)
    if 11 < t < 25:
        saw = blank((19, 19))
        d = ImageDraw.Draw(saw)
        for tooth in range(8):
            angle = tooth * math.pi / 4 + t
            d.polygon([(9, 9), (9 + 9 * math.cos(angle), 9 + 9 * math.sin(angle)), (9 + 6 * math.cos(angle + 0.6), 9 + 6 * math.sin(angle + 0.6))], fill="#ffffff")
        d.ellipse((3, 3, 15, 15), fill="#b4b8bd", outline="#4c4e57")
        d.ellipse((7, 7, 11, 11), fill=INK)
        put(image, saw, mix(66, 150, part(t, 11, 24)), 73)


def day15(image, t, board):
    """A cardboard policeman on watch. The sign itself was the Mimic."""
    officer = Image.open(STREET / "policial_1.png").convert("RGBA")
    flat = blank((20, 39))
    edge = Image.new("RGBA", officer.size, "#d9ae74")
    for dx, dy in ((0, 2), (4, 2), (2, 0), (2, 4), (1, 1), (3, 1), (1, 3), (3, 3)):
        flat.paste(edge, (dx, dy), officer.getchannel("A"))
    flat.alpha_composite(officer, (2, 2))
    fall = part(t, 33, 36)
    put(image, flat, mix(80, 72, fall), mix(GROUND - 18, 86, fall), -90 * fall)
    draw = ImageDraw.Draw(image)
    if t < 12:
        put_sign(image, make_sign(board))
    elif t < 20:
        sign = make_sign(board)
        d = ImageDraw.Draw(sign)
        if t != 15:
            for x in (7, 19):
                d.rectangle((x, 3, x + 5, 8), fill="#ffffff", outline=INK)
                d.rectangle((x + (1 if t < 16 else 3), 5, x + (2 if t < 16 else 4), 6), fill=INK)
        put_sign(image, sign, turn=(5 if t % 4 < 2 else -5) if t > 16 else 0)
    else:
        draw.ellipse((X - 3, 86, X + 3, 89), fill="#2e2a24")
        if t < 39:
            x = mix(X, 142, part(t, 30, 38))
            stand(image, SUPERS["mimic"], x, GROUND + 3 - (t % 2 if t > 30 else 0), turn=-22 if 24 <= t < 29 else 0)
    if t > 31:
        # "Back soon."
        draw.rectangle((X - 1, 73, X + 12, 83), fill="#fff6e4", outline=INK)
        draw.line((X + 2, 76, X + 9, 76), fill="#c8322b")
        draw.line((X + 2, 79, X + 7, 79), fill="#c8322b")
        draw.line((X + 5, 84, X + 5, 88), fill=WOOD)
    puff(image, 15, t - 19, (X, 68), ("#35b0a2", "#f1e4d0", "#e8b23a"), reach=18)


def day16(image, t, board):
    """Mattresses all around. Iron Titan was sleepy."""
    mattress = blank((34, 15))
    d = ImageDraw.Draw(mattress)
    d.rectangle((0, 0, 33, 14), fill="#f1f4fa", outline="#6a7690")
    for column in range(4, 33, 6):
        d.line((column, 1, column, 13), fill="#8fa6d0")
    draw = ImageDraw.Draw(image)
    if t < 19:
        put_sign(image, make_sign(board))
        put(image, mattress, X, 68)
        put(image, mattress, X, 82)
    else:
        put(image, mattress, X, 84, scale=(1.05, 0.8))
        put(image, board, X - 16, 91, scale=(1, 0.5))
    titan = SUPERS["titan"]
    if t <= 12:
        walker(image, "titan", t, stop=76)
        if t > 8:
            draw.ellipse((75, 60, 78, 63), fill="#3d2a20")
    elif t < 19:
        k = part(t, 12, 19)
        put(image, titan, mix(76, 103, k), 69 - 16 * math.sin(math.pi * k), 90 * k)
    elif t < 34:
        put(image, titan, 103, 69 + (t // 3) % 2, 90)
        for i in range(3):
            if t > 21 + i * 3:
                x, y = 108 + i * 4, 52 - i * 8 - t % 3
                draw.line([(x, y), (x + 3 + i, y), (x, y + 3 + i), (x + 3 + i, y + 3 + i)], fill="#ffffff")
    elif t < 39:
        stand(image, titan, mix(95, 142, part(t, 34, 39)), GROUND + 4 - t % 2)
    puff(image, 16, t - 18, (X, 84), reach=18)


def day17(image, t, board):
    """A bullet-proof case. Comet's ray gets in, and cannot get out."""
    left, top, right, bottom = X - 17, 41, X + 17, GROUND + 1
    heat = part(t, 14, 25)
    draw = ImageDraw.Draw(image)
    if t >= 23:
        draw.ellipse((X - 15, 80, X + 15, 87), fill="#c79f22" if t > 31 else "#ff8a4a")
        draw.ellipse((X - 9, 81, X + 4, 84), fill="#f0cf3c")
    if heat < 1:
        sign = tint(make_sign(board), EMBER, 180 * heat)
        size = (round(sign.width * (1 - 0.1 * heat)), max(2, round(sign.height * (1 - 0.95 * heat))))
        stand(image, sign.resize(size, Image.NEAREST), X, GROUND)
    if 12 < t < 25:
        rng = random.Random(t)
        path = [(69, 59), (left, 58)]
        path += [(right if i % 2 == 0 else left, rng.randint(45, 84)) for i in range(5)]
        beam(image, *path)
    glass = blank()
    d = ImageDraw.Draw(glass)
    d.rectangle((left, top, right, bottom), fill=(190, 230, 240, 70), outline="#ffffff")
    d.line((left + 4, 60, left + 13, 46), fill=(255, 255, 255, 200), width=2)
    d.rectangle((left, top - 2, right, top), fill="#b8c0c5", outline=INK)
    image.alpha_composite(glass)
    walker(image, "comet", t, stop=66)


def day18(image, t, board):
    """A magnetic base. Mecha-Doom is made of iron."""
    magnet = blank((21, 17))
    d = ImageDraw.Draw(magnet)
    d.arc((0, -4, 20, 16), 0, 180, fill="#e0402c", width=6)
    d.rectangle((0, 0, 5, 6), fill="#e0402c")
    d.rectangle((15, 0, 20, 6), fill="#e0402c")
    d.rectangle((0, 0, 5, 2), fill="#ffffff")
    d.rectangle((15, 0, 20, 2), fill="#ffffff")
    sign = make_sign(board)
    draw = ImageDraw.Draw(image)
    hit = 15
    if t < hit:
        put_sign(image, sign)
        put(image, magnet, X, 80)
        if t > 6:
            for i in range(3):
                x = X - 22 - i * 6 + t % 3 * 2
                draw.arc((x, 64, x + 10, 94), 120, 240, fill="#ffe28a", width=2)
        if t:
            x = mix(-18, 46, part(t, 0, 8)) if t <= 8 else mix(46, 86, part(t, 8, hit) ** 2)
            stand(image, SUPERS["mecha"], x, GROUND + 4, turn=-20 if t > 8 else 0)
        return
    draw.ellipse((X - 8, 84, X + 8, 90), fill="#2e2a24")
    burst(image, 18, t - 26, (X, 85), DIRT, 14, 1.6, stays=True)
    if t < 39:
        # Stuck to him, whichever way he pulls.
        x = 86 + (2 if t % 4 < 2 else -2) if t < 26 else mix(86, -44, part(t, 26, 39))
        stand(image, SUPERS["mecha"], x, GROUND + 4 - t % 2)
        put(image, sign, x + 13, 64, 14)
        put(image, magnet, x + 12, 77, 60)


def day19(image, t, board):
    """A ship's anchor. Arachno-Vigil makes a slingshot of it."""
    anchor = blank((19, 21))
    d = ImageDraw.Draw(anchor)
    d.ellipse((7, 0, 11, 4), outline="#26303a")
    d.line((9, 4, 9, 18), fill="#26303a", width=3)
    d.line((4, 7, 14, 7), fill="#26303a", width=2)
    d.arc((1, 5, 17, 19), 10, 170, fill="#26303a", width=3)
    sign = make_sign(board)
    draw = ImageDraw.Draw(image)
    if t < 26:
        stretch = part(t, 12, 25)
        angle = math.radians(-46 * stretch)
        tip = (X + math.sin(angle) * 34, GROUND - math.cos(angle) * 34)
        if t > 9:
            draw.line((123, 26, *tip), fill="#ffffff")
            draw.line((123, 80, *tip), fill="#ffffff")
        put_sign(image, sign, -46 * stretch)
        if t < 12:
            swing(image, t, [(2, 30, -20), (10, 70, 56), (12, 70, 60)])
        else:
            put(image, ARACHNO, mix(70, 54, stretch), 62)
    else:
        draw.ellipse((X - 5, 85, X + 5, 89), fill="#2e2a24")
        k = part(t, 25, 30)
        if k < 1:
            put(image, sign, mix(82, 160, k), mix(64, -20, k), 45 + 120 * k)
        swing(image, t, [(25, 54, 62), (32, 50, 62), (39, 20, -30)])
    for i in range(6):
        draw.point((X - 1 + i * 2, 80 + i % 2), fill="#e6ebee")
    put(image, anchor, X + 10, 82, 12)


def day20(image, t, board):
    """Steel plates. The Pyro-Maniac has a flamethrower."""
    armor = make_sign(board, make_post(width=5))
    d = ImageDraw.Draw(armor)
    for y in (0, BH - 3):
        d.rectangle((0, y, BW - 1, y + 2), fill="#a9b4bb", outline="#5c646a")
    d.rectangle((6, BH + 2, 24, armor.height - 1), fill="#a9b4bb", outline=INK)
    for y in range(BH + 6, armor.height - 2, 6):
        d.line((7, y, 23, y), fill="#5c646a")
        d.point([(8, y - 2), (22, y - 2)], fill=INK)
    heat = part(t, 13, 27)
    draw = ImageDraw.Draw(image)
    if heat:
        draw.ellipse((X - 18 * heat, GROUND - 3, X + 17 * heat, GROUND + 4), fill="#a9b4bb" if t > 33 else "#ffb13a")
        draw.ellipse((X - 11 * heat, GROUND - 2, X + 4 * heat, GROUND), fill="#e6ebee")
    if heat < 1:
        armor = tint(armor, EMBER, 170 * heat)
        source, melted = armor.load(), blank(armor.size)
        target = melted.load()
        for x in range(armor.width):
            drip = round(heat * (27 + 10 * math.sin(x * 1.3) + 6 * math.sin(x * 0.5)))
            for y in range(armor.height - drip):
                target[x, y + drip] = source[x, y]
        stand(image, melted, X, GROUND)
    else:
        put(image, board.crop((0, 0, BW, 9)), X + 1, 86, 4)
    walker(image, "pyro", t, stop=70)
    if 10 < t < 27:
        rng = random.Random(t)
        for i in range(40):
            k = i / 40
            x, y = mix(80, X + 2, k), 70 + rng.uniform(-13, 13) * k
            draw.rectangle((x, y, x + 2, y + 2), fill=rng.choice(("#2c62e0", "#5aa8ff", "#e6f6ff")))


def day21(image, t, board):
    """Sandbags, for the war zone. The bomb takes its time."""
    sack = blank((13, 8))
    d = ImageDraw.Draw(sack)
    d.ellipse((0, 0, 12, 7), fill="#c9b584", outline="#6e6040")
    d.line((4, 2, 8, 2), fill="#ebdcb2")
    hit = 19
    draw = ImageDraw.Draw(image)
    if t < hit:
        put_sign(image, make_sign(board))
        for x, y in ((-5, 74), (5, 74), (-10, 80), (0, 80), (10, 80), (-14, 86), (-5, 87), (5, 87), (14, 86)):
            put(image, sack, X + x, y)
        if t > 4:
            x, y = X + 3 * math.sin(t / 2), mix(-12, 34, part(t, 4, hit))
            draw.pieslice((x - 13, y - 22, x + 13, y), 180, 360, fill="#ffffff", outline=INK)
            draw.line([(x - 12, y - 11), (x, y), (x + 12, y - 11)], fill="#f1ede2")
            draw.ellipse((x - 5, y, x + 5, y + 11), fill="#33363c", outline=INK)
            draw.rectangle((x - 2, y + 4, x - 1, y + 5), fill="#ff5a2e")
    else:
        draw.ellipse((X - 19, 81, X + 18, 92), fill="#3a342b")
        draw.ellipse((X - 14, 84, X + 13, 91), fill="#191611")
        burst(image, 21, t - hit, (X, 70), ("#c9b584", "#ebdcb2", "#f0cf3c", "#6d7278"), 50, 3.4, stays=True)
        put(image, sack, X - 25, 89, 20)
        if t < hit + 3:
            radius = (t - hit + 1) * 13
            draw.ellipse((X - radius, 62 - radius, X + radius, 62 + radius), fill="#fff6d8" if t == hit else "#ffb13a")
        else:
            puff(image, 210, (t - hit) / 2, (X, 58), ("#4a4642", "#6a6662", "#ff8a4a"), reach=30)
    walker(image, "mecha", t, stop=48, enters=(2, 11), leaves=(27, 38))
    if 11 < t < hit:
        draw.rectangle((62, 68, 67, 75), fill=INK)
        draw.rectangle((64, 70, 65, 71), fill="#ff5a2e" if t % 2 else "#ffe28a")


def day22(image, t, board):
    """Carved in stone, to last a thousand years. Chronos makes them pass."""
    stone, dark = "#c4c2ba", "#7a7870"
    slab = blank((BW + 4, 46))
    d = ImageDraw.Draw(slab)
    d.pieslice((0, 0, BW + 3, 18), 180, 360, fill=stone, outline=dark)
    d.rectangle((0, 8, BW + 3, 45), fill=stone, outline=dark)
    d.rectangle((1, 7, BW + 2, 12), fill=stone)
    slab.alpha_composite(make_board(0, fill=stone, edge=stone).crop((1, 1, BW - 1, BH - 1)), (3, 9))
    for x, y in ((6, 34), (20, 30), (27, 40), (12, 41)):
        d.line((x, y, x + 4, y), fill="#93918a")
    age = part(t, 13, 29)
    rng = random.Random(22)
    pixels = slab.load()
    for x in range(slab.width):
        crumbled = age * (30 + 10 * math.sin(x * 0.7) + rng.uniform(-4, 4))
        for y in range(slab.height):
            moss, shade = rng.random(), rng.random()
            if not pixels[x, y][3]:
                continue
            if y < crumbled:
                pixels[x, y] = CLEAR
            elif moss < age * 0.4:
                pixels[x, y] = (94, 138, 66, 255) if shade < 0.6 else (130, 126, 112, 255)
    stand(image, slab, X, GROUND + 1)
    draw = ImageDraw.Draw(image)
    if 13 < t < 31:
        burst(image, t, 4, (X, 46 + 26 * age), ("#e6e3d8", stone), 10, 1.2)
    if age > 0.2:
        # There was time even for a tree.
        height = 24 * age
        draw.line((X + 9, GROUND - 2, X + 9, GROUND - height), fill=WOOD_DARK, width=2)
        draw.ellipse((X + 9 - height / 2.4, GROUND - height * 1.7, X + 9 + height / 2.4, GROUND - height * 0.8), fill="#5e9a42", outline="#35602a")
    if t > 33:
        draw.line((X - 13, 86, X - 13, 70), fill=WOOD_LIGHT)
        draw.polygon([(X - 12, 70), (X - 4, 73), (X - 12, 76)], fill="#e0402c")
    walker(image, "chronos", t, stop=66)
    if 11 < t < 29:
        for i in range(3):
            radius = (t * 2 + i * 8) % 24
            draw.arc((80 - radius / 2, 66 - radius, 80 + radius, 66 + radius), -50, 50, fill="#8fe6f7")


def day23(image, t, board):
    """Balloons keep it out of reach. Comet has good aim."""
    colors = ("#ff5a4a", "#5aa8ff", "#62c46a", "#ff8ad2")
    balloons = ((-13, 25), (-4, 20), (6, 21), (14, 26))
    pops = (13, 17, 21, 25)
    popped = sum(t >= pop for pop in pops)
    height = 12 + math.sin(t / 3) * 1.5 - popped * 2
    sign = make_sign(board)
    draw = ImageDraw.Draw(image)
    if popped < 4:
        draw.line((X, GROUND - height, X, GROUND), fill="#ffffff")
        for (x, y), pop, color in zip(balloons, pops, colors):
            if t < pop:
                draw.line((X + x, y + 6, X + x / 2, 46 - height), fill="#ffffff")
                draw.ellipse((X + x - 5, y - 6, X + x + 5, y + 6), fill=color, outline=INK)
                draw.point((X + x - 2, y - 3), fill="#ffffff")
        put_sign(image, sign, popped * 7, dy=-height)
    else:
        k = part(t, 25, 29)
        put(image, sign, X - 8 * k, mix(54, 88, k * k), mix(21, 96, k))
        puff(image, 230, t - 29, (X - 8, 88), reach=14)
    for pop, (x, y), color in zip(pops, balloons, colors):
        if pop <= t < pop + 2:
            beam(image, (71, 58), (X + x, y))
            puff(image, pop, 1, (X + x, y), (color, "#ffffff"), reach=8)
    walker(image, "comet", t, stop=68)


def day24(image, t, board):
    """Made of lead, against radiation. Doctor Isotope gives it legs."""
    lead = make_board(24, fill="#aab2c0", edge="#6c7484")
    draw = ImageDraw.Draw(image)
    if t < 23:
        mutant = part(t, 15, 23) * (1 if t % 2 else 0.5)
        put_sign(image, tint(make_sign(lead, make_post(width=5)), (93, 255, 74), 170 * mutant), dx=(t % 2) if t > 15 else 0)
    else:
        draw.ellipse((X - 9, 84, X + 9, 90), fill="#3f9c34")
        draw.ellipse((X - 5, 85, X + 3, 88), fill="#8dff7a")
    if 23 <= t < 39:
        runs = t >= 28
        x = mix(X, -24, part(t, 28, 38))
        hop = abs(math.sin(t * 1.4)) * 3 if runs else 0
        for side in (-1, 1):
            foot = x + side * 5 + (4 * math.sin(t * 1.4) if runs else 0)
            draw.line([(x + side * 5, 64 - hop), (foot + side, 76), (foot, GROUND + 3)], fill="#3f9c34", width=3)
            draw.line((x + side * 14, 56 - hop, x + side * 20, 62 - hop), fill="#3f9c34", width=3)
        put(image, lead, x, 57 - hop)
        for dx in (-7, 6):
            draw.ellipse((x + dx - 4, 42 - hop, x + dx + 4, 50 - hop), fill="#ffffff", outline=INK)
            draw.rectangle((x + dx - (2 if runs else 0), 46 - hop, x + dx + (0 if runs else 2), 48 - hop), fill=INK)
    # He did not expect that either.
    walker(image, "isotope", t, stop=68, leaves=(25, 33))
    if 10 < t < 18:
        for i in range(10):
            x, y = 82 + i * 2, 62 + (i * 5 + t * 3) % 18
            draw.rectangle((x, y, x + 1, y + 1), fill="#8dff7a")


def day25(image, t, board):
    """Earthquake dampers. They work: it sinks perfectly level."""
    sink = 64 * part(t, 18, 31)
    shown = blank()
    d = ImageDraw.Draw(shown)
    put_sign(shown, make_sign(board), dy=sink - 3)
    for side in (-1, 1):
        for i in range(7):
            y = GROUND - 14 + i * 2 + sink
            d.line((X + side * 9 - 4, y, X + side * 9 + 4, y + 1), fill="#ffa04a" if i % 2 else "#7a4a1c")
    d.rectangle((X - 15, GROUND - 2 + sink, X + 15, GROUND + 1 + sink), fill="#4c4e57")
    d.rectangle((X - 15, GROUND - 17 + sink, X + 15, GROUND - 15 + sink), fill="#4c4e57")
    draw = ImageDraw.Draw(image)
    if t > 14:
        k = part(t, 14, 20)
        draw.line([(X - 45, 93), (X - 33, 87), (X - 19 * k, 87)], fill="#191611", width=2)
        draw.polygon([(X - 21 * k, 87), (X - 8, 87 - 5 * k), (X + 6, 87 - 4 * k), (X + 18 * k, 86), (X + 8, 87 + 5 * k), (X - 7, 87 + 6 * k)], fill="#191611")
        shown.paste(CLEAR, (0, 89, W, H))
    image.alpha_composite(shown)
    if 18 < t < 31:
        puff(image, t, 3, (X, 87), reach=18)
    elif t >= 31:
        # Only the top is left out.
        put(image, board.crop((0, 0, BW, 5)), X, 85)
    if 10 < t < 18:
        stand(image, SUPERS["quake"], 62, GROUND + 4 - 5 * abs(math.sin(t * 1.2)))
    else:
        walker(image, "quake", t, stop=62)


def day26(image, t, board):
    """All the glue in town. The Spectral Lady sighs."""
    draw = ImageDraw.Draw(image)
    draw.ellipse((X - 10, 82, X + 10, 91), fill="#ffffff", outline="#b9b5aa")
    put_sign(image, make_sign(board), -84 * part(t, 23, 30) ** 2)
    draw.ellipse((X - 5, 84, X + 5, 88), fill="#ffffff")
    draw.polygon([(X - 19, 91), (X - 18, 80), (X - 14, 80), (X - 13, 91)], fill="#3d6cf0", outline=INK)
    draw.rectangle((X - 17, 76, X - 15, 79), fill="#e0402c")
    puff(image, 26, t - 30, (X - 24, 87), reach=10)
    if 2 < t < 38:
        x = mix(-16, 70, part(t, 2, 13)) if t < 28 else mix(70, -16, part(t, 28, 38))
        put(image, SUPERS["spectral"], x, 68 + 2 * math.sin(t / 3), alpha=0.9)
    if 15 < t < 25:
        for i in range(4):
            x = 78 + (t - 15) * 3 + i * 3
            draw.arc((x - 5, 50 + i * 5, x + 5, 56 + i * 5), 200, 340, fill="#ffffff")


def day27(image, t, board):
    """A ton of concrete. Iron Titan was looking for a dumbbell."""
    block = blank((39, 24))
    d = ImageDraw.Draw(block)
    d.rectangle((0, 0, 38, 23), fill="#c4c0b4", outline="#6f6b62")
    d.line((1, 1, 37, 1), fill="#e6e3d8")
    for x, y in ((6, 8), (14, 16), (24, 7), (32, 18), (20, 12)):
        d.point((x, y), fill="#7f7b70")
    if t < 18:
        lift = 3 if t in (15, 17) else 0
    elif t < 24:
        lift = 44 * part(t, 17, 23)
    elif t < 31:
        lift = 44 - (12 if t % 2 else 0)
    else:
        lift = 44
    x = mix(X, -40, part(t, 31, 39))
    draw = ImageDraw.Draw(image)
    if t >= 18:
        draw.rectangle((X - 19, 84, X + 18, 92), fill="#5c4a3e")
        draw.rectangle((X - 16, 86, X + 15, 92), fill="#2e2a24")
        burst(image, 27, t - 18, (X, 86), DIRT, 14, 1.8, stays=True)
        if t < 39:
            stand(image, SUPERS["titan"], x, GROUND + 4 - (t % 2 if t >= 31 else 0))
    else:
        walker(image, "titan", t, stop=76, turn=10 if t > 12 else 0)
    if t < 39:
        put(image, make_sign(board), x, 46 - lift)
        put(image, block, x, 78 - lift)


def day28(image, t, board):
    """A guard robot, programmed to shoot whoever attacks. Mecha-Doom programs better."""
    hit = 22
    base = 83
    draw = ImageDraw.Draw(image)
    sign = make_sign(board)
    if t < hit:
        put_sign(image, sign)
    else:
        d = ImageDraw.Draw(sign)
        holes = ((4, 4), (9, 11), (14, 5), (19, 12), (24, 4), (27, 10), (12, 8), (21, 7))
        for x, y in holes[: t - hit + 1]:
            d.rectangle((x, y, x + 2, y + 2), fill=CLEAR)
        put_sign(image, sign, 24 * part(t, 31, 35) ** 2, dx=(t % 2) if t < 30 else 0)
        burst(image, 28, t - hit, (X, 56), ("#f0cf3c", "#c79f22"), 24, 2.2, stays=True, size=1)
    draw.polygon([(base - 8, GROUND + 1), (base, 74), (base + 8, GROUND + 1)], fill="#4c5a4e", outline=INK)
    gun = blank((34, 12))
    d = ImageDraw.Draw(gun)
    d.rectangle((20, 4, 33, 7), fill="#33363c")
    d.rectangle((9, 0, 22, 11), fill="#8aa07a", outline=INK)
    d.rectangle((16, 3, 19, 6), fill="#8dff7a" if t < 13 else "#ff3b22")
    aim = part(t, 13, 19)
    put(image, gun, base, 69, 0 if aim > 0.5 else 180, scale=(max(0.3, abs(2 * aim - 1)), 1))
    if hit <= t < 30 and t % 2:
        draw.polygon([(100, 69), (108, 64), (104, 69), (108, 74)], fill="#ffe28a")
    walker(image, "mecha", t, stop=46)
    if 9 < t < 20:
        for i in range(3):
            if (t + i) % 3:
                draw.arc((56 + i * 4, 60 - i * 2, 62 + i * 4, 70 + i * 2), -60, 60, fill="#ff5a2e")


def day29(image, t, board):
    """Party lights for the blackout. The Pyro-Maniac thought it was a party."""
    lights = ("#ff5a4a", "#ffe28a", "#62c46a", "#5aa8ff")
    hit = 17
    draw = ImageDraw.Draw(image)
    if t < hit:
        put_sign(image, make_sign(board))
        spots = [(x, y) for x in range(0, BW, 5) for y in (-1, BH)] + [(-1, 5), (-1, 11), (BW, 5), (BW, 11)]
        for i, (x, y) in enumerate(spots):
            draw.rectangle((X - 15 + x, 45 + y, X - 14 + x, 46 + y), fill=lights[(i + t // 2) % 4])
        if t > 9:
            for x in (X - 9, X - 5, X + 4):
                draw.line((x + 1, 84, x + 1, 89), fill=WOOD_LIGHT)
                draw.rectangle((x, 72, x + 2, 83), fill="#e0402c")
                draw.point((x + 1, 71 - t % 2), fill="#ffe28a")
    else:
        stump(image, 12)
        for x, y, start in ((X - 4, 34, 17), (78, 28, 21), (110, 27, 24), (92, 40, 28)):
            age = t - start
            if 0 <= age < 9:
                for ray in range(14):
                    angle = ray * math.pi / 7
                    for far in (age * 2.2, age * 1.5):
                        px, py = x + math.cos(angle) * far, y + math.sin(angle) * far + age * age * 0.08
                        draw.rectangle((px, py, px + 1, py + 1), fill=lights[ray % 4])
        burst(image, 29, t - hit, (X, 55), ("#f0cf3c", "#c79f22", *lights), 26, 2.6, stays=True)
        put(image, halves(board, 14)[0], X - 8, 89, 25)
    walker(image, "pyro", t, stop=76, enters=(0, 8), leaves=(12, 22))


def day30(image, t, board):
    """Someone gave up: "BREAK IT". Nobody feels like it. It falls by itself."""
    draw = ImageDraw.Draw(image)
    for name, start, stop in (("comet", 0, 72), ("mecha", 6, 44)):
        k = t - start
        walker(image, name, k, stop=stop, enters=(0, 8), leaves=(15, 22))
        if 9 < k < 15:
            draw.rectangle((stop - 7, 36, stop + 7, 42), fill="#ffffff", outline=INK)
            draw.point([(stop - 3, 39), (stop, 39), (stop + 3, 39)], fill=INK)
    sign = make_sign(make_board(9, ("PODE", "QUEBRAR")))
    fall = part(t, 32, 37) ** 2
    put_sign(image, sign, -84 * fall if fall else (-3 if t in (28, 30, 31) else 0))
    puff(image, 300, t - 36, (X - 20, 87), reach=10, length=3)


def draw_film(day, film):
    strip = blank((W * FRAMES, H))
    for t in range(FRAMES):
        frame = blank()
        film(frame, t, make_board(day))
        strip.paste(frame, (W * t, 0))
    # A shared palette keeps the films small.
    strip.quantize(200, method=Image.FASTOCTREE).save(OUTPUT / f"dia_{day:02}.png", optimize=True)


if __name__ == "__main__":
    OUTPUT.mkdir(exist_ok=True)
    for number in range(1, 31):
        draw_film(number, globals()[f"day{number}"])
