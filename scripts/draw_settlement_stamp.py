"""Generates the ACORDO stamp sprite and the 4-slot stamp drawer from the art pack pieces.

Run from the project root: python scripts/draw_settlement_stamp.py
"""

from pathlib import Path
from PIL import Image

STAMPS_DIR = Path("src/assets/office/carimbos")


def make_settlement_stamp():
    """Recolors the green base of carimbo_aprovado.png into warm amber/gold."""
    src = Image.open(STAMPS_DIR / "carimbo_aprovado.png").convert("RGBA")
    out = src.copy()
    pixels = out.load()
    width, height = out.size

    for y in range(height):
        for x in range(width):
            r, g, b, a = pixels[x, y]
            if a == 0:
                continue
            # Only tint the green stamp body, preserving the wooden handle and dark outline.
            if g > r + 12 and g > b + 8:
                nr = min(255, int(g * 1.18))
                ng = min(255, int(g * 0.72))
                nb = min(255, int(b * 0.35))
                pixels[x, y] = (nr, ng, nb, a)

    out.save(STAMPS_DIR / "carimbo_acordo.png")


def make_four_stamp_drawer():
    """Widens gaveta_aberta.png by one stamp slot (59 native px = 177 design px)."""
    src = Image.open(STAMPS_DIR / "gaveta_aberta.png").convert("RGBA")
    width, height = src.size
    slot = 59
    out = Image.new("RGBA", (width + slot, height), (0, 0, 0, 0))
    # Left border + first two slots
    out.paste(src.crop((0, 0, 132, height)), (0, 0))
    # Repeat middle slot interior (73..132 is 59px wide)
    out.paste(src.crop((73, 0, 73 + slot, height)), (132, 0))
    # Right slot + right border
    out.paste(src.crop((132, 0, width, height)), (132 + slot, 0))
    out.save(STAMPS_DIR / "gaveta_aberta_4.png")


if __name__ == "__main__":
    make_settlement_stamp()
    make_four_stamp_drawer()
    print("Generated carimbo_acordo.png and gaveta_aberta_4.png")
