import type { Rng } from './rng';
import type { ClubeBase } from '../dados/formato';
import { avaliar, metaDePosicao } from './diretoria';

export interface Treinador {
  id: string; nome: string; reputacao: number;      // 1-100
  clube: string | null; confianca: number; anos: number;   // anos no cargo atual
  pontos: number; titulos: number; jogos: number; vitorias: number;
  humano?: boolean;
}
export interface Convite { clube: string; nome: string; reputacao: number; posicao: number; }
export interface EventoTreino { ano: number; tipo: 'demitido' | 'contratado' | 'demissao_pedida'; treinador: string; clube: string; texto: string; }

const NOMES = ['Rogério', 'Abel', 'Cuca', 'Dorival', 'Fernando', 'Renato', 'Marcelo', 'Tite', 'Luís', 'Jorge', 'Mano', 'Paulo', 'Carlos', 'Vanderlei', 'Odair', 'Roger', 'Eduardo', 'Gilson', 'Sérgio', 'Lucas'];
const SOBRE = ['Ceni', 'Ferreira', 'Souza', 'Gallo', 'Menezes', 'Lopes', 'Barbieri', 'Almeida', 'Cabral', 'Pinto', 'Duarte', 'Moraes', 'Silveira', 'Rocha', 'Vieira'];

export function criarTreinador(rng: Rng, id: string, reputacao: number, clube: string | null): Treinador {
  return { id, nome: `${rng.pick(NOMES)} ${rng.pick(SOBRE)}`, reputacao, clube, confianca: 60, anos: 0, pontos: 0, titulos: 0, jogos: 0, vitorias: 0 };
}

export function criarTreinadores(rng: Rng, clubes: ClubeBase[]): Treinador[] {
  return clubes.map((c, i) => criarTreinador(rng, `t${i + 1}`, Math.max(5, Math.min(95, Math.round(c.reputacao + rng.gauss() * 8))), c.id));
}

export const classeDeReputacao = (r: number): string => r >= 85 ? 'Lendário' : r >= 70 ? 'Consagrado' : r >= 50 ? 'Respeitado' : r >= 30 ? 'Emergente' : 'Desconhecido';

/** Convites de clubes para treinador sem emprego: clubes sem técnico cuja reputação cabe na do treinador (até +12). */
export function convites(ts: Treinador[], clubes: ClubeBase[], t: Treinador, posicoes: Record<string, number>): Convite[] {
  const comTecnico = new Set(ts.filter((x) => x.clube).map((x) => x.clube));
  return clubes.filter((c) => !comTecnico.has(c.id) && c.reputacao <= t.reputacao + 12)
    .sort((a, b) => b.reputacao - a.reputacao)
    .map((c) => ({ clube: c.id, nome: c.nome, reputacao: c.reputacao, posicao: posicoes[c.id] ?? 0 }));
}

/** Fim de temporada: avalia todos os técnicos empregados. Retorna eventos (demissões e contratações). O humano demitido fica sem clube e sem substituto automático. */
export function rodadaDeTreinadores(ts: Treinador[], clubes: ClubeBase[], tabela: { id: string }[], campeao: string, caixaPorClube: Record<string, { caixa: number; receita: number }>, rng: Rng, ano: number): EventoTreino[] {
  const eventos: EventoTreino[] = [];
  const posicao = (id: string) => tabela.findIndex((l) => l.id === id) + 1;
  for (const t of ts) {
    if (!t.clube) continue;
    const c = clubes.find((x) => x.id === t.clube);
    if (!c) continue;
    const pos = posicao(c.id);
    const fin = caixaPorClube[c.id] ?? { caixa: 0, receita: 1 };
    const a = avaliar({ confianca: t.confianca, temporadasNoCargo: t.anos }, pos, metaDePosicao(c, clubes), tabela.length, fin.caixa, fin.receita);
    t.confianca = a.confianca; t.anos++;
    t.pontos += Math.max(0, 60 - pos * 3) + (pos === 1 ? 40 : 0);
    if (c.id === campeao) t.titulos++;
    t.reputacao = Math.max(1, Math.min(99, Math.round(t.reputacao + (pos <= 3 ? 1.5 : pos > tabela.length - 4 ? -2 : 0) + (c.id === campeao ? 2 : 0))));
    if (a.demitido) {
      eventos.push({ ano, tipo: 'demitido', treinador: t.id, clube: c.id, texto: `${t.nome} foi demitido do ${c.nome}.` });
      t.clube = null; t.confianca = 60; t.anos = 0;
    }
  }
  /* contratações: o melhor desempregado (IA) que cabe no clube; se não houver, nasce um novo treinador */
  const comTecnico = new Set(ts.filter((x) => x.clube).map((x) => x.clube));
  for (const c of clubes) {
    if (comTecnico.has(c.id)) continue;
    const humanoDesempregado = ts.some((x) => x.humano && !x.clube);
    if (humanoDesempregado && c.reputacao <= (ts.find((x) => x.humano)!.reputacao + 12) && rng.chance(0.5)) continue;   // deixa vaga aberta para o humano
    const cand = ts.filter((x) => !x.clube && !x.humano && x.reputacao <= c.reputacao + 15).sort((a, b) => b.reputacao - a.reputacao)[0];
    const t = cand ?? (() => { const n = criarTreinador(rng, `t${ts.length + 1}`, Math.max(5, Math.round(c.reputacao - 6 + rng.gauss() * 6)), null); ts.push(n); return n; })();
    t.clube = c.id; t.anos = 0; t.confianca = 60;
    eventos.push({ ano, tipo: 'contratado', treinador: t.id, clube: c.id, texto: `${c.nome} contrata ${t.nome}.` });
    comTecnico.add(c.id);
  }
  return eventos;
}

export function pedirDemissao(ts: Treinador[], tid: string, clubes: ClubeBase[], ano: number): EventoTreino | null {
  const t = ts.find((x) => x.id === tid);
  if (!t || !t.clube) return null;
  const c = clubes.find((x) => x.id === t.clube)!;
  const ev: EventoTreino = { ano, tipo: 'demissao_pedida', treinador: t.id, clube: c.id, texto: `${t.nome} pediu demissão do ${c.nome}.` };
  t.clube = null; t.anos = 0; t.confianca = 60;
  return ev;
}
export function aceitarConvite(ts: Treinador[], tid: string, clubeId: string, clubes: ClubeBase[], posicoes: Record<string, number>): boolean {
  const t = ts.find((x) => x.id === tid);
  if (!t || t.clube) return false;
  if (!convites(ts, clubes, t, posicoes).some((c) => c.clube === clubeId)) return false;
  t.clube = clubeId; t.anos = 0; t.confianca = 60;
  return true;
}

/** Treinador do Ano: quem fez o clube render ACIMA do que o elenco prometia (posição esperada pela reputação menos posição final),
 *  título e pódio contam a favor, e só concorre quem terminou na metade de cima da tabela. */
export function treinadorDoAno(ts: Treinador[], clubes: ClubeBase[], tabela: { id: string }[]): string | undefined {
  const ordem = [...clubes].sort((a, b) => b.reputacao - a.reputacao).map((c) => c.id);
  let melhor: { id: string; pts: number } | undefined;
  for (const t of ts) {
    if (!t.clube) continue;
    const pos = tabela.findIndex((l) => l.id === t.clube) + 1;
    if (pos === 0 || pos > tabela.length / 2) continue;
    const esperado = ordem.indexOf(t.clube) + 1;
    const pts = (esperado - pos) + (pos === 1 ? 4 : pos <= 3 ? 2 : 0);
    if (!melhor || pts > melhor.pts) melhor = { id: t.id, pts };
  }
  return melhor?.id;
}
