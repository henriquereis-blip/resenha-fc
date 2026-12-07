import { avancarTemporada, forcaClube, idadeMedia, novoMundo } from '../engine/carreira';
import { gerarBase } from '../dados/gerar_base';

const T = Number(process.argv[2] ?? 30);
const SEEDS = Number(process.argv[3] ?? 4);
let somaTop = 0, somaDist = 0, somaF0 = 0, somaF1 = 0;
for (let sd = 1; sd <= SEEDS; sd++) {
const m = novoMundo(gerarBase(sd, 20));
const f0 = m.base.clubes.map((c) => forcaClube(m, c.id));
const titulos = new Map<string, number>();
for (let i = 0; i < T; i++) { const r = avancarTemporada(m)[0]!; titulos.set(r.campeao, (titulos.get(r.campeao) ?? 0) + 1); }
const f1 = m.base.clubes.map((c) => forcaClube(m, c.id));
const med = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
const topo = [...titulos.entries()].sort((a, b) => b[1] - a[1]);
somaTop += topo[0]![1] / T; somaDist += titulos.size; somaF0 += med(f0); somaF1 += med(f1);
if (SEEDS === 1) console.log(`${T} temporadas: força média inicial ${med(f0).toFixed(1)} -> final ${med(f1).toFixed(1)} | idade média final ${med(m.base.clubes.map((c) => idadeMedia(m, c.id))).toFixed(1)} | campeões distintos ${titulos.size} | maior campeão ${topo[0]![0]} com ${topo[0]![1]} títulos (${(topo[0]![1] / T * 100).toFixed(0)}%)`);
if (SEEDS === 1) console.log('ranking inicial vs final (c1=mais forte):', m.base.clubes.slice(0, 5).map((c, i) => `${c.id}:${f0[i]!.toFixed(0)}->${f1[i]!.toFixed(0)}`).join(' '));
}
console.log(`${SEEDS} mundos x ${T} temporadas: maior campeão de cada mundo leva em média ${(somaTop / SEEDS * 100).toFixed(0)}% dos títulos | campeões distintos por mundo ${(somaDist / SEEDS).toFixed(1)} | força média ${(somaF0 / SEEDS).toFixed(1)} -> ${(somaF1 / SEEDS).toFixed(1)}`);
