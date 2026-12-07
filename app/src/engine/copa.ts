import { jogarPartida } from './match';
import type { Time } from './types';

export interface JogoCopa { fase: string; casa: string; fora: string; placar: [number, number]; penaltis?: [number, number]; vencedor: string; }
export interface ResultadoCopa { campeao: string; vice: string; jogos: JogoCopa[]; }

const NOME_FASE: Record<number, string> = { 2: 'Final', 4: 'Semifinal', 8: 'Quartas de final', 16: 'Oitavas de final', 32: '16-avos de final' };
export const nomeFase = (restantes: number): string => NOME_FASE[restantes] ?? `Fase de ${restantes}`;

/** Sorteia o chaveamento: potência de 2 de vagas; os melhores colocados (ordem da lista) recebem folga se faltar time. */
export function chavear(ids: string[], seed: number): (string | null)[] {
  let n = 1; while (n < ids.length) n *= 2;
  const vagas: (string | null)[] = [...ids];
  while (vagas.length < n) vagas.push(null);
  /* embaralha de forma determinística os times fora dos cabeças de chave */
  let s = seed >>> 0;
  const rnd = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const cabecas = vagas.slice(0, n / 2), resto = vagas.slice(n / 2);
  for (let i = resto.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [resto[i], resto[j]] = [resto[j]!, resto[i]!]; }
  const chave: (string | null)[] = [];
  cabecas.forEach((c, i) => { chave.push(c, resto[i] ?? null); });
  return chave;
}

/** Copa de jogo único (mata-mata puro, prorrogação e pênaltis). `ids` em ordem de força: os primeiros são cabeças de chave. */
export function simularCopa(times: Time[], seed: number): ResultadoCopa {
  const por = new Map(times.map((t) => [t.id, t] as const));
  let vivos = chavear(times.map((t) => t.id), seed);
  const jogos: JogoCopa[] = [];
  let k = 0, vice = '';
  while (vivos.length > 1) {
    const prox: (string | null)[] = [];
    for (let i = 0; i < vivos.length; i += 2) {
      const a = vivos[i] ?? null, b = vivos[i + 1] ?? null;
      if (a === null || b === null) { prox.push(a ?? b); continue; }
      const r = jogarPartida(por.get(a)!, por.get(b)!, { seed: seed * 7919 + k++, mataMata: true });
      const venceu = r.penaltis ? (r.penaltis[0] > r.penaltis[1] ? a : b) : (r.placar[0] > r.placar[1] ? a : b);
      jogos.push({ fase: nomeFase(vivos.length), casa: a, fora: b, placar: r.placar, ...(r.penaltis ? { penaltis: r.penaltis } : {}), vencedor: venceu });
      if (vivos.length === 2) vice = venceu === a ? b : a;
      prox.push(venceu);
    }
    vivos = prox;
  }
  return { campeao: vivos[0]!, vice, jogos };
}
