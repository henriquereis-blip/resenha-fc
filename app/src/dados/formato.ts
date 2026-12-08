import type { Attrs, Pos } from '../engine/types';

/** Formato do arquivo de base de dados (versionado). É o que o editor exporta e o importador lê. */
export const VERSAO_BASE = 1;
export const POSICOES: Pos[] = ['GK', 'CB', 'FB', 'DM', 'CM', 'AM', 'W', 'ST'];
export const ATRIBUTOS: (keyof Attrs)[] = ['finalizacao', 'passe', 'drible', 'cabeceio', 'marcacao', 'desarme', 'posicionamento', 'velocidade', 'forca', 'resistencia', 'reflexos', 'jogoAereo', 'frieza'];

export interface JogadorBase { id: string; nome: string; nasc: number; pos: Pos; nacao: string; attrs: Attrs; potencial: number; estrela?: 0 | 1 | 2; destaque?: number[]; anosAmarela?: number; titulosMelhor?: number[]; emprestimo?: { de: string; ate: number }; valores?: [number, number][]; foto?: string; }
export interface ClubeBase { id: string; nome: string; sigla: string; pais: string; liga: string; cores: [string, string]; estadio: string; capacidade: number; reputacao: number; /** multiplicador de TV e patrocínio (tamanho da marca); calibrado na criação do mundo */ marca?: number; /** pressão salarial: multiplicador da folha que sobe com lucro e cai com prejuízo (1 = tabela) */ fatorSalarial?: number; /** preço do ingresso (0.8 barato, 1 normal, 1.25 caro) */ preco?: number; /** saúde financeira do último fechamento */ saude?: string; /** último fechamento: juros pagos e distribuição aos sócios */ fecho?: { ano: number; juros: number; distribuicao: number; contencao: number; evento?: string }; escudo?: string; elenco: string[]; caixa?: number; investimentos?: Record<string, number>; obras?: { id: string; nivel: number; fim: number }[]; saf?: { desde: number; meta: number; ate: number }; }
export interface LigaBase { id: string; nome: string; pais: string; nivel: number; clubes: number; rebaixados: number; promovidos: number; }
export interface PaisBase { id: string; nome: string; }
export interface BaseDados { versao: number; nome: string; autor?: string; paises: PaisBase[]; ligas: LigaBase[]; clubes: ClubeBase[]; jogadores: JogadorBase[]; }

export interface ErroBase { caminho: string; msg: string; }

const ehNum = (x: unknown, min: number, max: number): boolean => typeof x === 'number' && Number.isFinite(x) && x >= min && x <= max;
const ehTxt = (x: unknown): boolean => typeof x === 'string' && x.trim().length > 0;

/** Valida um objeto qualquer (arquivo importado) e devolve a lista de problemas. Lista vazia = base válida. */
export function validarBase(raw: unknown): ErroBase[] {
  const e: ErroBase[] = [];
  const add = (caminho: string, msg: string) => { if (e.length < 200) e.push({ caminho, msg }); };
  if (typeof raw !== 'object' || raw === null) return [{ caminho: '', msg: 'Arquivo não é um objeto.' }];
  const b = raw as Record<string, unknown>;
  if (b['versao'] !== VERSAO_BASE) add('versao', `Versão ${String(b['versao'])} não suportada (esperado ${VERSAO_BASE}).`);
  for (const k of ['paises', 'ligas', 'clubes', 'jogadores']) if (!Array.isArray(b[k])) add(k, 'Deve ser uma lista.');
  if (e.length) return e;
  const ids = (nome: string, lista: unknown[]): Set<string> => {
    const s = new Set<string>();
    lista.forEach((x, i) => {
      const id = (x as { id?: unknown })?.id;
      if (!ehTxt(id)) add(`${nome}[${i}].id`, 'Id vazio.');
      else if (s.has(id as string)) add(`${nome}[${i}].id`, `Id repetido: ${id as string}.`);
      else s.add(id as string);
    });
    return s;
  };
  const paises = ids('paises', b['paises'] as unknown[]), ligas = ids('ligas', b['ligas'] as unknown[]);
  const clubes = ids('clubes', b['clubes'] as unknown[]), jogs = ids('jogadores', b['jogadores'] as unknown[]);
  (b['ligas'] as LigaBase[]).forEach((l, i) => {
    if (!paises.has(l.pais)) add(`ligas[${i}].pais`, `País inexistente: ${l.pais}.`);
    if (!ehNum(l.clubes, 2, 40)) add(`ligas[${i}].clubes`, 'Número de clubes inválido (2 a 40).');
  });
  const emClube = new Map<string, string>();
  (b['clubes'] as ClubeBase[]).forEach((c, i) => {
    if (!ehTxt(c.nome)) add(`clubes[${i}].nome`, 'Nome vazio.');
    if (!ligas.has(c.liga)) add(`clubes[${i}].liga`, `Liga inexistente: ${c.liga}.`);
    if (!paises.has(c.pais)) add(`clubes[${i}].pais`, `País inexistente: ${c.pais}.`);
    if (!ehNum(c.reputacao, 1, 100)) add(`clubes[${i}].reputacao`, 'Reputação deve ficar entre 1 e 100.');
    if (!ehNum(c.capacidade, 500, 200000)) add(`clubes[${i}].capacidade`, 'Capacidade inválida.');
    if (!Array.isArray(c.elenco) || c.elenco.length < 16) add(`clubes[${i}].elenco`, 'Elenco com menos de 16 jogadores.');
    else for (const j of c.elenco) {
      if (!jogs.has(j)) add(`clubes[${i}].elenco`, `Jogador inexistente: ${j}.`);
      else if (emClube.has(j)) add(`clubes[${i}].elenco`, `Jogador ${j} já está em ${emClube.get(j)}.`);
      else emClube.set(j, c.id);
    }
  });
  (b['jogadores'] as JogadorBase[]).forEach((p, i) => {
    if (!ehTxt(p.nome)) add(`jogadores[${i}].nome`, 'Nome vazio.');
    if (!POSICOES.includes(p.pos)) add(`jogadores[${i}].pos`, `Posição inválida: ${String(p.pos)}.`);
    if (!ehNum(p.nasc, 1900, 2300)) add(`jogadores[${i}].nasc`, 'Ano de nascimento inválido.');
    if (!ehNum(p.potencial, 1, 99)) add(`jogadores[${i}].potencial`, 'Potencial deve ficar entre 1 e 99.');
    for (const k of ATRIBUTOS) if (!ehNum(p.attrs?.[k], 1, 99)) add(`jogadores[${i}].attrs.${k}`, 'Atributo deve ficar entre 1 e 99.');
  });
  return e;
}
