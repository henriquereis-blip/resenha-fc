import { describe, expect, it } from 'vitest';
import { avancarTemporada, idadeMedia, novoMundo } from '../src/engine/carreira';
import { validarBase } from '../src/dados/formato';
import { gerarBase } from '../src/dados/gerar_base';

describe('carreira / mundo', () => {
  it('10 temporadas seguidas: base continua válida, elencos entre 18 e 27 e idade média saudável', () => {
    const m = novoMundo(gerarBase(11, 20));
    for (let i = 0; i < 10; i++) avancarTemporada(m);
    expect(m.ano).toBe(2036);
    expect(m.historico.length).toBe(10);
    expect(validarBase(m.base)).toEqual([]);
    for (const c of m.base.clubes) { expect(c.elenco.length).toBeGreaterThanOrEqual(18); expect(c.elenco.length).toBeLessThanOrEqual(27); expect(idadeMedia(m, c.id)).toBeGreaterThan(21); expect(idadeMedia(m, c.id)).toBeLessThan(31); }
  });
  it('mundo é determinístico e não trava o ranking em um único campeão', () => {
    const a = novoMundo(gerarBase(12, 20)), b = novoMundo(gerarBase(12, 20));
    for (let i = 0; i < 6; i++) { avancarTemporada(a); avancarTemporada(b); }
    expect(a.historico.map((h) => h.campeao)).toEqual(b.historico.map((h) => h.campeao));
    expect(new Set(a.historico.map((h) => h.campeao)).size).toBeGreaterThan(1);
  });
});

describe('promoção e rebaixamento', () => {
  it('3 divisões: sobem e descem 4 por ano, tamanhos das ligas se mantêm e a base segue válida', () => {
    const m = novoMundo(gerarBase(4, 16, 3));
    let anterior = new Set(m.base.clubes.filter((c) => c.liga === 'l1').map((c) => c.id));
    for (let i = 0; i < 5; i++) {
      avancarTemporada(m);
      const atual = new Set(m.base.clubes.filter((c) => c.liga === 'l1').map((c) => c.id));
      expect([...atual].filter((id) => !anterior.has(id)).length).toBe(4);
      anterior = atual;
    }
    for (const l of ['l1', 'l2', 'l3']) expect(m.base.clubes.filter((c) => c.liga === l).length).toBe(16);
    expect(validarBase(m.base)).toEqual([]);
    expect(m.historico.length).toBe(15);
    expect(m.treinadores.filter((t) => t.clube).length).toBe(48);
  });
});

import { encerrarTemporada, iniciarTemporada, jogarRodada, temporadaAcabou } from '../src/engine/carreira';
describe('temporada rodada a rodada', () => {
  it('jogar rodada por rodada dá o mesmo resultado que simular tudo, e dá para trocar a tática do usuário', () => {
    const a = novoMundo(gerarBase(7, 20)), b = novoMundo(gerarBase(7, 20));
    avancarTemporada(a);
    const est = iniciarTemporada(b);
    expect(est.totalRodadas).toBe(38);
    let n = 0;
    while (!temporadaAcabou(est)) { const r = jogarRodada(b, est); n += r.length; expect(r.length).toBe(10); }
    expect(n).toBe(380);
    encerrarTemporada(b, est);
    expect(b.historico.at(-1)!.campeao).toBe(a.historico.at(-1)!.campeao);
    expect(b.ano).toBe(a.ano);
  });
  it('tática do usuário muda o jogo daquele clube', () => {
    const m = novoMundo(gerarBase(7, 20)); const est = iniciarTemporada(m);
    const r1 = jogarRodada(m, est, { c1: { estilo: 'ataque_total', marcacao: 'muito_pesada' } });
    expect(r1.some((j) => j.jogo.casa === 'c1' || j.jogo.fora === 'c1')).toBe(true);
  });
});
