import { readFileSync } from 'node:fs';
import { novoMundo, avancarTemporada } from '../engine/carreira';
const base = JSON.parse(readFileSync('public/base_dev.json', 'utf8'));
const t0 = Date.now();
const m = novoMundo(base, 2026, 1);
console.log('mundo criado', Date.now() - t0, 'ms');
for (let i = 0; i < 2; i++) { const t = Date.now(); avancarTemporada(m); console.log('temporada', 2026 + i, (Date.now() - t) / 1000, 's'); }
