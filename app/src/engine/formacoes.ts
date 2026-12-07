import type { Formacao, Pos } from './types';

/** Slots de cada formação, na ordem dos titulares (o 1º é sempre o goleiro). */
export const SLOTS: Record<Formacao, Pos[]> = {
  '4-4-2':   ['GK', 'FB', 'CB', 'CB', 'FB', 'W', 'CM', 'CM', 'W', 'ST', 'ST'],
  '4-3-3':   ['GK', 'FB', 'CB', 'CB', 'FB', 'DM', 'CM', 'CM', 'W', 'ST', 'W'],
  '3-5-2':   ['GK', 'CB', 'CB', 'CB', 'FB', 'DM', 'CM', 'CM', 'FB', 'ST', 'ST'],
  '4-2-3-1': ['GK', 'FB', 'CB', 'CB', 'FB', 'DM', 'DM', 'W', 'AM', 'W', 'ST'],
};
