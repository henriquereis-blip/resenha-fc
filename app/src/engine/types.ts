/** Posições do jogo (8 funções; a posição fina vem do conjunto de atributos). */
export type Pos = 'GK' | 'CB' | 'FB' | 'DM' | 'CM' | 'AM' | 'W' | 'ST';

/** Atributos de 1 a 99. O que faz um jogador ser bom precisa ser visível para o jogador humano. */
export interface Attrs {
  finalizacao: number; passe: number; drible: number; cabeceio: number;
  marcacao: number; desarme: number; posicionamento: number;
  velocidade: number; forca: number; resistencia: number;
  reflexos: number; jogoAereo: number;  // goleiro
  frieza: number;                       // decisão sob pressão (pênaltis, final)
}

export interface Player {
  id: string;
  nome: string;
  idade: number;
  pos: Pos;
  attrs: Attrs;
  condicao: number;   // 0-100, cai no jogo
  moral: number;      // 0-100
}

export type Estilo = 'equilibrado' | 'ataque_total' | 'contra_ataque' | 'bloco_baixo' | 'posse' | 'jogo_vertical' | 'jogo_direto' | 'pressao_alta';
export type Marcacao = 'leve' | 'pesada' | 'muito_pesada';
export type Foco = 'meio' | 'alas';
export type Linha = 'baixa' | 'normal' | 'alta';
export type Formacao = '4-4-2' | '4-3-3' | '3-5-2' | '4-2-3-1';

export interface Tatica {
  formacao: Formacao;
  estilo: Estilo;
  marcacao: Marcacao;
  foco: Foco;
  linha: Linha;
}

export interface Time {
  id: string;
  reputacao?: number;                                       // 1-100, usada por efeitos de preparação
  efeitos?: { lesao?: number; analise?: number; recuperacao?: number };   // vindos dos investimentos do clube
  nome: string;
  titulares: Player[];   // 11, na ordem dos slots da formação
  banco: Player[];
  tatica: Tatica;
  ordens: Ordem[];
}

/** Ordem condicional: "a partir do minuto X, se (condição), então (ações), senão (ações)". Dispara uma vez. */
export interface Condicao {
  aPartirDe: number;
  resultado?: 'ganhando' | 'empatando' | 'perdendo' | 'qualquer';
  difMinima?: number;           // diferença mínima de gols (em módulo)
  local?: 'casa' | 'fora' | 'qualquer';
  expulsoProprio?: boolean;
  expulsoAdversario?: boolean;
}
export type Acao =
  | { tipo: 'marcacao'; valor: Marcacao }
  | { tipo: 'estilo'; valor: Estilo }
  | { tipo: 'foco'; valor: Foco }
  | { tipo: 'linha'; valor: Linha }
  | { tipo: 'formacao'; valor: Formacao }
  | { tipo: 'substituicao'; sai: string; entra: string };
export interface Ordem { se: Condicao; entao: Acao[]; senao?: Acao[]; }

export type EventoTipo = 'gol' | 'chute' | 'defesa' | 'falta' | 'amarelo' | 'vermelho' | 'substituicao' | 'ordem' | 'intervalo' | 'fim' | 'lesao' | 'prorrogacao' | 'penalti';
export interface Evento { minuto: number; tipo: EventoTipo; time?: 'casa' | 'fora'; jogador?: string; assistencia?: string; texto: string; }

export interface Estatisticas {
  posse: [number, number];        // % casa, fora
  chutes: [number, number];
  noAlvo: [number, number];
  faltas: [number, number];
  amarelos: [number, number];
  vermelhos: [number, number];
}

export interface ResultadoPartida {
  placar: [number, number];
  eventos: Evento[];
  estatisticas: Estatisticas;
  notas: Record<string, number>;      // nota 0-10 por jogador
  golsPorJogador: Record<string, number>;
  prorrogacao?: boolean;              // houve prorrogação (só mata-mata)
  penaltis?: [number, number];        // disputa de pênaltis (só se empatou após a prorrogação)
  lesionados: string[];               // ids de quem se machucou na partida
}
