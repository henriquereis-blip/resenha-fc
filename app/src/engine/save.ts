import type { Mundo } from './carreira';
import { validarBase, VERSAO_BASE } from '../dados/formato';

/** Save do jogo: JSON versionado. `versaoSave` sobe quando a estrutura muda e `migrar` converte saves antigos. */
export const VERSAO_SAVE = 1;
export interface Save { versaoSave: number; versaoBase: number; criadoEm: string; nome: string; mundo: Mundo; }

export function serializar(m: Mundo, nome: string, agora = new Date()): string {
  const s: Save = { versaoSave: VERSAO_SAVE, versaoBase: VERSAO_BASE, criadoEm: agora.toISOString(), nome, mundo: m };
  return JSON.stringify(s);
}

export type ResultadoCarga = { ok: true; mundo: Mundo; nome: string } | { ok: false; erro: string };

/** Converte saves antigos para a versão atual (encadeia migrações). */
export function migrar(s: Record<string, unknown>): Record<string, unknown> {
  let v = Number(s['versaoSave'] ?? 0);
  const mundo = (s['mundo'] ?? {}) as Record<string, unknown>;
  if (v < 1) { mundo['treinadores'] ??= []; mundo['eventosTreinadores'] ??= []; v = 1; }
  s['versaoSave'] = v; s['mundo'] = mundo;
  return s;
}

export function carregar(texto: string): ResultadoCarga {
  let s: Record<string, unknown>;
  try { s = JSON.parse(texto) as Record<string, unknown>; } catch { return { ok: false, erro: 'Arquivo de save corrompido.' }; }
  if (typeof s !== 'object' || s === null || typeof s['mundo'] !== 'object') return { ok: false, erro: 'Arquivo não é um save do jogo.' };
  if (Number(s['versaoSave'] ?? 0) > VERSAO_SAVE) return { ok: false, erro: 'Save de uma versão mais nova do jogo. Atualize o app.' };
  const m = migrar(s)['mundo'] as Mundo;
  const erros = validarBase(m.base);
  if (erros.length) return { ok: false, erro: `Base do save inválida: ${erros[0]!.caminho} ${erros[0]!.msg}` };
  return { ok: true, mundo: m, nome: String(s['nome'] ?? 'Jogo') };
}
