import { createRng } from '../engine/rng';
import { criarJogador } from './gerador';
import { SLOTS } from '../engine/formacoes';
import type { Pos } from '../engine/types';
import { VERSAO_BASE, type BaseDados, type ClubeBase, type JogadorBase } from './formato';

const CIDADES = ['Rio Verde', 'Alto Vale', 'Serra Azul', 'Porto Claro', 'Monte Real', 'Campo Largo', 'Lagoa Dourada', 'Boa Vista', 'Ponte Nova', 'Vila Rica', 'São Tomé', 'Santa Aurora', 'Três Rios', 'Pedra Branca', 'Foz do Sul', 'Cabo Novo', 'Itaguara', 'Jaraguá', 'Ouro Velho', 'Mar Aberto'];
const TIPOS = ['FC', 'Atlético', 'Esporte Clube', 'Sport', 'United', 'Real'];
const COR = ['#d62828', '#1d3557', '#2a9d8f', '#f4a261', '#6a4c93', '#111111', '#2b9348', '#e9c46a'];
const ELENCO: Pos[] = [...SLOTS['4-3-3'], 'GK', 'CB', 'CB', 'FB', 'FB', 'DM', 'CM', 'AM', 'W', 'ST', 'ST', 'GK'];

/** Gera uma base completa e FICTÍCIA: 1 país, 1 liga de n clubes, elenco de 23 por clube. Serve de base padrão do app. */
export function gerarBase(seed = 1, nClubes = 20, divisoes = 1): BaseDados {
  const rng = createRng(seed);
  const jogadores: JogadorBase[] = [], clubes: ClubeBase[] = [];
  for (let c = 0; c < nClubes * divisoes; c++) {
    const div = Math.floor(c / nClubes), pos = c % nClubes;
    const rep = Math.round(74 - div * 22 - (pos * 24) / (nClubes - 1) + rng.gauss() * 2);
    const id = `c${c + 1}`;
    const elenco: string[] = [];
    ELENCO.forEach((pos, k) => {
      const nivel = rep * 0.78 + 6 + rng.gauss() * 4;
      const p = criarJogador(rng, `${id}-j${k}`, pos, nivel);
      const pot = Math.min(99, Math.round(nivel + Math.max(0, 28 - p.idade) * 1.2 + rng.int(0, 6)));
      jogadores.push({ id: p.id, nome: p.nome, nasc: 2026 - p.idade, pos, nacao: 'BRA', attrs: p.attrs, potencial: pot });
      elenco.push(p.id);
    });
    const cidade = CIDADES[c % CIDADES.length]!;
    clubes.push({ id, nome: `${rng.pick(TIPOS)} ${cidade}`, sigla: cidade.slice(0, 3).toUpperCase(), pais: 'BRA', liga: `l${div + 1}`, cores: [rng.pick(COR), rng.pick(COR)], estadio: `Estádio ${cidade}`, capacidade: Math.round((12000 + rep * 600) / 500) * 500, reputacao: Math.max(1, Math.min(100, rep)), elenco });
  }
  return { versao: VERSAO_BASE, nome: 'Base padrão (fictícia)', paises: [{ id: 'BRA', nome: 'Brasil' }], ligas: Array.from({ length: divisoes }, (_, d) => ({ id: `l${d + 1}`, nome: d === 0 ? 'Liga Nacional' : `Divisão ${d + 1}`, pais: 'BRA', nivel: d + 1, clubes: nClubes, rebaixados: d === divisoes - 1 ? 0 : 4, promovidos: d === 0 ? 0 : 4 })), clubes, jogadores };
}
