# Prompt para o Claude Code – Tela inicial (Collateral Damage S.A.)

Cole isto no Claude Code, na raiz do projeto. Antes: extraia `collateral-damage-titulo.zip` em `tela-inicial/` e coloque as imagens de referência (prints dos boards TituloA, TituloFoco, TituloClique, TituloSemSave, TituloMudo) em `tela-inicial/referencia/`.

---

Quero reconstruir a tela inicial do jogo seguindo a arte pronta em `tela-inicial/`. Trabalhe em etapas e pare ao fim de cada uma para eu conferir no navegador.

Leia primeiro `tela-inicial/LEIA-ME.md`, `posicoes.json`, `textos.json` e abra `montagem.html` para ver como as camadas empilham. As imagens de `referencia/` são a verdade visual. Tela 1920x1080 (arte 640x360 ampliada 3x, `image-rendering: pixelated`). Fontes: Jersey 10 e VT323 (Google Fonts). Todo texto em PT-BR, escrito pelo jogo (nunca dentro da imagem).

## Etapa 1 – Tela estática
- Monte as camadas de `posicoes.json` na ordem do `z`, nas posições indicadas. As de `mistura: plus-lighter` usam `mix-blend-mode: plus-lighter`.
- Escale o conjunto para caber na janela mantendo 16:9.
- Escreva a placa do prédio, título, slogan e rodapé conforme `textos.json`, sobre a arte.
- Confira comparando com `referencia/fundo_completo.png` e o print do TituloA.

## Etapa 2 – Menu
- Painel com CONTINUAR (DIA 1), NOVO JOGO e CALENDÁRIO, com os estados: normal, foco (seta ▶), clique (desce 6px) e desabilitado.
- Teclado: ↑ ↓ para escolher, Enter confirma. Mouse: hover muda o foco, clique confirma.
- Sem save: CONTINUAR fica desabilitado com a etiqueta "sem save" e o foco começa em NOVO JOGO (veja TituloSemSave).

## Etapa 3 – Som
- Barras de volume de 12 segmentos para Música e Efeitos (setas ← → ajustam; clique nos segmentos também).
- Tecla M liga/desliga o som; no mudo, mostre o estado do TituloMudo ("SOM DESLIGADO", volumes cinza, "[M] ligar o som").
- Guarde volumes e mudo em localStorage.

## Etapa 4 – Animações
- Use as dicas do campo `animacao` em `posicoes.json`: chuva rolando (`chuva_loop.png` no lugar da camada `chuva`), fumaça subindo, fogo tremulando, farol e lua pulsando, poste falhando, herói cruzando a tela de vez em quando.
- Respeite `prefers-reduced-motion`: sem animação nesse caso.
- Não mude posições nem cores; se algo da arte não encaixar, me avise em vez de improvisar.
