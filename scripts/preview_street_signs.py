"""Builds one page with the 30 films of the street sign, to check them side by side.

Run from the project root, after draw_street_signs.py: python scripts/preview_street_signs.py
"""

import base64
import io
import json
from pathlib import Path

from PIL import Image

STREET = Path("src/assets/office/rua")
OUTPUT = Path("tela/placas-da-rua.html")


def uri(data):
    return "data:image/png;base64," + base64.b64encode(data).decode()


street = Image.open(STREET / "rua_fundo.png").convert("RGBA")
for number, place in ((1, (17, 49)), (2, (36, 48)), (3, (55, 49))):
    street.alpha_composite(Image.open(STREET / f"fila_pessoa_{number}.png").convert("RGBA"), place)
buffer = io.BytesIO()
street.save(buffer, "PNG")

signs = json.loads(Path("src/data/streetSigns.json").read_text(encoding="utf-8"))
for sign in signs:
    sign["film"] = uri((STREET / f"placa/dia_{sign['day']:02}.png").read_bytes())

PAGE = """<!DOCTYPE html>
<html lang="pt-BR">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Placa da rua: os 30 dias</title>
<style>
  body { margin: 0; background: #1c150c; color: #f1e4c4; font: 16px/1.4 system-ui, sans-serif; }
  header { position: sticky; top: 0; z-index: 1; display: flex; flex-wrap: wrap; gap: 8px; align-items: center;
    padding: 12px 20px; background: #2c2114; border-bottom: 2px solid #6b5330; }
  h1 { font-size: 18px; margin: 0 12px 0 0; }
  button { font: inherit; padding: 6px 12px; color: inherit; background: #46351f; border: 2px solid #6b5330; cursor: pointer; }
  button[aria-pressed=true] { background: #f0cf3c; color: #1c1410; }
  main { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(372px, 100%), 1fr)); gap: 20px; padding: 20px; }
  .card { padding: 0; text-align: left; background: #2c2114; }
  .street { display: block; aspect-ratio: 124 / 105; background: url(STREET) 0 0 / 100% 100%; image-rendering: pixelated; }
  .film { display: block; height: 100%; background-size: 4000% 100%; image-rendering: pixelated; }
  .text { display: block; padding: 10px 12px; }
</style>
<header>
  <h1>Placa da rua</h1>
  <span>Velocidade:</span>
  <span id="speeds"></span>
  <button id="all">Tocar todas</button>
  <button id="loop" aria-pressed="true">Repetir</button>
  <span>Clique em um dia para tocar de novo.</span>
</header>
<main></main>
<script>
const signs = SIGNS
let speed = 1, isLooping = true
const main = document.querySelector('main')
const players = signs.map(({ day, fix, broken, film }) => {
  const card = document.createElement('button')
  card.className = 'card'
  card.innerHTML = '<span class="street"><span class="film"></span></span><span class="text"><b>Dia ' + day + '</b><br>Reforço: ' + fix + '<br>Fim: ' + broken + '</span>'
  const strip = card.querySelector('.film')
  strip.style.backgroundImage = 'url(' + film + ')'
  main.append(card)
  // As in the game: 40 frames in 2 seconds.
  const run = strip.animate([{ backgroundPosition: '0 0' }, { backgroundPosition: '100% 0' }],
    { duration: 2000, easing: 'steps(39)', fill: 'both' })
  let wait
  const play = () => { clearTimeout(wait); run.currentTime = 0; run.play() }
  run.onfinish = () => { wait = setTimeout(() => isLooping && play(), 1200) }
  card.onclick = play
  return { run, play }
})
const speeds = document.getElementById('speeds')
for (const [value, name] of [[0.25, '0,25x'], [0.5, '0,5x'], [0.75, '0,75x'], [1, '1x (no jogo)'], [1.25, '1,25x'], [1.5, '1,5x']]) {
  const button = document.createElement('button')
  button.textContent = name
  button.setAttribute('aria-pressed', value === speed)
  button.onclick = () => {
    speed = value
    for (const other of speeds.children) other.setAttribute('aria-pressed', other === button)
    for (const { run, play } of players) { run.playbackRate = speed; play() }
  }
  speeds.append(button, ' ')
}
document.getElementById('all').onclick = () => players.forEach(({ play }) => play())
document.getElementById('loop').onclick = ({ target }) => {
  isLooping = !isLooping
  target.setAttribute('aria-pressed', isLooping)
  if (isLooping) players.forEach(({ run, play }) => run.playState === 'finished' && play())
}
</script>
</html>
"""
OUTPUT.write_text(
    PAGE.replace("STREET", uri(buffer.getvalue())).replace("SIGNS", json.dumps(signs, ensure_ascii=False)),
    encoding="utf-8",
)
print(OUTPUT, OUTPUT.stat().st_size // 1024, "KB")
