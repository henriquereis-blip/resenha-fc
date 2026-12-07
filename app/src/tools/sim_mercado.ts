import { avancarTemporada, novoMundo } from '../engine/carreira';
import { gerarBase } from '../dados/gerar_base';
import { validarBase } from '../dados/formato';
const T = Number(process.argv[2] ?? 30), S = Number(process.argv[3] ?? 5);
let top = 0, dist = 0, comp = 0, emp = 0, verm = 0, cmax = 0, erros = 0, tam = 0;
for (let sd = 1; sd <= S; sd++) {
  const m = novoMundo(gerarBase(sd, 20)); if (process.env.SEM_INV) m.iaInveste = false;
  const tit = new Map<string, number>();
  for (let i = 0; i < T; i++) {
    const r = avancarTemporada(m)[0]!;
    tit.set(r.campeao, (tit.get(r.campeao) ?? 0) + 1);
    comp += r.negocios.filter((n) => n.tipo === 'compra').length; emp += r.negocios.filter((n) => n.tipo === 'emprestimo').length;
  }
  top += Math.max(...tit.values()) / T; dist += tit.size;
  const cx = m.base.clubes.map((c) => (c.caixa ?? 0) / 1000); verm += cx.filter((x) => x < 0).length; cmax += Math.max(...cx);
  erros += validarBase(m.base).length; tam += m.base.clubes.reduce((a, c) => a + c.elenco.length, 0) / 20;
}
console.log(`${S} mundos x ${T} temporadas (com mercado): maior campeão ${(top / S * 100).toFixed(0)}% | distintos ${(dist / S).toFixed(1)} | compras/ano ${(comp / S / T).toFixed(1)} | empréstimos/ano ${(emp / S / T).toFixed(1)} | no vermelho/mundo ${(verm / S).toFixed(1)} | maior caixa R$ ${(cmax / S).toFixed(0)} mi | erros de base ${erros} | elenco médio ${(tam / S).toFixed(1)}`);
