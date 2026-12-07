import type { ClubeBase } from '../dados/formato';

/** Meta da diretoria: posição esperada pela reputação do clube entre os clubes da liga (1 = campeão). */
export function metaDePosicao(c: ClubeBase, clubes: ClubeBase[]): number {
  const ordem = [...clubes].sort((a, b) => b.reputacao - a.reputacao);
  const esperado = ordem.findIndex((x) => x.id === c.id) + 1;
  return Math.max(1, Math.round(esperado * 0.9));   // pedem um pouco mais que o esperado
}

export interface Avaliacao { confianca: number; mensagem: string; demitido: boolean; }
export interface EstadoDiretoria { confianca: number; temporadasNoCargo: number; }

/** Avaliação de fim de temporada. Confiança tem inércia (60% anterior, 40% resultado), proteção no 1º ano e peso extra para
 *  rebaixamento e clube grande. Demissão: confiança < 22 (< 12 no 1º ano) ou rebaixamento de clube que não era candidato. */
export function avaliar(est: EstadoDiretoria, posicao: number, meta: number, nClubes: number, caixa: number, receita: number): Avaliacao {
  const rebaixado = posicao > nClubes - 4;
  const saldo = meta - posicao;                                         // positivo = acima da meta
  let resultado = 55 + saldo * (saldo >= 0 ? 4 : 5);
  if (rebaixado) resultado -= 18;
  if (caixa < -receita * 0.3) resultado -= 10;                          // dívida pesada
  if (posicao === 1) resultado += 15;
  resultado = Math.max(0, Math.min(100, resultado));
  const confianca = Math.round(est.confianca * 0.6 + resultado * 0.4);
  const limite = est.temporadasNoCargo === 0 ? 12 : 22;
  const demitido = confianca < limite;
  const mensagem = demitido ? 'A diretoria perdeu a confiança e demitiu você.'
    : confianca >= 75 ? 'A diretoria está muito satisfeita.'
    : confianca >= 50 ? 'A diretoria está satisfeita, mas quer mais.'
    : confianca >= 35 ? 'A diretoria está preocupada. Resultados precisam melhorar.'
    : 'A diretoria está no limite da paciência.';
  return { confianca, mensagem, demitido };
}

/** SAF por negociação (não é botão): só é oferecida a clube em crise; o investidor aporta capital e exige uma meta em 3 temporadas.
 *  Se falhar, o investidor sai, a torcida reage e o clube perde reputação. */
export interface PropostaSAF { aporte: number; meta: number; prazo: number; condicoes: string[]; }
export function propostaSAF(c: ClubeBase, clubes: ClubeBase[], receitaAnual: number): PropostaSAF | null {
  if (c.saf) return null;
  const emCrise = (c.caixa ?? 0) < -receitaAnual * 0.25;
  if (!emCrise) return null;
  const meta = Math.max(1, Math.round(metaDePosicao(c, clubes) * 0.8));
  const aporte = Math.round(receitaAnual * 1.2);
  return { aporte, meta, prazo: 3, condicoes: [
    `O investidor aporta R$ ${(aporte / 1000).toFixed(0)} mi, mas passa a mandar no futebol: exige terminar entre os ${meta} primeiros em 3 temporadas.`,
    'Vendas de jogadores acima de R$ 10 mi passam pela aprovação dele.',
    'Se a meta falhar, ele sai do clube e a confiança da torcida cai.',
  ] };
}
export function aceitarSAF(c: ClubeBase, p: PropostaSAF, ano: number): void {
  c.caixa = (c.caixa ?? 0) + p.aporte;
  c.saf = { desde: ano, meta: p.meta, ate: ano + p.prazo };
}
/** Fim de temporada: confere se o investidor está satisfeito. Devolve texto de consequência ou null. */
export function conferirSAF(c: ClubeBase, ano: number, posicaoFinal: number): string | null {
  if (!c.saf || ano < c.saf.ate) return null;
  const ok = posicaoFinal <= c.saf.meta;
  const saf = c.saf; delete c.saf;
  if (ok) return `Meta do investidor cumprida (${posicaoFinal}º lugar). Ele fica e reforça o clube.`;
  c.reputacao = Math.max(1, c.reputacao - 4);
  void saf;
  return `Meta do investidor falhou (${posicaoFinal}º lugar). Ele deixa o clube e a torcida reage mal.`;
}
