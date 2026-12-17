"""Prepares the art of the main screen from the original package (see D-023).

Writes src/data/officeLayout.json and versions of the manual, the catalog and the map without
the parts that depend on the case, so the game only shows the ones that apply.

Usage: python scripts/prepare_office_sprites.py   (needs Pillow)
"""

import json
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
PACKAGE = ROOT / "tela" / "collateral-damage-pecas"
SPRITES = ROOT / "src" / "assets" / "office"
EXTRA_TAB = "aba_manual_5-A"


def write_layout():
    pieces = json.loads((PACKAGE / "posicoes.json").read_text(encoding="utf-8"))["pecas"]
    layout = {
        piece["id"]: {
            "file": piece["arquivo"].removeprefix("sprites/"),
            "x": piece["x"],
            "y": piece["y"],
            "width": piece["largura"],
            "height": piece["altura"],
            "z": piece["z"],
        }
        for piece in pieces
    }
    # A sixth clause, beyond the pack: same tab, one place further down.
    layout[EXTRA_TAB] = {
        **layout["aba_manual_4-B"],
        "file": f"papeis/{EXTRA_TAB}.png",
        "y": 2 * layout["aba_manual_4-B"]["y"] - layout["aba_manual_3-A"]["y"],
    }
    lines = ",\n".join(f"  {json.dumps(key)}: {json.dumps(value)}" for key, value in layout.items())
    (ROOT / "src" / "data" / "officeLayout.json").write_text(
        f"{{\n{lines}\n}}\n", encoding="utf-8", newline="\n"
    )


def write_extra_tab():
    tab = Image.open(SPRITES / "papeis" / "aba_manual_4-B.png").convert("RGBA")
    # From blue to purple.
    for y in range(tab.height):
        for x in range(tab.width):
            _, green, blue, alpha = tab.getpixel((x, y))
            tab.putpixel((x, y), (blue * 4 // 5, green * 3 // 4, blue, alpha))
    tab.save(SPRITES / "papeis" / f"{EXTRA_TAB}.png")


def write_empty_manual():
    book = Image.open(SPRITES / "papeis" / "manual_livro.png").convert("RGBA")
    clean = book.copy()
    # Behind the tabs: repeat the clean rows of the cover found between them.
    left, right = 255, 280
    for y in range(9, 152):
        source = 8 if y <= 12 else 152 if y >= 150 else 36
        clean.paste(book.crop((left, source, right, source + 1)), (left, y))
    # Over the drawing: blank paper from the left page.
    clean.paste(book.crop((20, 73, 100, 133)), (154, 73))
    clean.save(SPRITES / "papeis" / "manual_vazio.png")
    # The drawing on its own, at (154, 73) of the book.
    book.crop((154, 73, 234, 133)).save(SPRITES / "papeis" / "manual_assinatura.png")


def write_empty_catalog():
    """The catalog without its three fixed entries (the game has four supers)."""
    book = Image.open(SPRITES / "papeis" / "catalogo_supers.png").convert("RGBA")
    clean = book.copy()
    blank = (66, 25, 124, 61)  # Paper texture between two dividers.
    paper = book.crop(blank)
    for y in range(22, 144, paper.height):
        for x in range(10, 205, paper.width):
            piece = paper.crop((0, 0, min(paper.width, 205 - x), min(paper.height, 144 - y)))
            clean.paste(piece, (x, y))
    clean.save(SPRITES / "papeis" / "catalogo_vazio.png")


PIN_SIZE = (11, 17)
PIN_CORNERS = [(33, 29), (115, 27), (29, 113), (117, 99)]


def write_empty_map():
    """The map without its fixed pins, and the pin on its own."""
    art = Image.open(SPRITES / "papeis" / "mapa_ocorrencias.png").convert("RGBA")
    width, height = PIN_SIZE

    left, top = PIN_CORNERS[0]
    pin = Image.new("RGBA", PIN_SIZE)
    for y in range(height):
        for x in range(width):
            pixel = art.getpixel((left + x, top + y))
            is_dark = sum(pixel[:3]) < 160
            is_red = pixel[0] > 150 and pixel[1] < 90
            if is_dark or is_red:
                pin.putpixel((x, y), pixel)
    pin.save(SPRITES / "papeis" / "mapa_alfinete.png")

    clean = art.copy()
    for left, top in PIN_CORNERS:
        around = [(x, y) for x in range(left - 1, left + width + 1) for y in (top - 1, top + height)]
        around += [(x, y) for y in range(top, top + height) for x in (left - 1, left + width)]
        colors = [art.getpixel(point) for point in around]
        ground = max(set(colors), key=colors.count)
        clean.paste(ground, (left, top, left + width, top + height))
        # Roads that reach the gap are carried to its middle.
        for y in range(top, top + height):
            for x in range(left, left + width):
                x_edge = left - 1 if x - left <= width // 2 else left + width
                y_edge = top - 1 if y - top <= height // 2 else top + height
                for edge in ((x_edge, y), (x, y_edge)):
                    pixel = art.getpixel(edge)
                    if sum(pixel[:3]) > 600:  # Roads are cream; the river stays out.
                        clean.putpixel((x, y), pixel)
    # The dividers of the list: records have different heights, so the game draws its own.
    for y in range(50, 122):
        row = art.crop((176, 45, 255, 46))
        clean.paste(row, (176, y))
    clean.save(SPRITES / "papeis" / "mapa_vazio.png")


def write_form_thumbnail():
    """The claim form as it looks in the tray. It shows no signature, since some forms have none."""
    paper, edge, ink, text = "#e8dcb8", "#d1c19c", "#2e261c", "#9a8a68"
    form = Image.new("RGBA", (48, 48))
    draw = ImageDraw.Draw(form)
    draw.rectangle((2, 2, 47, 47), fill=(0, 0, 0, 110))
    draw.rectangle((0, 0, 45, 45), fill=paper)
    draw.rectangle((44, 0, 45, 45), fill=edge)
    draw.rectangle((0, 44, 45, 45), fill=edge)
    draw.rectangle((4, 4, 30, 6), fill=ink)
    draw.rectangle((4, 8, 41, 8), fill=ink)
    for y, left, right in ((12, 18, 12), (17, 20, 10), (22, 33, 0), (27, 24, 0), (32, 36, 0), (35, 30, 0)):
        draw.rectangle((4, y, 4 + left, y + 1), fill=text)
        if right:
            draw.rectangle((28, y, 28 + right, y + 1), fill=text)
    draw.rectangle((4, 41, 22, 41), fill=ink)
    form.save(SPRITES / "papeis" / "formulario_miniatura.png")


def write_cursor():
    """CSS cursors are not scaled by the page, so the hand is enlarged here."""
    hand = Image.open(SPRITES / "estados" / "cursor_mao.png").convert("RGBA")
    hand.resize((hand.width * 2, hand.height * 2), Image.Resampling.NEAREST).save(
        SPRITES / "estados" / "cursor_mao_2x.png"
    )


if __name__ == "__main__":
    write_cursor()
    write_layout()
    write_extra_tab()
    write_empty_manual()
    write_empty_catalog()
    write_empty_map()
    write_form_thumbnail()
