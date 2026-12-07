import { gerarBase } from '../dados/gerar_base';
import { balanco } from '../engine/financas';
import { simularLiga } from '../engine/liga';
import { clubeParaTime } from '../dados/ponte';

const b = gerarBase(1, 20);
const times = b.clubes.map((c) => clubeParaTime(b, c.id));
const s = simularLiga(times, 1);
console.log('clube  rep  cap    pos | receita  folha  folha%  resultado');
for (const c of b.clubes) {
  const pos = s.tabela.findIndex((l) => l.id === c.id);
  const elenco = c.elenco.map((id) => b.jogadores.find((j) => j.id === id)!);
  const x = balanco({ clube: c, elenco, ano: 2026, posicao: pos, nClubes: 20, jogosCasa: 19 });
  console.log(`${c.id.padEnd(5)} ${String(c.reputacao).padStart(3)} ${String(c.capacidade).padStart(6)} ${String(pos + 1).padStart(3)} | ${String(x.receitas.total).padStart(7)} ${String(x.despesas.salarios).padStart(6)} ${(x.despesas.salarios / x.receitas.total * 100).toFixed(0).padStart(5)}% ${String(x.resultado).padStart(9)}`);
}
