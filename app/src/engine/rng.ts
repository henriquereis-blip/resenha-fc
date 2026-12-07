/** Sorteio reproduzível (mulberry32). Mesma semente = mesma partida, em qualquer aparelho. */
export interface Rng {
  next(): number;                        // [0, 1)
  int(min: number, max: number): number; // inclusivo
  chance(p: number): boolean;
  pick<T>(list: readonly T[]): T;
  gauss(): number;                       // média 0, desvio 1
  fork(label: string): Rng;              // sub-sorteio independente (ex.: uma por partida)
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function createRng(seed: number): Rng {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rng: Rng = {
    next,
    int: (min, max) => min + Math.floor(next() * (max - min + 1)),
    chance: (p) => next() < p,
    pick: (list) => list[Math.floor(next() * list.length)] as never,
    gauss: () => { let u = 0, v = 0; while (u === 0) u = next(); while (v === 0) v = next(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); },
    fork: (label) => createRng((a ^ hash(label)) >>> 0),
  };
  return rng;
}
