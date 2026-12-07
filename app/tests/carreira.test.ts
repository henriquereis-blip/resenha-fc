import { describe, expect, it } from 'vitest';
import { simularCopa, chavear } from '../src/engine/copa';
import { aposenta, evoluir, overallMedio } from '../src/engine/evolucao';
import { createRng } from '../src/engine/rng';
import { gerarBase } from '../src/dados/gerar_base';
import { clubeParaTime } from '../src/dados/ponte';

describe('copa', () => {
  it('chaveamento com folga quando não é potência de 2', () => {
    const c = chavear(['a', 'b', 'c', 'd', 'e', 'f'], 1);
    expect(c.length).toBe(8);
    expect(c.filter((x) => x === null).length).toBe(2);
  });
  it('copa de 20 times tem campeão, vice e 19 jogos; decide jogos empatados', () => {
    const b = gerarBase(4, 20);
    const times = b.clubes.map((c) => clubeParaTime(b, c.id));
    const r = simularCopa(times, 3);
    expect(r.jogos.length).toBe(19);
    expect(r.campeao).not.toBe(r.vice);
    expect(r.jogos.at(-1)!.fase).toBe('Final');
    for (const j of r.jogos) expect([j.casa, j.fora]).toContain(j.vencedor);
  });
  it('zebra acontece: o mais forte não ganha sempre', () => {
    const b = gerarBase(4, 16);
    const times = b.clubes.map((c) => clubeParaTime(b, c.id));
    const camp = new Map<string, number>();
    for (let s = 0; s < 60; s++) { const r = simularCopa(times, s + 1); camp.set(r.campeao, (camp.get(r.campeao) ?? 0) + 1); }
    expect(camp.size).toBeGreaterThan(3);
    expect(Math.max(...camp.values())).toBeLessThan(40);
  });
});

describe('evolução', () => {
  const base = gerarBase(6, 8);
  it('jovem cresce, veterano cai (média de muitos jogadores)', () => {
    const rng = createRng(1);
    let dj = 0, nj = 0, dv = 0, nv = 0;
    for (const j of base.jogadores) {
      const idade = 2027 - j.nasc;
      const n = evoluir(j, 2027, rng);
      const d = overallMedio(n) - overallMedio(j);
      if (idade <= 22) { dj += d; nj++; } else if (idade >= 31) { dv += d; nv++; }
    }
    expect(dj / nj).toBeGreaterThan(0.5);
    expect(dv / nv).toBeLessThan(-0.3);
  });
  it('atributos ficam entre 1 e 99', () => {
    const rng = createRng(2);
    let j = base.jogadores[0]!;
    for (let a = 2027; a < 2050; a++) j = evoluir(j, a, rng);
    for (const v of Object.values(j.attrs)) { expect(v).toBeGreaterThanOrEqual(1); expect(v).toBeLessThanOrEqual(99); }
  });
  it('aposentadoria só depois dos 33', () => {
    const rng = createRng(3);
    const novo = { ...base.jogadores[0]!, nasc: 2000 };
    for (let i = 0; i < 200; i++) expect(aposenta(novo, 2027, rng)).toBe(false);
    const velho = { ...base.jogadores[1]!, pos: 'ST' as const, nasc: 1988 };
    let n = 0; for (let i = 0; i < 200; i++) if (aposenta(velho, 2027, rng)) n++;
    expect(n).toBeGreaterThan(80);
  });
});
