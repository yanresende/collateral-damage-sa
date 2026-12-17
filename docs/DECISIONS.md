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

**Aprovado pelo autor:**
- A cota do bônus de $25 é de 3 acertos no Dia 1 e 4 nos Dias 2 e 3 (`days.json`).
- O transporte ($10/dia) fica fora do MVP.

**Escolhas de implementação, ajustáveis em `economy.json`:**
- Saldo inicial de $40: dois erros no Dia 1 zeram o saldo sem encerrar o jogo.
- O "1º erro é aviso" do GDD reinicia a cada dia.
- Só o seguro residencial pode ser recusado. Pular comida fica para quando a penalidade for definida.
- Saldo abaixo de zero após as contas encerra o jogo; zero exato não.

## D-008 — Negar exige citar a cláusula (2026-12-16)

**Decisão:** a decisão `denied` leva `citedRuleId`. Citar uma cláusula que o caso não viola conta como erro técnico, mesmo que negar fosse correto.

**Motivo:** é o que pede a seção 2 do GDD.

**Consequência:** a interface do carimbo NEGADO (item 5) precisa deixar o jogador escolher a cláusula.

## D-009 — Geração procedural com semente (2026-12-16)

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

- **Eficiência:** porcentagem de decisões corretas no dia.
- **Relógio:** decorativo, das 09:00 às 17:00 conforme os clientes são atendidos. Não há limite de tempo.

## D-014 — Como carimbar (2026-12-16)

**Decisão:** há dois caminhos: arrastar o carimbo até o formulário, ou clicar no carimbo e depois no formulário (funciona também pelo teclado). NEGADO só vale depois de escolher a cláusula, e dá para cancelar antes disso. Carimbo aplicado é definitivo.

**Consequência:** o cliente reage e só sai quando o jogador aciona o interfone.

## D-015 — Aviso de erro imediato (2026-12-16)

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
- **Polícia:** só vem quando FRAUDE era o veredito certo, e vai embora com o próximo cliente.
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
