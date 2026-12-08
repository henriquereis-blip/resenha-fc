import type { ClubeBase, JogadorBase } from '../dados/formato';
import { salarioDe } from './economia';
import { efeitos, manutencaoTotal } from './investimentos';

/** Tudo em R$ mil por temporada. Parâmetros calibrados para folha de 55–75% da receita em clube equilibrado. */
export interface Balanco {
  receitas: { bilhetes: number; tv: number; patrocinio: number; premios: number; total: number };
  despesas: { salarios: number; estadio: number; administrativo: number; total: number };
  resultado: number;
}

export interface EntradaBalanco { clube: ClubeBase; elenco: JogadorBase[]; ano: number; posicao: number; nClubes: number; jogosCasa: number; }

export function ocupacao(rep: number, posicao: number, nClubes: number): number {
  const forma = 1 - posicao / Math.max(1, nClubes - 1);           // 1 = campeão, 0 = lanterna
  return Math.max(0.3, Math.min(0.98, 0.34 + rep / 100 * 0.42 + forma * 0.16));
}
/** Preço médio do ingresso (R$ mil por torcedor). O preço do técnico (multiplicador) muda receita e ocupação (demanda elástica). */
export function precoBase(rep: number): number { return 0.02 + rep * 0.00042; }

export function balanco(e: EntradaBalanco, precoMult = 1): Balanco {
  const c = e.clube;
  const ef = efeitos(c);
  const demanda = ocupacao(c.reputacao, e.posicao, e.nClubes) * Math.pow(1 / precoMult, 1.4);
  const ocup = Math.max(0.15, Math.min(1, demanda));
  const bilhetes = Math.round(e.jogosCasa * c.capacidade * ocup * precoBase(c.reputacao) * precoMult * 0.22 * ef.receitaBilhete);
  const marca = c.marca ?? 1;
  const tv = Math.round((800 + c.reputacao * 40 + (e.nClubes - e.posicao) * 60) * marca);
  const patrocinio = Math.round((600 + Math.pow(c.reputacao / 100, 2) * 11000) * ef.receitaPatrocinio * marca);
  const premios = Math.round(Math.max(0, (e.nClubes / 2 - e.posicao)) * 50);
  const salarios = e.elenco.reduce((a, j) => a + salarioDe(j, e.ano) * 12, 0);
  const estadio = Math.round(c.capacidade * 0.03);
  const administrativo = Math.round(900 + c.reputacao * 14 + manutencaoTotal(c));
  const rt = bilhetes + tv + patrocinio + premios, dt = salarios + estadio + administrativo;
  return {
    receitas: { bilhetes, tv, patrocinio, premios, total: rt },
    despesas: { salarios, estadio, administrativo, total: dt },
    resultado: rt - dt,
  };
}
