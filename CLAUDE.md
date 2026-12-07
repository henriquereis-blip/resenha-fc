# Resenha FC — instruções para o Claude Code

Jogo de manager de futebol estilo Brasfoot/Elifoot, em português do Brasil, celular primeiro.
Dono do projeto: Henrique. Ele prefere respostas diretas, em tom informal (gíria leve, sem formalidade).

## OBJETIVO DO PROJETO (atualizado 07/12/2026, decisão do Henrique)

- O objetivo NÃO é mais só jogar com os primos. O novo objetivo é um jogo de manager de futebol de altíssima qualidade, para publicar na App Store e na Google Play e gerar renda extra a longo prazo.
- Prioridade: qualidade primeiro (ser o melhor manager de futebol mobile), lucro depois.
- Concorrente direto: **LigaFoot Manager** (Alexandre Rangel, indie brasileiro, iOS e Android, ligafoot.app): elencos reais, partida ao vivo com troca de tática, 7 dias grátis e Premium vitalício pago uma vez. Modelo pretendido para o nosso: parecido, com preço menor que o deles (R$ 19,90 no Brasil, segundo o Henrique).
- O Resenha FC atual (HTML/JS, branch `v95-potencia-sem-vies-formacao`, publicado na `main` em 07/12/2026) está CONGELADO como versão final do protótipo. Novas mudanças só no plano do produto comercial (ver `docs/ESTRATEGIA_COMERCIAL.md`).
- DECISÕES DO DONO (07/12/2026): (1) sem licença: o app sai com base própria e importador de base (a comunidade carrega nomes/escudos/fotos reais por arquivo, como no Brasfoot); (2) o Henrique aparece como criador e desenvolvedor, como pessoa física, e declara o ganho no IR (carnê-leão); abrir empresa só quando faturar mais; (3) pasta com os vídeos do concorrente: Drive `ligafootmanager` (5 gravações de tela, ~5 GB). Análise em `docs/ANALISE_LIGAFOOT.md`.
- ANÁLISE DE CONCORRENTES: prints e vídeos do concorrente ficam no Drive do Henrique em "Resenha FC > Análise de concorrentes" (pasta `1W1pcPrQDVqvtUATVkAfPa9p9QGjCWO1x`), NUNCA no repositório (ele é público). No repositório só vai texto de análise, sem imagem do app deles. Vídeos originais: pasta `ligafootmanager` (Drive).
- Cuidado jurídico obrigatório antes de vender: nomes e imagem de jogadores, nomes e escudos de clubes e as notas do EA FC 26 NÃO podem ir num app pago sem licença (ver o documento).

## PRÓXIMOS PASSOS DO PRODUTO (pedidos do Henrique, 07/12/2026)

- **NOME DO JOGO:** no futuro vamos trocar "Resenha FC" por um nome mais atrativo, melhor e mais comercial. É o PRIMEIRO passo antes de publicar (checar nome livre nas lojas, domínio e marca no INPI). Até lá o nome de trabalho continua Resenha FC.
- **RELATÓRIO DE SITUAÇÃO (a entregar quando o Henrique chamar a conversa):** (1) onde está o projeto; (2) quantos % do jogo está pronto na visão do Claude para concorrer com o LigaFoot Manager, com base na análise dos vídeos; (3) separação por ÁREAS DE ATUAÇÃO para trabalhar (motor, base de dados, carreira/mundo, finanças e clube, mercado, telas/interface, loja e cobrança, jurídico, etc.).
- **BASE DE DADOS (prioridade alta):** o concorrente tem uma base enorme e real; o Henrique precisa de uma base grande, REAL e ATUALIZÁVEL, mesmo paga, mas barata (ele é pessoa física e não quer gastar à toa). Pesquisar opções e custos, separando o que é legal em app comercial (fatos como nome, nascimento, clube, nacionalidade; notas e fotos e escudos têm restrições). Resultado em `docs/BASE_DE_DADOS_OPCOES.md`.
- Estado do motor novo (`app/`, TypeScript, 54 testes): partida, liga, copa, evolução, economia e estrelas, finanças, mercado, investimentos, diretoria, SAF por negociação, treinadores e mundo vivo. Críticas do Henrique ao concorrente (salário plano, exploit de empréstimo, SAF por botão, estádio que começa pequeno, mecânicas sem efeito) estão em `docs/ANALISE_LIGAFOOT.md`.

## Regras de trabalho (obrigatórias)

- Responda em português informal e curto. Não faça relatório de esforço; diga o resultado e o próximo passo.
- Encadeie os passos sem perguntar, a menos que a decisão seja cara de desfazer ou ambígua. Quando escolher algo, diga qual escolheu.
- Antes de mudar código, rode a regressão. Depois de mudar, rode de novo.
- Cada mudança vira um commit com explicação do que mudou e por quê (e os números, se for balanceamento).
- Nunca commite direto na `main`. Crie uma branch (`vNN-assunto`), commite e dê push.
- Não peça para o Henrique testar até você estar 100% satisfeito com a versão.
- Não gere `resenha-fc-v2.html` no commit (já está no .gitignore) e não commite PNG.

## Comandos

- Build: `bash build.sh` (gera `resenha-fc-v2.html` a partir dos arquivos fonte).
- Páginas: `bash pages.sh` (gera `index.html`; pode retornar código diferente de zero, não encadeie com `&&`).
- Regressão completa: `bash test-all.sh` (build + pages + lint + 24 testes). Demora vários minutos e estoura o limite de 10 minutos de uma chamada normal. Rode em segundo plano:
  `nohup bash test-all.sh > /home/claude/sim/vNN_testX.log 2>&1 &`
  e acompanhe com Monitor procurando "SEM FALHA", "TEM FALHA", "LINT FALHOU" ou "DIFERENTE".
- Saídas da regressão: `.testout/` (linha de base em `.testout/base.txt`).
- Para regravar a linha de base quando o balanceamento mudou de propósito: `bash test-all.sh --base` (justifique no commit).
- Lint: o limite de wrappers crus é 13. Não crie `const _x = fn; fn = function...`; use os hooks de `core.js`.

## Base de dados (regra)

- As planilhas da pasta "Resenha FC" no Drive (clubes_jogo_v2, competicoes_clubes_v2, overall_corrigido_v2.x, ajustes_manuais_overall) foram montadas em OUTRO chat, por pesquisa. Servem de base, mas não são verdade absoluta: confira antes de usar.
- O dono do projeto dá a palavra final sobre dados. Se encontrar defeito numa planilha, sinalize e corrija com ele, não copie cegamente.
- Quando faltar dado (jogador, nome, elenco), pode gerar jogadores com nomes inventados do país, sem dizer que são reais.
- Não abrir nem usar planilhas de senhas pessoais (existe uma no Drive; não deve ser lida pelo projeto).

## Mapa do código

Todos os arquivos `.js` são concatenados pelo `build.sh` na ordem: `head.html`, `data.js`, `logic.js`, `core.js`, `ext*.js`, `ui*.js`, `tail.js`.

- `data.js`: dados base (clubes, jogadores, ligas).
- `logic.js`: motor de partida e de campeonato.
  - `FORMS`: formações.
  - `power(m, side)`: força de cada lado da partida (ponto sensível de balanceamento).
  - `styleMod(my, opp)`: modificadores de estilo de jogo (Posse, Contra-ataque, Defensivo etc.).
  - `stepMinute(m)`: avanço de cada minuto, energia, lesões e notas.
  - `shouldFire(c)` e `boardRound(...)`: demissão e avaliação da diretoria.
- `core.js`: sistema de hooks (`hookBefore`, `hookAfter`, `hookAround`). Quase toda extensão usa hook, não edita a função original.
- `ext13.js`: escolha de formação e estilo dos times de IA (`AIFORMS`, `STY_BY_PHIL`, hook `newWorld`, hook `prepareRound`).
- `ext70.js`: `xiScore(c, f)` (encaixe do elenco na formação) e ações de auxiliar.
- `ext75.js`: proteção de demissão por hook de `shouldFire`.
- `ext11.js`: lesões dentro da partida.
- `ui*.js`: telas.
- `tools/`: scripts de dados.
- `supabase/`: login e saves na nuvem.

## Simulação para medir balanceamento

Ferramentas em `tools/sim/` (Playwright headless sobre o HTML gerado; rodar a partir da raiz do repo, precisa de `npm i playwright` e do chromium):
- `exp_form.js N` (medir formações; N partidas por par).
- `exp_career.js`, `exp_multi.sh` (carreiras de teste).
- `world_sim.js K` (K temporadas, mede campeões e anomalias).
- `play_career.js`.

Sempre que medir, guarde a saída em `tools/sim/out/` com o número da versão no nome e cite os números no commit.

## Estado atual

- Branch `v95-potencia-sem-vies-formacao`: `power()` sem bônus por contagem de jogadores (corrige viés de 3 zagueiros) v96 (formação da IA por encaixe, `ext81.js`) e v97 (nota do goleiro), v98 (zagueiro, Posse, explicação na tela), v99 (Bola de Ouro com títulos, convocações e jogos decisivos), v100 (aviso de formação com custo de zagueiro), v101 (Bola de Ouro com estadual e seleção), v102 (Posse mais forte), v103 (notas de Austrália e EUA), v104 (experimento de formação da IA), v105 (calibragem de demissão), v106 (demissão com tempo no cargo e aviso da diretoria), v107 (Bola de Ouro por torneio e tradição da seleção), v108 (eras táticas), v109 (Supercopa do Brasil), v110 (tradição das seleções pela forma recente), v111 (fase A: objetivos da diretoria por posição, orçamento ligado ao resultado, demissão pesa zona e clube grande), v112 (fase B: ingresso automático por competição com tiers A1/A2/B3), v113 (fase C: tutorial minimizável, tática mais limpa, aviso de fora de posição), v114 (fase D: estilo do jogador, SAF, gap financeiro comprimido, estádios do Brasil), v115 (Conquistas removida), v116 (prazo do garoto da base), v117 (garotos em meia estrela, curva de desenvolvimento até 21 anos), v118 (meta do garoto proporcional aos titulares do clube, superestrela rara), v119–v120 (contrato vencido no clube antigo; SAF estabiliza; vices de Copa; tutorial de busca), v121 (mundo abstrato menos dominado), v122 (finanças legíveis, era na tática, estádios de ENG e ARG), v123–v124 (carreiras de teste; impacto medido das táticas), v125–v127 (estabilidade do técnico; correção de elenco com id vazio), v128 (5% ao clube formador), v129–v130 (imposto sobre caixa alto; confiança com inércia), v131 (táticas em camadas: marcação, intensidade, ataque, ritmo).
- Torcida (v139, `ext100.js`): FEITO. Venda de ídolo (favOf>=72) ou xodó (cria da base, favOf>=60) derruba humor de 3,5 a 11 (+2 se cria) e confiança 2–3; top 3 sem carinho só −2 (antes −6 fixo, em `logic.js` sellPlayer e `ext37.js` xsell via `fanSale100`). Casa: derrota −1 (−2 se time inferior/goleada), vitória +1 (+1,5 se 3+ gols). Sequência de 3+: ±0,75 a 1,5. Tela da Torcida mostra o motivo (`G.humLog`). Medição (`tools/sim/exp_torcida.js`, 24 carreiras por lado): humor médio 48,9 → 46,5; êxodo 12,3 → 15,6 rodadas/temporada; mínimo 22,6 → 18,6.
- v139–v141 (bateria sem parar): torcida (`ext100`, ver acima); painel de dívida com mínimo da diretoria (`ext7`, `boardMin7`); seletor de liga no início (`ext101`); crescimento do clube do técnico (`ext102`); detector `G._nullLog` do id vazio; conserto de hooks que liam `G.summary` depois de o `newSeason` zerá-lo (`ext93` estabilidade, `ext85` orçamento) e da 2ª chance de demissão fora das datas (`ext93`). Demissão 42% → 34% (90 temporadas, `tools/sim/out/v140_demissao_*.txt`). Brasil Série B e C com elenco real (`ext99` `fill99`). Letreiro de Conquista removido (`ext5`). Relatório em `relatorio_v140.md`, dúvidas em `PERGUNTAS.md`. REGRA DE HOOK: `hookAfter` ignora o valor devolvido (para trocar HTML use `hookAround`) e roda DEPOIS da função (estado que ela zera já não existe; use `hookBefore`).
- v142: dominância reduzida (`ext37.js`: excesso de folga do favorito sobre o 2º acima de 2 pontos cortado pela metade; PSG 69% → 52%, `tools/sim/exp_dominancia.js`); seletor de liga refeito (`ext101.js`: país gerado na prévia com `natify`, prévia completa, carreira começa no mesmo elenco); capacidade real dos estádios (`CAP72` em `ext72.js`, aplicada por `ext103.js` na Série A e nos clubes estrangeiros).
- MUNDO VIVO (v143–v146), o mundo roda sozinho: `ext104` elencos compactos dos 556 clubes do mundo em `G.wd.sq[idDoClube]` = [nome, função, idade, overall, potencial, nação, gols, assistências, real], gols por jogador em cada partida (`wMatch`), artilharia, evolução/aposentadoria na virada, força `r` acompanha o elenco, carreira no exterior usa e devolve o elenco; `ext105` transferências (janela de verão na virada e de inverno na rodada 19, dinheiro em `G.wd.cash`, log `G.wd.tx`, ponte com o Brasil via `xMarket37` e mercado mundial do usuário); `ext106` técnicos em todos os clubes (`c.co`), pressão nas rodadas 10/20/30 e no fim, banco de desempregados `G.wd.cp`, contratação local/estrangeira/brasileira, trocas em `G.wd.cx`; `ext107` Melhor do Mundo (`G.wd.mdm`). Seleções (SEL/SEU) fora do mercado. Testes: `tools/sim/exp_mundo.js`, `exp_transf.js`, `exp_tecnicos.js`, `exp_mdm.js`, `exp_longa.js`, `exp_saveload.js`, `exp_exterior.js`, `exp_fuzz_exterior.js`. Save ~4 MB (IndexedDB). Fila de trabalho em `FILA.md`; dúvidas para o dono em `PARA_CHECAR.md`; agente `.claude/agents/coordenador-resenha.md` e tarefa agendada de hora em hora retomam a fila.
- (v146) Corrigido: Copa do Brasil punha o clube estrangeiro do usuário na chave na virada com ele no exterior e travava na volta (`ext18` cupInit/tj18).
- Base de dados (v135): ligas com elenco real = BRA1 (Série A, `ext98.js`), ENG, ESP, ITA, GER, FRA, POR, ARG, MEX, KSA, NED, BEL, TUR, SCO, GRE, DEN, SUI, AUT, JPN, KOR, AUS, USA (`ext72.js` gerado por `tools/gen_ext72.py`). Decisões do dono: ter Stegen 79 (emprestado ao Ajax); Atubolu fica no Frankfurt (empréstimo com opção).
- Base de dados (v136): `ext99.js` (gerado por `tools/gen_ext99.py` a partir de `tools/data/wiki_squads.json`, coletado da Wikipedia por `tools/wiki_squads.py`) traz nome/idade/nacionalidade/posição reais de 190 clubes de URU COL CHI PAR ECU PER BOL VEN CHN EGY MAR RSA e clubes soltos. Overall NÃO é real: segue a força já calibrada do clube (melhor camisa/idade = melhor overall). 25 clubes pequenos sem elenco na Wikipedia seguem com nome inventado. Só vale em clube estrangeiro completo (`mkNat42`).
- Base de dados (v137–v138, decisão do Henrique): o overall do EA FC 26 é a FONTE PRINCIPAL; a pesquisa (planilha do chat, Wikipedia) só preenche. `tools/fifa.py` casa por nome/idade com `tools/data/ea_fc26_players.csv` (Kaggle justdhia, set/2025; fica fora do git). `gen_ext72.py` aplica o FC26 nas ligas principais (diferença média +2,8 sobre a base; ajustes manuais do dono vencem). `ext99.js` (`gen_ext99.py`): 366 clubes de URU COL CHI PAR ECU PER BOL VEN CHN EGY MAR RSA, 2as divisões ENG ESP ITA GER FRA POR (nomes da Wikipedia via `wiki_squads.py`) e ENG3 ENG4 GER3 (direto do FC26). Sem nota FC26, o jogador ocupa vaga calibrada do clube. Sem fonte: ~28 clubes pequenos (nome inventado), divisões abaixo da 2ª fora ENG3/ENG4/GER3, Brasil Série B-D.
- Pendências (atualizado v122):
  - Painel de dívida: existe em `ext7.js` (`finCard`, sliders de superávit e vendas). v140: a diretoria impõe mínimo (`boardMin7`: o do objetivo × 1,0/0,8/0,5 pela dívida/receita) e o técnico só aumenta.
  - Mundo simulado com partidas reais em todas as ligas: tarefa grande, não confirmada.
  - Estádios: nome real em todos os clubes ligados à base (`STAD72` em `ext72.js`, v134); capacidade do jogo não mudou. Séries B–D do Brasil e divisões inferiores sem nome real.
  - Base de dados: 18 países com nome de divisão genérico ("Divisão inferior"), AUS/SEL/SEU sem 2ª divisão, elencos reais só em 9 ligas. Aguardando decisão sobre geração de jogadores.
  - Demissão (v131): 42% das temporadas em 16 carreiras, meta 25–35%. Histórico: 54% das temporadas em 3 carreiras de teste (`tools/sim/out/v123_carreira_*.json`). Após a regra de estabilidade (v125–v127): 54% a 58% em 16 carreiras, ainda acima da meta de 25–35%. A confiança da diretoria é o principal motor: falta decidir como ela cai e sobe.
  - (v140) `G._nullLog` grava o contexto sempre que `autoPick`/`newSeason` descartam id vazio. Se o bug voltar, ler `G._nullLog` no save. Não reproduzido em simulação (`tools/sim/exp_nullid.js`).
  - BUG DE ORIGEM EM INVESTIGAÇÃO: elenco com id vazio (null) gerava crash na virada de temporada. Corrigido por proteção (`autoPick` e `newSeason` filtram ids inexistentes; `ext92` mantém 20 jogadores). A origem ainda não foi isolada (suspeitos: ids soltos de empréstimo e de clubes de cópia).
  - Caixa: com imposto (v129), estabiliza em ~1,5x a receita anual (antes subia sem fim).
  - Teste de carreira usa script sem mercado nem renovação: o declínio do elenco é parcialmente artefato.
- Itens anteriores da revisão (já feitos):
  1. ~~IA escolhe formação~~ feito na v96 (`ext81.js`): encaixe (`xiScore`) + filosofia + ruído; reavalia na nova temporada; troca na má fase (≥5 abaixo, rodadas %6==0). Medição: `tools/sim/exp_aiform.js`.
  2. ~~Goleiro com nota própria~~ feito na v97 (`logic.js` `stepMinute`): sem bônus de gol do time, defesa +0.15, gol sofrido −0.35. Medição: `tools/sim/exp_notas.js` e `exp_premios.js`. 
  3. ~~Posse com retorno real~~ feito na v98 e ajustado na v102 (`styleMod` em `logic.js`, `styleWhy` em `ui13.js`): mid 1.18, def 1.06, rate 1.10. Pontos/jogo vs Equilibrado: 1,67 → 1,83. Ofensivo continua em 1,99 (é o estilo forte por desenho). Medição: `tools/sim/exp_estilo.js`.
  3b. Bola de Ouro (v99 e v101, `ext82.js`): nota média + títulos (+0.25 liga, +0.2 copa, +0.15 estadual) + convocações (+0.03 por data, teto 0.15) + semifinal/final de copa + fase do Brasil na Copa do Mundo e na Copa América (campeão +0.2). Não entram: Champions (simulada de forma abstrata e não tem clubes brasileiros), desempenho por jogo na seleção.
  4. ~~Auxiliar com custo defensivo~~ feito na v100 (`auxPick` em `ext70.js`): cada zagueiro que a sugestão tira da linha desconta 4 pontos; o aviso diz quantos saem. Medição: `tools/sim/exp_aux.js` (efeito na simulação não comprovado, dentro do ruído).
  5. ~~Calibragem de demissão~~ feito na v105 (`ext75.js`): proteção na primeira temporada até a rodada 19 (cai só com confiança < 15); tolerância meta+3. Medição (`tools/sim/exp_demissao.js`): NÃO reduziu demissões (85% → 92% das temporadas, dentro do ruído com 16 carreiras). Causa provável fora da regra: a confiança da diretoria cai rápido. Pendente: investigar a confiança (`G.board.conf`).
  6. ~~Revisar notas de EUA e Austrália~~ feito na v103: seleção AUS 66→68 (`NR0` em `ext23.js`, único valor usado nas partidas); clubes da A-League +3 (`ext37.js`, top 4 58,8→61,8); EUA mantido em 72 (o 73 de `ext38.js` era valor morto, virou 72).
  7. ~~Formação fixa vs dinâmica para IA~~ feito na v104: sem diferença na liga (correlação força×posição 0,689 fixa x 0,671 dinâmica; desvio 3,55 x 3,52; anomalias 13 x 13; 6 temporadas, 120 clubes). Mantida a dinâmica (`AIF81.on`, `tools/sim/exp_formIA.js`).

Documentos de referência do projeto (no Claude/Projeto): `claude/revisao-grande-v94.md`.
