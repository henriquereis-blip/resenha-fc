import type { Rng } from './rng';
import type { Attrs } from './types';
import { ATRIBUTOS, type JogadorBase } from '../dados/formato';

/** Atributos que caem primeiro com a idade (físicos) e os que se mantêm (técnicos/mentais). */
const FISICOS: (keyof Attrs)[] = ['velocidade', 'resistencia', 'forca'];

export const idadeDe = (j: JogadorBase, ano: number): number => ano - j.nasc;

/** Variação anual esperada de overall por idade (antes do potencial): cresce rápido na base, platô aos 27–29, declínio depois. */
export function ritmoPorIdade(idade: number): number {
  if (idade <= 19) return 3.2;
  if (idade <= 22) return 2.2;
  if (idade <= 25) return 1.0;
  if (idade <= 28) return 0.1;
  if (idade <= 31) return -0.9;
  if (idade <= 34) return -1.9;
  return -3.0;
}

export function overallMedio(j: JogadorBase): number { return ATRIBUTOS.reduce((a, k) => a + j.attrs[k], 0) / ATRIBUTOS.length; }

/** Rodada de evolução de fim de temporada. Devolve um jogador novo (não muta). `treino` ∈ [0.5, 1.5] ajusta o crescimento. */
export function evoluir(j: JogadorBase, anoNovo: number, rng: Rng, treino = 1, bonusJovem = 0): JogadorBase {
  const idade = idadeDe(j, anoNovo);
  const base = ritmoPorIdade(idade);
  const atual = overallMedio(j);
  /* quanto falta para o potencial limita o crescimento */
  const folga = Math.max(0, j.potencial - atual);
  const extra = idade <= 23 ? bonusJovem : 0;
  const delta = base > 0 ? Math.min(base * treino + extra, folga * 0.6 + 0.3 + extra) + rng.gauss() * 0.8 : base + rng.gauss() * 0.8;
  const attrs = { ...j.attrs };
  for (const k of ATRIBUTOS) {
    const peso = FISICOS.includes(k) ? (delta < 0 ? 1.4 : 1.0) : (delta < 0 ? 0.6 : 1.0);
    attrs[k] = Math.max(1, Math.min(99, Math.round(attrs[k] + delta * peso + rng.gauss() * 0.7)));
  }
  return { ...j, attrs };
}

/** Chance de aposentadoria a partir dos 33 (goleiros duram mais). */
export function aposenta(j: JogadorBase, anoNovo: number, rng: Rng): boolean {
  const idade = idadeDe(j, anoNovo) - (j.pos === 'GK' ? 3 : 0);
  if (idade < 33) return false;
  return rng.chance(Math.min(0.95, 0.12 + (idade - 33) * 0.2));
}
