import { describe, expect, it } from 'vitest';
import { atualizarEstrela } from '../src/engine/estrelas';
import type { JogadorBase } from '../src/dados/formato';
import { gerarBase } from '../src/dados/gerar_base';

const base = gerarBase(1, 8).jogadores[0]!;
const prem = (id: string, o: { art?: boolean; melhor?: boolean; time?: boolean }) => ({ ...(o.art ? { artilheiro: id } : {}), ...(o.melhor ? { melhor: id } : {}), timeDoAno: o.time ? [id] : [] });

describe('estrelas', () => {
  it('um ano de destaque forte vira amarela; só time do ano não basta', () => {
    expect(atualizarEstrela(base, prem(base.id, { melhor: true })).estrela).toBe(1);
    expect(atualizarEstrela(base, prem(base.id, { time: true })).estrela).toBe(0);
  });
  it('3 anos seguidos de destaque como amarela viram vermelha', () => {
    let j: JogadorBase = base;
    j = atualizarEstrela(j, prem(base.id, { art: true, time: true })); expect(j.estrela).toBe(1);
    j = atualizarEstrela(j, prem(base.id, { art: true, time: true })); expect(j.estrela).toBe(1);
    j = atualizarEstrela(j, prem(base.id, { art: true, time: true })); expect(j.estrela).toBe(2);
  });
  it('dois prêmios de melhor jogador levam à vermelha', () => {
    let j = atualizarEstrela(base, prem(base.id, { melhor: true }));
    j = atualizarEstrela(j, prem(base.id, { melhor: true }));
    expect(j.estrela).toBe(2);
  });
  it('sem destaque a estrela cai aos poucos', () => {
    let j: JogadorBase = { ...base, estrela: 2 };
    j = atualizarEstrela(j, prem('x', {})); expect(j.estrela).toBe(2);
    j = atualizarEstrela(j, prem('x', {})); expect(j.estrela).toBe(1);
    j = atualizarEstrela(j, prem('x', {})); j = atualizarEstrela(j, prem('x', {})); expect(j.estrela).toBe(0);
  });
});
