import { describe, expect, it } from 'vitest';
import { validarBase } from '../src/dados/formato';
import { gerarBase } from '../src/dados/gerar_base';

describe('base de dados', () => {
  it('base gerada é válida e completa', () => {
    const b = gerarBase(1, 20);
    expect(validarBase(b)).toEqual([]);
    expect(b.clubes.length).toBe(20);
    expect(b.clubes.every((c) => c.elenco.length === 23)).toBe(true);
    expect(new Set(b.clubes.map((c) => c.nome)).size).toBeGreaterThan(10);
  });
  it('sobrevive a ida e volta em JSON', () => {
    const b = gerarBase(2, 16);
    expect(validarBase(JSON.parse(JSON.stringify(b)))).toEqual([]);
  });
  it('detecta erros típicos de arquivo importado', () => {
    const b = JSON.parse(JSON.stringify(gerarBase(3, 8)));
    b.clubes[0].elenco[0] = 'fantasma';
    b.clubes[1].liga = 'nada';
    b.jogadores[5].attrs.passe = 150;
    b.jogadores[6].pos = 'XX';
    b.jogadores[7].id = b.jogadores[8].id;
    const msgs = validarBase(b).map((x) => x.caminho + ' ' + x.msg).join('\n');
    expect(msgs).toContain('Jogador inexistente: fantasma');
    expect(msgs).toContain('Liga inexistente: nada');
    expect(msgs).toContain('attrs.passe');
    expect(msgs).toContain('Posição inválida');
    expect(msgs).toContain('Id repetido');
  });
  it('rejeita versão desconhecida e lixo', () => {
    expect(validarBase(null).length).toBe(1);
    expect(validarBase({ versao: 99, paises: [], ligas: [], clubes: [], jogadores: [] })[0]!.caminho).toBe('versao');
  });
  it('determinística pela semente', () => {
    expect(JSON.stringify(gerarBase(5, 10))).toBe(JSON.stringify(gerarBase(5, 10)));
  });
});

import { clubeParaTime } from '../src/dados/ponte';
import { simularLiga } from '../src/engine/liga';
describe('ponte base → motor', () => {
  it('monta times com 11 titulares e roda uma temporada com a base gerada; clube de maior reputação vai bem', () => {
    const b = gerarBase(9, 20);
    const times = b.clubes.map((c) => clubeParaTime(b, c.id));
    expect(times.every((t) => t.titulares.length === 11 && t.banco.length >= 7)).toBe(true);
    const s = simularLiga(times, 1);
    expect(s.jogos.length).toBe(380);
    const pos = s.tabela.findIndex((l) => l.id === 'c1');
    expect(pos).toBeLessThan(8);
    expect(s.tabela.findIndex((l) => l.id === 'c20')).toBeGreaterThan(10);
  });
  it('clube inexistente dá erro claro', () => {
    expect(() => clubeParaTime(gerarBase(1, 8), 'zzz')).toThrow('Clube inexistente');
  });
});
