import type { ClubeBase } from '../dados/formato';

/** Investimentos do clube. Cada um tem níveis, custo, prazo (em temporadas), manutenção anual e um EFEITO MENSURÁVEL.
 *  Regra de projeto: o jogador precisa sentir a diferença e escolher (não dá para ter tudo). Valores em R$ mil. */
export interface Investimento {
  id: string; nome: string; maxNivel: number;
  custo: (nivel: number) => number;          // custo para subir PARA este nível
  manutencao: (nivel: number) => number;     // por temporada, no nível atual
  efeito: string;                            // texto mostrado na tela, com números
}

export const INVESTIMENTOS: Investimento[] = [
  { id: 'campo_treino', nome: 'Campo de treino', maxNivel: 5, custo: (n) => 1500 * n * n, manutencao: (n) => 150 * n,
    efeito: 'Cada nível: +0,15 de evolução anual nos jogadores até 23 anos e +4% de chance de a evolução vir acima do esperado.' },
  { id: 'dep_medico', nome: 'Departamento médico', maxNivel: 5, custo: (n) => 1200 * n * n, manutencao: (n) => 120 * n,
    efeito: 'Cada nível: -8% na chance de lesão e -6% na duração das lesões.' },
  { id: 'base', nome: 'Categorias de base', maxNivel: 5, custo: (n) => 1800 * n * n, manutencao: (n) => 200 * n,
    efeito: 'Cada nível: +2 de overall e +3 de potencial dos garotos que sobem da base.' },
  { id: 'analise', nome: 'Análise de desempenho', maxNivel: 5, custo: (n) => 1000 * n * n, manutencao: (n) => 100 * n,
    efeito: 'Cada nível: +1,5% de força do time quando joga contra rival de reputação maior (preparação tática).' },
  { id: 'recuperacao', nome: 'Centro de recuperação', maxNivel: 5, custo: (n) => 1000 * n * n, manutencao: (n) => 90 * n,
    efeito: 'Cada nível: jogadores recuperam energia 6% mais rápido e a queda de condição dos veteranos (31+) é 5% menor.' },
  { id: 'comercial', nome: 'Marketing e sócio-torcedor', maxNivel: 5, custo: (n) => 900 * n * n, manutencao: (n) => 80 * n,
    efeito: 'Cada nível: +4% de receita de bilhetes e +5% de patrocínio, mas o efeito só aparece se o time for bem (ocupação sobe com a campanha).' },
];

export const nivelDe = (c: ClubeBase, id: string): number => c.investimentos?.[id] ?? 0;

/** Efeitos já calculados a partir dos níveis (consumidos pelo motor e pelas finanças). */
export function efeitos(c: ClubeBase): { evolucaoJovem: number; lesao: number; baseOverall: number; basePotencial: number; analise: number; recuperacao: number; receitaBilhete: number; receitaPatrocinio: number } {
  const n = (id: string) => nivelDe(c, id);
  return {
    evolucaoJovem: 0.15 * n('campo_treino'),
    lesao: Math.pow(0.92, n('dep_medico')),
    baseOverall: 2 * n('base'),
    basePotencial: 3 * n('base'),
    analise: 0.015 * n('analise'),
    recuperacao: 0.06 * n('recuperacao'),
    receitaBilhete: 1 + 0.04 * n('comercial'),
    receitaPatrocinio: 1 + 0.05 * n('comercial'),
  };
}

export const manutencaoTotal = (c: ClubeBase): number => INVESTIMENTOS.reduce((a, i) => a + i.manutencao(nivelDe(c, i.id)), 0);

/** Inicia uma obra: desconta o custo, sobe o nível ao fim da obra (1 temporada). Só uma obra por investimento. */
export function iniciarObra(c: ClubeBase, id: string, ano: number): { ok: true; custo: number } | { ok: false; motivo: string } {
  const inv = INVESTIMENTOS.find((x) => x.id === id);
  if (!inv) return { ok: false, motivo: 'Investimento inexistente.' };
  const nivel = nivelDe(c, id);
  if (nivel >= inv.maxNivel) return { ok: false, motivo: 'Já está no nível máximo.' };
  if (c.obras?.some((o) => o.id === id)) return { ok: false, motivo: 'Obra já em andamento.' };
  if ((c.obras?.length ?? 0) >= 2) return { ok: false, motivo: 'No máximo 2 obras ao mesmo tempo.' };
  const custo = inv.custo(nivel + 1);
  if ((c.caixa ?? 0) < custo) return { ok: false, motivo: 'Caixa insuficiente.' };
  c.caixa = (c.caixa ?? 0) - custo;
  (c.obras ??= []).push({ id, nivel: nivel + 1, fim: ano + 1 });
  return { ok: true, custo };
}

/** Conclui as obras cujo prazo chegou. */
export function concluirObras(c: ClubeBase, ano: number): string[] {
  const feitas: string[] = [];
  c.obras = (c.obras ?? []).filter((o) => {
    if (o.fim <= ano) { (c.investimentos ??= {})[o.id] = o.nivel; feitas.push(o.id); return false; }
    return true;
  });
  return feitas;
}

/** Ampliação do estádio: +10% de lugares, só se a ocupação da última temporada passou de 85% (sem demanda não faz sentido). Custo ~R$ 900 por lugar novo. */
export function ampliarEstadio(c: ClubeBase, ocupacaoUltima: number): { ok: true; custo: number; novaCapacidade: number } | { ok: false; motivo: string } {
  if (ocupacaoUltima < 0.85) return { ok: false, motivo: `Ocupação de ${Math.round(ocupacaoUltima * 100)}%: sem demanda para ampliar (precisa de 85%).` };
  const novos = Math.round(c.capacidade * 0.1 / 500) * 500;
  const custo = novos * 0.9;
  if ((c.caixa ?? 0) < custo) return { ok: false, motivo: 'Caixa insuficiente.' };
  c.caixa = (c.caixa ?? 0) - custo; c.capacidade += novos;
  return { ok: true, custo, novaCapacidade: c.capacidade };
}
