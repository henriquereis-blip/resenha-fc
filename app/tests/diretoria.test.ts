import { describe, expect, it } from 'vitest';
import { aceitarSAF, avaliar, conferirSAF, metaDePosicao, propostaSAF } from '../src/engine/diretoria';
import { gerarBase } from '../src/dados/gerar_base';

describe('diretoria', () => {
  const b = gerarBase(1, 20);
  it('meta acompanha a reputação: clube grande exige título, pequeno só não cair', () => {
    expect(metaDePosicao(b.clubes[0]!, b.clubes)).toBeLessThanOrEqual(2);
    expect(metaDePosicao(b.clubes[19]!, b.clubes)).toBeGreaterThan(14);
  });
  it('confiança tem inércia e proteção no primeiro ano', () => {
    const ruim = avaliar({ confianca: 60, temporadasNoCargo: 0 }, 18, 8, 20, 0, 10000);
    expect(ruim.demitido).toBe(false);
    let est = { confianca: 60, temporadasNoCargo: 1 }; let demitido = false;
    for (let i = 0; i < 3 && !demitido; i++) { const a = avaliar(est, 19, 8, 20, -9000, 10000); est = { confianca: a.confianca, temporadasNoCargo: est.temporadasNoCargo + 1 }; demitido = a.demitido; }
    expect(demitido).toBe(true);
    expect(avaliar({ confianca: 60, temporadasNoCargo: 3 }, 1, 8, 20, 5000, 10000).confianca).toBeGreaterThan(70);
  });
  it('SAF só é oferecida em crise e vira negociação com condições', () => {
    const c = JSON.parse(JSON.stringify(b.clubes[10]));
    expect(propostaSAF(c, b.clubes, 15000)).toBeNull();
    c.caixa = -8000;
    const p = propostaSAF(c, b.clubes, 15000)!;
    expect(p.condicoes.length).toBe(3);
    aceitarSAF(c, p, 2026);
    expect(c.caixa).toBeGreaterThan(8000); expect(c.saf).toBeDefined();
    expect(conferirSAF(c, 2027, 20)).toBeNull();
    const rep = c.reputacao;
    expect(conferirSAF(c, 2029, 20)).toContain('falhou');
    expect(c.reputacao).toBeLessThan(rep); expect(c.saf).toBeUndefined();
  });
});
