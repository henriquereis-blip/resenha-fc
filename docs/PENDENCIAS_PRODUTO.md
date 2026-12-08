# Pendências do produto novo (app/)

- **Escala de dinheiro (v1 feita)**: novoMundo(caixaInicial) calibra `marca` (TV/patrocínio) de cada clube para folha ≈ 62% da receita e dá caixa de 25% da receita; a tela multiplica por 15 (ESCALA). Medido em 10 temporadas (`app/src/tools/sim_economia_mundo.ts`): folha/receita estável 0,60, nenhum caixa negativo, mas o caixa mediano sobe sem parar (falta imposto/gasto que drene riqueza). Antes: com a base real, valor de mercado, receita e salário estão pequenos (craque de nota 86 vale ~R$ 2 mi; caixa inicial dos clubes é 0). Falta calibrar a escala por reputação/liga (ex.: caixa inicial e receita por reputação; valor de mercado em R$ coerente com o mundo real) e decidir moeda por país. Decisão do dono: quanto realismo.
- **Janelas de transferência**: o mercado do jogador hoje está aberto o ano todo; falta janela (verão/inverno) como no concorrente.
- **Cores dos clubes**: reais só na Série A (data.js); os demais são sorteados. Fonte possível: Wikidata/Wikipedia (infobox de camisa).
- **Ligas sem elenco real**: ligas coletadas da Wikipedia têm clubes/estádios reais, mas jogadores com nome inventado do país. Segunda divisão fora do Brasil não existe.
- **Save**: IndexedDB funciona; falta múltiplos slots e exportar/importar save.
- **Jogo ao vivo**: pausas fixas (intervalo, 60', 75'); falta ordens condicionais na tela e pênaltis ao vivo.
- **Tela "Simular o mundo"**: com progresso, minimizar e parar (o motor tem o callback de progresso).
