# Tela inicial – Collateral Damage S.A.

Tela 1920x1080 (pixel art nativa 640x360 ampliada 3x). Cada camada é uma peça separada, sem texto desenhado.

- `camadas/NN_nome.png`: ordem do z-index = número do arquivo. Use `image-rendering: pixelated`.
- `posicoes.json`: x, y, largura, altura (já em px da tela), z, mistura e dica de animação.
- Camadas com `mistura: plus-lighter` são luz: use `mix-blend-mode: plus-lighter` (ou "add" no canvas, globalCompositeOperation = "lighter").
- `textos.json`: textos, fontes (Jersey 10 e VT323), cores, tamanhos e estados do menu. O jogo escreve o texto por cima.
- `referencia/fundo_completo.png`: as camadas somadas; tem que ficar igual.
- `montagem.html`: abre no navegador, mostra a pilha de camadas com animações simples (chuva, fumaça, fogo, farol, herói cruzando).
- `chuva_loop.png`: ladrilho de chuva sem emenda para rolar no lugar da camada `chuva`.
