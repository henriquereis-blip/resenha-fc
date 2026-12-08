import { readFileSync, writeFileSync } from 'node:fs';
import { novoMundo, avancarTemporada } from '../engine/carreira';
const base = JSON.parse(readFileSync('public/base_dev.json', 'utf8'));
const semente = Number(process.env['SEMENTE'] ?? 3);
const m = novoMundo(base, 2026, semente, { caixaInicial: true });
const med = (a: number[]) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)]!;
const dist = () => { const d: Record<string, number> = {}; for (const c of m.base.clubes) d[c.saude ?? '?'] = (d[c.saude ?? '?'] ?? 0) + 1; return JSON.stringify(d); };
const linhas: string[] = [`inicio: ${dist()}`];
for (let a = 0; a < 10; a++) {
  const reg = avancarTemporada(m);
  const rec: Record<string, number> = {}; for (const r of reg) for (const [id, b] of Object.entries(r.balancos)) rec[id] = b.receitas.total;
  const rel = m.base.clubes.map((c) => (c.caixa ?? 0) / (rec[c.id] ?? 1));
  const fecho = m.base.clubes.map((c) => c.fecho);
  linhas.push(`ano ${m.ano} | caixa/receita: mediana ${med(rel).toFixed(2)} máx ${Math.max(...rel).toFixed(2)} mín ${Math.min(...rel).toFixed(2)} | em dívida ${rel.filter((x) => x < 0).length} | juros ${Math.round(fecho.reduce((s, f) => s + (f?.juros ?? 0), 0))} | distribuído ${Math.round(fecho.reduce((s, f) => s + (f?.distribuicao ?? 0), 0))} | contenções ${fecho.filter((f) => f?.contencao).length} | saúde ${dist()}`);
}
console.log(linhas.join('\n')); writeFileSync(`out/v_economia_s${semente}.txt`, linhas.join('\n') + '\n');
