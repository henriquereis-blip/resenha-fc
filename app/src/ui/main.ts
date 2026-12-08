import { avancarTemporada, encerrarTemporada, jogoDoClube, iniciarTemporada, jogarRodada, novoMundo, temporadaAcabou, type EstadoTemporada, type JogoDaRodada, type Mundo } from '../engine/carreira';
import { gerarBase } from '../dados/gerar_base';
import { comprarJogador, dispensarJogador, pegarEmprestado, venderJogador } from '../engine/mercado';
import { aceitarConvite, convites, pedirDemissao } from '../engine/treinadores';
import { escudoSvg } from './escudo';
import { gravar, ler } from './armazem';
import type { Acao } from '../engine/types';
import type { BaseDados } from '../dados/formato';
import { notaGeral } from '../engine/overall';
import { salarioDe, valorDe } from '../engine/economia';
import { balanco, REGRAS_SAUDE, saudeFinanceira, type NivelSaude } from '../engine/financas';
import { INVESTIMENTOS, iniciarObra, nivelDe } from '../engine/investimentos';
import { carregar, serializar } from '../engine/save';
import { classeDeReputacao } from '../engine/treinadores';
import { ordenar } from '../engine/liga';
import type { Estilo, Marcacao, Tatica } from '../engine/types';

type Tela = 'mercado' | 'vivo' | 'convites' | 'novo' | 'home' | 'elenco' | 'tabela' | 'clube' | 'mundo' | 'jogo';
interface Jogo { m: Mundo; est: EstadoTemporada; clube: string; nome: string; tatica: Partial<Tatica>; ultimo?: JogoDaRodada; aviso?: string; semClube?: boolean; confirmaDem?: boolean; vivo?: Vivo; sim?: { rodada: number; total: number; parar: boolean; fechar: boolean }; merc?: { pos: string; ordem: string; pais: string }; }
interface Vivo { pausa: number; iv: { minuto: number; acoes: Acao[] }[]; estilo: string; marc: string; fora: string[]; }
const app = document.getElementById('app')!;
let tela: Tela = 'novo';
let J: Jogo | null = null;
const CHAVE = 'manager-fc-save';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
/** Só na tela: o motor está calibrado em unidades pequenas; ESCALA_R$ leva os valores para a ordem de grandeza do mundo real. */
const ESCALA = 5;
const mi = (v: number) => { const x = (v / 1000) * ESCALA; return `R$ ${Math.abs(x) >= 1000 ? (x / 1000).toFixed(2) + ' bi' : x.toFixed(x < 10 ? 1 : 0) + ' mi'}`; };
const clube = (id: string) => J!.m.base.clubes.find((c) => c.id === id)!;
const jogador = (id: string) => J!.m.base.jogadores.find((j) => j.id === id)!;
const estrela = (n?: number) => (n === 2 ? '<span class="est2">★</span>' : n === 1 ? '<span class="est1">★</span>' : '');

let temSave = false;
function salvar(): void { if (J) { const txt = serializar(J.m, J.nome); void gravar(CHAVE, txt).then((ok) => { if (ok) temSave = true; }); } }

/** Base usada no novo jogo: a base de desenvolvimento (public/base_dev.json), se existir; senão a fictícia. */
let BASE: BaseDados = gerarBase(1, 20, 3);
let baseNome = 'fictícia';
const sel0 = { pais: '', liga: '' };

function novoJogo(seed: number, clubeId: string, nome: string, situacao?: NivelSaude): void {
  const m = novoMundo(structuredClone(BASE), 2026, seed, { caixaInicial: true, clubeHumano: clubeId, ...(situacao ? { situacaoHumano: situacao } : {}) });
  const tec = m.treinadores.find((t) => t.clube === clubeId)!; tec.humano = true; tec.nome = nome || 'Você';
  J = { m, est: iniciarTemporada(m), clube: clubeId, nome: nome || 'Você', tatica: {} };
  tela = 'home'; salvar(); desenhar();
}

const humano = () => J!.m.treinadores.find((t) => t.humano)!;
function posicoesUltimas(): Record<string, number> {
  const r: Record<string, number> = {}; const h = J!.m.historico; if (!h.length) return r;
  const ano = h[h.length - 1]!.ano;
  for (const reg of h.filter((x) => x.ano === ano)) reg.tabela.forEach((l, i) => { r[l.id] = i + 1; });
  return r;
}

function telaConvites(): string {
  const t = humano(); const lista = convites(J!.m.treinadores, J!.m.base.clubes, t, posicoesUltimas()).slice(0, 40);
  const ligas = new Map(J!.m.base.ligas.map((l) => [l.id, l] as const)); const paises = new Map(J!.m.base.paises.map((p) => [p.id, p.nome] as const));
  const linhas = lista.map((c) => { const cl = clube(c.clube); const lg = ligas.get(cl.liga); return `<div class="card"><div class="cabl">${escudoSvg(cl, 34)}<div><b>${esc(c.nome)}</b><div class="mut sm">${esc(lg?.nome ?? '')} · ${esc(paises.get(cl.pais) ?? '')} · rep. ${c.reputacao}${c.posicao ? ` · ${c.posicao}º na última` : ''}</div></div></div><button class="peq" data-acao="aceitar" data-id="${c.clube}">Aceitar</button></div>`; }).join('');
  return `${cabecalho()}<h1>Convites</h1><div class="card">Você está sem clube. Sua reputação define quem te chama (até +12 acima da sua). Clubes de ligas de todo o mundo aparecem aqui.</div>${J!.aviso ? `<div class="card">${J!.aviso}</div>` : ''}<button class="sec" data-acao="esperar">Esperar a próxima temporada</button>${linhas || '<div class="card mut">Nenhum convite agora. Espere a próxima temporada.</div>'}`;
}

const PAUSAS = [0, 45, 60, 75, 120];
function telaVivo(): string {
  const v = J!.vivo!;
  const jg = jogoDoClube(J!.m, J!.est, J!.clube, { [J!.clube]: J!.tatica }, v.iv);
  if (!jg) return `${cabecalho()}<div class="card">Sem jogo.</div>`;
  const r = jg.resultado; const fim = v.pausa >= 90;
  const meu = jg.casaId === J!.clube ? jg.casa : jg.fora; const adv = jg.casaId === J!.clube ? jg.fora : jg.casa;
  const evs = r.eventos.filter((e) => fim || e.minuto <= v.pausa);
  const gols = evs.filter((e) => e.tipo === 'gol'); const gc = gols.filter((e) => e.time === 'casa').length, gf = gols.length - gc;
  const lista = evs.slice().reverse().map((e) => `<div class="ev ${e.tipo === 'gol' ? 'gol' : e.tipo === 'amarelo' ? 'amar' : e.tipo === 'vermelho' ? 'verm' : ''}">${e.minuto}' ${esc(e.texto)}</div>`).join('') || '<div class="mut">Bola vai rolar.</div>';
  const sel = (id: string, v0: string, ops: [string, string][]) => `<select id="${id}">${ops.map(([k, n]) => `<option value="${k}" ${v0 === k ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  const ESTILOS: [string, string][] = [['equilibrado', 'Equilibrado'], ['ataque_total', 'Ataque total'], ['contra_ataque', 'Contra-ataque'], ['bloco_baixo', 'Bloco baixo'], ['posse', 'Posse de bola'], ['jogo_vertical', 'Jogo vertical'], ['jogo_direto', 'Jogo direto'], ['pressao_alta', 'Pressão alta']];
  const MARCS: [string, string][] = [['leve', 'Leve'], ['pesada', 'Pesada'], ['muito_pesada', 'Muito pesada']];
  const noCampo = meu.titulares.filter((p) => !v.fora.includes(p.id)); const ids = new Set(noCampo.map((p) => p.id));
  const banco = [...meu.banco, ...meu.titulares.filter((p) => v.fora.includes(p.id))].filter((p) => !ids.has(p.id) && !v.fora.includes(p.id));
  const prox = PAUSAS.find((p) => p > v.pausa) ?? 120;
  const rotulo = v.pausa === 0 ? 'Começar partida' : prox >= 90 ? 'Seguir até o fim' : `Seguir até os ${prox}'`;
  const controles = fim ? `<button data-acao="vivo-fim">Ver resultado final</button>` : `<h2>Mudanças</h2><div class="card"><div class="mut sm">Estilo</div>${sel('v-estilo', v.estilo, ESTILOS)}<div class="mut sm">Marcação</div>${sel('v-marc', v.marc, MARCS)}<div class="mut sm">Substituição (opcional)</div><select id="v-sai"><option value="">— sai —</option>${noCampo.filter((p) => p.pos !== 'GK').map((p) => `<option value="${p.id}">${esc(p.nome)} (${p.pos})</option>`).join('')}</select><select id="v-entra"><option value="">— entra —</option>${banco.map((p) => `<option value="${p.id}">${esc(p.nome)} (${p.pos})</option>`).join('')}</select></div><button data-acao="vivo-segue">${rotulo}</button>`;
  const topo = v.pausa === 0 ? `<div class="card"><b>${esc(jg.casa.nome)} x ${esc(jg.fora.nome)}</b><div class="mut sm">Pré-jogo · adversário: ${esc(adv.nome)}</div></div>` : `<div class="card"><div class="mut sm">${fim ? 'Fim de jogo' : `${v.pausa}'`}</div><b>${esc(jg.casa.nome)} ${fim ? r.placar[0] : gc} × ${fim ? r.placar[1] : gf} ${esc(jg.fora.nome)}</b></div>`;
  return `${cabecalho()}${topo}${controles}<h2>Lances</h2><div class="card">${lista}</div>`;
}

/** Simula as rodadas restantes em fatias (a tela não congela) com progresso e botão Parar. `fechar`: encerra a temporada ao final. */
function simular(fechar: boolean): void {
  const jg = J!; jg.sim = { rodada: jg.est.rodada, total: jg.est.totalRodadas, parar: false, fechar };
  desenhar();
  const passo = (): void => {
    const sim = jg.sim; if (!sim) return;
    if (sim.parar || temporadaAcabou(jg.est)) {
      jg.sim = undefined;
      if (!sim.parar && sim.fechar) { encerrarTemporada(jg.m, jg.est); jg.est = iniciarTemporada(jg.m); jg.aviso = `Temporada ${jg.m.ano - 1} passou sem você. Veja os novos convites.`; }
      else jg.aviso = sim.parar ? `Simulação parada na rodada ${jg.est.rodada}.` : 'Temporada simulada. Feche a temporada para ver o resultado.';
      salvar(); desenhar(); return;
    }
    jogarRodada(jg.m, jg.est, jg.semClube ? {} : { [jg.clube]: jg.tatica });
    sim.rodada = jg.est.rodada; desenhar();
    setTimeout(passo, 0);
  };
  setTimeout(passo, 20);
}

function telaSim(): string {
  const s = J!.sim!; const pct = Math.round((s.rodada / Math.max(1, s.total)) * 100);
  return `<h1>Simulando o mundo</h1><div class="card"><div>Temporada ${J!.m.ano} · rodada ${s.rodada} de ${s.total}</div><div class="barra"><div style="width:${pct}%"></div></div><div class="mut sm">${J!.m.base.ligas.length} divisões, ${J!.m.base.clubes.length} clubes jogando ao mesmo tempo.</div></div><button class="sec" data-acao="parar-sim">Parar</button>`;
}

function ligaDoClube() { const c = clube(J!.clube); return J!.est.ligas.find((l) => l.clubes.includes(c.id))!; }
function proximo() {
  const l = ligaDoClube();
  return l.cal.find((j) => j.rodada === J!.est.rodada + 1 && (j.casa === J!.clube || j.fora === J!.clube));
}

function cabecalho(): string {
  if (J!.semClube) return `<div class="cab" style="background:#2a2f3a"><b>${esc(J!.nome)} · sem clube</b><div class="sm">${J!.m.ano} · reputação do técnico ${humano().reputacao}</div></div>`;
  const c = clube(J!.clube); const l = ligaDoClube(); const tab = ordenar(l.tabela); const pos = tab.findIndex((x) => x.id === c.id) + 1;
  return `<div class="cab" style="background:linear-gradient(135deg,${c.cores[0]},${c.cores[0]} 55%,${c.cores[1]})"><div class="cabl">${escudoSvg(c, 44)}<div><b>${esc(c.nome)}</b><div class="sm">${J!.m.ano} · rodada ${Math.min(J!.est.rodada, Math.max(...l.cal.map((j) => j.rodada)))}/${Math.max(...l.cal.map((j) => j.rodada))} · ${pos}º lugar · caixa ${mi(c.caixa ?? 0)}</div></div></div></div>`;
}

function telaNovo(): string {
  const paises = [...BASE.paises].sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
  if (!BASE.paises.some((p) => p.id === sel0.pais)) sel0.pais = (paises.find((p) => p.id === 'BRA') ?? paises[0]!).id;
  const ligas = BASE.ligas.filter((l) => l.pais === sel0.pais).sort((a, b) => a.nivel - b.nivel);
  if (!ligas.some((l) => l.id === sel0.liga)) sel0.liga = ligas[0]!.id;
  const clubes = BASE.clubes.filter((c) => c.liga === sel0.liga).sort((a, b) => b.reputacao - a.reputacao);
  const op = (v: string, n: string, atual: string) => `<option value="${esc(v)}" ${v === atual ? 'selected' : ''}>${esc(n)}</option>`;
  const salvo = temSave;
  return `<h1>Novo jogo</h1><div class="card"><div class="mut sm">Seu nome</div><input id="nome" value="Henrique"><div class="mut sm">País</div><select id="pais" data-muda="pais">${paises.map((p) => op(p.id, p.nome, sel0.pais)).join('')}</select><div class="mut sm">Divisão</div><select id="liga" data-muda="liga">${ligas.map((l) => op(l.id, `${l.nome} (${l.clubes} clubes)`, sel0.liga)).join('')}</select><div class="mut sm">Clube</div><select id="clube">${clubes.map((c) => `<option value="${c.id}">${esc(c.nome)} (rep. ${c.reputacao})</option>`).join('')}</select><div class="mut sm">Situação financeira do seu clube</div><select id="sit"><option value="">Sorteada (como no mundo real)</option><option value="estavel">Estável</option><option value="critica">Em crise (desafio)</option><option value="excelente">Rico</option></select><button data-acao="comecar">Começar carreira</button></div>${salvo ? '<button class="sec" data-acao="continuar">Continuar jogo salvo</button>' : ''}<p class="mut sm">Base ${baseNome}: ${BASE.paises.length} países, ${BASE.ligas.length} divisões, ${BASE.clubes.length} clubes. Protótipo do motor novo.</p>`;
}

function telaHome(): string {
  const p = proximo(); const est = J!.est;
  let prox = '<div class="card">Sem jogo nesta rodada.</div>';
  if (p) { const adv = clube(p.casa === J!.clube ? p.fora : p.casa); prox = `<div class="card"><div class="mut sm">Próximo jogo · rodada ${p.rodada}</div><b>${p.casa === J!.clube ? 'Em casa' : 'Fora'} contra ${esc(adv.nome)}</b> <span class="tag">rep. ${adv.reputacao}</span></div>`; }
  const t = J!.tatica;
  const sel = (id: string, v: string | undefined, ops: [string, string][]) => `<select id="${id}">${ops.map(([k, n]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  const taticaHtml = `<h2>Tática</h2><div class="card"><div class="mut sm">Estilo</div>${sel('estilo', t.estilo, [['equilibrado', 'Equilibrado'], ['ataque_total', 'Ataque total'], ['contra_ataque', 'Contra-ataque'], ['bloco_baixo', 'Bloco baixo'], ['posse', 'Posse de bola'], ['jogo_vertical', 'Jogo vertical'], ['jogo_direto', 'Jogo direto'], ['pressao_alta', 'Pressão alta']])}<div class="mut sm">Marcação</div>${sel('marc', t.marcacao, [['leve', 'Leve (menos cartões)'], ['pesada', 'Pesada (mais bolas, mais cartões)'], ['muito_pesada', 'Muito pesada (no limite)']])}</div>`;
  const botoes = temporadaAcabou(est) ? `<button data-acao="fechar">Fechar temporada ${J!.m.ano}</button>` : `<button data-acao="vivo-inicio">Jogar ao vivo (rodada ${est.rodada + 1})</button><button class="sec" data-acao="rodada">Jogar rodada direto</button><button class="sec" data-acao="ate-fim">Simular até o fim da temporada</button>`;
  return `${cabecalho()}${J!.aviso ? `<div class="card">${J!.aviso}</div>` : ''}${prox}${botoes}${taticaHtml}`;
}

function telaJogo(): string {
  const r = J!.ultimo; if (!r) return '<div class="card">Nenhum jogo ainda.</div>';
  const casa = clube(r.jogo.casa), fora = clube(r.jogo.fora);
  const ev = r.resultado.eventos.filter((e) => ['gol', 'amarelo', 'vermelho', 'lesao', 'substituicao', 'intervalo', 'prorrogacao', 'penalti'].includes(e.tipo))
    .map((e) => `<div class="ev ${e.tipo === 'gol' ? 'gol' : e.tipo === 'vermelho' ? 'verm' : e.tipo === 'amarelo' ? 'amar' : ''}">${e.minuto}' ${esc(e.texto)}</div>`).join('');
  const s = r.resultado.estatisticas;
  const linha = (n: string, a: number, b: number) => `<div class="linha"><span>${a}</span><span class="mut">${n}</span><span>${b}</span></div>`;
  return `<h1>Resultado</h1><div class="card"><div class="mut sm" style="text-align:center">${esc(casa.nome)} x ${esc(fora.nome)}</div><div class="placar">${r.placar[0]} x ${r.placar[1]}</div>${linha('Posse %', s.posse[0], s.posse[1])}${linha('Chutes', s.chutes[0], s.chutes[1])}${linha('No alvo', s.noAlvo[0], s.noAlvo[1])}${linha('Faltas', s.faltas[0], s.faltas[1])}${linha('Amarelos', s.amarelos[0], s.amarelos[1])}</div><h2>Lances</h2><div class="card">${ev || '<span class="mut">Sem lances.</span>'}</div><button data-acao="home">Voltar</button>`;
}

function telaElenco(): string {
  const c = clube(J!.clube); const ano = J!.m.ano;
  const ordemPos = ['GK', 'CB', 'FB', 'DM', 'CM', 'AM', 'W', 'ST'];
  const js = c.elenco.map(jogador).sort((a, b) => ordemPos.indexOf(a.pos) - ordemPos.indexOf(b.pos) || notaGeral(b.pos, b.attrs) - notaGeral(a.pos, a.attrs));
  const l = js.map((j) => `<div class="linha"><span>${estrela(j.estrela)} ${esc(j.nome)} <span class="tag">${j.pos}</span><span class="tag">${ano - j.nasc}a</span></span><span><b>${Math.round(notaGeral(j.pos, j.attrs))}</b> <span class="mut sm">${Math.round(salarioDe(j, ano) * ESCALA).toLocaleString('pt-BR')} mil/mês · ${mi(valorDe(j, ano))}</span></span></div>${j.emprestimo ? '' : `<div class="acao"><button class="peq sec" data-acao="vender" data-id="${j.id}">Vender por ${mi(Math.round(valorDe(j, ano) * 0.9))}</button><button class="peq sec" data-acao="rescindir" data-id="${j.id}">Rescindir · custa ${mi(Math.round(salarioDe(j, ano) * 6))}</button></div>`}`).join('');
  return `${J!.aviso ? `<div class="card">${J!.aviso}</div>` : ''}${cabecalho()}<h2>Elenco (${js.length})</h2><div class="card">${l}</div>`;
}

function telaMercado(): string {
  const me = clube(J!.clube); const ano = J!.m.ano; const f = (J!.merc ??= { pos: 'ST', ordem: 'nota', pais: '' });
  const dono = new Map<string, string>(); for (const c of J!.m.base.clubes) for (const id of c.elenco) dono.set(id, c.id);
  let lista = J!.m.base.jogadores.filter((j) => dono.has(j.id) && dono.get(j.id) !== me.id && !j.emprestimo && (!f.pos || j.pos === f.pos) && (!f.pais || clube(dono.get(j.id)!).pais === f.pais));
  const nt = (j: (typeof lista)[number]) => notaGeral(j.pos, j.attrs);
  lista = lista.sort((a, b) => (f.ordem === 'jovem' ? (b.potencial - a.potencial) : f.ordem === 'barato' ? (nt(b) / (valorDe(b, ano) + 1)) - (nt(a) / (valorDe(a, ano) + 1)) : nt(b) - nt(a))).slice(0, 25);
  const op = (v: string, n: string, a: string) => `<option value="${v}" ${v === a ? 'selected' : ''}>${n}</option>`;
  const paises = [...J!.m.base.paises].sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
  const filtros = `<div class="card"><div class="mut sm">Posição</div><select data-merc="pos">${['', 'GK', 'CB', 'FB', 'DM', 'CM', 'AM', 'W', 'ST'].map((p) => op(p, p || 'Todas', f.pos)).join('')}</select><div class="mut sm">País do clube</div><select data-merc="pais">${op('', 'Todos', f.pais)}${paises.map((p) => op(p.id, p.nome, f.pais)).join('')}</select><div class="mut sm">Ordenar por</div><select data-merc="ordem">${op('nota', 'Melhor nota', f.ordem)}${op('jovem', 'Maior potencial', f.ordem)}${op('barato', 'Custo-benefício', f.ordem)}</select></div>`;
  const linhas = lista.map((j) => { const cl = clube(dono.get(j.id)!); const v = valorDe(j, ano); return `<div class="card"><div class="linha"><span>${estrela(j.estrela)} ${esc(j.nome)} <span class="tag">${j.pos}</span><span class="tag">${ano - j.nasc}a</span></span><b>${Math.round(nt(j))}</b></div><div class="mut sm">${esc(cl.nome)} · pot. ${j.potencial} · valor ${mi(v)}</div><button class="peq" data-acao="comprar" data-id="${j.id}">Comprar ~${mi(Math.round(v * 1.15))}</button><button class="peq sec" data-acao="emprestar" data-id="${j.id}">Emprestar ${mi(Math.round(v * 0.12))}</button></div>`; }).join('');
  return `${cabecalho()}${J!.aviso ? `<div class="card">${J!.aviso}</div>` : ''}<h2>Mercado</h2>${filtros}${linhas || '<div class="card mut">Ninguém encontrado.</div>'}`;
}

function telaTabela(): string {
  const l = ligaDoClube(); const tab = ordenar(l.tabela);
  const linhas = tab.map((x, i) => `<tr class="${x.id === J!.clube ? 'eu' : ''}"><td>${i + 1}</td><td><span class="tn">${escudoSvg(clube(x.id), 20)}${esc(x.nome)}</span></td><td>${x.j}</td><td>${x.gp - x.gc}</td><td><b>${x.pts}</b></td></tr>`).join('');
  return `${cabecalho()}<h2>Classificação</h2><div class="card"><table><tr><th>#</th><th>Clube</th><th>J</th><th>SG</th><th>Pts</th></tr>${linhas}</table></div>`;
}

function telaClube(): string {
  const c = clube(J!.clube); const l = ligaDoClube(); const tab = ordenar(l.tabela); const pos = Math.max(0, tab.findIndex((x) => x.id === c.id));
  const b = balanco({ clube: c, elenco: c.elenco.map(jogador), ano: J!.m.ano, posicao: pos, nClubes: tab.length, jogosCasa: tab.length - 1 });
  const inv = INVESTIMENTOS.map((i) => { const n = nivelDe(c, i.id); const obra = c.obras?.find((o) => o.id === i.id);
    return `<div class="card"><b>${i.nome}</b> <span class="tag">nível ${n}/${i.maxNivel}</span>${obra ? '<span class="tag">em obra</span>' : ''}<div class="mut sm">${i.efeito}</div>${n < i.maxNivel && !obra ? `<button class="peq sec" data-acao="obra" data-id="${i.id}">Construir nível ${n + 1} · ${mi(i.custo(n + 1))}</button>` : ''}</div>`; }).join('');
  const sd = saudeFinanceira(c.caixa ?? 0, b); const COR: Record<NivelSaude, string> = { excelente: 'var(--verde)', boa: 'var(--verde)', estavel: 'var(--amar)', ruim: '#f08a24', critica: 'var(--verm)' };
  const fe = c.fecho ? `<div class="mut sm">Último fechamento (${c.fecho.ano}): juros pagos ${mi(c.fecho.juros)}${c.fecho.distribuicao ? ` · distribuído aos sócios ${mi(c.fecho.distribuicao)}` : ''}${c.fecho.contencao ? ' · vendeu jogador para conter gastos' : ''}${c.fecho.evento ? `<br>${esc(c.fecho.evento)}` : ''}</div>` : '';
  const saudeHtml = `<h2>Saúde financeira</h2><div class="card"><div class="linha"><span><b style="color:${COR[sd.nivel]}">${sd.rotulo}</b> <span class="tag">${sd.pontos}/100</span></span><span>Caixa <b style="color:${(c.caixa ?? 0) < 0 ? 'var(--verm)' : 'inherit'}">${mi(c.caixa ?? 0)}</b></span></div>${sd.motivos.map((x) => `<div class="mut sm">${x}</div>`).join('')}<div class="sm" style="margin-top:6px">${REGRAS_SAUDE[sd.nivel].efeito}</div>${fe}</div>`;
  const pr = c.preco ?? 1; const pbt = (v: number, n: string) => `<button class="peq ${pr === v ? '' : 'sec'}" data-acao="preco" data-v="${v}">${n}</button>`;
  const precoHtml = `<h2>Preço do ingresso</h2><div class="card"><div class="mut sm">Barato enche mais o estádio; caro rende mais por torcedor, mas afasta público. Efeito já aparece na projeção abaixo.</div>${pbt(0.8, 'Barato')}${pbt(1, 'Normal')}${pbt(1.25, 'Caro')}</div>`;
  return `${cabecalho()}${J!.aviso ? `<div class="card">${J!.aviso}</div>` : ''}${saudeHtml}${precoHtml}<h2>Finanças (projeção do ano)</h2><div class="card"><div class="linha"><span>Receita</span><b>${mi(b.receitas.total)}</b></div><div class="linha"><span class="mut">Bilhetes / TV / Patrocínio</span><span class="mut">${mi(b.receitas.bilhetes)} / ${mi(b.receitas.tv)} / ${mi(b.receitas.patrocinio)}</span></div><div class="linha"><span>Despesa</span><b>${mi(b.despesas.total)}</b></div><div class="linha"><span class="mut">Salários</span><span class="mut">${mi(b.despesas.salarios)}</span></div><div class="linha"><span>Resultado</span><b style="color:${b.resultado >= 0 ? 'var(--verde)' : 'var(--verm)'}">${mi(b.resultado)}</b></div><div class="linha"><span>Estádio</span><span>${c.capacidade.toLocaleString('pt-BR')} lugares</span></div></div><h2>Investimentos</h2>${inv}<h2>Carreira</h2>${J!.confirmaDem ? '<div class="card">Pedir demissão do ' + esc(c.nome) + '? Você fica sem clube e passa a receber convites de outros times.<button class="peq" data-acao="confirmar-dem">Confirmar demissão</button><button class="peq sec" data-acao="cancelar-dem">Cancelar</button></div>' : '<button class="sec" data-acao="pedir-dem">Pedir demissão</button>'}`;
}

function telaMundo(): string {
  const h = J!.m.historico; const ligaId = clube(J!.clube).liga;
  const camp = h.filter((r) => r.tabela.some((l) => clube(l.id).liga === ligaId || true)).slice(-8).reverse().map((r) => `<div class="linha"><span>${r.ano}</span><span>${esc(clube(r.campeao).nome)}</span></div>`).join('');
  const tec = J!.m.treinadores.filter((t) => t.clube).sort((a, b) => b.pontos - a.pontos).slice(0, 10).map((t) => `<div class="linha"><span>${esc(t.nome)} <span class="tag">${classeDeReputacao(t.reputacao)}</span></span><span class="mut">${t.clube ? esc(clube(t.clube).nome) : ''} · ${t.titulos} tít.</span></div>`).join('');
  const crise = J!.m.base.clubes.filter((c) => c.saude === 'critica').sort((a, b) => (a.caixa ?? 0) - (b.caixa ?? 0)).slice(0, 8).map((c) => `<div class="linha"><span>${esc(c.nome)}</span><span class="mut">dívida ${mi(-(c.caixa ?? 0))}</span></div>`).join('');
  const ev = J!.m.eventosTreinadores.slice(-6).reverse().map((e) => `<div class="ev">${e.ano}: ${esc(e.texto)}</div>`).join('');
  return `${cabecalho()}<h2>Campeões</h2><div class="card">${camp || '<span class="mut">A temporada ainda não acabou.</span>'}</div><h2>Clubes em crise financeira</h2><div class="card">${crise || '<span class="mut">Nenhum clube em situação crítica.</span>'}</div><h2>Ranking de técnicos</h2><div class="card">${tec}</div><h2>Notícias dos técnicos</h2><div class="card">${ev || '<span class="mut">Nada ainda.</span>'}</div>`;
}

function nav(): string {
  const it: [Tela, string][] = J!.semClube ? [['convites', 'Convites'], ['mundo', 'Mundo']] : [['home', 'Jogar'], ['elenco', 'Elenco'], ['mercado', 'Mercado'], ['tabela', 'Tabela'], ['clube', 'Clube'], ['mundo', 'Mundo']];
  return `<div class="nav"><div>${it.map(([t, n]) => `<a href="#" data-tela="${t}" class="${tela === t ? 'on' : ''}">${n}</a>`).join('')}</div></div>`;
}

function desenhar(): void {
  const corpo = tela === 'novo' || !J ? telaNovo() : J.sim ? telaSim() : tela === 'vivo' && J.vivo ? telaVivo() : J.semClube && tela !== 'mundo' ? telaConvites() : tela === 'home' ? telaHome() : tela === 'jogo' ? telaJogo() : tela === 'elenco' ? telaElenco() : tela === 'mercado' ? telaMercado() : tela === 'tabela' ? telaTabela() : tela === 'clube' ? telaClube() : telaMundo();
  app.innerHTML = corpo + (J && tela !== 'novo' ? nav() : '');
}

function pegarTatica(): void {
  const e = (document.getElementById('estilo') as HTMLSelectElement | null)?.value, m = (document.getElementById('marc') as HTMLSelectElement | null)?.value;
  if (J && e && m) J.tatica = { estilo: e as Estilo, marcacao: m as Marcacao };
}

app.addEventListener('change', (ev) => {
  const el = ev.target as HTMLElement;
  if (el.dataset['merc'] && J) { (J.merc ??= { pos: 'ST', ordem: 'nota', pais: '' })[el.dataset['merc'] as 'pos' | 'ordem' | 'pais'] = (el as HTMLSelectElement).value; desenhar(); return; }
  const k = el.dataset['muda'];
  if (!k) return;
  const v = (el as HTMLSelectElement).value;
  if (k === 'pais') { sel0.pais = v; sel0.liga = ''; } else sel0.liga = v;
  desenhar();
});

app.addEventListener('click', (ev) => {
  const el = (ev.target as HTMLElement).closest('[data-acao],[data-tela]') as HTMLElement | null; if (!el) return;
  ev.preventDefault();
  if (el.dataset['tela']) { pegarTatica(); tela = el.dataset['tela'] as Tela; desenhar(); return; }
  const a = el.dataset['acao'];
  if (a === 'comecar') { novoJogo(1, (document.getElementById('clube') as HTMLSelectElement).value, (document.getElementById('nome') as HTMLInputElement).value, ((document.getElementById('sit') as HTMLSelectElement).value || undefined) as NivelSaude | undefined); return; }
  if (a === 'continuar') {
    void ler(CHAVE).then((txt) => {
      const r = carregar(txt ?? '');
      if (r.ok) { const c = r.mundo.treinadores.find((t) => t.humano)?.clube ?? r.mundo.base.clubes[0]!.id; J = { m: r.mundo, est: iniciarTemporada(r.mundo), clube: c, nome: r.nome, tatica: {} }; tela = 'home'; desenhar(); }
    });
    return;
  }
  if (!J) return;
  pegarTatica();
  if (a === 'rodada') { const r = jogarRodada(J.m, J.est, { [J.clube]: J.tatica }); J.ultimo = r.find((x) => x.jogo.casa === J!.clube || x.jogo.fora === J!.clube); J.aviso = ''; tela = J.ultimo ? 'jogo' : 'home'; salvar(); }
  else if (a === 'ate-fim') { simular(false); return; }
  else if (a === 'parar-sim') { if (J.sim) J.sim.parar = true; return; }
  else if (a === 'fechar') {
    const reg = encerrarTemporada(J.m, J.est);
    const meu = reg.find((r) => r.tabela.some((l) => l.id === J!.clube))!; const pos = meu.tabela.findIndex((l) => l.id === J!.clube) + 1;
    J.est = iniciarTemporada(J.m);
    const t = J.m.treinadores.find((x) => x.humano);
    const demitido = t && !t.clube;
    J.aviso = `Temporada ${J.m.ano - 1} encerrada: ${pos}º lugar. Campeão: ${clube(meu.campeao).nome}.${demitido ? ' <b>Você foi demitido.</b>' : ''}`;
    if (demitido) { J.semClube = true; tela = 'convites'; }
    salvar();
  }
  else if (a === 'vivo-inicio') { J.vivo = { pausa: 0, iv: [], estilo: J.tatica.estilo ?? 'equilibrado', marc: J.tatica.marcacao ?? 'leve', fora: [] }; tela = 'vivo'; }
  else if (a === 'vivo-segue' && J.vivo) {
    const v = J.vivo; const val = (id: string) => (document.getElementById(id) as HTMLSelectElement | null)?.value ?? '';
    if (v.pausa === 0) { J.tatica = { estilo: val('v-estilo') as Estilo, marcacao: val('v-marc') as Marcacao }; v.estilo = val('v-estilo'); v.marc = val('v-marc'); }
    else {
      const acoes: Acao[] = [];
      if (val('v-estilo') !== v.estilo) { acoes.push({ tipo: 'estilo', valor: val('v-estilo') as Estilo }); v.estilo = val('v-estilo'); }
      if (val('v-marc') !== v.marc) { acoes.push({ tipo: 'marcacao', valor: val('v-marc') as Marcacao }); v.marc = val('v-marc'); }
      if (val('v-sai') && val('v-entra')) { acoes.push({ tipo: 'substituicao', sai: val('v-sai'), entra: val('v-entra') }); v.fora.push(val('v-sai')); }
      if (acoes.length) v.iv.push({ minuto: v.pausa + 1, acoes });
    }
    v.pausa = PAUSAS.find((p) => p > v.pausa) ?? 120;
    const jg = jogoDoClube(J.m, J.est, J.clube, { [J.clube]: J.tatica }, v.iv);
    if (jg && !jg.resultado.prorrogacao && v.pausa > 90) v.pausa = 120;
    if (v.pausa >= 120) v.pausa = 120;
  }
  else if (a === 'vivo-fim' && J.vivo) {
    const iv = J.vivo.iv; J.vivo = undefined;
    const r = jogarRodada(J.m, J.est, { [J.clube]: J.tatica }, { [J.clube]: iv });
    J.ultimo = r.find((x) => x.jogo.casa === J!.clube || x.jogo.fora === J!.clube); J.aviso = ''; tela = J.ultimo ? 'jogo' : 'home'; salvar();
  }
  else if (a === 'home') tela = 'home';
  else if (a === 'vender' || a === 'comprar' || a === 'emprestar') {
    const id = el.dataset['id']!; const nome = jogador(id)?.nome ?? '';
    const r = a === 'vender' ? venderJogador(J.m, J.clube, id) : a === 'comprar' ? comprarJogador(J.m, J.clube, id) : pegarEmprestado(J.m, J.clube, id);
    J.aviso = r.ok ? `${a === 'vender' ? 'Vendido' : a === 'comprar' ? 'Comprado' : 'Emprestado'}: ${esc(nome)} por ${mi(r.valor)}.` : esc(r.motivo);
    salvar();
  }
  else if (a === 'preco') { clube(J.clube).preco = Number(el.dataset['v']); J.aviso = ''; salvar(); }
  else if (a === 'rescindir') {
    const id = el.dataset['id']!; const nome = jogador(id)?.nome ?? ''; const r = dispensarJogador(J.m, J.clube, id);
    J.aviso = r.ok ? `Contrato rescindido: ${esc(nome)}. Custo ${mi(r.valor)}.` : esc(r.motivo); salvar();
  }
  else if (a === 'pedir-dem') J.confirmaDem = true;
  else if (a === 'cancelar-dem') J.confirmaDem = false;
  else if (a === 'confirmar-dem') {
    const ev = pedirDemissao(J.m.treinadores, humano().id, J.m.base.clubes, J.m.ano);
    if (ev) J.m.eventosTreinadores.push(ev);
    J.confirmaDem = false; J.semClube = true; J.aviso = 'Você pediu demissão. Escolha um convite ou espere a próxima temporada.'; tela = 'convites'; salvar();
  }
  else if (a === 'aceitar') {
    if (aceitarConvite(J.m.treinadores, humano().id, el.dataset['id']!, J.m.base.clubes, posicoesUltimas())) { J.clube = el.dataset['id']!; J.semClube = false; J.tatica = {}; J.aviso = `Você assumiu o ${clube(J.clube).nome}.`; tela = 'home'; salvar(); }
  }
  else if (a === 'esperar') { simular(true); return; }
  else if (a === 'obra') { const r = iniciarObra(clube(J.clube), el.dataset['id']!, J.m.ano); J.aviso = r.ok ? 'Obra iniciada.' : r.motivo; }
  desenhar();
});

/* expõe para testes de tela */
(window as unknown as Record<string, unknown>)['__jogo'] = { avancarTemporada };
desenhar();
void ler(CHAVE).then((t) => { if (t) { temSave = true; if (tela === 'novo') desenhar(); } });
fetch(`${import.meta.env.BASE_URL}base_dev.json`).then((r) => (r.ok ? r.json() : null)).then((b: BaseDados | null) => {
  if (b && b.versao === 1 && b.clubes?.length) { BASE = b; baseNome = 'de desenvolvimento (só teste)'; if (tela === 'novo') desenhar(); }
}).catch(() => { /* sem base de dev: fica a fictícia */ });
