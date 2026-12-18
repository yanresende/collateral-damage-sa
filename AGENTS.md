# AGENTS.md — Collateral Damage S.A.

**Fonte única de verdade** para qualquer IA (Claude Code, Gemini/Antigravity) ou pessoa que trabalhe neste repositório. Se outro arquivo contradisser este, vale este.

Jogo web 2D de simulação burocrática no estilo *Papers, Please*: o jogador é perito da *Metro Collateral Insurance* em uma cidade de super-heróis.

## Antes de codar

Leia, nesta ordem:

1. `AGENTS.md` (este arquivo): regras.
2. `docs/PROGRESS.md`: o que está pronto e qual é o próximo item.
3. `docs/DECISIONS.md`: decisões técnicas já tomadas. Não as reabra sem motivo novo.
4. `docs/GDD.md`: GDD oficial, escrito pelo autor do projeto. É a referência de escopo, elenco, economia e narrativa. Não o altere sem pedido.

## Stack

Vite + React + TypeScript + Tailwind CSS + Framer Motion + Zustand + Howler.js.

Não adicione outra dependência de runtime sem registrar o motivo em `docs/DECISIONS.md`.

## Regras de código

- **Dados separados de código.** Textos de casos, heróis e regras ficam 100% em `src/data/*.json`, nunca hardcoded em componentes.
- **Valores de regra também são dados.** Limites como $20.000 e $15.000 vêm de `rules.json`; a engine lê a condição, não repete o número.
- **Idioma.** Arquivos, variáveis e funções em inglês. Todo texto visível ao jogador em português (PT-BR).
- **Tipos.** Os formatos de dados são definidos em `src/types/game.ts`. Ao mudar um JSON de formato, mude o tipo junto.
- **Acesso aos dados.** Importe de `src/data/index.ts`, que entrega os JSONs já tipados.

## Estrutura

| Pasta | Conteúdo |
| --- | --- |
| `src/data/` | JSONs de conteúdo e o ponto de acesso tipado |
| `src/types/` | Tipos de domínio |
| `src/engine/` | Lógica pura do jogo, sem React |
| `src/store/` | Estado global (Zustand) |
| `src/audio/` | Sons e música (ver D-022) |
| `src/components/hud/` | Dia, dinheiro, relógio |
| `src/components/booth/` | Guichê e cliente |
| `src/components/desk/` | Mesa, documentos, carimbos |
| `src/components/tools/` | Manual, lupa, catálogo, mapa |
| `src/components/screens/` | Telas cheias (jornal, fechamento do dia) |

## Estética

- Pixel art retrô anos 90, com `image-rendering: pixelated`.
- Layout 16:9, **sem scroll** na tela principal.
- Fontes: `Press Start 2P` (classe `font-pixel`) para títulos e carimbos; `VT323` (classe `font-terminal`) para texto corrido. Na tela principal, os títulos usam `Jersey 10` (classe `font-display`).
- A tela principal segue o pacote de arte do autor (ver D-023): posições em `src/data/officeLayout.json`, sprites em `src/assets/office/`.

## Protocolo obrigatório ao fim de toda tarefa

1. Rodar `npm run build` e garantir **0 erros**.
2. Atualizar `docs/PROGRESS.md`.
3. Se houve decisão técnica, registrá-la em `docs/DECISIONS.md`.
4. Se mudou, entrou ou saiu uma **mecânica**, atualizar `docs/MECANICAS.md`.
5. Se mudou a **história** (personagem, decisão, consequência ou final), atualizar `docs/HISTORIA.md`, inclusive o mapa, e rodar `python scripts/update_story_doc.py`.

Os itens 4 e 5 são pedido do autor, que usa os dois documentos para acompanhar o jogo e pedir mudanças. `src/data/docs.test.ts` cobra parte disso.

Só marque um item como concluído depois do build passar.
