import { createRng, type Rng } from './rng';
import { notaDe } from './overall';
import { SLOTS } from './formacoes';
import type { Acao, Condicao, Estilo, Evento, Marcacao, Player, Ordem, ResultadoPartida, Tatica, Time } from './types';

/** Efeito de cada estilo: controle do meio, volume de ataque, solidez, e "risco" (mais chances dos dois lados). */
const ESTILO: Record<Estilo, { meio: number; ataque: number; defesa: number; risco: number }> = {
  equilibrado:   { meio: 1.00, ataque: 1.00, defesa: 1.00, risco: 1.00 },
  ataque_total:  { meio: 0.97, ataque: 1.18, defesa: 0.86, risco: 1.18 },
  contra_ataque: { meio: 0.94, ataque: 1.04, defesa: 1.06, risco: 1.02 },
  bloco_baixo:   { meio: 0.92, ataque: 0.88, defesa: 1.15, risco: 0.88 },
  posse:         { meio: 1.12, ataque: 1.02, defesa: 1.02, risco: 0.96 },
  jogo_vertical: { meio: 0.98, ataque: 1.08, defesa: 0.98, risco: 1.08 },
  jogo_direto:   { meio: 0.93, ataque: 1.05, defesa: 0.98, risco: 1.04 },
  pressao_alta:  { meio: 1.05, ataque: 1.07, defesa: 0.97, risco: 1.10 },
};
const MARC: Record<Marcacao, { desarme: number; falta: number; fadiga: number }> = {
  leve:         { desarme: 0.97, falta: 0.8, fadiga: 0.9 },
  pesada:       { desarme: 1.03, falta: 1.1, fadiga: 1.1 },
  muito_pesada: { desarme: 1.08, falta: 1.45, fadiga: 1.3 },
};

interface Lado {
  time: Time;
  tatica: Tatica;
  em: Player[];            // em campo (ordem dos slots; expulsos ficam fora)
  banco: Player[];
  fired: boolean[];        // ordens já disparadas
  gols: number;
  chutes: number; noAlvo: number; faltas: number; amarelos: number; vermelhos: number;
  posseMin: number;
  amarelo: Set<string>;
}

const media = (l: number[]) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 50);
/** Atributo efetivo: cai com o cansaço (condição). */
const eff = (p: Player, v: number) => v * (0.82 + 0.18 * (p.condicao / 100)) * (0.97 + 0.03 * (p.moral / 100));

function forcas(l: Lado, adv?: Lado) {
  const pos = (...ps: string[]) => l.em.filter((p) => ps.includes(p.pos));
  const est = ESTILO[l.tatica.estilo];
  const meio = media(pos('DM', 'CM', 'AM').map((p) => eff(p, (p.attrs.passe * 0.6 + p.attrs.posicionamento * 0.2 + p.attrs.resistencia * 0.2)))) * est.meio;
  const ataque = media(pos('ST', 'W', 'AM').map((p) => eff(p, (p.attrs.finalizacao * 0.45 + p.attrs.drible * 0.25 + p.attrs.velocidade * 0.15 + p.attrs.passe * 0.15)))) * est.ataque
    * (l.tatica.foco === 'alas' ? 1.0 : 1.0);
  const defesa = media(pos('CB', 'FB', 'DM').map((p) => eff(p, (p.attrs.marcacao * 0.4 + p.attrs.desarme * 0.3 + p.attrs.posicionamento * 0.2 + p.attrs.forca * 0.1)))) * est.defesa
    * MARC[l.tatica.marcacao].desarme * (l.tatica.linha === 'alta' ? 0.97 : l.tatica.linha === 'baixa' ? 1.03 : 1);
  const goleiro = l.em.find((p) => p.pos === 'GK');
  const gk = goleiro ? eff(goleiro, goleiro.attrs.reflexos * 0.6 + goleiro.attrs.jogoAereo * 0.2 + goleiro.attrs.posicionamento * 0.2) : 35;
  /* jogador a menos pesa: cada expulsão tira ~7% do conjunto */
  const menos = 1 - 0.07 * (11 - l.em.length);
  /* análise de desempenho: preparação contra rival de reputação maior */
  const prep = adv && (adv.time.reputacao ?? 0) > (l.time.reputacao ?? 0) ? 1 + (l.time.efeitos?.analise ?? 0) : 1;
  return { meio: meio * menos * prep, ataque: ataque * menos * prep, defesa: defesa * menos * prep, gk, risco: est.risco };
}

function aplicarAcao(l: Lado, a: Acao, minuto: number, eventos: Evento[], lado: 'casa' | 'fora'): void {
  switch (a.tipo) {
    case 'marcacao': l.tatica = { ...l.tatica, marcacao: a.valor }; break;
    case 'estilo': l.tatica = { ...l.tatica, estilo: a.valor }; break;
    case 'foco': l.tatica = { ...l.tatica, foco: a.valor }; break;
    case 'linha': l.tatica = { ...l.tatica, linha: a.valor }; break;
    case 'formacao': l.tatica = { ...l.tatica, formacao: a.valor }; break;
    case 'substituicao': {
      const i = l.em.findIndex((p) => p.id === a.sai), j = l.banco.findIndex((p) => p.id === a.entra);
      if (i < 0 || j < 0) return;
      const sai = l.em[i]!, entra = l.banco[j]!;
      l.em[i] = entra; l.banco.splice(j, 1);
      eventos.push({ minuto, tipo: 'substituicao', time: lado, jogador: entra.nome, texto: `Substituição: sai ${sai.nome}, entra ${entra.nome}.` });
    }
  }
}

function condicaoOk(c: Condicao, minuto: number, eu: Lado, adv: Lado, lado: 'casa' | 'fora'): boolean {
  if (minuto < c.aPartirDe) return false;
  const dif = eu.gols - adv.gols;
  if (c.resultado === 'ganhando' && dif <= 0) return false;
  if (c.resultado === 'empatando' && dif !== 0) return false;
  if (c.resultado === 'perdendo' && dif >= 0) return false;
  if (c.difMinima !== undefined && Math.abs(dif) < c.difMinima) return false;
  if (c.local && c.local !== 'qualquer' && c.local !== (lado === 'casa' ? 'casa' : 'fora')) return false;
  if (c.expulsoProprio && eu.vermelhos === 0) return false;
  if (c.expulsoAdversario && adv.vermelhos === 0) return false;
  return true;
}

/** Mudança feita pelo técnico humano no começo do minuto `minuto` (aplicada antes de o minuto rodar). */
export interface Intervencao { minuto: number; lado: 'casa' | 'fora'; acoes: Acao[]; }
export interface OpcoesPartida { seed: number; intervencoes?: Intervencao[]; campoNeutro?: boolean; /** mata-mata: empate vai para prorrogação e pênaltis */ mataMata?: boolean; }

/** Joga a partida inteira (90 min + acréscimos) e devolve placar, eventos, estatísticas e notas. */
export function jogarPartida(casa: Time, fora: Time, op: OpcoesPartida): ResultadoPartida {
  const rng: Rng = createRng(op.seed);
  const mk = (t: Time): Lado => ({
    time: t, tatica: { ...t.tatica }, em: t.titulares.map((p) => ({ ...p, attrs: p.attrs })), banco: t.banco.map((p) => ({ ...p })),
    fired: t.ordens.map(() => false), gols: 0, chutes: 0, noAlvo: 0, faltas: 0, amarelos: 0, vermelhos: 0, posseMin: 0, amarelo: new Set(),
  });
  const L = { casa: mk(casa), fora: mk(fora) };
  const eventos: Evento[] = [];
  const nota: Record<string, number> = {};
  const gols: Record<string, number> = {};
  for (const l of [L.casa, L.fora]) for (const p of [...l.em, ...l.banco]) nota[p.id] = 6.0;
  const acresc = rng.int(2, 5);
  const lesionados: string[] = [];
  let limite = 90 + acresc, prorrogacao = false;

  for (let m = 1; m <= limite; m++) {
    if (m === 91 + acresc && prorrogacao) eventos.push({ minuto: 90, tipo: 'prorrogacao', texto: 'Começa a prorrogação.' });
    if (m === 46) eventos.push({ minuto: 45, tipo: 'intervalo', texto: `Intervalo: ${L.casa.gols} x ${L.fora.gols}.` });
    for (const iv of op.intervencoes ?? []) if (iv.minuto === m) for (const a of iv.acoes) aplicarAcao(L[iv.lado], a, m, eventos, iv.lado);
    for (const lado of ['casa', 'fora'] as const) {
      const eu = L[lado], adv = L[lado === 'casa' ? 'fora' : 'casa'];
      eu.time.ordens.forEach((o: Ordem, i) => {
        if (eu.fired[i]) return;
        if (!condicaoOk(o.se, m, eu, adv, lado)) return;
        eu.fired[i] = true;
        eventos.push({ minuto: m, tipo: 'ordem', time: lado, texto: `${eu.time.nome} executa a ordem programada.` });
        for (const a of o.entao) aplicarAcao(eu, a, m, eventos, lado);
      });
    }
    const fc = forcas(L.casa, L.fora), ff = forcas(L.fora, L.casa);
    const mando = op.campoNeutro ? 1 : 1.07;
    /* posse do minuto: disputa do meio */
    const pCasa = (fc.meio * mando) / (fc.meio * mando + ff.meio);
    const atacaCasa = rng.chance(pCasa);
    (atacaCasa ? L.casa : L.fora).posseMin++;
    const ata = atacaCasa ? L.casa : L.fora, def = atacaCasa ? L.fora : L.casa;
    const fa = atacaCasa ? fc : ff, fd = atacaCasa ? ff : fc;
    const lado: 'casa' | 'fora' = atacaCasa ? 'casa' : 'fora';
    /* chance de criar finalização neste minuto */
    const pCria = 0.245 * fa.risco * Math.pow(fa.ataque / fd.defesa, 1.05) * (atacaCasa ? mando : 1);
    if (rng.chance(Math.min(0.6, pCria))) {
      const finalizadores = ata.em.filter((p) => p.pos === 'ST' || p.pos === 'W' || p.pos === 'AM' || p.pos === 'CM');
      const pesos = finalizadores.map((p) => Math.pow(Math.max(20, p.attrs.finalizacao), 2.2) * (p.pos === 'ST' ? 2.4 : p.pos === 'W' ? 1.4 : p.pos === 'AM' ? 1.2 : 0.5));
      const tot = pesos.reduce((a, b) => a + b, 0);
      let r = rng.next() * tot, idx = 0;
      for (let i = 0; i < pesos.length; i++) { r -= pesos[i]!; if (r <= 0) { idx = i; break; } }
      const ch = finalizadores[idx]!;
      ata.chutes++;
      const qual = eff(ch, ch.attrs.finalizacao) / 100;
      const noAlvo = rng.chance(0.30 + 0.28 * qual);
      if (!noAlvo) { eventos.push({ minuto: m, tipo: 'chute', time: lado, jogador: ch.nome, texto: `${ch.nome} chuta pra fora.` }); }
      else {
        ata.noAlvo++;
        const pGol = Math.min(0.55, Math.max(0.06, 0.235 * (0.6 + qual) * (60 / Math.max(25, fd.gk)) ** 1.1 * (fa.ataque / fd.defesa) ** 0.4));
        if (rng.chance(pGol)) {
          ata.gols++;
          const assist = rng.chance(0.7) ? ata.em.filter((p) => p.id !== ch.id && p.pos !== 'GK' && p.pos !== 'CB').sort((a, b) => b.attrs.passe - a.attrs.passe)[rng.int(0, 2)] : undefined;
          gols[ch.id] = (gols[ch.id] ?? 0) + 1; nota[ch.id] = (nota[ch.id] ?? 6) + 0.9; if (assist) nota[assist.id] = (nota[assist.id] ?? 6) + 0.5;
          eventos.push({ minuto: m, tipo: 'gol', time: lado, jogador: ch.nome, ...(assist ? { assistencia: assist.nome } : {}), texto: `GOL! ${ch.nome} (${ata.time.nome})${assist ? `, passe de ${assist.nome}` : ''}. ${L.casa.gols} x ${L.fora.gols}` });
          const gk = def.em.find((p) => p.pos === 'GK'); if (gk) nota[gk.id] = (nota[gk.id] ?? 6) - 0.3;
        } else {
          const gk = def.em.find((p) => p.pos === 'GK'); if (gk) nota[gk.id] = (nota[gk.id] ?? 6) + 0.25;
          eventos.push({ minuto: m, tipo: 'defesa', time: lado === 'casa' ? 'fora' : 'casa', jogador: gk?.nome, texto: `${gk?.nome ?? 'O goleiro'} defende o chute de ${ch.nome}.` });
        }
      }
    }
    /* faltas e cartões (time que defende comete mais) */
    for (const x of [def, ata]) {
      const pFalta = 0.115 * MARC[x.tatica.marcacao].falta * (x === def ? 1.15 : 0.85);
      if (!rng.chance(pFalta)) continue;
      x.faltas++;
      const quem = x.em.filter((p) => p.pos !== 'GK');
      let autor = rng.pick(quem);
      if (x.amarelo.has(autor.id) && rng.chance(0.8)) autor = rng.pick(quem);   /* quem já tem amarelo joga mais cuidadoso */
      const lx: 'casa' | 'fora' = x === L.casa ? 'casa' : 'fora';
      if (rng.chance(0.16)) {
        if (x.amarelo.has(autor.id) || rng.chance(0.003)) {
          x.vermelhos++; x.em = x.em.filter((p) => p.id !== autor.id); nota[autor.id] = (nota[autor.id] ?? 6) - 1.5;
          eventos.push({ minuto: m, tipo: 'vermelho', time: lx, jogador: autor.nome, texto: `Cartão vermelho para ${autor.nome} (${x.time.nome}).` });
        } else {
          x.amarelo.add(autor.id); x.amarelos++; nota[autor.id] = (nota[autor.id] ?? 6) - 0.2;
          eventos.push({ minuto: m, tipo: 'amarelo', time: lx, jogador: autor.nome, texto: `Cartão amarelo para ${autor.nome}.` });
        }
      }
    }
    /* cansaço */
    for (const l of [L.casa, L.fora]) for (const p of l.em) {
      const gasto = (0.26 + (100 - p.attrs.resistencia) * 0.004) * MARC[l.tatica.marcacao].fadiga * (l.tatica.estilo === 'pressao_alta' ? 1.2 : 1) * (1 - (l.time.efeitos?.recuperacao ?? 0) * 0.5);
      p.condicao = Math.max(20, p.condicao - gasto);
    }
    /* lesões: mais provável com energia baixa e marcação pesada */
    for (const lx of ['casa', 'fora'] as const) {
      const l = L[lx];
      for (let i = 0; i < l.em.length; i++) {
        const p = l.em[i]!;
        const risco = 0.00008 * (l.time.efeitos?.lesao ?? 1) * (1 + (100 - p.condicao) / 60) * (l.tatica.marcacao === 'muito_pesada' ? 1.3 : l.tatica.marcacao === 'pesada' ? 1.1 : 1);
        if (!rng.chance(risco)) continue;
        lesionados.push(p.id);
        const j = l.banco.findIndex((b) => b.pos === p.pos) >= 0 ? l.banco.findIndex((b) => b.pos === p.pos) : (p.pos === 'GK' ? -1 : l.banco.findIndex((b) => b.pos !== 'GK'));
        if (j >= 0) {
          const ent = l.banco[j]!; l.em[i] = ent; l.banco.splice(j, 1);
          eventos.push({ minuto: m, tipo: 'lesao', time: lx, jogador: p.nome, texto: `${p.nome} se machuca e sai. Entra ${ent.nome}.` });
        } else {
          l.em.splice(i, 1);
          eventos.push({ minuto: m, tipo: 'lesao', time: lx, jogador: p.nome, texto: `${p.nome} se machuca e o ${l.time.nome} segue com um a menos.` });
        }
        break;
      }
    }
    if (m === limite && op.mataMata && !prorrogacao && L.casa.gols === L.fora.gols) { prorrogacao = true; limite = 120 + rng.int(1, 2); }
  }
  /* pênaltis */
  let penaltis: [number, number] | undefined;
  if (op.mataMata && L.casa.gols === L.fora.gols) {
    const bate = (l: Lado, adv: Lado, k: number): boolean => {
      const cand = l.em.filter((p) => p.pos !== 'GK').sort((a, b) => b.attrs.frieza + b.attrs.finalizacao - (a.attrs.frieza + a.attrs.finalizacao));
      const b = cand[k % Math.max(1, cand.length)] ?? l.em[0]!;
      const gk = adv.em.find((p) => p.pos === 'GK');
      const p = Math.min(0.93, Math.max(0.55, 0.62 + 0.0022 * b.attrs.finalizacao + 0.0008 * b.attrs.frieza - 0.0015 * (gk ? gk.attrs.reflexos : 60)));
      const gol = rng.chance(p);
      eventos.push({ minuto: limite, tipo: 'penalti', time: l === L.casa ? 'casa' : 'fora', jogador: b.nome, texto: gol ? `${b.nome} converte o pênalti.` : `${b.nome} desperdiça o pênalti!` });
      return gol;
    };
    let a = 0, b = 0, k = 0;
    for (; k < 5; k++) {
      if (bate(L.casa, L.fora, k)) a++;
      if (a > b + (4 - k) || b > a + (4 - k)) break;
      if (bate(L.fora, L.casa, k)) b++;
      if (a > b + (4 - k) || b > a + (4 - k)) break;
    }
    while (a === b) { k++; if (bate(L.casa, L.fora, k)) a++; if (bate(L.fora, L.casa, k)) b++; if (k > 40) { a++; break; } }
    penaltis = [a, b];
    eventos.push({ minuto: limite, tipo: 'penalti', texto: `Disputa de pênaltis: ${L.casa.time.nome} ${a} x ${b} ${L.fora.time.nome}.` });
  }
  eventos.push({ minuto: limite, tipo: 'fim', texto: `Fim de jogo: ${L.casa.time.nome} ${L.casa.gols} x ${L.fora.gols} ${L.fora.time.nome}.` });
  const total = L.casa.posseMin + L.fora.posseMin || 1;
  /* nota final: bônus por resultado e pequena variação */
  for (const lado of ['casa', 'fora'] as const) {
    const eu = L[lado], adv = L[lado === 'casa' ? 'fora' : 'casa'];
    const b = eu.gols > adv.gols ? 0.35 : eu.gols < adv.gols ? -0.25 : 0;
    for (const p of [...eu.em, ...eu.time.titulares]) nota[p.id] = (nota[p.id] ?? 6) + b / 2;
    if (adv.gols === 0) for (const p of eu.em) if (p.pos === 'GK' || p.pos === 'CB') nota[p.id] = (nota[p.id] ?? 6) + 0.3;
  }
  for (const k of Object.keys(nota)) nota[k] = Math.round(Math.min(10, Math.max(3, (nota[k] ?? 6) + rng.gauss() * 0.15)) * 10) / 10;
  return {
    placar: [L.casa.gols, L.fora.gols],
    eventos,
    estatisticas: {
      posse: [Math.round((L.casa.posseMin / total) * 100), Math.round((L.fora.posseMin / total) * 100)],
      chutes: [L.casa.chutes, L.fora.chutes], noAlvo: [L.casa.noAlvo, L.fora.noAlvo], faltas: [L.casa.faltas, L.fora.faltas],
      amarelos: [L.casa.amarelos, L.fora.amarelos], vermelhos: [L.casa.vermelhos, L.fora.vermelhos],
    },
    notas: nota, golsPorJogador: gols, lesionados,
    ...(prorrogacao ? { prorrogacao } : {}), ...(penaltis ? { penaltis } : {}),
  };
}
export { SLOTS, notaDe };
