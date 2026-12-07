import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRng } from '../engine/rng';
import { atributosPara } from '../dados/gerador';
import { notaGeral } from '../engine/overall';
import { validarBase } from '../dados/formato';

// Entrada: /tmp/base_dev_raw.json (de tools/importar_csv.py). Saída: app/public/base_dev.json (fora do git).
const raw = JSON.parse(readFileSync('/tmp/base_dev_raw.json', 'utf8'));
const rng = createRng(2026);
for (const j of raw.jogadores) {
  // a nota da planilha vira o nivel-alvo; ajusta uma vez para o overall calculado bater com ela
  let nivel = j.ovr * 1.0, attrs = atributosPara(rng, j.pos, nivel);
  for (let k = 0; k < 3; k++) { const o = notaGeral(j.pos, attrs); nivel += (j.ovr - o) * 0.9; attrs = atributosPara(rng, j.pos, nivel); }
  j.attrs = attrs; delete j.ovr;
}
for (const l of raw.ligas) delete l._nome_en;
const erros = validarBase(raw);
console.log('erros:', erros.length, erros.slice(0, 8));
mkdirSync('public', { recursive: true });
writeFileSync('public/base_dev.json', JSON.stringify(raw));
