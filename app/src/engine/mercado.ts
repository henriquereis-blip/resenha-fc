import type { Rng } from './rng';
import type { ClubeBase, JogadorBase } from '../dados/formato';
import { LIMITE_EMPRESTADOS, TAXA_EMPRESTIMO, salarioDe, valorDe } from './economia';
import { overallMedio } from './evolucao';
import { notaGeral } from './overall';
import type { Mundo } from './carreira';
import { balanco, REGRAS_SAUDE, type NivelSaude } from './financas';

export interface Negocio { ano: number; tipo: 'compra' | 'emprestimo'; jogador: string; de: string; para: string; valor: number; }

const orcamentoDe = (c: ClubeBase): number => Math.max(0, (c.caixa ?? 0) * 0.5);
/** Índice id → jogador, válido só durante uma operação em lote (janela, devolução de empréstimos). */
let idx: Map<string, JogadorBase> | null = null;
const elencoDe = (m: Mundo, c: ClubeBase): JogadorBase[] => c.elenco.map((id) => (idx ? idx.get(id) : m.base.jogadores.find((j) => j.id === id))!).filter(Boolean);
const folhaAnual = (m: Mundo, c: ClubeBase): number => elencoDe(m, c).reduce((a, j) => a + salarioDe(j, m.ano) * 12, 0) * (c.fatorSalarial ?? 1);
const forcaPos = (js: JogadorBase[], pos: string): number => {
  const doPos = js.filter((j) => j.pos === pos).map((j) => notaGeral(j.pos, j.attrs)).sort((a, b) => b - a);
  return doPos[0] ?? 0;
};

/** Devolve os jogadores emprestados aos clubes donos (fim da temporada). */
export function devolverEmprestimos(m: Mundo): void {
  const porId = new Map(m.base.jogadores.map((j) => [j.id, j] as const));
  const donos = new Map(m.base.clubes.map((c) => [c.id, c] as const));
  for (const c of m.base.clubes) {
    for (const id of [...c.elenco]) {
      const j = porId.get(id);
      if (j?.emprestimo && j.emprestimo.ate <= m.ano) {
        const dono = donos.get(j.emprestimo!.de);
        c.elenco = c.elenco.filter((x) => x !== id);
        if (dono) dono.elenco.push(id);
        delete j.emprestimo;
      }
    }
  }
}

function transferir(m: Mundo, j: JogadorBase, de: ClubeBase, para: ClubeBase): void {
  de.elenco = de.elenco.filter((x) => x !== j.id);
  para.elenco.push(j.id);
}

/** Janela de transferências da IA: clubes com caixa compram o melhor reforço para a posição mais fraca; clubes apertados pegam emprestado. */
export function janela(m: Mundo, rng: Rng, receitas: Record<string, number>): Negocio[] {
  idx = new Map(m.base.jogadores.map((j) => [j.id, j] as const));
  try { return janelaIndexada(m, rng, receitas); } finally { idx = null; }
}

function janelaIndexada(m: Mundo, rng: Rng, receitas: Record<string, number>): Negocio[] {
  const negocios: Negocio[] = [];
  /* titulares de cada clube vendedor, calculados uma vez e refeitos só quando o elenco muda */
  const cacheTit = new Map<string, Set<string>>();
  const titularesDe = (dono: ClubeBase, dj: JogadorBase[]): Set<string> => {
    let t = cacheTit.get(dono.id);
    if (!t) { t = new Set([...dj].sort((a, b) => overallMedio(b) - overallMedio(a)).slice(0, 12).map((j) => j.id)); cacheTit.set(dono.id, t); }
    return t;
  };
  const ordem = [...m.base.clubes].sort((a, b) => (b.caixa ?? 0) - (a.caixa ?? 0));
  for (const comp of ordem) {
    const meu = elencoDe(m, comp);
    if (meu.length >= 26) continue;
    if (bloqueioDeContratacao(m, comp, 0)) continue;
    const orc = orcamentoDe(comp);
    const folha = folhaAnual(m, comp);
    const tetoFolha = (receitas[comp.id] ?? 0) * 0.68;
    /* posição mais carente: menor nota do titular em relação à média do clube */
    const posicoes = ['GK', 'CB', 'FB', 'DM', 'CM', 'AM', 'W', 'ST'] as const;
    const mediaClube = meu.reduce((a, j) => a + notaGeral(j.pos, j.attrs), 0) / Math.max(1, meu.length);
    const carente = [...posicoes].sort((a, b) => forcaPos(meu, a) - mediaClube - (forcaPos(meu, b) - mediaClube))[0]!;
    const atual = forcaPos(meu, carente);
    const emprestados = meu.filter((j) => j.emprestimo).length;
    let melhor: { j: JogadorBase; dono: ClubeBase; preco: number; tipo: 'compra' | 'emprestimo'; ganho: number } | undefined;
    for (const dono of m.base.clubes) {
      if (dono.id === comp.id) continue;
      const dj = elencoDe(m, dono);
      if (dj.length <= 20) continue;
      const titulares = titularesDe(dono, dj);
      for (const j of dj) {
        if (j.pos !== carente || j.emprestimo) continue;
        const nota = notaGeral(j.pos, j.attrs);
        const ganho = nota - atual;
        if (ganho < 3) continue;
        const idade = m.ano - j.nasc;
        if (idade > 33) continue;
        const sal = salarioDe(j, m.ano) * 12;
        if (folha + sal > tetoFolha * 1.05) continue;
        const valor = valorDe(j, m.ano);
        const apertado = (dono.caixa ?? 0) < 0;
        const ehTitular = titulares.has(j.id);
        /* compra: vendedor aceita se o preço ≥ 110% do valor (95% se está apertado); titular só por 140% */
        const mult = 1.05 + rng.next() * 0.25;
        const minimo = (apertado ? 0.95 : 1.1) * (ehTitular ? 1.3 : 1);
        if (valor * mult >= valor * minimo && valor * mult <= orc) {
          if (!melhor || ganho / (valor + 1) > melhor.ganho / (melhor.preco + 1)) melhor = { j, dono, preco: Math.round(valor * mult), tipo: 'compra', ganho };
        } else if (!ehTitular && (j.estrela ?? 0) < 2 && emprestados < LIMITE_EMPRESTADOS && orc * 0.5 + 1 > valor * TAXA_EMPRESTIMO) {
          /* empréstimo: só jogador fora dos 12 melhores do dono e que não seja estrela vermelha */
          const fee = Math.round(valor * TAXA_EMPRESTIMO);
          if (!melhor) melhor = { j, dono, preco: fee, tipo: 'emprestimo', ganho };
        }
      }
    }
    if (!melhor) continue;
    const { j, dono, preco, tipo } = melhor;
    comp.caixa = (comp.caixa ?? 0) - preco; dono.caixa = (dono.caixa ?? 0) + preco;
    transferir(m, j, dono, comp);
    cacheTit.delete(dono.id); cacheTit.delete(comp.id);
    if (tipo === 'emprestimo') j.emprestimo = { de: dono.id, ate: m.ano + 1 };
    negocios.push({ ano: m.ano, tipo, jogador: j.id, de: dono.id, para: comp.id, valor: preco });
  }
  return negocios;
}

/** Regra de saúde financeira para contratar (compra ou empréstimo). Devolve o motivo da recusa, ou null se pode. */
export function bloqueioDeContratacao(m: Mundo, c: ClubeBase, salarioNovoAnual: number): string | null {
  const regra = REGRAS_SAUDE[(c.saude as NivelSaude) ?? 'estavel'];
  if (regra.contratar === 'proibida') return 'A diretoria proibiu contratações: saúde financeira crítica.';
  if (regra.contratar === 'limitada') {
    const n = m.base.clubes.filter((x) => x.liga === c.liga).length;
    const rec = balanco({ clube: c, elenco: elencoDe(m, c), ano: m.ano, posicao: Math.floor(n / 2), nClubes: n, jogosCasa: n - 1 }).receitas.total;
    if (folhaAnual(m, c) + salarioNovoAnual > rec * 0.75) return 'Saúde financeira ruim: a folha não pode passar de 75% da receita.';
  }
  return null;
}

/** Ação do jogador (humano): rescinde o contrato de um jogador pagando 50% dos salários de um ano. O jogador sai do jogo. */
export function dispensarJogador(m: Mundo, clubeId: string, jogadorId: string): Resultado {
  const c = m.base.clubes.find((x) => x.id === clubeId);
  const j = m.base.jogadores.find((x) => x.id === jogadorId);
  if (!c || !j || !c.elenco.includes(jogadorId)) return { ok: false, motivo: 'Jogador não está no clube.' };
  if (j.emprestimo) return { ok: false, motivo: 'Jogador emprestado não pode ser dispensado.' };
  if (c.elenco.length <= 18) return { ok: false, motivo: 'Elenco mínimo de 18 jogadores.' };
  const custo = Math.round(salarioDe(j, m.ano) * 12 * 0.5);
  c.caixa = (c.caixa ?? 0) - custo;
  c.elenco = c.elenco.filter((x) => x !== jogadorId);
  m.base.jogadores = m.base.jogadores.filter((x) => x.id !== jogadorId);
  return { ok: true, valor: custo };
}

export type Resultado = { ok: true; valor: number } | { ok: false; motivo: string };

/** Ação do jogador (humano): vende um jogador ao mercado por 90% do valor. */
export function venderJogador(m: Mundo, clubeId: string, jogadorId: string): Resultado {
  const c = m.base.clubes.find((x) => x.id === clubeId);
  const j = m.base.jogadores.find((x) => x.id === jogadorId);
  if (!c || !j || !c.elenco.includes(jogadorId)) return { ok: false, motivo: 'Jogador não está no clube.' };
  if (j.emprestimo) return { ok: false, motivo: 'Jogador emprestado não pode ser vendido.' };
  if (c.elenco.length <= 18) return { ok: false, motivo: 'Elenco mínimo de 18 jogadores.' };
  const valor = Math.round(valorDe(j, m.ano) * 0.9);
  c.elenco = c.elenco.filter((x) => x !== jogadorId);
  m.base.jogadores = m.base.jogadores.filter((x) => x.id !== jogadorId);
  c.caixa = (c.caixa ?? 0) + valor;
  return { ok: true, valor };
}

/** Ação do jogador (humano): pega um jogador emprestado por uma temporada. Regras: máx. 3, não pode ser dos 12 melhores do dono nem estrela vermelha.
 *  Custo: taxa de 12% do valor (vai para o dono) e o clube paga 100% do salário (entra no balanço do clube). */
export function pegarEmprestado(m: Mundo, clubeId: string, jogadorId: string): Resultado {
  const c = m.base.clubes.find((x) => x.id === clubeId);
  const dono = m.base.clubes.find((x) => x.elenco.includes(jogadorId));
  const j = m.base.jogadores.find((x) => x.id === jogadorId);
  if (!c || !dono || !j || dono.id === c.id) return { ok: false, motivo: 'Jogador indisponível.' };
  if (j.emprestimo) return { ok: false, motivo: 'Jogador já está emprestado.' };
  if (elencoDe(m, c).filter((x) => x.emprestimo).length >= LIMITE_EMPRESTADOS) return { ok: false, motivo: `Limite de ${LIMITE_EMPRESTADOS} emprestados.` };
  if ((j.estrela ?? 0) === 2) return { ok: false, motivo: 'Estrela vermelha não é emprestada.' };
  const top = [...elencoDe(m, dono)].sort((a, b) => overallMedio(b) - overallMedio(a)).slice(0, 12).map((x) => x.id);
  if (top.includes(jogadorId)) return { ok: false, motivo: 'O clube dono não empresta titular.' };
  const bloqueio = bloqueioDeContratacao(m, c, salarioDe(j, m.ano) * 12);
  if (bloqueio) return { ok: false, motivo: bloqueio };
  const fee = Math.round(valorDe(j, m.ano) * TAXA_EMPRESTIMO);
  c.caixa = (c.caixa ?? 0) - fee; dono.caixa = (dono.caixa ?? 0) + fee;
  transferir(m, j, dono, c);
  j.emprestimo = { de: dono.id, ate: m.ano + 1 };
  return { ok: true, valor: fee };
}

/** Ação do jogador (humano): compra um jogador de outro clube por 115% do valor (o vendedor aceita; titular do vendedor custa 140%). */
export function comprarJogador(m: Mundo, clubeId: string, jogadorId: string): Resultado {
  const c = m.base.clubes.find((x) => x.id === clubeId);
  const dono = m.base.clubes.find((x) => x.elenco.includes(jogadorId));
  const j = m.base.jogadores.find((x) => x.id === jogadorId);
  if (!c || !dono || !j || dono.id === c.id) return { ok: false, motivo: 'Jogador indisponível.' };
  if (j.emprestimo) return { ok: false, motivo: 'Jogador emprestado não está à venda.' };
  if (c.elenco.length >= 28) return { ok: false, motivo: 'Elenco cheio (máx. 28).' };
  if (dono.elenco.length <= 18) return { ok: false, motivo: 'O clube vendedor não pode ficar com menos de 18.' };
  const top = [...elencoDe(m, dono)].sort((a, b) => overallMedio(b) - overallMedio(a)).slice(0, 12).map((x) => x.id);
  const preco = Math.round(valorDe(j, m.ano) * (top.includes(jogadorId) ? 1.4 : 1.15));
  if ((c.caixa ?? 0) < preco) return { ok: false, motivo: 'Caixa insuficiente.' };
  const bloqueio = bloqueioDeContratacao(m, c, salarioDe(j, m.ano) * 12);
  if (bloqueio) return { ok: false, motivo: bloqueio };
  c.caixa = (c.caixa ?? 0) - preco; dono.caixa = (dono.caixa ?? 0) + preco;
  transferir(m, j, dono, c);
  return { ok: true, valor: preco };
}
