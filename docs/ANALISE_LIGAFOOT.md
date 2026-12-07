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
