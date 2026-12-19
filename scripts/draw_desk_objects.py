"""Draws the things at the back of the desk and the button of the inspection (see D-076).

Each one has a second drawing for when it is in use.
Usage: python scripts/draw_desk_objects.py   (needs Pillow)
"""

from pathlib import Path

from PIL import Image, ImageDraw

OUTPUT = Path("src/assets/office/mesa")
OUTLINE = "#140e09"


def canvas(width, height):
    art = Image.new("RGBA", (width, height))
    return art, ImageDraw.Draw(art)


def shadow(draw, left, right, bottom):
    draw.rectangle((left, bottom - 1, right, bottom), fill=(0, 0, 0, 90))


def card_file(is_open):
    """A wooden box with two drawers of cards: 42x35."""
    art, draw = canvas(42, 35)
    shadow(draw, 3, 41, 34)
    # Cards that do not fit any more
    for x, color, top in ((8, "#e9dfc0", 2), (13, "#d8c795", 0), (19, "#f3ead6", 3), (26, "#e2b7a4", 1), (31, "#e9dfc0", 2)):
        draw.rectangle((x - 1, top, x + 5, 8), fill=OUTLINE)
        draw.rectangle((x, top + 1, x + 4, 8), fill=color)
    draw.rectangle((1, 6, 38, 32), fill=OUTLINE)
    draw.rectangle((2, 7, 37, 31), fill="#8a5730")
    draw.rectangle((2, 7, 37, 8), fill="#b97c48")
    draw.line((37, 9, 37, 31), fill="#5f3a1f")
    for top in (10, 21):
        draw.rectangle((4, top, 35, top + 9), fill=OUTLINE)
        draw.rectangle((5, top + 1, 34, top + 8), fill="#9c6538")
        draw.line((5, top + 1, 34, top + 1), fill="#c48a55")
        draw.rectangle((13, top + 2, 26, top + 5), fill="#c9a44a")
        draw.rectangle((14, top + 3, 25, top + 4), fill="#f3ead6")
        draw.rectangle((18, top + 6, 21, top + 7), fill="#e8cb74")
    if is_open:
        # The lower drawer is out, full of cards.
        draw.rectangle((2, 19, 39, 34), fill=OUTLINE)
        draw.rectangle((4, 20, 37, 24), fill="#e9dfc0")
        for x in range(6, 37, 4):
            draw.line((x, 20, x, 24), fill="#a8987a")
        draw.rectangle((18, 18, 23, 21), fill="#c8421f")
        draw.rectangle((3, 25, 38, 33), fill="#b0743f")
        draw.line((3, 25, 38, 25), fill="#d69a60")
        draw.rectangle((13, 27, 28, 30), fill="#c9a44a")
        draw.rectangle((14, 28, 27, 29), fill="#f3ead6")
        draw.rectangle((18, 31, 23, 32), fill="#e8cb74")
    return art


def price_stand(is_open):
    """A brass stand, with or without the price sheet: 32x35."""
    art, draw = canvas(32, 35)
    shadow(draw, 3, 31, 34)
    draw.rectangle((3, 3, 27, 29), fill=OUTLINE)
    draw.rectangle((4, 4, 26, 28), fill="#57503f")
    draw.rectangle((5, 5, 25, 27), fill="#3a3427")
    if not is_open:
        draw.rectangle((4, 2, 26, 28), fill=OUTLINE)
        draw.rectangle((5, 3, 25, 27), fill="#f3ead6")
        draw.rectangle((5, 3, 25, 7), fill="#8f241c")
        # A dollar sign on the red strip
        for x, y in ((14, 3), (15, 3), (16, 3), (14, 4), (14, 5), (15, 5), (16, 5), (16, 6), (14, 7), (15, 7), (16, 7)):
            draw.point((x, y), fill="#ffe9a8")
        for y in range(10, 26, 3):
            draw.line((7, y, 15 if y % 2 else 13, y), fill="#8d7f66")
            draw.line((19, y, 23, y), fill="#b3322a")
    draw.rectangle((11, 0, 19, 3), fill=OUTLINE)
    draw.rectangle((12, 1, 18, 2), fill="#d9b55a")
    draw.rectangle((0, 28, 30, 33), fill=OUTLINE)
    draw.rectangle((1, 29, 29, 32), fill="#b08a3c")
    draw.line((1, 29, 29, 29), fill="#ecd08a")
    return art


def phone(is_open):
    """A black rotary phone, with the handset on or off the hook: 46x30."""
    art, draw = canvas(46, 30)
    shadow(draw, 4, 43, 29)
    draw.polygon(((12, 8), (31, 8), (38, 27), (5, 27)), fill=OUTLINE)
    draw.polygon(((13, 9), (30, 9), (36, 26), (7, 26)), fill="#3d4148")
    draw.line((13, 10, 30, 10), fill="#70767f")
    draw.line((12, 12, 8, 24), fill="#5a6069")
    draw.rectangle((6, 25, 37, 27), fill="#24272c")
    # Dial
    draw.ellipse((13, 11, 30, 26), fill=OUTLINE)
    draw.ellipse((14, 12, 29, 25), fill="#d9d2bd")
    for x, y in ((21, 13), (25, 15), (27, 18), (25, 22), (21, 23), (17, 22), (15, 18), (17, 15)):
        draw.rectangle((x, y, x + 1, y + 1), fill="#33363c")
    draw.rectangle((19, 17, 24, 20), fill="#b3322a")
    if is_open:
        draw.rectangle((14, 5, 16, 9), fill=OUTLINE)
        draw.rectangle((27, 5, 29, 9), fill=OUTLINE)
        # The handset lies beside it, at the end of the cord.
        draw.line((36, 24, 39, 26), fill="#70767f")
        draw.rectangle((38, 5, 45, 28), fill=OUTLINE)
        draw.rectangle((39, 6, 44, 11), fill="#3d4148")
        draw.rectangle((39, 22, 44, 27), fill="#3d4148")
        draw.rectangle((41, 12, 44, 21), fill="#4b5059")
        draw.line((39, 6, 44, 6), fill="#8a919b")
        draw.rectangle((38, 13, 39, 20), fill=(0, 0, 0, 0))
    else:
        draw.rectangle((3, 1, 40, 6), fill=OUTLINE)
        draw.rectangle((2, 3, 11, 11), fill=OUTLINE)
        draw.rectangle((32, 3, 41, 11), fill=OUTLINE)
        draw.rectangle((4, 2, 39, 5), fill="#4b5059")
        draw.rectangle((3, 4, 10, 10), fill="#3d4148")
        draw.rectangle((33, 4, 40, 10), fill="#3d4148")
        draw.line((4, 2, 39, 2), fill="#8a919b")
    return art


def uv_lamp(is_open):
    """A small lamp with a purple tube, on a bent arm: 36x38."""
    art, draw = canvas(36, 38)
    shadow(draw, 3, 22, 37)
    # Base
    draw.rectangle((1, 31, 19, 36), fill=OUTLINE)
    draw.rectangle((2, 32, 18, 35), fill="#4a3a66")
    draw.line((2, 32, 18, 32), fill="#8a72b8")
    draw.rectangle((13, 33, 15, 34), fill="#c9a0ff" if is_open else "#241a38")
    # Arm
    draw.line((9, 31, 5, 17), fill=OUTLINE, width=4)
    draw.line((5, 17, 14, 6), fill=OUTLINE, width=4)
    draw.line((9, 31, 5, 17), fill="#9b94aa", width=2)
    draw.line((5, 17, 14, 6), fill="#9b94aa", width=2)
    draw.rectangle((3, 15, 7, 19), fill=OUTLINE)
    draw.rectangle((4, 16, 6, 18), fill="#d9b55a")
    # Head
    draw.rectangle((11, 2, 35, 10), fill=OUTLINE)
    draw.rectangle((12, 3, 34, 8), fill="#5a3f8c")
    draw.line((12, 3, 34, 3), fill="#a083d8")
    draw.rectangle((13, 10, 33, 12), fill=OUTLINE)
    draw.rectangle((14, 10, 32, 11), fill="#e6ccff" if is_open else "#6f5a96")
    return art


def uv_beam():
    """The light under the lamp, on its own so that the outline does not go around it: 36x38."""
    art = Image.new("RGBA", (36, 38))
    for inset, alpha in ((0, 70), (3, 70), (6, 80)):
        layer, draw = canvas(36, 38)
        draw.polygon(((14 + inset, 13), (32 - inset, 13), (35 - inset, 37), (11 + inset, 37)), fill=(150, 60, 255, alpha))
        art = Image.alpha_composite(art, layer)
    return art


def inspect_button(state):
    """A steel box with a big red button, and a plate for the name: 74x22."""
    art, draw = canvas(74, 22)
    draw.rectangle((0, 2, 73, 21), fill=OUTLINE)
    draw.rectangle((1, 3, 72, 20), fill="#5d646a")
    draw.line((1, 3, 72, 3), fill="#98a1a8")
    draw.rectangle((1, 19, 72, 20), fill="#3c4247")
    # Plate, where the game writes the name
    draw.rectangle((21, 6, 70, 17), fill=OUTLINE)
    draw.rectangle((22, 7, 69, 16), fill="#1f2427")
    for x in (3, 71):
        for y in (5, 18):
            draw.point((x, y), fill="#c5ccd1")
    red, light = {"off": ("#5a2b27", "#7c443e"), "ready": ("#c42a20", "#ff7a66"), "on": ("#ff4a30", "#ffd2b0")}[state]
    top = 3 if state == "on" else 0
    draw.rectangle((4, 13, 18, 18), fill=OUTLINE)
    draw.rectangle((5, 14, 17, 17), fill="#c9a44a")
    draw.rectangle((5, top + 1, 17, 14), fill=OUTLINE)
    draw.rectangle((4, top + 3, 18, 13), fill=OUTLINE)
    draw.rectangle((6, top + 2, 16, 13), fill=red)
    draw.rectangle((5, top + 4, 17, 12), fill=red)
    draw.rectangle((7, top + 3, 13, top + 4), fill=light)
    return art


if __name__ == "__main__":
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for name, draw_object in (("arquivo", card_file), ("tabela", price_stand), ("telefone", phone), ("luz_uv", uv_lamp)):
        draw_object(False).save(OUTPUT / f"{name}.png")
        draw_object(True).save(OUTPUT / f"{name}_em_uso.png")
    uv_beam().save(OUTPUT / "luz_uv_facho.png")
    for state, suffix in (("ready", ""), ("on", "_ligado"), ("off", "_apagado")):
        inspect_button(state).save(OUTPUT / f"inspecionar{suffix}.png")
