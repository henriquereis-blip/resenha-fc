# Financeiro do jogo novo (app/) — regras e calibragem

Valores do jogo são próprios (não usam números reais). O motor guarda em "R$ mil" de uma escala interna; a tela multiplica por 5 (`ESCALA` em `app/src/ui/main.ts`).

## Saúde financeira (5 níveis)
Pontos 0–100 = 44 + reserva de caixa (em anos de receita) × 40 + margem do ano × 60 − excesso de folha acima de 90% da receita × 100. Endividado nunca passa de "Ruim".
| Nível | Pontos | Efeito |
|---|---|---|
| Excelente | ≥ 72 | patrocínio +4%; contratação livre |
| Boa | ≥ 56 | patrocínio +2%; contratação livre |
| Estável | ≥ 40 | sem bônus nem punição |
| Ruim | ≥ 24 | patrocínio −3%; só contrata se a folha ficar em até 75% da receita; juros de 8% sobre a dívida |
| Crítica | < 24 | patrocínio −8%; contratação proibida; juros de 12%; diretoria força venda se a dívida passar de 60% da receita |

## Situação inicial (sorteada por clube; o jogador pode escolher a do seu clube)
Excelente 10% (caixa +65% da receita, margem +12%), Boa 25% (+35%, +7%), Estável 35% (+12%, +3%), Ruim 22% (−12%, −4%), Crítica 8% (−40%, −12%). O multiplicador `marca` (TV e patrocínio) de cada clube é calibrado para a margem do nível.

## Freios para o caixa não crescer sem fim
1. **Distribuição aos sócios:** 40% do que passar de 0,35× a receita anual sai todo ano.
2. **Pressão salarial:** margem acima de 4% sobe a folha (até +12%/ano); abaixo, a folha é renegociada para baixo (até −10%/ano).
3. **Juros** sobre a dívida (8% ou 12%).
4. **IA em crise** (Ruim/Crítica com prejuízo) vende o maior salário fora dos 4 melhores (1 por ano); venda forçada se a dívida passar de 60% da receita.
5. **Rebaixamento** corta a `marca` em 25%; promoção sobe 20%.
6. **Choques:** 7% dos clubes por ano perdem patrocinador (−22%), 3% fecham contrato melhor (+12%).
7. A base (garotos) acompanha o nível do elenco atual, para a folha não encolher sozinha.

## Decisões do jogador
Preço do ingresso (barato/normal/caro), vender, **rescindir contrato** (custa 50% do salário anual), investimentos, escolher entre comprar, emprestar ou segurar quando a saúde limita.

## Medição (`app/src/tools/sim_economia_mundo.ts`, 10 temporadas, 946 clubes, saídas em `app/out/v_economia_s*.txt`)
Início: 82 Críticos, 235 Ruins, 357 Estáveis, 267 Bons, 85 Excelentes. Após 10 anos: ~11% em Ruim/Crítica, caixa/receita mediano 0,44 e máximo 0,98, 81 clubes endividados. Clubes em Crítica levam ~5 anos para se recuperar, com novas crises vindas de rebaixamento e choques.

## Pendente
Janelas de transferência; cobrar juros/folha por rodada em vez de só no fechamento; efeito da saúde na diretoria e na torcida; tuning com o dono (frequência de crises).
