import { avancarTemporada, novoMundo } from '../engine/carreira';
import { gerarBase } from '../dados/gerar_base';
const T = Number(process.argv[2] ?? 30), S = Number(process.argv[3] ?? 5);
let top = 0, dist = 0, vend = 0, verm = 0, cmax = 0;
for (let sd = 1; sd <= S; sd++) {
  const m = novoMundo(gerarBase(sd, 20));
  const tit = new Map<string, number>();
  for (let i = 0; i < T; i++) { const r = avancarTemporada(m)[0]!; vend += r.vendas; tit.set(r.campeao, (tit.get(r.campeao) ?? 0) + 1); }
  top += Math.max(...tit.values()) / T; dist += tit.size;
  const cx = m.base.clubes.map((c) => (c.caixa ?? 0) / 1000); verm += cx.filter((x) => x < 0).length; cmax += Math.max(...cx);
}
console.log(`${S} mundos x ${T} temporadas (com finanças): maior campeão ${(top / S * 100).toFixed(0)}% | campeões distintos ${(dist / S).toFixed(1)} | vendas forçadas/mundo ${(vend / S).toFixed(0)} | clubes no vermelho/mundo ${(verm / S).toFixed(1)} | maior caixa médio R$ ${(cmax / S).toFixed(0)} mi`);
