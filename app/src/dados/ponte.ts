import { SLOTS } from '../engine/formacoes';
import { notaGeral } from '../engine/overall';
import type { Formacao, Player, Pos, Tatica, Time } from '../engine/types';
import type { BaseDados } from './formato';
import { efeitos } from '../engine/investimentos';

/** Monta o Time do motor a partir de um clube da base: escolhe o melhor jogador de cada vaga da formação; o resto vai ao banco. */
export function clubeParaTime(base: BaseDados, clubeId: string, formacao: Formacao = '4-3-3', tatica: Partial<Tatica> = {}, anoAtual = 2026): Time {
  const c = base.clubes.find((x) => x.id === clubeId);
  if (!c) throw new Error(`Clube inexistente: ${clubeId}`);
  const por = new Map(base.jogadores.map((j) => [j.id, j] as const));
  const todos: Player[] = c.elenco.map((id) => {
    const j = por.get(id)!;
    return { id: j.id, nome: j.nome, idade: anoAtual - j.nasc, pos: j.pos, attrs: j.attrs, condicao: 100, moral: 70 };
  });
  const usados = new Set<string>();
  const titulares: Player[] = SLOTS[formacao].map((pos: Pos) => {
    const melhor = todos.filter((p) => !usados.has(p.id) && p.pos === pos).sort((a, b) => notaGeral(pos, b.attrs) - notaGeral(pos, a.attrs))[0]
      ?? todos.filter((p) => !usados.has(p.id) && p.pos !== 'GK').sort((a, b) => notaGeral(pos, b.attrs) - notaGeral(pos, a.attrs))[0]!;
    usados.add(melhor.id);
    return melhor;
  });
  const banco = todos.filter((p) => !usados.has(p.id)).sort((a, b) => notaGeral(b.pos, b.attrs) - notaGeral(a.pos, a.attrs)).slice(0, 9);
  const ef = efeitos(c);
  return { id: c.id, nome: c.nome, reputacao: c.reputacao, efeitos: { lesao: ef.lesao, analise: ef.analise, recuperacao: ef.recuperacao }, titulares, banco, ordens: [], tatica: { formacao, estilo: 'equilibrado', marcacao: 'pesada', foco: 'meio', linha: 'normal', ...tatica } };
}
