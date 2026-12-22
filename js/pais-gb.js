// Idle Advocacia 2.8 — Inglaterra: Londres. Segue o modelo de js/pais-us.js (explicação em js/paises.js).
// Tudo o que é do país está neste arquivo. Tudo inventado e desenhado em código: monumentos simplificados e sem
// nome escrito, nenhuma marca, empresa ou pessoa real. O Direito aqui é brincadeira do jogo, não é informação.
const INGLATERRA = (() => {
  let T; const PI = Math.PI;
  const TIJ = [0x9a5a44, 0x8a4a3a, 0xa8705a, 0xb58a62, 0x7d4636, 0xc2a07a], PORTAS = [0x1f3a5a, 0x7a1f2a, 0x1f4a38, 0x23262b, 0xc9a227, 0x5a3a6a], PLAT = [0x5f7f4a, 0x6b8a4c, 0x587a43];

  // ---------- 1. o mapa ----------
  // casa de tijolo com o térreo branco, porta colorida, degraus e chaminés
  function casaTijolo(x, z, w, andares, cor) {
    const B = T.b.B, h = andares * 3.1, d = 8, BR = 0xf4f0e6;
    T.b.C.cx(w, h, d, cor, x, h / 2, z, 0, 0, 0, [Math.max(1, Math.round(w / 3.2)), andares]);
    B.cx(w + 0.04, 0.5, d + 0.1, BR, x, 3.1, z); B.cx(w + 0.2, 0.3, d + 0.4, BR, x, h, z); B.cx(w * 0.96, 1.5, d * 0.8, 0x4a4f58, x, h + 0.7, z);
    const px = x - w * 0.26; B.cx(1.7, 2.9, 0.16, BR, px, 1.45, z + d / 2 + 0.05); B.cx(1.1, 2.2, 0.2, T.um(PORTAS), px, 1.35, z + d / 2 + 0.08); B.cx(1.9, 0.24, 1.1, 0xd8d2c4, px, 0.12, z + d / 2 + 0.6);
    B.cx(1.7, 1.7, 1.2, 0x8a4f3c, x + w * 0.36, h + 1.9, z - 1); [-0.45, 0, 0.45].forEach(a => B.cil(0.16, 0.2, 0.7, 0xb5653f, x + w * 0.36 + a, h + 3.1, z - 1, 6));
    for (let k = 0; k < 6; k++) B.cx(0.06, 0.95, 0.06, 0x23262b, x + w * (0.02 + k * 0.08), 0.5, z + d / 2 + 1.1); B.cx(w * 0.44, 0.07, 0.07, 0x23262b, x + w * 0.22, 0.95, z + d / 2 + 1.1);
  }
  // cabine de telefone vermelha e caixa de correio (sem nada escrito)
  function cabine(S, x, z) { S.cx(1.0, 0.18, 1.0, 0x23262b, x, 0.09, z); [-0.42, 0.42].forEach(a => [-0.42, 0.42].forEach(c => S.cx(0.14, 2.1, 0.14, 0xc22a26, x + a, 1.2, z + c))); S.cx(0.78, 1.9, 0.78, 0x5a7a88, x, 1.15, z); [0.7, 1.2, 1.7].forEach(y => S.cx(0.9, 0.05, 0.9, 0xc22a26, x, y, z)); [-0.18, 0.18].forEach(a => { S.cx(0.05, 1.9, 0.86, 0xc22a26, x + a, 1.15, z); S.cx(0.86, 1.9, 0.05, 0xc22a26, x, 1.15, z + a); }); S.cx(1.02, 0.34, 1.02, 0xc22a26, x, 2.35, z); S.cx(0.7, 0.14, 0.04, 0xf4f0e6, x, 2.35, z + 0.52); S.esf(0.5, 0xc22a26, x, 2.5, z, 1, 0.45, 1); }
  const correio = (S, x, z) => { S.cil(0.34, 0.36, 0.16, 0x23262b, x, 0.08, z, 12); S.cil(0.3, 0.3, 1.25, 0xc22a26, x, 0.75, z, 12); S.cil(0.37, 0.37, 0.12, 0xc22a26, x, 1.42, z, 12); S.esf(0.33, 0xc22a26, x, 1.46, z, 1, 0.4, 1); S.cx(0.3, 0.06, 0.04, 0x23262b, x, 1.15, z + 0.29); };
  // a torre do relógio, com o palácio comprido à beira do rio
  function palacio(x, z) {
    const B = T.b.B, J = T.b.J, PE = 0xd2b98a, PE2 = 0xbfa474, TEL = 0x59616a, OU = 0xd8ae4a;
    B.cx(5.6, 24, 5.6, PE, x, 12, z); B.cx(6.6, 1.2, 6.6, PE2, x, 0.6, z);
    for (let k = -2; k <= 2; k++) { B.cx(0.34, 23, 0.3, PE2, x + k * 1.25, 12, z + 2.85); B.cx(0.3, 23, 0.34, PE2, x - 2.85, 12, z + k * 1.25); B.cx(0.3, 23, 0.34, PE2, x + 2.85, 12, z + k * 1.25); }
    [6, 12, 18].forEach(y => B.cx(5.9, 0.35, 5.9, PE2, x, y, z));
    for (let k = -2; k < 2; k++) [4, 9, 15, 20].forEach(y => J.cx(0.42, 2.4, 0.1, 0, x + (k + 0.5) * 1.25, y, z + 2.83));
    B.cx(6.8, 6.4, 6.8, PE, x, 26.4, z); B.cx(7.3, 0.4, 7.3, OU, x, 23.3, z); B.cx(7.3, 0.4, 7.3, OU, x, 29.7, z);
    J.cil(2.55, 2.55, 0.14, 0, x, 26.5, z + 3.42, 26, PI / 2); B.peca(new THREE.TorusGeometry(2.65, 0.2, 6, 28), OU, x, 26.5, z + 3.5); B.cil(2.35, 2.35, 0.1, 0xf6f1e0, x, 26.5, z + 3.47, 26, PI / 2);
    for (let k = 0; k < 12; k++) { const a = k * PI / 6; B.cx(0.14, 0.42, 0.06, 0x23262b, x + Math.sin(a) * 2.0, 26.5 + Math.cos(a) * 2.0, z + 3.55, 0, 0, -a); }
    B.cx(0.2, 1.9, 0.08, 0x23262b, x, 27.35, z + 3.58); B.cx(0.24, 1.3, 0.08, 0x23262b, x + 0.55, 26.2, z + 3.58, 0, 0, 1.2);
    [-1, 1].forEach(l => { J.cil(2.5, 2.5, 0.12, 0, x + l * 3.42, 26.5, z, 22, 0, PI / 2); });
    B.cx(6.2, 2.6, 6.2, PE2, x, 31.1, z); for (let k = -2; k <= 2; k++) B.cx(0.5, 2.2, 6.4, 0x4a4234, x + k * 1.15, 31.1, z);
    B.peca(new THREE.ConeGeometry(4.6, 5.4, 4), TEL, x, 35.1, z, 0, PI / 4, 0); B.cil(0.5, 0.8, 1.2, OU, x, 37.6, z, 6); B.cone(0.5, 2.6, TEL, x, 39.4, z, 6); [-1, 1].forEach(a => [-1, 1].forEach(c => B.cone(0.45, 2.6, OU, x + a * 3.1, 31.2, z + c * 3.1, 4)));
    T.luzes.push(x, 26.5, z + 4.4); T.luzes.push(x, 33, z + 3.6);
    // corpo comprido, com contrafortes, pináculos e duas fileiras de janelas altas
    const c = 52, cx = x + 5 + c / 2; B.cx(c, 10.5, 9, PE, cx, 5.25, z); B.cx(c + 0.5, 0.4, 9.5, PE2, cx, 10.6, z); T.telhado(B, cx, 10.7, z, c, 3.4, 9, TEL);
    for (let k = 0; k <= 26; k++) { const a = x + 5 + k * 2; B.cx(0.42, 11.6, 0.6, PE2, a, 5.8, z + 4.7); B.cone(0.34, 1.7, PE2, a, 12.4, z + 4.7, 4); if (k < 26) [2.7, 7.4].forEach(y => J.cx(0.95, 2.7, 0.1, 0, a + 1, y, z + 4.52)); }
    [x + 20, x + 38].forEach(a => { B.cx(4, 16, 5, PE, a, 8, z + 1.2); [-1.8, 1.8].forEach(q => B.cone(0.5, 3, PE2, a + q, 17.4, z + 3.4, 4)); });
    const f = x + 5 + c + 3.4; B.cx(7.6, 21, 7.6, PE, f, 10.5, z); [-3.6, 3.6].forEach(a => [-3.6, 3.6].forEach(q => { B.cx(1.2, 22.5, 1.2, PE2, f + a, 11.2, z + q); B.cone(0.9, 3.2, TEL, f + a, 24, z + q, 6); })); [5, 11.5, 17].forEach(y => [-1.6, 1.6].forEach(a => J.cx(1.3, 4, 0.1, 0, f + a, y, z + 3.84))); T.luzes.push(f, 15, z + 5);
    for (let k = 0; k < 6; k++) T.luzes.push(x + 9 + k * 9, 3, z + 6);
  }
  // a roda gigante branca, com cabines de vidro
  function roda(x, z, r) {
    const B = T.b.B, y = r + 2.2, BR = 0xf4f6f8, n = 24;
    B.peca(new THREE.TorusGeometry(r, 0.22, 5, 48), BR, x, y, z); B.peca(new THREE.TorusGeometry(r - 0.9, 0.12, 4, 40), BR, x, y, z);
    for (let k = 0; k < n; k++) { const a = k / n * PI * 2; B.cx(r - 0.4, 0.06, 0.06, 0xd4dade, x + Math.cos(a) * r / 2, y + Math.sin(a) * r / 2, z, 0, 0, a); T.b.J.esf(0.62, 0, x + Math.cos(a) * (r + 0.8), y + Math.sin(a) * (r + 0.8), z, 1.25, 0.85, 0.85, 1); }
    B.cil(0.8, 0.8, 2.4, BR, x, y, z, 12, PI / 2); [-1, 1].forEach(l => { const c = Math.hypot(y, 6.5); B.cil(0.34, 0.5, c, BR, x + l * 3.25, y / 2, z - 1.6, 8, 0, l * Math.atan2(6.5, y)); }); B.cx(16, 0.8, 5, 0xc8ccd0, x, 0.4, z);
    for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2; T.luzes.push(x + Math.cos(a) * r, y + Math.sin(a) * r, z + 1); }
  }
  // a ponte de duas torres, que atravessa o mapa pela esquerda
  function ponte(z) {
    const B = T.b.B, J = T.b.J, PE = 0xcfc2a4, PE2 = 0xb8a988, AZ = 0x4f93bd, tab = 6, t = [-112, -84];
    B.cx(200, 0.8, 5, 0x6a727a, -143, tab, z); [-2.5, 2.5].forEach(d => { B.cx(200, 0.9, 0.2, AZ, -143, tab + 0.8, z + d); B.cx(200, 0.12, 0.26, 0xf4f6f8, -143, tab + 1.25, z + d); });
    t.forEach(x => {
      B.cx(9, 4, 9.5, PE2, x, 1.2, z); B.cx(6, 18, 6.6, PE, x, 11, z); [[-3, -3.3], [-3, 3.3], [3, -3.3], [3, 3.3]].forEach(([a, c]) => { B.cil(0.85, 0.95, 21.5, PE2, x + a, 11.5, z + c, 8); B.cone(1.1, 3.4, 0x5c6670, x + a, 23.8, z + c, 8); });
      [9.4, 14.6].forEach(y => { B.cx(6.4, 0.35, 7, PE2, x, y + 2.2, z); [-1.4, 0, 1.4].forEach(a => J.cx(0.75, 2.3, 0.1, 0, x + a, y, z + 3.34)); }); B.peca(new THREE.ConeGeometry(4.4, 6, 4), 0x5c6670, x, 23, z, 0, PI / 4, 0); B.cil(0.05, 0.1, 2, 0xd8ae4a, x, 26.8, z, 5); T.luzes.push(x, 19, z + 4);
    });
    [-1.7, 1.7].forEach(d => { B.cx(28, 0.4, 0.8, AZ, -98, 16.4, z + d); B.cx(28, 0.4, 0.8, 0xf4f6f8, -98, 18.2, z + d); for (let x = -109; x < -86; x += 2) { B.cx(0.16, 2.3, 0.2, AZ, x, 17.3, z + d, 0, 0, 0.75); B.cx(0.16, 2.3, 0.2, AZ, x, 17.3, z + d, 0, 0, -0.75); } });
    const cabo = (xa, ya, xc, yc) => { const n = 9; for (let k = 0; k < n; k++) { const f = q => ya + (yc - ya) * q - 3.2 * 4 * q * (1 - q) * 0.8, x1 = xa + (xc - xa) * k / n, x2 = xa + (xc - xa) * (k + 1) / n, y1 = f(k / n), y2 = f((k + 1) / n); [-2.5, 2.5].forEach(d => { B.cx(Math.hypot(x2 - x1, y2 - y1) + 0.1, 0.42, 0.34, AZ, (x1 + x2) / 2, (y1 + y2) / 2, z + d, 0, 0, Math.atan2(y2 - y1, x2 - x1)); if (y2 > tab + 1.4) B.cx(0.12, y2 - tab, 0.12, 0xf4f6f8, x2, (y2 + tab) / 2, z + d); }); } };
    cabo(-154, tab + 1.4, -115, 17.5); cabo(-81, 17.5, -46, tab + 1.4); [-154, -46].forEach(x => B.cx(3, 9, 7, PE, x, 4.5, z)); for (let x = -200; x < -48; x += 13) T.luzes.push(x, tab + 2, z + 2.8);
  }
  CENARIO.registrar('londres', f => { T = f; return {
    ceu: 0xbdd0de, forca: 0.55, neblina: [120, 420], tarde: 0xffb890,
    f() {
      const b = T.b, B = b.B, sr = T.sr;
      T.terreno('grama', 0xdfeccc); T.ruaFundo(-24); T.avenida(-26.5, 6, 0xd4cfc4);
      T.calcadas((S, x, z, s, t, k) => T.arv(S, x, z, s, PLAT[k % 3]));
      cabine(b.S, -9.5, 17.9); cabine(b.S, -8.1, 17.9); correio(b.S, 41.2, 17.9); cabine(b.S, 47, 17.9);
      // ponto do ônibus, do outro lado da avenida
      b.S.cil(0.05, 0.05, 2.6, 0x3a3f46, -21, 1.3, 17.6, 6); b.S.cil(0.34, 0.34, 0.07, 0xc22a26, -21, 2.6, 17.6, 18, PI / 2); b.S.cx(0.8, 0.16, 0.09, 0x24407a, -21, 2.6, 17.6); b.S.cx(3, 0.1, 0.5, 0x7a5c3c, -23.6, 0.5, 18.2); [-24.7, -22.5].forEach(x => b.S.cx(0.1, 0.5, 0.4, 0x3a3f46, x, 0.25, 18.2));
      // beira do rio: calçadão de pedra, mureta, plátanos e postes de globo
      T.faixa(-300, 310, -44, -31.2, 0xd8d2c4, 0.0); B.cx(620, 1.1, 0.7, 0xc2bbac, 5, 0.35, -44.2); T.agua(-44.6, -112, 0x8aa8ac, 0x54808e);
      for (let x = -126; x < 134; x += 9) if (Math.abs(x - 20.7) > 4) T.arv(B, x, -39.5 + sr(-0.6, 0.6), 1.35, T.um(PLAT), 0);
      for (let x = -121; x < 134; x += 18) { B.cil(0.1, 0.16, 3.4, 0x23262b, x, 2.4, -43.8, 6); B.esf(0.42, 0xfff6e0, x, 4.4, -43.8); T.luzes.push(x, 4.4, -43.6); }
      [[-60, -36.4], [-24, -36.4], [30, -36.4], [66, -36.4]].forEach(([x, z]) => { B.cx(2.6, 0.12, 0.6, 0x5a4632, x, 0.55, z); B.cx(2.6, 0.6, 0.1, 0x5a4632, x, 0.95, z - 0.28); });
      // a outra margem
      T.faixa(-300, 310, -330, -112, 0x93a07a, 0.0); T.faixa(-300, 310, -118, -112, 0xd0cabb, 0.05); B.cx(620, 1.3, 0.8, 0xb8b09f, 5, 0.3, -112);
      palacio(39, -122); roda(-30, -116, 14.5); ponte(-80);
      // cais de pedra onde a ponte chega, com árvores
      T.faixa(-49, -39, -88, -44, 0xcfc8b8, 0.1); B.cx(10.6, 0.9, 45, 0xb8b09f, -44, -0.2, -66); [[-46, -52], [-41.5, -60], [-46, -68], [-41.5, -76]].forEach(([x, z]) => T.arv(B, x, z, 1.2, T.um(PLAT), 0));
      // catedral de cúpula
      { const x = -72, z = -136, P = 0xe2dccb, P2 = 0xcfc7b2; B.cx(30, 10, 14, P, x, 5, z); B.cx(30.6, 0.5, 14.6, P2, x, 10, z); [-1, 1].forEach(l => { B.cx(5, 17, 5, P, x + l * 14, 8.5, z + 6); B.cil(1.9, 2.2, 3.6, P, x + l * 14, 18.8, z + 6, 10); B.esf(1.9, 0x8f9aa0, x + l * 14, 20.8, z + 6, 1, 1.1, 1); B.cone(0.4, 2, 0xd8ae4a, x + l * 14, 23.6, z + 6, 6); b.J.cx(1.4, 3, 0.1, 0, x + l * 14, 12.5, z + 8.52); });
        B.cx(14, 1, 2.4, P2, x, 11, z + 7.6); T.telhado(B, x, 11.4, z + 7.6, 14, 3.2, 2.4, P, true); for (let k = 0; k < 6; k++) B.cil(0.55, 0.62, 9.6, 0xf2eee2, x - 5.5 + k * 2.2, 5.2, z + 8.6, 10);
        B.cil(6.6, 7, 6, P, x, 14, z, 22); for (let k = 0; k < 16; k++) { const a = k / 16 * PI * 2; B.cil(0.3, 0.3, 5, 0xf2eee2, x + Math.cos(a) * 7.3, 14, z + Math.sin(a) * 7.3, 6); } B.cil(7.8, 7.8, 0.5, P2, x, 17, z, 22); B.esf(6.7, 0x8f9aa0, x, 17.4, z, 1, 1.12, 1, 2); B.cil(1.3, 1.5, 3, P, x, 25.8, z, 10); B.esf(1.3, 0x8f9aa0, x, 27.4, z); B.cone(0.3, 2.6, 0xd8ae4a, x, 29.4, z, 6); T.luzes.push(x, 18, z + 8); }
      // prédios altos de vidro: a agulha, a torre arredondada e os vizinhos
      { const x = 6, z = -158, V = b.V; V.peca(new THREE.CylinderGeometry(0.5, 8.5, 46, 4, 1), 0xa4c2d2, x, 23, z, 0, PI / 4, 0, 1, 1, 1, [5, 7]); [-1, 1].forEach(l => B.cx(0.25, 47, 0.25, 0xe4eef2, x + l * 3.1, 23.2, z + 3, 0.128, 0, l * 0.128)); T.luzes.push(x, 46, z); }
      { const x = 27, z = -166, pts = [[0, 0], [5.4, 0], [6.6, 8], [6.8, 16], [5.8, 25], [3.8, 32], [1.4, 36], [0, 37]].map(([a, c]) => new THREE.Vector2(a, c)); b.V.peca(new THREE.LatheGeometry(pts, 22), 0x86a8b0, x, 0, z, 0, 0, 0, 1, 1, 1, [8, 6]); }
      [[-14, -160, 12, 34, 0x86a6ba], [-32, -168, 13, 26, 0x9ab4c0], [-50, -160, 11, 22, 0x7f9cae], [46, -170, 12, 30, 0x90aebc], [62, -164, 13, 24, 0x7896a8], [80, -172, 12, 34, 0x9cb8c4], [98, -164, 13, 22, 0x86a0b0], [116, -170, 12, 28, 0x92aab6], [-98, -166, 13, 24, 0x8aa4b2], [-118, -170, 12, 30, 0x7e9aac]].forEach(([x, z, w, h, c], k) => T.predio(x, z, w, 11, h, c, { t: 'V', coroa: k % 4 === 0, corPe: 0x59636c }));
      [[-128, -128], [-114, -132], [-52, -128], [-14, -126], [0, -128], [14, -127], [118, -126], [132, -130]].forEach(([x, z], k) => T.predio(x, z, sr(11, 13), 10, sr(9, 14), [0xb58a62, 0xa8705a, 0xc8bca8, 0x9a6a54][k % 4], {}));
      T.mata(B, -150, 160, -119, -115, 40, PLAT, 1.1, 1.8);
      // fileiras de casas de tijolo dos dois lados e um parque com lago
      for (let x = -128, k = 0; x < -60; x += 7.05, k++) casaTijolo(x + 3.5, -14, 7, 3 + (k % 3 === 1 ? 1 : 0), TIJ[k % 6]);
      for (let x = 40, k = 0; x < 116; x += 7.05, k++) casaTijolo(x + 3.5, -15, 7, 3 + (k % 4 === 2 ? 1 : 0), TIJ[(k + 2) % 6]);
      // na frente, do outro lado da avenida: parque baixo com caminho, lago e cisnes
      T.faixa(-260, 270, 20.6, 62, 0x86b062, -0.03); T.faixa(-260, 270, 25, 27, 0xdcd2b8, -0.01); T.lago(64, 36, 13, 5, 0x8fb8b0, 0x4f8a90, 0xb9c08a, 0.02);
      [[58, 36], [61, 38], [69, 35]].forEach(([x, z]) => { B.esf(0.5, 0xffffff, x, 0.35, z, 1.4, 0.7, 0.8); B.cil(0.08, 0.12, 0.9, 0xffffff, x + 0.6, 0.85, z, 6, 0, -0.2); B.esf(0.16, 0xffffff, x + 0.72, 1.35, z); B.cx(0.2, 0.07, 0.07, 0xe08a2c, x + 0.93, 1.32, z); });
      [[-52, 31], [-34, 34], [44, 33], [80, 32], [94, 35]].forEach(([x, z], k) => T.arv(B, x, z, 1.25, PLAT[k % 3], 0)); for (let k = 0; k < T.qtd(60); k++) B.esf(sr(0.12, 0.2), T.um([0xf2d24a, 0xf4f0e6, 0xd98ab0]), sr(-70, 100), 0.12, sr(22, 24.5), 1, 1, 1, 0);
      // barcos no rio e trânsito na avenida do fundo
      T.anda(M => { T.casco(M, 17, 4, 1.8, 0x24405e); M.cx(13, 1.5, 3.6, 0xf4f4f0, -1, 2, 0); M.cx(13.1, 0.8, 3.66, 0x2f4656, -1, 2.1, 0); M.cx(12, 0.18, 3.9, 0xf4f4f0, -1, 2.9, 0); for (let k = 0; k < 6; k++) M.cx(1, 0.5, 2.6, 0xc22a26, -6 + k * 1.9, 3.3, 0); }, null, -36, 200, 3.4, 0, -62, 0.06);
      T.anda(M => { M.cx(20, 1.6, 4.4, 0x3a3f46, 0, 0.6, 0); M.cx(13, 1.2, 3.6, 0x8a5a3a, -2, 1.8, 0); M.cx(3, 2.4, 3.2, 0xe2dccb, 7.4, 2.4, 0); M.cx(3.06, 0.8, 3.26, 0x2f4656, 7.4, 2.9, 0); }, null, -38, 210, 2.2, 0, -100, 0.05);
      const poe = (M, g, x) => M.em(x, 0, 0, 0, g);
      T.anda(M => { poe(M, () => onibus(M), -14); poe(M, () => taxi(M), -4); poe(M, () => taxi(M), 9); poe(M, () => onibus(M), 20); }, null, -170, 180, 6.5, 0, -25);
      T.anda(M => { poe(M, () => taxi(M), -10); poe(M, () => onibus(M), 6); }, null, -170, 180, 5.4, 0, -28.2);
      T.postes(-22.6, 18);
    }
  }; });

  // ---------- 2. o tribunal: pedra clara, arcos pontudos, contrafortes, torrinhas e a rosácea ----------
  // As medidas de onde se anda são as mesmas do fórum do Brasil: escada em z 7,4..5,9, piso a 0,45 m, porta em z 2,26.
  const arco = (s, x, r, y) => { s.moveTo(x - r, 0.02); s.lineTo(x - r, y); s.quadraticCurveTo(x - r, y + r * 1.05, x, y + r * 1.75); s.quadraticCurveTo(x + r, y + r * 1.05, x + r, y); s.lineTo(x + r, 0.02); s.closePath(); };
  const ogiva = (r, y) => { const s = new THREE.Shape(); arco(s, 0, r, y); return s; };
  function tribunal(B, BJ) {
    const PE = 0xe9e1cd, PE2 = 0xd3c8ae, PE3 = 0xc2b698, TEL = 0x56606a, OU = 0xc9a15a, X = 28.3;
    B.cx(11.6, 0.45, 10.4, PE2, X, 0.22, 0.8); for (let k = 0; k < 3; k++) B.cx(10.4 - k * 0.3, 0.16, 0.5, PE, X, 0.08 + k * 0.16, 6.95 - k * 0.42);
    [22.95, 33.65].forEach(x => { B.cx(0.7, 0.75, 1.8, PE2, x, 0.38, 6.4); B.cil(0.05, 0.07, 0.9, 0x23262b, x, 1.2, 6.4, 8); BJ.cil(0.17, 0.12, 0.36, 0, x, 1.82, 6.4, 6); B.cone(0.22, 0.24, 0x23262b, x, 2.12, 6.4, 6); });
    // corpo, com faixas de pedra mais escura
    B.cx(10.6, 6.6, 6.8, PE, X, 3.75, -1.2); B.cx(10.8, 0.6, 7, PE3, X, 0.75, -1.2); [2.2, 4.2, 6.1].forEach(y => B.cx(10.66, 0.14, 6.86, PE2, X, y, -1.2));
    // galeria da frente: cinco arcos pontudos (o do meio, mais largo, é a passagem)
    const s = new THREE.Shape(); s.moveTo(-5.6, 0); s.lineTo(5.6, 0); s.lineTo(5.6, 4.3); s.lineTo(-5.6, 4.3); s.closePath();
    [[-4.3, 0.7, 2.1], [-2.45, 0.7, 2.1], [0, 1.1, 2.0], [2.45, 0.7, 2.1], [4.3, 0.7, 2.1]].forEach(([x, r, y]) => { const h = new THREE.Path(); arco(h, x, r, y); s.holes.push(h); });
    B.peca(new THREE.ExtrudeGeometry(s, { depth: 0.55, bevelEnabled: false, curveSegments: 8 }), PE, X, 0.45, 4.8); B.cx(11.4, 0.2, 3.5, PE2, X, 4.85, 3.75); [23.0, 33.6].forEach(x => B.cx(0.5, 4.2, 3, PE, x, 2.55, 3.6));
    [-5.45, -3.38, -1.4, 1.4, 3.38, 5.45].forEach(a => { B.cx(0.34, 4.9, 0.5, PE2, X + a, 2.9, 5.45); B.cone(0.3, 1.1, PE3, X + a, 5.9, 5.45, 4); });
    for (let x = -5.2; x <= 5.21; x += 0.8) B.cx(0.4, 0.42, 0.3, PE, X + x, 5.16, 5.3); // ameias baixas
    // porta em arco e janelas no fundo da galeria
    B.peca(new THREE.ExtrudeGeometry(ogiva(1.15, 2.1), { depth: 0.1, bevelEnabled: false, curveSegments: 8 }), PE3, X, 0.45, 2.18); B.peca(new THREE.ExtrudeGeometry(ogiva(0.92, 2.05), { depth: 0.08, bevelEnabled: false, curveSegments: 8 }), 0x5a3a24, X, 0.45, 2.26); B.cx(0.05, 3.4, 0.05, 0x2a1c12, X, 2.15, 2.35); [1.2, 2.3].forEach(y => B.cx(1.7, 0.09, 0.04, 0x23262b, X, y, 2.35)); [-0.16, 0.16].forEach(a => B.esf(0.07, OU, X + a, 1.75, 2.37));
    const jan = (x, y, r, h, z) => { B.peca(new THREE.ExtrudeGeometry(ogiva(r + 0.14, h), { depth: 0.08, bevelEnabled: false, curveSegments: 6 }), PE3, x, y - 0.1, z); BJ.peca(new THREE.ExtrudeGeometry(ogiva(r, h), { depth: 0.05, bevelEnabled: false, curveSegments: 6 }), 0, x, y, z + 0.06); B.cx(0.05, h + r * 1.4, 0.04, PE2, x, y + (h + r * 1.4) / 2, z + 0.12); };
    [-4.3, -2.45, 2.45, 4.3].forEach(a => jan(X + a, 1.15, 0.45, 1.5, 2.2));
    // andar de cima: janelas pontudas dos dois lados e, no meio, a empena com a rosácea
    [-4.45, -3.05, 3.05, 4.45].forEach(a => jan(X + a, 5.05, 0.4, 0.95, 2.2)); [-3.6, -1.2, 1.2].forEach(z => [1.4, 4.7].forEach(y => { BJ.cx(0.05, 1.6, 0.7, 0, 22.96, y + 0.8, z); B.cx(0.12, 0.12, 0.95, PE3, 22.95, y + 1.7, z); B.cx(0.16, 0.12, 0.95, PE3, 22.95, y - 0.06, z); }));
    { const e = new THREE.Shape(); e.moveTo(-2.1, 0); e.lineTo(2.1, 0); e.lineTo(2.1, 4.1); e.lineTo(0, 6.9); e.lineTo(-2.1, 4.1); e.closePath(); B.peca(new THREE.ExtrudeGeometry(e, { depth: 1.2, bevelEnabled: false }), PE, X, 4.9, 1.5); [-1, 1].forEach(l => { B.cx(3.62, 0.2, 1.4, PE3, X + l * 1.12, 10.42, 2.1, 0, 0, -l * 0.927); B.cx(0.44, 5.2, 0.6, PE2, X + l * 2.15, 7.4, 2.5); B.cone(0.42, 1.9, PE3, X + l * 2.15, 10.9, 2.5, 4); }); B.cone(0.24, 1.2, OU, X, 12.4, 2.1, 6); }
    BJ.cil(1.25, 1.25, 0.1, 0, X, 7.75, 2.72, 24, PI / 2); B.peca(new THREE.TorusGeometry(1.3, 0.14, 6, 26), PE3, X, 7.75, 2.78); B.peca(new THREE.TorusGeometry(0.42, 0.07, 5, 16), PE3, X, 7.75, 2.8); for (let k = 0; k < 8; k++) { const a = k * PI / 4; B.cx(0.84, 0.08, 0.06, PE3, X + Math.cos(a) * 0.84, 7.75 + Math.sin(a) * 0.84, 2.8, 0, 0, a); }
    // balança dourada embaixo da rosácea
    B.cx(0.05, 0.6, 0.05, OU, X, 5.95, 2.76); B.cx(0.9, 0.05, 0.05, OU, X, 6.22, 2.76); [-0.42, 0.42].forEach(a => { B.cx(0.02, 0.24, 0.02, OU, X + a, 6.1, 2.76); B.cx(0.28, 0.04, 0.07, OU, X + a, 5.97, 2.76); });
    // telhado escuro, torrinhas dos cantos e a torre fina do meio
    B.cx(11, 0.26, 7.2, PE2, X, 7.1, -1.2); { const g = new THREE.Shape(); g.moveTo(-3.6, 0); g.lineTo(3.6, 0); g.lineTo(0, 3.1); g.closePath(); const q = new THREE.ExtrudeGeometry(g, { depth: 11, bevelEnabled: false }); B.peca(q, TEL, X - 5.5, 7.2, -1.2, 0, PI / 2, 0); }
    [23.0, 33.6].forEach(x => { B.cil(0.72, 0.78, 8.8, PE, x, 4.9, 2.1, 8); B.cil(0.86, 0.86, 0.22, PE3, x, 7.1, 2.1, 8); B.cil(0.86, 0.86, 0.22, PE3, x, 9.3, 2.1, 8); for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; BJ.cx(0.22, 1.1, 0.1, 0, x + Math.sin(a) * 0.7, 8.3, 2.1 + Math.cos(a) * 0.7); } B.cone(0.9, 3.1, TEL, x, 10.95, 2.1, 8); B.esf(0.12, OU, x, 12.6, 2.1); });
    B.cx(1.3, 2.4, 1.3, PE, X, 11, -1.2); [-0.4, 0.4].forEach(a => BJ.cx(0.26, 1.2, 0.05, 0, X + a, 11.1, -0.53)); B.cx(1.6, 0.18, 1.6, PE3, X, 12.2, -1.2); B.peca(new THREE.ConeGeometry(1.05, 3.6, 4), TEL, X, 14.1, -1.2, 0, PI / 4, 0); B.cil(0.03, 0.05, 1, OU, X, 16.2, -1.2, 5);
  }
  // mastro com a bandeira branca de cruz vermelha
  function mastro(B) { B.cil(0.05, 0.05, 7, 0xcfcfcf, 34.4, 3.5, 6.6, 8); B.cx(1.5, 0.92, 0.02, 0xf8f8f6, 35.2, 6.42, 6.6); B.cx(1.5, 0.2, 0.03, 0xc22a2e, 35.2, 6.42, 6.6); B.cx(0.2, 0.92, 0.03, 0xc22a2e, 35.2, 6.42, 6.6); }

  // ---------- 3. carros: o táxi preto e o ônibus vermelho de dois andares (sem marca) ----------
  const rodas = (B, l, w, r = 0.34) => l.forEach(x => [-w, w].forEach(z => { B.cil(r, r, 0.22, 0x1a1a1a, x, r, z, 14, PI / 2); B.cil(r * 0.5, r * 0.5, 0.24, 0xb8bcc0, x, r, z, 10, PI / 2); }));
  function taxi(B, c = 0x1a1c20) {
    B.cx(4.2, 0.55, 1.64, c, 0, 0.66, 0); B.cx(4.0, 0.2, 1.6, 0x2a2d32, 0, 0.32, 0); B.cx(1.2, 0.26, 1.4, c, 1.42, 1.04, 0); B.cil(0.7, 0.7, 1.36, c, 1.3, 0.62, 0, 14, PI / 2);
    B.cx(2.5, 0.62, 1.44, 0x35424c, -0.45, 1.24, 0); B.cx(2.2, 0.14, 1.46, c, -0.5, 1.6, 0); [-1.62, -0.5, 0.72].forEach(x => [-0.73, 0.73].forEach(z => B.cx(0.12, 0.64, 0.04, c, x, 1.24, z))); B.cx(0.3, 0.6, 1.4, c, -1.72, 1.2, 0, 0, 0, -0.25);
    B.cx(0.26, 0.18, 0.62, 0xffb02e, 0.35, 1.75, 0); [-0.56, 0.56].forEach(z => { B.cil(0.14, 0.14, 0.06, 0xfff3c4, 2.1, 0.78, z, 12, 0, PI / 2); B.cx(0.05, 0.16, 0.2, 0xb02020, -2.1, 0.76, z); }); B.cx(0.06, 0.42, 0.5, 0xc8ccd0, 2.11, 0.74, 0); [-2.12, 2.12].forEach(x => B.cx(0.08, 0.13, 1.6, 0xb8bcc0, x, 0.46, 0));
    rodas(B, [-1.3, 1.32], 0.76);
  }
  function onibus(B) {
    const V = 0xc4282a, V2 = 0xa81f22, W = 0x2f3c46, CR = 0xf4ead0;
    B.cx(7.4, 0.3, 2.0, 0x2a2d32, 0, 0.42, 0); B.cx(7.6, 3.4, 2.1, V, 0, 2.15, 0); B.cx(7.2, 0.14, 1.96, V2, 0, 3.9, 0); B.cx(7.64, 0.1, 2.14, CR, 0, 2.28, 0);
    [1.62, 3.05].forEach(y => { B.cx(7.0, 0.78, 2.14, W, y > 2 ? 0 : -0.1, y, 0); for (let k = -3; k <= 3; k++) B.cx(0.12, 0.8, 2.17, V, k * 1.05, y, 0); }); B.cx(0.06, 0.95, 1.8, W, 3.8, 1.7, 0); B.cx(0.06, 0.8, 1.8, W, 3.8, 3.08, 0); B.cx(0.06, 0.7, 1.7, W, -3.8, 3.05, 0); B.cx(0.07, 0.26, 1.1, 0xffe9a8, 3.8, 2.5, 0);
    B.cx(0.05, 1.7, 0.9, W, -3.8, 1.3, 0.5); [-0.78, 0.78].forEach(z => { B.cil(0.15, 0.15, 0.06, 0xfff3c4, 3.82, 0.86, z, 12, 0, PI / 2); B.cx(0.05, 0.26, 0.2, 0xb02020, -3.82, 0.95, z * 1.1); }); B.cx(0.1, 0.16, 2.1, 0x3a3f46, 3.8, 0.5, 0);
    rodas(B, [-2.2, 2.4], 0.98, 0.42);
  }
  const GEOS = {}, geo = (k, f) => GEOS[k] || (GEOS[k] = (() => { const B = Bloco(); f(B); return B.geo(); })());
  const carro = cor => { const q = Math.random(); return q < 0.2 ? geo('onibus', onibus) : q < 0.55 ? geo('taxi', taxi) : (typeof VISUAL !== 'undefined' && VISUAL.geoCarro(cor)) || null; };

  // ---------- 4. gente: casacos, coletes e cachecóis; tons de pele e cabelo bem variados ----------
  const PELE = [0xf4d6bc, 0xd9a57b, 0x7a4a2c, 0xf1c9a5, 0xa8714a, 0x5a3620, 0xe8b894, 0xc48a5c], CAB = [0x6b4423, 0x111111, 0x2b1d14, 0xb98a4b, 0x8a3a1e, 0x1a1210, 0x9a9a98, 0x3a2a1e];
  const looks = [
    { camisa: 0xb79a6a, calca: 0x2a2f38, cachecol: 0x7a2434 }, { camisa: 0x24344e, calca: 0x6b6458 }, { camisa: 0xe6e0d2, calca: 0x3a3f48, colete: 0x5a4a3a }, { camisa: 0x2f4a3a, calca: 0x4a4036, cachecol: 0xe0d4b8 },
    { camisa: 0x6a1c30, calca: 0x23262b }, { camisa: 0x8a8f96, calca: 0x24344e, cachecol: 0x2f5f8a }, { camisa: 0xdfe6ea, calca: 0x4a4a52, colete: 0x24405e }, { camisa: 0x4a4a4a, calca: 0x2a3a5a, cachecol: 0xc9a227 },
    { camisa: 0xc7a47a, calca: 0x3b3b3b }, { camisa: 0x3f6a8a, calca: 0xc8b894 }, { camisa: 0xe8dcc0, calca: 0x5a3a2a, colete: 0x6a6f4a }, { camisa: 0x1f2a33, calca: 0x5f5a50, cachecol: 0x9a4a3a }
  ].flatMap((l, k) => [0, 1].map(q => ({ ...l, pele: PELE[(k * 3 + q * 5) % 8], cabelo: CAB[(k * 5 + q * 3) % 8] })));

  // ---------- 5. a regra do país: o precedente ----------
  // Lá, um caso julgado serve de exemplo para os próximos. No jogo: a cada PREC.n sentenças, uma vira precedente e paga
  // PREC.x vezes. Com o jogo fechado não conta (como o elétrico e o júri).
  const PREC = { n: 10, x: 4 };
  function sentenca(S) {                             // chamada em sentenca() (js/jogo.js): { x, t, de }
    const c = S.cont, k = (c.prec_gb = (c.prec_gb || 0) + 1) % PREC.n;
    if (k) return { x: 1, t: 'Sentença! Precedente: ' + k + ' de ' + PREC.n, de: 'sentença' };
    c.regra_gb = (c.regra_gb || 0) + 1; return { x: PREC.x, t: '📜 Virou precedente! ×' + PREC.x, de: 'sentença que virou precedente, ×' + PREC.x };
  }
  return { tribunal, mastro, carro, looks, sentenca, PREC };
})();

// ---------- os dados do país ----------
PAISES.gb = {
  nome: 'Inglaterra', para: 'a Inglaterra', de: 'na Inglaterra', em: 'na Inglaterra', lon: -1, lat: 53,
  bandeira: PAISES.gb.bandeira,
  resumo: 'Londres · libra (£)', moeda: '£',
  ganho: 1e12, vezes: '1 trilhão de vezes',
  // RITMO da Inglaterra: uma cidade só, com o prédio até o 7º andar. Sem segunda cidade não há estrelas para ajudar,
  // por isso o preço é menor que o de Miami. Medido por simulação (Resumo, versão 2.8).
  valor: [1], precos: [8], obra: [4], areas: [8], caixa: 100,
  cidades: ['Londres'], mapas: ['londres'],
  precisa: { pais: 'us', filial: 1, andar: 3, texto: 'Construa o 3º andar em Miami' },
  regra: { nome: 'O precedente', icone: '📜', curto: 'Precedente', frase: 'a cada 10 sentenças, uma vira exemplo para os outros casos (o precedente) e paga 4×.' },
  sentenca: S => INGLATERRA.sentenca(S),
  recursos: { r2: 'Apelação', t2: 'Corte de Apelação', a2: 'à', r3: 'Pedido de revisão', t3: 'Suprema Corte', a3: 'à' },
  missaoDe: 'Missão na Inglaterra',
  missoes: [
    { t: 'Ganhe a primeira sentença em Londres', p: s => [s.life > 0 ? 1 : 0, 1], alvo: { k: 'forum' } },
    { t: 'Leve a recepção de Londres ao nível 20', p: s => [s.rec.lvl, 20], alvo: { k: 'recep' } },
    { t: 'Faça 3 sentenças virarem precedente', p: s => [s.cont.regra_gb || 0, 3], alvo: { k: 'forum' } },
    { t: 'Construa o 3º andar em Londres', p: s => [s.n - 1, 3], alvo: { k: 'abrir' } },
    { t: 'Termine 2 casos especiais na Inglaterra', p: s => [s.cont.caso_gb || 0, 2] },
    { t: 'Construa o 7º andar em Londres', p: s => [s.n - 1, 7], alvo: { k: 'abrir' } }
  ],
  personagem: 'nigel',
  chegada: [
    ['nigel', '{voce}, eu presumo? Nigel Ashcombe, ao seu dispor. Trouxe um guarda-chuva para você. Aqui, ele é praticamente um documento.', 'rua'],
    ['eu', 'Muito prazer, Nigel! O seu português é ótimo.'],
    ['nigel', 'Fui estudar um ano em Coimbra e fiquei dez. Aqui tudo é em libra e vale muito mais. Os preços, infelizmente, também sabem disso.', 'perto'],
    ['nigel', 'No tribunal, um caso bem ganho vira precedente, ou seja, exemplo para os próximos. A cada dez sentenças, uma vira precedente e paga quatro vezes mais.', 'forum'],
    ['nigel', 'Londres é uma cidade só, mas o prédio vai até o 7º andar. Começamos antes ou depois do chá?', 'perto']
  ],
  looks: INGLATERRA.looks,
  carros: { cores: [0x2f4a3a, 0x24344e, 0xb8bcc0, 0x7a1f2a, 0xe6e2d6, 0x4a5058], geo: INGLATERRA.carro },
  forum: { placa: 'COURT OF JUSTICE · TRIBUNAL', y: 4.62, z: 5.76, fundo: '#efe8d6', letra: '#24344e', desenho: (B, BJ) => INGLATERRA.tribunal(B, BJ) },
  mastro: B => INGLATERRA.mastro(B)
};
HIST.PERS.nigel = { n: 'Nigel Ashcombe', c: 'seu parceiro em Londres', svg: () => HIST.rosto({ fundo: '#2f4a3a', pele: '#f0cdb0', sombra: '#dcb494', cab: '#b8b4ac', est: 'penteado', roupa: '#3a3f48', gravata: '#7a2434', bigode: '#a8a49c', oculos: '#4a3a2a', ruga: 1, sob: '#9a968e' }) };
CONQ.push(
  { k: 'gb1', g: 'gb_regra', a: 1, pr: 5, n: 'Primeiro precedente', d: 'Faça 1 sentença virar precedente, na Inglaterra.' },
  { k: 'gb2', g: 'gb_regra', a: 50, pr: 30, n: 'Todo mundo cita você', d: 'Faça 50 sentenças virarem precedente.' },
  { k: 'gb3', g: 'gb_andar0', a: 4, pr: 40, n: 'Vista para a torre do relógio', d: 'Construa o 4º andar em Londres.' },
  { k: 'gb4', g: 'gb_andar0', a: 7, pr: 60, n: 'Inglaterra completa', d: 'Construa os 7 andares em Londres.' }
);
window.INGLATERRA = INGLATERRA;
