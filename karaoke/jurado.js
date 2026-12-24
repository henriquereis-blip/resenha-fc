// Jurado: mede a gravação e devolve cinco critérios e a nota de 0 a 100.
// Funciona no navegador (window.Jurado) e no Node (module.exports).
(function (root) {
  const clamp = (x, a = 0, b = 100) => Math.min(b, Math.max(a, x));
  const map = (x, lo, hi) => clamp((100 * (x - lo)) / (hi - lo));
  const pct = (arr, p) => {
    if (!arr.length) return 0;
    const s = Float64Array.from(arr).sort();
    return s[Math.min(s.length - 1, Math.max(0, Math.round(p * (s.length - 1))))];
  };
  const mean = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const h = len >> 1, step = n / len;
      for (let k = 0; k < h; k++) {
        const c = COS[k * step], s = SIN[k * step];
        for (let i = k; i < n; i += len) {
          const a = i + h, xr = re[a] * c - im[a] * s, xi = re[a] * s + im[a] * c;
          re[a] = re[i] - xr; im[a] = im[i] - xi; re[i] += xr; im[i] += xi;
        }
      }
    }
  }
  const N = 2048, COS = new Float64Array(N / 2), SIN = new Float64Array(N / 2);
  for (let i = 0; i < N / 2; i++) { COS[i] = Math.cos((2 * Math.PI * i) / N); SIN[i] = -Math.sin((2 * Math.PI * i) / N); }

  // Reduz para perto de 16 kHz por média de blocos.
  function reduce(x, sr) {
    const k = Math.max(1, Math.round(sr / 16000));
    if (k === 1) return [x, sr];
    const y = new Float32Array(Math.floor(x.length / k));
    for (let i = 0; i < y.length; i++) { let s = 0; for (let j = 0; j < k; j++) s += x[i * k + j]; y[i] = s / k; }
    return [y, sr / k];
  }
  function onePole(x, sr, fc, high) {
    const a = Math.exp((-2 * Math.PI * fc) / sr), y = new Float32Array(x.length);
    let l = 0;
    for (let i = 0; i < x.length; i++) { l = (1 - a) * x[i] + a * l; y[i] = high ? x[i] - l : l; }
    return y;
  }

  async function analisar(samples, rate, progresso = () => {}) {
    let [x, sr] = reduce(samples, rate);
    if (x.length > sr * 420) x = x.subarray(0, Math.floor(sr * 420));
    const dur = x.length / sr;
    if (dur < 8) return { erro: 'curta', dur };

    // Faixa da voz: tira grave do acompanhamento e chiado.
    let v = onePole(onePole(x, sr, 150, true), sr, 150, true);
    v = onePole(onePole(v, sr, 1300), sr, 1300);

    const hop = Math.round(sr * 0.02), W = 1024, minLag = Math.floor(sr / 900), maxLag = Math.ceil(sr / 85);
    const nF = Math.floor((x.length - W) / hop);
    const pitch = new Float32Array(nF), clar = new Float32Array(nF), db = new Float32Array(nF), flux = new Float32Array(nF);
    const re = new Float64Array(N), im = new Float64Array(N);
    const bands = [0, 200, 400, 800, 1600, 3200, 7000].map(f => Math.round((f * N) / sr));
    let prev = null, t0 = Date.now();

    for (let f = 0; f < nF; f++) {
      const o = f * hop;
      re.fill(0); im.fill(0);
      let e = 0;
      for (let i = 0; i < W; i++) { re[i] = v[o + i]; e += re[i] * re[i]; im[i] = x[o + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / W)); }
      db[f] = 10 * Math.log10(e / W + 1e-12);
      // Um FFT só: sinal da voz na parte real, som completo na imaginária.
      fft(re, im);
      const cur = new Float64Array(bands.length - 1), P = new Float64Array(N);
      for (let k = 0; k <= N / 2; k++) {
        const m = (N - k) % N;
        const ar = (re[k] + re[m]) / 2, ai = (im[k] - im[m]) / 2, br = (im[k] + im[m]) / 2, bi = (re[m] - re[k]) / 2;
        P[k] = P[m] = ar * ar + ai * ai;
        for (let b = 0; b < cur.length; b++) if (k >= bands[b] && k < bands[b + 1]) cur[b] += br * br + bi * bi;
      }
      for (let b = 0; b < cur.length; b++) { cur[b] = Math.log10(cur[b] + 1e-5); if (prev) flux[f] += Math.max(0, cur[b] - prev[b]); }
      prev = cur;
      re.set(P); im.fill(0); fft(re, im);
      // Autocorrelação normalizada (método de McLeod).
      let m = 2 * e, best = 0;
      const ns = new Float64Array(maxLag + 2);
      for (let l = 1; l <= maxLag + 1; l++) {
        m -= v[o + l - 1] ** 2 + v[o + W - l] ** 2;
        ns[l] = m > 1e-9 ? (2 * re[l]) / N / m : 0;
      }
      let l0 = 1; while (l0 < maxLag && ns[l0] > 0) l0++;
      for (let l = Math.max(l0, minLag); l <= maxLag; l++) if (ns[l] > best) best = ns[l];
      if (best > 0.3) for (let l = Math.max(l0, minLag); l <= maxLag; l++) {
        if (ns[l] >= 0.9 * best && ns[l] >= ns[l - 1] && ns[l] >= ns[l + 1]) {
          const d = ns[l - 1] - 2 * ns[l] + ns[l + 1], sh = d ? (0.5 * (ns[l - 1] - ns[l + 1])) / d : 0;
          pitch[f] = 69 + 12 * Math.log2(sr / (l + sh) / 440); clar[f] = Math.min(1, ns[l]); break;
        }
      }
      if (f % 100 === 0 && Date.now() - t0 > 40) { progresso(f / nF); await new Promise(r => setTimeout(r)); t0 = Date.now(); }
    }

    const top = pct(db, 0.95), piso = Math.max(top - 28, -62);
    let ativos = 0;
    const voz = new Uint8Array(nF);
    for (let f = 0; f < nF; f++) if (db[f] > piso) { ativos++; if (clar[f] > 0.62) voz[f] = 1; }

    // Junta quadros seguidos de altura parecida em notas.
    const notas = [];
    for (let f = 0; f < nF; ) {
      if (!voz[f]) { f++; continue; }
      const p = [pitch[f]]; let g = f + 1, c = pitch[f];
      while (g < nF && voz[g] && Math.abs(pitch[g] - c) < 0.8) { p.push(pitch[g]); c += (pitch[g] - c) * 0.25; g++; }
      if (p.length >= 5) notas.push({ ini: f, n: p.length, p, med: pct(p, 0.5) });
      f = g;
    }
    const tNotas = notas.reduce((s, n) => s + n.n, 0), tVoz = voz.reduce((s, a) => s + a, 0);
    if (top < -58 || tNotas * 0.02 < 3 || tNotas / nF < 0.03) return { erro: 'semvoz', dur };

    // Afinação: distância da nota mais próxima e encaixe em uma escala.
    let cx = 0, cy = 0;
    for (const n of notas) { const a = 2 * Math.PI * n.med; cx += n.n * Math.cos(a); cy += n.n * Math.sin(a); }
    const ref = Math.atan2(cy, cx) / (2 * Math.PI);
    let desvio = 0; const pc = new Float64Array(12);
    for (const n of notas) {
      const q = n.med - ref, r = Math.round(q);
      desvio += n.n * Math.abs(q - r) * 100; pc[((r % 12) + 12) % 12] += n.n;
    }
    desvio /= tNotas;
    let escala = 0;
    for (let k = 0; k < 12; k++) escala = Math.max(escala, [0, 2, 4, 5, 7, 9, 11].reduce((s, d) => s + pc[(k + d) % 12], 0) / tNotas);

    // Firmeza: quanto a nota escorrega e quanto tempo é sustentada.
    let osc = 0, tl = 0;
    for (const n of notas) {
      if (n.n < 10) continue;
      const s = []; for (let i = 4; i < n.n - 4; i++) s.push(mean(n.p.slice(i - 4, i + 5)));
      if (!s.length) continue;
      const m = pct(s, 0.5); osc += n.n * mean(s.map(a => Math.abs(a - m))) * 100; tl += n.n;
    }
    osc = tl ? osc / tl : 40;
    const sustento = tl / Math.max(1, tVoz);

    // Ritmo: clareza do pulso e entrada das notas em cima dele.
    const mf = mean(Array.from(flux)), fx = Float64Array.from(flux, a => a - mf);
    let e0 = 1e-9; for (const a of fx) e0 += a * a;
    let pulso = 0, T = 25;
    for (let l = 16; l <= 50; l++) { let s = 0; for (let i = l; i < nF; i++) s += fx[i] * fx[i - l]; s /= e0; if (s > pulso) { pulso = s; T = l; } }
    let R = 0, Rn = 0;
    for (let w = 0; w < nF; w += 400) {
      let a = 0, b = 0, c = 0;
      for (const n of notas) if (n.ini >= w && n.ini < w + 400) { const q = (4 * Math.PI * n.ini) / T; a += Math.cos(q); b += Math.sin(q); c++; }
      if (c >= 4) { R += Math.max(0, (a * a + b * b - c) / (c * (c - 1))) * c; Rn += c; }
    }
    R = Rn ? Math.sqrt(R / Rn) : 0;

    // Energia: variação de volume e extensão da voz.
    const vol = [];
    for (let f = 0; f + 20 < nF; f += 10) { let s = 0, c = 0; for (let i = f; i < f + 20; i++) if (voz[i]) { s += db[i]; c++; } if (c > 6) vol.push(s / c); }
    const dinamica = pct(vol, 0.9) - pct(vol, 0.2);
    const alt = []; for (const n of notas) for (const a of n.p) alt.push(a);
    const extensao = pct(alt, 0.95) - pct(alt, 0.05);

    const cl = []; for (let f = 0; f < nF; f++) if (voz[f]) cl.push(clar[f]);
    const presenca = tVoz / Math.max(1, ativos), clareza = mean(cl);

    // Trecho de 15 s em que a voz ficou mais perto das notas certas.
    let melhor = null;
    for (let w = 0; w + 750 <= nF; w += 250) {
      let d = 0, c = 0;
      for (const n of notas) if (n.ini >= w && n.ini < w + 750) { const q = n.med - ref; d += n.n * Math.abs(q - Math.round(q)); c += n.n; }
      if (c > 200 && (!melhor || d / c < melhor.d)) melhor = { d: d / c, seg: Math.round(w * 0.02) };
    }
    const altura = pct(alt, 0.5);

    const crit = {
      afinacao: 0.6 * map(desvio, 25, 9) + 0.4 * map(escala, 0.62, 0.95),
      firmeza: 0.55 * map(osc, 34, 9) + 0.45 * map(sustento, 0.15, 0.75),
      ritmo: 0.5 * map(pulso, 0.02, 0.35) + 0.5 * map(R, 0.05, 0.5),
      energia: 0.5 * map(dinamica, 2, 11) + 0.5 * map(extensao, 3, 15),
      presenca: 0.6 * map(presenca, 0.1, 0.65) + 0.4 * map(clareza, 0.68, 0.9),
    };
    const PESO = { afinacao: 0.35, firmeza: 0.2, ritmo: 0.15, energia: 0.15, presenca: 0.15 };
    let bruto = 0; for (const k in PESO) bruto += PESO[k] * crit[k];
    // Curva de festa: ninguém aqui é profissional.
    const nota = Math.round(100 * Math.pow(bruto / 100, 0.7));
    for (const k in crit) crit[k] = Math.round(crit[k]);
    progresso(1);
    return { nota: clamp(nota), crit, dur, medidas: { bruto, desvio, escala, osc, sustento, pulso, R, dinamica, extensao, presenca, clareza, altura, melhor: melhor ? melhor.seg : null } };
  }
  root.Jurado = { analisar };
  if (typeof module !== 'undefined') module.exports = root.Jurado;
})(typeof window !== 'undefined' ? window : globalThis);
