# Mecânicas do jogo

Lista de tudo o que existe no jogo **hoje**, para consultar e pedir mudanças. Para pedir, cite o número: "mude a 3.2".

- Atualize este arquivo na mesma tarefa que mudar, criar ou tirar uma mecânica (regra em `AGENTS.md`).
- A história fica em `docs/HISTORIA.md`. O design original, com o que ainda não foi feito, em `docs/GDD.md`.
- Última atualização: 21/12/2026.

## 1. Ciclo do dia

| Nº | Mecânica | Como funciona |
| --- | --- | --- |
| 1.1 | Manhã | Jornal da Cidade (efeitos de ontem), memorando do Sr. Vance com as cláusulas novas e, em alguns dias, um bilhete de casa. |
| 1.2 | Turno | Das 09:00 às 17:00, em **8 minutos reais**. O relógio começa quando o primeiro cliente é chamado. |
| 1.3 | Fim do turno | Às 17:00 ninguém novo entra. Quem está no guichê ainda é atendido. |
| 1.4 | Fechamento | Soma os ganhos, desconta multas e contas. Contas opcionais podem ser desmarcadas. |
| 1.5 | Loja | Abre à noite, a partir do dia 4. |
| 1.6 | Campanha | 30 dias, de 14/03/1994 a 12/04/1994. |

## 2. Atendimento

| Nº | Mecânica | Como funciona |
| --- | --- | --- |
| 2.1 | Fila sem fim | Atenda quantos conseguir. Clientes sorteados entram entre os da história, que têm hora marcada. |
| 2.2 | Clientes que voltam | Rostos novos vêm primeiro. Depois os antigos voltam e lembram de você, inclusive quem foi preso. |
| 2.3 | Falas automáticas | O cliente fala sozinho, em balões curtos, e a fala anterior some. Clicar no balão apressa. Na pausa, ele se cala, e depois continua de onde parou. |
| 2.4 | Transcrição | O microfone do balcão mostra tudo o que foi dito. As luzes dele acendem enquanto há cliente para julgar. |
| 2.5 | Depoimento | Cada cliente sorteado afirma 3 fatos do formulário: data, hora, bairro, endereço, causador ou valor. **Um em cada três clientes erra um deles.** Honesto e golpista erram igual. |
| 2.6 | Contestar a fala | Pagar (APROVADO ou ACORDO) sem apontar a fala errada conta como erro. Apontada, o cliente corrige e o caso segue normal. Para negar ou acusar de fraude não é preciso contestar. |
| 2.7 | Modo Inspecionar | O botão INSPECIONAR, no canto da mesa, deixa apontar duas coisas que não batem. O perito pergunta e o cliente responde. Vale para falas, formulário, foto, manual, catálogo, mapa, telefone, RG, rosto, apólice, tabela e arquivo. Errar não custa nada, só tempo. Esc cancela. |
| 2.8 | Feições | NEGADO deixa o cliente triste e FRAUDE, zangado. APROVADO e ACORDO mantêm o rosto de chegada. |
| 2.9 | Papéis na mesa | Arraste e empilhe os documentos. Os do cliente voltam para ele antes do próximo. |
| 2.10 | Balcão | À esquerda da mesa. Em cima, os papéis que o cliente deixou. Nos vãos, mapa, microfone e manual. Na prateleira, interfone, café, lupa e catálogo. Clique ou puxe para usar; solte sobre o balcão, ou clique no lugar vazio, para guardar. O nome aparece ao passar o mouse, e o que é novo no dia pisca até o primeiro uso. |
| 2.11 | Chegada e saída | O cliente atendido sai andando do guichê, e só então o próximo entra. Ele deixa os papéis e começa a falar ao chegar ao vidro. |
| 2.12 | Cliente da história que lembra | O último carimbo muda a próxima visita: fala de chegada, valor, roupa e um detalhe da foto. Hoje, o Valdir (dias 5 a 28), a Celeste (dia 16) e o Frankie (dia 29). |
| 2.13 | Papéis que chegam sozinhos | Bilhetes da história caem na mesa, na abertura ou no meio do turno, e ficam até serem guardados. Alguns pedem uma escolha (dias 6, 13, 14, 17, 24, 26, 27 e 28). Sem resposta até o fechamento, vale uma escolha padrão. |
| 2.14 | Formulário já carimbado | No dia 29, o papel do Cobrador ainda traz, apagado, o carimbo que você deu no dia 3. |
| 2.15 | Confiança da Vera Lins | Conta quatro sinais, dos dias 8, 13 e 14, e nunca aparece na tela. Com três, o dossiê do dia 27 chega. Sem ele, não há final Denunciante. |

## 3. Carimbos

| Nº | Carimbo | Desde | Quando usar |
| --- | --- | --- | --- |
| 3.1 | APROVADO | Dia 1 | Nenhuma cláusula violada. |
| 3.2 | NEGADO | Dia 1 | Alguma cláusula de negação violada. É preciso escolher a cláusula certa. |
| 3.3 | FRAUDE | Dia 2 | Má-fé: prova fabricada, documento falso, valor inflado, pedido repetido, ocorrência inventada. |
| 3.4 | ACORDO | Dia 10 | Pedido coberto acima de $12.000. Oferece 30%, 40% ou 50%. |
| 3.5 | Prioridade | | Se houver mais de um problema: FRAUDE vence NEGADO, que vence ACORDO. Pedido barrado por uma cláusula de NEGADO não se nega pela 7-A. |
| 3.6 | Prévia | Dia 1 | Com o carimbo na mão, a marca aparece clara no lugar em que vai ficar. |
| 3.7 | Aviso de erro | Dia 1 | O bilhete do Sr. Vance só chega quando o próximo cliente é chamado, ou no fechamento, para o último do dia. Até lá, cota, eficiência, alarme e polícia não revelam se o carimbo estava certo. |
| 3.8 | Carimbo definitivo | Dia 1 | Carimbado, não dá para trocar. NEGADO e ACORDO ainda podem ser cancelados antes de escolher a cláusula ou a porcentagem. |

## 4. Cláusulas do manual

| Cláusula | Desde | Regra | Carimbo |
| --- | --- | --- | --- |
| 0-A | Dia 1 | Fala do cliente diferente do formulário (data, horário, bairro, endereço, causador ou valor) | Nenhum: contestar antes de pagar |
| 1-A | Dia 1 | Formulário sem assinatura | NEGADO |
| 1-B | Dia 1 | Valor acima de $20.000 | NEGADO |
| 2-A | Dia 2 | Dano verdadeiro, mas de outro super | NEGADO |
| 2-B | Dia 2 | Prova fabricada na foto | FRAUDE |
| 3-A | Dia 3 | Local, data ou horário fora do Mapa de Incidentes | FRAUDE |
| 3-B | Dia 11 | Dano verdadeiro do Voltagem fora do Mapa de Incidentes. Vale no lugar da 3-A | NEGADO |
| 4-B | Dia 3 | Raio laser abaixo de $15.000 | NEGADO |
| 5-A | Dia 4 | Ataque do Sindicato da Fissura (terrorismo) | NEGADO |
| 6-A | Dia 7 | Vilão com bem não declarado, ou ferido durante um crime | NEGADO |
| 7-A | Dia 10 | Pedido coberto acima de $12.000 e até $20.000 | ACORDO |
| 8-A | Dia 12 | Dano da Dama Espectral, que não tem registro | NEGADO |
| 9-A | Dia 13 | B.O. que a delegacia não confirma | FRAUDE |
| 10-A | Dia 15 | RG de outra pessoa | FRAUDE |
| 11-A | Dia 17 | Valor acima do teto da Tabela de Preços | FRAUDE |
| 12-A | Dia 19 | Apólice que já foi paga | FRAUDE |
| 13-A | Dia 21 | Bairro em zona de guerra | NEGADO |
| 14-A | Dia 22 | Envelhecimento do Cronos abaixo de $10.000 | NEGADO |
| 15-A | Só dia 26 | Cliente que suspirou na fila | NEGADO |
| P-1 | Plantão da TV | Herói com a licença suspensa no dia | NEGADO |

## 5. Ferramentas da mesa

| Nº | Ferramenta | Desde | Para que serve |
| --- | --- | --- | --- |
| 5.1 | Formulário | Dia 1 | Segurado, apólice, data, valor, local, causador, relato e assinatura. |
| 5.2 | Manual | Dia 1 | Uma página por cláusula, com abas. |
| 5.3 | Interfone | Dia 1 | Chama o próximo cliente. |
| 5.4 | Foto (Polaroid) e Lupa | Dia 2 | A lupa descreve cada detalhe do dano. Toda foto que cita o Ácido Vivo, verdadeira ou forjada, chega com uma mancha de ácido num canto. Ela nunca cobre um detalhe e não prova nada. |
| 5.5 | Catálogo de supers | Dia 2 | Marcas, equipe e tipo de dano de cada super. Começa com quatro e chega a dezesseis: Titã de Ferro (dia 4), Piro-Maníaco (5), Voltagem (11), Dama Espectral (12), Fênix Urbana (14), O Mímico (15), Mestra das Sombras (16), Ácido Vivo (19), Cronos (22), Doutor Isótopo (24) e Terremoto (25). O Cobrador entra no dia 5, só se existir. Nomes longos ficam com letra menor. |
| 5.6 | Mapa de Incidentes | Dia 3 | O que aconteceu em cada bairro, com data, hora e super. |
| 5.7 | Apólice de vilão | Dia 7 | Bens declarados e atividade na hora, grampeados no formulário. |
| 5.8 | Luz UV | Dia 12 | Luminária no fundo da mesa. Mostra marcas invisíveis, como ectoplasma e radiação. |
| 5.9 | Telefone Interno | Dia 13 | Telefone de disco no fundo da mesa. Confirma o B.O. com a delegacia. |
| 5.10 | Carteira de Identidade (RG) | Dia 15 | Nome e foto para comparar com quem está no guichê. |
| 5.11 | Tabela de Preços | Dia 17 | Folha num suporte de latão. Teto de valor de cada bem. Dá para puxar e devolver. |
| 5.12 | Arquivo de Sinistros | Dia 19 | Caixa de fichas no fundo da mesa. Apólices que já foram pagas. Dá para puxar e devolver. |
| 5.13 | Botão de Pânico | Dias 20 e 29 | Baixa a persiana de aço, só antes do carimbo. Com o Mecha-Doom, o atendimento segue pela fresta e o relógio pula uma hora. Sem a persiana, negar, acusar ou fazer acordo com ele custa o conserto do balcão ($25, dia 20) ou um curativo ($20, dia 29); o vidro blindado evita os dois. Com O Cobrador, no dia 29, encerra a visita: o formulário fica sem carimbo, não conta como acerto nem como erro, e volta no dia 30. |

## 6. Sala e clima

| Nº | Mecânica | Como funciona |
| --- | --- | --- |
| 6.1 | Relógio | A hora em número, na barra do topo. Amarelo no normal, azul com café, vermelho a partir das 16:30. |
| 6.2 | Anoitecer | A rua escurece a partir das 13:00 e as janelas dos prédios acendem. |
| 6.3 | Janela | Fila na calçada, viatura quando um golpista é flagrado e a placa que alguém quebra todo dia. Só cenário. |
| 6.4 | Plantão da TV | Do dia 3 em diante, um por dia entre 11:00 e 14:00. Muda uma regra até o fim do turno, a partir do cliente seguinte. |
| 6.5 | Apagão | No dia 29 a sala fica escura e a luz segue o cursor. No fim da tarde, o farol do Frankie ilumina o guichê, e pode ficar aceso ou apagar conforme o carimbo. |
| 6.6 | Mural | Calendário, recado do chefe e o desenho da Bia, que muda conforme a família. |
| 6.7 | Placa da rua | Diz "NÃO QUEBRE". Cada dia ganha um reforço novo e é quebrada por um super diferente, com o segundo cliente no guichê. Passar o mouse conta o que tentaram ou o que aconteceu. Só cenário. |
| 6.8 | Guichê vazio | No dia 30, quem negou o Seu Zé quase sempre o chama e ninguém vem. Não conta como acerto nem como erro: basta chamar o próximo. |
| 6.9 | A rua na última noite | Depois das contas do dia 30, a janela mostra quem você ajudou no mês. APAGAR A LUZ leva ao final. |

Tipos de plantão: licença de um herói suspensa (P-1), 4-B suspensa, limite da 1-B reduzido para $12.000 (dia 5), ataque novo no mapa, ataque do Cometa apagado do mapa (dia 9) e zona de guerra que muda de bairro (dia 22 em diante).

### Placa da rua, dia a dia

| Dia | Reforço | Como termina |
| --- | --- | --- |
| 1 | Placa nova. Agora ninguém quebra. | O Aracno-Vigia fez a curva. A placa não. |
| 2 | Parafusos novos. Os bons. | O Capitão Cometa cortou o poste. Os parafusos estão ótimos. |
| 3 | Corrente e cadeado. | O Zero Absoluto esfarelou a placa. O cadeado continua trancado. |
| 4 | Poste três vezes mais grosso. | O Titã de Ferro só queria se encostar um pouco. |
| 5 | Escoras de madeira de lei. | O Piro-Maníaco agradece a lenha. |
| 6 | Base de concreto armado. | O robô do Mecha-Doom pisou e nem percebeu. |
| 7 | Mola na base: bateu, voltou. | Voltou no Titã de Ferro. Depois foi embora. |
| 8 | Cartaz de fã, para o Cometa ter pena. | O Capitão Cometa deu autógrafo. Com os olhos. |
| 9 | Cerquinha branca em volta. | O Aracno-Vigia levou a placa, a cerca e a raiz. |
| 10 | Guarda-sol contra destroços. | O Titã de Ferro jogou um carro. O guarda-sol passa bem. |
| 11 | Câmera de segurança 24 horas. | A câmera filmou tudo. O Piro-Maníaco pediu uma cópia. |
| 12 | Tinta neon, para ninguém esbarrar. | A Dama Espectral atravessou a placa. A placa também passou para o outro lado. |
| 13 | Alarme de última geração. | O Zero Absoluto congelou o barulho. A placa foi junto. |
| 14 | Uma placa reserva logo atrás. | A serra do Mecha-Doom fez as duas pelo preço de uma. |
| 15 | Policial de papelão de plantão. | A placa era o Mímico. O policial não desconfiou. |
| 16 | Colchões em volta, contra impacto. | O Titã de Ferro tirou um cochilo. |
| 17 | Caixa de vidro à prova de balas. | O raio do Cometa entrou e não achou a saída. O vidro está intacto. |
| 18 | Base magnética. Não sai do lugar. | O Mecha-Doom é de ferro. Ninguém tinha pensado nisso. |
| 19 | Âncora de navio. | O Aracno-Vigia fez um estilingue. A âncora ficou. |
| 20 | Chapas de aço de cofre. | O Piro-Maníaco estreou o lança-chamas. |
| 21 | Sacos de areia, padrão zona de guerra. | A bomba do Mecha-Doom veio devagar. Sobrou um saco. |
| 22 | Esculpida em pedra. Dura mil anos. | O Cronos fez os mil anos passarem em dois segundos. |
| 23 | Balões, para ficar fora do alcance. | O Capitão Cometa adora tiro ao alvo. |
| 24 | Placa de chumbo, contra radiação. | O Doutor Isótopo deu pernas à placa. Ela pediu demissão. |
| 25 | Amortecedores contra terremoto. | Funcionaram. O Terremoto afundou a placa perfeitamente nivelada. |
| 26 | Toda a cola da cidade. | A Dama Espectral suspirou na calçada. |
| 27 | Uma tonelada de concreto. | O Titã de Ferro procurava um haltere. |
| 28 | Robô-guarda com mira automática. | O Mecha-Doom trocou o alvo do robô. |
| 29 | Luzinhas, para ser vista no apagão. | O Piro-Maníaco achou que era festa e trouxe os fogos. |
| 30 | O pessoal da manutenção desistiu. | Ninguém quis quebrar. Ela caiu sozinha. |

## 7. Dinheiro

| Nº | Item | Valor |
| --- | --- | --- |
| 7.1 | Saldo inicial | $80 |
| 7.2 | Acerto até a cota | $11 |
| 7.3 | Acerto além da cota | $1 |
| 7.4 | Bônus por cumprir a cota | $35 |
| 7.5 | Bônus por fraude flagrada | $15, só nas 2 primeiras do dia |
| 7.6 | Bônus por acordo de 30% | $5 |
| 7.7 | Multa por erro | $10. O primeiro erro do dia é só aviso. |
| 7.8 | Dia de auditoria | Todo erro é multado, inclusive o primeiro. Dia 11 sempre, dia 9 se o suborno for descoberto e dia 29 se você barrou o Sr. Vance no dia 28 ou mandou a página da portaria ao jornal. |
| 7.9 | Cota | 5 acertos nos dias 1 a 3, e 6 do dia 4 em diante |
| 7.10 | Aluguel e comida | $40 e $20 por dia. A comida pode ser desmarcada: o turno seguinte começa às 10:00. Dois dias seguidos sem comer, e o fechamento do dia seguinte cobra o médico ($40), porque você desmaiou no guichê. Com a terapia pulada também, vale o atraso maior. |
| 7.11 | Transporte | $20 por dia, do dia 4 em diante |
| 7.12 | Seguro residencial | $35 a cada 3 dias, opcional. Muda só uma notícia no final. |
| 7.13 | Dinheiro da história | Recompensa de $150 por entregar O Cobrador (dia 13) e conserto de $40 depois disso (dia 21, nem o vidro blindado evita). O Frankie amigo paga o transporte do dia 25. Quem barra o Sr. Vance no dia 5 paga $10 pela moldura do pedido de desculpas ou, se não assinar, $5 por dia pela cadeira, dos dias 6 a 10 (mais $15 no dia 10 se usou FRAUDE). O balcão quebrado custa $25 no dia 20, e o soco no escuro, $20 no dia 29, para quem contraria o Mecha-Doom sem baixar a persiana. O vidro blindado evita os dois, e a Helena paga o balcão de quem a ajudou. Quem negou o Pedro paga $30 pelo gesso da Bia (dia 23). O gás da Dona Marlene custa $25 (dia 24), e o pastel dela paga a comida do dia 26. Abrir a porta ao Severino custa $10 por dia, dos dias 26 a 30. |
| 7.14 | Saldo negativo | Despejo e fim de jogo |
| 7.15 | Advertência | Um dia com 3 erros ou mais, se forem um terço dos carimbos, rende uma. O fechamento avisa, e o memorando da manhã diz quantas há na pasta. Um dia sem erro, com a cota cumprida, rasga uma. |
| 7.16 | Demissão | A 3ª advertência acaba o jogo no fechamento, até o dia 29. |
| 7.17 | Promoção | O final Funcionário do Mês exige 85% de acertos no mês e menos de 3 advertências. Abaixo disso, Contrato não renovado. |
| 7.18 | Culpa e terapia | Negar, acusar ou pagar pouco a um cliente honesto pesa na consciência, na medida em que a cidade reprova: 1 a 3 pontos. Pagar um vilão não pesa. A cada noite, 2 pontos passam sozinhos. Com 10 pontos, o fechamento traz a terapia com a Dra. Ivone ($25, opcional), que zera a culpa. Sem ela, a culpa fica, e o turno seguinte começa às 10:30. O número nunca aparece: um bilhete ao lado do botão da manhã avisa quando a mão treme e quando a noite foi em claro. |
| 7.18 | Ataque ao guichê | Fim de jogo na noite do dia 29, antes até do despejo, para quem entregou a Norma no dia 13 e negou ou acusou O Cobrador no dia 29. O Botão de Pânico na visita dele evita o ataque. |

## 8. Loja (a partir da noite do dia 4)

| Nº | Item | Preço | Efeito |
| --- | --- | --- | --- |
| 8.1 | Quadro organizado | $90 | Um lembrete por cláusula no mural. Com mais de 7 cláusulas, um botão vira a página. |
| 8.2 | Café da firma | $120 | Uma xícara por dia. Por 2 minutos, o relógio anda na metade da velocidade. |
| 8.3 | Vidro blindado | $140 | Evita a conta do estrago que vilão faz no guichê. |
| 8.4 | Terminal de busca | $200 | Procura uma palavra nas cláusulas e nos supers. |
| 8.5 | Fundo falso na gaveta | $80 | Quem já o tem não é descoberto ao gastar na loja o dinheiro do envelope do dia 8. Na auditoria do dia 29, esconde a caderneta do Frankie e os bilhetes da Vera Lins guardados; sem ele, a multa é de $40. |
| 8.6 | Carimbo giratório | $110 | A gaveta de carimbos fica aberta o dia inteiro e não fecha depois de carimbar. A aba CARIMBOS ainda a fecha. |
| 8.7 | Lupa com luz UV | $130 | A lupa mostra também o que só a Luz UV revela. |

## 9. Opinião pública

Vai de 0 a 100 e começa em 50. A cidade julga se foi **justo**, não se seguiu o manual. Toda noite ela esquece 35% do que pensava.

| Nº | Decisão com cliente honesto | Efeito |
| --- | --- | --- |
| 9.1 | Pagar o que o manual mandava negar | +10 |
| 9.2 | Aprovar o que era devido | +3 |
| 9.3 | Negar pelo manual | -4 |
| 9.4 | Negar o que era devido | -8 |
| 9.5 | Acusar de fraude | -12 |
| 9.6 | Acordo certo de 30%, 40% ou 50% | -2, 0 ou +2 |
| 9.7 | Acordo quando o certo era aprovar, ou negar | -4, ou +4 |

Golpista não mexe na opinião. Vilões, o Sr. Vance e alguns personagens têm valores próprios. Com 65 ou mais a cidade está **a favor**; com 30 ou menos, **contra**. Isso muda cumprimentos, o final e uma notícia por dia, do dia 2 ao 30, a favor ou contra. A notícia só entra quando a página do jornal tem lugar, o que acontece em cerca de metade dos dias. Com a cidade dividida, não há notícia.

## 10. Família

| Nº | Mecânica | Como funciona |
| --- | --- | --- |
| 10.1 | Pedidos de casa | Um ou dois pedidos em 20 dos 30 dias, de $5 a $30. Pagar ou não é escolha sua. Alguns dependem da história: o do Marquinhos no dia 17 muda com o carimbo dele no dia 16, e a fechadura do dia 24 só é pedida se O Cobrador existe. |
| 10.2 | Resposta | Na manhã seguinte chega um bilhete contando o que aconteceu. |
| 10.3 | Humor | Não recusou nada: carinhosa. Recusou mais do que pagou: distante. No meio: dividida. Muda o desenho da Bia e a última frase do final. |

## 11. Partida

| Nº | Mecânica | Como funciona |
| --- | --- | --- |
| 11.1 | Salvamento | Automático, no navegador. Mudança grande no jogo descarta a partida antiga. |
| 11.2 | Calendário | Volta para a manhã de qualquer dia já jogado e cria um ramo novo, até 6. Tem uma página por ato. Marca os finais já vistos. |
| 11.3 | Pausa | Esc ou PAUSA. Trocar de aba também pausa. |
| 11.4 | Som | Volume de música e de efeitos, e mudo (tecla M). No menu inicial, barras de 12 segmentos, por clique ou ← →. |
| 11.5 | Menu inicial | CONTINUAR, NOVO JOGO e CALENDÁRIO, por mouse ou teclado (↑ ↓ e Enter). Sem partida salva, CONTINUAR fica desligado. NOVO JOGO avisa antes de apagar uma partida. |
| 11.6 | Conspiração | Conta as pistas do esquema imobiliário que você guardou: a caderneta do Frankie (dia 13), o bilhete da Vera Lins ou o que a Helena colou (14 ou 17), as escrituras guardadas para a Vera Lins (27) e a página da portaria do Severino, no bolso ou no jornal (28). Com 3, a firma desconfia: a auditoria do dia 29 vem e abre as gavetas. Muda o texto dos finais Denunciante e Funcionário do Mês, e a folha final mostra o nível: Não viu nada, Desconfiou, Juntou provas ou Sabia de tudo. |

## 12. No GDD, mas ainda não feito

Nada.
