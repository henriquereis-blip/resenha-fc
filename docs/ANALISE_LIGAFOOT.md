# Análise do LigaFoot Manager (concorrente) vs Resenha FC

Fonte: 5 gravações de tela de iPhone feitas pelo Henrique (~1h40 no total, dezembro/2026), versão 3.0.1, jogando como Manchester United
(Premier League) e como Portuguesa (Série D do Brasil). Os prints ficam no Drive do Henrique
("Resenha FC > Análise de concorrentes"), não aqui (repositório público). Este documento só tem texto.

Limites desta análise: vi as telas, não o código. Não sei como o jogo calcula a partida, de onde vem a base de dados nem o que
exatamente é bloqueado depois do teste grátis. O que é opinião está marcado como tal.

---

## 1. O que ele é

Manager de futebol mobile, offline por padrão (modo online beta e "X1 com o meu clube"), com **base real**: nomes de jogadores, rostos,
escudos, camisas e títulos reais. Português europeu na interface ("equipa", "plantel", "remates"), mas com Brasil completo.
Teste grátis de 7 dias com tudo liberado ("Teste grátis: tudo desbloqueado até 06/12/2026") e depois Premium vitalício.

**Escala:** 666 equipes só no Brasil (Séries A a D e até "Divisão de Várzea"), 164 equipes na Inglaterra, dezenas de países
(Bolívia 19 equipes, Chile 32, Catar 22...). **17.004 jogadores** na busca. Mapa-múndi para escolher país, divisão e clube.

---

## 2. Fluxo do jogo (o que eu vi)

### 2.1 Começo
1. Tela de carregamento, "Ligado à internet / A procurar atualização" (confere atualização da base ao abrir).
2. Menu: **Continuar** (mostra o clube, a rodada e o próximo adversário), **Modo offline** (Novo jogo / Carregar), **Modo online** (beta; Entrar / X1 online), **Editor**, **Definições**.
3. **Novo jogo em 3 passos:**
   - *Sistema de disputa e competições:* "Fórmula por país" (cada país usa suas divisões e datas reais) ou divisão de 10 equipes; posições dos jogadores simplificadas ou detalhadas; competições ligáveis (estaduais, seleções, taça nacional, internacionais, intercontinentais, modo fantasia "Várzea e Distritais", grupos reais do Mundial 2026).
   - *Opções da carreira (liga/desliga):* janelas de transferências reais (por país, com datas reais), **força pela nota real (0 a 100)**, bloquear propostas de clubes, bloquear convites de seleções, mostrar todos os títulos reais dos clubes, Florida Cup na pré-época.
   - *Escolha da equipe:* país, divisão, clube (com a **força** do clube ao lado), **nacionalidade do treinador** e **reputação inicial do treinador** ("pelo clube" ou outra), "começar com equipe aleatória".
4. Tela "A criar o mundo..." com progresso (31%, 60%, 88%) e passos ("a montar plantéis e calendários", "a jogar o primeiro semestre do mundo", "a abrir o clube"). Ou seja, **ele simula o mundo antes de você começar**.

### 2.2 Navegação (barra de baixo)
**Jogar | Plantel | Carreira | Futebol | Mundo** (+ engrenagem). Menus profundos dentro de cada um:
- **Carreira:** Pendências, A minha carreira, Conquistas, Caixa de entrada, Notícias, Vagas no mercado, Ligas online, Classificação e jogos, Os meus jogos, Resultados, Marcar amigáveis, X1 com o meu clube, **Pedir a demissão**.
- **Futebol > Meu clube:** Juniores, Equipa B, Estádio, Treino, Finanças, Patrocínios, Contratos, Estatísticas do plantel, Raio-X da equipa, Sala de troféus.
- **Futebol > Mercado:** Equipas, Procurar jogadores, Favoritos, Comparar jogadores, Transferências.

### 2.3 Cabeçalho fixo (muito bom)
Escudo e nome do clube, nome do técnico, **próximo jogo** (adversário, competição, forma), camisa 3D do clube com patrocinador, data do jogo, "Dossier" e "Confrontos"
(histórico), e uma linha de números: tamanho do elenco, idade média, **moral/forma (%)**, **condição física (%)**, **entrosamento (%)** e o **saldo (€)**.

---

## 3. Sistemas, um a um

### 3.1 Plantel
- Lista por posição (Guarda-redes, Laterais, Defesas-centrais, Médios, Avançados), cada jogador com **foto, posição, 2 qualidades (ex.: "Desarme/Marcação"), idade, valor, salário/km (corrida) e uma barra de condição**.
- Ficha do jogador: **Força** (um número só, 0 a 100), idade, valor, salário, contrato, camisa, "papel no plantel" (Titular / Rotação / Suplente), 2 **características** (ex.: Finalização, Velocidade), estatísticas da época (jogos, gols, assistências, amarelos, vermelhos), **evolução da força e do valor** (gráficos), Negociar, Favoritar, Comparar, Estatísticas, Gestão (renovar, emprestar etc.).
- Estrela amarela/vermelha ao lado do nome (destaque do plantel).

### 3.2 Mercado (a parte mais rica)
- **Procurar jogadores:** filtros de posição, força (intervalo), pé, preço, salário, idade, "estrela", "top mundial", à venda, empréstimo, **sem contrato**, contrato a terminar (em 6 meses), só juniores, favoritos, insatisfeitos, por país, por liga; **olheiros** e "Relatório de olheiro".
- **Proposta:** oferta em € (+X% do pedido), **contrato (6, 12, 24, 36 meses), pagamento (à vista, 6x, 12x, 24x), papel prometido (titular/rotação/suplente)**, e um aviso de **fluxo de caixa** ("com este salário, o mês típico do clube fecha no vermelho, faltando €1,5M por mês"). Mostra a **"hipótese de fechar: 70%"**: a chance de o jogador aceitar.
- **Contraproposta:** o clube recusa e pede mais ("Sporting recusou a sua oferta por Gonçalo Inácio e fez uma contraproposta de €12,3M"), com o aviso "cada recusa deixa o clube mais exigente; tentativas antes de ele encerrar a conversa: 1".
- **Empréstimo:** 6 meses/1 ano/2 anos, opção de compra, "não desfruta o meu clube", exigir lugar de titular, **percentual do salário que o clube paga (100%)**, limite de cedidos (0 de 6).
- **Vender:** "Preço fixo / Leilão / Empréstimo". Preço fixo mostra o que você recebe depois da multa de rescisão e permite **cláusula de revenda (5%, 10%, 15%)**. Chegam propostas de vários clubes (ex.: Middlesbrough, Watford, PSV B para empréstimo de um mesmo jogador) e você aceita uma.
- **Vagas no mercado** (técnicos), **janela de transferências com data** ("aberta até 01/09/2026"), **jogador a "à venda"** aparece marcado.
- Mensagens da diretoria: "Mister, a lista de venda fechou negócio: Joshua Zirkzee foi vendido ao Real Bétis por €5,6M, o preço que pediu. O dinheiro já entrou na conta do clube."

### 3.3 Finanças
- **Mês típico:** entra +€2,9M, sai −€4,2M, saldo −€1,2M, e a frase "as receitas cobrem 70% dos custos do mês".
- Receitas: bilhetes, patrocínio, quota de TV, quotas de sócios, loja do clube, painéis publicitários. Despesas: salários, multa de rescisão, estádio, compra de jogadores, centro de treinos, diversos. **Extrato** com todas as entradas e saídas.
- **Preço do bilhete por tipo de jogo** (jogo normal, reta final do campeonato, oitavos, quartos, meia-final, final) e **por setor** (Geral, Bancada, Cadeiras, Camarotes) com a **procura em %** ("Procura 93%, aceitável"). **Preços guardados** com nome ("Taças", "Amigáveis").
- **Loja do clube:** camisolas vendidas no mês, receita, preço da camisa ajustável, **ranking de quem mais vende camisa** (jogadores), "massa adepta estimada" e "N.º 4 do mundo em camisolas".

### 3.4 Patrocínios (bem feito)
- 3 espaços: **principal (frente da camisa), secundário, material desportivo**. Cada um recebe **propostas de várias empresas** (Gasosa, Charlatão Bank, Elipse Motors, Zuum, Condor) com valor mensal, luvas, bônus por campanha, duração e **metas da época** (principal e difícil, ex.: "terminar entre os 7 primeiros" +€402K).
- Dá pra **negociar** (pedir +X% com tentativas limitadas: "Tentativas restantes: 2"), escolher duração (6/12/18/24 meses), luvas (poucas/padrão/muitas) e ver o total do contrato. "A empresa deve aceitar este pedido."
- **Os patrocinadores têm nomes parecidos com marcas reais, mas fictícios** (Gasosa = Pepsi, Charlatão = Itaú...). Boa saída jurídica, vale copiar a ideia.

### 3.5 Estádio, treino, base
- **Estádio:** capacidade, **fases de ampliação** (fase 2 de 10: 28.400 → 38.000), custo da obra, prazo, "faltam €11M no orçamento", **propostas de naming rights** por 1 a 5 épocas. Ele deixa claro que "a capacidade não é a real do estádio: é um número do jogo que cresce".
- **Centro de treinos:** 10 níveis de instalações (campo principal, campo de treino, sede, projetores, ginásio, campo dos juniores...) cada um com efeito descrito; **departamento médico** (lesões); treino individual.
- **Juniores:** olheiro de base com **captação por €800K**, jovens com **potencial em estrelas** ("Pot. ~50 ★★★") e **recomendação** ("Considerar dispensa" / "Promover" / "Dispensar").
- **Equipa B.**

### 3.6 Diretoria, objetivos, caixa de entrada
- **Objetivos da época** definidos pelo presidente por e-mail (ex.: "Premier League: terminar entre os 7 primeiros (meta principal); FA Cup: chegar aos oitavos (secundária); massa salarial abaixo de €69,8M") e **status ao vivo** ("posição atual: 5", "cumprida", "no caminho certo"). "Cumprir as metas dá confiança à direção e um prêmio pela principal; falhar custa essa confiança."
- **Pendências** (itens que precisam de ação: propostas de amistoso, etc.).
- **Caixa de entrada** com mensagens de departamentos (financeiro, futebol), dicas ("Dica: bilhete barato para a procura"), vagas de treinador em outros clubes, jogadores que "podem retirar-se" (aposentadoria com aviso).
- **Avaliações da direção** ao completar um terço do campeonato.
- **Pedir a demissão** como opção do menu.

### 3.7 A partida (o coração do jogo)
**Antes:** tela "A preparar o seu jogo..." com os escudos. **Escalação:** campo com os jogadores e a nota de cada um, banco, **troca rápida de formação** (4-3-3, 4-4-2 ofensivo, 4-1-4-1, 4-3-3 ofensivo, Tiki-Taka (4-3-3), Tridente (4-3-3), 3-4-1-2, Alas de Conte (3-5-2), 4-2-3-1, Futebol Total (4-3-3)) com indicador **"combina muito / combina bem / combina pouco"** com o elenco. Botões automáticos: **Melhor escalação, Mais descansados, Menos minutos, Melhores classificações**.

**Ao vivo:** placar, relógio em anel com o minuto, quem marcou, estádio, público, árbitro e transmissora (ficticia, "T-ÉnioT Sports"), **posse de bola, remates (à baliza), pressão nos últimos 15 minutos, faltas, passes, precisão de passe**, e a lista de **jogos simultâneos** da mesma rodada em tempo real. **Controle de velocidade** (pausar, 10s, 20s), som, botão de substituição "Sub (0/5)". **3 visões:** Jornada (texto/lances), **Campo** e **2D**.

**Intervalo (a melhor parte):**
- Abas: **Substituição, Táticas, Orientar, Campo, Conversa** (palestra no vestiário).
- **Táticas:** *Estilo de jogo* (Equilibrado, Ataque total, Contra-ataque, Bloco baixo, Posse de bola, Jogo vertical, Jogo direto, Pressão alta, Pressão pós-perda), *Marcação* (leve / pesada / muito pesada), *Foco de ataque* (pelo meio / pelas alas), *Linha defensiva* (baixa / normal / alta).
- **Adjunto** (assistente) com conselho em texto: "Setor que está a perder os duelos: ataque. Pondere mudar o foco de ataque ou lançar um avançado fresco. Sistema do adversário: 4-5-1."
- **Ordens condicionais ("Nova ordem")**: "SE a partir do minuto 70, a ganhar, ENTÃO marcação muito pesada", com condições (a ganhar, a empatar, a perder, diferença de gols, parte do jogo, em casa/fora, jogador expulso, adversário expulso) e ações (mudar marcação, substituição, estilo de jogo, foco de ataque, formação) e uma ação alternativa "SENÃO". **Isto é um diferencial forte.**
- **Pênaltis interativos:** você escolhe a **ordem dos cobradores** (com a nota de cada um), e depois "iniciar desempate" com resultado a cada cobrança.
- Substituições ao intervalo ligadas ou não.

### 3.8 Mundo e calendário
- Todos os campeonatos simultâneos, com resultados e classificação; **amistosos** podem ser marcados com adversário, local e **cachê** ("Velo Clube – Brasileirão Série D – Sem cachê", "XV de Jaú – €80K"); jogos de pré-época como a Florida Cup.
- **Várzea e Distritais** como modo de competição, **Mundial 2026** com grupos reais, seleções que convidam o técnico.
- **Editor** (no menu inicial) para alterar a base.

---

## 4. O que ele faz muito bem

1. **Acabamento visual:** escuro, limpo, tipografia boa, ícones consistentes, tudo cabe no celular. Parece produto de loja.
2. **Tudo é uma lista que você consegue entender:** cada decisão tem números, gráfico e frase explicando.
3. **Mercado muito mais profundo que Brasfoot:** contraproposta, probabilidade de aceite, parcelamento, empréstimo com salário compartilhado, revenda, leilão.
4. **Patrocínio e finanças legíveis**, com mês típico, extrato e "as receitas cobrem 70% dos custos".
5. **Ordens condicionais** e **intervalo com estatística + conselho do adjunto**.
6. **Base real gigantesca** (17 mil jogadores, 666 equipes no Brasil) e janelas reais, **atualização ao abrir**.
7. **Mundo vivo** (simula antes de começar; amistosos, notícias, vagas de técnico).
8. **Modelo comercial claro** (7 dias + Premium vitalício).

---

## 5. Onde ele é raso (a sua oportunidade)

*(opinião minha a partir do que vi, e o que o Henrique relatou: "muito simplista em muitas áreas, não dá muita imersão")*

1. **Tudo é "Força" de 0 a 100, um número só** por jogador, sem atributos explicando por quê. A escala é global e esquisita: um craque da Premier tem força 64–68, um time de Série D tem 10–25. O jogador não sente o que o torna bom.
2. **A partida é "Jornada"** (placar, estatística, lance) com 2D simples; pouca história durante o jogo (comentário, momentos, narração, personalidade).
3. **Pouca narrativa e pouco vínculo:** o presidente manda um e-mail de objetivos e só. Falta vestiário com personalidades, ídolos, rivalidades, imprensa, torcida reagindo, entrevistas.
4. **Torcida e clima:** não vi nada parecido com o que o Resenha FC tem (humor, êxodo, ídolo vendido, motivo da mudança).
5. **Carreira do técnico:** não vi reputação do técnico crescendo e abrindo portas, dança das cadeiras narrada com contexto, demissão com tensão da diretoria (só "Pedir a demissão").
6. **Eventos de temporada:** poucos eventos surpresa (crise financeira, SAF, aquisições, escândalo).
7. **O que ele tem de "Premium" fecha a carreira** depois do teste (relato de usuários em lojas): isso gera reclamação e abre espaço pra um modelo mais justo.
8. **Menus profundos demais:** muita coisa escondida em submenus; novato se perde.

---

## 6. Comparação honesta com o Resenha FC (hoje)

| Área | LigaFoot | Resenha FC | Quem ganha |
|---|---|---|---|
| Visual e acabamento | Profissional | Funcional, protótipo | **LigaFoot (muito)** |
| Base de dados real | 17 mil jogadores, 666 times no Brasil, fotos/escudos | 556 clubes no mundo, nomes reais, sem fotos | **LigaFoot (muito)** |
| Mercado | Contraproposta, probabilidade, parcelas, leilão, revenda | Ofertas simples + mercado mundial | **LigaFoot** |
| Patrocínio | 3 espaços, negociação, metas | Patrocínio simples | **LigaFoot** |
| Partida | Ao vivo, 3 visões, ordens condicionais, adjunto | Minuto a minuto com notas por jogador | **LigaFoot (UX)** / empate em motor |
| Mundo vivo | Mundo simulado, vagas, notícias | Transferências, técnicos, artilharia, Melhor do Mundo | **Empate** |
| Torcida, clima, imprensa | Pouco | Humor, êxodo, ídolo, imprensa viva, motivos | **Resenha FC** |
| Diretoria e demissão | Objetivos + "pedir demissão" | Confiança, ultimatos, tempo no cargo, estabilidade, SAF | **Resenha FC** |
| Base/juniores | Captação, estrelas, recomendação | Meia estrela, meta proporcional, formador 5% | **Resenha FC (profundidade)** |
| Finanças | Mês típico, extrato | Dívida com mínimo da diretoria, imposto, objetivos | **Empate** |
| Eras, estilos, Libertadores, estaduais | Estaduais e internacionais ligáveis | Eras táticas, Supercopa, Libertadores, Bola de Ouro | **Resenha FC (identidade)** |
| Qualidade técnica | App publicado, otimizado | Arquivo único com 100 remendos | **LigaFoot** |

**Leitura:** em **profundidade de simulação** o Resenha FC já compete e em alguns pontos passa (diretoria, torcida, base, eras).
Onde perde feio é **apresentação, base de dados e estabilidade de produto**. Ou seja: o problema não é o jogo, é a casca e o conteúdo.

---

## 7. O que copiar (o padrão, sem copiar a obra) e o que fazer melhor

**Copiar (ideias de funcionamento, não arte nem texto):**
1. Cabeçalho fixo com próximo jogo, moral, condição, entrosamento e saldo.
2. Mercado com **contraproposta, probabilidade de aceite, parcelamento, empréstimo com salário dividido, cláusula de revenda, leilão**.
3. Patrocínio em 3 espaços, com propostas, negociação limitada e metas.
4. Finanças com "mês típico" e "as receitas cobrem X% dos custos".
5. Intervalo com **estatística ao vivo + conselho do adjunto** e **ordens condicionais**.
6. **Pênaltis interativos** com ordem dos cobradores.
7. **Troca rápida de formação com indicador "combina"** (já temos `xiScore` no motor).
8. Preço do bilhete por tipo de jogo e por setor; loja de camisas.
9. **Simular o mundo antes de começar** e mostrar progresso.
10. Amistosos com cachê, caixa de entrada com mensagens, pendências.

**Fazer melhor (onde o Resenha FC tem vantagem):**
1. **Atributos que explicam a nota** (finalização, passe, marcação...) com a "razão" de cada jogador ser bom; evolução com histórico.
2. **Narrativa viva:** vestiário com personalidades, ídolos, rivalidade, imprensa (já temos ext16), torcida (ext100), entrevistas.
3. **Carreira do técnico:** reputação, convites, demissão com tensão e contexto, dança das cadeiras narrada (já temos ext106).
4. **Partida mais "contada":** minutos de destaque, momentos, comentário, e o **motivo** da tática dar certo ou errado (já temos `styleWhy`).
5. **Eventos de temporada** (SAF, crise, polêmica) e **eras**.
6. **Modelo comercial mais justo:** carreira nunca é "fechada" depois do teste; o que é Premium é conteúdo extra, não a carreira em andamento.
7. **Base aberta + editor + importador** (a comunidade mantém o real).

---

## 8. Dúvidas que ainda tenho (para o Henrique, se puder gravar mais)

1. **Partida 2D e visão "Campo":** como são? Dá pra gravar 1 minuto de cada?
2. **Estatísticas do plantel e Raio-X da equipe:** o que mostram?
3. **Treino individual e instalações:** o que muda de fato?
4. **O que fecha depois do teste grátis** e o preço exato no Brasil?
5. **Modo online (X1 e ligas online):** como funciona e quanta gente joga?
6. **Quais foram as mudanças depois dos 5 dias** desde as gravações?
7. **Conquistas e Sala de troféus:** como são?

---

## Adendo (vídeo 6, 07/12/2026): campo 2D, treino, estrutura do clube, mundo

Gravação de ~10 min de uma partida Brasileirão (Série A, 15ª rodada) e menus do clube. Só texto; os quadros estão no Drive do Henrique (Análise de concorrentes).

**Partida ao vivo (3 visões):** Jornada (texto/lances), Campo (escalações e mapa de calor) e **2D** (campo vertical, jogadores como círculo com foto ou camisa, número e nome, **nota ao vivo** de cada um). Faixa de evento no topo ("Bola em jogo", "Para fora", "Livre perigoso", "Gol" com autor e minuto). Controles: pausar, velocidade 2x/4x, "Só gols", "Lances", subs (0/5), **Jogos simultâneos** da rodada em tempo real, barra de **posse e pressão nos últimos 15 min**, remates (no alvo). Opções do 2D: foto/camisa, número, nome, nota ao vivo, campo deitado, trocar de lado no intervalo, "2D leve" (sem clima, placas e fotos, para aparelhos fracos).
→ Para nós: o 2D é só visual em cima de eventos do motor (não precisa de física). O motor novo já gera lances com autor e minuto; falta guardar posição/zona do lance para animar.

**Táticas:** formação (com "Assistente do banco" que escolhe a formação sozinho), **ordens de jogo** (condicionais), **energia mínima dos titulares** (ex.: 70%, avisa quem está abaixo), cobradores (pênalti, livres, escanteios, capitão), numeração das camisas. A marcação tem texto com **prós e contras** ("Pesada: meio-campo ganha mais bolas, mas saem mais cartões; laterais dão mais assistências; cansaço normal"). Transparência dos efeitos é ponto forte.
→ O nosso motor já tem marcação com falta e fadiga; falta mostrar o efeito escrito na tela, igual.

**Treino:** **treino especial** com vagas limitadas (3 de 4 ocupadas, mais uma vaga no nível 5 do centro de treinos): jogador em treino mostra data prevista de subida de overall ("subiu para 41 em 12/06/2027"). **Treino de posição** ("Ninguém a treinar posição nova" → escolhe jogador e vê as posições que pode aprender, com força nelas). Modo automático ou manual.
**Centro de treinos (10 níveis):** campo principal, campo de treino, sede administrativa (captação de juniores mais barata), projetores, ginásio (veteranos perdem força mais devagar), campo dos juniores, departamento médico (lesões duram menos), sala de análise de desempenho, piscina de recuperação, heliporto (prestígio). Cada obra tem custo, prazo e dias restantes, e **manutenção mensal**.
→ Grande ponto de imersão e de gasto de dinheiro (sumidouro de caixa): árvore de 10 melhorias com custo, prazo e efeito. Vale copiar o desenho e fazer melhor com efeitos mensuráveis (o jogo deles diz "o efeito é real, mas não mostra números").

**Estatísticas do plantel e Raio-X:** tabela por época/competição (jogos, gols, assistências, cartões, minutos, nota média, força), com abas Guarda-redes/Defesa/Meio/Ataque. **Raio-X da equipe:** força por setor, "setor mais fraco: Defesa", posição na tabela, faixa (Libertadores, rebaixamento), **projeção da época** (posição final esperada e pontos esperados, "estimativa pela força dos titulares"), e **Observador** sugerindo jogadores para o setor fraco (com preço e clube).

**Estrutura do clube (menu):** Juniores, Equipa B, Estádio, Treino, Finanças, Patrocínios, Equipa técnica (contratar treinadores com estrelas e salário, ex.: €7K/mês), Contratos, Estatísticas, Raio-X, Sala de troféus. Mercado: Equipas, Procurar jogadores, Favoritos, **Comparar jogadores**.

**Finanças (detalhe novo):** extrato por categoria na época (venda de jogadores, compra, estádio, multa de rescisão, salários, bilhetes, centro de treinos, patrocínio, quota de TV, prêmios, quotas de sócios), receitas/despesas/saldo, **preço do bilhete por tipo de jogo** (normal, reta final do campeonato, oitavas, quartas, meia-final, final) e por setor (geral, bancada, cadeiras, camarotes) com **"procura 93% - aceitável"**, estádio com capacidade e sócios, **empréstimo bancário** (limite, crédito disponível, propostas de bancos), **"Tornar SAF"** uma vez por carreira (investidor injeta dinheiro conforme a estrela e jogadores). Patrocínio: rescindir custa 30% do que falta receber. **Avaliação da direção por terços da época** (1/20 "muito satisfeita") com metas do presidente (principal e secundária, "em risco").

**Mundo:** **Presidentes** de todos os clubes do mundo com estilo ("Exigente", "Impulsivo") e época do mandato; **Sala de troféus** por clube (ex.: 41 títulos) e por treinador, com cada taça e seus anos (Intercontinental 1992, 1993, "x2").

**O que isso muda no nosso plano:**
1. Pilar de imersão que eles têm e nós ainda não: centro de treinos (10 níveis), treino especial e de posição, presidentes com personalidade, sala de troféus. Entram no M4/M5 do plano (clube e finanças).
2. Preço de bilhete por jogo e setor com demanda é um bom mecanismo de finanças; vale usar.
3. A "projeção da época" e o "Observador" são ótimos para tomada de decisão; baratos de fazer com o motor atual.
4. 2D como camada visual (opcional, com modo leve) deve ficar para depois do jogo estar divertido em texto.

---

## Crítica do Henrique ao concorrente: salários desbalanceados (registrada em 07/12/2026, trabalhar no futuro)

**O que ele observou jogando o LigaFoot (média):**
- Jogador comum: ~100 mil/mês de salário.
- Estrela amarela: 160 a 200 mil/mês.
- Estrela vermelha: 250 a 300 mil/mês.
- Problema: a faixa é quase plana. Um garoto da base de força 30 recebe quase o mesmo que um jogador de força 50. Salário não acompanha a qualidade.
- Exemplo dele: contratou João Pedro (do Chelsea) para o São Paulo por ~20 milhões, dinheiro que o clube não tem, e o salário dele equivale ao de 2 a 3 jogadores medianos. Foi divertido, mas o jogo deixa passar sem consequência.

**Como o jogo é quebrado (exploit):** vende os próprios jogadores, depois pega 3 ou 4 melhores **por empréstimo**. No empréstimo o clube paga só 70%, 80% ou 90% do salário (o resto fica com o clube dono), então fica com jogadores melhores, folha menor e **caixa sobrando**. Vender o seu e emprestar um do mesmo nível ou melhor vira fluxo de caixa grátis.

**O que ele gosta e quer trazer para o nosso:** o sistema de estrelas ao lado do nome: jogador normal, **estrela amarela** e **estrela vermelha**. Ele quer que isso mude ao longo do jogo, por mérito:
- Vira **amarela** quando faz algo de destaque: entra no time do ano, é artilheiro da competição, melhor jogador da competição.
- Se repete isso em nível mais alto várias vezes, ou mantém o destaque, precisa de regra (a definir com ele).
- Vira **vermelha** se mantém a amarela por **vários anos seguidos** ou ganha prêmio grande (melhor do mundo, melhor da América etc.).
- Estrela deve voltar a cair se o destaque acaba (a definir).

**Princípios para o nosso jogo (decisão a tomar depois):**
1. Salário tem que acompanhar a força e a estrela: garoto de força 30 ganha muito menos que jogador de força 50, e estrela vermelha custa várias vezes um comum. Curva progressiva, não faixa plana.
2. Contratar um craque que o clube não aguenta tem que doer de verdade: a folha pesa, a diretoria reclama, o caixa aperta. Mas continuar divertido.
3. Fechar o exploit do empréstimo: tabela de quanto cada lado paga com regra consistente (ex.: percentual pago pelo clube que empresta, teto de empréstimos simultâneos, jogador emprestado rende menos moral ou sem renovação, e empréstimo sem opção de compra não vira atalho de caixa). Medir por simulação se a estratégia "vender e pegar emprestado" ainda compensa.
4. Realismo com graça: não pode ser tão realista que jogar com o São Paulo (ou o Corinthians), clubes endividados, fique sem graça por décadas. O clube grande endividado precisa de um caminho de recuperação jogável (metas, plano de dívida, SAF), sem o mundo ficar parado.
5. Estrela amarela/vermelha entra no salário, no valor de mercado, na pressão da torcida e na Bola de Ouro.

**Status:** só registrado. Entra no marco de Finanças e Mercado do `app/` (M4/M5 em `docs/PLANO_NOVO_JOGO.md`), com teste de simulação do exploit de empréstimo.

---

## Mais críticas do Henrique ao concorrente (registradas em 07/12/2026, trabalhar no futuro)

### 1. Botão "Tornar SAF" é roubo e quebra a lógica
- No LigaFoot, o técnico clica num botão e o clube vira SAF (investidor injeta dinheiro). Só dá para usar **uma vez por carreira**: se usar no São Paulo e depois trocar de clube, não pode mais em outro.
- Crítica: o manager **não deveria** transformar o clube em SAF sozinho; é decisão de dono, conselho e direção. O botão é "roubado" (atalho de dinheiro) e o limite de uma vez por carreira é arbitrário. O Henrique nem usa.
- Ideia para o nosso: SAF vira **negociação com a direção/conselho** (e investidores), com condições, risco e consequências (perde autonomia, metas do investidor, venda de ativos, torcida reage), e depende da situação real do clube. Pode ser oferecida ao técnico, nunca um botão que ele aperta. Vale por clube, não por carreira.

### 2. Estádio começa pequeno só para forçar a "subir de nível"
- Todo primeiro clube da carreira começa com estádio de ~10 mil lugares, mesmo clube grande como o São Paulo (~60 mil reais). A ideia é obrigar o jogador a gastar (ex.: 10 mi para ir a 20 mil, depois 30, depois 60). Ao trocar de clube depois, o estádio já vem com a capacidade real. Ou seja, é só artifício de começo de jogo.
- Crítica: irrealista, o gasto é obrigatório e sem graça. O Henrique prefere **começar com a capacidade real** e dar outras formas de investir que valham a pena.
- Ideia para o nosso: estádio com capacidade real desde o início; investimento em estádio é escolha (conforto, setores, camarotes, expansão só quando faz sentido e há demanda), não obrigação para chegar ao que o clube já tem.

### 3. Mecânicas "de enfeite": existem, mas não são decisão
- **Ingressos:** dá para mudar o preço, mas financeiramente quase não faz diferença e não se percebe o efeito. 
- **Camisas/campanhas:** não dá para lançar campanha de camisa nova; você só vê o número, **não participa**.
- Raio-X da equipe, centro de treinos etc. também correm o risco de serem só informação.
- Princípio para o nosso: bilhete, camisa, Raio-X, centro de treinos, estádio e o resto devem ser **decisões com consequência visível e escolhas difíceis**, não painéis que o jogador mexe sem sentir efeito. Cada sistema deve ter trade-off (custo × benefício × risco), feedback claro (número, antes/depois, notícia, reação da torcida) e participação do jogador (lançar campanha, escolher momento, apostar).
- **Gosta:** o centro de treinos com investimento em níveis. Quer **mais opções de investimento** além dele, sem ficarem básicas.

### Para o Resenha FC / produto novo
- Regra de projeto (vale para todo sistema): "se o jogador não consegue sentir a diferença, o sistema não está pronto".
- Entra no marco de Finanças e Clube (`docs/PLANO_NOVO_JOGO.md`, M4/M5): estádio com capacidade real, SAF como negociação, bilhetes e camisa com efeito perceptível, mais investimentos além do centro de treinos.

---

## Adendo 2 (vídeo 7, 07/12/2026): nova carreira, "sem clube" e o mundo que roda sozinho

Gravação de ~18 min: o Henrique cria uma carreira do zero, pede demissão no primeiro dia e deixa o mundo simular sem clube. O Henrique pediu: **no mínimo estas mesmas coisas no nosso jogo, sem copiar nome nem design, de preferência melhoradas.** Só texto aqui; quadros no Drive.

**Novo jogo (configuração):**
- Escolhe **país → divisão → clube** (lista com nº de clubes por divisão), ou **mapa-múndi**, ou "começar com equipe aleatória".
- **Nacionalidade do treinador** e **reputação inicial do treinador** ("pelo clube" = acompanha a dimensão do clube; fama alta atrai convites de clubes maiores, fama baixa só pesa depois de sair do clube).
- **Escala de força:** "Clássica" (segue as mecânicas do jogo; a divisão e a força do clube definem a faixa) ou "0 a 100" (média dos portais), com prévia dos jogadores do clube e dos "craques do mundo" (ex.: 48 de um jogador do clube contra 68 de um craque).
- **Opções de regras:** mercado de transferências (normal/desligado), **bloquear propostas de clubes** (outros clubes não fazem ofertas durante a época), **bloquear convites de seleções**, **mostrar todos os títulos reais dos clubes** (histórico real vs só do jogo), pré-época com torneios (Florida Cup, torneio de formação sub-20), e um **modo fantasia** (dinheiro infinito etc.).
- **Vários jogos salvos** (slots "Jogo 1…N", com clube, data e versão dos dados; guarda automático a cada jogo ou a cada 3).

**Pedir demissão e ficar "sem clube":** tela "Sem clube" com o histórico do pedido, reputação do treinador (ex.: "Consagrado"), alcance (ex.: "Continental"), **próxima data** do calendário mundial, **convites pendentes** de clubes (com divisão, posição na tabela, pontos e jogos), "Vagas no mercado" e "Recusar todos".

**"A simular o mundo":** barra de progresso por ano (ex.: "2027, ano 1 de 20"), mostra a data de cada rodada e as ligas jogadas, contadores de **jogos simulados, transferências e reformas** (reformas = clubes/estádios reformados), tempo decorrido e **tempo estimado restante** (~100 min para 20 anos), com **Minimizar** e **Parar** (o que já passou fica gravado). Fases: fecha as classificações → clubes, estádios e treinadores (adeptos, caixa, trocas de treinador) → grava o histórico do ano. Dá para ver as tabelas, as notícias e o mercado avançando a cada data enquanto isso.
→ O Henrique usa isso como "bastidor": ficar olhando o mundo viver. Ele disse que são coisas legais de acompanhar.

**Mundo (abas):**
- **Ranking de treinadores** (internacional ou por país, busca por nome, filtro "sem clube"): pontos, jogos, vitórias, empates, derrotas, **títulos**, idade, clube atual e reputação (ex.: "Consagrado").
- **Transferências do mundo** (aba "Emprestados" e "Histórico"): jogador, posição, força, de qual clube para qual, valor (ex.: €9,7M), data.
- **Prêmios do mundo** com explicações: Bola de Ouro (peso do gol conforme a força da liga: ligas fortes valem mais), **Jovem do Ano** (até 21 anos), **Rei da América** (melhor da Libertadores por nota média, gols e assistências), **Treinador do Ano** (quem fez o clube render **acima** do que o elenco prometia; título e pódio contam a favor, e só concorre quem acabou na metade de cima), **Equipe do ano** desenhada no campo com nota. Mostra por clube "25 amarelos e 6 vermelhos" (estrelas).
- **Ranking de jogadores** por liga/divisão/época com artilharia, assistências, jogos (e histórico de títulos, época e carreira).
- **Equipa da jornada** com notas.
- **Campeões do ano:** lista de todas as competições do mundo (444 no exemplo, incluindo estaduais e divisões baixas de vários países), com campeão, fase atual ("Quartos de final", "Ainda não começou") e histórico por edição (ex.: Premier League "103 épocas com campeão", ano a ano).
- **Equipas** por país/divisão (países africanos, asiáticos etc.). Página do clube: força, valor do plantel, reputação, estádio, títulos (63), histórico, transferências, juniores, equipamentos, sugestão de correção à wiki.
- **Página do jogador:** força, idade, **evolução do valor de mercado** (gráfico por época, valor e clube em cada ano).

**Meta-sistemas:** **Sugestões da comunidade** (sugerir, reportar problema, status das sugestões "Recebida", comentários, mods), **Preferências** (nome para o ranking online, plano Premium vitalício, **cópia de segurança no Google Drive**, substituições ao intervalo, mudanças de treinadores, esconder classificação ao vivo, abrir o último jogo, resultados da jornada, avançar dia a dia, **renovar contratos automaticamente**, guardar automático, velocidade da simulação e moeda dos valores).

**O que isso significa para o nosso produto (mínimo + melhoria):**
1. **Mundo vivo visível:** nós já temos a simulação por baixo; falta a tela "a simular o mundo" com progresso, contadores e Minimizar/Parar, e as abas de mundo (ranking de treinadores, transferências, prêmios, campeões do ano com histórico de edições). Melhoria: notícias e bastidores com narrativa.
2. **Carreira sem clube:** pedir demissão, convites por reputação, esperar. Entra junto com a diretoria no M6/M7.
3. **Configuração de início rica:** país/divisão/clube, reputação do treinador, bloqueios, modo fantasia, vários saves, backup na nuvem.
4. **Prêmios com regras explicadas na tela:** Treinador do Ano por "render acima do esperado" é uma boa regra; Jovem do Ano, Rei da América etc. Nosso sistema de estrelas já usa prêmios; unificar.
5. **Valor de mercado com histórico** em gráfico por temporada (nosso `valorDe` já permite guardar a série).
6. **Sem clube enquanto o mundo roda:** deixar claro quanto falta (tempo restante) e permitir pausar.

*(O segundo vídeo, o de "split screen", ainda não apareceu na pasta do Drive; só encontrei este. Quando subir, adiciono aqui.)*
