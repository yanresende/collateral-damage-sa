# Progresso — MVP (3 dias)

**Próximo item:** 3. Engine e Store

- [x] **1. Setup Vite/deps**
- [x] **2. Schemas e JSONs em `src/data/`**
- [ ] **3. Engine e Store**: avaliação de regras, gerador de casos procedurais, economia, store Zustand
- [ ] **4. Layout 16:9**
- [ ] **5. Drag-and-drop + Carimbos**
- [ ] **6. Lupa e Mapa**
- [ ] **7. Telas de Jornal e Fechamento do Dia**
- [ ] **8. Teste E2E dos 3 dias**

## Pendências conhecidas

- O MVP tem 14 clientes e 3 são casos fixos. Os outros **11** (3 no Dia 1, 4 no Dia 2, 4 no Dia 3) virão do gerador procedural do item 3.
- Os campos `portraitId` e `imageId` dos JSONs são identificadores: a arte ainda não existe.
- A confirmar com o autor antes da economia (item 3): a cota diária que libera o bônus de $25 no MVP e se o transporte ($10/dia) já entra no MVP. A seção 5 do GDD o lista, a seção 7 não.
- A confirmar com o autor antes do mapa (item 6): qual veredito vale quando local ou horário não bate com o mapa. Nenhuma regra do MVP cobre isso.

## Histórico

- **2026-12-16 (Claude Code):** documentação multi-IA criada, GDD do autor adotado em `docs/GDD.md`, itens 1 e 2 concluídos. `npm run build` sem erros.
