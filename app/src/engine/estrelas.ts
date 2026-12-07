import type { JogadorBase } from '../dados/formato';
import type { StatsJogador } from './liga';

/** Regras PADRÃO do sistema de estrelas (a ajustar com o dono). Tudo configurável aqui.
 *  Destaque do ano em pontos: artilheiro +2, melhor jogador +3, time do ano +1.
 *  Amarela: soma de destaque nos últimos 2 anos ≥ 2 (artilheiro ou melhor sozinhos bastam; time do ano precisa de 2 anos).
 *  Vermelha: 3 anos seguidos como amarela, OU 2 prêmios de melhor jogador em 3 anos.
 *  Queda: vermelha → amarela e amarela → comum após 2 anos seguidos sem pontos. */
export const REGRAS = { artilheiro: 2, melhor: 3, timeAno: 1, janelaAmarela: 2, minAmarela: 2, anosParaVermelha: 3, melhoresParaVermelha: 2, janelaMelhor: 3, anosSemPontosCai: 2, minJogosFracao: 0.6 };

export interface PremiosAno { artilheiro?: string; melhor?: string; jovem?: string; treinador?: string; timeDoAno: string[]; }

/** Premia a temporada: artilheiro, melhor jogador (nota média, mín. 60% dos jogos) e time do ano (melhor nota média em cada posição do 4-3-3). */
export const ANO_REF = { v: 2026 };
export function premiar(jogadores: Map<string, JogadorBase>, stats: Record<string, StatsJogador>, jogosTotais: number, ano = 2026): PremiosAno {
  ANO_REF.v = ano;
  const ids = Object.keys(stats);
  const art = ids.filter((id) => (stats[id]!.gols) > 0).sort((a, b) => stats[b]!.gols - stats[a]!.gols)[0];
  const elegiveis = ids.filter((id) => stats[id]!.jogos >= jogosTotais * REGRAS.minJogosFracao);
  const nota = (id: string) => stats[id]!.notaSoma / stats[id]!.jogos;
  const melhor = [...elegiveis].sort((a, b) => nota(b) - nota(a))[0];
  const jovem = [...elegiveis].filter((id) => { const p = jogadores.get(id); return p && (p.nasc >= (ANO_REF.v - 21)); }).sort((a, b) => nota(b) - nota(a))[0];
  const vagas: [string, number][] = [['GK', 1], ['CB', 2], ['FB', 2], ['CM', 3], ['W', 2], ['ST', 1]];
  const timeDoAno: string[] = [];
  for (const [pos, n] of vagas) {
    const cand = elegiveis.filter((id) => { const p = jogadores.get(id); return p && (p.pos === pos || (pos === 'CM' && (p.pos === 'DM' || p.pos === 'AM'))); }).sort((a, b) => nota(b) - nota(a));
    timeDoAno.push(...cand.slice(0, n));
  }
  return { ...(art ? { artilheiro: art } : {}), ...(melhor ? { melhor } : {}), ...(jovem ? { jovem } : {}), timeDoAno };
}

/** Atualiza estrelas após os prêmios. Devolve o jogador novo (não muta). */
export function atualizarEstrela(j: JogadorBase, premios: PremiosAno): JogadorBase {
  let pts = 0;
  if (premios.artilheiro === j.id) pts += REGRAS.artilheiro;
  const melhor = premios.melhor === j.id;
  if (melhor) pts += REGRAS.melhor;
  if (premios.timeDoAno.includes(j.id)) pts += REGRAS.timeAno;
  const destaque = [...(j.destaque ?? []), pts].slice(-6);
  const titulosMelhor = [...(j.titulosMelhor ?? []), melhor ? 1 : 0].slice(-REGRAS.janelaMelhor);
  let estrela = j.estrela ?? 0;
  let anosAmarela = j.anosAmarela ?? 0;
  const janela = destaque.slice(-REGRAS.janelaAmarela).reduce((a, b) => a + b, 0);
  const semPontos = destaque.slice(-REGRAS.anosSemPontosCai).length === REGRAS.anosSemPontosCai && destaque.slice(-REGRAS.anosSemPontosCai).every((x) => x === 0);
  if (estrela === 0 && janela >= REGRAS.minAmarela) { estrela = 1; anosAmarela = 1; }
  else if (estrela >= 1 && pts > 0) anosAmarela = estrela === 1 ? anosAmarela + 1 : anosAmarela;
  if (estrela === 1 && (anosAmarela >= REGRAS.anosParaVermelha || titulosMelhor.reduce((a, b) => a + b, 0) >= REGRAS.melhoresParaVermelha)) { estrela = 2; anosAmarela = 0; }
  else if (semPontos && estrela > 0) { estrela = (estrela - 1) as 0 | 1; anosAmarela = 0; }
  return { ...j, estrela, destaque, anosAmarela, titulosMelhor };
}
