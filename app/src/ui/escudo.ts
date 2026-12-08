import type { ClubeBase } from '../dados/formato';

/** Escudo PRÓPRIO gerado a partir do clube (cores, sigla e um padrão por hash). Não copia nenhum escudo real. */
const hash = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const claro = (hex: string): boolean => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150; };
const esc = (t: string): string => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export function escudoSvg(c: Pick<ClubeBase, 'id' | 'sigla' | 'cores'>, tam = 40): string {
  const h = hash(c.id), [a, b] = c.cores;
  const forma = h % 3, padrao = (h >> 3) % 5;
  const contorno = forma === 0 ? 'M6 4h28v18c0 9-8 13-14 16C14 35 6 31 6 22z' : forma === 1 ? 'M20 3a17 17 0 1 0 0 34 17 17 0 0 0 0-34z' : 'M5 5h30v22l-15 10L5 27z';
  const id = `e${h}`;
  const pad = padrao === 0 ? '' : padrao === 1 ? `<rect x="0" y="0" width="20" height="40" fill="${b}"/>` : padrao === 2 ? `<rect x="0" y="14" width="40" height="12" fill="${b}"/>` : padrao === 3 ? `<path d="M0 40L40 0v14L14 40z" fill="${b}"/>` : `<rect x="11" y="0" width="6" height="40" fill="${b}"/><rect x="23" y="0" width="6" height="40" fill="${b}"/>`;
  const txt = claro(padrao === 0 || padrao === 2 ? a : a) ? '#111' : '#fff';
  return `<svg class="escudo" width="${tam}" height="${tam}" viewBox="0 0 40 40" aria-hidden="true"><defs><clipPath id="${id}"><path d="${contorno}"/></clipPath></defs><g clip-path="url(#${id})"><rect width="40" height="40" fill="${a}"/>${pad}</g><path d="${contorno}" fill="none" stroke="#0008" stroke-width="1.5"/><text x="20" y="25" text-anchor="middle" font-size="11" font-weight="800" fill="${txt}" stroke="${txt === '#fff' ? '#0006' : '#fff6'}" stroke-width=".6" paint-order="stroke">${esc(c.sigla.slice(0, 3))}</text></svg>`;
}
