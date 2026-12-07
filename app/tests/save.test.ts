import { describe, expect, it } from 'vitest';
import { avancarTemporada, novoMundo } from '../src/engine/carreira';
import { carregar, serializar } from '../src/engine/save';
import { gerarBase } from '../src/dados/gerar_base';

describe('save/load', () => {
  it('ida e volta preserva o mundo e o jogo continua determinístico', () => {
    const a = novoMundo(gerarBase(2, 20)); avancarTemporada(a); avancarTemporada(a);
    const r = carregar(serializar(a, 'Jogo 1'));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.nome).toBe('Jogo 1');
    avancarTemporada(a); avancarTemporada(r.mundo);
    expect(r.mundo.historico.at(-1)!.campeao).toBe(a.historico.at(-1)!.campeao);
    expect(r.mundo.ano).toBe(a.ano);
  });
  it('rejeita arquivo corrompido, versão futura e base inválida', () => {
    expect(carregar('{{{').ok).toBe(false);
    expect(carregar('{"versaoSave":99,"mundo":{}}').ok).toBe(false);
    const m = novoMundo(gerarBase(2, 8)); m.base.clubes[0]!.liga = 'zzz';
    expect(carregar(serializar(m, 'x')).ok).toBe(false);
  });
  it('save sem campos novos (versão antiga) é migrado', () => {
    const s = JSON.parse(serializar(novoMundo(gerarBase(3, 8)), 'a'));
    s.versaoSave = 0; delete s.mundo.treinadores;
    const r = carregar(JSON.stringify(s));
    expect(r.ok && Array.isArray(r.mundo.treinadores)).toBe(true);
  });
});
