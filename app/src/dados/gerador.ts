import { createRng, type Rng } from '../engine/rng';
import { SLOTS } from '../engine/formacoes';
import type { Attrs, Formacao, Player, Pos, Tatica, Time } from '../engine/types';

const BASE: Record<Pos, Partial<Attrs>> = {
  GK: { reflexos: 1.1, jogoAereo: 1.0, posicionamento: 0.95, passe: 0.6, frieza: 0.9, marcacao: 0.3, desarme: 0.3, finalizacao: 0.2, drible: 0.2, velocidade: 0.55, forca: 0.75, resistencia: 0.7, cabeceio: 0.4 },
  CB: { marcacao: 1.05, desarme: 1.0, cabeceio: 0.95, forca: 1.0, posicionamento: 0.95, velocidade: 0.75, passe: 0.65, finalizacao: 0.35, drible: 0.4, resistencia: 0.85, frieza: 0.8, reflexos: 0.2, jogoAereo: 0.2 },
  FB: { velocidade: 1.0, resistencia: 1.0, marcacao: 0.9, desarme: 0.85, passe: 0.8, drible: 0.75, posicionamento: 0.8, finalizacao: 0.5, forca: 0.75, cabeceio: 0.6, frieza: 0.75, reflexos: 0.2, jogoAereo: 0.2 },
  DM: { desarme: 1.05, marcacao: 1.0, passe: 0.9, posicionamento: 0.95, forca: 0.9, resistencia: 0.95, velocidade: 0.7, drible: 0.6, finalizacao: 0.5, cabeceio: 0.7, frieza: 0.8, reflexos: 0.2, jogoAereo: 0.2 },
  CM: { passe: 1.05, resistencia: 0.95, drible: 0.85, desarme: 0.75, marcacao: 0.7, posicionamento: 0.85, finalizacao: 0.7, forca: 0.75, velocidade: 0.75, cabeceio: 0.55, frieza: 0.85, reflexos: 0.2, jogoAereo: 0.2 },
  AM: { passe: 1.05, drible: 1.0, finalizacao: 0.9, posicionamento: 0.9, velocidade: 0.8, resistencia: 0.8, desarme: 0.4, marcacao: 0.4, forca: 0.6, cabeceio: 0.5, frieza: 0.9, reflexos: 0.2, jogoAereo: 0.2 },
  W: { velocidade: 1.05, drible: 1.05, finalizacao: 0.85, passe: 0.8, resistencia: 0.85, posicionamento: 0.75, forca: 0.6, desarme: 0.35, marcacao: 0.35, cabeceio: 0.45, frieza: 0.85, reflexos: 0.2, jogoAereo: 0.2 },
  ST: { finalizacao: 1.1, posicionamento: 1.0, cabeceio: 0.85, forca: 0.85, drible: 0.8, velocidade: 0.85, passe: 0.6, resistencia: 0.75, desarme: 0.25, marcacao: 0.25, frieza: 0.95, reflexos: 0.2, jogoAereo: 0.2 },
};
const NOMES = ['Rafael', 'Lucas', 'Bruno', 'Diego', 'Mateus', 'Caio', 'Thiago', 'Felipe', 'André', 'Gustavo', 'Vitor', 'Henrique'];
const SOBRE = ['Silva', 'Souza', 'Costa', 'Lima', 'Rocha', 'Alves', 'Pinto', 'Nunes', 'Barros', 'Dias', 'Reis', 'Cardoso'];

/** Cria um jogador de `nivel` (média dos atributos centrais ≈ nivel) com ruído por atributo. */
/** Atributos de um jogador da posição `pos` com força geral `nivel`. */
export function atributosPara(rng: Rng, pos: Pos, nivel: number): Attrs {
  const base = BASE[pos];
  const attrs = {} as Attrs;
  for (const k of Object.keys(BASE.ST) as (keyof Attrs)[]) {
    const m = base[k] ?? 0.5;
    attrs[k] = Math.max(1, Math.min(99, Math.round(nivel * m + rng.gauss() * 4)));
  }
  return attrs;
}

export function criarJogador(rng: Rng, id: string, pos: Pos, nivel: number): Player {
  const attrs = atributosPara(rng, pos, nivel);
  return { id, nome: `${rng.pick(NOMES)} ${rng.pick(SOBRE)}`, idade: rng.int(18, 36), pos, attrs, condicao: 100, moral: 70 };
}

export function criarTime(seed: number, id: string, nome: string, nivel: number, formacao: Formacao = '4-3-3', tatica: Partial<Tatica> = {}): Time {
  const rng = createRng(seed);
  const slots = SLOTS[formacao];
  const titulares = slots.map((pos, i) => criarJogador(rng, `${id}-${i}`, pos, nivel + rng.gauss() * 2));
  const banco = (['GK', 'CB', 'FB', 'CM', 'W', 'ST', 'DM'] as Pos[]).map((pos, i) => criarJogador(rng, `${id}-b${i}`, pos, nivel - 6));
  return { id, nome, titulares, banco, ordens: [], tatica: { formacao, estilo: 'equilibrado', marcacao: 'pesada', foco: 'meio', linha: 'normal', ...tatica } };
}
