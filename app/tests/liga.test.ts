import { describe, expect, it } from 'vitest';
import { calendario, simularLiga } from '../src/engine/liga';
import { criarTime } from '../src/dados/gerador';

describe('liga', () => {
  it('calendário de 20 times: 38 rodadas, 380 jogos, todos jogam 1x por rodada e 2x contra cada rival (1 casa, 1 fora)', () => {
    const ids = Array.from({ length: 20 }, (_, i) => `t${i}`);
    const c = calendario(ids);
    expect(c.length).toBe(380);
    expect(Math.max(...c.map((j) => j.rodada))).toBe(38);
    for (let r = 1; r <= 38; r++) {
      const vistos = new Set<string>();
      for (const j of c.filter((x) => x.rodada === r)) { vistos.add(j.casa); vistos.add(j.fora); }
      expect(vistos.size).toBe(20);
    }
    const pares = new Set(c.map((j) => `${j.casa}>${j.fora}`));
    expect(pares.size).toBe(380);
  });
  it('número ímpar de times: folga rotativa', () => {
    const c = calendario(['a', 'b', 'c', 'd', 'e'], false);
    expect(c.length).toBe(10);
  });
  it('temporada simulada: pontos batem com resultados e time mais forte tende a ficar no topo', () => {
    const times = Array.from({ length: 12 }, (_, i) => criarTime(100 + i, `t${i}`, `Time ${i}`, 56 + i * 2));
    const s = simularLiga(times, 7);
    expect(s.jogos.length).toBe(132);
    const pts = s.tabela.reduce((a, l) => a + l.pts, 0);
    const emp = s.jogos.filter((j) => j.placar[0] === j.placar[1]).length;
    expect(pts).toBe((132 - emp) * 3 + emp * 2);
    const topo = s.tabela.slice(0, 3).map((l) => l.id);
    expect(topo.some((id) => id === 't11' || id === 't10' || id === 't9')).toBe(true);
    expect(s.tabela.slice(-3).map((l) => l.id).some((id) => id === 't0' || id === 't1' || id === 't2')).toBe(true);
  });
  it('determinismo', () => {
    const times = Array.from({ length: 8 }, (_, i) => criarTime(200 + i, `t${i}`, `T${i}`, 60 + i));
    expect(simularLiga(times, 3).tabela.map((l) => l.pts)).toEqual(simularLiga(times, 3).tabela.map((l) => l.pts));
  });
});
