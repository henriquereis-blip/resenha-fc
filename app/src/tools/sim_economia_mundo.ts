import { readFileSync } from 'node:fs';
import { novoMundo, avancarTemporada } from '../engine/carreira';
const base = JSON.parse(readFileSync('public/base_dev.json', 'utf8'));
const m = novoMundo(base, 2026, 3, { caixaInicial: true });
const med = (a: number[]) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)]!;
for (let a = 0; a < 10; a++) {
  const reg = avancarTemporada(m);
  const cx = m.base.clubes.map((c) => c.caixa ?? 0);
  const rat = reg.flatMap((r) => Object.values(r.balancos).map((b) => b.despesas.salarios / b.receitas.total));
  console.log(`ano ${m.ano} caixa<0: ${cx.filter((x) => x < 0).length}/${cx.length} | caixa mediano ${Math.round(med(cx))} | folha/receita mediana ${med(rat).toFixed(2)} | vendas forçadas ${reg.reduce((s, r) => s + r.vendas, 0)} | negócios ${reg[0]!.negocios.length}`);
}
