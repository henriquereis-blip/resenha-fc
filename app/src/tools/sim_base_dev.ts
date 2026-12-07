import { readFileSync } from 'node:fs';
import { novoMundo, iniciarTemporada, jogarRodada, temporadaAcabou } from '../engine/carreira';
const base = JSON.parse(readFileSync('public/base_dev.json', 'utf8'));
let t = Date.now();
const m = novoMundo(base, 2026, 1);
console.log('mundo criado', Date.now() - t, 'ms');
const est = iniciarTemporada(m);
console.log('iniciada', Date.now() - t, 'ms');
for (let r = 0; r < 3 && !temporadaAcabou(est); r++) { t = Date.now(); jogarRodada(m, est, {}); console.log('rodada', r + 1, Date.now() - t, 'ms'); }
import { encerrarTemporada } from '../engine/carreira';
t = Date.now(); let n = 0;
while (!temporadaAcabou(est)) { jogarRodada(m, est, {}); n++; }
console.log('rodadas restantes', n, Date.now() - t, 'ms');
t = Date.now(); encerrarTemporada(m, est, (p) => console.log("  fase", p.fase, Date.now() - t, "ms")); console.log("encerrar", Date.now() - t, "ms");
