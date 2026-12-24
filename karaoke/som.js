// Sons da festa, todos gerados na hora (sem arquivos).
window.Som = (() => {
  let ac, out;
  const R = Math.random;
  function abrir() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    if (!ac || ac.state === 'closed') {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      out = ac.createDynamicsCompressor(); out.threshold.value = -14; out.connect(ac.destination);
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
    return ac;
  }
  const env = (t, a, v, d) => {
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    g.connect(out); return g;
  };
  function osc(type, f0, f1, t, a, v, d) {
    const o = ac.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + a + d);
    o.connect(env(t, a, v, d)); o.start(t); o.stop(t + a + d + 0.05);
  }
  let ruidoBuf;
  function ruido(t, tipo, f, q, a, v, d) {
    if (!ruidoBuf || ruidoBuf.sampleRate !== ac.sampleRate) {
      ruidoBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const x = ruidoBuf.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = R() * 2 - 1;
    }
    const s = ac.createBufferSource(); s.buffer = ruidoBuf; s.loop = true;
    const b = ac.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q;
    s.connect(b); b.connect(env(t, a, v, d)); s.start(t, R()); s.stop(t + a + d + 0.05);
  }
  const tique = p => { if (ac) osc('square', 320 + 900 * p, 260 + 800 * p, ac.currentTime, 0.002, 0.07, 0.035); };
  const tambor = () => { if (ac) ruido(ac.currentTime, 'bandpass', 210 + R() * 40, 1.2, 0.003, 0.35, 0.06); };
  // Cada palma é um estalo de ruído curto; a plateia cresce com a força (0 a 1).
  function palmas(forca, seg) {
    const sr = ac.sampleRate, b = ac.createBuffer(2, sr * seg, sr), gente = Math.round(3 + 65 * forca * forca);
    for (let g = 0; g < gente; g++) {
      const pan = R(), vol = 0.12 + R() * 0.25, passo = 0.17 + R() * 0.1, f = 900 + R() * 1500, w = (2 * Math.PI * f) / sr, r = 0.965;
      const fim = seg * (0.55 + 0.45 * R());
      for (let t = R() * 0.5; t < fim; t += passo * (0.85 + 0.3 * R())) {
        const o = (t * sr) | 0, cai = Math.min(1, (seg - t) / (seg * 0.4)); let y1 = 0, y2 = 0;
        const L = b.getChannelData(0), D = b.getChannelData(1);
        for (let i = 0; i < 0.03 * sr && o + i < L.length; i++) {
          const y = (R() * 2 - 1) * Math.exp(-i / (0.004 * sr)) + 2 * r * Math.cos(w) * y1 - r * r * y2; y2 = y1; y1 = y;
          L[o + i] += y * vol * cai * (1 - pan * 0.7) * 0.3; D[o + i] += y * vol * cai * (0.3 + pan * 0.7) * 0.3;
        }
      }
    }
    const s = ac.createBufferSource(); s.buffer = b; const g = ac.createGain(); g.gain.value = 0.5 + 0.6 * forca; s.connect(g); g.connect(out); s.start();
  }
  function uhul(t, v) {
    const base = 190 + R() * 260, d = 0.7 + R() * 0.7, o = ac.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(base, t); o.frequency.exponentialRampToValueAtTime(base * 1.9, t + d * 0.45); o.frequency.exponentialRampToValueAtTime(base * 1.2, t + d);
    const g = env(t, 0.08, v, d);
    for (const [f0, f1, q] of [[350, 520, 6], [800, 1000, 7]]) {
      const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.linearRampToValueAtTime(f1, t + d * 0.5); o.connect(b); b.connect(g);
    }
    o.start(t); o.stop(t + d + 0.2);
  }
  function fogo(t, v) {
    osc('sine', 500 + R() * 300, 1900 + R() * 900, t, 0.05, 0.05 * v, 0.5);
    ruido(t + 0.6, 'lowpass', 300, 0.7, 0.005, 1.1 * v, 0.9);
    osc('sine', 110, 38, t + 0.6, 0.005, 0.7 * v, 0.5);
    for (let i = 0; i < 9; i++) ruido(t + 0.8 + R() * 0.8, 'highpass', 3500, 1, 0.001, 0.12 * v, 0.03);
  }
  function final(nota) {
    if (!ac) return;
    const t = ac.currentTime, f = Math.max(0.12, nota / 100), s = nota >= 90 ? 9 : 4 + 4 * f;
    [523, 659, 784, 1047].slice(0, nota >= 70 ? 4 : nota >= 50 ? 3 : 2).forEach((n, i) => { osc('triangle', n, n, t + i * 0.11, 0.01, 0.25, 0.7); osc('sawtooth', n / 2, n / 2, t + i * 0.11, 0.01, 0.07, 0.6); });
    palmas(f, s);
    const gritos = nota < 40 ? 1 : Math.round((nota - 35) / 3);
    for (let i = 0; i < gritos; i++) uhul(t + 0.3 + R() * s * 0.65, 0.12 + 0.12 * f);
    if (nota >= 80) for (let i = 0; i < 3; i++) osc('sine', 1700, 2900, t + 0.8 + i * 1.3 + R(), 0.05, 0.07, 0.4);
  }
  // Pancada de suspense e acorde de cadeira virando.
  function impacto(v = 1) { if (!ac) return; const t = ac.currentTime; ruido(t, 'lowpass', 220, 0.8, 0.004, 1.2 * v, 0.8); osc('sine', 95, 34, t, 0.004, 0.9 * v, 0.9); osc('sawtooth', 73, 73, t, 0.02, 0.09 * v, 1.1); }
  function virou() { if (!ac) return; impacto(0.7); const t = ac.currentTime; [392, 523, 659, 784].forEach((n, i) => { osc('triangle', n, n, t + 0.1 + i * 0.05, 0.01, 0.22, 0.6); osc('sawtooth', n, n, t + 0.1 + i * 0.05, 0.01, 0.05, 0.5); }); palmas(0.45, 1.8); uhul(t + 0.2, 0.16); uhul(t + 0.4, 0.14); }
  return { abrir, impacto, virou, tique, tambor, final, fogo: v => ac && fogo(ac.currentTime, v), parar: () => { if (ac) { ac.close().catch(() => {}); ac = null; } } };
})();
