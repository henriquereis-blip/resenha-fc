import { jogarPartida } from './match';
import type { ResultadoPartida, Time } from './types';

export interface Jogo { rodada: number; casa: string; fora: string; }
export interface Linha { id: string; nome: string; j: number; v: number; e: number; d: number; gp: number; gc: number; pts: number; }
export interface JogoJogado extends Jogo { placar: [number, number]; }

/** Calendário de pontos corridos, turno e returno (método do círculo). Cada time joga uma vez por rodada. */
export function calendario(ids: string[], returno = true): Jogo[] {
  const n = ids.length % 2 === 0 ? ids.length : ids.length + 1;
  const lista: (string | null)[] = [...ids]; if (lista.length < n) lista.push(null);
  const jogos: Jogo[] = [];
  const rodadas = n - 1;
  for (let r = 0; r < rodadas; r++) {
    for (let i = 0; i < n / 2; i++) {
      const a = lista[i], b = lista[n - 1 - i];
      if (a === null || b === null || a === undefined || b === undefined) continue;
      /* alterna o mando para ninguém jogar sempre em casa */
      const inverte = (r + i) % 2 === 1;
      jogos.push(inverte ? { rodada: r + 1, casa: b, fora: a } : { rodada: r + 1, casa: a, fora: b });
    }
    lista.splice(1, 0, lista.pop() ?? null);
  }
  if (returno) for (const j of [...jogos]) jogos.push({ rodada: j.rodada + rodadas, casa: j.fora, fora: j.casa });
  return jogos;
}

export function tabelaVazia(times: Time[]): Linha[] {
  return times.map((t) => ({ id: t.id, nome: t.nome, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, pts: 0 }));
}

export function aplicarResultado(tab: Linha[], casa: string, fora: string, placar: [number, number]): void {
  const a = tab.find((l) => l.id === casa), b = tab.find((l) => l.id === fora);
  if (!a || !b) return;
  a.j++; b.j++; a.gp += placar[0]; a.gc += placar[1]; b.gp += placar[1]; b.gc += placar[0];
  if (placar[0] > placar[1]) { a.v++; a.pts += 3; b.d++; }
  else if (placar[0] < placar[1]) { b.v++; b.pts += 3; a.d++; }
  else { a.e++; b.e++; a.pts++; b.pts++; }
}

/** Critério: pontos, vitórias, saldo, gols pró, nome (estável). */
export function ordenar(tab: Linha[]): Linha[] {
  return [...tab].sort((x, y) => y.pts - x.pts || y.v - x.v || (y.gp - y.gc) - (x.gp - x.gc) || y.gp - x.gp || x.nome.localeCompare(y.nome));
}

export interface StatsJogador { jogos: number; gols: number; notaSoma: number; }
export interface TemporadaSimulada { tabela: Linha[]; jogos: JogoJogado[]; stats: Record<string, StatsJogador>; }

/** Simula a temporada inteira de uma liga (usado pelo mundo e nos testes de balanceamento). */
export function simularLiga(times: Time[], seed: number): TemporadaSimulada {
  const cal = calendario(times.map((t) => t.id));
  const por = new Map(times.map((t) => [t.id, t] as const));
  const tab = tabelaVazia(times);
  const jogos: JogoJogado[] = [];
  const stats: Record<string, StatsJogador> = {};
  cal.forEach((j, i) => {
    const r: ResultadoPartida = jogarPartida(por.get(j.casa)!, por.get(j.fora)!, { seed: seed * 10007 + i });
    aplicarResultado(tab, j.casa, j.fora, r.placar);
    for (const t of [por.get(j.casa)!, por.get(j.fora)!]) for (const p of t.titulares) {
      const st = (stats[p.id] ??= { jogos: 0, gols: 0, notaSoma: 0 });
      st.jogos++; st.notaSoma += r.notas[p.id] ?? 6; st.gols += r.golsPorJogador[p.id] ?? 0;
    }
    jogos.push({ ...j, placar: r.placar });
  });
  return { tabela: ordenar(tab), jogos, stats };
}
