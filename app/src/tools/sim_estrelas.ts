import { avancarTemporada, novoMundo } from '../engine/carreira';
import { gerarBase } from '../dados/gerar_base';
const T = Number(process.argv[2] ?? 20);
const m = novoMundo(gerarBase(1, 20));
const linha: string[] = [];
for (let i = 0; i < T; i++) {
  avancarTemporada(m);
  const a = m.base.jogadores.filter((j) => j.estrela === 1).length, v = m.base.jogadores.filter((j) => j.estrela === 2).length;
  if (i % 4 === 3) linha.push(`ano ${i + 1}: ${a} amarelas, ${v} vermelhas (de ${m.base.jogadores.length})`);
}
console.log(linha.join(' | '));
