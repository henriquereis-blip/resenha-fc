# Para o Henrique checar (versão final)

Coisas que eu decidi sozinho e que valem um olhar seu, quando puder. Não precisa responder tudo; só o que quiser mudar.

## Mundo vivo (v143–v146): o mundo roda sozinho
1. **Elencos em todos os 556 clubes do mundo** (17,3 mil jogadores, 89% com nome real). Cada gol vira artilheiro; artilheiro médio da liga: Inglaterra 22, Itália 23, Espanha 19. Está bom?
2. **Transferências:** ~680 negócios por janela de verão e ~90 no inverno (1,2 contratação por clube por ano); 32% entre países. Titular só sai para clube maior. Quer mais ou menos movimento?
3. **Valores:** as maiores vendas passam de R$ 130 mi (ex.: Pavlovic, Bayern → Leverkusen, R$ 177 mi), usando a mesma tabela de valor do jogo. Confere se a escala de dinheiro faz sentido para você.
4. **Técnicos:** ~30% dos clubes trocam de técnico por temporada (real: 25–35%); 1 em cada 3 contratações é estrangeira; clubes brasileiros da IA às vezes contratam estrangeiro. Os nomes dos técnicos são inventados (com sobrenome típico do país), como você autorizou para dado que falta.
5. **Melhor do Mundo:** novo prêmio no fim de cada temporada (overall + gols + assistências + título). A Bola de Ouro do Brasil continua igual. Ok?
6. **Seleções** (Argentina, Croácia etc.) não entram no mercado nem na artilharia do mundo.

## Bugs que achei e corrigi
7. **Voltar do exterior travava o jogo** quando a temporada virava com você lá fora (a Copa do Brasil punha seu clube estrangeiro na chave). Corrigido e testado em 6 países.
8. **Regras que nunca tinham funcionado** (v140): estabilidade do técnico, orçamento pelo resultado e uma "segunda chance" de demissão fora de hora. Demissão caiu de 42% para 34%.

## Para você testar jogando (o que simulação não pega)
9. Começar num clube de fora pelo seletor, olhar a prévia do elenco e jogar umas rodadas.
10. Tela Copas > Mundo: artilharia, elencos, transferências, dança das cadeiras, melhores técnicos e Melhor do Mundo.
11. Vender um ídolo e ver a torcida reagir (tela Torcida mostra o motivo).

## Dados que vieram do outro chat e merecem conferência
12. Capacidade do Bragantino em 12.000 (parece redonda) e Flamengo/Fluminense com o mesmo número do Maracanã (82.238).
13. Série D do Brasil e ~28 clubes pequenos do mundo seguem com nomes inventados (sem elenco na Wikipedia nem no FIFA).

## Tamanho do save
14. O save foi de ~2 MB para ~4 MB com o mundo vivo. Funciona no IndexedDB do navegador; não testei no save na nuvem (Supabase) nem em celular fraco.
