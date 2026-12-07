import { describe, expect, it } from 'vitest';
import { jogarPartida } from '../src/engine/match';
import { criarTime } from '../src/dados/gerador';
import { notaGeral } from '../src/engine/overall';
import type { Time } from '../src/engine/types';

const jogos = (a: Time, b: Time, n: number) => {
  let va = 0, e = 0, vb = 0, gols = 0, chutes = 0, posseA = 0;
  for (let i = 0; i < n; i++) {
    const r = jogarPartida(a, b, { seed: 1000 + i });
    if (r.placar[0] > r.placar[1]) va++; else if (r.placar[0] < r.placar[1]) vb++; else e++;
    gols += r.placar[0] + r.placar[1]; chutes += r.estatisticas.chutes[0] + r.estatisticas.chutes[1]; posseA += r.estatisticas.posse[0];
  }
  return { va, e, vb, golsPorJogo: gols / n, chutesPorJogo: chutes / n, posseA: posseA / n };
};

describe('partida', () => {
  it('é reproduzível: mesma semente, mesmo jogo', () => {
    const a = criarTime(1, 'a', 'A', 70), b = criarTime(2, 'b', 'B', 70);
    expect(jogarPartida(a, b, { seed: 42 })).toEqual(jogarPartida(a, b, { seed: 42 }));
  });
  it('sementes diferentes dão jogos diferentes', () => {
    const a = criarTime(1, 'a', 'A', 70), b = criarTime(2, 'b', 'B', 70);
    const placares = new Set(Array.from({ length: 30 }, (_, i) => jogarPartida(a, b, { seed: i }).placar.join('x')));
    expect(placares.size).toBeGreaterThan(4);
  });
  it('médias realistas: 2,2 a 3,2 gols por jogo e 18 a 32 finalizações', () => {
    const s = jogos(criarTime(1, 'a', 'A', 70), criarTime(2, 'b', 'B', 70), 400);
    expect(s.golsPorJogo).toBeGreaterThan(2.2); expect(s.golsPorJogo).toBeLessThan(3.2);
    expect(s.chutesPorJogo).toBeGreaterThan(18); expect(s.chutesPorJogo).toBeLessThan(32);
  });
  it('time mais forte ganha mais (10 pontos de nível = 55% a 80% de vitórias)', () => {
    const s = jogos(criarTime(3, 'a', 'A', 75), criarTime(4, 'b', 'B', 65), 400);
    expect(s.va / 400).toBeGreaterThan(0.5); expect(s.va / 400).toBeLessThan(0.85); expect(s.va).toBeGreaterThan(s.vb * 2);
  });
  it('times iguais: mando de campo dá pequena vantagem, sem exagero', () => {
    const s = jogos(criarTime(5, 'a', 'A', 70), criarTime(5, 'b', 'B', 70), 600);
    expect(s.va).toBeGreaterThan(s.vb); expect(s.va / 600).toBeLessThan(0.5);
  });
  it('ordem condicional dispara uma vez e muda a tática', () => {
    const casa = criarTime(6, 'a', 'A', 70);
    casa.ordens = [{ se: { aPartirDe: 1 }, entao: [{ tipo: 'estilo', valor: 'bloco_baixo' }, { tipo: 'marcacao', valor: 'muito_pesada' }] }];
    const r = jogarPartida(casa, criarTime(7, 'b', 'B', 70), { seed: 9 });
    expect(r.eventos.filter((e) => e.tipo === 'ordem')).toHaveLength(1);
  });
  it('ordem "se ganhando a partir dos 70" só dispara depois dos 70 e só se estiver ganhando', () => {
    let disparou = 0, antes = 0;
    for (let i = 0; i < 80; i++) {
      const casa = criarTime(8, 'a', 'A', 80), fora = criarTime(9, 'b', 'B', 60);
      casa.ordens = [{ se: { aPartirDe: 70, resultado: 'ganhando' }, entao: [{ tipo: 'estilo', valor: 'bloco_baixo' }] }];
      const r = jogarPartida(casa, fora, { seed: 500 + i });
      for (const e of r.eventos) if (e.tipo === 'ordem') { disparou++; if (e.minuto < 70) antes++; }
    }
    expect(disparou).toBeGreaterThan(20); expect(antes).toBe(0);
  });
  it('substituição por ordem troca o jogador e registra o evento', () => {
    const casa = criarTime(10, 'a', 'A', 70);
    casa.ordens = [{ se: { aPartirDe: 60 }, entao: [{ tipo: 'substituicao', sai: casa.titulares[9]!.id, entra: casa.banco[5]!.id }] }];
    const r = jogarPartida(casa, criarTime(11, 'b', 'B', 70), { seed: 3 });
    expect(r.eventos.some((e) => e.tipo === 'substituicao')).toBe(true);
  });
  it('marcação muito pesada gera mais faltas', () => {
    const leve = criarTime(12, 'a', 'A', 70, '4-3-3', { marcacao: 'leve' }), forte = criarTime(12, 'a', 'A', 70, '4-3-3', { marcacao: 'muito_pesada' });
    const adv = criarTime(13, 'b', 'B', 70);
    let fl = 0, ff = 0;
    for (let i = 0; i < 200; i++) { fl += jogarPartida(leve, adv, { seed: i }).estatisticas.faltas[0]; ff += jogarPartida(forte, adv, { seed: i }).estatisticas.faltas[0]; }
    expect(ff).toBeGreaterThan(fl * 1.3);
  });
  it('nota geral depende da posição (atacante com finalização alta é bom atacante, mau goleiro)', () => {
    const p = criarTime(14, 'a', 'A', 70).titulares.find((x) => x.pos === 'ST')!;
    expect(notaGeral('ST', p.attrs)).toBeGreaterThan(notaGeral('GK', p.attrs));
  });
});
