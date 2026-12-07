import { describe, expect, it } from 'vitest';
import { avancarTemporada, novoMundo } from '../src/engine/carreira';
import { aceitarConvite, classeDeReputacao, convites, pedirDemissao } from '../src/engine/treinadores';
import { gerarBase } from '../src/dados/gerar_base';

describe('treinadores', () => {
  it('todo clube tem técnico e ao longo de anos há demissões e contratações', () => {
    const m = novoMundo(gerarBase(5, 20));
    for (let i = 0; i < 15; i++) avancarTemporada(m);
    expect(m.treinadores.filter((t) => t.clube).length).toBe(20);
    expect(m.eventosTreinadores.filter((e) => e.tipo === 'demitido').length).toBeGreaterThan(8);
    expect(m.eventosTreinadores.filter((e) => e.tipo === 'contratado').length).toBeGreaterThan(8);
  });
  it('pedir demissão deixa o humano sem clube, com convites por reputação, e ele pode aceitar um', () => {
    const m = novoMundo(gerarBase(5, 20));
    const eu = m.treinadores[7]!; eu.humano = true; eu.reputacao = 60;
    const clubeAntigo = eu.clube!;
    expect(pedirDemissao(m.treinadores, eu.id, m.base.clubes, m.ano)).not.toBeNull();
    expect(eu.clube).toBeNull();
    for (let i = 0; i < 3; i++) avancarTemporada(m);
    expect(m.treinadores.find((t) => t.id === eu.id)!.clube).toBeNull();     // não é contratado sozinho
    const pos: Record<string, number> = {};
    const cs = convites(m.treinadores, m.base.clubes, eu, pos);
    expect(cs.length).toBeGreaterThan(0);
    expect(cs.every((c) => c.reputacao <= eu.reputacao + 12)).toBe(true);
    expect(aceitarConvite(m.treinadores, eu.id, cs[0]!.clube, m.base.clubes, pos)).toBe(true);
    expect(eu.clube).toBe(cs[0]!.clube);
    void clubeAntigo;
  });
  it('classes de reputação', () => {
    expect(classeDeReputacao(90)).toBe('Lendário'); expect(classeDeReputacao(72)).toBe('Consagrado'); expect(classeDeReputacao(10)).toBe('Desconhecido');
  });
});
