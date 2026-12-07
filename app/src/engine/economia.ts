import type { JogadorBase } from '../dados/formato';
import { overallMedio } from './evolucao';

/** Valores em R$ mil. Salário é mensal; valor de mercado é o preço de venda. */
export type Estrela = 0 | 1 | 2;   // 0 comum, 1 amarela, 2 vermelha

export const MULT_ESTRELA: Record<Estrela, number> = { 0: 1, 1: 1.4, 2: 1.9 };

/** Curva progressiva de salário pela força: garoto de força 30 ≈ 20 mil, força 50 ≈ 100 mil, força 65 ≈ 230 mil. Estrela multiplica. */
export function salarioMensal(ovr: number, idade: number, estrela: Estrela = 0): number {
  const base = 100 * Math.pow(Math.max(10, ovr) / 50, 3.2);
  const idadeMult = idade <= 20 ? 0.75 : idade >= 34 ? 0.8 : 1;
  return Math.round(base * MULT_ESTRELA[estrela] * idadeMult);
}

/** Valor de mercado: cresce com força (mais que o salário), potencial e juventude; veterano vale menos. */
export function valorMercado(ovr: number, idade: number, potencial: number, estrela: Estrela = 0): number {
  const forca = 600 * Math.pow(Math.max(10, ovr) / 50, 4.2);
  const folgaPot = Math.max(0, potencial - ovr);
  const jovem = idade <= 23 ? 1 + folgaPot * 0.012 : 1;
  const idadeMult = idade <= 24 ? 1.15 : idade <= 28 ? 1 : idade <= 31 ? 0.7 : idade <= 34 ? 0.4 : 0.2;
  return Math.round(forca * jovem * idadeMult * (estrela === 2 ? 1.5 : estrela === 1 ? 1.2 : 1));
}

export const salarioDe = (j: JogadorBase, ano: number): number => salarioMensal(overallMedio(j), ano - j.nasc, j.estrela ?? 0);
export const valorDe = (j: JogadorBase, ano: number): number => valorMercado(overallMedio(j), ano - j.nasc, j.potencial, j.estrela ?? 0);

/** Empréstimo: quem toma paga 100% do salário durante o empréstimo MAIS uma taxa de 12% do valor de mercado ao ano.
 *  Assim emprestar um craque nunca é mais barato que ter um jogador equivalente, e vender o seu para pegar outro emprestado não gera caixa de graça. */
export const TAXA_EMPRESTIMO = 0.12;
export const LIMITE_EMPRESTADOS = 3;
export function custoEmprestimoAnual(j: JogadorBase, ano: number): number {
  return salarioDe(j, ano) * 12 + valorDe(j, ano) * TAXA_EMPRESTIMO;
}
