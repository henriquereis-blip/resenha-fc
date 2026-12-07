import { simularLiga } from '../engine/liga';
import { criarTime } from '../dados/gerador';

/** Liga de 20 times com força de 58 a 76 (passo 1). Mede título do mais forte, pontos e gols. */
const N = Number(process.argv[2] ?? 30);
let titMaisForte = 0, top4Forte = 0, pontosCampeao = 0, golsJogo = 0, ptsUltimo = 0, rebaix = 0;
for (let s = 0; s < N; s++) {
  const times = Array.from({ length: 20 }, (_, i) => criarTime(s * 100 + i, `t${i}`, `Time ${i}`, 58 + i));
  const r = simularLiga(times, s + 1);
  if (r.tabela[0]!.id === 't19') titMaisForte++;
  if (r.tabela.slice(0, 4).some((l) => l.id === 't19')) top4Forte++;
  pontosCampeao += r.tabela[0]!.pts; ptsUltimo += r.tabela[19]!.pts;
  golsJogo += r.jogos.reduce((a, j) => a + j.placar[0] + j.placar[1], 0) / r.jogos.length;
  if (r.tabela.slice(16).some((l) => Number(l.id.slice(1)) >= 14)) rebaix++;
}
console.log(`liga 20 times (força 58..77), ${N} temporadas: mais forte campeão ${(titMaisForte / N * 100).toFixed(0)}% | no top4 ${(top4Forte / N * 100).toFixed(0)}% | pts campeão ${(pontosCampeao / N).toFixed(1)} | pts lanterna ${(ptsUltimo / N).toFixed(1)} | gols/jogo ${(golsJogo / N).toFixed(2)} | caiu time forte(>=72) ${(rebaix / N * 100).toFixed(0)}%`);
