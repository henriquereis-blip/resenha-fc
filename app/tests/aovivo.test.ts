import { describe, expect, it } from 'vitest';
import { gerarBase } from '../src/dados/gerar_base';
import { iniciarTemporada, jogoDoClube, jogarRodada, novoMundo } from '../src/engine/carreira';

describe('jogo ao vivo (intervenções)', () => {
  const m = novoMundo(gerarBase(7, 12, 1), 2026, 7);
  const est = iniciarTemporada(m);
  const id = m.base.clubes[0]!.id;

  it('mudança no intervalo não altera o 1º tempo, só o que vem depois', () => {
    const sem = jogoDoClube(m, est, id, {}, [])!.resultado;
    const com = jogoDoClube(m, est, id, {}, [{ minuto: 46, acoes: [{ tipo: 'estilo', valor: 'ataque_total' }, { tipo: 'marcacao', valor: 'pesada' }] }])!.resultado;
    const antes = (r: typeof sem) => r.eventos.filter((e) => e.minuto <= 45 && e.tipo !== 'ordem').map((e) => e.texto);
    expect(antes(com)).toEqual(antes(sem));
    expect(JSON.stringify(com.eventos)).not.toEqual(JSON.stringify(sem.eventos));
  });

  it('a rodada jogada depois tem o mesmo resultado da prévia ao vivo', () => {
    const iv = [{ minuto: 46, acoes: [{ tipo: 'estilo' as const, valor: 'contra_ataque' as const }] }];
    const previa = jogoDoClube(m, est, id, {}, iv)!;
    const r = jogarRodada(m, est, {}, { [id]: iv }).find((x) => x.jogo.casa === id || x.jogo.fora === id)!;
    expect(r.placar).toEqual(previa.resultado.placar);
  });
});
