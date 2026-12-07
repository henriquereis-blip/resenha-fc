import { describe, expect, it } from 'vitest';
import { ampliarEstadio, concluirObras, efeitos, iniciarObra, nivelDe } from '../src/engine/investimentos';
import { gerarBase } from '../src/dados/gerar_base';
import { balanco } from '../src/engine/financas';

const clube = () => { const b = gerarBase(2, 20); return { b, c: b.clubes[5]! }; };
describe('investimentos', () => {
  it('obra desconta caixa, leva 1 temporada, sobe o nível e respeita limites', () => {
    const { c } = clube(); c.caixa = 20000;
    const r = iniciarObra(c, 'campo_treino', 2026);
    expect(r.ok).toBe(true); expect(c.caixa).toBeLessThan(20000);
    expect(nivelDe(c, 'campo_treino')).toBe(0);
    expect(iniciarObra(c, 'campo_treino', 2026).ok).toBe(false);
    expect(iniciarObra(c, 'base', 2026).ok).toBe(true);
    expect(iniciarObra(c, 'dep_medico', 2026).ok).toBe(false);   // máx. 2 obras
    expect(concluirObras(c, 2027)).toEqual(['campo_treino', 'base']);
    expect(nivelDe(c, 'campo_treino')).toBe(1);
  });
  it('sem caixa não constrói', () => { const { c } = clube(); c.caixa = 10; expect(iniciarObra(c, 'base', 2026).ok).toBe(false); });
  it('efeitos escalam com o nível e marketing aumenta a receita (mas custa manutenção)', () => {
    const { b, c } = clube(); c.caixa = 1e6;
    const elenco = c.elenco.map((id) => b.jogadores.find((j) => j.id === id)!);
    const e = { clube: c, elenco, ano: 2026, posicao: 3, nClubes: 20, jogosCasa: 19 };
    const antes = balanco(e);
    c.investimentos = { comercial: 5 };
    const depois = balanco(e);
    expect(depois.receitas.bilhetes).toBeGreaterThan(antes.receitas.bilhetes * 1.15);
    expect(depois.despesas.administrativo).toBeGreaterThan(antes.despesas.administrativo);
    c.investimentos = { dep_medico: 5 };
    expect(efeitos(c).lesao).toBeLessThan(0.7);
  });
  it('ampliar estádio exige demanda', () => {
    const { c } = clube(); c.caixa = 1e6;
    expect(ampliarEstadio(c, 0.6).ok).toBe(false);
    const cap = c.capacidade; expect(ampliarEstadio(c, 0.9).ok).toBe(true); expect(c.capacidade).toBeGreaterThan(cap);
  });
});
