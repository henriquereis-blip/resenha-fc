# Plano do novo jogo (duas frentes em paralelo)

Decisão do Henrique (07/12/2026): trabalhar em duas frentes ao mesmo tempo.
- **Frente A, Resenha FC (protótipo HTML):** congelado como versão final; só correção de bug e o que for "laboratório" para descobrir regra.
- **Frente B, produto novo (`app/`):** reescrita em TypeScript, Android primeiro, depois iPhone.

## 1. Princípios
1. **Qualidade primeiro, lucro depois.** Ser o melhor manager de futebol mobile, não o mais rápido de lançar.
2. **Profundidade que o jogador sente.** Cada nota tem motivo visível (atributos), cada decisão tem consequência explicada.
3. **Motor separado da interface** (o motor roda sem tela, em teste automático e em qualquer lugar).
4. **Tudo medido.** Todo número de balanceamento tem simulação e teste; nada de ajuste "no olho".
5. **Sem licença no início:** base própria + importador. Nada do concorrente (arte, texto, nome) entra no produto.
6. **Carreira nunca trava no teste grátis.** O Premium libera conteúdo, não fecha o jogo em andamento.

## 2. Arquitetura (`app/`)

```
app/
  src/engine/      motor puro (sem tela, sem navegador): partida, campeonato, mercado, finanças, mundo
  src/dados/       geradores e formato da base (jogadores, clubes, ligas) + importador
  src/tools/       simulações de balanceamento (npm run sim)
  tests/           testes automáticos (vitest)
  (próximo) src/ui/   interface (Svelte ou React) e telas
  (próximo) android/  projeto Capacitor
```

**Tecnologia:** TypeScript estrito + Vitest + (interface) Svelte ou React + Vite + **Capacitor** (Android primeiro; o iPhone sai do mesmo código).
**Saves:** IndexedDB/SQLite no aparelho, com versão de formato e migração; backup opcional na nuvem.
**Dados:** formato aberto (JSON versionado), **editor** e **importador** de arquivo da comunidade.

## 3. O que já existe na frente B
- Projeto TypeScript com testes (`npm test`) e ferramenta de medição (`npm run sim`).
- **Motor de partida:** 13 atributos por jogador, nota geral derivada por posição, partida minuto a minuto com eventos, posse,
  finalizações, faltas, cartões, cansaço, notas, 8 estilos, marcação (3 níveis), foco de ataque, linha defensiva, 4 formações,
  **ordens condicionais**, substituições por ordem, mando de campo. Calibrado: 2,64 gols/jogo, 22 finalizações, 3,6 amarelos,
  0,14 expulsões, 28% de empates, favorito 10 pontos acima ganha ~72%. 10 testes passando.

## 4. Roteiro de construção (frente B)

| Marco | Entrega | Critério de pronto |
|---|---|---|
| M1 | **Partida completa** | + pênaltis interativos, lesões, prorrogação, árbitro, clima, momentos de destaque, comentário (texto) |
| M2 | **Campeonato e calendário** | Pontos corridos, mata-mata, grupos, estaduais; calendário real; simulação de várias ligas; testes de classificação |
| M3 | **Elenco e evolução** | Atributos que evoluem por idade/treino/jogo/lesão; potencial; moral; entrosamento; contrato |
| M4 | **Mercado** | Proposta com probabilidade, contraproposta, parcelamento, empréstimo com salário dividido, revenda, leilão, janelas, olheiros |
| M5 | **Finanças** | Mês típico, extrato, bilheteria por tipo de jogo e setor, loja, patrocínios (3 espaços, negociação), dívida, estádio em fases, imposto |
| M6 | **Diretoria e carreira** | Objetivos, confiança, demissão, convites, reputação do técnico, dança das cadeiras, seleções |
| M7 | **Mundo vivo** | Todas as ligas simuladas, transferências, técnicos, artilharia, prêmios (trazer o que já aprendemos no protótipo) |
| M8 | **Narrativa** | Vestiário, ídolos, rivalidades, imprensa, torcida, eventos de temporada |
| M9 | **Interface mobile** | Design system, telas principais, partida ao vivo, tutorial, acessibilidade |
| M10 | **Base de dados** | Base própria + editor + importador + política de atualização |
| M11 | **Loja** | Capacitor, compras (teste de 7 dias + Premium), privacidade, teste fechado do Google, publicação |

Estimativa honesta: M1–M8 (motor completo) em ~2 meses de trabalho contínuo; M9–M11 em mais ~1 a 2 meses.

## 5. O que trazer do protótipo (já descoberto e medido)
Regras de demissão estável, confiança da diretoria, torcida com ídolo e motivos, dívida com mínimo da diretoria, eras táticas,
estilos com efeito medido, base com meia estrela e meta proporcional, formador recebe 5%, imposto sobre caixa alto,
mundo vivo, técnicos e prêmios, Melhor do Mundo. **O motor novo reaproveita os números; não copia o código.**

## 6. Frente A: melhorias que valem fazer no protótipo (laboratório, ordem sugerida)
Ideias vindas da análise do concorrente (ver `ANALISE_LIGAFOOT.md`), úteis para **descobrir a regra** antes de reescrever:
1. Mercado com **probabilidade de aceite e contraproposta**.
2. **Ordens condicionais** na partida.
3. **Mês típico** nas finanças ("as receitas cobrem X% dos custos").
4. **Patrocínio em 3 espaços** com negociação.
5. **Pênaltis interativos.**
Regra: só vira feature do produto novo o que foi medido no protótipo.

## 7. Riscos
- **Direitos de imagem e marca** (decidido: sem licença no começo; base própria + importador).
- **Escopo:** é um projeto grande; mitigar com marcos pequenos e sempre jogável.
- **Concorrente atualizando rápido:** a vantagem do Resenha FC é profundidade e narrativa, não volume de base.
- **Apple/Google:** regras de compra, privacidade e teste fechado do Google (14 dias).
