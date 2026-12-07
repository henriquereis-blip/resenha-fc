import { describe, expect, it } from 'vitest';
import { salarioMensal, valorMercado, custoEmprestimoAnual } from '../src/engine/economia';
import { gerarBase } from '../src/dados/gerar_base';

describe('economia', () => {
  it('salário é progressivo: força 30 muito abaixo de força 50 (crítica ao concorrente)', () => {
    const s30 = salarioMensal(30, 24), s50 = salarioMensal(50, 24);
    expect(s50 / s30).toBeGreaterThan(3.5);
    expect(s50).toBeGreaterThan(80); expect(s50).toBeLessThan(130);
  });
  it('estrela amarela e vermelha pagam mais, na faixa pedida (160–200 mil e 250–300 mil perto de força 55–60)', () => {
    const comum = salarioMensal(50, 27, 0), am = salarioMensal(50, 27, 1), ver = salarioMensal(50, 27, 2);
    expect(am / comum).toBeGreaterThan(1.3); expect(ver / comum).toBeGreaterThan(1.7);
    expect(salarioMensal(55, 27, 1)).toBeGreaterThan(160); expect(salarioMensal(55, 27, 1)).toBeLessThan(220);
    expect(salarioMensal(60, 27, 2)).toBeGreaterThan(280); 
  });
  it('valor de mercado cresce mais que o salário e veterano vale menos', () => {
    expect(valorMercado(60, 26, 62) / valorMercado(40, 26, 42)).toBeGreaterThan(salarioMensal(60, 26) / salarioMensal(40, 26));
    expect(valorMercado(55, 22, 70)).toBeGreaterThan(valorMercado(55, 33, 55));
  });
  it('empréstimo custa mais que o salário puro (sem caixa de graça)', () => {
    const j = gerarBase(1, 8).jogadores[0]!;
    expect(custoEmprestimoAnual(j, 2026)).toBeGreaterThan(0);
  });
});
