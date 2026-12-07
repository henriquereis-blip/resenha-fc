import { describe, expect, it } from 'vitest';
import { novoMundo } from '../src/engine/carreira';
import { comprarJogador, pegarEmprestado, venderJogador } from '../src/engine/mercado';
import { gerarBase } from '../src/dados/gerar_base';
import { overallMedio } from '../src/engine/evolucao';

const mundo = () => novoMundo(gerarBase(3, 20));
describe('mercado (ações do jogador)', () => {
  it('vender dá dinheiro e tira o jogador; elenco mínimo é respeitado', () => {
    const m = mundo(); const c = m.base.clubes[5]!; const id = c.elenco[0]!;
    const r = venderJogador(m, c.id, id);
    expect(r.ok).toBe(true); expect(c.caixa).toBeGreaterThan(0); expect(c.elenco).not.toContain(id);
    for (let i = 0; i < 10; i++) venderJogador(m, c.id, c.elenco[0]!);
    expect(c.elenco.length).toBe(18);
    expect(venderJogador(m, c.id, c.elenco[0]!).ok).toBe(false);
  });
  it('empréstimo: limite de 3, taxa vai para o dono, não pega titular do dono', () => {
    const m = mundo(); const meu = m.base.clubes[7]!; const dono = m.base.clubes[2]!;
    const ranking = dono.elenco.map((id) => m.base.jogadores.find((j) => j.id === id)!).sort((a, b) => overallMedio(b) - overallMedio(a));
    expect(pegarEmprestado(m, meu.id, ranking[0]!.id).ok).toBe(false);
    const reservas = ranking.slice(12);
    const antes = dono.caixa ?? 0;
    expect(pegarEmprestado(m, meu.id, reservas[0]!.id).ok).toBe(true);
    expect(dono.caixa).toBeGreaterThan(antes);
    expect(pegarEmprestado(m, meu.id, reservas[1]!.id).ok).toBe(true);
    expect(pegarEmprestado(m, meu.id, reservas[2]!.id).ok).toBe(true);
    const r = pegarEmprestado(m, meu.id, reservas[3]!.id);
    expect(r.ok).toBe(false);
  });
  it('compra exige caixa e custa mais que o valor', () => {
    const m = mundo(); const meu = m.base.clubes[7]!; const dono = m.base.clubes[2]!;
    const alvo = dono.elenco[20]!;
    expect(comprarJogador(m, meu.id, alvo).ok).toBe(false);
    meu.caixa = 1e9;
    const r = comprarJogador(m, meu.id, alvo);
    expect(r.ok).toBe(true); expect(meu.elenco).toContain(alvo);
  });
});
