# História do jogo

Roteiro do que existe no jogo **hoje**: decisões, rumos e finais. Serve para consultar e pedir mudanças.

- Atualize este arquivo na mesma tarefa que mudar a história (regra em `AGENTS.md`).
- A seção 6 é gerada dos dados. Depois de mexer neles, rode `python scripts/update_story_doc.py`. O mesmo comando refaz o mapa visual.
- As mecânicas ficam em `docs/MECANICAS.md`.
- Última atualização: 21/12/2026.

## 1. Resumo

Você é perito novo na Metro Collateral Insurance, numa cidade que heróis e vilões destroem toda semana. O chefe, Sr. Vance, cria letras miúdas para não pagar. Em casa, a filha Bia, a mãe, o irmão Marquinhos e a sogra, dona Lurdes, dependem do seu salário.

- **Ato 1, A Rotina (dias 1 a 10):** você aprende o trabalho, e suas primeiras negativas têm consequências.
- **Ato 2, As Rachaduras (dias 11 a 20):** auditoria, fantasma, impostor e a repórter Vera Lins, que suspeita da empresa.
- **Ato 3, Dano Total (dias 21 a 30):** guerra aberta e a prova do esquema: o Sr. Vance e o Mecha-Doom compram juntos, barato, os quarteirões destruídos.

## 2. Mapa das decisões

**Versão visual e clicável:** [mapa-da-historia.html](mapa-da-historia.html). Abra no navegador e clique nos carimbos para ver o que muda e quais finais sobram.

Só entram aqui as decisões que mudam o que vem depois. As setas grossas levam a um final.

```mermaid
flowchart TD
    D1{"Dia 1: banca congelada do Seu Zé"}
    D1 -->|"Aprovado"| Z4A["Dia 4: a banca nova é pisoteada"]
    D1 -->|"Negado"| Z4B["Dia 4: só sobrou um carrinho, pisoteado"]

    D2{"Dia 2: teia falsa do Valdir"}
    D2 -->|"Qualquer carimbo"| V5["Dias 5, 11, 18, 22 e 25: Valdir volta com um golpe novo. O último carimbo muda a fala, o valor, a roupa e um detalhe da foto"]
    V5 --> V28{"Dia 28: o único pedido honesto do Valdir"}
    V28 -->|"Aprovado"| V29A["Dia 29: ele abre uma loja de fotografia honesta"]
    V28 -->|"Acordo"| V29B["Dia 29: conserta meio carro"]
    V28 -->|"Negado"| V29C["Dia 29: põe o poste à venda"]
    V28 -->|"Fraude"| V29D["Dia 29: preso pelo único crime que não cometeu"]

    D3{"Dia 3: sedan do Frankie, dilema do laser"}
    D3 -->|"Aprovado"| F1["Dia 4: Frankie volta e entrega um golpista. Dia 5: o Piro-Maníaco queima o carro do Sr. Vance"]
    D3 -->|"Negado ou fraude"| F2["Frankie vira O COBRADOR. Dia 4: vem a irmã, Norma. Dia 5: ele ataca o seu guichê e o carro do Sr. Vance. Dia 10: ele começa a pagar quem você negou"]
    F1 --> D13B{"Dia 13: a caderneta do Frankie (não vem se você o acusou de fraude no dia 4)"}
    D13B -->|"Guardar"| B21A["A caderneta fica na gaveta"]
    D13B -->|"Devolver"| B21B["Dia 21: a Rua das Engrenagens é vendida"]
    B21A --> D29B{"Dia 29: no apagão, o farol do amigo ilumina o guichê"}
    B21B --> D29B
    D29B -->|"Aprovado, acordo ou negado"| B30A["O farol fica aceso até as 17:00"]
    D29B -->|"Fraude"| B30B["O farol apaga"]
    F2 --> D13A{"Dia 13: o bilhete da Norma diz onde ele dorme"}
    D13A -->|"Ligar para a delegacia"| N1["150 dólares. Dia 14: Norma é presa. Dia 21: seu guichê é soldado com o nome dela"]
    D13A -->|"Rasgar"| N2["Dia 21: ele atrasa o Mecha-Doom e deixa um recibo"]
    N1 --> D29A{"Dia 29: O Cobrador traz o mesmo formulário do dia 3"}
    N2 --> D29A
    D29A -->|"Aprovado"| A30A["Dia 30: ele se entrega, e chega a chave de um sedan"]
    D29A -->|"Acordo"| A30B["Dia 30: o farol visita a concorrência"]
    D29A -->|"Negado"| A30C["Dia 30: O Cobrador aceita aprendizes"]
    N1 -.->|"E no dia 29, negado ou fraude"| ATK["Noite do dia 29: O Cobrador destrói o guichê. Fim de jogo"]
    D29A -->|"Fraude"| A30D["Dia 30: quarenta pessoas na delegacia, com recibos"]
    D29A -->|"Botão de Pânico"| A30E["Dia 30: o formulário amanhece no balcão, sem carimbo"]

    D5V{"Dia 5: o importado do Sr. Vance, acima do limite"}
    D5V -->|"Aprovado"| V6A["Dia 6: ele elogia você no memorando. Dia 28: vem buscar o segundo cheque"]
    D5V -->|"Negado ou fraude"| V6B{"Dia 6: o pedido de desculpas que ele escreveu por você"}
    V6B -->|"Assinar"| V6C["Ele recebe os 38.000 dólares. Moldura de 10 dólares por sua conta, e a cidade não gosta"]
    V6B -->|"Não assinar"| V6D["Sua cadeira é alugada até o dia 10. Dia 14: a Vera Lins soube"]
    V6A --> D28V{"Dia 28: a seguradora pede indenização a si mesma"}
    V6C --> D28V
    V6D --> D28V
    D28V -->|"Aprovado ou acordo"| VS29A["Sem represália"]
    D28V -->|"Negado ou fraude"| VS29B["Dia 29: auditoria no escuro, e a sua vaga anunciada no mural"]

    D6{"Dia 6: robô do Mecha-Doom"}
    D6 -->|"Aprovado"| M7A["Dia 7: o robô consertado pisa na banca do Seu Zé"]
    D6 -->|"Negado ou fraude"| M7B["Dia 7: vem o capanga dele"]

    D12{"Dia 12: a vitrine da Helena"}
    D12 -->|"Aprovado ou acordo"| H17{"Dia 17: se você triturou o bilhete da Vera Lins, a Helena traz ele colado"}
    D12 -->|"Aprovado ou acordo"| H20["Dia 20: ela conserta o seu balcão de graça"]
    D12 -->|"Negado ou fraude"| H18["Dia 18: o ateliê é vendido. Dia 20: o balcão custa 25 dólares"]

    D18{"Dia 18: a moto do Pedro"}
    D18 -->|"Aprovado ou acordo"| P23A["Dia 23: o Aracno-Vigia chega de moto e salva o ônibus da Bia"]
    D18 -->|"Negado ou fraude"| P23B["Dia 23: ele vem de ônibus, atrasado. A Bia quebra o braço: 30 dólares"]

    D21{"Dia 21: a lanchonete da Dona Marlene"}
    D21 -->|"Aprovado ou acordo"| M26["Dia 26, sexta: pastel, e a comida do dia é de graça"]
    D21 -->|"Negado ou fraude"| M24{"Dia 24: ofereceram 2.000 dólares pelo terreno. Ela pergunta se vende"}
    M24 -->|"Emprestar 25 dólares"| M26
    M24 -->|"Dizer para vender"| M25["Dia 25: a imobiliária do Sr. Vance fica com o cais"]

    D25{"Dia 25: a casa do Severino"}
    D25 -->|"Aprovado ou acordo"| S28{"Dia 28: a página do livro da portaria, contra o Sr. Vance"}
    S28 -->|"Mandar ao jornal"| S29["A cidade gosta. Dia 29: auditoria"]
    S28 -->|"Ficar quieto"| S30["Nada acontece"]
    D25 -->|"Negado ou fraude"| S26{"Dia 26: a família dele está na sua escada"}
    S26 -->|"Abrir a porta"| S27["10 dólares por dia até o fim. Dia 28: a Bia desenha você abrindo a porta"]
    S26 -->|"Não abrir"| S31["A sua família se lembra disto no final"]

    D8{"Dia 8: envelope de 120 dólares para não pagar a florista Celeste"}
    D8 -->|"Devolveu"| E0["Nada acontece"]
    D8 -->|"Guardou e aprovou a Celeste"| E1["Descoberto: auditoria no dia 9 e devolução de 240 dólares"]
    D8 -->|"Guardou e não aprovou"| E2["Só é descoberto se gastar o dinheiro na loja na mesma noite, e sem fundo falso na gaveta"]

    C8{"Dia 8: floricultura da Celeste"}
    C8 -->|"Aprovado"| C16A["Dia 16: ela volta agradecida"]
    C8 -->|"Negado ou fraude"| C16B["Dia 16: volta com uma barraca de rua, magoada"]

    VT{"Dia 27: a Vera Lins confia em você? Três de quatro sinais"}
    E0 -.->|"1 sinal"| VT
    B21A -.->|"1 sinal"| VT
    N2 -.->|"1 sinal"| VT
    D14N{"Dia 14: o bilhete da Vera Lins"} -.->|"Guardou: 1 sinal"| VT
    H17 -.->|"Ficou com ele: 1 sinal, no lugar do dia 14"| VT
    D14V{"Dia 14: o pedido da Vera Lins"} -.->|"Aprovado: 1 sinal"| VT
    VT -->|"Sim"| D27{"Ela manda a chave do arquivo: o dossiê do Sr. Vance"}
    VT -->|"Não: ela só busca o dinheiro do carro"| Q
    ZM{"Dia 30: a média do Seu Zé nos dias 1, 4, 7 e 10"}
    Z4A -.-> ZM
    Z4B -.-> ZM
    M7A -.-> ZM
    ZM -->|"Ajudou: 60% ou mais"| ZA["Ele traz um jornal de presente, com você na capa"]
    ZM -->|"Meio a meio"| ZB["Ele vem, e aceita o que você carimbar"]
    ZM -->|"Negou: até 25%"| ZC["Ninguém vem. A Bia pergunta por que a banca fechou"]

    OP{"Opinião da cidade no dia 30"}
    D27 ==>|"Vazou"| FD(["FINAL: DENUNCIANTE"])
    D27 -->|"Triturou"| Q{"Guardou o envelope do dia 8?"}
    E1 -.-> Q
    E2 -.-> Q
    E0 -.-> Q
    Q ==>|"Sim"| FC(["FINAL: CORRUPTO"])
    Q -->|"Não"| OP
    OP ==>|"A favor, 65 ou mais"| FA(["FINAL: ANJO DA GUARDA"])
    OP -->|"Dividida ou contra"| AC{"Acertou 85% dos carimbos?"}
    AC ==>|"Sim"| FF(["FINAL: FUNCIONÁRIO DO MÊS"])
    AC ==>|"Não"| FX(["FINAL: CONTRATO NÃO RENOVADO"])

    S["Qualquer dia: saldo abaixo de zero"] ==> DE(["FINAL RUIM: DESPEJO"])
    W["Até o dia 29: terceira advertência"] ==> DM(["FINAL RUIM: DEMISSÃO"])
```

## 3. Os finais

O jogo confere nesta ordem e fica com o primeiro que servir.

| Ordem | Final | Como chegar | O que acontece |
| --- | --- | --- | --- |
| Antes de tudo | **DESPEJO** | Fechar qualquer dia com saldo negativo | O jogo acaba ali. |
| Antes de tudo | **DEMISSÃO** | Receber a 3ª advertência, até o dia 29. Dia com 3 erros ou mais, se forem um terço dos carimbos, rende uma. Dia sem erro, com a cota cumprida, rasga uma | O jogo acaba no fechamento. Se a cidade está a favor, a fila espera você na calçada com um bolo. Sem dinheiro para as contas, vale o despejo. |
| 1 | **DENUNCIANTE** | Ter a confiança da Vera Lins e vazar o dossiê no dia 27 | A diretoria cai e o Sr. Vance é preso. Quem guardou o envelope ainda chega aqui, se acertar os outros três sinais. |
| 2 | **CORRUPTO** | Guardar o envelope no dia 8, descoberto ou não | Você some com uma passagem só de ida antes da auditoria federal. |
| 3 | **ANJO DA GUARDA** | Terminar com a cidade a favor (65 ou mais) | Você é demitido e aplaudido na rua. |
| 4 | **FUNCIONÁRIO DO MÊS** | Acertar pelo menos 85% dos carimbos do mês, com menos de 3 advertências na pasta | Você é promovido e passa a escrever as letras miúdas. |
| 5 | **CONTRATO NÃO RENOVADO** | Nenhum dos outros | O mês acaba, e o emprego também. |

Antes do final, com o guichê fechado, a janela mostra na rua quem você ajudou (veja "O último dia").

O final ainda muda em quatro detalhes:

- **Pedidos de casa depois do dia 14:** óculos da sua mãe (15), o Marquinhos (17: advogado contra a sua negativa, ou a placa da loja que o seguro pagou), foto da turma (19), rádio da dona Lurdes (21), relógio da Bia (22), fechadura contra O Cobrador (24, só se ele existe), louça depois do Terremoto (25), fantasia de perita da Bia (27) e velas do apagão (29).
- **Família:** não recusou nada (a Bia pendura seu crachá na geladeira), dividida (guardam seu prato no forno) ou recusou mais do que pagou (a Bia para de desenhar você).
- **Seguro residencial:** quem deixou de pagar vira notícia, dormindo de casaco sem janela.
- **Último dia:** a notícia do Seu Zé, conforme o carimbo do dia 30. Se ele não veio, "BANCA DA PRAÇA DA MATRIZ NÃO ABRE MAIS", e o final ANJO DA GUARDA deixa de citá-lo: só a esquina da banca fica vazia.
- **Sr. Vance:** quem o barrou nos dias 5 e 28 e chega a FUNCIONÁRIO DO MÊS é promovido contra a vontade dele, pelo regulamento que ele mesmo escreveu.
- **Conspiração:** com 3 pistas do esquema guardadas (veja "O que você sabe do esquema"), o DENUNCIANTE entrega tudo e não sobra brecha à diretoria, e o FUNCIONÁRIO DO MÊS sabia, ficou quieto e esvazia a própria gaveta no cargo novo.

## 4. Roteiro dia a dia

"Pelo manual" é o carimbo que não gera erro. Nem sempre é o justo.

### Ato 1: A Rotina

| Dia | O que acontece | Quem vem | Novidade |
| --- | --- | --- | --- |
| 1 | Primeiro dia de trabalho. | Seu Zé, com a banca congelada pelo Zero Absoluto. | Formulário, manual, Inspecionar |
| 2 | Chegam os golpistas. | Valdir Trambique, com teia de lã. | Foto, lupa, catálogo, FRAUDE |
| 3 | A diretoria decide que laser barato é desgaste urbano. | Frankie Reyes, o primeiro cliente do dia, honesto, com o sedan cortado pelo Capitão Cometa. Pelo manual, é negado. | Mapa, 4-B, plantão da TV |
| 4 | A Ponte do Cais cai e o transporte fica caro. | Frankie ou a irmã, Norma. Seu Zé, pisoteado pelo Mecha-Doom. | 5-A, loja |
| 5 | Fim da experiência. | Valdir, com fogo de celofane. Sr. Vance pede $38.000, acima do limite. | Piro-Maníaco, O Cobrador |
| 6 | Um vilão pede seguro, e o manual não tem nada contra. Se você barrou o Sr. Vance, há um pedido de desculpas para assinar. | Mecha-Doom, pela perna do robô. Pelo manual, é aprovado. | |
| 7 | Vilão agora precisa de apólice. | Seu Zé de novo, ou o capanga Jurandir. | 6-A |
| 8 | Aniversário da Bia. O empresário do Cometa deixa $120 para você não pagar a florista. | Celeste Amaral, com tudo certo. | Suborno |
| 9 | A TV apaga do mapa um ataque que o Cometa fez. | O próprio Capitão Cometa, e Osvaldo, o taxista que estava lá. Pelo manual, Osvaldo é fraude. | |
| 10 | A empresa inventa o "acordo amigável". O Cobrador, se existir, paga alguém que você negou. | Dona Lurdes, a sogra, e Seu Zé, que com metade não reabre. | ACORDO, 7-A |

### Ato 2: As Rachaduras

| Dia | O que acontece | Quem vem | Novidade |
| --- | --- | --- | --- |
| 11 | Auditoria surpresa: todo erro é multado. | Celso, auditor disfarçado, sem assinatura. Valdir, com gelo de isopor. | Voltagem no catálogo, 3-B |
| 12 | Uma heroína sem registro salva uma rua. | Helena, com a vitrine atravessada pela Dama Espectral. | Luz UV, 8-A |
| 13 | A delegacia ganha música de espera. À tarde, chega o bilhete da Norma ou a caderneta do Frankie. | Ademir, com o B.O. da cantina. | Telefone, 9-A |
| 14 | Vera Lins deixa um bilhete: guardar ou fragmentar. | Vera Lins, com tudo certo. | Fragmentadora, Fênix Urbana no catálogo |
| 15 | Um vilão imita qualquer um. | O Mímico, com o RG de outra pessoa. | RG, 10-A |
| 16 | Conhecidos voltam. | Marquinhos, seu irmão, $2.500 acima do limite. Celeste, grata ou magoada. Se você negou os dois, ela conta quem pagou a barraca. | Mestra das Sombras no catálogo |
| 17 | Alguém cobra caro por anões de jardim. Se você triturou o bilhete do dia 14 e pagou a Helena, ela o devolve colado. | Gilson, com valor inflado. | Tabela, 11-A |
| 18 | Heróis na fila, sem máscara. | Pedro, que obviamente é o Aracno-Vigia. Pelo manual, é negado. Valdir, com gosma de marca-texto. | |
| 19 | Golpe da mesma van. | Waldemar, com apólice já paga. | Arquivo, 12-A, Ácido Vivo no catálogo |
| 20 | O Mecha-Doom invade o guichê e insinua que o Sr. Vance compra o que ele derruba. Baixar a persiana antes do carimbo custa uma hora. Sem ela, quem não paga o vilão por inteiro paga o conserto do balcão, ou a Helena paga. | Mecha-Doom, ferido em assalto. | Botão de Pânico |

### Ato 3: Dano Total

| Dia | O que acontece | Quem vem | Novidade |
| --- | --- | --- | --- |
| 21 | Guerra aberta. A Zona Portuária perde a cobertura. O Cobrador responde ao que você fez no dia 13. | Dona Marlene, da lanchonete do cais. | 13-A |
| 22 | Um herói envelhece carros em segundos. | Otávio, com o carro zero enferrujado. Valdir, com ferrugem de páprica. | Cronos, 14-A |
| 23 | Disputa de cota entre guichês. À tarde, o Mecha-Doom vira o ônibus da escola da Bia. | Cláudio, do Guichê 2, que esqueceu de assinar. | |
| 24 | Papéis que brilham no escuro. Se você negou a Dona Marlene, ela pergunta se vende o terreno. | Bruna, com a oficina contaminada. | Doutor Isótopo |
| 25 | Fila de três quarteirões. O Frankie amigo paga o transporte. | Severino, com a casa partida ao meio. Valdir, com a câmera torta. | Terremoto |
| 26 | Quem suspirou na fila é negado. É sexta: pode chegar pastel. Se você negou o Severino, a família dele está na sua escada. | Kenji, que respirou fundo. | 15-A, só hoje |
| 27 | Se a Vera Lins confia em você, ela manda a chave do arquivo do Sr. Vance: vazar ou triturar as escrituras. | Vera Lins, com tudo certo. Com confiança, conta por quê. Sem confiança, mudou de ideia. | Decide o final |
| 28 | A seguradora pede indenização a si mesma. À tarde, o Severino que você ajudou manda uma página do livro da portaria. | Sr. Vance, $24.500, acima do limite. Valdir, e desta vez é verdade. Pelo manual, é aprovado. | |
| 29 | Apagão e o último ataque. Se você barrou o Sr. Vance no dia 28, ou mandou a página ao jornal, é também dia de auditoria. No fim da tarde, um farol acende na frente do vidro. | Mecha-Doom, com robô fora da apólice. Frankie, como O Cobrador ou como amigo. Pelo manual, é negado nos dois casos. | Sala escura |
| 30 | Silêncio depois da batalha. | Seu Zé, que aceita o que você carimbar, ou ninguém. | A rua na última noite, final |

### O arco do Frankie

O carimbo do dia 3 decide quem está atrás do farol no dia 29.

- **O Cobrador (negado ou fraude):** ele rouba da seguradora e paga quem você negou. No dia 13, a Norma pede que você não conte onde ele está. No dia 29, ele não quebra nada: põe no balcão o formulário do dia 3, com o seu carimbo antigo. O raio foi no dia 15, e a cláusula 4-B é do dia 16. A última fala muda se você entregou a Norma, e ganha mais uma se o carimbo foi FRAUDE. Quem entregou a Norma e o nega ou acusa de novo não vê o dia 30: naquela noite, o farol atravessa o vidro, e o jogo acaba no final **SINISTRO NO GUICHÊ 1**. A conversa continua sem luta; o ataque só é contado. Baixar a persiana na visita dele evita o ataque.
- **O amigo (aprovado):** vira motorista na porta do prédio, ouve o Sr. Vance falar em comprar a rua dele e oferece a caderneta com a prova. No dia 25, paga o seu transporte. No dia 29, encosta o carro para iluminar o guichê e pede pelos mesmos $14.500.
- **Se você o aprovou no dia 3 e o acusou de fraude no dia 4:** não há caderneta nem corrida de graça, mas ele ainda vem no dia 29.
- **Sem resposta no dia 13:** vale como rasgar o bilhete da Norma, ou devolver a caderneta.

### A represália do Sr. Vance

O chefe pede duas vezes, e nas duas o manual manda negar. Quem obedece ao manual paga por isso.

- **Dia 5, aprovado:** nenhuma cobrança. Um elogio no memorando do dia 6, e no dia 28 ele vem "buscar o segundo cheque".
- **Dia 5, negado ou fraude:** no dia 6, há na mesa um pedido de desculpas já escrito em seu nome.
  - **ASSINAR:** ele recebe os $38.000, você paga $10 pela moldura do termo, e a cidade perde um pouco da simpatia (6 pontos).
  - **NÃO ASSINAR:** a sua cadeira é cobrada, $5 por dia, do dia 6 ao 10. Se o carimbo foi FRAUDE, o carimbo também é alugado: $15, no dia 10. No dia 14, a Vera Lins conta que foi por isso que o bilhete veio para você.
  - Sem resposta, vale NÃO ASSINAR.
- **Dia 28:** a chegada dele lembra o que houve: o cheque, a moldura ou a cadeira.
- **Dia 28, negado ou fraude:** o dia 29, o do apagão, é sob auditoria: todo erro é multado. Às 10:00 chega um recorte com a sua vaga anunciada, que o Cláudio, do Guichê 2, tirou do mural.

### Os quatro que sumiam

Helena, Pedro, Dona Marlene e Severino são honestos, e o manual manda negar os quatro. Ajudar custa um erro na hora e volta depois. Negar também volta.

- **Helena (dia 12).**
  - Paga: no dia 20, ela conserta de graça o balcão que o Mecha-Doom quebrou ($25 para os outros; o vidro blindado também evita). Se você triturou o bilhete da Vera Lins no dia 14, a Dama Espectral salva as tiras e a Helena cola: no dia 17 você escolhe **FICAR COM O BILHETE** ou **TRITURAR DE NOVO**. Ficar recupera o sinal de confiança perdido.
  - Negada: no dia 18, o ateliê é vendido a quem está comprando o quarteirão.
- **Pedro (dia 18).** No dia 23, o Mecha-Doom vira o ônibus da escola da Bia.
  - Pago: o Aracno-Vigia chega de moto, a tempo. Ninguém se machuca.
  - Negado: ele chega de ônibus, atrasado. A Bia quebra o braço, e o gesso custa $30.
- **Dona Marlene (dia 21).**
  - Paga: no dia 26, uma sexta, ela manda pastel, e a comida do dia sai de graça.
  - Negada: no dia 24, oferecem $2.000 pelo terreno, e ela pergunta a você. **EMPRESTAR $25** salva o quiosque, traz o pastel do dia 26 e a põe na rua da última noite. **DIZER PARA VENDER** entrega o cais à imobiliária.
- **Severino (dia 25).**
  - Pago: no dia 28, ele manda a prova de que o Sr. Vance tirou o carro da frente do prédio meia hora antes do ataque. **MANDAR AO JORNAL** agrada a cidade (6 pontos) e põe o dia 29 sob auditoria. **FICAR QUIETO** não muda nada.
  - Negado: no dia 26, a família dele está na sua escada. **ABRIR A PORTA** custa $10 por dia até o dia 30, conta como pedido de casa atendido, traz um desenho da Bia no dia 28 e o põe na rua da última noite. **NÃO ABRIR** conta como pedido de casa recusado, e muda a frase da família no final.
- **Sem resposta:** vale o segundo botão, em todos.

### A confiança da Vera Lins

São quatro sinais. Com **três ou mais**, o dossiê chega no dia 27, e só com ele existe o final DENUNCIANTE.

1. Devolver o envelope do empresário do Cometa (dia 8).
2. Guardar o bilhete dela (dia 14). Sem resposta, ele vai para a fragmentadora. Vale também ficar com o que a Helena colou, no dia 17.
3. Aprovar o pedido dela, que está todo certo (dia 14).
4. Proteger o Frankie (dia 13): guardar a caderneta ou rasgar o bilhete da Norma.

- **Com confiança:** ela conta o que viu: o envelope devolvido, a noite em que ninguém foi à oficina, ou a caderneta. Se você guardou a caderneta, ela confirma a data da escritura.
- **Sem confiança:** "Eu tinha uma coisa para lhe entregar. Mudei de ideia." O jogo não explica. Quem quiser entender volta pelo calendário.
- **Dia 28:** o jornal conta se a edição extra ganhou um documento, foi adiada ou foi cancelada por falta de fonte.

### O que você sabe do esquema

A confiança é da Vera Lins; a conspiração é sua. O jogo conta quatro pistas guardadas, sem gravar nada:

1. A caderneta do Frankie, que viu o Sr. Vance querer a Rua das Engrenagens (dia 13).
2. O bilhete da Vera Lins sobre os terrenos (dia 14), ou o que a Helena colou (dia 17).
3. As escrituras do arquivo do Sr. Vance, guardadas para a Vera Lins (dia 27).
4. A página da portaria do Severino, no bolso ou no jornal (dia 28).

- **Com três ou mais, a firma desconfia:** o memorando do dia 29 avisa que "alguém anda guardando papéis que não são da firma", e a auditoria abre as gavetas. Sem fundo falso, a caderneta e o bilhete custam $40.
- **No final:** a folha mostra o nível (Não viu nada, Desconfiou, Juntou provas, Sabia de tudo), e dois finais mudam de texto.

### O arco do Valdir

Valdir Trambique vem sete vezes: dias 2, 5, 11, 18, 22, 25 e 28. As seis primeiras são golpe, com um truque novo em cada foto. A última é verdade.

- **O que se repete nas fotos:** o poste que ele acertou no dia 2, cada vez mais torto, até cair em cima do carro no dia 28; e o primo Valter, que o ajuda, aparecendo aos poucos (mão, pé, rosto).
- **Aprovado ou acordo na última visita:** volta rico, de corrente de ouro, chama você de sócio e pede mais. Na foto há um refletor.
- **Negado:** volta estudioso, e um bilhete na foto mostra o que ele corrigiu.
- **Fraude:** volta direto da cadeia, de uniforme listrado, e pede menos. O cenário é um lençol da delegacia.

### O último dia

**O Seu Zé.** O jogo faz a média das visitas que ele fez nos dias 1, 4, 7 e 10: APROVADO vale 1, ACORDO vale meio, NEGADO e FRAUDE valem zero.

- **60% ou mais:** ele vem com a faixa "BANCA NOVA" na foto e um jornal de presente. Na capa, um desenho da Bia: você, de capa.
- **No meio:** ele vem como sempre, pedindo $16.000. É o que acontece com quem segue o manual.
- **Até 25%:** às 13:00, o guichê diz "Próximo: Seu Zé da Banca. Ninguém veio." Às 13:20 chega o bilhete da Bia, perguntando por que a banca fechou.

**A rua, na última noite.** Pagas as contas, a janela mostra quem você ajudou: Celeste, Helena, Dona Marlene, Severino, Pedro, Frankie e Valdir. Não há texto, nota nem nome.

- Cada um vem se recebeu APROVADO ou ACORDO em alguma visita, e se a última não terminou em FRAUDE. Emprestar os $25 à Dona Marlene e abrir a porta ao Severino valem como ajuda.
- O Valdir só conta pelo dia 28, quando disse a verdade.
- O Cobrador não vem nunca: aprovado no dia 29, ele se entrega à polícia.
- Quem não ajudou ninguém vê a rua vazia, com a placa caída.

## 5. Pontas soltas

Decisões que hoje **não mudam nada** além da notícia do dia seguinte, da opinião pública ou do calendário. Bons pontos para pedir mudanças:

Nenhuma conhecida no momento.

## 6. Todos os personagens da história, carimbo por carimbo

<!-- GERADO: não edite à mão, rode scripts/update_story_doc.py -->

### Dia 1: Seu Zé da Banca, Jornaleiro

`day1-ze-da-banca`

- **Pedido:** $3.200, contra Zero Absoluto. O Zero Absoluto perseguia um ladrão de banco e congelou minha banca junto. A porta de aço rachou e o estoque de revistas virou um bloco de gelo.
- **Pelo manual:** APROVADO
- **APROVADO:** "BANCA DA PRAÇA REABRE APÓS CONGELAMENTO"
- **NEGADO:** "FIM DE UMA ERA: BANCA DA PRAÇA FECHA AS PORTAS"

### Dia 2: Valdir Trambique, Vendedor de carros usados

`day2-fake-web`

- **Pedido:** $12.800, contra Aracno-Vigia. O Aracno-Vigia lançou uma teia no meu carro em movimento. Perdi o controle e bati. A culpa é toda dele.
- **Pelo manual:** FRAUDE (2-B)
- **APROVADO:** "TEIA DE LÃ RENDE $12.800 A GOLPISTA"
- **NEGADO:** "MOTORISTA RECLAMA DE SEGURO E PROMETE NOVO PEDIDO"
- **FRAUDE:** "GOLPE DA TEIA FALSA TERMINA EM DELEGACIA"

### Dia 3: Frankie Reyes, Motorista particular

`day3-frankie-reyes`

- **Pedido:** $14.500, contra Capitão Cometa. O Capitão Cometa errou o alvo durante uma perseguição. O raio cortou meu sedan ao meio, estacionado na porta de casa.
- **Pelo manual:** NEGADO (4-B)
- **APROVADO:** "MOTORISTA DA VILA OPERÁRIA VOLTA ÀS RUAS"
- **NEGADO:** "LUZES ESTRANHAS ASSUSTAM A VILA OPERÁRIA"
- **FRAUDE:** "ACUSAÇÃO DE FRAUDE REVOLTA A VILA OPERÁRIA"

### Dia 4: Frankie Reyes, Motorista particular

`day4-frankie-returns`

- **Só aparece se:** Frankie Reyes (dia 3) recebeu APROVADO.
- **Pedido:** $2.400, contra Titã de Ferro. O Titã de Ferro pulou em cima de um assaltante e caiu no capô do meu sedan novo.
- **Pelo manual:** APROVADO
- **APROVADO:** "MOTORISTA FAZ CORRIDAS DE GRAÇA NA VILA OPERÁRIA"
- **NEGADO:** "MOTORISTA RODA COM CAPÔ PRESO POR BARBANTE"
- **FRAUDE:** "MOTORISTA QUERIDO DA VILA É ACUSADO DE FRAUDE"

### Dia 4: Norma Reyes, Enfermeira

`day4-norma-reyes`

- **Só aparece se:** Frankie Reyes (dia 3) recebeu NEGADO ou FRAUDE.
- **Pedido:** $15.200, contra Capitão Cometa. O mesmo raio do Capitão Cometa que cortou o carro do meu irmão abriu o telhado da minha casa, ao lado.
- **Pelo manual:** APROVADO
- **APROVADO:** "TELHADO NOVO, GARAGEM TRANCADA"
- **NEGADO:** "ENFERMEIRA COBRE TELHADO COM LONA"
- **FRAUDE:** "SEGUNDA REYES É ACUSADA DE FRAUDE EM TRÊS DIAS"

### Dia 4: Seu Zé da Banca, Jornaleiro

`day4-ze-newsstand`

- **Só aparece se:** Seu Zé da Banca (dia 1) recebeu APROVADO.
- **Pedido:** $4.100, contra Mecha-Doom. O Mecha-Doom atravessou a praça e passou por cima da minha banca. A porta nova foi junto.
- **Pelo manual:** NEGADO (5-A)
- **APROVADO:** "BANCA DA PRAÇA REABRE PELA SEGUNDA VEZ NA SEMANA"
- **NEGADO:** "BANCA PISOTEADA FICA SEM SEGURO"
- **FRAUDE:** "JORNALEIRO É ACUSADO DE DERRUBAR A PRÓPRIA BANCA"

### Dia 4: Seu Zé da Banca, Jornaleiro

`day4-ze-cart`

- **Só aparece se:** Seu Zé da Banca (dia 1) recebeu NEGADO.
- **Pedido:** $900, contra Mecha-Doom. Sem a banca, comprei um carrinho para vender jornal na praça. O Mecha-Doom pisou nele.
- **Pelo manual:** NEGADO (5-A)
- **APROVADO:** "CARRINHO DE JORNAL VOLTA À PRAÇA DA MATRIZ"
- **NEGADO:** "O HOMEM QUE VENDIA ESTE JORNAL PAROU"
- **FRAUDE:** "JORNALEIRO É DETIDO AO LADO DE CARRINHO ESMAGADO"

### Dia 5: Valdir Trambique, Vendedor de vans usadas

`day5-valdir-fire`

- **Pedido:** $9.900, contra Piro-Maníaco. O Piro-Maníaco tacou fogo azul na minha van, estacionada e cheia de mercadoria de primeira.
- **Pelo manual:** FRAUDE (2-B, 3-A)
- **Se Valdir Trambique (dia 2) recebeu APROVADO:** "Meu sócio! Reinvesti tudo no negócio." "Os $12.800 da teia? Viraram equipamento. Digo, viraram uma van." Pede $11.900. Na foto: Há um refletor novo. A etiqueta diz "Trambique Produções".
- **Se Valdir Trambique (dia 2) recebeu NEGADO:** "Negado uma vez, mas não duas. Estudei." "Você implicou com a lã. Pode procurar: não tem um fio de lã aqui." Pede $9.900. Na foto: Um bilhete colado na calçada: "desta vez, SEM LÃ".
- **Se Valdir Trambique (dia 2) recebeu FRAUDE:** "Saí hoje de manhã. Vim direto. Olha o carinho." "Três dias de cadeia por causa de uma fita adesiva. Desta vez usei grampo." Pede $7.000. Na foto: O pano no chão é um lençol listrado. No canto: "propriedade da delegacia".
- **APROVADO:** "FOGO DE CELOFANE RENDE CHEQUE DA METRO COLLATERAL"
- **NEGADO:** "VAN "EM CHAMAS" É VISTA RODANDO NORMALMENTE NO CAIS"
- **FRAUDE:** "PERITO APAGA INCÊNDIO DE PAPEL COM UM CARIMBO"

### Dia 5: Sr. Vance, Diretor da Metro Collateral

`day5-vance-collector`

- **Só aparece se:** Frankie Reyes (dia 3) recebeu NEGADO ou FRAUDE.
- **Pedido:** $38.000, contra O Cobrador. O tal Cobrador soldou uma palavra no capô do meu importado e foi embora sem correr.
- **Pelo manual:** NEGADO (1-B)
- **APROVADO:** "DIRETOR RECEBE $38.000 EM CINCO MINUTOS"
- **NEGADO:** "SEGURADORA NEGA PEDIDO DO PRÓPRIO DIRETOR"
- **FRAUDE:** "DIRETOR É ACUSADO DE FRAUDE PELA PRÓPRIA EMPRESA"

### Dia 5: Sr. Vance, Diretor da Metro Collateral

`day5-vance-pyro`

- **Só aparece se:** Frankie Reyes (dia 3) recebeu APROVADO.
- **Pedido:** $38.000, contra Piro-Maníaco. O Piro-Maníaco incendiou meu importado com fogo azul durante o jantar da diretoria.
- **Pelo manual:** NEGADO (1-B)
- **APROVADO:** "DIRETOR RECEBE $38.000 EM CINCO MINUTOS"
- **NEGADO:** "SEGURADORA NEGA PEDIDO DO PRÓPRIO DIRETOR"
- **FRAUDE:** "DIRETOR É ACUSADO DE FRAUDE PELA PRÓPRIA EMPRESA"

### Dia 6: Mecha-Doom, Vilão do Sindicato da Fissura

`day6-mecha-doom`

- **Pedido:** $19.850, contra Capitão Cometa. O Capitão Cometa derreteu a perna do meu robô gigante enquanto eu estacionava. Ele chamou de prevenção.
- **Pelo manual:** APROVADO
- **APROVADO:** "SEGURADORA PAGA O ROBÔ DO MECHA-DOOM"
- **NEGADO:** "MECHA-DOOM PERDE NO GUICHÊ E PROMETE RECURSO"
- **FRAUDE:** "VILÃO É ACUSADO DE FRAUDE E PEDE PERÍCIA"

### Dia 7: Seu Zé da Banca, Jornaleiro

`day7-ze-robot`

- **Só aparece se:** Mecha-Doom (dia 6) recebeu APROVADO.
- **Pedido:** $4.300, contra Mecha-Doom. O robô do Mecha-Doom passou de perna nova e pisou na minha banca de novo. Os dois eram novos. Só um aguentou.
- **Pelo manual:** NEGADO (5-A)
- **APROVADO:** "SEU ZÉ REABRE A BANCA COM DINHEIRO DO SEGURO"
- **NEGADO:** "SEU ZÉ FECHA A BANCA PELA QUARTA VEZ"
- **FRAUDE:** "JORNALEIRO É LEVADO PELA POLÍCIA"

### Dia 7: Jurandir Peixoto, Capanga do Mecha-Doom

`day7-henchman`

- **Só aparece se:** Mecha-Doom (dia 6) recebeu NEGADO ou FRAUDE.
- **Pedido:** $7.400, contra Titã de Ferro. O Titã de Ferro amassou o furgão do esconderijo com um soco só. O chefe mandou eu vir, porque ele não fala mais com este guichê.
- **Pelo manual:** NEGADO (6-A)
- **APROVADO:** "SEGURADORA PAGA FURGÃO USADO EM ASSALTO"
- **NEGADO:** "CAPANGA DO MECHA-DOOM SAI DO GUICHÊ A PÉ"
- **FRAUDE:** "CAPANGA É PRESO POR UMA FRAUDE QUE NÃO COMETEU"

### Dia 8: Celeste Amaral, Florista

`day8-celeste-amaral`

- **Pedido:** $17.600, contra Capitão Cometa. O Capitão Cometa errou o vilão e acertou a minha vitrine. Depois tirou foto com as rosas que sobraram.
- **Pelo manual:** APROVADO
- **APROVADO:** "FLORICULTURA DA RUA DAS ACÁCIAS REABRE"
- **NEGADO:** "FLORISTA FECHA A LOJA DEPOIS DE 30 ANOS"
- **FRAUDE:** "FLORISTA É LEVADA PELA POLÍCIA"

### Dia 9: Capitão Cometa, Herói da Vanguarda

`day9-captain-comet`

- **Pedido:** $12.400, contra Mecha-Doom. O Mecha-Doom serrou meu carro conversível durante a luta. Eu estava ganhando. O carro, não.
- **Pelo manual:** NEGADO (5-A)
- **APROVADO:** "SEGURADORA PAGA O CONVERSÍVEL DO CAPITÃO COMETA"
- **NEGADO:** "COMETA TEM PEDIDO NEGADO E DIZ QUE VAI "REPENSAR A CIDADE""
- **FRAUDE:** "CAPITÃO COMETA É LEVADO À DELEGACIA E SAI EM 4 MINUTOS"

### Dia 9: Osvaldo Brito, Taxista

`day9-osvaldo-brito`

- **Pedido:** $16.200, contra Capitão Cometa. O Capitão Cometa derreteu o meu táxi no ponto. Eu estava dentro. Saí pela janela, que não existia mais.
- **Pelo manual:** FRAUDE (3-A)
- **APROVADO:** "SEGURADORA PAGA ATAQUE QUE "NUNCA ACONTECEU""
- **NEGADO:** "TAXISTA TEM PEDIDO NEGADO E VOLTA A PÉ"
- **FRAUDE:** "TAXISTA É PRESO POR INVENTAR ATAQUE"

### Dia 10: Dona Lurdes, Sua sogra (apólice desde 1961)

`day10-dona-lurdes`

- **Pedido:** $16.400, contra Titã de Ferro. O Titã de Ferro deu um soco no chão perto do meu muro e rachou a minha piscina inteira. Eu estava dentro tomando sol.
- **Pelo manual:** ACORDO (7-A)
- **APROVADO:** "SOGRA DE PERITO RECEBE INDENIZAÇÃO INTEGRAL EM TEMPO RECORDE"
- **NEGADO:** "PERITO NEGA SEGURO DA PRÓPRIA SOGRA"
- **FRAUDE:** "SOGRA É RETIRADA DO GUICHÊ POR SEGURANÇAS DA SEGURADORA"
- **ACORDO:** "ACORDO PARCIAL CHEGA ATÉ À FAMÍLIA DOS PERITOS"

### Dia 10: Seu Zé da Banca, Jornaleiro

`day10-ze-da-banca`

- **Pedido:** $14.800, contra Zero Absoluto. O Zero Absoluto congelou a banca inteira, a geladeira e o estoque do mês. Tudo virou vidro e quebrou no chão.
- **Pelo manual:** ACORDO (7-A)
- **APROVADO:** "BANCA DA PRAÇA REABRE INTEIRA E VIRA SÍMBOLO DO CENTRO"
- **NEGADO:** "PRAÇA DA MATRIZ AMANHECE SEM BANCA DE JORNAL"
- **FRAUDE:** "JORNALEIRO QUERIDO DO CENTRO É DETIDO POR FRAUDE"
- **ACORDO:** "SEU ZÉ REABRE MEIA BANCA NA PRAÇA DA MATRIZ"

### Dia 11: Celso Bastos, Auditor da Metro Collateral

`day11-celso-bastos`

- **Pedido:** $11.800, contra Titã de Ferro. O Titã de Ferro amassou meu sedan no estacionamento. Estou com pressa; pode aprovar logo?
- **Pelo manual:** NEGADO (1-A)
- **APROVADO:** "AUDITORIA FLAGRA GUICHÊ PAGANDO FORMULÁRIO SEM ASSINATURA"
- **NEGADO:** "AUDITOR DA SEGURADORA É BARRADO NO PRÓPRIO TESTE"
- **FRAUDE:** "AUDITOR É ESCOLTADO PARA FORA DA PRÓPRIA AUDITORIA"
- **ACORDO:** "AUDITOR RECEBE PROPOSTA DE ACORDO EM FORMULÁRIO SEM ASSINATURA"

### Dia 11: Valdir Trambique, Sorveteiro desde ontem

`day11-valdir-ice`

- **Pedido:** $4.800, contra Zero Absoluto. O Zero Absoluto congelou meu carrinho de sorvete. Ficou gelado demais para vender.
- **Pelo manual:** FRAUDE (2-B)
- **Se Valdir Trambique (dia 5) recebeu APROVADO ou ACORDO:** "Meu sócio! A empresa cresceu: temos crachá." "O fogo rendeu bem. Diversifiquei para o frio." Pede $5.900. Na foto: O refletor tem outra etiqueta: "pago pela Metro Collateral".
- **Se Valdir Trambique (dia 5) recebeu NEGADO:** "Voltei. Li o manual. Corrigi tudo, menos o principal." "Celofane nunca mais. Aprendi. Gelo não precisa de grampo." Pede $4.800. Na foto: Um bilhete no muro: "conferir: celofane NÃO".
- **Se Valdir Trambique (dia 5) recebeu FRAUDE:** "A comida de lá é melhor que a da cantina daqui." "Dividi a cela com um auditor. Ele me ensinou muito." Pede $2.400. Na foto: O fundo é um lençol listrado, com marca de grade passada a ferro.
- **APROVADO:** "CARRINHO DE SORVETE CONGELADO É PAGO; SORVETE, NUNCA VISTO"
- **NEGADO:** "SORVETEIRO RECLAMA DE FRIEZA NO GUICHÊ"
- **FRAUDE:** "POLÍCIA APREENDE QUARENTA QUILOS DE ISOPOR"
- **ACORDO:** "SEGURADORA PAGA METADE DE UM GELO INTEIRAMENTE FALSO"

### Dia 12: Helena Vasconcelos, Restauradora de móveis

`day12-helena-vasconcelos`

- **Pedido:** $8.600, contra Dama Espectral. A Dama Espectral atravessou a vitrine do meu ateliê perseguindo um assaltante. A olho nu não parece nada, mas na luz UV brilha tudo.
- **Pelo manual:** NEGADO (8-A)
- **APROVADO:** "SEGURADORA PAGA DANO DE "ENTIDADE SEM REGISTRO""
- **NEGADO:** "DAMA ESPECTRAL SALVA RUA, MAS CLÁUSULA 8-A BARRA REEMBOLSO"
- **FRAUDE:** "RESTAURADORA É ACUSADA DE INVENTAR FANTASMA"
- **ACORDO:** "ATELIÊ FECHA ACORDO APÓS PASSAGEM DA DAMA ESPECTRAL"

### Dia 13: Ademir Furtado, Corretor de imóveis

`day13-ademir-furtado`

- **Pedido:** $9.400, contra Zero Absoluto. O Zero Absoluto congelou o portão da minha garagem. Já trouxe até o número do B.O. VIP para agilizar.
- **Pelo manual:** FRAUDE (9-A)
- **APROVADO:** "CORRETOR RECEBE SEGURO COM RAMAL DA CANTINA COMO B.O."
- **NEGADO:** "CORRETOR SAI DO GUICHÊ SEM SEGURO E SEM CONFERIR O B.O."
- **FRAUDE:** "TELEFONE INTERNO FLAGRA "B.O. DA CANTINA" NO PRIMEIRO DIA"
- **ACORDO:** "SEGURADORA FECHA ACORDO COM B.O. INVENTADO"

### Dia 14: Vera Lins, Repórter investigativa

`day14-vera-lins`

- **Pedido:** $7.200, contra Titã de Ferro. O Titã de Ferro amassou meu carro enquanto eu fotografava uma reunião perto dos escombros. Tudo registrado em B.O.
- **Pelo manual:** APROVADO
- **Fala a mais, se no dia 6 você escolheu NÃO ASSINAR:** "Soube da cadeira. O senhor barrou o próprio chefe e não pediu desculpas. Foi por isso que o bilhete veio para esta mesa."
- **APROVADO:** "VERA LINS PROMETE SÉRIE DE REPORTAGENS SOBRE A METRO COLLATERAL"
- **NEGADO:** "SEGURADORA NEGA PEDIDO DE REPÓRTER QUE A INVESTIGA"
- **FRAUDE:** "REPÓRTER É DETIDA NO GUICHÊ E SOLTA COM PEDIDO DE DESCULPAS"
- **ACORDO:** "SEGURADORA TENTA ACORDO INDEVIDO COM REPÓRTER"

### Dia 15: Carlos Alberto, Contador

`day15-mimic-impostor`

- **Pedido:** $9.800, contra Titã de Ferro. O Titã de Ferro amassou meu carro na avenida. Sou eu mesmo, o Carlos Alberto de sempre.
- **Pelo manual:** FRAUDE (10-A)
- **APROVADO:** "O MÍMICO RECEBE CHEQUE NO GUICHÊ COM RG DE OUTRA PESSOA"
- **NEGADO:** "IMPOSTOR SAI DO GUICHÊ SEM SEGURO E SEM ALGEMA"
- **FRAUDE:** "O MÍMICO É FLAGRADO NO GUICHÊ PELA NOVA CLÁUSULA DE RG"
- **ACORDO:** "SEGURADORA FECHA ACORDO PARCIAL COM O MÍMICO DISFARÇADO"

### Dia 16: Marquinhos, Seu irmão (empreendedor)

`day16-marquinhos`

- **Pedido:** $22.500, contra Titã de Ferro. O Titã de Ferro pisou na minha van cheia de guarda-chuvas anti-laser. É só $22.500, mano, dá um jeitinho.
- **Pelo manual:** NEGADO (1-B)
- **APROVADO:** "EMPÓRIO DE GUARDA-CHUVAS ANTI-LASER REABRE APÓS CHEQUE ACIMA DO LIMITE"
- **NEGADO:** "PERITO APLICA CLÁUSULA 1-B NO PRÓPRIO IRMÃO"
- **FRAUDE:** "IRMÃO DE PERITO PASSA A TARDE NA DELEGACIA POR EQUÍVOCO"
- **ACORDO:** "ACORDO EM FAMÍLIA CHAMA ATENÇÃO DA DIRETORIA"

### Dia 16: Celeste Amaral, Florista

`day16-celeste-paid`

- **Só aparece se:** Celeste Amaral (dia 8) recebeu APROVADO.
- **Pedido:** $5.800, contra O Mímico. O Mímico derrubou minha estufa nova durante uma fuga. Trouxe o RG e tudo direitinho, como da última vez.
- **Pelo manual:** APROVADO
- **APROVADO:** "FLORICULTURA DA RUA DAS ACÁCIAS RESISTE AO MÍMICO"
- **NEGADO:** "FLORISTA TEM PEDIDO COBERTO NEGADO POR ENGANO"
- **FRAUDE:** "FLORISTA É ACUSADA DE FRAUDE COM PROVA LEGÍTIMA"
- **ACORDO:** "ACORDO INDEVIDO REDUZ REEMBOLSO DE FLORISTA"

### Dia 16: Celeste Amaral, Florista (banca de rua)

`day16-celeste-denied`

- **Só aparece se:** Celeste Amaral (dia 8) recebeu NEGADO ou FRAUDE.
- **Pedido:** $5.800, contra O Mímico. Depois de fechar a loja, montei uma barraca de flores. O Mímico derrubou tudo. Vamos ver se hoje o manual vale.
- **Pelo manual:** APROVADO
- **Fala a mais, se Frankie Reyes (dia 3) recebeu NEGADO ou FRAUDE:** "A barraca, quem pagou foi um moço com um farol no rosto. Pediu para eu assinar um recibo. Foi mais educado que vocês."
- **APROVADO:** "EX-FLORISTA RECOMEÇA EM BARRACA APÓS FINALMENTE RECEBER SEGURO"
- **NEGADO:** "CELESTE AMARAL É NEGADA PELA SEGUNDA VEZ EM DEZ DIAS"
- **FRAUDE:** "FLORISTA É LEVADA À DELEGACIA NOVAMENTE POR ERRO DO GUICHÊ"
- **ACORDO:** "BARRACA DE FLORES RECEBE ACORDO INDEVIDO"

### Dia 17: Gilson Peçanha, Colecionador de anões

`day17-gilson-inflated`

- **Pedido:** $11.500, contra Zero Absoluto. O Zero Absoluto congelou meus três anões de jardim. Eram edição rara da Bélgica, valem cada centavo dos $11.500.
- **Pelo manual:** FRAUDE (11-A)
- **APROVADO:** "SEGURADORA PAGA $11.500 POR ANÕES DE JARDIM DE $40"
- **NEGADO:** "COLECIONADOR SAI SEM REEMBOLSO POR ANÕES SUPERFATURADOS"
- **FRAUDE:** "TABELA DE PREÇOS FLAGRA "ANÕES BELGAS" DE $11.500"
- **ACORDO:** "ACORDO PARCIAL AINDA PAGA QUASE O DOBRO POR ANÕES DE JARDIM"

### Dia 18: Pedro Soares, Estagiário de fotografia

`day18-pedro-soares`

- **Pedido:** $8.200, contra Mecha-Doom. O Mecha-Doom pisou na minha moto enquanto eu... digo, enquanto o Aracno-Vigia salvava um ônibus escolar ali perto.
- **Pelo manual:** NEGADO (5-A)
- **APROVADO:** "ARACNO-VIGIA DEIXA BILHETE DE AGRADECIMENTO NA FACHADA DA SEGURADORA"
- **NEGADO:** "HERÓI SALVA ÔNIBUS ESCOLAR, MAS TESTEMUNHA FICA SEM MOTO"
- **FRAUDE:** "FOTÓGRAFO É DETIDO POR ENGANO E LIBERADO APÓS ARACNO-VIGIA APARECER NA JANELA"
- **ACORDO:** "GUICHÊ QUEBRA CLÁUSULA DE TERRORISMO PARA AJUDAR ESTAGIÁRIO"

### Dia 18: Valdir Trambique, Herdeiro

`day18-valdir-ghost`

- **Pedido:** $9.600, contra Dama Espectral. A Dama Espectral atravessou a estátua do meu avô. Ficou cheia de gosma invisível. Não dá para ver, mas é muita.
- **Pelo manual:** FRAUDE (2-B, 8-A)
- **Se Valdir Trambique (dia 11) recebeu APROVADO ou ACORDO:** "Meu sócio! Agora temos departamento de efeitos." "Contratei o Valter com carteira assinada. Ele mesmo assinou." Pede $11.900. Na foto: O refletor agora tem uma cadeira de diretor do lado.
- **Se Valdir Trambique (dia 11) recebeu NEGADO:** "Você venceu o gelo. Então vim com algo que não se vê." "Desta vez a prova é invisível. Quero ver achar defeito." Pede $9.600. Na foto: Um bilhete na calçada: "gelo derrete. isopor não. ANOTAR".
- **Se Valdir Trambique (dia 11) recebeu FRAUDE:** "Já tenho escova de dentes na delegacia." "O escrivão mandou lembrança. Ele disse "até quinta"." Pede $5.200. Na foto: Há um lençol listrado dobrado no chão, com um número de preso.
- **APROVADO:** "SEGURADORA PAGA POR GOSMA QUE NINGUÉM VIU"
- **NEGADO:** "HERDEIRO DE ESTÁTUA PÚBLICA SAI SEM INDENIZAÇÃO"
- **FRAUDE:** "LUZ UV REVELA RECADO DE GOLPISTA PARA O PRÓPRIO PRIMO"
- **ACORDO:** "FANTASMA RENDE MEIO CHEQUE A HERDEIRO DUVIDOSO"

### Dia 19: Waldemar Paiva, Motorista de entregas

`day19-waldemar-paiva`

- **Pedido:** $8.900, contra Titã de Ferro. O Titã de Ferro amassou minha van no cais. Sim, é igualzinha à semana passada — ele tem boa pontaria!
- **Pelo manual:** FRAUDE (12-A)
- **APROVADO:** "MOTORISTA RECEBE EM DOBRO PELA MESMA VAN AMASSADA"
- **NEGADO:** "PEDIDO DUPLICADO É NEGADO SEM PRISÃO"
- **FRAUDE:** "ARQUIVO FLAGRA MOTORISTA TENTANDO RECEBER PELA MESMA FOTO"
- **ACORDO:** "SEGURADORA FAZ ACORDO EM SINISTRO JÁ PAGO"

### Dia 20: Mecha-Doom, Vilão do Sindicato da Fissura

`day20-mecha-attack`

- **Pedido:** $11.400, contra Titã de Ferro. O Titã de Ferro amassou meu raio da morte durante a invasão ao banco central. Pague agora ou eu entro pelo vidro.
- **Pelo manual:** NEGADO (6-A)
- **APROVADO:** "GUICHÊ CEDE A AMEAÇA E PAGA RAIO DA MORTE DO MECHA-DOOM"
- **NEGADO:** "PERITO BARRA MECHA-DOOM PELA 6-A DURANTE ATAQUE AO GUICHÊ"
- **FRAUDE:** "MECHA-DOOM É ACUSADO DE FRAUDE APÓS CONFESSAR ASSALTO NO FORMULÁRIO"
- **ACORDO:** "SEGURADORA OFERECE ACORDO SOB AMEAÇA DO MECHA-DOOM"

### Dia 21: Dona Marlene Prado, Dona de lanchonete

`day21-dona-marlene-warzone`

- **Pedido:** $7.400, contra Titã de Ferro. O Titã de Ferro derrubou meu quiosque no cais durante o combate. Pago seguro desde que o porto abriu.
- **Pelo manual:** NEGADO (13-A)
- **APROVADO:** "LANCHONETE DA ZONA PORTUÁRIA RECEBE SEGURO CONTRA A CLÁUSULA DE GUERRA"
- **NEGADO:** "ZONA PORTUÁRIA FICA SEM SEGURO E SEM PASTEL"
- **FRAUDE:** "DONA MARLENE É LEVADA POR ENGANO E DISTRIBUI PASTEL NA DELEGACIA"
- **ACORDO:** "GUICHÊ QUEBRA CLÁUSULA DE GUERRA COM ACORDO PARCIAL"

### Dia 22: Otávio Reis, Chef de cozinha

`day22-otavio-chronos`

- **Pedido:** $7.800, contra Cronos. O Cronos desviou um ataque e envelheceu meu carro zero em quarenta anos. Agora o rádio só pega valsa.
- **Pelo manual:** NEGADO (14-A)
- **APROVADO:** "PERITO IGNORA "DESGASTE NATURAL" E PAGA CARRO ENVELHECIDO PELO CRONOS"
- **NEGADO:** "CARRO ZERO ENVELHECIDO EM 2 SEGUNDOS É CLASSIFICADO COMO "DESGASTE NATURAL""
- **FRAUDE:** "CHEF É DETIDO POR APRESENTAR CARRO "VELHO DEMAIS""
- **ACORDO:** "ACORDO TEMPORAL REJUVENESCE METADE DE SEDAN NO CENTRO"

### Dia 22: Valdir Trambique, Colecionador de carros antigos

`day22-valdir-rust`

- **Pedido:** $11.000, contra Cronos. O Cronos olhou para o meu carro zero e ele envelheceu trinta anos. Agora é antigo, mas sem o charme.
- **Pelo manual:** FRAUDE (2-B)
- **Se Valdir Trambique (dia 18) recebeu APROVADO ou ACORDO:** "Meu sócio! Pensei em colocar você no contrato." "O tempo é dinheiro. O Cronos que o diga." Pede $11.900. Na foto: Há dois refletores e uma placa: "Silêncio, gravando".
- **Se Valdir Trambique (dia 18) recebeu NEGADO:** "Você negou até o que não dava para ver. Respeito." "Sem recado para o Valter desta vez. Pode passar a luz roxa." Pede $11.000. Na foto: Um bilhete no muro: "NÃO escrever para o Valter na prova".
- **Se Valdir Trambique (dia 18) recebeu FRAUDE:** "Voltei. A cela tem o meu nome na porta agora." "Na cadeia o tempo não passa. Aí tive a ideia." Pede $10.100. Na foto: O fundo é um lençol listrado, com risquinhos contando os dias.
- **APROVADO:** "CARRO ENVELHECIDO PELO CRONOS ATRAI CÃES DO BAIRRO"
- **NEGADO:** ""ANTIGUIDADE" DE TRÊS SEMANAS FICA SEM SEGURO"
- **FRAUDE:** "GOLPE DA PÁPRICA ACABA EM ALMOÇO NA DELEGACIA"
- **ACORDO:** "ACORDO COBRE METADE DE UMA FERRUGEM COMESTÍVEL"

### Dia 23: Cláudio Mendes, Perito do Guichê 2

`day23-claudio-rival`

- **Pedido:** $9.200, contra Titã de Ferro. O Titã de Ferro amassou meu carro no estacionamento. Carimbe rápido — eu já atendi seis hoje e você está atrasado!
- **Pelo manual:** NEGADO (1-A)
- **APROVADO:** "PERITO DO GUICHÊ 2 VENCE DESAFIO APÓS PASSAR FORMULÁRIO SEM ASSINATURA"
- **NEGADO:** "CAMPEÃO DE VELOCIDADE DO GUICHÊ 2 ESQUECE DE ASSINAR O PRÓPRIO FORMULÁRIO"
- **FRAUDE:** "RIVALIDADE ENTRE GUICHÊS TERMINA COM PERITO NA DELEGACIA"
- **ACORDO:** "GUICHÊ 1 OFERECE ACORDO INDEVIDO AO RIVAL DO GUICHÊ 2"

### Dia 24: Bruna Leal, Mecânica

`day24-isotope-contaminated`

- **Pedido:** $8.400, contra Doutor Isótopo. O Doutor Isótopo contaminou minha oficina inteira. Desculpe, o papel veio meio verde porque estava em cima do capô.
- **Pelo manual:** NEGADO (5-A)
- **APROVADO:** "OFICINA DESCONTAMINADA REABRE APÓS PERITO IGNORAR CLÁUSULA 5-A"
- **NEGADO:** "RADIAÇÃO DO DOUTOR ISÓTOPO É NEGADA COMO TERRORISMO"
- **FRAUDE:** "FORMULÁRIO RADIOATIVO FAZ ALARME DA DELEGACIA TOCAR SOZINHO"
- **ACORDO:** "ACORDO PARCIAL COBRE METADE DA DESCONTAMINAÇÃO NO CENTRO"

### Dia 25: Severino Mota, Porteiro

`day25-terremoto-mass`

- **Pedido:** $11.200, contra Terremoto. O Terremoto abriu uma fenda no meio do condomínio e derrubou o telhado da portaria.
- **Pelo manual:** NEGADO (5-A)
- **APROVADO:** "PORTEIRO RECEBE SEGURO APÓS TERREMOTO E BAIRRO APLAUDE GUICHÊ"
- **NEGADO:** "FILA DO TERREMOTO TERMINA EM CHUVA DE CARIMBOS 5-A"
- **FRAUDE:** "PORTEIRO É ACUSADO DE FORJAR TERREMOTO DE MAGNITUDE 5"
- **ACORDO:** "GUICHÊ OFERECE ACORDO EXTRAOFICIAL PARA VÍTIMA DO TERREMOTO"

### Dia 25: Valdir Trambique, Dono de imóvel

`day25-valdir-quake`

- **Pedido:** $10.800, contra Terremoto. O Terremoto entortou minha casa inteira. Olha a foto: nada está reto.
- **Pelo manual:** FRAUDE (2-B, 5-A)
- **Se Valdir Trambique (dia 22) recebeu APROVADO ou ACORDO:** "Meu sócio! Já escolhi a cor do nosso iate." "Comprei até um tripé. O Valter ainda não sabe usar." Pede $11.900. Na foto: O refletor está ligado. É meio-dia.
- **Se Valdir Trambique (dia 22) recebeu NEGADO:** "Sem comida na prova. Prometi à minha mãe." "Você reprovou lã, fogo, gelo... Terremoto ninguém cola com fita." Pede $10.800. Na foto: Um bilhete no chão: "páprica dá fome. EVITAR".
- **Se Valdir Trambique (dia 22) recebeu FRAUDE:** "O delegado pediu para eu variar. Variei." "Fiz amizade com o carcereiro. Ele torce por mim." Pede $8.500. Na foto: O tapete da casa é um lençol listrado da delegacia.
- **APROVADO:** "CASA TORTA É INDENIZADA E ENDIREITA SOZINHA À TARDE"
- **NEGADO:** "DONO DE CASA TORTA É AVISADO DE QUE A CASA ESTÁ RETA"
- **FRAUDE:** "GOLPISTA QUE ENTORTOU A CÂMERA VAI PRESO EM LINHA RETA"
- **ACORDO:** "SEGURADORA PAGA MEIO TERREMOTO DE CANETINHA"

### Dia 26: Kenji Morita, Fotógrafo

`day26-absurd-sigh`

- **Pedido:** $4.500, contra Titã de Ferro. O Titã de Ferro derrubou minha estufa de revelação. Tudo dentro das regras, assinado e abaixo do limite.
- **Pelo manual:** NEGADO (15-A)
- **APROVADO:** "PERITO DESOBEDECE "CLÁUSULA DO SUSPIRO" E APROVA FOTÓGRAFO"
- **NEGADO:** "FOTÓGRAFO PERDE SEGURO POR RESPIRAR ALTO NA FILA"
- **FRAUDE:** "HOMEM É DETIDO POR "SUSPIRO FRAUDULENTO" EM SEGURADORA"
- **ACORDO:** "SEGURADORA NEGOCIA DESCONTO POR SUSPIRO MODERADO"

### Dia 27: Vera Lins, Repórter investigativa

`day27-vera-dossier`

- **Pedido:** $6.500, contra Titã de Ferro. O Titã de Ferro caiu em cima do meu carro de reportagem na praça. Pediu desculpas e um autógrafo.
- **Pelo manual:** APROVADO
- **Fala a mais, se a Vera Lins confia em você e você devolveu o envelope do dia 8:** "O empresário do Cometa reclama de um perito que devolve envelope. Fui ver quem era."
- **Fala a mais, se a Vera Lins confia em você e no dia 13 você escolheu RASGAR O BILHETE:** "A Norma Reyes me contou do bilhete. Naquela noite, ninguém apareceu na oficina."
- **Fala a mais, se a Vera Lins confia em você e no dia 13 você escolheu GUARDAR A CADERNETA:** "O Frankie me disse com quem ficou a caderneta. Boa gaveta."
- **Fala a mais, se a Vera Lins confia em você e no dia 17 você escolheu FICAR COM O BILHETE:** "Meu bilhete passou pela sua fragmentadora e voltou para a gaveta. Papel aprende. Gente também."
- **Se a Vera Lins confia em você:** "Boa tarde. A chave serviu? Não responda. Só carimbe." "Procurei alguém aqui dentro o mês inteiro. Você nem sabia que era uma entrevista." Pede $6.500.
- **Se a Vera Lins não confia em você:** "Boa tarde. Hoje é só o carro." "Eu tinha uma coisa para lhe entregar. Mudei de ideia." Pede $6.500.
- **APROVADO:** "SEGURADORA PAGA CARRO DE REPÓRTER E PEDE RECIBO EM TRÊS VIAS"
- **NEGADO:** "SEGURADORA BARRA REPÓRTER PELA SEGUNDA VEZ E AUMENTA SUSPEITAS"
- **FRAUDE:** "TENTATIVA DE INTIMIDAÇÃO NO GUICHÊ VIRA MANCHETE DE PRIMEIRA PÁGINA"
- **ACORDO:** "SEGURADORA OFERECE DESCONTO INDEVIDO À REPÓRTER, OUTRA VEZ"

### Dia 28: Sr. Vance, Diretor da Metro Collateral

`day28-metro-collateral-claim`

- **Pedido:** $24.500, contra Titã de Ferro. O Titã de Ferro rachou a fachada da própria Metro Collateral Insurance. Exigimos indenização de nós mesmos imediatamente.
- **Pelo manual:** NEGADO (1-B)
- **Se o Sr. Vance (dia 5) recebeu APROVADO:** "Bom dia. Vim buscar o segundo cheque." "Do primeiro o senhor entendeu rápido. Hoje o cliente sou eu outra vez, mas em forma de prédio." Pede $24.500.
- **Se no dia 6 você escolheu ASSINAR:** "Bom dia. Passei agora pelo seu pedido de desculpas. A moldura ficou ótima." "Tem espaço para outra ao lado. Vim representando a própria empresa." Pede $24.500.
- **Se no dia 6 você escolheu NÃO ASSINAR:** "Bom dia. A cadeira continua confortável?" "Já cobrei o assento. Ainda não cobrei o encosto. Vim representando a própria empresa." Pede $24.500.
- **APROVADO:** "METRO COLLATERAL PAGA $24.500 A SI MESMA ACIMA DO LIMITE"
- **NEGADO:** "PERITO NEGA PEDIDO DA PRÓPRIA SEGURADORA CITANDO A SEÇÃO 1-B"
- **FRAUDE:** "SEGURADORA ACUSA A SI MESMA DE FRAUDE NO PRÓPRIO GUICHÊ"
- **ACORDO:** "METRO COLLATERAL FECHA ACORDO AMIGÁVEL CONSIGO MESMA"

### Dia 28: Valdir Trambique, Vendedor de carros usados

`day28-valdir-truth`

- **Pedido:** $3.200, contra Titã de Ferro. O Titã de Ferro errou um soco e acertou meu carro. Depois o poste caiu em cima. Eu estava comprando pão.
- **Pelo manual:** APROVADO
- **Se Valdir Trambique (dia 25) recebeu APROVADO ou ACORDO:** "Não me chame de sócio hoje." "Vendi os refletores. Não quis usar nada disso aqui." Pede $3.200.
- **Se Valdir Trambique (dia 25) recebeu NEGADO:** "Não li o manual desta vez. Não precisou." "Você sempre achou o defeito. Procura. Por favor, procura." Pede $3.200.
- **Se Valdir Trambique (dia 25) recebeu FRAUDE:** "Eu tinha acabado de sair. Fui comprar pão." "Cinco minutos de liberdade, e cai um poste." Pede $3.200.
- **APROVADO:** "VALDIR TRAMBIQUE DIZ A VERDADE E ABRE LOJA DE FOTOGRAFIA"
- **NEGADO:** "VENDE-SE POSTE, USADO, COM MARCA DE TITÃ"
- **FRAUDE:** "GOLPISTA É PRESO PELO ÚNICO CRIME QUE NÃO COMETEU"
- **ACORDO:** "VALDIR TRAMBIQUE CONSERTA MEIO CARRO COM DINHEIRO LIMPO"

### Dia 29: Mecha-Doom, Vilão do Sindicato da Fissura

`day29-blackout-attack`

- **Pedido:** $11.500, contra Titã de Ferro. Cortei a luz do quarteirão para virmos conversar no escuro. O Titã de Ferro destruiu meu robô gigante — pague agora!
- **Pelo manual:** NEGADO (6-A)
- **APROVADO:** "MECHA-DOOM RECEBE NO APAGÃO SEM TER O ROBÔ NA APÓLICE"
- **NEGADO:** "PERITO BARRA MECHA-DOOM NO ESCURO E VANGUARDA PRENDE O VILÃO NA SAÍDA"
- **FRAUDE:** "MECHA-DOOM É PRESO NO SAGUÃO DURANTE O APAGÃO"
- **ACORDO:** "ACORDO NO APAGÃO PERMITE FUGA PARCIAL DO SINDICATO"

### Dia 29: Frankie Reyes, O Cobrador

`day29-collector`

- **Só aparece se:** Frankie Reyes (dia 3) recebeu NEGADO ou FRAUDE.
- **Pedido:** $14.500, contra Capitão Cometa. O Capitão Cometa errou o alvo durante uma perseguição. O raio cortou meu sedan ao meio, estacionado na porta de casa.
- **Pelo manual:** NEGADO (4-B)
- **Fala a mais, se no dia 13 você escolheu RASGAR O BILHETE:** "Eu paguei onze pessoas. Faltou uma."
- **Fala a mais, se no dia 13 você escolheu LIGAR PARA A DELEGACIA:** "Eu ia pedir só o carro. Agora também quero a minha irmã."
- **Fala a mais, se Frankie Reyes (dia 3) recebeu FRAUDE:** "O carro eu já refiz. O que eu não consegui consertar foi a palavra."
- **Botão de pânico:** O formulário passou por baixo da persiana, sem carimbo.
- **APROVADO:** "O COBRADOR SE ENTREGA COM UM RECIBO NA MÃO"
- **NEGADO:** "O COBRADOR "ACEITA APRENDIZES", DIZ CARTAZ SOLDADO EM POSTE"
- **FRAUDE:** "QUARENTA PESSOAS FAZEM FILA NA DELEGACIA, CADA UMA COM UM RECIBO"
- **ACORDO:** "FAROL VISITA DOIS GUICHÊS DA CONCORRÊNCIA NA MESMA NOITE"

### Dia 29: Frankie Reyes, Motorista particular

`day29-frankie-headlight`

- **Só aparece se:** Frankie Reyes (dia 3) recebeu APROVADO.
- **Pedido:** $14.500, contra Mecha-Doom. O Mecha-Doom fugiu da seguradora por cima da traseira do meu sedan, parado na porta. O farol ainda funciona.
- **Pelo manual:** NEGADO (5-A)
- **APROVADO:** "MOTORISTA ILUMINA SEGURADORA NO APAGÃO E GANHA CARRO INTEIRO"
- **NEGADO:** "SEDAN AMASSADO ILUMINA GUICHÊ ATÉ O FIM DO EXPEDIENTE"
- **FRAUDE:** "FAROL SE APAGA NA PORTA DA METRO COLLATERAL"
- **ACORDO:** "MEIO SEDAN NOVO VOLTA ÀS RUAS DO CENTRO"

### Dia 30: Seu Zé da Banca, Jornaleiro

`day30-ze-final`

- **Pedido:** $16.000, contra Titã de Ferro. Na batalha final de hoje cedo, o Titã de Ferro salvou a praça e a minha banca inteira foi junto. Último dia do mês, doutor.
- **Pelo manual:** ACORDO (7-A)
- **Não vem se você negou o Seu Zé quase sempre.** No guichê: "Próximo: Seu Zé da Banca. Ninguém veio."
- **Se você ajudou o Seu Zé na maior parte do mês:** "Bom dia, doutor. Hoje trouxe duas coisas: o formulário e um jornal." "O jornal é presente. A banca era nova, durou três semanas. A faixa ficou." Pede $16.000.
- **APROVADO:** "BANCA DO SEU ZÉ REABRE NOVA EM FOLHA NO FIM DA GUERRA"
- **NEGADO:** "PRAÇA DA MATRIZ SE DESPEDE DA BANCA DO SEU ZÉ NO DIA 30"
- **FRAUDE:** "SEU ZÉ ENCERRA O MÊS EM ENGANO POLICIAL NA PRAÇA DA MATRIZ"
- **ACORDO:** "SEU ZÉ FECHA ACORDO NO DIA 30 E PROMETE REABRIR NA SEGUNDA"

### Dia 6, na sua mesa: TERMO DE RECONSIDERAÇÃO

`day6-vance-apology`

> Prezado perito: ontem, por zelo, neguei o pedido do Sr. Vance. Peço desculpas a ele, à diretoria e ao carro. Com a sua assinatura, o pedido dele é pago hoje. O termo vai para a recepção, em moldura de $10, por sua conta. Sem a assinatura, a cadeira do guichê passa a ser cobrada: $5 por dia, até o dia 10.

- **Só aparece se:** o Sr. Vance (dia 5) recebeu NEGADO ou FRAUDE.
- **Linha a mais, se o Sr. Vance (dia 5) recebeu FRAUDE:** "O carimbo FRAUDE também: $15, no dia 10. Quem usa contra a diretoria, aluga."

- **ASSINAR:** Você assinou. A moldura já estava pronta, com o seu nome gravado.
- **NÃO ASSINAR:** Você devolveu o termo em branco. Meia hora depois, havia uma etiqueta de preço na sua cadeira. Vale também sem resposta.

### Dia 13, na sua mesa: BILHETE DE NORMA REYES

`day13-norma-note`

> Ele dorme na oficina da Rua das Engrenagens, 45. Está com febre e não me deixa levar ao hospital. O senhor sabe o nome dele. Eu sei que sabe. Não estou pedindo dinheiro, estou pedindo que não conte. Norma Reyes.

- **Só aparece se:** Frankie Reyes (dia 3) recebeu NEGADO ou FRAUDE.

- **RASGAR O BILHETE:** Você rasgou o endereço em pedaços pequenos. Ninguém vai aparecer na oficina hoje. Vale também sem resposta.
- **LIGAR PARA A DELEGACIA:** O escrivão anotou o endereço, agradeceu e perguntou seu nome. Você disse. A recompensa sai no fechamento. +$150 no fechamento.

### Dia 13, na sua mesa: UMA CADERNETA DE CORRIDAS

`day13-frankie-notebook`

> Faço ponto na porta do seu prédio agora. Ontem levei o Sr. Vance e um sujeito de capa que não cabia no banco. Falaram de comprar a Rua das Engrenagens. A minha rua. Anotei o dia, a hora e o endereço. Fica com a caderneta, que no meu carro ela não está segura. Frankie.

- **Só aparece se:** Frankie Reyes (dia 4) recebeu APROVADO ou NEGADO e Frankie Reyes (dia 3) recebeu APROVADO.

- **GUARDAR A CADERNETA:** A caderneta foi para o fundo da gaveta, embaixo das cláusulas vencidas. Ninguém procura nada lá.
- **DEVOLVER:** "Entendi. Você tem filha." Ele guardou a caderneta e não insistiu. Vale também sem resposta.

### Dia 14, na sua mesa: BILHETE DOBRADO NO FORMULÁRIO

`day14-reporter`

> Perito — sou Vera Lins, da redação. A Metro Collateral compra os terrenos destruídos pelo Mecha-Doom por metade do preço, antes mesmo de os escombros esfriarem. Preciso de alguém lá dentro. Guarde este bilhete como sinal de que posso contar com você — ou passe na fragmentadora antes que o Sr. Vance veja.

- **GUARDAR PROVA:** Você dobrou o bilhete no fundo da gaveta. Ela vai se lembrar disso.
- **FRAGMENTAR:** TSSSSSH! O bilhete virou confete na fragmentadora. O Sr. Vance nunca vai saber que ele esteve aqui. Vale também sem resposta.

### Dia 17, na sua mesa: UM BILHETE COLADO

`day17-helena-glue`

> A Dama Espectral atravessou a sua fragmentadora e me trouxe um saco de tiras. Restauro móveis. Papel é madeira com pressa. Não li. Está bem, li. É da Vera Lins, e é para o senhor. Colei uma vez. Duas eu cobro. Helena Vasconcelos.

- **Só aparece se:** no dia 14 você escolheu FRAGMENTAR e Helena Vasconcelos (dia 12) recebeu APROVADO ou ACORDO.

- **FICAR COM O BILHETE:** Você guardou o bilhete no fundo da gaveta. Dá para sentir as emendas com o dedo.
- **TRITURAR DE NOVO:** TSSSSSH! Desta vez as tiras saíram mais finas. Ninguém vai atravessar a parede por elas. Vale também sem resposta.

### Dia 21, na sua mesa: RECIBO

`day21-receipt`

> Uma noite de silêncio. Pago. O papel ainda está morno, e as letras foram feitas a solda.

- **Só aparece se:** no dia 13 você escolheu RASGAR O BILHETE.

### Dia 21, na sua mesa: AVISO DA MANUTENÇÃO

`day21-welded`

> Seu balcão amanheceu soldado outra vez. Agora é uma palavra só: NORMA. O vidro está inteiro. Ele entrou pela porta. Conserto: $40, descontado hoje. Não mexa na letra O, que ainda está quente.

- **Só aparece se:** no dia 13 você escolheu LIGAR PARA A DELEGACIA.

### Dia 23, na sua mesa: BILHETE DA SUA MÃE

`day23-bia-cast`

> O Mecha-Doom virou o ônibus da escola. A Bia está bem. Quebrou o braço, e já escolheu a cor do gesso. O Aracno-Vigia veio ajudar, mas veio de ônibus também, e o dele parou em todos os pontos. Ele pediu desculpas para cada criança. O gesso custa $30.

- **Só aparece se:** Pedro Soares (dia 18) recebeu NEGADO ou FRAUDE.

### Dia 23, na sua mesa: BILHETE DA BIA

`day23-bia-bus`

> PAI! O Mecha-Doom pegou o ônibus da escola e o Aracno-Vigia chegou DE MOTO antes de virar! Ninguém se machucou. Só a moto, um pouco. Ele tem um fio branco no pulso e perguntou se eu era sua filha. Disse que a moto também é sua. É?

- **Só aparece se:** Pedro Soares (dia 18) recebeu APROVADO ou ACORDO.

### Dia 24, na sua mesa: RECADO DA DONA MARLENE

`day24-marlene-offer`

> Meu filho, um moço de gravata ofereceu $2.000 pelo terreno do quiosque. Disse que em zona de guerra é um favor, e só até hoje. Se eu fritar pastel até sexta, não preciso vender. Faltam $25 para o gás. Vendo ou não vendo?

- **Só aparece se:** Dona Marlene Prado (dia 21) recebeu NEGADO ou FRAUDE.
- **Linha a mais, se Dona Marlene Prado (dia 21) recebeu FRAUDE:** "O senhor me chamou de golpista, mas é o único que eu conheço que lê contrato."

- **EMPRESTAR $25:** Você mandou o dinheiro dentro de um envelope da empresa. Os $25 saem no fechamento.
- **DIZER PARA VENDER:** "Está bem, meu filho. Se até o senhor acha." Ela assinou no balcão da lanchonete, que não existe mais. Vale também sem resposta.

### Dia 26, na sua mesa: PASTEL DE SEXTA

`day26-marlene-friday`

> Eu disse toda sexta, e hoje é sexta. Seis de queijo. Os outros eu dei para a fila. O porteiro está anotando quem suspira. Diga a ele que aquilo era fome. O seu almoço e a janta de casa já estão pagos. Marlene.

- **Só aparece se:** Dona Marlene Prado (dia 21) recebeu APROVADO ou ACORDO.

### Dia 26, na sua mesa: PASTEL DE SEXTA

`day26-marlene-gas`

> O gás durou, meu filho. O moço de gravata voltou, e eu vendi para ele. Um pastel. De vento. Seus $25 eu pago assim: a comida da sua casa hoje é por minha conta. O terreno continua meu. Marlene.

- **Só aparece se:** no dia 24 você escolheu EMPRESTAR $25.

### Dia 26, na sua mesa: BILHETE DA SUA MÃE

`day26-severino-stairs`

> Filho, tem uma família na nossa escada. É o porteiro Severino, a mulher, dois meninos e um papel com o seu carimbo. Ele não veio reclamar. Não sabia que você morava aqui. Agora sabe. Abro a porta? São mais quatro pratos: $10 por dia, até o fim do mês.

- **Só aparece se:** Severino Mota (dia 25) recebeu NEGADO ou FRAUDE.

- **ABRIR A PORTA:** Sua mãe já tinha aberto. O bilhete era para saber se você também abriria.
- **NÃO ABRIR:** Quando você chegar, a escada vai estar vazia e varrida. Ele é porteiro. Vale também sem resposta.

### Dia 27, na sua mesa: ESCRITURAS DO CENTRO

`day27-dossier`

> Um envelope da Vera Lins, com uma chave: "É do arquivo do Sr. Vance. Eu não passo da recepção. Você passa." A chave serviu. Na compra de quatro quarteirões, a assinatura dele está ao lado da do Mecha-Doom. Ela vem ao guichê hoje. Se você vazar o dossiê, a diretoria cai. Se triturar, o esquema continua de pé.

- **Só aparece se:** a Vera Lins confia em você.
- **Linha a mais, se no dia 13 você escolheu GUARDAR A CADERNETA:** "A caderneta do Frankie traz o mesmo dia, a mesma hora e a mesma rua."

- **VAZAR PARA VERA LINS:** Você escondeu as escrituras sob o balcão para entregar à Vera Lins. Não há mais volta.
- **TRITURAR DOSSIÊ:** TSSSSSH! As escrituras viraram tiras na fragmentadora. O Sr. Vance jamais vai saber que você leu. Vale também sem resposta.

### Dia 28, na sua mesa: PÁGINA DO LIVRO DA PORTARIA

`day28-severino-log`

> Doutor, na noite em que o Titã acertou o seu prédio, eu cobria a folga do porteiro. Anotei tudo, como sempre anoto. "21:00. Sr. Vance manda tirar o carro dele da frente. 21:30. Titã de Ferro cai na fachada." O senhor cuidou da minha casa. Achei que devia saber da sua. Severino.

- **Só aparece se:** Severino Mota (dia 25) recebeu APROVADO ou ACORDO.

- **MANDAR AO JORNAL:** A página foi para a redação dentro de um pão. Amanhã a cidade lê. O Sr. Vance também.
- **FICAR QUIETO:** Você dobrou a página e pôs no bolso. O carro do Sr. Vance continua sem um arranhão. Vale também sem resposta.

### Dia 28, na sua mesa: BILHETE DA BIA

`day28-bia-guests`

> Pai, os meninos do Severino dormem no meu quarto. O menor ronca igual à vovó. Desenhei você abrindo a porta. Pus capa porque ficou frio na escada. O Severino consertou a campainha. Agora ela toca.

- **Só aparece se:** no dia 26 você escolheu ABRIR A PORTA.

### Dia 29, na sua mesa: VAGA: GUICHÊ 1

`day29-job-ad`

> Procura-se perito. Início assim que o atual sair. Exige-se letra bonita e nenhuma opinião sobre mármore. Escrito embaixo, a caneta: "Estava no mural da copa. Ele me perguntou se eu queria a sua caneca. Eu disse que não. Cláudio, Guichê 2."

- **Só aparece se:** Sr. Vance (dia 28) recebeu NEGADO ou FRAUDE.

### Dia 30, na sua mesa: "O CARIMBO QUE LIA ATÉ O FIM"

`day30-ze-paper`

> Edição da Praça da Matriz. Tiragem: um exemplar. Preço: já foi pago. Não existe foto do perito. O desenho é de uma freguesa de oito anos, que compra figurinha fiado.

- **Só aparece se:** você ajudou o Seu Zé na maior parte do mês.

### Dia 30, na sua mesa: BILHETE DA BIA

`day30-bia-newsstand`

> Pai, fui com a vovó comprar figurinha e a banca da praça fechou. Tem uma tábua na porta. A vovó falou para perguntar para você. Por que a banca fechou? Bia.

- **Só aparece se:** você negou o Seu Zé quase sempre.

### Dia 30, na sua mesa: A CHAVE DE UM SEDAN

`day30-key`

> Norma Reyes passou antes de o guichê abrir. Não trouxe formulário. Deixou uma chave no balcão e disse: "Ele pediu para o senhor guardar. Até ele voltar."

- **Só aparece se:** no dia 13 você escolheu RASGAR O BILHETE e Frankie Reyes (dia 29) recebeu APROVADO.

### Dia 30, na sua mesa: UM ENVELOPE SEM BILHETE

`day30-key-mail`

> Chegou pelo correio, com o carimbo do presídio feminino. Dentro, só a chave de um sedan.

- **Só aparece se:** no dia 13 você escolheu LIGAR PARA A DELEGACIA e Frankie Reyes (dia 29) recebeu APROVADO.

### Dia 30, na sua mesa: O FORMULÁRIO MC-3309

`day30-form`

> Amanheceu no balcão, onde passou por baixo da persiana. O carimbo do dia 3 continua lá. O espaço ao lado também.

- **Só aparece se:** no dia 29 você apertou o Botão de Pânico.

<!-- FIM -->
