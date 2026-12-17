# Ideias e Backlog Criativo — Collateral Damage S.A.

Espaço para registrar ideias de mecânicas, colecionáveis, eventos e melhorias pensadas para o jogo fora do escopo atual do MVP. Diferente do `docs/GDD.md` (referência oficial), este arquivo é um caderno vivo de propostas a serem avaliadas e priorizadas depois.

---

## 1. Bobbleheads Colecionáveis no Escritório

Miniaturas *bobblehead* (bonecos cabeçudos de mola) dos super-heróis e vilões do elenco da cidade, exibidos em uma prateleira ou sobre a mesa/TV do guichê como colecionáveis do escritório.

### Conceito
* Cada personagem principal (os 8 heróis e 8 vilões do GDD, além de eventuais edições especiais) tem sua própria versão em pixel art *bobblehead*.
* Os bonecos ficam visíveis no cenário do escritório durante o turno (ex.: enfileirados em cima da TV CRT, numa prateleira na parede superior ou em cantos livres da mesa) — funcionando como decoração viva, memória visual da campanha e sinal de progresso do jogador.

### Interatividade no Escritório
* **Balançar a cabeça:** clicar em qualquer bobblehead faz a cabeça dele balançar com animação de mola (Framer Motion) e um efeito sonoro sutil (*boing* / plástico batendo), servindo de *fidget* tátil entre um atendimento e outro.
* **Reações ao turno (opcional):** em momentos marcantes — como quando o herói/vilão correspondente aparece no jornal, no plantão da TV ou num processo na mesa — o boneco pode tremer de leve ou soltar um pequeno brilho/efeito visual.
* **Inspeção / Tooltip:** passar o mouse ou clicar com botão direito mostra um pequeno cartão/etiqueta de colecionador com o nome do personagem, edição e como o jogador o conseguiu.

### Como o Jogador Recebe os Bobbleheads
Em vez de serem apenas itens comprados em loja, os bobbleheads podem chegar como **recompensas narrativas e marcos de jogo**, entregues numa caixinha parda no guichê ou deixados na mesa no início do turno:

* **Brindes corporativos da diretoria (Sr. Vance):** enviados ao bater metas consecutivas ou atingir marcos de eficiência (ex.: *Capitão Cometa* edição "Funcionário do Mês", patrocinado pela Vanguarda).
* **Agradecimento de clientes ou fãs:** presentes deixados por cidadãos ajudados pelo perito (ex.: *Seu Zé da Banca* trazendo um bobblehead meio chamuscado da *Fênix Urbana* ou do *Aracno-Vigia* que salvou da banca).
* **Mimos suspeitos / "cortesia" de empresários:** enviados junto com recados amigáveis para amaciar o perito (ex.: bobblehead dourado/autografado do *Capitão Cometa* ou do *Titã de Ferro*).
* **Marcos de investigação e fraude:** desbloqueados ao flagrar fraudes específicas ligadas àquele personagem (ex.: flagrar golpes com teia falsa libera o *Aracno-Vigia*; fraudes de furto liberam a *Mestra das Sombras*).
* **Troféus sombrios de vilões:** entregues anonimamente (ou deixados do lado de fora da janela) quando o jogador sobrevive a um dia de ataque em massa (*Terremoto*, *Mecha-Doom*) ou quando um cidadão negado se transforma em vilão (*O Cobrador* — um bobblehead sinistro feito à mão com retalhos).

### Cosmético vs. Efeito de Gameplay (a decidir)
* **Opção A — Puramente cosmético (mais alinhado a *Papers, Please*):** mantém o balanceamento limpo e valoriza o colecionismo e a narrativa ambiental sem poluir as regras.
* **Opção B — Bônus passivo sutil ou "slot ativo":** permitir colocar 1 bobblehead em destaque na mesa ("boneco da sorte") para um efeito leve ou temático (ex.: reduzir estresse ao clicar nele, ou dar um lembrete visual quando o personagem daquele boneco está no processo).

### Possível Integração Técnica (futuro)
* Dados de cada colecionável em `src/data/collectibles.json` (id, `heroId`, nome, descrição, condição de desbloqueio, sprite), mantendo a separação de dados e código.
* Lista de IDs desbloqueados e posição na prateleira persistidos na store (e eventualmente em `localStorage` entre campanhas ou por save).
* A prateleira/estante precisa respeitar o layout 16:9 sem scroll (`rem`), sem invadir a área de arraste de documentos.

---

## Próximas Ideias

*(Espaço aberto para novas propostas.)*
