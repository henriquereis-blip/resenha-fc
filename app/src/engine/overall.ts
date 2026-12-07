import type { Attrs, Player, Pos } from './types';

/** Peso de cada atributo na nota geral, por posição. Cada linha soma 1. */
const PESOS: Record<Pos, Partial<Record<keyof Attrs, number>>> = {
  GK: { reflexos: 0.45, jogoAereo: 0.2, posicionamento: 0.2, passe: 0.05, frieza: 0.1 },
  CB: { marcacao: 0.3, desarme: 0.2, cabeceio: 0.15, forca: 0.15, posicionamento: 0.1, velocidade: 0.1 },
  FB: { velocidade: 0.2, resistencia: 0.2, marcacao: 0.2, passe: 0.15, drible: 0.1, desarme: 0.15 },
  DM: { desarme: 0.25, marcacao: 0.2, passe: 0.2, posicionamento: 0.15, forca: 0.1, resistencia: 0.1 },
  CM: { passe: 0.3, resistencia: 0.15, drible: 0.1, desarme: 0.1, posicionamento: 0.1, finalizacao: 0.1, marcacao: 0.1, frieza: 0.05 },
  AM: { passe: 0.3, drible: 0.25, finalizacao: 0.2, posicionamento: 0.1, velocidade: 0.1, frieza: 0.05 },
  W: { velocidade: 0.25, drible: 0.25, finalizacao: 0.15, passe: 0.15, resistencia: 0.1, frieza: 0.1 },
  ST: { finalizacao: 0.35, posicionamento: 0.15, cabeceio: 0.1, forca: 0.1, drible: 0.1, velocidade: 0.1, frieza: 0.1 },
};

/** Nota geral (1-99) do jogador na posição. É derivada: nunca é guardada no lugar dos atributos. */
export function notaGeral(pos: Pos, a: Attrs): number {
  const w = PESOS[pos];
  let s = 0;
  for (const k of Object.keys(w) as (keyof Attrs)[]) s += (w[k] ?? 0) * a[k];
  return Math.round(s);
}
export const notaDe = (p: Player): number => notaGeral(p.pos, p.attrs);
