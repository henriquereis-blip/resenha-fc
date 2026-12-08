# Pendências do produto novo (app/)

- **Escala de dinheiro**: com a base real, valor de mercado, receita e salário estão pequenos (craque de nota 86 vale ~R$ 2 mi; caixa inicial dos clubes é 0). Falta calibrar a escala por reputação/liga (ex.: caixa inicial e receita por reputação; valor de mercado em R$ coerente com o mundo real) e decidir moeda por país. Decisão do dono: quanto realismo.
- **Janelas de transferência**: o mercado do jogador hoje está aberto o ano todo; falta janela (verão/inverno) como no concorrente.
- **Cores dos clubes**: reais só na Série A (data.js); os demais são sorteados. Fonte possível: Wikidata/Wikipedia (infobox de camisa).
- **Ligas sem elenco real**: ligas coletadas da Wikipedia têm clubes/estádios reais, mas jogadores com nome inventado do país. Segunda divisão fora do Brasil não existe.
- **Save**: IndexedDB funciona; falta múltiplos slots e exportar/importar save.
- **Jogo ao vivo**: pausas fixas (intervalo, 60', 75'); falta ordens condicionais na tela e pênaltis ao vivo.
- **Tela "Simular o mundo"**: com progresso, minimizar e parar (o motor tem o callback de progresso).
