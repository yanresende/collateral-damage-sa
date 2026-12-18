"""Draws the windows that light up on the street at dusk, over `rua_fundo.png`.

Usage: python scripts/draw_night_windows.py
"""

import random
from pathlib import Path

from PIL import Image

STREET = Path("src/assets/office/rua")
#: Below this row there are people, not buildings.
LAST_ROW = 56
COLORS = ("#ffd46b", "#ffe39a", "#f7b24a")

street = Image.open(STREET / "rua_fundo.png").convert("RGB")
lights = Image.new("RGBA", street.size)
rng = random.Random(7)


def is_pane(x: int, y: int) -> bool:
    r, g, b = street.getpixel((x, y))
    return r + g + b < 190 and b >= r


seen: set[tuple[int, int]] = set()
for y in range(LAST_ROW):
    for x in range(street.width):
        if (x, y) in seen or not is_pane(x, y):
            continue
        pane, stack = [], [(x, y)]
        while stack:
            spot = stack.pop()
            px, py = spot
            if spot in seen or not (0 <= px < street.width and 0 <= py < LAST_ROW) or not is_pane(px, py):
                continue
            seen.add(spot)
            pane.append(spot)
            stack += [(px + 1, py), (px - 1, py), (px, py + 1), (px, py - 1)]
        # Larger patches are walls in the shade and the office door.
        if 2 <= len(pane) <= 20 and rng.random() < 0.6:
            color = tuple(bytes.fromhex(rng.choice(COLORS)[1:]))
            for spot in pane:
                lights.putpixel(spot, (*color, 255))

lights.save(STREET / "janelas_acesas.png")
