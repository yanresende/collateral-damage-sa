# Collateral Damage S.A. - peças da tela principal

- `sprites/`: um PNG por peça, em tamanho nativo. Ampliar 3x com `image-rendering: pixelated`.
- `posicoes.json`: onde cada peça entra na tela de 1920x1080, a ordem (z) e se aparece no início.
- `textos.json`: textos da tela final, com posição, fonte, tamanho e cor. Fontes: Jersey 10 e VT323 (Google Fonts).

Desenhar pelo CSS, sem PNG:
- Balão de fala: 266,222, 208x150, fundo #e8dcb8, borda 4px #1c150c.
- Placa com nome: 36,397, 372x30, fundo #e8dcb8, borda 2px #1c150c.
- Alvo do carimbo: retângulo tracejado 5px #2f8a4c.

As peças da rua devem ser recortadas pela área de `rua_fundo` e ficam atrás de `janela_vidro_e_caixilho`.
