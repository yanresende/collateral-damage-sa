# Tela inicial – Collateral Damage S.A.

Reconstrua a tela inicial do jogo (em `src/`) seguindo a arte pronta em `tela/tela-inicial/`. Trabalhe em etapas e pare ao fim de cada uma para eu conferir no navegador.

Antes de começar, leia `tela/tela-inicial/LEIA-ME.md`, `posicoes.json` e `textos.json`, e abra `tela/tela-inicial/montagem.html` para ver as camadas empilhadas. A imagem `tela/tela-inicial/referencia/fundo_completo.png` é a verdade visual do fundo. As peças da tela principal (já atualizadas com os ícones novos) estão em `tela/collateral-damage-pecas/`. Copie as imagens que usar para `src/assets/` ou `public/`, seguindo o padrão do projeto.

Tela 1920x1080 (arte 640x360 ampliada 3x, `image-rendering: pixelated`). Fontes: Jersey 10 e VT323 (Google Fonts). Todo texto em PT-BR, escrito pelo jogo, nunca dentro da imagem. Siga as convenções do CLAUDE.md.

## Etapa 1 – Tela estática
- Monte as camadas de `posicoes.json` na ordem do `z`, nas posições indicadas. As de `mistura: plus-lighter` usam `mix-blend-mode: plus-lighter`.
- Escale o conjunto para caber na janela mantendo 16:9.
- Escreva placa do prédio, título, slogan e rodapé conforme `textos.json`.

## Etapa 2 – Menu
- Painel com CONTINUAR (DIA 1), NOVO JOGO e CALENDÁRIO. Estados: normal, foco (seta ▶ à esquerda), clique (desce 6px) e desabilitado.
- Teclado: ↑ ↓ escolhem, Enter confirma. Mouse: hover muda o foco, clique confirma.
- Sem save: CONTINUAR fica desabilitado com a etiqueta "sem save" e o foco começa em NOVO JOGO.

## Etapa 3 – Som
- Barras de volume de 12 segmentos para Música e Efeitos (← → ajustam; clique nos segmentos também).
- Tecla M liga/desliga o som. No mudo: tag "SOM DESLIGADO", volumes cinza e "[M] ligar o som".
- Guarde volumes e mudo em localStorage (ou no store que o projeto já usa).

## Etapa 4 – Animações
- Siga o campo `animacao` de `posicoes.json`: chuva rolando (`chuva_loop.png` no lugar da camada `chuva`), fumaça subindo, fogo tremulando, farol e lua pulsando, poste falhando, herói cruzando a tela de vez em quando.
- Respeite `prefers-reduced-motion`.
- Não mude posições nem cores; se algo não encaixar, avise em vez de improvisar.
