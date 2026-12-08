import { createRng } from './rng';
import { aplicarResultado, calendario, ordenar, tabelaVazia, type Jogo, type JogoJogado, type Linha, type StatsJogador } from './liga';
import { jogarPartida, type Intervencao } from './match';
import { simularCopa } from './copa';
import { aposenta, evoluir, idadeDe, overallMedio } from './evolucao';
import { criarJogador } from '../dados/gerador';
import { clubeParaTime } from '../dados/ponte';
import type { BaseDados, JogadorBase } from '../dados/formato';
import type { Pos, ResultadoPartida, Tatica, Time } from './types';
import { premiar, atualizarEstrela, type PremiosAno } from './estrelas';
import { janela, devolverEmprestimos, type Negocio } from './mercado';
import { concluirObras, efeitos, iniciarObra, INVESTIMENTOS, nivelDe } from './investimentos';
import { criarTreinadores, rodadaDeTreinadores, treinadorDoAno, type Treinador, type EventoTreino } from './treinadores';
import { balanco, novoFatorSalarial, saudeFinanceira, taxaJuros, TETO_CAIXA, FRACAO_DISTRIBUIDA, type Balanco, type NivelSaude } from './financas';
import { valorDe, salarioDe } from './economia';

export interface RegistroTemporada { ano: number; campeao: string; copa: string; tabela: Linha[]; aposentados: number; novatos: number; balancos: Record<string, Balanco>; vendas: number; premios: PremiosAno; negocios: Negocio[]; }
export interface Mundo { base: BaseDados; ano: number; historico: RegistroTemporada[]; semente: number; iaInveste?: boolean; treinadores: Treinador[]; eventosTreinadores: EventoTreino[]; }

export function novoMundo(base: BaseDados, ano = 2026, semente = 1, opcoes: { caixaInicial?: boolean; clubeHumano?: string; situacaoHumano?: NivelSaude } = {}): Mundo {
  const rng = createRng(semente + 7);
  const m: Mundo = { base: structuredClone(base), ano, historico: [], semente, treinadores: criarTreinadores(rng, base.clubes), eventosTreinadores: [] };
  if (opcoes.caixaInicial) darCaixaInicial(m, opcoes.clubeHumano, opcoes.situacaoHumano);
  return m;
}

/** Situação financeira inicial de cada clube. margem = resultado/receita no 1º ano; caixa = múltiplo da receita (negativo = dívida). */
export const SITUACAO_INICIAL: Record<NivelSaude, { peso: number; margem: number; caixa: number }> = {
  excelente: { peso: 0.10, margem: 0.12, caixa: 0.65 },
  boa: { peso: 0.25, margem: 0.07, caixa: 0.35 },
  estavel: { peso: 0.35, margem: 0.03, caixa: 0.12 },
  ruim: { peso: 0.22, margem: -0.04, caixa: -0.12 },
  critica: { peso: 0.08, margem: -0.12, caixa: -0.40 },
};

/** Dá a cada clube uma situação financeira: sorteia o nível, calibra a `marca` (TV e patrocínio) para a margem do nível e define o caixa (ou dívida). */
function darCaixaInicial(m: Mundo, clubeHumano?: string, situacaoHumano?: NivelSaude): void {
  const rng = createRng(m.semente * 77 + 13);
  const jogs = new Map(m.base.jogadores.map((j) => [j.id, j] as const));
  const niveis = Object.keys(SITUACAO_INICIAL) as NivelSaude[];
  for (const l of m.base.ligas) {
    const cs = m.base.clubes.filter((c) => c.liga === l.id).sort((a, b) => b.reputacao - a.reputacao);
    cs.forEach((c, pos) => {
      const elenco = c.elenco.map((id) => jogs.get(id)).filter((j): j is JogadorBase => !!j);
      const ent = { clube: c, elenco, ano: m.ano, posicao: pos, nClubes: cs.length, jogosCasa: cs.length - 1 };
      let r = rng.next(), nivel: NivelSaude = 'estavel';
      for (const n of niveis) { r -= SITUACAO_INICIAL[n].peso; if (r <= 0) { nivel = n; break; } }
      if (clubeHumano === c.id && situacaoHumano) nivel = situacaoHumano;
      const sit = SITUACAO_INICIAL[nivel];
      if (c.marca === undefined) {
        c.marca = 1;
        const b = balanco(ent);
        const fixo = b.receitas.bilhetes + b.receitas.premios, variavel = b.receitas.tv + b.receitas.patrocinio;
        c.marca = Math.max(0.3, Math.min(8, (b.despesas.total / (1 - sit.margem) - fixo) / Math.max(1, variavel)));
      }
      if (c.caixa === undefined) c.caixa = Math.round(balanco(ent).receitas.total * sit.caixa);
      c.saude = nivel;
    });
  }
}

const FORCA_POS: Pos[] = ['GK', 'CB', 'FB', 'DM', 'CM', 'AM', 'W', 'ST'];

export interface Progresso { fase: 'tabelas' | 'clubes' | 'historico'; jogos: number; transferencias: number; reformas: number; }

export interface LigaEmJogo { ligaId: string; clubes: string[]; times: Map<string, Time>; cal: Jogo[]; tabela: Linha[]; stats: Record<string, StatsJogador>; jogos: JogoJogado[]; }
export interface EstadoTemporada { ligas: LigaEmJogo[]; rodada: number; totalRodadas: number; }
export interface JogoDaRodada { ligaId: string; jogo: Jogo; placar: [number, number]; resultado: ResultadoPartida; }

/** Prepara a temporada: times, calendário e tabelas de todas as ligas. Nada é jogado ainda. */
export function iniciarTemporada(m: Mundo): EstadoTemporada {
  const ligas: LigaEmJogo[] = m.base.ligas.map((liga) => {
    const clubes = m.base.clubes.filter((c) => c.liga === liga.id);
    const times = new Map(clubes.map((c) => [c.id, clubeParaTime(m.base, c.id, '4-3-3', {}, m.ano)] as const));
    const cal = calendario(clubes.map((c) => c.id));
    return { ligaId: liga.id, clubes: clubes.map((c) => c.id), times, cal, tabela: tabelaVazia([...times.values()]), stats: {}, jogos: [] };
  });
  return { ligas, rodada: 0, totalRodadas: Math.max(...ligas.map((l) => Math.max(0, ...l.cal.map((j) => j.rodada)))) };
}

/** Joga a próxima rodada de todas as ligas. `taticas` permite ao usuário trocar a tática do seu clube antes do jogo. */
export function jogarRodada(m: Mundo, est: EstadoTemporada, taticas: Record<string, Partial<Tatica>> = {}, intervencoes: Record<string, { minuto: number; acoes: Intervencao['acoes'] }[]> = {}): JogoDaRodada[] {
  est.rodada++;
  const feitos: JogoDaRodada[] = [];
  for (const l of est.ligas) {
    l.cal.forEach((j, i) => {
      if (j.rodada !== est.rodada) return;
      const casa = taticas[j.casa] ? { ...l.times.get(j.casa)!, tatica: { ...l.times.get(j.casa)!.tatica, ...taticas[j.casa] } } : l.times.get(j.casa)!;
      const fora = taticas[j.fora] ? { ...l.times.get(j.fora)!, tatica: { ...l.times.get(j.fora)!.tatica, ...taticas[j.fora] } } : l.times.get(j.fora)!;
      const iv: Intervencao[] = [
        ...(intervencoes[j.casa] ?? []).map((x) => ({ ...x, lado: 'casa' as const })),
        ...(intervencoes[j.fora] ?? []).map((x) => ({ ...x, lado: 'fora' as const })),
      ];
      const r = jogarPartida(casa, fora, { seed: (m.semente * 100 + m.ano) * 10007 + i, ...(iv.length ? { intervencoes: iv } : {}) });
      aplicarResultado(l.tabela, j.casa, j.fora, r.placar);
      for (const t of [casa, fora]) for (const p of t.titulares) {
        const st = (l.stats[p.id] ??= { jogos: 0, gols: 0, notaSoma: 0 });
        st.jogos++; st.notaSoma += r.notas[p.id] ?? 6; st.gols += r.golsPorJogador[p.id] ?? 0;
      }
      l.jogos.push({ ...j, placar: r.placar });
      feitos.push({ ligaId: l.ligaId, jogo: j, placar: r.placar, resultado: r });
    });
  }
  return feitos;
}

/** Pré-visualiza o jogo do clube na próxima rodada SEM aplicar nada (base do jogo ao vivo). Mesma semente, então o resultado final é idêntico ao da rodada. */
export function jogoDoClube(m: Mundo, est: EstadoTemporada, clubeId: string, taticas: Record<string, Partial<Tatica>>, intervencoes: { minuto: number; acoes: Intervencao['acoes'] }[]): { casa: Time; fora: Time; resultado: ResultadoPartida; casaId: string } | undefined {
  const rodada = est.rodada + 1;
  for (const l of est.ligas) {
    const i = l.cal.findIndex((j) => j.rodada === rodada && (j.casa === clubeId || j.fora === clubeId));
    if (i < 0) continue;
    const j = l.cal[i]!;
    const mk = (id: string): Time => (taticas[id] ? { ...l.times.get(id)!, tatica: { ...l.times.get(id)!.tatica, ...taticas[id] } } : l.times.get(id)!);
    const casa = mk(j.casa), fora = mk(j.fora);
    const lado: 'casa' | 'fora' = j.casa === clubeId ? 'casa' : 'fora';
    const resultado = jogarPartida(casa, fora, { seed: (m.semente * 100 + m.ano) * 10007 + i, intervencoes: intervencoes.map((x) => ({ ...x, lado })) });
    return { casa, fora, resultado, casaId: j.casa };
  }
  return undefined;
}

export const temporadaAcabou = (est: EstadoTemporada): boolean => est.rodada >= est.totalRodadas;

/** Joga a temporada inteira de uma vez (modo "simular o mundo") e fecha o ano. */
export function avancarTemporada(m: Mundo, onProgresso?: (p: Progresso) => void): RegistroTemporada[] {
  const est = iniciarTemporada(m);
  while (!temporadaAcabou(est)) jogarRodada(m, est);
  return encerrarTemporada(m, est, onProgresso);
}

/** Fecha a temporada: copa, prêmios, finanças, treinadores, promoção, virada de ano e janela de transferências. */
export function encerrarTemporada(m: Mundo, est: EstadoTemporada, onProgresso?: (p: Progresso) => void): RegistroTemporada[] {
  let jogosFeitos = 0;
  const rng = createRng(m.semente * 1000 + m.ano);
  const registros: RegistroTemporada[] = [];
  const clubePorId = new Map(m.base.clubes.map((c) => [c.id, c] as const));
  const mapa = new Map(m.base.jogadores.map((j) => [j.id, j] as const));
  for (const l of est.ligas) {
    const clubes = l.clubes.map((id) => clubePorId.get(id)!).filter(Boolean);
    const tabela = ordenar(l.tabela);
    jogosFeitos += l.jogos.length;
    onProgresso?.({ fase: 'tabelas', jogos: jogosFeitos, transferencias: 0, reformas: 0 });
    const times = [...l.times.values()];
    const ordemForca = [...times].sort((a, b) => forcaTime(b) - forcaTime(a));
    const copa = simularCopa(ordemForca, m.semente * 31 + m.ano);
    registros.push({ ano: m.ano, campeao: tabela[0]!.id, copa: copa.campeao, tabela, aposentados: 0, novatos: 0, balancos: {}, vendas: 0, premios: { timeDoAno: [] }, negocios: [] });
    const prem = premiar(mapa, l.stats, (clubes.length - 1) * 2, m.ano);
    registros[registros.length - 1]!.premios = prem;
    for (const c of clubes) for (const id of c.elenco) { const j = mapa.get(id); if (j) mapa.set(id, atualizarEstrela(j, prem)); }
  }
  m.base.jogadores = m.base.jogadores.map((j) => mapa.get(j.id) ?? j);
  /* finanças: fecha o balanço de cada clube; caixa negativo força venda do jogador mais caro (regra simples de IA) */
  for (const r of registros) {
    const n = r.tabela.length;
    r.tabela.forEach((l, pos) => {
      const c = clubePorId.get(l.id)!;
      const elenco = c.elenco.map((id) => mapa.get(id)!);
      const b = balanco({ clube: c, elenco, ano: m.ano, posicao: pos, nClubes: n, jogosCasa: n - 1 });
      r.balancos[c.id] = b;
      c.caixa = (c.caixa ?? 0) + b.resultado;
      /* juros sobre a dívida; o que passa do teto de reserva é distribuído aos sócios (freia o caixa infinito) */
      let juros = 0, distribuicao = 0, contencao = 0;
      if ((c.caixa ?? 0) < 0) { juros = Math.round(-(c.caixa ?? 0) * taxaJuros(c.caixa ?? 0, b.receitas.total)); c.caixa = (c.caixa ?? 0) - juros; }
      else if ((c.caixa ?? 0) > b.receitas.total * TETO_CAIXA) { distribuicao = Math.round(((c.caixa ?? 0) - b.receitas.total * TETO_CAIXA) * FRACAO_DISTRIBUIDA); c.caixa = (c.caixa ?? 0) - distribuicao; }
      /* contenção de gastos da IA em clube de saúde ruim/crítica com prejuízo: vende o maior salário fora dos 4 melhores (1 por ano) */
      const humano = m.treinadores.some((t) => t.humano && t.clube === c.id);
      const sn = saudeFinanceira(c.caixa ?? 0, b).nivel;
      if (!humano && b.resultado < 0 && (sn === 'ruim' || sn === 'critica') && c.elenco.length > 20) {
        const ord = c.elenco.map((id) => mapa.get(id)!).sort((a, b2) => overallMedio(b2) - overallMedio(a));
        const alvo = ord.slice(4).sort((a, b2) => salarioDe(b2, m.ano) - salarioDe(a, m.ano))[0];
        if (alvo && !alvo.emprestimo) { c.caixa = (c.caixa ?? 0) + Math.round(valorDe(alvo, m.ano) * 0.9); c.elenco = c.elenco.filter((id) => id !== alvo.id); mapa.delete(alvo.id); contencao = 1; r.vendas++; }
      }
      c.fatorSalarial = Math.round(novoFatorSalarial(c.fatorSalarial ?? 1, (b.resultado - juros) / Math.max(1, b.receitas.total)) * 1000) / 1000;
      /* choques: patrocinador sai (7% dos clubes/ano, −22% de TV e patrocínio) ou contrato bom entra (3%, +12%) */
      let evento: string | undefined;
      const sorte = rng.next();
      if (sorte < 0.07) { c.marca = Math.max(0.3, (c.marca ?? 1) * 0.78); evento = 'Perdeu um patrocinador importante (−22% de TV/patrocínio).'; }
      else if (sorte > 0.97) { c.marca = Math.min(8, (c.marca ?? 1) * 1.12); evento = 'Fechou um contrato de patrocínio melhor.'; }
      c.fecho = { ano: m.ano, juros, distribuicao, contencao, ...(evento ? { evento } : {}) };
      c.saude = sn;
      let guarda = 0;
      while ((c.caixa ?? 0) < -b.receitas.total * 0.6 && c.elenco.length > 18 && guarda++ < 3) {
        const caro = c.elenco.map((id) => mapa.get(id)!).sort((a, b2) => salarioDe(b2, m.ano) - salarioDe(a, m.ano))[0]!;
        c.caixa = (c.caixa ?? 0) + valorDe(caro, m.ano);
        c.elenco = c.elenco.filter((id) => id !== caro.id);
        mapa.delete(caro.id);
        r.vendas++;
      }
    });
  }
  m.base.jogadores = m.base.jogadores.filter((j) => mapa.has(j.id));
  /* treinadores: avaliação da diretoria, demissões e contratações, liga por liga */
  for (const r of registros) {
    const ids = new Set(r.tabela.map((l) => l.id));
    const clubesLiga = m.base.clubes.filter((c) => ids.has(c.id));
    const caixaPorClube: Record<string, { caixa: number; receita: number }> = {};
    for (const c of clubesLiga) caixaPorClube[c.id] = { caixa: c.caixa ?? 0, receita: r.balancos[c.id]?.receitas.total ?? 1 };
    const td = treinadorDoAno(m.treinadores, clubesLiga, r.tabela);
    if (td) r.premios.treinador = td;
    m.eventosTreinadores.push(...rodadaDeTreinadores(m.treinadores, clubesLiga, r.tabela, r.campeao, caixaPorClube, rng, m.ano));
  }
  /* IA investe quando tem sobra de caixa: prioriza o que tem menos nível */
  if (m.iaInveste !== false) for (const r of registros) for (const l of r.tabela) {
    const c = clubePorId.get(l.id)!;
    const bal = r.balancos[c.id];
    if (bal && (c.caixa ?? 0) > bal.receitas.total * 1.0) {
      const alvo = [...INVESTIMENTOS].filter((i) => nivelDe(c, i.id) < i.maxNivel).sort((a, b) => nivelDe(c, a.id) - nivelDe(c, b.id))[0];
      /* só investe se o resultado anual aguenta a manutenção extra com folga */
      if (alvo && bal.resultado > (alvo.manutencao(nivelDe(c, alvo.id) + 1) - alvo.manutencao(nivelDe(c, alvo.id))) * 3) iniciarObra(c, alvo.id, m.ano);
    }
  }
  /* reputação anda com os resultados: sobe quem vai bem, cai quem vai mal (6% do caminho até o alvo por ano) */
  for (const r of registros) {
    r.tabela.forEach((l, pos) => {
      const c = clubePorId.get(l.id)!;
      const alvo = 78 - pos * (36 / Math.max(1, r.tabela.length - 1));
      c.reputacao = Math.max(1, Math.min(100, Math.round(c.reputacao + (alvo - c.reputacao) * 0.06)));
    });
  }
  /* promoção e rebaixamento entre divisões do mesmo país */
  {
    const regDaLiga = new Map(registros.map((r) => [clubePorId.get(r.tabela[0]!.id)!.liga, r] as const));
    const porPais = new Map<string, typeof m.base.ligas>();
    for (const l of m.base.ligas) porPais.set(l.pais, [...(porPais.get(l.pais) ?? []), l]);
    for (const ligas of porPais.values()) {
      ligas.sort((a, b) => a.nivel - b.nivel);
      for (let i = 0; i + 1 < ligas.length; i++) {
        const sup = ligas[i]!, inf = ligas[i + 1]!;
        const rs = regDaLiga.get(sup.id), ri = regDaLiga.get(inf.id);
        if (!rs || !ri) continue;
        const n = Math.min(sup.rebaixados, inf.promovidos || sup.rebaixados);
        const caem = rs.tabela.slice(-n).map((l) => l.id), sobem = ri.tabela.slice(0, n).map((l) => l.id);
        for (const id of caem) { const c = clubePorId.get(id)!; c.liga = inf.id; c.marca = Math.max(0.3, (c.marca ?? 1) * 0.75); c.fecho = { ...(c.fecho ?? { ano: m.ano, juros: 0, distribuicao: 0, contencao: 0 }), evento: 'Rebaixado: receita de TV e patrocínio cai 25%.' }; }
        for (const id of sobem) { const c = clubePorId.get(id)!; c.liga = sup.id; c.marca = Math.min(8, (c.marca ?? 1) * 1.2); c.fecho = { ...(c.fecho ?? { ano: m.ano, juros: 0, distribuicao: 0, contencao: 0 }), evento: 'Promovido: receita de TV e patrocínio sobe 20%.' }; }
      }
    }
  }
  /* virada */
  const anoNovo = m.ano + 1;
  const reg = registros[0]!;
  const porId = new Map(m.base.jogadores.map((j) => [j.id, j] as const));
  let seq = m.base.jogadores.length;
  for (const c of m.base.clubes) {
    const mantidos: string[] = [];
    for (const id of c.elenco) {
      const j = porId.get(id)!;
      if (aposenta(j, anoNovo, rng)) { reg.aposentados++; porId.delete(id); continue; }
      const n = evoluir(j, anoNovo, rng, 1, efeitos(c).evolucaoJovem);
      porId.set(id, n); mantidos.push(id);
    }
    /* repõe o elenco com garotos da base na posição que mais faltar */
    while (mantidos.length < 23) {
      const cont = new Map<Pos, number>();
      for (const id of mantidos) cont.set(porId.get(id)!.pos, (cont.get(porId.get(id)!.pos) ?? 0) + 1);
      const meta: Record<Pos, number> = { GK: 3, CB: 4, FB: 3, DM: 2, CM: 3, AM: 2, W: 3, ST: 3 };
      const falta = FORCA_POS.map((p) => [p, (meta[p] ?? 0) - (cont.get(p) ?? 0)] as const).sort((a, b) => b[1] - a[1])[0]![0];
      /* a base acompanha o nível do elenco atual (elencos reais são mais fortes que a fórmula da reputação) */
      const topo = mantidos.map((id) => overallMedio(porId.get(id)!)).sort((a, b) => b - a).slice(0, 16);
      const nivelClube = topo.length >= 12 ? (topo.reduce((a, b) => a + b, 0) / topo.length) * 0.75 + (c.reputacao * 0.78 + 6) * 0.25 : c.reputacao * 0.78 + 6;
      const efc = efeitos(c);
      const nivel = nivelClube * 0.88 + efc.baseOverall + rng.gauss() * 3;
      const p = criarJogador(rng, `${c.id}-n${anoNovo}-${seq++}`, falta, nivel);
      const novo: JogadorBase = { id: p.id, nome: p.nome, nasc: anoNovo - rng.int(16, 18), pos: falta, nacao: 'BRA', attrs: p.attrs, potencial: Math.min(95, Math.round(nivelClube + efc.basePotencial + rng.int(-8, 8))) };
      /* garoto de 16–18 anos tem atributos menores que um adulto de mesmo nível */
      for (const k of Object.keys(novo.attrs) as (keyof JogadorBase['attrs'])[]) novo.attrs[k] = Math.max(1, Math.round(novo.attrs[k] * 0.82));
      porId.set(novo.id, novo); mantidos.push(novo.id); reg.novatos++;
    }
    c.elenco = mantidos;
    concluirObras(c, anoNovo);
  }
  const emElenco = new Set<string>();
  for (const c of m.base.clubes) for (const id of c.elenco) emElenco.add(id);
  m.base.jogadores = [...porId.values()].filter((j) => emElenco.has(j.id));
  m.ano = anoNovo;
  devolverEmprestimos(m);
  const receitas: Record<string, number> = {};
  for (const r of registros) for (const [id, b] of Object.entries(r.balancos)) receitas[id] = b.receitas.total;
  registros[0]!.negocios = janela(m, rng, receitas);
  for (const j of m.base.jogadores) { (j.valores ??= []).push([m.ano, valorDe(j, m.ano)]); if (j.valores.length > 20) j.valores.shift(); }
  onProgresso?.({ fase: 'clubes', jogos: jogosFeitos, transferencias: registros[0]!.negocios.length, reformas: m.base.clubes.reduce((a, c) => a + (c.obras?.length ?? 0), 0) });
  m.historico.push(...registros);
  onProgresso?.({ fase: 'historico', jogos: jogosFeitos, transferencias: registros[0]!.negocios.length, reformas: 0 });
  return registros;
}

const forcaTime = (t: Time): number =>
  t.titulares.reduce((a, p) => a + Object.values(p.attrs).reduce((x, y) => x + y, 0) / Object.values(p.attrs).length, 0);

export function forcaClube(m: Mundo, clubeId: string): number {
  const c = m.base.clubes.find((x) => x.id === clubeId)!;
  const js = c.elenco.map((id) => m.base.jogadores.find((j) => j.id === id)!).sort((a, b) => overallMedio(b) - overallMedio(a)).slice(0, 14);
  return js.reduce((a, j) => a + overallMedio(j), 0) / js.length;
}
export const idadeMedia = (m: Mundo, clubeId: string): number => {
  const c = m.base.clubes.find((x) => x.id === clubeId)!;
  return c.elenco.reduce((a, id) => a + idadeDe(m.base.jogadores.find((j) => j.id === id)!, m.ano), 0) / c.elenco.length;
};
