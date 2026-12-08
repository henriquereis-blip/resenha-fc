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

export type NivelSaude = 'excelente' | 'boa' | 'estavel' | 'ruim' | 'critica';
export interface Saude { nivel: NivelSaude; rotulo: string; pontos: number; reserva: number; motivos: string[]; }

/** Regras por nível de saúde (as mesmas valem para IA e jogador). */
export const REGRAS_SAUDE: Record<NivelSaude, { rotulo: string; receita: number; contratar: 'livre' | 'limitada' | 'proibida'; efeito: string }> = {
  excelente: { rotulo: 'Excelente', receita: 1.04, contratar: 'livre', efeito: 'Patrocinadores pagam mais (+4%). Contratações livres. Excedente vai para os sócios.' },
  boa: { rotulo: 'Boa', receita: 1.02, contratar: 'livre', efeito: 'Patrocínio +2%. Contratações livres.' },
  estavel: { rotulo: 'Estável', receita: 1, contratar: 'livre', efeito: 'Sem bônus nem punição.' },
  ruim: { rotulo: 'Ruim', receita: 0.97, contratar: 'limitada', efeito: 'Patrocínio −3%. Só contrata se a folha ficar em até 75% da receita. Juros de 8% sobre a dívida.' },
  critica: { rotulo: 'Crítica', receita: 0.92, contratar: 'proibida', efeito: 'Patrocínio −8%. Contratações proibidas. Juros de 12% sobre a dívida. A diretoria força vendas se a dívida passar de 60% da receita.' },
};

/** Saúde financeira: reserva de caixa (em anos de receita), margem do ano e peso da folha. Endividado nunca passa de "Ruim". */
export function saudeFinanceira(caixa: number, b: Balanco): Saude {
  const rec = Math.max(1, b.receitas.total);
  const reserva = caixa / rec, margem = b.resultado / rec, folha = b.despesas.salarios / rec;
  const lim = (x: number, a: number, z: number) => Math.max(a, Math.min(z, x));
  let pontos = 44 + lim(reserva, -1, 1.2) * 40 + lim(margem, -0.3, 0.3) * 60 - Math.max(0, folha - 0.9) * 100;
  if (caixa < 0) pontos = Math.min(pontos, 38);
  pontos = Math.round(lim(pontos, 0, 100));
  const nivel: NivelSaude = pontos >= 72 ? 'excelente' : pontos >= 56 ? 'boa' : pontos >= 40 ? 'estavel' : pontos >= 24 ? 'ruim' : 'critica';
  const motivos: string[] = [];
  motivos.push(caixa < 0 ? `Dívida de ${Math.round(-reserva * 100)}% da receita anual` : `Reserva de caixa de ${Math.round(reserva * 100)}% da receita anual`);
  motivos.push(`Resultado do ano ${margem >= 0 ? '+' : ''}${Math.round(margem * 100)}% da receita`);
  motivos.push(`Folha salarial em ${Math.round(folha * 100)}% da receita`);
  return { nivel, rotulo: REGRAS_SAUDE[nivel].rotulo, pontos, reserva, motivos };
}

/** Juros anuais sobre a dívida (caixa negativo). */
export const taxaJuros = (caixa: number, receita: number): number => (caixa < -0.3 * receita ? 0.12 : 0.08);
/** Reserva de caixa que o clube mantém; o que passar de 0,6x a receita anual é distribuído (40% do excedente por ano). */
/** Pressão salarial anual: margem acima de 4% faz a folha subir (até +12%/ano); abaixo, a folha é renegociada para baixo (até −10%/ano). */
export const MARGEM_ALVO = 0.04;
export const novoFatorSalarial = (atual: number, margem: number): number => Math.max(0.5, Math.min(2.5, atual * Math.max(0.9, Math.min(1.12, 1 + (margem - MARGEM_ALVO) * 1.2))));
export const TETO_CAIXA = 0.35, FRACAO_DISTRIBUIDA = 0.4;

export function balanco(e: EntradaBalanco, precoMult = e.clube.preco ?? 1): Balanco {
  const c = e.clube;
  const ef = efeitos(c);
  const demanda = ocupacao(c.reputacao, e.posicao, e.nClubes) * Math.pow(1 / precoMult, 1.4);
  const ocup = Math.max(0.15, Math.min(1, demanda));
  const bilhetes = Math.round(e.jogosCasa * c.capacidade * ocup * precoBase(c.reputacao) * precoMult * 0.22 * ef.receitaBilhete);
  const marca = c.marca ?? 1;
  const tv = Math.round((800 + c.reputacao * 40 + (e.nClubes - e.posicao) * 60) * marca);
  const patrocinio = Math.round((600 + Math.pow(c.reputacao / 100, 2) * 11000) * ef.receitaPatrocinio * marca * (REGRAS_SAUDE[(c.saude as NivelSaude) ?? 'estavel']?.receita ?? 1));
  const premios = Math.round(Math.max(0, (e.nClubes / 2 - e.posicao)) * 50);
  const salarios = Math.round(e.elenco.reduce((a, j) => a + salarioDe(j, e.ano) * 12, 0) * (c.fatorSalarial ?? 1));
  const estadio = Math.round(c.capacidade * 0.03);
  const administrativo = Math.round(900 + c.reputacao * 14 + manutencaoTotal(c));
  const rt = bilhetes + tv + patrocinio + premios, dt = salarios + estadio + administrativo;
  return {
    receitas: { bilhetes, tv, patrocinio, premios, total: rt },
    despesas: { salarios, estadio, administrativo, total: dt },
    resultado: rt - dt,
  };
}
