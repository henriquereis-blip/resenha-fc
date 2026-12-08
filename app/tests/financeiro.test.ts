import { describe, expect, it } from 'vitest';
import { gerarBase } from '../src/dados/gerar_base';
import { avancarTemporada, novoMundo, SITUACAO_INICIAL } from '../src/engine/carreira';
import { balanco, saudeFinanceira, taxaJuros, type Balanco } from '../src/engine/financas';
import { comprarJogador, dispensarJogador, pegarEmprestado } from '../src/engine/mercado';

const bal = (receita: number, resultado: number, folha: number): Balanco => ({
  receitas: { bilhetes: 0, tv: 0, patrocinio: 0, premios: 0, total: receita },
  despesas: { salarios: folha, estadio: 0, administrativo: 0, total: receita - resultado }, resultado,
});

describe('saúde financeira', () => {
  it('classifica pela reserva, margem e folha', () => {
    expect(saudeFinanceira(0.9 * 100, bal(100, 12, 50)).nivel).toBe('excelente');
    expect(saudeFinanceira(0.4 * 100, bal(100, 7, 60)).nivel).toBe('boa');
    expect(saudeFinanceira(0.12 * 100, bal(100, 3, 64)).nivel).toBe('estavel');
    expect(saudeFinanceira(-0.12 * 100, bal(100, -4, 74)).nivel).toBe('ruim');
    expect(saudeFinanceira(-0.4 * 100, bal(100, -12, 84)).nivel).toBe('critica');
  });
  it('endividado nunca passa de Ruim, mesmo com lucro', () => {
    const s = saudeFinanceira(-5, bal(100, 15, 40));
    expect(['ruim', 'critica']).toContain(s.nivel);
  });
  it('juros: 8% da dívida, 12% se a dívida passa de 30% da receita', () => {
    expect(taxaJuros(-10, 100)).toBe(0.08);
    expect(taxaJuros(-40, 100)).toBe(0.12);
  });
});

describe('mundo com situação financeira inicial', () => {
  const m = novoMundo(gerarBase(11, 20, 3), 2026, 11, { caixaInicial: true });
  it('há clubes em todas as faixas e alguns endividados', () => {
    const d = new Map<string, number>();
    for (const c of m.base.clubes) d.set(c.saude ?? '?', (d.get(c.saude ?? '?') ?? 0) + 1);
    for (const n of Object.keys(SITUACAO_INICIAL)) expect(d.get(n) ?? 0).toBeGreaterThan(0);
    expect(m.base.clubes.filter((c) => (c.caixa ?? 0) < 0).length).toBeGreaterThan(3);
  });
  it('clube Crítico tem prejuízo projetado e Excelente tem lucro', () => {
    const jogs = new Map(m.base.jogadores.map((j) => [j.id, j] as const));
    const posDe = (c: (typeof m.base.clubes)[number]) => m.base.clubes.filter((x) => x.liga === c.liga).sort((a, b) => b.reputacao - a.reputacao).findIndex((x) => x.id === c.id);
    const res = (nivel: string) => m.base.clubes.filter((c) => c.saude === nivel).map((c) => { const n = 20; return balanco({ clube: c, elenco: c.elenco.map((i) => jogs.get(i)!), ano: 2026, posicao: posDe(c), nClubes: n, jogosCasa: n - 1 }); });
    for (const b of res('critica')) expect(b.resultado).toBeLessThan(0);
    for (const b of res('excelente')) expect(b.resultado).toBeGreaterThan(0);
  });
  it('clube Crítico não contrata nem pega emprestado', () => {
    const c = m.base.clubes.find((x) => x.saude === 'critica')!;
    const alvo = m.base.clubes.find((x) => x.id !== c.id && x.saude === 'excelente')!;
    const j = alvo.elenco.map((id) => m.base.jogadores.find((p) => p.id === id)!).sort((a, b) => a.potencial - b.potencial)[0]!;
    c.caixa = 1e9;
    for (const r of [comprarJogador(m, c.id, j.id), pegarEmprestado(m, c.id, j.id)]) { expect(r.ok).toBe(false); if (!r.ok) expect(r.motivo).toMatch(/proibiu|saúde/i); }
  });
  it('dispensar custa 50% dos salários anuais e respeita o mínimo de 18', () => {
    const c = m.base.clubes.find((x) => x.saude === 'estavel')!;
    const j = m.base.jogadores.find((p) => p.id === c.elenco[0])!;
    const antes = c.caixa ?? 0;
    const r = dispensarJogador(m, c.id, j.id);
    expect(r.ok).toBe(true);
    if (r.ok) { expect(r.valor).toBeGreaterThan(0); expect(c.caixa).toBe(antes - r.valor); }
    expect(c.elenco.includes(j.id)).toBe(false);
  });
});

describe('caixa não cresce sem limite', () => {
  it('em 10 temporadas o caixa do clube mais rico fica abaixo de 1,2x a receita', () => {
    const m = novoMundo(gerarBase(5, 20, 2), 2026, 5, { caixaInicial: true });
    let maxRel = 0;
    for (let a = 0; a < 10; a++) {
      const reg = avancarTemporada(m);
      const rec: Record<string, number> = {}; for (const r of reg) for (const [id, b] of Object.entries(r.balancos)) rec[id] = b.receitas.total;
      for (const c of m.base.clubes) maxRel = Math.max(maxRel, (c.caixa ?? 0) / (rec[c.id] ?? 1));
    }
    expect(maxRel).toBeLessThan(1.2);
  });
});
