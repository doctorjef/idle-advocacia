// Idle Advocacia — sons e música feitos em código (Web Audio), sem nenhum arquivo de fora.
// Teclado, moedas no cofre, martelo do juiz, subir de nível, fanfarra, diamante, sino da recepção
// e uma música leve de fundo (acordes suaves, baixo, melodia e chocalho), que nunca se repete igual.
// O botão de som do topo liga e desliga tudo; a escolha fica guardada à parte do jogo salvo.
// Desde a 1.0, o menu Opções tem três volumes separados: música, efeitos e cliques (js/opcoes.js).
const SOM = (() => {
  const CHAVE = 'idleAdvocacia.som';
  let ligado = true;
  try { ligado = localStorage.getItem(CHAVE) !== '0'; } catch (e) { }
  let ctx = null, mestre, fxG, musG, cliG, ruido = null;
  // volumes do menu Opções (0 a 1): música, efeitos e cliques; sem o menu (OPC), ficam no máximo
  const vol = k => (typeof OPC !== 'undefined' ? OPC.vol(k) : 1);
  const GANHO = { fx: 0.5, mus: 0.16, cli: 0.5 };
  const AC = window.AudioContext || window.webkitAudioContext;

  function criar() {
    if (ctx || !AC) return;
    try { ctx = new AC(); } catch (e) { ctx = null; return; }
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    mestre = ctx.createGain(); mestre.gain.value = ligado ? 1 : 0;
    fxG = ctx.createGain(); fxG.gain.value = GANHO.fx * vol('ve');
    musG = ctx.createGain(); musG.gain.value = GANHO.mus * vol('vm');
    cliG = ctx.createGain(); cliG.gain.value = GANHO.cli * vol('vc');
    fxG.connect(mestre); musG.connect(mestre); cliG.connect(mestre); mestre.connect(comp); comp.connect(ctx.destination);
    // ruído branco (1 s), usado no teclado, no martelo e no chocalho
    ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = ruido.getChannelData(0); for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1;
  }
  // o navegador só deixa tocar som depois do primeiro toque na tela
  function destravar() {
    criar(); if (!ctx) return;
    if (ctx.state !== 'running' && ligado && !document.hidden) ctx.resume().catch(() => { });
    if (!musicaT) musicaT = setInterval(agendar, 120);
  }
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, destravar, { capture: true, passive: true }));
  // jogo em segundo plano: silêncio total (economiza bateria no celular)
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => { });
    else if (ligado) { ctx.resume().catch(() => { }); proxNota = 0; }
  });
  const pronto = () => ctx && ligado && ctx.state === 'running' && !document.hidden;

  // ---------- peças básicas ----------
  const hz = n => 440 * Math.pow(2, (n - 69) / 12); // nota MIDI -> frequência
  function tom(f, t, dur, vol, tipo = 'sine', saida = fxG, ataque = 0.005, f2) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(saida); o.start(t); o.stop(t + dur + 0.02);
  }
  function chiado(t, dur, vol, filtro, fq, q = 1, saida = fxG) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruido; f.type = filtro; f.frequency.value = fq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(saida); s.start(t, Math.random() * 0.8); s.stop(t + dur + 0.02);
  }
  const limite = {}; // evita som repetido demais (muitas moedas ao mesmo tempo)
  const pode = (k, ms) => { const a = performance.now(); if (a - (limite[k] || 0) < ms) return false; limite[k] = a; return true; };

  // ---------- efeitos ----------
  const fx = {
    // teclado: uma rajada curta de teclas
    tecla() {
      if (!pronto() || !pode('tecla', 250)) return;
      const t0 = ctx.currentTime;
      for (let k = 0; k < 7; k++) { const t = t0 + k * 0.07 + Math.random() * 0.03; chiado(t, 0.035, 0.32, 'bandpass', 2600 + Math.random() * 1600, 3); tom(180 + Math.random() * 60, t, 0.03, 0.06, 'square'); }
    },
    // moeda caindo no cofre: "tlin" metálico
    moeda() {
      if (!pronto() || !pode('moeda', 75)) return;
      const t = ctx.currentTime, b = 1 + (Math.random() - 0.5) * 0.12;
      tom(1975 * b, t, 0.22, 0.12, 'triangle'); tom(2637 * b, t + 0.045, 0.3, 0.1, 'triangle'); tom(5274 * b, t + 0.045, 0.12, 0.025);
    },
    // martelo do juiz: batida de madeira grave, duas vezes
    martelo() {
      if (!pronto() || !pode('martelo', 700)) return;
      const t0 = ctx.currentTime;
      [0, 0.17].forEach((d, k) => { const t = t0 + d, v = k ? 0.7 : 1; tom(150, t, 0.16, 0.5 * v, 'sine', fxG, 0.002, 60); chiado(t, 0.07, 0.55 * v, 'bandpass', 900, 2.5); tom(620, t, 0.05, 0.12 * v, 'triangle'); });
    },
    // subir de nível: arpejo curto que sobe
    nivel() {
      if (!pronto() || !pode('nivel', 90)) return;
      const t = ctx.currentTime;
      [72, 76, 79, 84].forEach((n, k) => { tom(hz(n), t + k * 0.055, 0.22, 0.13, 'triangle'); tom(hz(n + 12), t + k * 0.055, 0.12, 0.03); });
    },
    // fanfarra: promoção, sala pronta, filial, evento
    fanfarra() {
      if (!pronto() || !pode('fanfarra', 600)) return;
      const t = ctx.currentTime;
      [[67, 0], [72, 0.12], [76, 0.24], [79, 0.36], [84, 0.52]].forEach(([n, d], k) => { const dur = k === 4 ? 0.9 : 0.2; tom(hz(n), t + d, dur, 0.13, 'sawtooth', fxG, 0.01); tom(hz(n), t + d, dur, 0.1, 'triangle'); });
      [60, 64, 67].forEach(n => tom(hz(n), t + 0.52, 0.9, 0.06, 'triangle'));
      for (let k = 0; k < 6; k++) tom(hz(96 + (k % 3) * 4), t + 0.6 + k * 0.06, 0.18, 0.03);
    },
    // diamante: brilho cristalino
    diamante() {
      if (!pronto() || !pode('diamante', 200)) return;
      const t = ctx.currentTime;
      [88, 91, 95, 100].forEach((n, k) => tom(hz(n), t + k * 0.045, 0.35, 0.06));
    },
    // sino da recepção (super cliente)
    sino() {
      if (!pronto() || !pode('sino', 800)) return;
      const t = ctx.currentTime;
      tom(hz(88), t, 1.1, 0.14); tom(hz(88) * 2.76, t, 0.5, 0.04); tom(hz(88) * 5.4, t, 0.25, 0.02);
    },
    // toque nos botões: "tic" bem suave
    clique() {
      if (!pronto() || !pode('clique', 50)) return;
      const t = ctx.currentTime; tom(1400, t, 0.04, 0.05, 'triangle', cliG, 0.002, 900);
    }
  };

  // ---------- música de fundo (gerada na hora, leve) ----------
  // 80 batidas por minuto, acordes com sétima, baixo suave, melodia rara e um chocalho baixinho
  const BPM = 80, COL = 60 / BPM / 2; // colcheia
  const PROG = [
    [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]], // Fmaj7 Em7 Dm7 Cmaj7
    [[48, 52, 55, 59], [45, 48, 52, 55], [50, 53, 57, 60], [43, 47, 50, 53]], // Cmaj7 Am7 Dm7 G7
    [[45, 48, 52, 55], [53, 57, 60, 64], [48, 52, 55, 59], [43, 47, 50, 53]]  // Am7 Fmaj7 Cmaj7 G7
  ];
  const PENTA = [72, 74, 76, 79, 81, 84, 86];
  let musicaT = null, proxNota = 0, passo = 0, prog = 0, melo = 3;
  function piano(n, t, dur, vol) { // "piano elétrico": fundamental + harmônico que some antes
    tom(hz(n), t, dur, vol, 'sine', musG, 0.012);
    tom(hz(n) * 2, t, dur * 0.4, vol * 0.25, 'sine', musG, 0.006);
  }
  function agendar() {
    if (!ctx || !ligado || ctx.state !== 'running' || document.hidden) return;
    const agora = ctx.currentTime;
    if (proxNota < agora) proxNota = agora + 0.1;
    while (proxNota < agora + 0.35) {
      const p = passo % 32, comp = Math.floor(p / 8), b = p % 8, ac = PROG[prog][comp], t = proxNota;
      if (b === 0) { ac.forEach((n, k) => piano(n, t + k * 0.018, COL * 7, 0.07)); tom(hz(ac[0] - 12), t, COL * 3.5, 0.16, 'triangle', musG, 0.02); }
      if (b === 3 || b === 6) ac.slice(1).forEach(n => piano(n + 12, t, COL * 1.6, 0.03));
      if (b === 4) tom(hz(ac[(Math.random() < 0.5 ? 0 : 2)] - 12), t, COL * 3, 0.13, 'triangle', musG, 0.02);
      if (b % 2 === 1) chiado(t, 0.05, 0.05, 'highpass', 7000, 0.7, musG);
      // melodia: anda pela escala sem pular muito, e às vezes descansa
      if ((b === 0 || b === 2 || b === 5) && Math.random() < 0.42) {
        melo = Math.max(0, Math.min(PENTA.length - 1, melo + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)]));
        piano(PENTA[melo], t, COL * (b === 5 ? 3 : 2), 0.055);
      }
      proxNota += COL; passo++;
      if (passo % 32 === 0) prog = Math.random() < 0.6 ? (prog + 1) % PROG.length : prog;
    }
  }

  // ---------- botão de som ----------
  function definir(v) {
    ligado = v;
    try { localStorage.setItem(CHAVE, v ? '1' : '0'); } catch (e) { }
    if (ctx) {
      mestre.gain.cancelScheduledValues(ctx.currentTime);
      mestre.gain.setTargetAtTime(v ? 1 : 0, ctx.currentTime, 0.05);
      if (v) { ctx.resume().catch(() => { }); proxNota = 0; }
      else setTimeout(() => { if (!ligado) ctx.suspend().catch(() => { }); }, 300); // desligado: áudio parado, sem gastar bateria
    }
  }
  return Object.assign(fx, {
    ligado: () => ligado,
    estado: () => (ctx ? ctx.state : 'sem áudio ainda'),
    // aplica os volumes do menu Opções na hora
    volumes() { if (!ctx) return; const t = ctx.currentTime; fxG.gain.setTargetAtTime(GANHO.fx * vol('ve'), t, 0.03); musG.gain.setTargetAtTime(GANHO.mus * vol('vm'), t, 0.03); cliG.gain.setTargetAtTime(GANHO.cli * vol('vc'), t, 0.03); },
    alternar() { definir(!ligado); if (ligado) { destravar(); setTimeout(fx.clique, 60); } return ligado; }
  });
})();
