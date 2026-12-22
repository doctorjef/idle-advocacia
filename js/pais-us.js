// Idle Advocacia 2.7 — Estados Unidos: Nova York e Miami. Segue o modelo de js/pais-pt.js (explicação em js/paises.js).
// Tudo o que é do país está neste arquivo. Tudo inventado e desenhado em código: monumentos simplificados e sem
// nome escrito, nenhuma marca, empresa, time ou pessoa real. O Direito aqui é brincadeira do jogo, não é informação.
const EUA = (() => {
  let T; CENARIO.registrar('novayork', f => { T = f; return {}; }); // T: as peças de desenho dos mapas (js/cenario.js)
  const PI = Math.PI, MAPAS = {};
  const sorteia = l => l[Math.floor(Math.random() * l.length)];
  const VERDE = [0x4d6b3c, 0x587a43, 0x5f7f4a];
  // peças que brilham sozinhas, de dia e de noite (telões, faixas de néon)
  function brilha(f) { const N = Bloco(); f(N); const me = N.malha(T.guardar(new THREE.MeshBasicMaterial({ vertexColors: true })), false, T.G); me.receiveShadow = false; return me; }

  // ---------- Nova York: arranha-céus, sobrados de tijolo, telões, parque no outono, rio com ponte de pedra ----------
  const OUTONO = [0xd9822b, 0xc4552a, 0xe0a92f, 0xb5432e, 0xcf9a3a, 0x7f8a3c];
  function caixaDagua(x, y, z, s = 1) {
    const B = T.b.B;
    [-0.7, 0.7].forEach(a => [-0.7, 0.7].forEach(c => B.cx(0.14 * s, 1.6 * s, 0.14 * s, 0x4a4038, x + a * s, y + 0.8 * s, z + c * s)));
    B.cil(1.05 * s, 1.1 * s, 2.1 * s, 0x8a5f3e, x, y + 2.6 * s, z, 9); B.cone(1.25 * s, 0.9 * s, 0x5a4636, x, y + 4.1 * s, z, 9);
  }
  // sobrado de tijolo com escadinha na frente
  function sobradoTijolo(x, z, w, andares, cor) {
    const B = T.b.B, h = andares * 3.2, d = 8, esc = T.claro(cor, -0.08);
    T.b.C.cx(w, h, d, cor, x, h / 2, z, 0, 0, 0, [Math.max(1, Math.round(w / 3.2)), andares]);
    B.cx(w + 0.3, 0.7, d + 0.5, esc, x, h + 0.25, z); B.cx(w + 0.5, 0.18, d + 0.8, T.claro(cor, 0.1), x, h + 0.66, z);
    for (let k = 0; k < 4; k++) B.cx(1.7, 0.3 * (4 - k), 0.45, 0xb8aca0, x - w * 0.24, 0.15 * (4 - k), z + d / 2 + 0.25 + k * 0.42);
    B.cx(1.1, 2.2, 0.1, sorteiaFixo([0x2c4a3a, 0x24344e, 0x6a1c20, 0x2a2622]), x - w * 0.24, 2.3, z + d / 2 + 0.05);
  }
  const sorteiaFixo = l => l[Math.floor(T.sr(0, l.length - 0.001))];
  // torre em degraus, com a ponta fina
  function torreDegraus(x, z, s, cor, ponta = 1) {
    const B = T.b.B, cla = T.claro(cor, 0.08); let y = 0;
    [[17, 24, 15], [13, 15, 12], [9, 12, 8.5], [5.4, 6, 5.2]].forEach(([w, h, d]) => { T.b.P.cx(w * s, h * s, d * s, cor, x, y + h * s / 2, z, 0, 0, 0, [Math.max(1, Math.round(w * s / 5.5) / 2), Math.max(0.5, Math.round(h * s / 6.8) / 2)]); y += h * s; B.cx((w + 0.5) * s, 0.5, (d + 0.5) * s, cla, x, y, z); });
    if (ponta) { B.cil(0.9 * s, 1.9 * s, 3.4 * s, 0xb9c0c4, x, y + 1.7 * s, z, 8); B.cil(0.12 * s, 0.6 * s, 9 * s, 0xb9c0c4, x, y + 7.6 * s, z, 6); T.luzes.push(x, y + 11 * s, z); }
    return y;
  }
  MAPAS.novayork = {
    ceu: 0xc4d9ea, forca: 0.55, neblina: [115, 400], tarde: 0xffb27a,
    f() {
      const B = T.b.B, sr = T.sr; T.terreno('concreto', 0xb4b5b4, 90); T.ruaFundo(); T.avenida(-29.5, 11, 0xc2beb6);
      B.cx(530, 0.03, 0.16, 0xe0b030, 5, 0.02, -29.7); B.cx(530, 0.03, 0.16, 0xe0b030, 5, 0.02, -29.3);
      T.calcadas((S, x, z, s, t, k) => T.arv(S, x, z, s, OUTONO[k % OUTONO.length]));
      T.faixa(36, 80, -7, 6.6, 0x8fa860, -0.04); T.faixa(-80, -57, -6, 6.6, 0x8fa860, -0.04);

      // sobrados de tijolo com escadinha, à esquerda, do outro lado da avenida
      const TJ = [0x9a5a44, 0x7d4636, 0xb06a4c, 0x8a5240, 0xa8705a, 0x6e4438];
      for (let k = 0; k < 6; k++) sobradoTijolo(-52 + k * 6.9, -42, 6.7, 3 + (k % 3 === 1 ? 1 : 0), TJ[k]);
      // os telões da praça iluminada: prédios com painéis de cor, sem nada escrito
      const TELAS = [[-7, -46, 11, 26, 0x3a4048], [7.5, -48, 11, 32, 0x4a4650]];
      TELAS.forEach(([x, z, w, h, c]) => T.predio(x, z, w, 10, h, c));
      brilha(N => {
        const PAL = [[0xff5a7a, 0xffc24a], [0x3ac8ff, 0x6a5cff], [0x4ae0a0, 0xffe45a], [0xff8a3a, 0xff4a4a], [0xb06aff, 0x4ab8ff]];
        const tela = (x, y, z, w, h, k) => { const [a, c] = PAL[k % 5]; N.cx(w + 0.3, h + 0.3, 0.2, 0x15171b, x, y, z - 0.06); N.cx(w, h, 0.2, a, x, y, z);
          if (k % 3 === 0) { N.esf(Math.min(w, h) * 0.3, c, x, y, z + 0.05, 1, 1, 0.3); } else if (k % 3 === 1) { for (let q = 0; q < 4; q++) N.cx(w * 0.14, h * (0.25 + 0.16 * q), 0.1, c, x - w * 0.3 + q * w * 0.2, y - h * 0.4 + h * (0.125 + 0.08 * q), z + 0.1); } else for (let q = 0; q < 3; q++) N.cx(w * 0.9, h * 0.14, 0.1, c, x, y - h * 0.28 + q * h * 0.28, z + 0.1); };
        tela(-7, 20, -40.8, 8.6, 6.4, 0); tela(-9.4, 12.6, -40.8, 4.2, 6.4, 1); tela(-4.6, 12.6, -40.8, 4.2, 6.4, 2); tela(-7, 6.4, -40.8, 8.6, 3.8, 4);
        tela(7.5, 26, -42.8, 8.6, 7.4, 2); tela(7.5, 17.4, -42.8, 8.6, 7.4, 3); tela(5.2, 9.4, -42.8, 4.2, 6, 0); tela(9.8, 9.4, -42.8, 4.2, 6, 1);
      });

      // parque no outono, à direita: gramado, lago com ponte em arco e árvores coloridas
      T.faixa(27, 104, -70, -37.5, 0x8fa352, -0.03); T.lago(66, -54, 19, 8, 0x7fb0b8, 0x3f7a92, 0xb9b08a, 0.02);
      B.cx(3, 0.05, 32, 0xd9cfb4, 38, 0.0, -53.6); B.cx(66, 0.05, 2.2, 0xd9cfb4, 66, 0.0, -40.6);
      for (let k = 0; k < 9; k++) { const f = k / 8 * 2 - 1, y = 2.6 * (1 - f * f); B.cx(2.3, 0.4, 2.2, 0xd8d0c0, 66 + f * 8, 0.4 + y, -52, 0, 0, -f * 0.62); B.cx(2.3, 0.7, 0.18, 0xc8bfae, 66 + f * 8, 1.0 + y, -50.9, 0, 0, -f * 0.62); }
      const nA = T.qtd(46); for (let k = 0; k < nA; k++) { const x = sr(29, 103), z = sr(-69, -39); if (Math.hypot((x - 66) / 22, (z + 54) / 11) < 1 || Math.abs(x - 38) < 2.6 || z > -42.6 && z < -38.8 && k % 3) continue; T.arv(B, x, z, sr(1.15, 1.75), sorteiaFixo(OUTONO), 0); }

      // na frente, do outro lado da avenida: gramado com caminho e folhas caídas (só coisa baixa)
      T.faixa(-260, 270, 20.6, 62, 0x93a85a, -0.03); T.faixa(-260, 270, 25, 27, 0xd9cfb4, -0.01);
      for (let k = 0; k < T.qtd(90); k++) B.cx(sr(0.3, 0.7), 0.03, sr(0.3, 0.7), sorteiaFixo(OUTONO), sr(-70, 80), 0.03, sr(21, 40), 0, sr(0, 3));
      [[-52, 31], [-34, 34], [40, 33], [58, 30], [74, 34]].forEach(([x, z], k) => T.arv(B, x, z, 1.2, OUTONO[k], 0));

      // o rio, à esquerda, com a ponte de torres de pedra, a ilha da estátua e a balsa
      T.agua(-37, -330, 0x7fa0ac, 0x3d6a80, { x0: -360, x1: -62, rapido: 1.6 });
      B.cx(1.2, 0.9, 296, 0xa8a49a, -61.6, 0.2, -185);
      const pz = -84, tab = 8, PD = 0xb09a7c, ACO = 0x7a828a;
      B.cx(170, 0.8, 5, 0x8e9498, -140, tab, pz); [-2.4, 2.4].forEach(d => B.cx(170, 0.9, 0.2, ACO, -140, tab + 0.8, pz + d));
      [-92, -154].forEach(x => {
        B.cx(4, 3, 9, T.claro(PD, -0.08), x, 1, pz);
        [-3.4, 0, 3.4].forEach(d => B.cx(3, 24, 1.7, PD, x, 12, pz + d)); B.cx(3.2, 4.4, 8.5, PD, x, 23, pz); B.cx(3.6, 0.8, 9.2, T.claro(PD, 0.06), x, 25.4, pz);
        // vistas de frente, as torres têm dois arcos: as frestas escuras ficam na face virada para a câmera
        B.cx(3.02, 1, 8.6, PD, x, 14.5, pz);
      });
      const cabo = (xa, ya, xc, yc, bar) => { const n = 12; for (let k = 0; k < n; k++) { const y = q => ya + (yc - ya) * q - bar * 4 * q * (1 - q), f = k / n, g = (k + 1) / n, x1 = xa + (xc - xa) * f, x2 = xa + (xc - xa) * g, y1 = y(f), y2 = y(g); [-2.5, 2.5].forEach(d => { B.cx(Math.hypot(x2 - x1, y2 - y1) + 0.1, 0.32, 0.26, ACO, (x1 + x2) / 2, (y1 + y2) / 2, pz + d, 0, 0, Math.atan2(y2 - y1, x2 - x1)); if (y2 > tab + 1.4) B.cx(0.09, y2 - tab, 0.09, ACO, x2, (y2 + tab) / 2, pz + d); }); } };
      cabo(-92, 25, -154, 25, 14.5); cabo(-64, tab + 0.6, -92, 25, 2.6); cabo(-154, 25, -222, tab + 0.6, 3);
      for (let x = -215; x < -64; x += 12) T.luzes.push(x, tab + 2.2, pz + 2.8);
      // estátua pequena no meio do rio: pedestal, manto, coroa e a tocha erguida
      { const x = -82, z = -54, V1 = 0x7fae9c; B.cil(6.4, 7.2, 1.2, 0x9a9484, x, 0.3, z, 10); B.cil(4.4, 4.8, 0.5, 0x8fa860, x, 1.1, z, 10); B.cx(3.6, 4.4, 3.6, 0xcabfa6, x, 3.4, z); B.cx(4.2, 0.4, 4.2, 0xd8cdb4, x, 5.6, z);
        B.peca(new THREE.CylinderGeometry(0.62, 1.15, 5.4, 9), V1, x, 8.4, z); B.esf(0.56, V1, x, 11.7, z); for (let k = 0; k < 7; k++) { const a = PI * k / 6; B.cx(0.9, 0.1, 0.1, V1, x + Math.cos(a) * 0.72, 12.0 + Math.sin(a) * 0.62, z, 0, 0, a); }
        B.cx(0.36, 3, 0.36, V1, x + 0.95, 12.2, z, 0, 0, -0.22); B.cil(0.42, 0.2, 0.5, V1, x + 1.3, 13.9, z, 8); B.esf(0.42, 0xf2c23a, x + 1.32, 14.5, z, 0.8, 1.3, 0.8); B.cx(0.9, 1.3, 0.3, V1, x - 0.8, 9.6, z + 0.5, -0.2); T.luzes.push(x + 1.3, 14.5, z + 0.4); }
      T.anda(M => { M.cx(13, 1.8, 4, 0xe08a2c, 0, 0.8, 0); M.cx(11.4, 1.5, 3.7, 0xf0efe8, 0, 2.4, 0); M.cx(11.5, 0.6, 3.76, 0x2f4656, 0, 2.6, 0); M.cx(9, 1.2, 3.4, 0xe08a2c, 0, 3.8, 0); M.cx(9.1, 0.5, 3.46, 0x2f4656, 0, 3.9, 0); M.cil(0.5, 0.6, 1.5, 0x3a3f46, 1.4, 5.1, 0, 8); }, null, -230, -72, 3.2, 0, -66, 0.08);

      // arranha-céus: a torre em degraus, a torre de coroa clara e as de vidro
      torreDegraus(-25, -60, 0.6, 0xe3d6ba); torreDegraus(34, -96, 0.95, 0xb9b4aa); torreDegraus(-52, -104, 0.8, 0xa89c8c, 0);
      { const y = 46; T.predio(56, -92, 13, 12, y, 0xb8c4cc, { t: 'V' }); for (let k = 0; k < 4; k++) B.peca(new THREE.CylinderGeometry((5.2 - k * 1.3) , 6.2 - k * 1.3, 2.6, 16, 1), k % 2 ? 0xd8dfe2 : 0xc2cbd0, 56, y + 1.8 + k * 2.6, -92); B.cil(0.08, 0.4, 7, 0xc2cbd0, 56, y + 14.4, -92, 6); T.luzes.push(56, y + 16, -92); }
      const CZ = [0xb8aa96, 0xa08a78, 0xc8bca8, 0x8f8a86, 0xb39a84, 0xa8a49e], VZ = [0x7fa0b4, 0x6a8ca4, 0x90a8b4, 0x5f7f94, 0x86a89f];
      [[-60, 18, 30], [-78, 28, 46], [-98, 38, 58], [-118, 44, 70]].forEach(([z, h0, h1], r) => { for (let x = -56 + r * 2; x < 160; x += 13.4) {
        const xx = x + sr(-0.8, 0.8); if (Math.abs(xx - 20.7) < 9.5 || (z > -76 && xx > 25 && xx < 107) || (r === 0 && Math.abs(xx + 25) < 11.5) || (r === 2 && (Math.abs(xx - 34) < 13 || Math.abs(xx - 56) < 11 || Math.abs(xx + 52) < 11))) continue;
        if (T.POUCO && r === 3 && T.sorte() < 0.4) continue;
        const v = T.sorte() < 0.36, w = sr(9.5, 11.8), h = sr(h0, h1) * 0.88; T.predio(xx, z + sr(-1.2, 1.2), w, sr(9, 11), h, sorteiaFixo(v ? VZ : CZ), { t: v ? 'V' : 'P', coroa: T.sorte() < 0.22 }); if (!v && T.sorte() < 0.4) caixaDagua(xx - w * 0.22, h + 0.3, z + 1.5); } });
      // prédios de tijolo dos dois lados do terreno, com caixa d'água de madeira no alto
      [[-67, -16, 9, 14, 0xa8705a], [-79, -14, 11, 20, 0x8a5a48], [-93, -15, 11, 17, 0xb09a86], [-107, -13, 11, 23, 0x94685a], [59, -17, 10, 13, 0xa86a50], [74, -14, 11, 19, 0x8f8a86], [90, -15, 11, 23, 0x9a5a44], [107, -14, 11, 18, 0xb39a84]].forEach(([x, z, w, h, c], k) => { T.predio(x, z, w, 10, h, c, {}); if (k % 2 === 0) caixaDagua(x - 2, h + 0.3, z + 1); });

      // trânsito da avenida do fundo: táxis amarelos e o ônibus escolar
      const carro = (M, x, c, taxi) => { M.cx(3.9, 0.75, 1.7, c, x, 0.75, 0); M.cx(2.1, 0.65, 1.5, 0x27343f, x - 0.2, 1.4, 0); M.cx(1.9, 0.08, 1.4, c, x - 0.2, 1.76, 0); if (taxi) { M.cx(0.7, 0.24, 0.4, 0xfff6d8, x - 0.2, 1.92, 0); M.cx(3.92, 0.16, 1.72, 0x22252a, x, 0.72, 0); } [-1.2, 1.2].forEach(a => [-0.8, 0.8].forEach(d => M.cil(0.34, 0.34, 0.2, 0x1b1d20, x + a, 0.34, d, 8, PI / 2))); };
      T.anda(M => [[0xf2b81e, 1], [0x30343a, 0], [0xf2b81e, 1], [0xf2f2f0, 0], [0xf2b81e, 1]].forEach(([c, t], k) => carro(M, k * 10 - 20, c, t)), null, -170, 180, 7.5, 0, -26.8);
      T.anda(M => { [[0xf2b81e, 1], [0x2c4a6e, 0], [0xf2b81e, 1]].forEach(([c, t], k) => carro(M, k * 10 - 26, c, t)); M.cx(8.4, 2.1, 2.2, 0xf0a818, 13, 1.75, 0); M.cx(1.5, 1.1, 2.0, 0xf0a818, 17.8, 1.2, 0); M.cx(8.0, 0.75, 2.24, 0x27343f, 12.9, 2.15, 0); M.cx(8.44, 0.12, 2.24, 0x1c1c1c, 13, 1.3, 0); [9.8, 17].forEach(a => [-0.95, 0.95].forEach(d => M.cil(0.46, 0.46, 0.26, 0x1b1d20, a, 0.46, d, 9, PI / 2))); }, null, -170, 180, 6, 0, -32.2);
      for (let x = -120; x < 130; x += 15) if (Math.abs(x - 20.7) > 6) T.arv(B, x, -21.6, 1.05, sorteiaFixo(OUTONO), 0);
      T.postes(-36.2, 20, 7);
    }
  };

  // ---------- Miami: praia, hotéis baixos em cores claras com néon, palmeiras, iates e prédios altos na baía ----------
  const PASTEL = [0xf7c6cf, 0xbfe6dc, 0xfbe3b0, 0xcfe0f5, 0xf6d3b8, 0xdccdf0, 0xf4f1ea];
  const NEON = [0xff5fa8, 0x3fe0e6, 0xffd24a, 0x9a7bff, 0xff8a4a];
  // hotel baixo de cantos arredondados, com aleta central e faixas
  function hotel(N, x, z, w, andares, cor, neon, d = 9) {
    const B = T.b.B, h = andares * 3.2, cla = 0xfbf8f2;
    T.b.C.cx(w, h, d, cor, x, h / 2, z, 0, 0, 0, [Math.max(1, Math.round(w / 3.6)), andares]);
    [-1, 1].forEach(l => B.cil(1.5, 1.5, h, cor, x + l * (w / 2 - 0.3), h / 2, z + d / 2 - 1.1, 12));
    for (let k = 1; k <= andares; k++) B.cx(w + 2.6, 0.2, 1.7, cla, x, k * 3.2 - 0.42, z + d / 2 - 0.2); // quebra-sol de cada andar
    B.cx(1.9, h + 3.4, 1.3, cla, x, (h + 3.4) / 2, z + d / 2 + 0.3); B.cx(w * 0.5, 1.3, 1, cor, x, h + 0.6, z + d / 2 - 0.4); B.cx(w + 0.6, 0.3, d + 0.6, cla, x, h + 0.1, z);
    B.cx(w * 0.62, 0.25, 2.8, cla, x, 3.0, z + d / 2 + 1.5); [-1, 1].forEach(l => B.cil(0.09, 0.09, 3, cla, x + l * w * 0.28, 1.5, z + d / 2 + 2.7, 6));
    [-0.55, 0, 0.55].forEach(a => N.cx(0.13, h + 2.4, 0.1, neon, x + a, (h + 3.4) / 2 + 0.6, z + d / 2 + 1.0));
    for (let k = 1; k <= andares; k++) N.cx(w + 2.62, 0.09, 0.1, neon, x, k * 3.2 - 0.28, z + d / 2 + 0.66);
  }
  function lancha(M, x, z, s, ry, cor) {
    M.em(x, 0, z, ry, () => { M.cx(8 * s, 1.3 * s, 2.5 * s, 0xffffff, -0.4 * s, 0.7 * s, 0); M.peca(new THREE.ConeGeometry(1.75 * s, 3.6 * s, 4), 0xffffff, 5.2 * s, 0.75 * s, 0, 0, 0, -PI / 2, 0.52, 1, 1); M.cx(8.1 * s, 0.22 * s, 2.54 * s, cor, -0.4 * s, 0.85 * s, 0); M.cx(4.4 * s, 1.1 * s, 2 * s, 0xf6f6f4, -0.9 * s, 1.9 * s, 0); M.cx(4.44 * s, 0.5 * s, 2.04 * s, 0x27343f, -0.8 * s, 2.0 * s, 0); M.cx(3 * s, 0.14 * s, 2.2 * s, 0xffffff, -1.4 * s, 3.3 * s, 0); M.cx(0.1 * s, 1 * s, 2 * s, 0xe6e8ea, -1.4 * s, 2.8 * s, 0); });
  }
  function flamingo(B, x, z, s, ry) {
    B.em(x, 0, z, ry, () => { [-0.1, 0.1].forEach(a => B.cil(0.03 * s, 0.03 * s, 1.1 * s, 0xf08a9a, 0, 0.55 * s, a * s, 4)); B.esf(0.42 * s, 0xff8fa8, 0, 1.3 * s, 0, 1.25, 0.8, 0.8, 0); B.cil(0.06 * s, 0.09 * s, 0.9 * s, 0xff8fa8, 0.48 * s, 1.8 * s, 0, 5, 0, -0.25); B.esf(0.13 * s, 0xff8fa8, 0.64 * s, 2.28 * s, 0, 1.2, 1, 1, 0); B.cx(0.24 * s, 0.08 * s, 0.08 * s, 0x2a2622, 0.84 * s, 2.22 * s, 0, 0, 0, -0.5); });
  }
  MAPAS.miami = {
    ceu: 0xa6e2fa, forca: 0.6, neblina: [150, 470], tarde: 0xff8fb4,
    f() {
      const B = T.b.B, sr = T.sr; T.terreno('grama', 0xeaf4d2); T.orla(0x7fe6dc, 0x1f93c0, { areia: 0xf7ecd0, listra: 0xf2a8b8, passo: 7.5 });
      T.calcadas((S, x, z, s) => T.coqueiro(S, x, z, s * 1.02));
      T.guardaSois(34, -52, -41, [0xff7fa8, 0x4fd0cc, 0xffd76a, 0xffffff, 0xff9a6a]);
      // postos de salva-vidas coloridos, cada um de um jeito
      [[-58, 0xff8fa8, 0xffe08a], [-20, 0x5fd0cc, 0xff8a6a], [40, 0xffd05a, 0x7fa8f0], [84, 0xb79af0, 0x8fe0b0]].forEach(([x, a, c], k) => { const z = -45.5; [-1.2, 1.2].forEach(p => [-1.1, 1.1].forEach(q => B.cil(0.1, 0.1, 1.7, 0xf4f1ea, x + p, 0.85, z + q, 5))); B.cx(4, 0.18, 3.8, 0xf4f1ea, x, 1.7, z); B.cx(2.8, 2.2, 2.6, a, x, 2.9, z - 0.2); for (let q = 0; q < 4; q++) B.cx(0.36, 2.22, 2.62, c, x - 1.05 + q * 0.7, 2.9, z - 0.2); B.cx(1.7, 1, 2.68, 0x2f4656, x, 3.2, z - 0.2); if (k % 2) B.peca(new THREE.ConeGeometry(2.7, 1.2, 4), c, x, 4.6, z - 0.2, 0, PI / 4, 0); else B.cx(3.6, 0.24, 3.6, c, x, 4.1, z, 0.12); B.cx(1, 0.12, 2.6, 0xf4f1ea, x + 2.2, 0.8, z + 1.7, 0.6); B.cil(0.04, 0.04, 1.8, 0x8a8f96, x + 1.2, 5.3, z, 4); B.cx(0.8, 0.45, 0.04, 0xff5a5a, x + 1.6, 5.9, z); });
      [[-40, -46.5], [62, -46.5]].forEach(([x, z]) => { [-4, 4].forEach(a => B.cil(0.07, 0.07, 2.6, 0xf4f1ea, x + a, 1.3, z, 5)); for (let k = 0; k < 4; k++) B.cx(8, 0.05, 0.03, 0xffffff, x, 1.6 + k * 0.28, z); });
      // hotéis baixos em cores claras, com néon, dos dois lados do terreno
      brilha(N => {
        [[-66, -14.5, 9.5, 3], [-79.5, -13, 11, 4], [-94, -14, 10.5, 3], [-108.5, -12.5, 11.5, 5], [45.5, -15.5, 9.5, 3], [59, -16, 10.5, 4], [73.5, -14, 10.5, 3], [88.5, -14.5, 11.5, 5], [104, -13.5, 10.5, 4]].forEach(([x, z, w, a], k) => hotel(N, x, z, w, a, PASTEL[k % PASTEL.length], NEON[k % NEON.length]));
      });
      // flamingos no gramado e no lago raso
      T.lago(-68, 1.6, 8, 3.6, 0x9fe6e0, 0x5fbccc, 0xe9e0c0, 0.0); [[-70, 2, 1, 0.4], [-66.6, 0.6, 0.9, 2.6], [-64.4, 2.6, 1.05, 1.2], [-72.6, 0.4, 0.95, 5.4], [48, 1.4, 1, 0.8], [50.2, 3, 0.9, 3], [46.4, 3.4, 1.05, 4.6]].forEach(([x, z, s, r]) => flamingo(T.b.S, x, z, s, r));
      // a ilha dos prédios altos, do outro lado da baía, com a ponte baixa em arcos
      const ilha = (x, z, rx, rz) => { B.peca(new THREE.CylinderGeometry(1, 1.03, 1.4, 26), 0xefe2bc, x, 0.1, z, 0, 0, 0, rx, 1, rz); B.peca(new THREE.CylinderGeometry(1, 1, 0.3, 26), 0x86b56a, x, 0.85, z, 0, 0, 0, rx - 1.6, 1, rz - 1.6); };
      ilha(84, -122, 62, 15); ilha(-96, -116, 30, 11); ilha(-22, -138, 20, 8);
      const VD = [0x8fd0dc, 0xbfe2ea, 0x7fb8d4, 0xa8dcd6, 0x9ac4e4], BR = [0xf6f3ec, 0xf3e6d8, 0xe8f0f2, 0xf7dfd8];
      [[34, -120, 28], [46, -126, 42], [58, -119, 32], [70, -127, 54], [82, -120, 38], [94, -127, 48], [106, -119, 30], [118, -125, 42], [131, -120, 26]].forEach(([x, z, h], k) => { const v = k % 2 === 1; T.predio(x, z, sr(8, 10), sr(7.5, 9), h, (v ? VD : BR)[k % (v ? 5 : 4)], { t: v ? 'V' : 'P', coroa: k % 4 === 1, pe: 2.4, corPe: 0xf2ede2 }); if (!v) for (let y = 6; y < h; y += 3.4) B.cx(10.4, 0.28, 1, 0xffffff, x, y, z + 5); });
      const nP = T.qtd(22); for (let k = 0; k < nP; k++) T.coqueiro(B, 30 + k * 108 / nP + sr(-2, 2), -110 + sr(-1.2, 1.2), sr(0.9, 1.25), 1);
      // casas claras com ancoradouro na ilha da esquerda e o farol na ponta
      [[-112, 0xf7c6cf], [-101, 0xfbe3b0], [-90, 0xbfe6dc]].forEach(([x, c]) => { B.em(x, 1, -113, 0, () => { B.cx(7, 3.4, 5, c, 0, 1.7, 0); B.cx(7.6, 0.3, 5.6, 0xfdfbf6, 0, 3.5, 0); B.cx(4, 2.4, 4, c, -1, 4.8, 0); B.cx(4.6, 0.3, 4.6, 0xfdfbf6, -1, 6.1, 0); B.cx(3, 1.8, 0.1, 0x35566a, 1.4, 1.6, 2.52); B.cx(2.6, 1.3, 0.1, 0x35566a, -1, 4.9, 2.02); }); B.cx(0.8, 0.25, 6, 0xb99a70, x + 4.6, 0.9, -104); });
      for (let k = 0; k < T.qtd(9); k++) T.coqueiro(B, -120 + k * 6 + sr(-1, 1), -108.6, sr(0.9, 1.2), 1);
      { const x = -70.5, z = -115; B.cil(1.3, 2, 15, 0xfbf8f2, x, 8, z, 14); [4.5, 10.5].forEach(y => B.cil(1.62 - y * 0.02, 1.72 - y * 0.02, 1.7, 0xff7f7a, x, y + 0.6, z, 14)); B.cil(1.8, 1.8, 0.35, 0x3a3f46, x, 15.6, z, 14); T.b.J.cil(0.95, 0.95, 1.7, 0, x, 16.6, z, 10); B.cone(1.5, 1.3, 0xff7f7a, x, 18.1, z, 12); T.luzes.push(x, 16.6, z + 1); }
      B.cx(74, 0.7, 3.4, 0xf2eee4, -14, 3.4, -128); for (let x = -48; x <= 22; x += 7) { B.cx(1.1, 3.6, 2.8, 0xe2dccc, x, 1.7, -128); T.luzes.push(x, 5, -126); }
      // barcos: iates parados, a lancha e o navio de passeio
      [[4, -76, 1, 0.35], [-34, -84, 1.15, 2.9], [50, -84, 1.1, 0.2], [26, -98, 1, 3.0], [-70, -78, 0.95, 0.5]].forEach(([x, z, s, r], k) => lancha(B, x, z, s, r, NEON[k % 5]));
      [[14, -88, 1.1, 0.4], [-52, -94, 1.2, 2.8], [96, -82, 1.1, 0.2]].forEach(([x, z, s, r]) => T.veleiro(B, x, z, s, r));
      T.anda(M => { M.cx(40, 4, 6.4, 0xffffff, 0, 2, 0); M.peca(new THREE.ConeGeometry(4.5, 8, 4), 0xffffff, 23.4, 2.2, 0, 0, 0, -PI / 2, 0.62, 1, 1); M.cx(40.2, 0.9, 6.5, 0x2f6fa0, 0, 0.7, 0); [[34, 5.2], [30, 7.2], [24, 9.2]].forEach(([c, y]) => { M.cx(c, 1.8, 5.6, 0xffffff, -1, y, 0); M.cx(c - 0.8, 0.8, 5.66, 0x3a6078, -1, y + 0.1, 0); }); M.cx(4, 3.2, 3, 0xff7f7a, -8, 11.4, 0, 0, 0, 0.12); M.cx(9, 0.4, 5, 0x4fd0cc, 6, 10.3, 0); }, null, -230, 240, 2.4, 0, -160, 0.1);
      T.postes(-30.6);
    }
  };

  // ---------- o fórum americano: tijolo vermelho, quatro colunas brancas e a torre do relógio ----------
  // As medidas de onde se anda são as mesmas do fórum do Brasil: escada em z 7,4..5,9, piso a 0,45 m, porta em z 2,26.
  function tribunal(B, BJ) {
    const TIJ = 0xa2503c, TIJ2 = 0x8c4232, BR = 0xf8f5ee, BR2 = 0xe6e0d4, OURO = 0xc9a15a, CZ = 0x4c5660;
    B.cx(11.6, 0.45, 10.4, BR2, 28.3, 0.22, 0.8);
    for (let k = 0; k < 3; k++) B.cx(10.4 - k * 0.3, 0.16, 0.5, BR, 28.3, 0.08 + k * 0.16, 6.95 - k * 0.42);
    [22.95, 33.65].forEach(x => { B.cx(0.7, 0.75, 1.8, TIJ2, x, 0.38, 6.4); B.cx(0.8, 0.12, 1.9, BR, x, 0.8, 6.4); B.cil(0.05, 0.05, 0.5, 0x23262b, x, 1.05, 6.4, 8); BJ.esf(0.2, 0, x, 1.45, 6.4); });
    B.cx(10.6, 5.6, 6.8, TIJ, 28.3, 3.15, -1.2); B.cx(10.8, 0.6, 7.0, BR2, 28.3, 0.74, -1.2); B.cx(10.7, 0.22, 6.9, BR, 28.3, 3.5, -1.2);
    [23.2, 33.4].forEach(x => { for (let y = 1.2; y < 5.8; y += 0.62) B.cx(0.44, 0.4, 0.44, BR2, x, y, 2.05); });
    B.cx(11, 0.34, 7.2, BR, 28.3, 5.95, -1.2); B.cx(11.4, 0.14, 7.6, BR2, 28.3, 6.18, -1.2);
    // janelas em dois andares, com venezianas escuras
    [24.5, 26.1, 30.5, 32.1].forEach(x => [2.05, 4.65].forEach(y => { BJ.cx(0.86, 1.5, 0.05, 0, x, y, 2.24); B.cx(1.0, 0.12, 0.16, BR, x, y + 0.82, 2.28); B.cx(1.1, 0.12, 0.2, BR, x, y - 0.82, 2.28); B.cx(0.05, 1.5, 0.08, BR, x, y, 2.27); B.cx(0.86, 0.05, 0.08, BR, x, y, 2.27); [-0.56, 0.56].forEach(a => B.cx(0.22, 1.5, 0.06, 0x2f4a40, x + a, y, 2.25)); }));
    [-3.4, -1.2, 1.0].forEach(z => [2.05, 4.65].forEach(y => { BJ.cx(0.05, 1.5, 0.86, 0, 22.98, y, z); B.cx(0.16, 0.12, 1.0, BR, 22.95, y + 0.82, z); B.cx(0.2, 0.12, 1.1, BR, 22.95, y - 0.82, z); }));
    // porta branca, com o arco de vidro em cima
    B.cx(2.4, 3.3, 0.12, BR, 28.3, 2.1, 2.22); B.cx(1.8, 2.7, 0.1, 0x24344e, 28.3, 1.8, 2.28); [-0.45, 0.45].forEach(a => { [1.1, 2.3].forEach(y => B.cx(0.66, 0.9, 0.02, 0x1b2840, 28.3 + a, y, 2.34)); B.cx(0.05, 0.3, 0.05, OURO, 28.3 + a * 0.2, 1.75, 2.36); });
    BJ.peca(new THREE.CylinderGeometry(0.95, 0.95, 0.06, 16, 1, false, -PI / 2, PI), 0, 28.3, 3.75, 2.26, PI / 2, 0, 0, 1, 1, 0.6);
    // varanda: quatro colunas altas e o frontão branco
    [23.9, 26.55, 30.05, 32.7].forEach(x => { B.cx(0.8, 0.2, 0.8, BR2, x, 0.55, 4.9); B.cil(0.3, 0.34, 4.1, BR, x, 2.7, 4.9, 18); B.cil(0.42, 0.3, 0.16, BR2, x, 4.76, 4.9, 18); B.cx(0.86, 0.12, 0.86, BR, x, 4.88, 4.9); });
    B.cx(11.2, 0.72, 3.5, BR, 28.3, 5.28, 3.7); B.cx(11.6, 0.14, 3.9, BR2, 28.3, 5.7, 3.75);
    { const sh = new THREE.Shape(); sh.moveTo(-5.8, 0); sh.lineTo(5.8, 0); sh.lineTo(0, 1.9); sh.closePath(); B.peca(new THREE.ExtrudeGeometry(sh, { depth: 3.7, bevelEnabled: false }), BR, 28.3, 5.76, 1.9); }
    { const a = Math.atan2(1.9, 5.8), l = Math.hypot(5.8, 1.9) + 0.35; [-1, 1].forEach(s => B.cx(l, 0.18, 4.1, CZ, 28.3 + s * 2.95, 6.78, 3.8, 0, 0, -s * a)); }
    // balança dourada no frontão
    B.cx(0.05, 0.72, 0.05, OURO, 28.3, 6.5, 5.64); B.cx(1.1, 0.05, 0.05, OURO, 28.3, 6.84, 5.64); B.cx(0.4, 0.04, 0.05, OURO, 28.3, 6.14, 5.64); [-0.5, 0.5].forEach(a => { B.cx(0.02, 0.28, 0.02, OURO, 28.3 + a, 6.69, 5.64); B.cx(0.32, 0.04, 0.06, OURO, 28.3 + a, 6.54, 5.64); });
    // telhado cinza e a torre do relógio, com a cúpula dourada
    B.peca(new THREE.CylinderGeometry(0.6, 1, 1, 4), CZ, 28.3, 6.85, -1.2, 0, PI / 4, 0, 7.6, 1.2, 5);
    B.cx(3.2, 1.8, 3.2, TIJ, 28.3, 8.1, -1.2); B.cx(3.5, 0.2, 3.5, BR, 28.3, 9.05, -1.2); B.cx(2.6, 2.3, 2.6, BR, 28.3, 10.2, -1.2); B.cx(3.0, 0.2, 3.0, BR2, 28.3, 11.4, -1.2);
    BJ.cil(0.82, 0.82, 0.1, 0, 28.3, 10.25, 0.13, 20, PI / 2); B.peca(new THREE.TorusGeometry(0.86, 0.09, 6, 22), OURO, 28.3, 10.25, 0.16); B.cx(0.07, 0.62, 0.05, 0x1b1d20, 28.3, 10.5, 0.21); B.cx(0.46, 0.07, 0.05, 0x1b1d20, 28.5, 10.25, 0.21);
    for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2; B.cil(0.09, 0.09, 1.3, BR, 28.3 + Math.cos(a) * 0.95, 12.1, -1.2 + Math.sin(a) * 0.95, 6); }
    B.cil(1.2, 1.2, 0.16, BR2, 28.3, 12.8, -1.2, 16); B.esf(1.05, OURO, 28.3, 12.85, -1.2, 1, 0.95, 1, 2); B.cil(0.03, 0.05, 1.2, OURO, 28.3, 14.3, -1.2, 5);
  }
  // mastro com a bandeira listrada
  function mastro(B) { B.cil(0.05, 0.05, 7, 0xcfcfcf, 34.4, 3.5, 6.6, 8); for (let k = 0; k < 7; k++) B.cx(1.5, 0.13, 0.02, k % 2 ? 0xf8f5ee : 0xb52a36, 35.2, 6.02 + k * 0.13, 6.6); B.cx(0.66, 0.54, 0.03, 0x2a3f78, 34.78, 6.6, 6.6); }

  // ---------- carros: táxi amarelo em Nova York e conversível em Miami (sem marca) ----------
  const GEOS = {};
  // junta o carro 3D (quando já carregou) com as peças extras num desenho só
  function juntar(a, extra) {
    const l = [a, extra], o = new THREE.BufferGeometry();
    ['position', 'normal', 'color'].forEach(k => { const n = l.reduce((s, g) => s + g.attributes[k].count, 0), v = new Float32Array(n * 3); let p = 0; l.forEach(g => { v.set(g.attributes[k].array, p); p += g.attributes[k].array.length; }); o.setAttribute(k, new THREE.BufferAttribute(v, 3)); });
    o.computeBoundingSphere(); return o;
  }
  const rodas = B => [[-1.25, -0.8], [1.25, -0.8], [-1.25, 0.8], [1.25, 0.8]].forEach(([a, c]) => { B.cil(0.32, 0.32, 0.22, 0x1a1a1a, a, 0.32, c, 14, PI / 2); B.cil(0.17, 0.17, 0.24, 0xc8ccd0, a, 0.32, c, 10, PI / 2); });
  const luzesCarro = B => [-0.58, 0.58].forEach(c => { B.cx(0.05, 0.15, 0.32, 0xfff3c4, 1.96, 0.62, c); B.cx(0.05, 0.13, 0.3, 0xb02020, -1.96, 0.64, c); });
  function geoTaxi() {
    const base = typeof VISUAL !== 'undefined' && VISUAL.geoVeic && VISUAL.geoVeic('carro-sedan', 0xf2b411), k = base ? 'taxi3d' : 'taxi';
    if (GEOS[k]) return GEOS[k];
    const B = Bloco(); let topo = 1.4, lado = 0.86;
    if (base) { base.computeBoundingBox(); topo = base.boundingBox.max.y; lado = base.boundingBox.max.z; }
    else { B.cx(3.9, 0.55, 1.7, 0xf2b411, 0, 0.55, 0); B.cx(3.7, 0.2, 1.66, 0xc48e08, 0, 0.27, 0); B.cx(2.1, 0.55, 1.5, 0xf2b411, -0.25, 1.1, 0); B.cx(2.14, 0.44, 1.54, 0x2c3a46, -0.25, 1.1, 0); rodas(B); luzesCarro(B); }
    B.cx(0.34, 0.2, 0.78, 0xfff6d8, -0.2, topo + 0.08, 0); B.cx(0.38, 0.05, 0.84, 0x23262b, -0.2, topo, 0);
    if (!base) for (let q = 0; q < 10; q++) [-1, 1].forEach(l => B.cx(0.17, 0.1, 0.02, q % 2 ? 0x1b1d20 : 0xffffff, -0.85 + q * 0.17, 0.72, l * lado)); // faixa xadrez
    return (GEOS[k] = base ? juntar(base, B.geo()) : B.geo());
  }
  function geoConversivel(cor) {
    const k = 'conv' + cor; if (GEOS[k]) return GEOS[k];
    const B = Bloco(), esc = new THREE.Color(cor).offsetHSL(0, 0, -0.1).getHex(), COURO = 0xf0e2cc;
    B.cx(4.0, 0.42, 1.7, cor, 0, 0.56, 0); B.cx(3.8, 0.2, 1.62, esc, 0, 0.28, 0); B.cx(1.35, 0.14, 1.6, cor, 1.2, 0.82, 0); B.cx(0.95, 0.16, 1.6, cor, -1.45, 0.83, 0);
    B.cx(1.7, 0.1, 1.4, 0x3a2c24, -0.2, 0.78, 0); [-0.75, 0.75].forEach(c => B.cx(1.7, 0.18, 0.12, cor, -0.2, 0.86, c * 1.05));
    [[0.0, 0.36], [0.0, -0.36]].forEach(([a, c]) => { B.cx(0.5, 0.14, 0.52, COURO, a, 0.88, c); B.cx(0.14, 0.52, 0.52, COURO, a - 0.28, 1.1, c, 0, 0, 0.15); }); B.cx(0.45, 0.14, 1.3, COURO, -0.78, 0.88, 0); B.cx(0.12, 0.44, 1.3, COURO, -1.02, 1.05, 0, 0, 0, 0.15);
    B.cx(0.05, 0.46, 1.4, 0x9cc0d0, 0.62, 1.08, 0, 0, 0, 0.42); B.cx(0.07, 0.05, 1.46, 0xe6e8ea, 0.52, 1.3, 0); B.cx(0.06, 0.06, 1.5, 0xd8dce0, 1.98, 0.42, 0); B.cx(0.06, 0.06, 1.5, 0xd8dce0, -1.98, 0.42, 0);
    rodas(B); luzesCarro(B); return (GEOS[k] = B.geo());
  }
  const CARROS_PAIS = {
    novayork: { cores: [0x30343a, 0xc8c8c8, 0x2c4a6e, 0xf0f0ee, 0x6a1c20, 0x4a5058], ch: 0.55, tipico: () => geoTaxi() },
    miami: { cores: [0xffffff, 0x8fd8d4, 0xf6b8c4, 0xe8eef0, 0x3a7fb0, 0xf2d48a], ch: 0.42, tipico: () => geoConversivel(sorteia([0xff7f9a, 0x4fc8c4, 0xe2403a, 0xf6f4ee, 0xffb84a])) }
  };
  const cidadeAgora = () => filialAgora() ? 'miami' : 'novayork';
  // o carro da rua: às vezes o típico da cidade; senão, o carro comum na cor sorteada
  const carro = cor => { const c = CARROS_PAIS[cidadeAgora()]; return Math.random() < c.ch ? c.tipico() : (typeof VISUAL !== 'undefined' && VISUAL.geoCarro(cor)) || null; };

  // ---------- gente: roupas de trabalho e de rua (sem fantasia); tons de pele e cabelo bem variados ----------
  const GENTE = {
    peles: [0xf1c9a5, 0xd9a57b, 0xa8714a, 0x7a4a2c, 0xe8b894, 0x5a3620, 0xf4d6bc, 0xc48a5c],
    cabelos: [0x2b1d14, 0x111111, 0x6b4423, 0xb98a4b, 0x555555, 0xd8b878, 0x8a3a1e, 0xb8b4ac],
    // outono: casacos e malhas
    novayork: { roupas: [0x2a3344, 0x6a3a30, 0x8a7a5a, 0x3f4a42, 0xb08a4a, 0x4a4a52, 0x7a2434, 0xc8bfae, 0x24405e, 0x5d4f6a], calcas: [0x23262b, 0x2a3a5a, 0x3b3b3b, 0x4a4036, 0x24344e], est: { camisa: 0x3a5a7a, calca: 0x3a3f48 }, cor: { camisa: 0x23262e, calca: 0x1c1f24, gravata: 0x2a5a8a } },
    // calor: linho e cores claras
    miami: { roupas: [0xf4f1ea, 0xf6c0a8, 0x9adcd4, 0xf7dc9a, 0xb8d4f0, 0xf2a8b8, 0xd8c8f0, 0xe8e0cc, 0x5fb0b8, 0xffffff], calcas: [0xe6dcc4, 0xc8b48a, 0x8fa8c0, 0xf0ece2, 0x4a6a8a], est: { camisa: 0x4fb8b4, calca: 0xe0d4b8 }, cor: { camisa: 0xc8b898, calca: 0xc0ae8c, gravata: 0x2a8a9a } }
  };

  const looks = {}; ['novayork', 'miami'].forEach(c => { const g = GENTE[c]; looks[c] = g.roupas.flatMap((r, k) => [0, 1, 2].map(q => ({ camisa: r, calca: g.calcas[(k + q * 2) % g.calcas.length], pele: GENTE.peles[(k * 3 + q * 5) % 8], cabelo: GENTE.cabelos[(k * 5 + q * 3) % 8] }))); });

  // ---------- a regra do país: o júri ----------
  // Uma parte das sentenças vai a júri de 12 pessoas; o honorário vai de min (nenhum voto) a max (12 votos).
  // Nunca paga menos do que a sentença comum. Com o jogo fechado não conta (como o elétrico de Portugal).
  const JURI = { ch: 0.12, min: 1, max: 3, voto: 0.6 };
  function juri() {                                  // { votos, x } ou null (a maioria das sentenças não vai a júri)
    if (Math.random() >= JURI.ch) return null;
    let v = 0; for (let k = 0; k < 12; k++) if (Math.random() < JURI.voto) v++;
    return { votos: v, x: JURI.min + (JURI.max - JURI.min) * v / 12 };
  }
  const juriMedio = () => 1 + JURI.ch * ((JURI.max - JURI.min) * JURI.voto + JURI.min - 1);

  ['novayork', 'miami'].forEach(k => CENARIO.registrar(k, () => MAPAS[k]));
  return { tribunal, mastro, carro, looks, cidadeAgora, CARROS: CARROS_PAIS, juri, juriMedio, JURI };
})();

// ---------- os dados do país ----------
PAISES.us = {
  nome: 'Estados Unidos', para: 'os Estados Unidos', de: 'nos Estados Unidos', em: 'nos Estados Unidos', lon: -80, lat: 39,
  bandeira: PAISES.us.bandeira,
  resumo: 'Nova York e Miami · dólar (US$)', moeda: 'US$',
  ganho: 1e9, vezes: '1 bilhão de vezes',
  // RITMO dos Estados Unidos. Uma casa por cidade: Nova York, Miami. Medido por simulação (nota da 2.7).
  valor: [1, 2], precos: [7, 45], obra: [3.5, 5], areas: [7, 8], caixa: 100,
  cidades: ['Nova York', 'Miami'], mapas: ['novayork', 'miami'],
  // abre no meio do Porto, e não no fim: tempos medidos na nota "2.7 - preparo e como juntar"
  precisa: { pais: 'pt', filial: 1, andar: 3, texto: 'Construa o 3º andar no Porto' },
  // sem "cada": a regra não é de tempos em tempos; o júri é sorteado a cada sentença (sentenca(), em js/jogo.js)
  regra: { nome: 'O júri', icone: '⚖️', curto: 'Júri', frase: 'uma parte das sentenças vai a júri, e cada voto a seu favor aumenta os honorários, até 3×.' },
  juri: () => EUA.juri(),
  recursos: { r2: 'Apelação', t2: 'Corte de Apelação', a2: 'à', r3: 'Pedido de revisão', t3: 'Suprema Corte', a3: 'à' },
  missaoDe: 'Missão nos Estados Unidos',
  missoes: [
    { t: 'Ganhe a primeira sentença nos Estados Unidos', p: s => [s.life > 0 ? 1 : 0, 1], alvo: { k: 'forum' } },
    { t: 'Receba 5 sentenças decididas pelo júri', p: s => [s.cont.regra_us || 0, 5], alvo: { k: 'forum' } },
    { t: 'Construa o 4º andar em Nova York', p: s => [s.filial ? 4 : s.n - 1, 4], alvo: { k: 'abrir' } },
    { t: 'Convença pelo menos 9 jurados num caso especial', p: s => [s.cont.juri9 || 0, 1] },
    { t: 'Abra o escritório de Miami', p: s => [s.filial, 1], alvo: { k: 'filial' } },
    { t: 'Construa o 7º andar em Miami', p: s => [s.filial ? s.n - 1 : 0, 7], alvo: { k: 'abrir' } }
  ],
  personagem: 'naomi',
  chegada: [
    ['naomi', 'Você deve ser {voce}! Que bom que chegou a Nova York. Eu sou a Naomi Brooks. Aprendi português com a minha avó, que é de Minas.', 'rua'],
    ['eu', 'Muito prazer, Naomi! Quantos prédios altos. Por onde eu começo?'],
    ['naomi', 'Por uma sala e uma recepção, como sempre. Aqui tudo é em dólar e vale muito mais. Os preços também!', 'perto'],
    ['naomi', 'E tem o júri: gente comum, sorteada, que ouve o caso e vota. Quanto mais votos a seu favor, maiores os honorários.', 'forum'],
    ['naomi', 'Nos casos especiais, é você quem convence os doze. Pronto para o primeiro?', 'forum']
  ],
  novaCidade: 'Naomi: Miami! Trouxe protetor solar e três caixas de processos. Aqui o prédio vai até o 7º andar.',
  get looks() { return EUA.looks[EUA.cidadeAgora()]; },
  get carros() { return { cores: EUA.CARROS[EUA.cidadeAgora()].cores, geo: EUA.carro }; },
  forum: { placa: 'COURTHOUSE · TRIBUNAL', y: 5.28, z: 5.47, fundo: '#f8f5ee', letra: '#24344e', desenho: (B, BJ) => EUA.tribunal(B, BJ) },
  mastro: B => EUA.mastro(B)
};
HIST.PERS.naomi = { n: 'Naomi Brooks', c: 'advogada de júri', svg: () => HIST.rosto({ fundo: '#24344e', pele: '#8a5a3c', sombra: '#77492f', cab: '#1a1210', est: 'cacheado', roupa: '#7d1d35', gola: '#f6f1e4', brinco: 1, oculos: '#c9a227', cora: false }) };
CONQ.push(
  { k: 'us1', g: 'us_regra', a: 1, pr: 5, n: 'Primeiro júri', d: 'Receba 1 sentença decidida pelo júri, nos Estados Unidos.' },
  { k: 'us2', g: 'us_regra', a: 100, pr: 25, n: 'Convence qualquer um', d: 'Receba 100 sentenças decididas pelo júri.' },
  { k: 'us3', g: 'us_andar0', a: 6, pr: 40, n: 'A cidade que não dorme', d: 'Construa o 6º andar em Nova York.' },
  { k: 'us4', g: 'us_filial', a: 1, pr: 40, n: 'Sol e processos', d: 'Abra o escritório de Miami.' },
  { k: 'us5', g: 'us_andar1', a: 7, pr: 60, n: 'Estados Unidos completo', d: 'Construa os 7 andares em Miami.' },
  { k: 'us6', g: 'juri12', a: 1, pr: 30, n: 'Unanimidade', d: 'Num caso especial, convença os 12 jurados.' }
);
window.EUA = EUA;
