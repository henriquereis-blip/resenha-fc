// Mede o motor: gols, finalizações, posse, cartões e vitórias entre times de níveis diferentes. Uso: npm run sim [N]
import { jogarPartida } from '../engine/match';
import { criarTime } from '../dados/gerador';

const N = Number(process.argv[2] ?? 600);
function rodada(nA: number, nB: number) {
  let va = 0, e = 0, vb = 0, g = 0, ch = 0, na = 0, pos = 0, fa = 0, am = 0, ve = 0, gz = 0;
  for (let i = 0; i < N; i++) {
    const r = jogarPartida(criarTime(i * 2 + 1, 'a', 'A', nA), criarTime(i * 2 + 2, 'b', 'B', nB), { seed: 7000 + i });
    if (r.placar[0] > r.placar[1]) va++; else if (r.placar[0] < r.placar[1]) vb++; else e++;
    g += r.placar[0] + r.placar[1]; ch += r.estatisticas.chutes[0] + r.estatisticas.chutes[1]; na += r.estatisticas.noAlvo[0] + r.estatisticas.noAlvo[1];
    pos += r.estatisticas.posse[0]; fa += r.estatisticas.faltas[0] + r.estatisticas.faltas[1]; am += r.estatisticas.amarelos[0] + r.estatisticas.amarelos[1];
    ve += r.estatisticas.vermelhos[0] + r.estatisticas.vermelhos[1]; if (r.placar[0] + r.placar[1] === 0) gz++;
  }
  return { nivel: `${nA} x ${nB}`, vitCasa: +(va / N * 100).toFixed(0), empate: +(e / N * 100).toFixed(0), vitFora: +(vb / N * 100).toFixed(0),
    gols: +(g / N).toFixed(2), chutes: +(ch / N).toFixed(1), noAlvo: +(na / N).toFixed(1), posseCasa: +(pos / N).toFixed(0), faltas: +(fa / N).toFixed(1),
    amarelos: +(am / N).toFixed(2), vermelhos: +(ve / N).toFixed(2), zeroAZero: +(gz / N * 100).toFixed(0) };
}
for (const [a, b] of [[70, 70], [75, 65], [80, 60], [60, 80]] as const) console.log(JSON.stringify(rodada(a, b)));
