# Decisões técnicas

Registro em ordem cronológica. Acrescente novas entradas no fim; se uma decisão for revertida, marque a antiga como **Substituída por D-XXX** em vez de apagá-la.

## D-001 — Stack web (2026-12-16)

**Decisão:** Vite + React + TypeScript + Tailwind CSS + Framer Motion + Howler.js.

**Motivo:** o jogo é feito de documentos, texto e interface, terreno natural do DOM. Roda no navegador sem instalação. Framer Motion cobre arrastar e animar; Howler cobre o áudio.

**Consequência:** sem engine de jogo (Phaser, Godot). Efeitos pesados de canvas ficam fora do escopo.

## D-002 — Zustand para o estado global (2026-12-16)

**Decisão:** o estado do jogo fica em stores Zustand em `src/store/`; a lógica fica em funções puras em `src/engine/`.

**Motivo:** API pequena, sem providers, e a engine pode ser testada sem React.

## D-003 — Conteúdo em JSON (2026-12-16)

**Decisão:** casos, supers e regras ficam em `src/data/*.json`, com tipos em `src/types/game.ts` e acesso por `src/data/index.ts`.

**Motivo:** duas IAs podem editar conteúdo e código sem conflito, e balancear o jogo não exige mexer em componentes.

**Consequência:** o TypeScript lê literais de JSON como `string`, por isso `index.ts` usa `as`. O build pega campos faltando, mas **não** um valor inválido em campo de união (ex.: `"verdict": "aprovado"`). Confira esses valores ao editar.

## D-004 — Tailwind v4 configurado em CSS (2026-12-16)

**Decisão:** Tailwind v4 com o plugin `@tailwindcss/vite`. O tema fica no bloco `@theme` de `src/index.css`.

**Consequência:** não existem `tailwind.config.js` nem `postcss.config.js`. Não os crie.

## D-005 — Regras como condições legíveis pela engine (2026-12-16)

**Decisão:** cada regra em `rules.json` tem o texto do manual e uma `condition` tipada, além do veredito exigido quando é violada.

**Semântica:**
- As regras se acumulam: valem a partir de `activeFromDay`.
- Se mais de uma for violada, `fraud` prevalece sobre `denied`.
- Sem violação, o veredito correto é `approved`.
- `max_amount` é violada por valor **acima** do limite: $20.000 exatos são aceitos.
- `damage_exclusion` é violada por valor **abaixo** do piso: $15.000 exatos são cobertos.

## D-006 — GDD do autor é o oficial (2026-12-16)

**Decisão:** `docs/GDD.md` é o documento enviado pelo autor, sem alterações. Os dados do MVP seguem o elenco e os casos descritos nele.

**Consequência:** dúvidas sobre o GDD vão para "Pendências conhecidas" em `PROGRESS.md`, não para dentro dele. `heroes.json` guarda heróis e vilões, diferenciados por `alignment`.
