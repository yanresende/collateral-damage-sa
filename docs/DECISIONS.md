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

## D-007 — Economia do MVP (2026-12-16)

> Cota e pagamento por caso: **mudados por D-039**.

**Aprovado pelo autor:**
- A cota do bônus de $25 é de 3 acertos no Dia 1 e 4 nos Dias 2 e 3 (`days.json`).
- O transporte ($10/dia) fica fora do MVP.

**Escolhas de implementação, ajustáveis em `economy.json`:**
- Saldo inicial de $40: dois erros no Dia 1 zeram o saldo sem encerrar o jogo.
- O "1º erro é aviso" do GDD reinicia a cada dia.
- Só o seguro residencial pode ser recusado. Pular comida fica para quando a penalidade for definida. (Feito em D-092.)
- Saldo abaixo de zero após as contas encerra o jogo; zero exato não.

## D-008 — Negar exige citar a cláusula (2026-12-16)

**Decisão:** a decisão `denied` leva `citedRuleId`. Citar uma cláusula que o caso não viola conta como erro técnico, mesmo que negar fosse correto.

**Motivo:** é o que pede a seção 2 do GDD.

**Consequência:** a interface do carimbo NEGADO (item 5) precisa deixar o jogador escolher a cláusula.

## D-009 — Geração procedural com semente (2026-12-16)

> Fila do dia: **mudada por D-039**.

**Decisão:** `generateDayCases(day, seed)` é determinística. `days.json` define os tipos de caso de cada dia e `caseTemplates.json` fornece os textos.

**Consequência:**
- Todo caso procedural tem um único veredito possível, calculado pela própria engine de regras. Só fraudes do Dia 3 podem violar duas regras (2-A e 3-A).
- Mudar a ordem dos itens nos JSONs ou das chamadas ao RNG muda os casos gerados por uma mesma semente.

## D-010 — Vitest para testes (2026-12-16)

**Decisão:** `npm test` roda o Vitest (dependência só de desenvolvimento). Os testes ficam ao lado do código, em `*.test.ts`.

**Motivo:** a engine é pura e o `npm run build` não detecta erro de lógica nem de conteúdo nos JSONs.

## D-011 — Palco 16:9 escalado por `rem` (2026-12-16)

**Decisão:** `1rem` vale 1/80 da largura do palco (`html` em `src/index.css`). O palco mede sempre 80×45rem e cabe em qualquer janela, com faixas pretas quando a proporção é outra.

**Motivo:** escalar com `transform: scale()` distorce as coordenadas de arraste do Framer Motion, necessárias no item 5.

**Consequência:** use medidas em `rem` (as classes do Tailwind já são). Não use `px`, `vw` nem breakpoints dentro do palco. A 1280×720, `1rem` = 16px.

## D-012 — Pixel art em código até existir arte (2026-12-16)

**Decisão:** `PixelSprite` desenha sprites a partir de linhas de texto. Os retratos são provisórios, montados a partir do `portraitId`, e não correspondem à descrição do personagem.

## D-013 — HUD do MVP (2026-12-16)

> Relógio: **substituído por D-039**.

- **Eficiência:** porcentagem de decisões corretas no dia.
- **Relógio:** decorativo, das 09:00 às 17:00 conforme os clientes são atendidos. Não há limite de tempo.

## D-014 — Como carimbar (2026-12-16)

**Decisão:** há dois caminhos: arrastar o carimbo até o formulário, ou clicar no carimbo e depois no formulário (funciona também pelo teclado). NEGADO só vale depois de escolher a cláusula, e dá para cancelar antes disso. Carimbo aplicado é definitivo.

**Consequência:** o cliente reage e só sai quando o jogador aciona o interfone.

## D-015 — Aviso de erro imediato (2026-12-16)

> **Substituída por D-067.**

**Decisão:** ao errar, o jogador recebe na hora um bilhete do Sr. Vance com o veredito correto e a multa, se houver.

**Motivo:** a cota e a eficiência do HUD já revelam o erro; o bilhete explica o porquê.

## D-016 — Documentos arrastáveis (2026-12-16)

**Decisão:** todo papel da mesa usa `DraggableDocument`. `Desk` guarda a pilha (`z-index`), e cada papel novo entra por cima. Arrastáveis com botões dentro usam `useDragClickGuard`, para soltar não contar como clique.

## D-017 — O mapa tem regra própria, a 3-A (2026-12-16)

**Aprovado pelo autor:** a partir do Dia 3, super, bairro, data e horário declarados devem constar juntos no Mapa de Incidentes. Se não constarem, o veredito é FRAUDE.

**Motivo:** em *Papers, Please*, ferramenta nova chega com uma regra que obriga a usá-la. Sem isso, o mapa só repetiria o que a foto já mostra.

**Consequência:**
- Todo Dia 3 tem um caso `map_mismatch`: a foto é verdadeira e só o mapa revela a fraude.
- `mapRecord` nulo significa "nada registrado". O mapa mostra os registros de todos os clientes do dia, e o jogador precisa procurar o certo.
- Apontar dois dados conflitantes (Modo Contradição) continua fora do MVP.

## D-018 — Lupa e fotos provisórias (2026-12-16)

**Decisão:** a lupa é ligada na prateleira e segue o ponteiro sobre a Polaroid. O detalhe aparece na legenda. Pelo teclado, Tab percorre os detalhes.

**Consequência:**
- `PhotoScene` desenha a foto a partir de `subjectId` e das marcas de `damageMarks.ts`. Cada novo `ClaimSubject` precisa de uma cena lá.
- As marcas forjadas imitam as verdadeiras de propósito: só a lupa as distingue.

## D-019 — Jornal, memorando e fechamento (2026-12-16)

**Decisão:**
- Notícias fixas e memorandos ficam em `briefings.json`. As consequências das decisões vêm de `outcomes` nos casos fixos e abrem a edição do dia seguinte.
- O memorando lista sozinho as cláusulas novas e a cota, a partir de `rules.json` e `days.json`.
- O fechamento mostra a prévia de `buildDayReport`; nada é cobrado até o jogador fechar o dia.
- Recusar o seguro residencial muda só a notícia final. Uma penalidade em dinheiro fica para quando o GDD a definir.
- A Origem de Vilão não é anunciada ao jogador: só o jornal dá a pista.

## D-020 — Teste E2E com Playwright (2026-12-16)

**Decisão:** `npm run test:e2e` joga o MVP pela interface, sobre o build de produção. Usa o Edge instalado no Windows; em outro sistema, troque `channel` em `playwright.config.ts`.

- O robô (`e2e/inspector.ts`) decide cada caso só com o que está na mesa: formulário, lupa e mapa. Ele não lê a store nem o veredito esperado. Se um caso ficar impossível de resolver pela tela, o teste falha.
- A semente da partida é fixada substituindo `Math.random` no navegador.
- Os limites de $20.000 e $15.000 estão escritos no robô de propósito, como um jogador os leria no manual. Ao mudar uma regra, atualize-o.

## D-021 — `overflow-clip` no palco e na mesa (2026-12-16)

**Decisão:** use `overflow-clip`, não `overflow-hidden`, em áreas com elementos parcialmente fora da tela.

**Motivo:** o navegador ainda rola áreas `hidden` ao focar um elemento, o que deslocava a mesa em 12 px.

## D-022 — Sons gerados por código (2026-12-16)

**Decisão:** todos os sons saem de `scripts/generate_sounds.py` (Python com numpy) e ficam em `src/assets/sounds/`. O jogo não depende do script para rodar.

**Motivo:** sem licença de terceiros, e qualquer som pode ser ajustado mudando números. Para usar uma gravação, basta trocar o `.wav` mantendo o nome.

**Como ligar um som:**
- Efeito de uma mudança no jogo (carimbo, erro, troca de tela): `src/audio/cues.ts`, função pura e testada.
- Botão: clica sozinho. `data-sound="page"` troca o som e `data-sound="none"` silencia.
- Papel e arraste: `playSound` no componente.

**Consequência:**
- O tema toca no título, jornal, fechamento e final; no turno fica só o ambiente do escritório. O despejo toca sobre silêncio.
- O navegador só libera áudio depois do primeiro clique do jogador.
- Volumes e mudo ficam em `settingsStore`, salvos no `localStorage`. A tecla M silencia em qualquer tela.

## D-023 — Arte definitiva da tela principal (2026-12-16)

**Decisão:** a tela principal usa o pacote do autor em `tela/collateral-damage-pecas/`. Os sprites ficam em `src/assets/office/` e as posições em `src/data/officeLayout.json`, gerado por `scripts/prepare_office_sprites.py`.

- As medidas do layout são pixels da tela de 1920x1080. `px()` e `box()`, de `src/components/office.ts`, convertem para `rem` (D-011 continua valendo).
- Os papéis ficam numa camada própria (z 40), abaixo dos carimbos. Dentro dela, a ordem é a da pilha de D-016.
- O script também gera `manual_vazio.png`, sem as abas e sem o desenho da assinatura, para o jogo mostrar só as cláusulas do dia.
- A foto da Polaroid continua sendo desenhada por `PhotoScene`. A van com teia do pacote é fixa e daria pista falsa nos outros casos.
- O lado direito do manual vem de `howToCheck`, em `rules.json`.

## D-024 — Foto no balcão e limites dos papéis (2026-12-16)

**Decisão:** a Polaroid chega como miniatura no balcão. Puxar com o mouse ou clicar a leva para a mesa; soltá-la sobre a coluna da esquerda, ou clicar no lugar vazio dela, a devolve.

- Os outros papéis não passam para a coluna da esquerda, para nunca cobrir as ferramentas. A foto, se solta na beirada, desliza de volta para a mesa.
- O gesto de puxar é um só: a miniatura captura o ponteiro e o entrega ao `DraggableDocument` por `grabbedBy`.

## D-025 — Gaveta de carimbos (2026-12-16)

**Decisão:** os carimbos ficam numa gaveta que abre pela aba CARIMBOS. Ela fecha pela própria moldura e sozinha depois de carimbar; cancelar a negativa a reabre. As duas formas de carimbar de D-014 continuam.

- O bilhete de escolha da cláusula deixa à vista o valor e a assinatura do formulário.
- A cor da tinta de cada veredito fica em `src/components/verdicts.ts`.

## D-026 — Catálogo e mapa (2026-12-16)

**Decisão:** os dois usam versões limpas da arte (`catalogo_vazio.png`, `mapa_vazio.png`, `mapa_alfinete.png`), geradas por `scripts/prepare_office_sprites.py`.

- O catálogo mostra dois supers por página, com a marca de dano no lugar do retrato: os três retratos do pacote são fixos e não batem com o elenco.
- O mapa tem um alfinete por ocorrência registrada, e clicar num bairro lista as dele. Em `districts.json`, `area`, `label` e `pins` são posições em pixels da arte; um bairro comporta até 5 alfinetes, o máximo de clientes do dia.

## D-027 — Lupa e avisos luminosos (2026-12-16)

**Decisão:** a lente aparece só enquanto o ponteiro está sobre a foto, para não atrapalhar o resto da mesa. Ela é desenhada numa camada acima de tudo (`LENS_LAYER_ID`, em `ShiftScreen`), porque na borda da foto passa por cima da parede.

- Quando a lente cobre a legenda, o texto do detalhe é repetido acima dela.
- O interfone pisca a cada 500 ms (classe `office-blink`) e fica aceso sem piscar para quem pede menos animação no sistema.

## D-028 — Eventos na janela (2026-12-16)

**Decisão:** tudo o que acontece na rua é cenário e não muda o jogo. As regras de quando acontece ficam em `src/engine/street.ts`.

- **Fila:** uma pessoa por cliente que ainda não foi chamado. Quem é chamado entra pela porta e os outros andam.
- **Polícia:** só vem quando FRAUDE era o veredito certo. Desde D-067, chega com o próximo cliente.
- **Herói:** passa uma vez por dia, durante o segundo cliente, e derruba a placa, que fica no chão até o fim do dia. Por isso a placa aparece em pé desde o começo, embora o pacote a marque como invisível no início.

## D-029 — Entrega e devolução dos documentos (2026-12-16)

**Decisão:** pedido do autor. Todos os papéis do cliente chegam em miniatura na bandeja, o jogador os leva para a mesa e, depois de carimbar, os devolve. Estende D-024, que só tratava da foto.

- Arrastar e clicar funcionam nos dois sentidos, para o formulário e para a foto.
- Com o formulário carimbado e nada do cliente na mesa, ele recolhe os papéis e só então o interfone libera o próximo. Enquanto falta algo, a bandeja pisca e mostra DEVOLVA.
- Devolver sem carimbar não dispensa o cliente. Os carimbos só funcionam com o formulário na mesa.
- A miniatura do formulário nunca mostra assinatura, para não dar pista falsa.

## D-030 — Danos nas Polaroids (2026-12-16)

**Decisão:** cada pista da foto tem desenho próprio (`mark`) e um lugar que faz sentido para o objeto e o tipo de dano. Antes, os mesmos três pontos serviam para tudo, com o mesmo desenho.

- Em `caseTemplates.json`, `damageSpots` diz onde fica cada parte do dano em cada objeto: `main` (a marca grande), `side` (algo junto dela) e `below` (no chão ou pendurado). Cada pista declara a sua parte.
- A foto forjada tem sempre a marca grande falsa e mais um deslize. De longe ela lembra o dano verdadeiro; o texto da lupa continua sendo a prova.
- Os desenhos ficam em `src/components/tools/damageMarks.ts`, e o catálogo usa os mesmos das marcas verdadeiras.
- Quando dois detalhes se encostam, a lupa descreve o mais próximo do centro.
- A van passou de branca para laranja: teia e gelo sumiam nela.

## D-031 — Retratos dos supers (2026-12-16)

**Decisão:** cada super lembra um arquétipo conhecido dos quadrinhos, por paródia: nome, traje, cores e símbolo são próprios. Nada de copiar traje ou logotipo de personagem existente.

- `scripts/draw_super_portraits.py` desenha Capitão Cometa, Zero Absoluto e Mecha-Doom e recorta o Aracno-Vigia da arte do pacote. O formato é o do pacote: 36x38, mostrado a 3x.
- O arquivo é `src/assets/office/supers/<portraitId>.png`. Super novo precisa do seu.
- No catálogo, o retrato fica em cima e a marca de dano embaixo. Substitui a parte de D-026 que deixava o retrato de fora.

## D-032 — Retratos dos clientes (2026-12-16)

**Decisão:** cada cliente tem arte própria, com traços da idade e da profissão. O montador de rostos a partir do `portraitId` (D-012) foi removido.

- `scripts/draw_claimant_portraits.py` desenha todos no formato da Dona Marlene: 104x118, mostrado a 3x, com luz da esquerda e trama de pontos. Tamanho e posição iguais permitem usar um só lugar no guichê e no jornal.
- O arquivo é `src/assets/office/cliente/<portraitId>.png`. Cliente novo precisa do seu; `office.test.ts` cobra.

## D-033 — Salvamento da partida (2026-12-16)

**Decisão:** há uma partida salva por navegador, gravada sozinha em `localStorage` a cada mudança da store (`src/store/savedGame.ts`). Despejo e fim da campanha apagam o registro.

- A partida volta no mesmo cliente, com as decisões já carimbadas: recarregar a página não desfaz um erro. A posição dos papéis na mesa não é salva; os do cliente voltam para a bandeja.
- A fila do dia é salva inteira, e não refeita pela semente, para que mudar o conteúdo do jogo não troque os clientes de quem está no meio do dia.
- Quem mudar o formato de `GameState` ou dos casos deve aumentar `SAVE_VERSION`. Partida de outra versão é ignorada.
- O menu oferece CONTINUAR e NOVO JOGO, que pede confirmação. A pausa ganhou SAIR PARA O MENU.

## D-034 — Moral Pública (2026-12-17)

**Decisão:** a cidade julga a justiça da decisão, não o manual. A moral muda manchetes, falas dos clientes e o final, mas nunca o dinheiro: ser bom continua custando caro. Regras em `src/engine/morale.ts`, textos e números em `src/data/morale.json`.

- Vai de 0 a 100 e começa em 50. Cliente honesto aprovado: +3; aprovado contra o manual: +10; negado: -5; acusado de fraude: -12. Golpista não altera nada, seja qual for o carimbo.
- A partir de 65 a cidade está a favor; até 30, contra. Em 300 partidas simuladas, seguir o manual à risca terminou sempre no meio; poupar um cliente honesto por dia já conquista a cidade.
- O jogador nunca vê o número. Ele percebe pelo jornal (dias 2 e 3), pela saudação dos clientes sorteados e pela linha "Opinião pública" na avaliação final.
- Honestos e golpistas usam as mesmas falas de humor, para não darem pista. Clientes de história mantêm o próprio roteiro.
- `SAVE_VERSION` passou a 2: partidas salvas antes disso são descartadas.

## D-035 — Dias 4 e 5 e a Origem de Vilão (2026-12-17)

**Decisão:** o carimbo dado nos casos fixos decide o que existe nos dias seguintes. A store guarda esses carimbos em `storyVerdicts`, e qualquer conteúdo de `src/data` pode exigir um deles com `requires: { caseId, verdicts }`: caso fixo, super, manchete ou conta. A checagem é `isMet`, em `src/engine/story.ts`.

- **Frankie negado ou acusado:** vira O Cobrador. Dia 4: ataque no jornal e visita da irmã, Norma. Dia 5: o vilão entra no catálogo, ataca clientes e o carro do Sr. Vance, e custa $30 ao perito.
- **Frankie aprovado:** volta no dia 4 e entrega um golpista que está na fila (`{swindler}` na fala vira o nome dele). No dia 5 quem ataca o Sr. Vance é o Piro-Maníaco.
- Seu Zé volta no dia 4 com a banca ou com um carrinho, conforme o dia 1. No dia 5 volta o Valdir, ou o primo Valter se o Valdir foi preso. Variantes da mesma visita excluem uma à outra.
- **Seção 5-A (terrorismo), a partir do dia 4:** dano do Sindicato da Fissura é negado, seja qual for o valor. O Mecha-Doom, único membro, só é declarado em casos `terrorism` a partir daí.
- O Sr. Vance pede $38.000, acima do limite da 1-B. O manual manda negar. `publicOpinion` no caso troca o efeito comum na moral: pagar o chefe custa 10 pontos, barrá-lo rende 6.
- Moral (muda D-034): negar o que o manual manda pagar tira 8; negar pelo manual passou de 5 para 4. Assim, seguir o manual à risca continua terminando no meio em 300 partidas simuladas.
- Dinheiro: transporte de $20 por dia desde o dia 4. Conta causada pela história não é avisada na véspera. Na simulação, o manual à risca termina com cerca de $269, e aprovar todo honesto leva ao despejo em cerca de 3 de cada 4 partidas.
- O jornal comporta 3 notícias. A da moral só entra se sobrar lugar.
- `SAVE_VERSION` passou a 3: partidas salvas antes disso são descartadas.

## D-036 — Loja do escritório (2026-12-17)

> Café: **substituído por D-039**.

**Decisão:** depois das contas, e antes do jornal seguinte, o jogador pode gastar o que sobrou em quatro itens. Valem desde o dia seguinte até o fim da partida. Itens e preços em `src/data/shop.json`; a tela é a fase `shop` da store.

- **Quadro organizado ($60):** um lembrete por cláusula no mural, com o `summary` de `rules.json` e as cores das abas do manual.
- **Café da firma ($75):** uma vez por dia, diz qual papel merece atenção (formulário, foto ou mapa) ou que está tudo certo. Nunca diz a cláusula nem o carimbo. Difere do GDD, em que o café desacelera o relógio: o relógio do jogo é decorativo e não há limite de tempo.
- **Vidro blindado ($110):** conta com `preventedBy` não é cobrada de quem tem o item. Hoje só a do Cobrador, que passou da porta de casa para o guichê; ele rende mais quando houver mais dias. No GDD custa pelo menos $220.
- **Terminal de busca ($150):** procura uma palavra no manual e no catálogo do dia. O super traz junto a cláusula que o exclui. As notas do catálogo ficam fora da busca, porque costumam citar o que o super não faz.
- A loja avisa quando o saldo não cobre as contas já conhecidas do dia seguinte, mas não impede a compra nem revela contas que a história vai criar.
- Em 400 partidas simuladas por estilo, quem acerta tudo compra 2 itens e termina com cerca de $134. Com 80% de acerto, gastar tudo leva ao despejo em metade das partidas, e guardar $30 de reserva, em uma de cada cinco.
- `SAVE_VERSION` continua 3: partida salva antes da loja abre sem itens.
- Desenhos em `scripts/draw_shop_items.py`.

## D-037 — Sons gravados (2026-12-17)

**Decisão:** os áudios que o autor gerou no ElevenLabs ficam em `sons/`, como vieram, e `scripts/import_sounds.py` os corta, nivela e grava em `src/assets/sounds/`. Muda D-022, em que todos os sons saíam de código: `generate_sounds.py` agora só faz a voz dos clientes e o deslizar do papel.

- O corte tira o silêncio do começo, que chegava a 0,8 s e atrasaria o som em relação ao clique. Do carimbo fica só a primeira batida.
- O volume é igualado pelo trecho mais alto, com a ponderação A, próxima da audição. Para deixar um som mais alto ou baixo, mude o último número dele em `CLIPS`.
- O ambiente emenda o fim no começo com uma fusão de 1,5 s.
- Papel agora tem dois sons: `paper-drag` ao deslizar e `paper` ao pousar.
- Gravação nova: ponha em `sons/`, acrescente a linha em `CLIPS` e tire o som de `generate_sounds.py`.

## D-038 — Músicas do autor (2026-12-17)

**Decisão:** `theme` (arquivo "Principal") toca no menu, no jornal e no final; `closing-theme` (arquivo "Second") toca no fechamento do dia e na loja. O turno continua só com o ambiente, e o despejo, sobre silêncio. A escolha por tela fica em `getLoop`, em `src/audio/cues.ts`.

- A Principal veio cortada no final. Ela volta ao início depois de 16 compassos inteiros (42,2 s, a 91 batidas por minuto), no tempo da música. A Second tem final próprio e toca inteira.
- As músicas são MP3, porque em WAV somariam mais de 35 MB. Todo MP3 ganha um pouco de silêncio nas pontas, o que abriria um buraco na repetição. Por isso o arquivo tem uma sobra antes e depois, e o jogo repete só o miolo, medido em `songLoops.json`, que o script gera.

## D-039 — Turno por tempo (2026-12-17)

**Decisão:** o dia dura 8 minutos reais, das 09:00 às 17:00, e o jogador atende quantos conseguir. Substitui o relógio decorativo (D-013), a fila fixa (D-009) e o café que dava dica (D-036). Duração e café ficam em `src/data/shift.json`; as regras do relógio, em `src/engine/shift.ts`.

- **Relógio:** só anda depois do primeiro cliente chamado. Para na pausa, que agora cobre a mesa, e quando o jogador troca de aba, o que pausa sozinho. Fica vermelho a partir de 16:30. Quem está no guichê às 17:00 é atendido até o fim.
- **Fila sem fim:** há sempre 4 pessoas na rua, já sorteadas, e cada chamada sorteia mais uma. Elas precisam existir antes para o mapa ter os registros delas. Ele mostra o cliente atual, a fila e a próxima visita da história, no máximo 6, que é o que cabe em um bairro.
- **Tipos de caso:** `proceduralSlots` é um baralho. Todos os tipos do dia saem antes de algum se repetir.
- **História:** cada caso fixo tem hora em `visitTimes`. Passada a hora, é o próximo a ser chamado; se o turno acabar antes, vem depois das 17:00. Nunca se perde.
- **Clientes que voltam:** quem ainda não veio tem prioridade. Depois que os 19 retratos passam, os clientes voltam, alguns com uma piada sobre isso, e quem foi preso volta falando da prisão. As falas valem para honestos e golpistas, para não serem pista.
- **Café:** uma vez por dia, o relógio anda na metade da velocidade por 2 minutos reais. O relógio fica azul, e a fila anda mais devagar.
- **Dinheiro:** o pagamento por caso caiu de $15 (valor do GDD) para $10, e a cota passou a 5, 5, 5, 6 e 6. Com $15, quem joga em ritmo médio terminava com mais de $490 sem esforço. Em 200 partidas simuladas por estilo, supondo cerca de 1 minuto por cliente, 90% de acerto termina com cerca de $290 sem compras, ou $110 com 3 itens. Quem é lento e erra 15% é despejado em cerca de 1 a cada 6 partidas. O ritmo é suposição: rever quando pessoas jogarem.
- `SAVE_VERSION` passou a 4: partidas salvas antes disso são descartadas.
- **Testes E2E:** o robô segura o relógio e o adianta com `passSeconds`. Só `e2e/shift.e2e.ts` usa o tempo real. São 4 navegadores por vez: com 8, todos às vezes congelavam juntos por mais de 30 segundos.

## D-040 — Calendário (2026-12-17)

**Decisão:** o jogo guarda a manhã de cada dia alcançado, e o jogador pode recomeçar de qualquer uma delas pelo calendário, que abre no menu, no despejo e no final. Fica em `localStorage`, separado da partida salva, para sobreviver ao despejo e ao fim. Gravação em `src/store/calendar.ts`; etiquetas dos ramos em `src/engine/calendar.ts`; textos em `src/data/calendar.json`.

- **Manhã:** a partida no começo do dia, antes do jornal, sem a fila. Ao recomeçar, a semente é sorteada de novo e a fila é refeita: os personagens da história são os mesmos, os clientes sorteados não.
- **Ramos:** recomeçar de um dia que o ramo já passou cria um ramo novo, que divide com o antigo as manhãs até ali. Recomeçar do último dia do ramo, como depois de um despejo, continua o mesmo ramo. NOVO JOGO abre um ramo próprio.
- **Etiqueta:** o carimbo no primeiro caso da história em que o ramo difere dos outros ("Frankie negado", "Frankie aprovado"). Só contam os casos listados em `branchLabels`. Ramo que não difere em nada vira "Partida N".
- Cabem 6 ramos. Passando disso, sai o mais antigo, nunca o atual.
- **Finais vistos:** despejo e os três da opinião pública. Ficam marcados mesmo depois que o ramo some.
- O registro tem a versão de `SAVE_VERSION`. Ao mudar o formato da partida, o calendário antigo é descartado junto.

## D-041 — Plantão da TV (2026-12-17)

**Decisão:** a partir do dia 3, um plantão por dia interrompe a TV entre 11:00 e 14:00 e muda as regras até o fim do expediente. Textos e efeitos em `src/data/bulletins.json`, janela de horário em `src/data/shift.json`; sorteio e páginas do manual em `src/engine/bulletins.ts`.

- **Tipos:** cláusula nova (herói com licença suspensa vira a P-1, condição `super_exclusion`), cláusula suspensa (4-B), cláusula mudada (limite da 1-B cai para $12.000) e ataque novo, que entra no mapa com a hora do plantão.
- **Vale a regra da hora em que o cliente foi chamado.** Quem está no guichê quando o plantão começa segue o manual de antes. A store guarda a hora de cada chamada (`calledAt`) e julga o caso de novo com `reviewCase`.
- **Ninguém perde a notícia:** toca o alarme, a TV pisca PLANTÃO com a manchete, e um bilhete do Sr. Vance cai na mesa com o que muda. Guardado, ele volta com um clique na TV. Ele vale por turno: recomeçar o dia pelo calendário traz o bilhete de novo. O manual marca a cláusula nova ou mudada e carimba SUSPENSA HOJE na suspensa; o mural e o terminal de busca seguem o mesmo manual.
- Logo depois do plantão, a fila traz na frente um cliente afetado por ele.
- **A história nunca muda:** cada plantão lista os dias em que pode sair, escolhidos para não mudar o veredito de nenhum caso fixo. Um teste cobra isso.
- Ficaram para depois: super que muda de lado, alarme falso, dois plantões nos dias difíceis e o selo no catálogo.
- O robô dos testes E2E lê o bilhete, como um jogador, e aplica a mudança a partir do cliente seguinte.
- `SAVE_VERSION` passou a 5: partidas salvas e calendários anteriores são descartados.

## D-042 — Variedade de textos (2026-12-17)

**Decisão:** primeira parte da etapa 1 do plano, só com texto. Objetos novos e variações dos retratos vêm depois, por precisarem de desenho.

- **Quantidade:** 25 saudações, 30 falas durante a espera, 10 reações por carimbo para honestos e outras 10 para golpistas, 8 relatos por super e 20 endereços, 5 por bairro.
- **Falas da espera iguais para todos:** honestos e golpistas tiram da mesma lista (`dialogue.statements`). Antes, algumas falas de golpista denunciavam o golpe na hora. As reações ao carimbo continuam separadas, porque vêm depois da decisão.
- **Sem repetir:** cada lista é um baralho que atravessa a partida inteira. A store conta os clientes sorteados nos dias anteriores (`drawnBefore`), e a fala só volta quando as outras acabarem. Recomeçar pelo calendário sorteia outro baralho.
- **Piada não é pista:** os relatos não citam hora, lugar nem detalhe da foto, para não contradizer a prova.
- **TV:** o letreiro troca de manchete a cada cliente (30 em `bulletins.json`, `ticker`) e corre da direita para a esquerda. Fica parado para quem pede menos animação. No plantão, mostra o aviso para reler o bilhete.
- **Jornal:** uma nota e um classificado por dia, em `src/data/press.json`, sem repetir na partida. Só entram quando a página tem menos de 3 notícias, porque com 3 não cabem.
- Piadas que voltam, como pede o plano: o cunhado e o gato laranja, que se chama Imposto.
- `SAVE_VERSION` passou a 6.

## D-043 — Objetos novos nas fotos (2026-12-17)

**Decisão:** segunda parte da etapa 1 do plano. As fotos passam de 6 para 14 objetos: moto, ônibus escolar, piscina, caixa-d'água, estátua do avô, barco de pesca, carrocinha de sorvete e anões de jardim.

- Os desenhos seguem o estilo dos antigos, em blocos numa grade de 50x50, e saíram de `PhotoScene.tsx` para `src/components/tools/photoScenes.ts`. Objeto novo precisa de cena; `office.test.ts` cobra.
- Os danos usam as mesmas regras de D-030: cada objeto tem em `damageSpots` o lugar de cada parte de cada tipo de dano. Todos foram conferidos, verdadeiros e forjados, um ao lado do outro.
- Cada objeto tem sua faixa de valor. Os anões vão de $500 a $4.000, e o ônibus chega a $19.500.
- **Relatos próprios:** cada objeto novo tem 2 relatos em `accounts`, que entram no mesmo baralho dos relatos do super. Eles citam o super (`{super}`) mas nunca descrevem o dano, para não contradizer a foto.
- Relatos que ficariam errados com objeto no plural ("foi os anões") foram reescritos.

## D-044 — Rostos montados por partes (2026-12-17)

**Decisão:** última parte da etapa 1 do plano. Em vez de mudar o rosto de quem já existe, o jogo ganhou 20 clientes novos, montados por `scripts/draw_varied_claimants.py` a partir de peças: 9 cortes de cabelo, 6 cores de cabelo, 10 roupas, 3 idades e acessórios (óculos, bigode, barba, brinco, sardas, boné, chapéu de cozinheiro, capacete, lenço, fone).

- O desenho usa a mesma classe `Portrait` de `draw_claimant_portraits.py`: tamanho, luz e trama são os mesmos dos 19 rostos feitos à mão (D-032).
- Cada cliente é uma receita com nome e profissão que combinam com a roupa: o mágico de festa infantil de gravata-borboleta roxa, a atendente de telemarketing com fone, a bombeira de capacete.
- Com 39 clientes, os rostos só começam a se repetir depois de 39 atendimentos sorteados, mais de quatro dias de jogo no ritmo previsto. Antes eram 19.
- Cliente novo: acrescente a receita em `PEOPLE`, rode o script e ponha nome e profissão em `caseTemplates.json`. `office.test.ts` cobra o desenho.
- Substitui a parte de D-039 que falava em "19 retratos".

## D-045 — Família do perito (2026-12-17)

**Decisão:** a família entra nos dias 1 a 5 como pedidos de dinheiro opcionais, bilhetes de casa e desenhos da filha. Textos em `src/data/family.json`; regras em `src/engine/family.ts`; desenhos em `scripts/draw_family_drawings.py`.

- **Quem:** a filha Bia, de 8 anos; a mãe do perito, que assina os bilhetes; o irmão Marquinhos; a sogra, dona Lurdes. O perito continua sem nome nem rosto.
- **Pedidos:** um ou dois por dia, do dia 2 ao 5: fada do dente ($5), remédio da pressão ($25), passeio da escola ($15), empréstimo ao irmão ($30), boneco do Capitão Cometa ($20) e presente da sogra ($15). São contas opcionais do dia (`onDay` em `Expense`), marcadas para pagar. A caixa de cada uma fica no bilhete de casa, no fechamento; a folha de contas mostra só a soma, para caber na tela no dia 5.
- **Sem aviso na véspera:** como as contas da história, os pedidos não entram em "Vence amanhã" nem no aviso da loja.
- **Resposta:** na manhã seguinte, um bilhete de casa espera na mesa do escritório, por baixo dos papéis, até ser guardado. Ele não fica na tela do jornal, onde empurrava o botão ABRIR GUICHÊ para fora da tela no dia 1.
- **Clima de casa:** nenhuma recusa deixa a casa calorosa; mais recusas que pagamentos, fria; o resto, no meio. O clima escolhe o desenho da Bia no mural (de capa, atrás da mesa ou na chuva) e a última frase da avaliação final.
- No quadro organizado, o desenho cobre o bilhete da cota, que o HUD já mostra.
- Recusar não muda dinheiro nem história. O Marquinhos recusado arruma um emprego noturno de máscara, gancho para o capanga do plano.
- Pagar tudo custa $110 nos 5 dias. Não foi simulado; quem joga em ritmo médio e compra 3 itens fica perto de zero. Conferir com pessoas jogando.
- `SAVE_VERSION` passou a 7.

## D-046 — Vilões com seguro (2026-12-17)

**Decisão:** etapa 2 do plano. O jogo vai até o dia 7, e vilões viram clientes.

- **Dia 6:** o próprio Mecha-Doom pede $19.850 pelo robô gigante que o Capitão Cometa derreteu. Nenhuma cláusula o barra: a 5-A exclui o que o Sindicato causa, não o que ele sofre. O certo é aprovar. `publicOpinion` faz pagar custar 10 pontos e negar render 6, como o autor pediu.
- **Dia 7, conforme o dia 6:** pago, o robô volta às ruas e pisa na banca do Seu Zé, que vem pedir. Dano do Sindicato, então a 5-A manda negar. Negado ou acusado, vem um capanga pedir o furgão amassado num assalto, que a 6-A nega.
- **Seção 6-A (condição `villain_policy`):** vilão só recebe por bem declarado, e nunca por dano sofrido durante um crime. O vilão traz `villainPolicy` no formulário: a apólice grampeada lista os bens, o campo "Atividade na hora" diz o que ele fazia. O bem é a legenda da foto, para o jogador comparar dois papéis. Se a atividade é crime fica só no dado (`isCrime`); o jogador julga pelo texto.
- **Vilões sorteados, do dia 7 em diante:** três tipos de caso, `villain_covered`, `villain_undeclared` e `villain_crime`. O causador é sempre herói, para a 5-A não se misturar. Clientes, objetos, falas, atividades e bens falsos ficam em `caseTemplates.json`, em `villains`. Pagar um vilão sorteado custa 2 pontos na cidade; negar rende 2.
- **Arte:** Mecha-Doom, Piro-Maníaco e dois capangas em `scripts/draw_villain_claimants.py`; robô gigante, raio da morte e tanque de tubarões em `photoScenes.ts`. A aba 6-A usa a da 5-A em verde; a do plantão continua vermelha.
- **A cidade esquece (muda D-034):** a cada noite, a moral volta 30% do caminho até 50 (`forgetsOvernight`, em `morale.json`). Sem isso, as negativas do manual se acumulavam, e em 7 dias a cidade ficava contra o perito em metade das partidas. Em 200 partidas simuladas, seguir o manual termina no meio em 99%, e poupar um honesto por dia conquista a cidade em 87%.
- **Dinheiro:** dias 6 e 7 com cota 6, mesmas contas, e dois pedidos da família ligados ao aniversário da Bia no dia 8 (convites, $10; bolo, $25). No ritmo de 1 minuto por cliente, o manual à risca termina os 7 dias com cerca de $200.
- `SAVE_VERSION` passou a 8.

## D-047 — Herói corrupto (2026-12-17)

**Decisão:** etapa 3 do plano. O jogo vai até o dia 9. Textos e números do suborno em `src/data/bribe.json`; regras em `src/engine/bribe.ts`.

- **Dia 8, o envelope:** ao abrir o guichê, um envelope pardo com $120 espera na mesa, do empresário do Capitão Cometa, pedindo para negar a florista Celeste Amaral. O jogador escolhe GUARDAR NO BOLSO ou DEVOLVER; sem resposta, volta no fim do dia. O dinheiro entra no fechamento, na linha "Envelope pardo". A florista é honesta e o manual manda pagar: negar por ela custa um erro.
- **A escolha fica em `storyVerdicts`,** com a chave `day8-bribe`, para jornal, memorando, contas e calendário usarem o mesmo `requires`: `approved` é envelope guardado, `denied` devolvido e `fraud` guardado e descoberto.
- **Descoberta, só pelas escolhas (como o autor pediu):** guardar o envelope e pagar a florista mesmo assim (o empresário reclama com a empresa), ou gastar na loja, naquela noite, o que só o envelope pagaria. O memorando do dia 9 conta qual das duas foi. O memorando agora aceita várias condições juntas.
- **Punição (decidida pelo autor):** devolver o dobro em 4 parcelas de $60, dos dias 9 a 12, na linha "Devolução voluntária (obrigatória)" (`toDay` em `Expense`), e o dia 9 sob auditoria: todo erro é multado, e o topo da tela mostra AUDITORIA no lugar de EFICIÊNCIA.
- **Dia 9:** o Capitão Cometa em pessoa pede pelo conversível serrado pelo Mecha-Doom (a 5-A manda negar) e tenta jogar o ataque da véspera no Zero Absoluto. Depois, o taxista Osvaldo Brito pede pelo táxi que o Cometa derreteu.
- **O registro apagado:** novo efeito de plantão, `erase_record`. O registro do ataque ao táxi fica no mapa até as 12:00 (`at` no plantão), e o plantão o tira diante do jogador. O caso do Osvaldo não tem registro nos dados; pelo manual, é FRAUDE. Plantão sem cliente afetado passou a ser possível (`affected` opcional).
- **A Repórter** assina uma matéria séria no jornal do dia 9. O bilhete no formulário fica para o dia 14, como no quadro dos 30 dias.
- **Família:** no dia 8, aniversário da Bia, com bilhete dela e o pedido do boneco do Cometa ($30).
- **Simulação, 100 partidas de 9 dias a 1 minuto por cliente:** seguindo o manual, a cidade termina dividida em todas e o saldo fica perto de $240; quem poupa um cliente pobre por dia conquista a cidade em 82. A 1,5 minuto por cliente, 11 de 100 são despejados.
- Retratos de Celeste, Osvaldo e do Cometa em `scripts/draw_villain_claimants.py`.
- `SAVE_VERSION` passou a 9.

## D-048 — Dia 10: Acordo parcial e fim do Ato 1 (2026-12-17)

**Decisão:** fecha o Ato 1 (dias 1 a 10) introduzindo o 4º carimbo (`ACORDO`, veredito `settlement`) e a **Seção 7-A** (`partial-settlement`).

- **Regra (condição `settlement_band`):** pedidos cobertos com valor estritamente acima de `$12.000` até `$20.000` devem receber `ACORDO` (30%, 40% ou 50%). `$12.000` exatos ainda recebem inteiro. Precedência: `fraud` > `denied` > `settlement` > `approved`.
- **Escolha da faixa (`SettlementPicker.tsx`):** ao carimbar `ACORDO`, um bilhete deixa escolher `30%`, `40%` ou `50%` (mostrando o valor pago) ou cancelar. Todas as faixas contam como acerto pelo manual: `30%` rende bônus de `+$5` (`settlementBonus` em `economy.json`) e custa `-2` de moral; `40%` é neutra; `50%` rende `+2` de moral.
- **Arte e gaveta:** `scripts/draw_settlement_stamp.py` gera `carimbo_acordo.png` (âmbar) e `gaveta_aberta_4.png` (+177 px, mantendo as posições dos 3 carimbos existentes intactas). A aba `7-A` no manual usa a forma da `5-A` em âmbar.
- **História do dia 10:** jornal combina o anúncio do "Acordo Amigável" com o gancho da repórter Vera Lins para o Ato 2. Visitas fixas: Dona Lurdes (a sogra da apólice de 1961, `$16.400`, retrato em `scripts/draw_villain_claimants.py`) e Seu Zé da Banca (`$14.800`, dilema moral entre o acordo do manual e o valor cheio). A tela final agora marca "Fim do Ato 1. Continua no dia 11."
- **Layout com 9+ cláusulas:** `ClausePicker.tsx` passa a usar grade de 2 colunas quando há mais de 6 cláusulas ativas, evitando que a `P-1` do plantão saia pela borda inferior da tela 16:9.
- **Economia:** `collector-visit` (`economy.json`) foi limitada a `fromDay: 5, toDay: 5` para não cobrar de novo silenciosamente no dia 10 sem ataque na história.
- `SAVE_VERSION` passou a 10.

## D-049 — Dias 11 e 12: Auditoria surpresa, Scanner UV e Dama Espectral (2026-12-18)

**Decisão:** inicia o Ato 2 (*As Rachaduras*) com a auditoria surpresa no dia 11 e o Scanner UV + Dama Espectral no dia 12.

- **Dia 11 (Auditoria surpresa):** `isAudited` em `src/engine/bribe.ts` ativa automaticamente no dia 11 (`SURPRISE_AUDIT_DAY`), multando inclusive o 1º erro e exibindo `AUDITORIA` no HUD. Visita fixa: Celso Bastos, auditor da empresa, com um formulário aparentemente normal ($11.800, abaixo da faixa de acordo) mas **sem assinatura** (`1-A`).
- **Dia 12 (Scanner UV e Dama Espectral):** nova ferramenta `uv` (`ToolId`) desbloqueada no dia 12 com botão `LUZ UV` no topo da mesa (`ToolShelf.tsx`). Pistas com `requiresUv: true` ficam invisíveis na Polaroid comum e na lupa comum; ligar `LUZ UV` ativa a lente ultravioleta em `PolaroidDocument.tsx` e `PhotoScene.tsx`, revelando o resíduo ectoplásmico esverdeado (verdadeiro) ou tinta neon/purpurina (fraude).
- **Dama Espectral (`spectral-lady`) e Seção 8-A (`unregistered-entity`):** nova heroína independente em `heroes.json` (retrato em `scripts/draw_super_portraits.py`), tipo de dano `ectoplasm` com 4 marcas UV em `damageMarks.ts` e pontos em todos os objetos de `caseTemplates.json`. A Seção 8-A (`super_exclusion`) manda negar danos verdadeiros da Dama Espectral por falta de registro federal; forjados continuam sendo `FRAUDE` (`2-A`).
- **Visita fixa do dia 12:** Helena Vasconcelos (dilema moral entre negar pela 8-A ou pagar/acordar fora do manual). Família ganha bilhete sobre dona Lurdes no dia 11 e pedido da lanterna UV da Bia ($15) no dia 12.
- `SAVE_VERSION` passou a 11.

## D-050 — Dias 13 e 14: Telefone interno, Seção 9-A, bilhete da Repórter e fragmentadora (2026-12-18)

**Decisão:** continua o Ato 2 com investigação por telefone (dia 13) e o início da rota da Repórter / fragmentadora (dia 14).

- **Dia 13 (Telefone Interno e Seção 9-A):** nova ferramenta `phone` (`ToolId`) com botão `TELEFONE` no topo da mesa (`ToolShelf.tsx`) que abre `PhoneDocument.tsx`. Formulários podem trazer `policeReport` (`B.O. Delegacia` em `ClaimFormDocument.tsx`); ligar para a delegacia aguarda 800 ms na fila de espera com musiquinha e retorna a confirmação ou recusa do escrivão. A condição `police_report_must_match` (`9-A`) exige `FRAUDE` para B.O. inexistente.
- **Geração procedural (`fake_police_report`):** do dia 13 em diante, `fake_police_report` traz foto e mapa válidos com B.O. falso (só descoberto pelo telefone), enquanto metade dos casos `valid` traz B.O. verdadeiro para impedir carimbo automático.
- **Visita fixa do dia 13:** Ademir Furtado tenta passar o ramal da cantina (`BO-94-0007`) como B.O. VIP (`FRAUDE`).
- **Dia 14 (Bilhete da Repórter e fragmentadora):** `src/data/reporter.json` e `ReporterNote.tsx` colocam o bilhete dobrado de Vera Lins na mesa ao abrir o guichê. O jogador escolhe `GUARDAR PROVA` (`approved`) ou `FRAGMENTAR` (`denied`, registrado em `storyVerdicts['day14-reporter']` e etiquetado no calendário). Sem resposta até o fechamento, é fragmentado automaticamente.
- **Visita fixa do dia 14:** Vera Lins em pessoa no guichê com carro amassado pelo Titã de Ferro e `BO-94-1414` legítimo (`approved`). Pedido da família no dia 14: uniforme de futebol da Bia ($20).
- Retratos de Ademir Furtado e Vera Lins em `scripts/draw_villain_claimants.py`.
- `SAVE_VERSION` passou a 12.

## D-051 — Dias 15 e 16: Carteira de Identidade (RG), Seção 10-A, O Mímico e clientela fixa (2026-12-18)

**Decisão:** avança no Ato 2 introduzindo verificação de identidade no guichê (dia 15) e o retorno de personagens afetados por escolhas antigas (dia 16).

- **Dia 15 (RG e Seção 10-A):** nova ferramenta `id_card` (`ToolId`) e campo `idCard` em `ClaimForm`, exibido como cartão verde (`IdCardSlip` em `ClaimFormDocument.tsx`) preso ao formulário com número de RG, foto, nome e profissão. A condição `identity_must_match` (`10-A`) exige `FRAUDE` quando nome ou retrato do RG não batem com o segurado. Novo slot procedural `fake_id` em `caseGenerator.ts`.
- **O Mímico (`mimic`):** novo vilão independente em `heroes.json` (retrato em `scripts/draw_super_portraits.py`), tipo de dano `mimic` com 4 marcas prismáticas/teatrais em `damageMarks.ts` e pontos em todos os objetos de `caseTemplates.json`. Por ser independente, não cai na 5-A.
- **Visita fixa do dia 15:** `day15-mimic-impostor`, O Mímico disfarçado de Carlos Alberto com o RG de Renato Guedes (`FRAUDE 10-A`).
- **Dia 16 (Clientela fixa):** `day16-marquinhos` (irmão do perito pedindo $22.500 acima do teto da `1-B`, dilema familiar com bilhete da mãe pela manhã) e o retorno de Celeste Amaral em duas variantes (`day16-celeste-paid` / `day16-celeste-denied`, conforme `day8-celeste-amaral`), cobrindo ataque do Mímico (`approved`).
- Retratos do impostor e do Marquinhos em `scripts/draw_villain_claimants.py`.
- `SAVE_VERSION` passou a 13.

## D-052 — Dias 17 e 18: Tabela de Preços (Seção 11-A) e super com identidade secreta (2026-12-18)

**Decisão:** continua o Ato 2 com conferência de superfaturamento por bem (dia 17) e um herói civil no guichê (dia 18).

- **Dia 17 (Tabela de Preços e Seção 11-A):** nova ferramenta `price_table` (`ToolId`) com botão `TABELA` no topo da mesa (`ToolShelf.tsx`) abrindo `PriceTableDocument.tsx`, que lista automaticamente o teto de cada bem a partir de `caseTemplates.json`. A condição `price_table_limit` (`11-A`) exige `FRAUDE` para valores acima do teto do bem fotografado até `$20.000` (acima de `$20.000` continua sendo `NEGADO 1-B`, sem colisão de vereditos). Novo slot procedural `inflated_price` em `caseGenerator.ts`.
- **Visita fixa do dia 17:** `day17-gilson-inflated`, Gilson Peçanha cobrando `$11.500` por anões de jardim (teto `$4.000`, `FRAUDE 11-A`).
- **Dia 18 (Super com identidade secreta):** `day18-pedro-soares`, o Aracno-Vigia sem máscara pedindo `$8.200` pela moto destruída pelo Mecha-Doom ao salvar um ônibus escolar (`NEGADO 5-A` pelo manual; dilema moral com manchete dedicada se aprovado).
- Retratos de Gilson Peçanha e Pedro Soares em `scripts/draw_villain_claimants.py`.
- `SAVE_VERSION` passou a 14.

## D-053 — Dias 19 e 20: Arquivo de Sinistros (Seção 12-A), Botão de Pânico e fim do Ato 2 (2026-12-18)

**Decisão:** fecha o Ato 2 (*As Rachaduras*, dias 11 a 20) com detecção de sinistro duplicado no dia 19 e o ataque hostil ao guichê no dia 20.

- **Dia 19 (Arquivo de Sinistros e Seção 12-A):** nova ferramenta `archive` (`ToolId`) com botão `ARQUIVO` no topo da mesa (`ToolShelf.tsx` reorganizado para acomodar `ARQUIVO`, `TABELA`, `TELEFONE` e `LUZ UV` sem sobreposição) abrindo `ArchiveDocument.tsx`. Formulários duplicados trazem `alreadyPaid` (`ArchiveRecord`) e aparecem listados no Arquivo. A condição `no_duplicate_claim` (`12-A`) exige `FRAUDE`. Novo slot procedural `duplicate_claim` em `caseGenerator.ts`.
- **Visita fixa do dia 19:** `day19-waldemar-paiva`, tentando receber uma segunda vez pela apólice `MC-9919` (`FRAUDE 12-A`, retrato em `scripts/draw_villain_claimants.py`).
- **Dia 20 (Ataque ao guichê e Botão de Pânico):** `day20-mecha-attack` (`isHostileAttack: true`) traz o Mecha-Doom exigindo pagamento por um raio da morte danificado durante um assalto a banco (`NEGADO 6-A`). Enquanto o atacante está no guichê, o `BOTÃO DE PÂNICO` pisca no quadro do guichê (`Desk.tsx`), aciona o alarme e baixa a persiana de aço (`isShutterDown` em `gameStore.ts`).
- **Fim do Ato 2:** `EndingScreen.tsx` agora marca `"Fim do Ato 2. Continua no dia 21."`, preparando o **Ato 3: Dano Total (dias 21 a 30)** e os 4 finais do GDD.
- `SAVE_VERSION` passou a 15.

## D-054 — Dias 21 a 23: Início do Ato 3 — Zona de Guerra (13-A), Cronos (14-A) e Rival do Guichê 2 (2026-12-18)

**Decisão:** inicia o Ato 3 (*Dano Total*) com exclusão dinâmica de bairro, o herói temporal Cronos e o desafio de produtividade do colega do Guichê 2.

- **Dia 21 (Zona de Guerra — Seção 13-A):** nova condição `district_exclusion` em `rules.ts` excluindo sinistros ocorridos na `Zona Portuária` (`NEGADO 13-A`), slot procedural `warzone` em `caseGenerator.ts` e visita fixa `day21-dona-marlene-warzone` (Dona Marlene Prado, dilema moral). O plantão `warzone-shift` (`bulletins.json`, dias 22–23) substitui a `13-A` no meio do turno para `Vila Operária`.
- **Dia 22 (Cronos — Seção 14-A):** novo herói independente `chronos` em `heroes.json` (retrato em `scripts/draw_super_portraits.py`), dano `aging` com 4 marcas em `damageMarks.ts` e pontos em `caseTemplates.json`. A Seção 14-A (`damage_exclusion`, `aging < $10.000`) classifica o envelhecimento súbito como "desgaste natural" (`NEGADO 14-A`). `caseGenerator.ts` agora suporta múltiplas regras `damage_exclusion` simultâneas (`4-B` laser e `14-A` aging). Visita fixa: `day22-otavio-chronos` (dilema moral).
- **Dia 23 (Rival do Guichê 2):** `day23-claudio-rival` (Cláudio Mendes, retrato em `scripts/draw_villain_claimants.py`) disputa a cota com o jogador e, na pressa, entrega o próprio formulário sem assinatura (`NEGADO 1-A`).
- **Layout:** `ClausePicker.tsx` usa modo compacto acima de 10 cláusulas para comportar até 16+ regras sem ultrapassar a tela 16:9.
- `SAVE_VERSION` passou a 16.

## D-055 — Dias 24 a 27: Doutor Isótopo, Terremoto, Cláusula 15-A e Dossiê Confidencial (2026-12-18)

**Decisão:** leva o Ato 3 até a véspera do desfecho final (dias 24 a 27), adicionando os dois vilões restantes do Sindicato, a primeira regra de um dia só e o dossiê decisivo da rota da Repórter.

- **Dia 24 (Doutor Isótopo):** novo vilão do Sindicato `dr-isotope` em `heroes.json` (retrato em `scripts/draw_super_portraits.py`), dano `radiation` com 4 marcas UV em `damageMarks.ts`. Visita fixa `day24-isotope-contaminated` (Bruna Leal) exibe o selo `☢ CONTAMINADO (LUVA)` em `ClaimFormDocument.tsx` (`NEGADO 5-A` com radiação UV real).
- **Dia 25 (Terremoto):** novo vilão do Sindicato `earthquake` em `heroes.json` (retrato em `scripts/draw_super_portraits.py`), dano `seismic` com 4 marcas em `damageMarks.ts`. Visita fixa `day25-terremoto-mass` (Severino Mota, dilema moral na `5-A`).
- **Dia 26 (Cláusula absurda de um dia só — Seção 15-A):** `Rule` ganhou `activeToDay?: GameDay` em `rules.ts`. A Seção 15-A (`absurd-clause`, `activeFromDay: 26`, `activeToDay: 26`) nega formulários marcados com `absurdFlag` (`Obs. fila` em `ClaimFormDocument.tsx`, ex.: "Suspirou na fila"), sumindo automaticamente no dia 27. Novo slot procedural `absurd_denial` e visita fixa `day26-absurd-sigh` (Kenji Morita).
- **Dia 27 (Dossiê Confidencial):** `src/data/dossier.json` reutiliza `ReporterNote.tsx` na mesa (`day27-dossier` em `storyVerdicts` e `calendar.json`) permitindo `VAZAR PARA VERA LINS` (`approved`) ou `TRITURAR DOSSIÊ` (`denied`), com a visita de `day27-vera-dossier`.
- `SAVE_VERSION` passou a 17.

## D-056 — Expressão do cliente depois do carimbo (2026-12-18)

**Decisão:** o rosto no guichê acompanha a reação. NEGADO deixa o cliente triste e FRAUDE, zangado; APROVADO e ACORDO mantêm o rosto de chegada.

- Cada retrato tem mais dois arquivos: `<portraitId>-sad.png` e `<portraitId>-angry.png`. Os scripts de retrato geram os três de uma vez (`draw_moods`), trocando só sobrancelhas e boca. Da Dona Marlene, que veio do pacote de arte, `marlene_moods` redesenha só essas partes.
- A ligação entre carimbo e rosto fica em `VERDICT_MOODS`, em `src/components/verdicts.ts`. O rosto não diz se a decisão foi certa: honesto e golpista reagem igual.
- O jornal e a Carteira de Identidade usam sempre o rosto de chegada.
- Cliente novo precisa dos três arquivos; `office.test.ts` cobra.

## D-057 — Falas que contam: depoimento, contestação e transcrição (2026-12-18)

**Decisão:** a fala do cliente sorteado passa a fazer parte da checagem, como em Papers, Please.

- Cada cliente sorteado afirma 3 fatos do formulário (data, hora, bairro, endereço, causador ou valor), em `dialogue.testimony`, montados por `src/engine/testimony.ts` depois do plantão da TV. Os casos fixos seguem o roteiro e não têm depoimento.
- Um em cada três clientes erra um fato, em ordem sorteada, desde o dia 1. Honesto e golpista erram igual: o deslize nunca é indício de fraude.
- Contestar é pelo modo **Inspecionar** (D-061): aponte a fala e o campo do formulário. O cliente corrige, e o caso segue pelo manual.
- **Pagar** (APROVADO ou ACORDO) sem contestar o deslize conta como erro técnico, com aviso ou multa (`CaseResult.missedSlip`). Negar ou acusar de fraude não exige contestar.
- As falas passam sozinhas (`src/store/conversation.ts`) e a anterior some; clicar no balão apressa. A transcrição guarda tudo. Falas de clientes sorteados têm até 40 letras, e um teste cobra.
- `SAVE_VERSION` passou a 20, junto com D-061.

## D-058 — Fim de tarde na janela (2026-12-18)

**Decisão:** o relógio de ponteiros foi testado e o autor preferiu a hora em número, na barra do topo, como em D-039. O turno continua com 8 minutos reais. A rua escurece a partir das 13:00 (`daylight.ts`), e as janelas dos prédios acendem (`scripts/draw_night_windows.py`).

## D-059 — Menos dinheiro no começo, loja no dia 4 (2026-12-18)

> Saldo inicial e pagamento por acerto: **mudados por D-083**.

**Decisão:** atender muita gente ajuda, mas não enriquece.

- Até a cota, cada acerto paga $10; além dela, $1 (`payPerExtraCase`). Só as 2 primeiras fraudes do dia rendem bônus (`fraudBonusesPerDay`). O bônus da cota subiu de $25 para $35, para quem só cumpre a cota não quebrar.
- A loja abre na noite do dia 4 (`shopOpensOnDay`), a tempo de o vidro blindado valer contra o Cobrador no dia 5. Antes disso, fechar o dia leva direto ao jornal.
- Preços: quadro $90, café $120, vidro $140, terminal $200.
- Simulação sem erros, pagando todas as contas e pedidos: com 20 clientes por dia, $80 no dia 1 e cerca de $170 no dia 4; com 6 clientes por dia, $66 e cerca de $70, sem falir em 30 dias.

## D-060 — Prévia do carimbo (2026-12-18)

**Decisão:** com o carimbo na mão, arrastado ou escolhido por clique, a marca aparece clara no formulário, no lugar exato em que vai ficar. O carimbo arrastado fica quase transparente sobre o papel.

## D-061 — Modo Inspecionar, com falas do perito (2026-12-18)

**Decisão:** o botão INSPECIONAR, no canto da mesa, deixa apontar duas coisas que não batem, como em Papers, Please. O perito pergunta e o cliente responde.

- Tudo que pode ser apontado tem `data-inspect`: falas, campos do formulário, assinatura, foto, cláusula aberta do manual, catálogo, mapa, telefone, RG, rosto, apólice, tabela de preços e arquivo.
- `src/engine/inspection.ts` diz quais pares provam cada cláusula. O texto fica em `src/data/inspection.json`.
- Só o deslize de fala precisa ser apontado antes de pagar. Nos outros casos a inspeção ajuda a entender o erro, mas não é obrigatória para carimbar.
- Apontar duas coisas certas não custa nada além do tempo gasto. Esc cancela.

## D-062 — Causador trocado é NEGADO, prova fabricada é FRAUDE (2026-12-18)

**Decisão do autor:** fraude é má-fé. Quem teve dano de verdade e errou o nome do super só tem o pedido negado.

- **2-A, Causador trocado:** a foto tem a marca verdadeira de outro super. NEGADO.
- **2-B, Prova fabricada:** o dano foi montado. FRAUDE.
- **3-A** olha só local, data e horário. Se o registro do mapa é de outro super, vale a 2-A.
- O cliente que trocou o super conta como honesto nas reações e na opinião pública, e saiu das vagas de golpista dos dias.

## D-063 — Documentos de mecânicas e de história (2026-12-18)

**Decisão do autor:** `docs/MECANICAS.md` e `docs/HISTORIA.md` descrevem o jogo como está hoje e são atualizados na mesma tarefa que mudar uma mecânica ou a história. O autor usa os dois para pedir mudanças. A regra está em `AGENTS.md`.

- A seção 6 de `HISTORIA.md` é gerada dos dados por `scripts/update_story_doc.py`.
- `src/data/docs.test.ts` falha se faltar uma cláusula, um item da loja, um valor principal, um final, um caso fixo ou uma manchete. Mecânica nova e mapa de decisões dependem de quem faz a mudança.
- `docs/GDD.md` continua sendo o design pretendido, não o estado atual.

## D-064 — Balcão com objetos no lugar dos ícones (2026-12-18)

**Decisão do autor:** as ferramentas são coisas do escritório, como em Papers, Please, e não ícones em quadradinhos.

- A coluna da esquerda é um balcão só: tampo com os papéis do cliente, três vãos (mapa, microfone, manual) e uma prateleira (interfone, café, lupa, catálogo). O microfone substitui o botão FALAS.
- Mapa, manual, catálogo e transcrição podem ser puxados e soltos de volta, como os papéis do cliente (`usePull.ts`, `counterPaperProps` em `Desk.tsx`).
- A arte sai de `scripts/draw_counter.py`, que recorta os objetos do pacote do autor e desenha o balcão e o microfone. Os lugares clicáveis ficam em `counterPlaces.ts`.
- As posições novas foram escritas à mão em `officeLayout.json`: rodar `prepare_office_sprites.py` as apaga.
- O nome só aparece ao passar o mouse ou com o foco do teclado. O que é novo no dia pisca com o nome até o primeiro uso, sem gravar nada na partida.
- Segunda etapa, depois do teste do autor: luminária UV, telefone, arquivo, tabela, fichário e botão de inspecionar.

## D-065 — Arte da tela inicial (2026-12-18)

**Decisão:** a tela inicial usa o pacote do autor em `tela/tela-inicial/`, refeita em 4 etapas (`tela/COMECE-AQUI.md`). As camadas ficam em `src/assets/title/` e as posições em `src/data/titleLayout.json`, copiadas de `posicoes.json`. `TitleArt.tsx` as empilha.

- As medidas são pixels da tela de 1920x1080, como em D-023. As camadas de luz (`isLight`) usam `mix-blend-mode: plus-lighter`.
- O pacote não define as cores da sombra do título nem a margem do rodapé. As atuais foram escolhidas aqui e podem mudar.
- **Menu (`TitleMenu.tsx`):** a seta segue o foco do teclado, e passar o mouse move o foco. As setas dão a volta e pulam botão desabilitado. Sem partida salva, quem começa o jogo é NOVO JOGO; o botão COMEÇAR deixou de existir.
- CALENDÁRIO aparece sempre, mesmo sem nenhuma manhã guardada.
- Começar por cima de uma partida salva ainda pede confirmação, no mesmo painel, com o foco em VOLTAR. O pacote não previa essa tela.
- **Som (`TitleVolume.tsx`):** cada um dos 12 segmentos é um passo das setas ← →, então a porcentagem anda de 1/12 em 1/12. Clicar no primeiro segmento, quando só ele está aceso, zera o volume. Os volumes entram na mesma fila do ↑ ↓ que os botões.
- Volumes e mudo continuam em `settingsStore` (D-022). A pausa mantém os controles antigos (`SoundSettings`).
- **Animações:** só CSS, em `src/index.css`. O campo `animation` de cada camada em `titleLayout.json` é o nome da classe `title-*`. Com `prefers-reduced-motion`, nada se move e a chuva parada do pacote volta.
- A chuva anda um ladrilho inteiro por ciclo (1080 px da tela, ou 360 da arte, em 0,5 s). Os 360 px de `posicoes.json` só fecham sem emenda se forem pixels da arte.
- A fumaça são duas cópias alternadas, para a coluna não sumir a cada volta. O herói cruza a tela em 14 de cada 40 segundos.

## D-066 — Calendário com uma página por ato (2026-12-18)

**Decisão:** o calendário mostra 10 dias por vez, com os botões ATO 1, ATO 2 e ATO 3, e abre no ato em que está o ramo atual. Com os 30 dias lado a lado, os últimos saíam da tela.

- Cabem 6 ramos sem scroll (`MAX_BRANCHES`). O nome do ramo ocupa até 2 linhas; se for maior, é cortado e aparece inteiro ao passar o mouse.

## D-067 — Aviso de erro só com o próximo cliente (2026-12-19)

**Decisão do autor:** enquanto o cliente está no guichê, o jogador fica na dúvida se acertou. O bilhete do Sr. Vance, com o som de erro, chega quando o próximo é chamado. Substitui D-015.

- O bilhete traz o nome do cliente anterior e fica na mesa até ser guardado no X ou até a próxima chamada. O do último cliente do dia aparece no fechamento.
- Nada mais entrega o erro antes: cota e eficiência só contam quem já saiu (`selectLastDismissedIndex`), o alarme toca em todo carimbo de FRAUDE, e a polícia só leva o golpista depois da chamada.
- As reações ao carimbo continuam diferentes para honestos e golpistas, e ainda podem dar uma pista.
- Regras, multas e dinheiro não mudaram. O carimbo continua definitivo (D-014).

## D-068 — O cliente chega e sai andando, e a pausa cala todos (2026-12-19)

**Decisão do autor:** o cliente não some nem aparece de repente, e para de falar quando o jogo é pausado.

- Ao chamar o próximo, quem estava no guichê sai pela direita, o lado da porta (0,6 s), e só então o outro entra (0,8 s). Os tempos ficam em `src/components/booth/walk.ts`.
- Nome, primeira fala e papéis esperam o cliente chegar ao vidro. O relógio do turno não espera.
- Quem carrega uma partida salva encontra o cliente já no lugar. Com `prefers-reduced-motion`, ele troca sem andar.
- A pausa congela a fala e a voz no ponto em que estavam (`DialogueBox.tsx`). Na volta, a fala continua de onde parou.
- O último cliente do dia não é visto saindo: a tela passa direto para o fechamento.

## D-069 — A placa da rua que nunca dura (2026-12-19)

**Decisão do autor:** a placa é uma piada que volta todo dia. Ela diz "NÃO QUEBRE", amanhece com um reforço novo e é quebrada de um jeito diferente por um herói ou vilão. Nenhum reforço funciona. No dia 30 ela diz "PODE QUEBRAR", e aí ninguém quer. Substitui a visita fixa do herói de D-028.

- Cada dia é um filme de 40 quadros, em `src/assets/office/rua/placa/dia_NN.png`. O primeiro quadro é a placa de manhã; o último, como ela fica até o fim do dia. `scripts/draw_street_signs.py` tem uma função por dia, e `street_sign_parts.py`, a placa, os supers e os efeitos.
- `scripts/preview_street_signs.py` monta `tela/placas-da-rua.html`, com os 30 filmes lado a lado.
- O reforço e o desfecho de cada dia ficam em `src/data/streetSigns.json` e aparecem ao passar o mouse na placa.
- O filme dura 2 segundos, toca uma vez, com o segundo cliente no guichê, e congela na pausa (`useStreetSign.tsx`). Quem carrega uma partida salva depois disso encontra a placa já quebrada. Com `prefers-reduced-motion`, ela troca sem animação.
- É só cenário: não muda regra, dinheiro nem história. Os supers só aparecem a partir do dia em que entram no catálogo. A exceção é o Aracno-Vigia no dia 1, que já passava na rua.
- O Cobrador fica de fora, porque só existe em parte das partidas.

## D-070 — Mapa visual da história (2026-12-19)

**Decisão do autor:** além do texto, a história tem uma página clicável, `docs/mapa-da-historia.html`, com as decisões, os ramos, os finais e as visitas dos 30 dias.

- `scripts/update_story_doc.py` a refaz junto com a seção 6 de `HISTORIA.md`. A montagem fica em `scripts/story_map.py`, e o visual, em `scripts/story_map_template.html`. Não edite a página gerada.
- Os ramos saem dos `requires` dos dados: caso fixo que passa a depender de um carimbo aparece sozinho no mapa.
- São escritos à mão, e precisam ser mudados junto com o jogo: os títulos das decisões, os três ramos do envelope (D-047), a ordem das perguntas do final (`endings.ts`) e o aviso sobre o bilhete do dia 14.
- `docs.test.ts` falha se a página ficar atrás dos casos, dos ramos ou dos finais.

## D-070 — A conferência da fala está no manual (2026-12-19)

**Decisão do autor:** comparar o que o cliente diz com o formulário (D-057) precisa estar no manual. Antes, só o memorando do dia 1 explicava, e o jogador era multado por uma regra que não achava no livro.

- É a página **0-A**, a primeira aba, desde o dia 1. O texto fica em `src/data/manualGuide.json`.
- Ela não é uma cláusula: não tem carimbo e não aparece ao escolher a cláusula de NEGADO nem no mural. Por isso fica fora de `rules.json`.
- No modo Inspecionar, apontar a página 0-A e a fala errada também contesta. O terminal de busca encontra a página.
- A 3-A continua sendo a que compara o formulário com o Mapa de Incidentes.

## D-071 — O Valdir volta sete vezes e lembra do último carimbo (2026-12-19)

**Decisão do autor:** Valdir Trambique aplica um golpe novo a cada visita (dias 2, 5, 11, 18, 22 e 25) e diz a verdade no dia 28. O primo Valter deixou de ser cliente e virou o ajudante que aparece nas fotos.

- Cada visita é **um só caso fixo**, com `variants`: a primeira cujo `requires` combina com a história troca a fala de chegada, o valor, o retrato e um detalhe da foto (`applyVariant`, em `src/engine/story.ts`). Assim o `requires` da visita seguinte continua com uma condição só. Variante nunca muda o veredito; um teste cobra.
- `props`, na Polaroid, é cenário: aparece na foto, mas a lupa não o descreve e ele não conta como prova. `tilt` gira o cenário, e não as marcas.
- No dia 28 o poste caído é uma marca verdadeira do Titã de Ferro, porque detalhe sem super é prova fabricada (2-B).
- Golpes contra supers excluídos (dias 18 e 25) violam também a 8-A e a 5-A. A 2-B agora diz que vale antes de qualquer outra cláusula.
- O Valdir tem três roupas, desenhadas por `scripts/draw_claimant_portraits.py`. Os desenhos das fotos ficam em `src/components/tools/trambiqueMarks.ts`.
- `SAVE_VERSION` não mudou: partida salva antes abre, e o Valdir usa a fala comum quando não há carimbo anterior.

## D-072 — Frankie é o primeiro cliente do dia 3 (2026-12-19)

**Decisão do autor:** o Frankie chega às 09:00, e não mais às 14:30, logo depois do memorando que anuncia a 4-B. Com a regra fresca na cabeça, mais jogadores devem negar o pedido e criar O Cobrador, o rumo mais interessante da história.

- O carimbo certo, as falas e as consequências não mudaram, fora o "Bom dia".
- O mapa da história mostra a conversa inteira de cada caso fixo: chegada, espera, variantes e reação a cada carimbo. Perguntas do modo Inspecionar e falas de clientes sorteados ficam de fora.

## D-073 — O arco do Cobrador, do dia 10 ao dia 30 (2026-12-19)

**Decisão do autor:** programar a parte 1 de `docs/ROTEIRO-NOVO.md`, que termina só na conversa do dia 29, sem luta. O roteiro de cada caminho está em `docs/HISTORIA.md`.

- **Papéis na mesa:** os bilhetes da repórter e do dossiê, e os novos, ficam em `src/data/deskNotes.json` (regras em `src/engine/deskNotes.ts`). Cada um pode ter hora, condição, escolha, dinheiro e resposta padrão. Substitui `reporter.json` e `dossier.json`, de D-050 e D-055.
- **Várias condições:** `requires` aceita uma condição ou uma lista, e todas precisam valer. No mapa da história, a última da lista é a decisão a que o conteúdo pertence.
- **Textos que mudam:** caso fixo ganhou `extraStatements`, e notícia ganhou `variants`. A do dia 10 cita a última pessoa honesta da história que o jogador negou.
- **Dia 29:** `headlight` acende o farol e diz depois de quais carimbos ele fica ou apaga; `faceAfter` troca o rosto; `oldStampFrom` mostra o carimbo do dia 3 no papel.
- **Botão de Pânico:** caso com `panic` termina sem carimbo. O cliente sai da lista do dia, sem acerto nem erro, e a escolha fica em `storyVerdicts`. O jogo não avisa se foi certo.
- **7-A não serve para negar:** pedido acima de $12.000 barrado por outra cláusula só viola essa outra.
- **Plantões:** a 4-B suspensa e a zona de guerra que muda de bairro saíram do dia 29, porque mudariam o caso do Frankie. Entrou o ataque do Titã.
- **Dia 10 cheio:** o jornal já tinha três notícias. Com O Cobrador na história, a dele toma o lugar da do acordo e a cita no fim. Com três notícias, a página fica mais apertada, para caber.
- Quem aprovou o Frankie no dia 3 e o acusou no dia 4 não recebe a caderneta nem a corrida de graça. O roteiro não previa esse caso.
- `SAVE_VERSION` não mudou: partida salva abre, mas quem passou do dia 13 não tem a resposta do bilhete, e O Cobrador fala menos no dia 29.

## D-074 — A confiança da Vera Lins (2026-12-19)

**Decisão do autor:** programar a parte 3 de `docs/ROTEIRO-NOVO.md`. O dossiê do dia 27, e com ele o final Denunciante, só chega a quem deu três de quatro sinais.

- Os sinais e o mínimo ficam em `src/data/trust.json`. Guardar a caderneta e rasgar o bilhete da Norma são o mesmo sinal, porque cada partida só tem um dos dois.
- A confiança não é gravada: `isTrusted`, em `src/engine/story.ts`, a calcula dos carimbos. Qualquer `requires` a consulta como se fosse um caso, com o id `vera-trust`: `approved` confia, `denied` não.
- O dossiê deixou de cair de uma pasta no corredor. Agora é a Vera Lins quem manda a chave do arquivo; por isso ela precisa confiar.
- Papel da mesa ganhou `extraLines`: uma linha a mais quando a história combina.
- A fala e a notícia do dia 28 sobre o carro dela não falam mais do dossiê, porque valem nos dois casos. O destino da edição extra é uma notícia à parte.
- O jogo nunca explica a conta. Quem joga pelo manual, devolve o envelope e guarda o bilhete tem a confiança.
- `SAVE_VERSION` não mudou: a conta usa carimbos que já eram gravados.

## D-075 — O dia 30 cobra o mês (2026-12-19)

**Decisão do autor:** programar a parte 4 de `docs/ROTEIRO-NOVO.md`. O Seu Zé vem com um presente, vem como sempre ou não vem, e a janela mostra quem o jogador ajudou.

- **Média do Seu Zé:** pesos e limites ficam em `src/data/lastDay.json`; a conta, em `src/engine/lastDay.ts`. Como a confiança da Vera Lins (D-074), ela não é gravada: qualquer `requires` a consulta pelo id `ze-month`, com `approved` (ajudou), `settlement` (meio a meio) ou `denied` (negou quase sempre). Os limites de 60% e 25% são escolha de implementação. Seguir o manual dá 50%, ou 37,5% se ele veio no dia 7.
- **Ninguém vem:** caso fixo com `absence` é chamado na hora marcada, mas o guichê fica vazio. O caso sai da lista do dia na chamada seguinte, sem acerto nem erro. A interface avisa com um texto, para não parecer defeito.
- **Papéis da mesa** ganharam `broughtBy` (chega com um cliente) e `picture` (um desenho da Bia). Variante de caso ganhou `props`, e final ganhou `variant`.
- **Última noite:** fase `last_night`, entre as contas do dia 30 e o final. Vem depois das contas, e não do último cliente, para ficar junto do final; quem é despejado no dia 30 não a vê. O botão só aparece depois que todos chegam. Os nomes só existem para leitor de tela.
- Quem terminou acusado de FRAUDE não vem, mesmo que tenha sido pago antes. O roteiro não previa esse caso.
- Os desenhos saem de `scripts/draw_last_night.py`.
- `SAVE_VERSION` não mudou: a conta usa carimbos que já eram gravados.

## D-076 — Objetos no fundo da mesa (2026-12-19)

**Decisão:** segunda etapa de D-064. Os botões ARQUIVO, TABELA, TELEFONE e LUZ UV viraram objetos encostados na parede, e INSPECIONAR virou um botão vermelho numa caixa de aço.

- Cada objeto tem um segundo desenho para quando está em uso: gaveta aberta, suporte vazio, fone fora do gancho, tubo aceso. `scripts/draw_desk_objects.py` desenha todos em `src/assets/office/mesa/`.
- Usam o mesmo `CounterObject` do balcão: o nome aparece ao passar o mouse e pisca no dia de estreia.
- A folha da tabela e a do arquivo podem ser puxadas e devolvidas, soltando o ponteiro sobre o objeto delas.
- INSPECIONAR mantém o nome escrito, porque o manual e a transcrição mandam apertá-lo.
- O "fichário" da lista de D-064 não correspondia a nenhuma outra ferramenta: é a caixa de fichas do arquivo.
- A aba CARIMBOS continua como veio no pacote de arte do autor.
- As posições foram escritas à mão em `officeLayout.json`: rodar `prepare_office_sprites.py` as apaga.

## D-077 — A represália do Sr. Vance (2026-12-21)

**Decisão:** barrar o chefe, nos dias 5 e 28, passa a ter preço. O autor pediu a represália; os textos e os valores foram escolhidos aqui e podem mudar.

- **Uma só pergunta para duas visitas:** a do dia 5 existe em duas versões, uma por vilão. `src/data/grudge.json` lista as duas, e qualquer `requires` pergunta pelo id `vance-grudge`. Como a confiança da Vera Lins (D-074), não é gravado.
- **Dia 6:** o pedido de desculpas é um papel da mesa (`day6-vance-apology`). Resposta de papel ganhou `publicOpinion`, que muda a opinião da cidade na hora. Assinar custa 6 pontos, o que ela tinha dado por barrar o chefe.
- **Contas:** $10 pela moldura, ou $5 por dia pela cadeira, dos dias 6 a 10. O manual manda negar o Sr. Vance, então a conta cai em quem joga certo e precisa ser pequena. O aluguel do carimbo FRAUDE ($15) só vem no dia 10: cobrado desde o dia 6, quebrava quem atende devagar.
- **Simulação,** 25 partidas com 6 clientes por dia, pelo manual, pagando tudo: ninguém quebra, assinando ou não. Quem acusa o chefe de FRAUDE, que é um erro, perde também a cota, e 3 de 25 quebram.
- **Auditorias:** os dias saíram do código para `audits`, em `economy.json`. A do suborno continua em `bribe.json`.
- **Final:** FUNCIONÁRIO DO MÊS tem outro texto para quem barrou o Sr. Vance nas duas vezes.
- ACORDO no dia 28 não traz represália: ele recebe metade.
- O mapa da história agora mostra também os memorandos e as auditorias que dependem de um carimbo.
- `SAVE_VERSION` não mudou: partida salva abre. Quem já passou do dia 6 não recebe o papel nem as contas.

## D-078 — Os quatro que sumiam (2026-12-21)

**Decisão do autor:** dar consequência a Helena, Pedro, Dona Marlene e Severino. Textos e valores foram escolhidos aqui e podem mudar. O roteiro está em `docs/HISTORIA.md`.

- **Quase só dados:** são papéis da mesa, contas, notícias e uma auditoria, com o `requires` que já existia. Nenhum cliente novo, para não encher os dias.
- **Quem segue o manual também decide:** negar a Dona Marlene e o Severino leva a uma segunda pergunta, agora sem manual.
- **`waivers`:** a conta que outra pessoa paga agora aceita várias condições, em lista. A comida do dia 26 tem duas.
- **`home`:** resposta de papel pode contar como pedido da família, atendido ou recusado. Entra em `familyChoices` no fechamento, e muda o desenho do mural e a frase do final.
- **Segunda chance:** o bilhete colado vale o mesmo sinal que o do dia 14, e não um quinto (D-074).
- **Notícias:** o jornal dos dias 23 e 29 já tem três. Por isso o ônibus chega por bilhete, e a página da portaria, pelo memorando.
- O final ANJO DA GUARDA deixou de citar a Dona Marlene, que pode ter vendido o quiosque.
- **Simulação,** 25 partidas por estilo, com 6 clientes por dia e contas pagas: ninguém quebra. O saldo final médio é de $461 para quem nega e recusa, $406 para quem nega e depois ajuda, e $356 para quem paga os quatro.
- `SAVE_VERSION` não mudou: partida salva abre, e só perde os papéis dos dias que já passaram.

## D-079 — Demissão e promoção por acertos (2026-12-21)

**Decisão do autor:** errar demais leva à demissão, e Funcionário do Mês só vem para quem acerta. Números e textos foram escolhidos aqui, ficam em `src/data/discipline.json` e podem mudar. As contas ficam em `src/engine/discipline.ts`.

- **Advertência:** o dia precisa ter 3 erros e um terço dos carimbos errados. Só a contagem puniria quem atende muita gente. Poupar uma ou duas pessoas por dia não rende advertência, para não fechar o caminho do Anjo da Guarda.
- **Volta atrás:** um dia sem erro, com a cota cumprida, rasga uma.
- **Sem surpresa:** o fechamento avisa antes de o jogador fechar o dia. Isso não revela erro novo, porque ele já mostra o total de erros.
- **Nada novo gravado:** advertências saem dos relatórios dos dias, e `game_over` com saldo positivo é demissão. `SAVE_VERSION` não mudou.
- **Dia 30:** ninguém é demitido. Decidem os finais, e os outros três continuam valendo para quem errou muito.
- **CONTRATO NÃO RENOVADO** é o quinto final do dia 30: menos de 85% de acertos, ou 3 advertências na pasta.
- **Simulação,** 25 partidas por nível, pagando tudo e sem contar as escolhas do suborno e do dossiê. Com 10 clientes por dia: 95% de acerto, 25 promovidas; 85%, 10 promovidas, 5 não renovadas e 10 despejadas; 70%, 3 demitidas e 22 despejadas. Quem erra muito costuma quebrar antes: a demissão pega quem tem dinheiro guardado.
- O calendário tem agora sete finais. Os nomes perderam o prefixo "Final:", para a folha caber na tela.

## D-080 — O Botão de Pânico contra o Mecha-Doom (2026-12-21)

**Decisão:** o autor escolheu dar consequência ao botão, que era só cena nos dias 20 e 29. Valores e textos foram escolhidos aqui e podem mudar.

- **Troca:** baixar a persiana antes do carimbo custa uma hora do turno (`shutter.minutes`, no caso fixo), menos clientes e menos chance de cota. Sem ela, negar, acusar ou fazer acordo com o Mecha-Doom quebra o vidro: o conserto do balcão ($25, dia 20) ou um curativo ($20, dia 29). Pagar por inteiro não quebra nada.
- **Só antes do carimbo:** depois dele, o botão some. Quem já sabe que vai pagar o vilão não perde a hora à toa.
- **Gravado em `storyVerdicts`:** `day20-shutter` e `day29-blackout-shutter`, com `approved` (baixou) ou `denied` (carimbou com o vidro aberto). As contas usam o `requires` de sempre. O id `day29-shutter` já era o pânico com O Cobrador.
- **O atendimento continua:** a persiana cobre o rosto, mas não o balcão, com o texto "Pela fresta". `isHostileAttack` virou `shutter`.
- O vidro blindado evita as duas contas, e a Helena continua pagando o balcão de quem a ajudou. Com o vidro, apertar só custa tempo.
- O memorando do dia 20 e o do dia 29 avisam do preço das duas escolhas.
- `SAVE_VERSION` não mudou: quem está no meio do dia 20 com o vilão no guichê só não vê a persiana, se já a tinha baixado.

## D-081 — Pedidos de casa até o fim do mês (2026-12-21)

**Decisão:** o autor pediu pedidos da família depois do dia 14. Os textos e os valores foram escolhidos aqui e podem mudar.

- **Dez pedidos,** um por dia, nos dias 15, 17, 19, 21, 22, 24, 25, 27 e 29, de $10 a $25. Os dias com papel de casa na mesa (23, 26 e 28) e o 20, com o Mecha-Doom, ficaram sem pedido.
- **Pedido com condição:** `FamilyRequest` ganhou `requires`, como as contas. No dia 17, o Marquinhos pede um advogado se foi negado no dia 16, ou a placa da loja se foi pago. A fechadura do dia 24 só vem se O Cobrador existe.
- A resposta da manhã vem só do que foi pedido: `getReplies` olha as escolhas, não a condição.
- **Humor da casa:** com mais pedidos, o fim do mês pesa tanto quanto o começo no desenho da Bia e na frase do final.
- **Simulação,** 20 partidas por estilo, pagando tudo: com 10 clientes por dia e 90% de acerto, ninguém quebra e o saldo final médio cai de $719 para $380. Com 6 ou 7 clientes por dia e 90% de acerto, metade ou mais quebra, mas já quebrava antes, entre os dias 3 e 11, por não cumprir a cota. Os pedidos novos quase não mudam isso.
- `SAVE_VERSION` não mudou.

## D-082 — A cidade fala do perito o mês inteiro (2026-12-21)

**Decisão:** o autor pediu notícias da opinião pública depois do dia 4. Os textos foram escritos aqui e podem mudar.

- **Só dados:** `morale.json` ganhou, para cada dia de 5 a 30, uma notícia a favor e uma contra. O código de D-034 já as procurava pelo dia.
- **Só quando há lugar:** o jornal comporta 3 notícias, e as da história vêm primeiro. Numa partida pelo manual, sobra lugar em 13 dos 26 dias. Por isso há uma notícia por dia, e não um baralho: um baralho repetiria em dias próximos.
- Cidade dividida não gera notícia, como antes.
- As notícias falam da cidade, e não de um caso, para não contradizer a história de nenhum ramo.

## D-083 — Economia menos apertada (2026-12-21)

**Decisão:** o autor pediu para ajustar a economia. O saldo inicial passa de $40 para $80, e o acerto até a cota, de $10 para $11. O resto de D-059 fica.

- **O problema:** cumprindo a cota, o dia rendia cerca de $95, e as contas fixas somam cerca de $92. Quem atendia 7 clientes por dia com 90% de acerto perdia a cota em 1 de cada 7 dias e costumava quebrar entre os dias 5 e 10, antes de ter reserva.
- **O que não funcionou:** baixar a cota para 5 piorou, porque acima dela cada acerto paga só $1. Só baratear o transporte ou só aumentar o saldo inicial ajudou pouco.
- **Simulação,** 14 partidas por estilo, com um jogador que desmarca os pedidos de casa e o seguro quando o saldo do dia ficaria abaixo de $30:

| Ritmo e acerto | Antes: quebram | Antes: saldo final | Agora: quebram | Agora: saldo final |
| --- | --- | --- | --- | --- |
| 6 por dia, 90% | 11 | $45 | 6 | $69 |
| 7 por dia, 90% | 4 | $133 | 0 | $301 |
| 8 por dia, 90% | 1 | $275 | 0 | $499 |
| 10 por dia, 95% | 0 | $479 | 0 | $712 |

- Quem paga tudo, sem desmarcar nada, ainda quebra com facilidade a 6 ou 7 clientes por dia. O aperto continua, mas deixa saída.
- O ritmo de 1 minuto por cliente continua sendo suposição.
- `SAVE_VERSION` não mudou: partida salva continua com o saldo que tinha.

## D-084 — O Cobrador ataca o guichê (2026-12-21)

**Decisão:** o autor pediu o final prematuro do GDD, o ataque ao escritório por um vilão criado pelo jogador. Quando, o texto e o nome foram escolhidos aqui e podem mudar.

- **Quem:** O Cobrador, o único vilão que nasce de um carimbo do jogador.
- **Quando:** no fechamento do dia 29, para quem entregou a Norma no dia 13 e negou ou acusou O Cobrador no dia 29. É o caminho mais cruel com ele, e a fala dele no dia 29 já avisa: "Agora também quero a minha irmã."
- **A conversa do dia 29 continua sem luta,** como o autor decidiu em D-073. O ataque acontece de noite, fora da tela, e é contado na folha do final.
- **O Botão de Pânico** na visita dele evita o ataque, porque ele sai sem carimbo.
- **Vem antes do despejo e da demissão:** sem escritório, não há aluguel nem advertência.
- **Nada gravado:** o final sai dos carimbos, por `isAttacked` (`src/engine/officeAttack.ts`). Textos em `src/data/officeAttack.json`.
- O calendário tem agora oito finais, e a folha ainda cabe na tela.
- `SAVE_VERSION` não mudou.

## D-085 — Os quatro supers que faltavam (2026-12-21)

**Decisão:** o autor pediu os supers do GDD que faltavam. Os dias, as marcas e os textos foram escolhidos aqui e podem mudar.

| Super | Lado | Entra no dia | Marca verdadeira | Fraude |
| --- | --- | --- | --- | --- |
| Voltagem | Herói, Vanguarda | 11 | Queimadura em forma de raio e fios fritos, sem chama | Raio desenhado a carvão, cabo de bateria |
| Fênix Urbana | Heroína, independente | 14 | Chama laranja em forma de asa e fuligem em penas | Papelão pintado, carvão de churrasco, isqueiro |
| Mestra das Sombras | Vilã, Sindicato | 16 | Recorte liso e cacos sem marca de impacto | Tijolo nos cacos, pé de cabra, buraco de pancada |
| Ácido Vivo | Vilão, independente | 19 | Metal derretido em gotas verdes e pingos que furam o chão | Tinta verde que não fura, pilha vazando |

- **Ato 2:** os quatro entram nos dias 11 a 19, que não tinham super novo. O Ato 3 já tem Cronos, Isótopo e Terremoto.
- **Só no sorteio:** nenhum caso fixo usa os quatro, e nenhuma cláusula nova foi criada. A Mestra das Sombras cai na 5-A, como os outros do Sindicato.
- **Fênix contra Piro-Maníaco:** os dois deixam fogo, um laranja e outro azul, como o GDD pede. A fuligem da Fênix assenta em penas; a cinza preta comum continua sendo fraude.
- **Lugares nas fotos:** cada tipo de dano novo usa os lugares de um parecido em cada objeto (`damageSpots`): o raio, os do laser; a Fênix, os do fogo; a Mestra, os do impacto; o ácido, os do Cronos.
- **Ficou de fora:** a Polaroid manchada pelo Ácido Vivo e o Voltagem que age sem registro, citados no GDD. Os dois mexeriam nas provas e pedem regra própria. Foram feitos depois, em D-087 e D-088.
- **Catálogo:** nome com mais de 16 letras fica com letra menor, para não encostar na equipe.
- Retratos em `scripts/draw_super_portraits.py`; marcas em `damageMarks.ts`.
- `SAVE_VERSION` não mudou: a fila salva continua a mesma, e os supers novos só aparecem nos clientes sorteados depois.

## D-086 — Três itens novos na loja (2026-12-21)

**Decisão:** o autor pediu os itens do GDD que faltavam na loja. Preços, efeitos e textos foram escolhidos aqui e podem mudar.

- **Fundo falso na gaveta ($80):** quem o comprou antes não é descoberto ao gastar na loja o dinheiro do envelope (D-047). Só vale se já estiver na gaveta: comprado na noite do envelope, com o dinheiro dele, ainda denuncia. A descoberta pela reclamação do empresário continua. O GDD também fala em esconder documentos numa auditoria: feito depois, em D-089.
- **Carimbo giratório ($110):** o GDD fala em reduzir o tempo de troca de carimbo. Aqui, a gaveta abre com o turno e não fecha depois de carimbar. A aba CARIMBOS ainda a fecha, porque aberta ela cobre parte da mesa.
- **Lupa com luz UV ($130):** com a lupa ligada, a foto mostra também as marcas que só a Luz UV revela. A Luz UV continua na mesa.
- **Preços:** abaixo do vidro e do terminal, que mudam mais o jogo. Com a economia de D-083, quem atende 8 clientes por dia termina o mês com cerca de $500, o bastante para alguns itens.
- **Loja numa folha só:** com sete itens, a folha de duas colunas passava da tela. Agora são quatro colunas, e o saldo, as contas de amanhã e o botão PRÓXIMO DIA ficam na oitava casa.
- Desenhos em `scripts/draw_shop_items.py`.
- `SAVE_VERSION` não mudou.

## D-087 — A foto manchada pelo Ácido Vivo (2026-12-21)

**Decisão:** o autor pediu a Polaroid manchada, do GDD. Como ela funciona foi escolhido aqui e pode mudar.

- **Toda foto que cita o Ácido Vivo,** verdadeira ou forjada, chega com uma mancha de ácido num canto. Se só as verdadeiras tivessem mancha, ela seria a resposta.
- **Esconde, mas não prova:** a mancha fica no primeiro canto que não cobre nenhum detalhe, e a lupa diz que ela não prova nada. Assim todo caso continua com uma resposta só, e o robô dos testes não muda.
- **Sem sorteio:** o canto sai da posição dos detalhes, sem gastar número da semente. As outras filas continuam iguais.
- **Dados:** o texto da lupa é `photoStain`, no modelo do super em `caseTemplates.json`. Outro super pode ganhar mancha só com esse campo. Na foto, `Polaroid.stain`.
- O desenho é feito pelo próprio jogo (`Stain`, em `PhotoScene.tsx`): borda queimada, miolo verde e dois pingos.
- `SAVE_VERSION` não mudou: foto salva sem mancha continua sem.

## D-088 — O Voltagem age sem registro (2026-12-21)

**Decisão:** o autor pediu o Voltagem do GDD, que age sem registrar a ocorrência. A cláusula e o veredito foram escolhidos aqui e podem mudar.

- **Cláusula 3-B, desde o dia 11:** dano verdadeiro do Voltagem que não está no Mapa de Incidentes é NEGADO, e não FRAUDE. Segue D-062: quem teve dano de verdade não agiu de má-fé, mas sem registro não há cobertura.
- **Vale no lugar da 3-A:** `Rule` ganhou `replaces`. Quando a 3-B é violada, a 3-A sai da lista, e o caso tem uma resposta só. A 3-A continua valendo para os outros supers.
- **A lupa decide:** com o Voltagem fora do mapa, raio queimado de verdade é NEGADO; raio desenhado ou cabo de bateria continua FRAUDE pela 2-B.
- **Caso sorteado `unrecorded_super`:** o Voltagem verdadeiro, sem registro no mapa. Entrou num grupo de cada dia de 11 a 29 em que a 3-A já aparecia, o que muda as filas sorteadas desses dias. O caso `map_mismatch` deixou de sortear o Voltagem, para continuar sendo FRAUDE.
- No manual, a 3-B fica logo depois da 3-A, com aba própria. A escolha da cláusula ao negar ainda cabe na tela no dia 26, com 18 cláusulas.
- O robô dos testes nega pela 3-B quando o Voltagem verdadeiro não está no mapa.
- `SAVE_VERSION` não mudou: a fila salva continua a mesma.

## D-089 — O fundo falso esconde papéis da auditoria (2026-12-21)

**Decisão:** o autor pediu a segunda parte do fundo falso do GDD. O que conta como papel, o valor e o texto foram escolhidos aqui e podem mudar.

- **Quais papéis:** os que o jogador escolheu guardar e que comprometem: a caderneta do Frankie (dia 13), o bilhete da Vera Lins (dia 14) e o bilhete colado da Helena (dia 17). Ficam em `src/data/drawerSearch.json`.
- **Quando:** só na auditoria do dia 29, que vem para quem barrou o Sr. Vance no dia 28 ou mandou o caderno do Severino ao jornal. A do dia 11 vem antes de qualquer desses papéis.
- **Preço:** $40 no fechamento do dia 29, na linha "Multa: papéis da imprensa na sua gaveta". Quem tem o fundo falso não paga (`preventedBy`).
- **Nada gravado:** como a confiança da Vera Lins (D-074), qualquer `requires` pergunta pelo id `drawer-search`, que sai dos carimbos e das auditorias.
- A multa não muda a história nem os finais. O jogador não é avisado antes: a auditoria do dia 29 já é anunciada no memorando, e o fundo falso precisa ser comprado antes.
- O texto do item na loja passou a citar os papéis.
- `SAVE_VERSION` não mudou.

## D-090 — Culpa e terapia (2026-12-21)

**Decisão:** o autor pediu o estresse do GDD, com a terapia de $25 "quando o medidor de culpa passa do limite". O que pesa, o limite e o preço de pular foram escolhidos aqui e podem mudar. Números e textos em `src/data/stress.json`; contas em `src/engine/stress.ts`.

- **O que pesa:** só ferir um cliente honesto, negando, acusando ou pagando pouco, pelo manual ou não. O peso sai da opinião pública: 1 ponto de culpa a cada 4 que a cidade perde com o carimbo. Negar pelo manual pesa 1; negar quem devia receber, 2; acusar de fraude, 3. Pagar um vilão irrita a cidade, mas não a consciência. Barrar o Sr. Vance, que a cidade aplaude, não pesa.
- **Esquecer:** 2 pontos por noite. Com 10, o fechamento traz a terapia ($25), opcional e marcada para pagar, com um bilhete da Dra. Ivone que explica o preço de pular. Pagar zera a culpa.
- **Pular:** a culpa fica inteira, e o turno seguinte começa às 10:30, uma hora e meia mais curto. Não às 11:00, para não começar dentro da janela do plantão da TV.
- **Sem número na tela,** como a opinião pública. Um bilhete ao lado de ABRIR GUICHÊ avisa a mão trêmula (metade do limite) ou a noite em claro. Fica fora do memorando, porque o do dia 1 já ocupa a coluna inteira.
- **Gravado:** `guilt` e `isSleepless` na partida. Partida salva antes começa sem culpa; `SAVE_VERSION` não mudou.
- **Simulação,** 8 partidas por estilo, pagando tudo:

| Estilo | 6 clientes por dia | 10 clientes por dia |
| --- | --- | --- |
| Pelo manual | 0,5 terapia no mês | 5 |
| Poupa um honesto por dia | 0 | 2,6 |
| Nega 15% dos honestos que deviam receber | 1,1 | 7,4 |

- Quem atende mais gente nega mais gente, e paga mais terapia. Com limite 8 e 1 ponto por noite, o manual chegava a 9 sessões no mês.
- Ficou de fora: efeito nos finais. A comida pulada veio depois, em D-092.

## D-091 — Medidor de conspiração (2026-12-21)

**Decisão:** o autor pediu o terceiro medidor do GDD. O que conta, o limite e os efeitos foram escolhidos aqui e podem mudar. Dados em `src/data/conspiracy.json`; contas em `src/engine/story.ts`.

- **Não repete a confiança da Vera Lins (D-074):** a confiança diz se ela conta com você; a conspiração, o quanto você sabe do esquema imobiliário e guardou.
- **Quatro pistas:** a caderneta do Frankie (dia 13), o bilhete da Vera Lins ou o colado pela Helena (14 ou 17), as escrituras guardadas no dia 27 e a página da portaria do Severino (28), no bolso ou no jornal. Rasgar, devolver ou triturar não conta.
- **Nada gravado:** como a confiança, sai dos carimbos. Qualquer `requires` pergunta pelo id `conspiracy`: `approved` a partir de 3 pistas.
- **Com 3, a firma desconfia:** a auditoria do dia 29 também vem por isso, com uma linha no memorando, e abre as gavetas (D-089). O fundo falso passa a valer mais.
- **Finais:** `CampaignEnding` ganhou `variants`, além de `variant`; vale a primeira que servir. DENUNCIANTE e FUNCIONÁRIO DO MÊS têm um texto para quem juntou 3 pistas.
- **Folha final:** uma linha a mais, Conspiração, com o nível. A tabela passou para letra menor, para a folha caber na tela.
- **Sem medidor na tela durante o jogo,** como a opinião pública. O jogador sente pelo memorando e pela auditoria.
- No mapa da história, o fio "O que você sabe do esquema" fica ao lado da confiança.
- `SAVE_VERSION` não mudou.

## D-092 — Comida pulada gera cansaço (2026-12-22)

**Decisão:** o autor pediu o "pular gera cansaço/penalidade" do GDD. O atraso, o médico e os valores foram escolhidos aqui e podem mudar. Ficam em `src/data/stress.json`, junto com a terapia (D-090).

- **A comida virou opcional,** marcada para pagar. Ao desmarcá-la, um bilhete explica o preço.
- **Um dia sem comer:** o turno seguinte começa às 10:00. Com a terapia pulada também, vale o atraso maior, 10:30, e não a soma, para não entrar na janela do plantão da TV.
- **Dois dias seguidos:** o fechamento do dia seguinte cobra o médico ($40), obrigatório. Sem isso, quem atende acima da cota pularia a comida todo dia: uma hora a menos custa só os clientes extras, a $1 cada.
- **Comida paga por outra pessoa** (o pastel da Dona Marlene, dia 26) não pode ser desmarcada.
- **O memorando não muda:** o bilhete ao lado de ABRIR GUICHÊ diz "Estômago vazio: chegou às 10:00", ou o da noite em claro, que pesa mais.
- **Fechamento cheio:** com 5 bilhetes ou mais, eles ficam menores e mais juntos, para o botão continuar na tela. O pior caso conferido: sem dinheiro, pedido de casa, terapia, comida desmarcada e seguro no dia seguinte.
- **Gravado:** `hunger`, os dias seguidos sem comer. Partida salva antes começa com zero; `SAVE_VERSION` não mudou.
- Com isso, tudo o que o GDD descreve está no jogo.

## D-093 — Roupas e cabelos que faltavam nos retratos (2026-12-22)

**Decisão:** os retratos de `scripts/draw_villain_claimants.py` pediam peças que `draw_varied_claimants.py` não sabia desenhar, e o script não reclamava: a peça simplesmente não saía.

- **Sem roupa:** Dona Lurdes (casaco de tricô), Vera Lins e o Mímico disfarçado (jaqueta) e Gilson (colete). Ganharam as três roupas, e a Dona Lurdes, o lenço no pescoço que a receita já pedia.
- **Sem cabelo:** Pedro Soares e o Mímico disfarçado (cabelo repartido) e Celso Bastos, Ademir e Cláudio (gomalina). "Repartido" usa o desenho do cabelo de lado; a gomalina ganhou desenho próprio, penteada para trás.
- Os outros retratos saíram idênticos, pixel a pixel.
- Receita nova com peça desconhecida continua passando em silêncio. Conferir o desenho ao criar um cliente.

## D-094 — Fontes dentro do jogo (2026-12-22)

**Decisão:** Press Start 2P, VT323 e Jersey 10 ficam em `src/assets/fonts/`, ligadas por `@font-face` em `src/index.css`. O link para o Google Fonts saiu de `index.html`.

- **Motivo:** com a internet instável, as fontes não carregavam, o navegador usava outra letra, maior, e o memorando do dia 1 empurrava o botão ABRIR GUICHÊ uns 120 px para fora da tela. Sete testes E2E falharam assim. Quem jogasse sem internet, ou o jogo empacotado para itch.io e Steam, veria o mesmo.
- **Só o alfabeto latino:** é o mesmo recorte que o Google entregava, e cobre os acentos do português. São cerca de 44 KB no total.
- **`font-display: block`:** o texto espera a fonte, que agora chega na hora, em vez de aparecer antes com outra letra e mudar de tamanho.
- **Licença:** as três são SIL Open Font License 1.1, que permite embutir e vender junto. O texto de cada licença (`OFL-*.txt`) precisa ir junto em qualquer distribuição. Desde D-095, fica em `public/licenses/`.

## D-095 — Pacote para publicar (2026-12-26)

**Decisão:** `base: './'` em `vite.config.ts`, e as licenças das fontes em `public/licenses/`.

- **Caminhos relativos:** com o padrão do Vite, o `index.html` pedia os arquivos na raiz do site. Numa subpasta, como no itch.io, o jogo abria em branco. Não use caminho começado por `/` para arquivos do jogo.
- **Licenças:** o build só leva o que o código usa, e os textos ficavam de fora. O que está em `public/` vai inteiro para `dist/`.
- **Conferido** com a `dist` servida de uma subpasta local, até o primeiro cliente: sem arquivo faltando, com as três fontes. No itch.io mesmo, ainda não.
