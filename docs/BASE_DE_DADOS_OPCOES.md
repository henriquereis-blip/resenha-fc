# Base de dados real e atualizável: opções e custos (pesquisa de 07/12/2026)

Objetivo do Henrique: base GRANDE, REAL e ATUALIZÁVEL, barata (pessoa física). Preços abaixo vieram de pesquisa na web em 07/12/2026 e **precisam ser conferidos na página oficial antes de assinar** (planos mudam).

## O que se pode usar e o que não se pode (regra de ouro)
- **Fatos** (nome, data de nascimento, nacionalidade, posição, clube, transferências, resultados) são o que dá para ter real. Direito de imagem do jogador ainda é um risco em alguns países (decisão do dono: seguir sem licença, com importador).
- **Notas de jogador (overall/atributos): sempre nossas.** As do EA FC são da EA e não vão no app pago. Calculamos pelas estatísticas, idade, clube e liga.
- **Fotos e escudos:** não embarcar. Pacote opcional que o usuário importa (como no Brasfoot).

## Opções de fonte (da mais barata para a mais cara)

| Fonte | Custo | O que traz | Licença / cuidado |
|---|---|---|---|
| **Wikidata** | R$ 0 | Jogadores, clubes, nacionalidade, nascimento, equipes por período, títulos. Consulta por SPARQL. | **CC0 (domínio público): pode usar comercialmente, sem atribuição.** Cobertura boa em clubes grandes, irregular em divisões baixas. |
| **Wikipedia** (elencos) | R$ 0 | Elenco por clube e temporada (já temos coletor, `tools/wiki_squads.py`). | CC BY-SA: exige citar a fonte (atribuição no app) e as alterações dos dados seguem a mesma licença. Só fatos. |
| **openfootball / football-data.co.uk** | R$ 0 | Calendários e resultados históricos de ligas (CSV). | Conferir a licença de cada repositório. Serve para histórico e tabelas, não para elencos. |
| **API-Football** (api-football.com) | Grátis (100 pedidos/dia) ou **Pro US$ 19/mês** (7.500/dia) | Times, elencos, jogadores, transferências, técnicos, artilharia, ~1.200 ligas. | Ler os termos: uso em app publicado e armazenar os dados localmente. Estratégia barata: assinar o Pro **só no mês da atualização** (~3.000 clubes cabem em 1 dia de cota) e cancelar. |
| **TheSportsDB** | Grátis (limitado) ou ~US$ 9/mês | Times, jogadores, imagens. 600+ ligas. | **Uso comercial é incerto** (fontes divergem); pedir confirmação por escrito antes. |
| **Sportmonks** | a partir de ~€ 29/mês (Starter); elencos nos planos mais altos (Pro ~€ 249) | Muito completo, 2.200+ ligas. | Caro para o nosso caso. |
| **Transfermarkt / Kaggle (dumps)** | R$ 0 | Dados enormes. | **Não usar em produto pago**: raspado de site com termos proibitivos. Serve só como referência interna. |

## Recomendação (custo quase zero, legal e atualizável)
1. **Esqueleto real grátis:** Wikidata (CC0) + Wikipedia (com atribuição) para clubes, estádios, elencos e jogadores das ligas principais. Já temos parte coletada.
2. **Atualização barata:** API-Football **Pro por 1 mês** (US$ 19, ~R$ 100) uma ou duas vezes por ano, na janela de transferências, para trazer elencos novos. Cancelar depois. Antes de assinar, ler os termos de uso em app comercial.
3. **Notas próprias:** calcular overall e potencial por idade, minutos, gols/assistências, nível do clube e da liga. Nunca copiar nota de terceiros.
4. **Base como arquivo versionado:** o app baixa o arquivo atualizado (hospedado de graça no GitHub Pages ou Supabase Storage) sem precisar nova versão na loja; o editor/importador deixa a comunidade corrigir e acrescentar.
5. **Preencher o buraco:** onde não houver dado real (divisões baixas), gerar jogadores com nomes do país, como já fazemos.

**Custo estimado:** R$ 0 para começar; ~R$ 100 por atualização; ~R$ 200/ano se atualizar 2 vezes.

## Pendências para decidir
- Conferir termos de uso da API-Football para app publicado (armazenamento local e redistribuição).
- Decidir o recorte do lançamento (quantas ligas reais no dia 1: Brasil A–D, Europa top 5, Américas?). Quanto menor o recorte, mais confiável e barato.
- Advogado: direito de imagem e atribuição de licenças (consulta única).
