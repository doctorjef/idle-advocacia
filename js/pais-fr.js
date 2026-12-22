// Idle Advocacia 2.8 — França: Paris. Segue o modelo de js/pais-us.js (explicação em js/paises.js).
// Tudo o que é do país está neste arquivo. Tudo inventado e desenhado em código: monumentos simplificados e sem
// nome escrito, nenhuma marca, empresa ou pessoa real. O Direito aqui é brincadeira do jogo, não é informação.
const FRANCA = (() => {
  let T; const PI = Math.PI;
  const PEDRA = [0xe9dcc0, 0xe2d3b4, 0xefe4cc, 0xdccdae, 0xe6d8bc], ARD = 0x5a6674, TOLDO = [0x9a2f3a, 0x2f5a46, 0x24487a, 0xb8792c, 0x6a3a5a], PLAT = [0x6b8a4c, 0x5f7f4a, 0x7a9456];
  // barra de um ponto a outro (para as treliças da torre)
  const V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), CIMA = new THREE.Vector3(0, 1, 0), QT = new THREE.Quaternion(), EU = new THREE.Euler();
  function barra(B, a, c, e, cor) { V1.set(...a); V2.set(...c); const m = V1.clone().add(V2).multiplyScalar(0.5), d = V2.sub(V1), l = d.length(); QT.setFromUnitVectors(CIMA, d.normalize()); EU.setFromQuaternion(QT); B.peca(new THREE.BoxGeometry(e, l, e), cor, m.x, m.y, m.z, EU.x, EU.y, EU.z); }

  // ---------- 1. o mapa ----------
  // prédio claro de esquina a esquina: loja no térreo, sacadas de ferro e telhado inclinado de ardósia com janelinhas
  function predioParis(x, z, w, andares, cor, o = {}) {
    const B = T.b.B, d = o.d || 9, h = 3.6 + andares * 3, f = z + d / 2;
    B.cx(w, 3.6, d, T.claro(cor, -0.05), x, 1.8, z); T.b.C.cx(w, h - 3.6, d, cor, x, 3.6 + (h - 3.6) / 2, z, 0, 0, 0, [Math.max(1, Math.round(w / 3)), andares]);
    B.cx(w + 0.3, 0.28, d + 0.4, 0xf4ecda, x, 3.6, z); B.cx(w + 0.4, 0.34, d + 0.6, 0xf4ecda, x, h, z);
    [1, andares - 1].forEach(k => { if (k < 1) return; const y = 3.6 + k * 3; B.cx(w * 0.98, 0.12, 0.7, 0xd8ccb0, x, y, f + 0.3); B.cx(w * 0.98, 0.62, 0.06, 0x2a2e34, x, y + 0.4, f + 0.62); });
    const g = new THREE.CylinderGeometry(0.80, 1, 1, 4, 1); g.rotateY(PI / 4); B.peca(g, ARD, x, h + 1.55, z, 0, 0, 0, w * 0.707, 2.8, d * 0.707); B.cx(w * 0.8, 0.16, d * 0.8, 0x6f7a86, x, h + 3, z);
    const n = Math.max(2, Math.round(w / 3)); for (let k = 0; k < n; k++) { const a = x - w / 2 + (k + 0.5) * w / n * 0.94 + w * 0.03; B.cx(1.1, 1.7, 0.9, 0xf0e6d0, a, h + 1.15, f - 0.35); T.b.J.cx(0.66, 1.15, 0.06, 0, a, h + 1.15, f + 0.12); }
    [-0.36, 0.3].forEach(a => { B.cx(1.5, 1.5, 0.9, 0xc98a66, x + w * a, h + 3.6, z - 1); [-0.4, 0, 0.4].forEach(q => B.cil(0.13, 0.16, 0.55, 0xb5653f, x + w * a + q, h + 4.6, z - 1, 5)); });
    if (!o.semLoja) { const c = o.toldo || T.um(TOLDO); T.b.J.cx(w * 0.84, 2.3, 0.08, 0, x, 1.45, f + 0.03); B.cx(w * 0.86, 0.4, 0.14, c, x, 2.9, f + 0.08); B.cx(w * 0.86, 0.1, 1.5, c, x, 2.55, f + 0.75, 0.3); }
  }
  // a torre de ferro: quatro pés em treliça, dois pisos e a ponta fina
  function torre(x, z) {
    const B = T.b.B, FE = 0x8f6c48, FE2 = 0x7a5a3c, y1 = 11, y2 = 21.5, y3 = 44;
    const w = y => y <= y1 ? 9.6 - (9.6 - 5.6) * Math.pow(y / y1, 0.8) : y <= y2 ? 5.6 - 2.7 * (y - y1) / (y2 - y1) : 2.9 * Math.pow(1 - (y - y2) / (y3 + 4 - y2), 1.35) + 0.42, lar = y => y <= y1 ? 3.3 - 0.9 * y / y1 : 2.4 - 0.9 * (y - y1) / (y2 - y1);
    [[0, 3.7], [3.7, 7.4], [7.4, y1], [y1, 14.5], [14.5, 18], [18, y2]].forEach(([a, c]) => [-1, 1].forEach(sx => [-1, 1].forEach(sz => {
      const P = (y, i, j) => [x + sx * (w(y) - i * lar(y)), y, z + sz * (w(y) - j * lar(y))], e = a < y1 ? 0.42 : 0.32;
      [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j]) => barra(B, P(a, i, j), P(c, i, j), e, FE)); const j = sz > 0 ? 0 : 1; barra(B, P(a, 0, j), P(c, 1, j), 0.18, FE2); barra(B, P(a, 1, j), P(c, 0, j), 0.18, FE2); barra(B, P(a, 0, 0), P(c, 0, 1), 0.18, FE2); barra(B, P(a, 0, 1), P(c, 0, 0), 0.18, FE2); barra(B, P(c, 0, j), P(c, 1, j), 0.2, FE2);
    })));
    const n = 9; for (let k = 0; k < n; k++) { const q = i => y2 + (y3 - y2) * (1 - Math.pow(1 - i / n, 1.25)), a = q(k), c = q(k + 1), wa = w(a), wc = w(c), e = 0.34 - k * 0.018; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([i, j]) => barra(B, [x + i * wa, a, z + j * wa], [x + i * wc, c, z + j * wc], e, FE)); barra(B, [x - wa, a, z + wa], [x + wc, c, z + wc], 0.16, FE2); barra(B, [x + wa, a, z + wa], [x - wc, c, z + wc], 0.16, FE2); [-1, 1].forEach(l => { barra(B, [x + l * wa, a, z - wa], [x + l * wc, c, z + wc], 0.16, FE2); barra(B, [x + l * wa, a, z + wa], [x + l * wc, c, z - wc], 0.16, FE2); }); }
    [[y1, 6.5, 1.1], [y2, 3.5, 0.9]].forEach(([y, r, h]) => { B.cx(r * 2, h, r * 2, FE2, x, y, z); B.cx(r * 2 + 0.6, 0.18, r * 2 + 0.6, 0xb08a60, x, y + h / 2, z); for (let k = -4; k <= 4; k++) B.cx(0.12, 0.7, 0.12, FE, x + k * r / 4.2, y + h / 2 + 0.4, z + r + 0.2); });
    // arcos embaixo do primeiro piso
    [0, PI / 2, PI, -PI / 2].forEach(r => B.em(x, 0, z, r, () => { B.peca(new THREE.TorusGeometry(5.6, 0.2, 5, 18, PI), FE, 0, 4.4, 7.1); B.peca(new THREE.TorusGeometry(5.0, 0.12, 4, 18, PI), FE2, 0, 4.4, 7.1); }));
    B.cx(1.9, 1.3, 1.9, FE2, x, y3 + 0.4, z); B.esf(0.8, 0xb08a60, x, y3 + 1.4, z); B.cil(0.07, 0.16, 5, FE, x, y3 + 4, z, 5); [-1, 1].forEach(a => [-1, 1].forEach(c => B.cx(4.6, 1.2, 4.6, 0xd8ccb4, x + a * 8, 0.5, z + c * 8)));
    const pts = []; for (let y = 1; y < y3; y += 1.15) { const q = w(y); [-1, 1].forEach(l => { pts.push([x + l * q, y, z + q + 0.3]); if (y < y2) pts.push([x + l * (q - lar(y)), y + 0.5, z + q + 0.3]); }); if (y > y2) pts.push([x, y + 0.6, z + q + 0.3]); }
    [y1, y2].forEach(y => { for (let k = -3; k <= 3; k++) pts.push([x + k * (y === y1 ? 2 : 1.05), y + 0.3, z + (y === y1 ? 7 : 4)]); }); pts.push([x, y3 + 3, z], [x, y3 + 6.4, z]);
    pts.filter((p, k) => k % 3 === 0).forEach(p => T.luzes.push(...p)); return pts;
  }
  // os pontos de luz que piscam quando a torre cintila (uma peça só, e só enquanto a regra vale)
  let CIN = null;
  function cintilar(pts) {
    const pos = [], cor = []; for (let r = 0; r < 3; r++) pts.forEach(p => { pos.push(p[0] + (Math.random() - 0.5) * 0.9, p[1] + (Math.random() - 0.5) * 0.9, p[2] + 0.2); cor.push(1, 1, 1); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
    const t = tela(32, 32, (c, w) => { const q = c.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.3, 'rgba(255,246,210,.9)'); q.addColorStop(1, 'rgba(255,230,150,0)'); c.clearRect(0, 0, w, w); c.fillStyle = q; c.fillRect(0, 0, w, w); });
    const m = T.guardar(new THREE.PointsMaterial({ map: T.guardar(t), size: 2.6, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    const p = new THREE.Points(g, m); p.visible = false; p.frustumCulled = false; T.G.add(p); CIN = { p, c: g.attributes.color, t: 0 };
  }
  function upd(dt) {                                 // chamado pelo CENARIO.upd enquanto o mapa é este
    if (!CIN) return; const on = VIAGEM.multRegra() > 1; if (CIN.p.visible !== on) CIN.p.visible = on; if (!on) return;
    CIN.t -= dt; if (CIN.t > 0) return; CIN.t = 0.09; const a = CIN.c.array; for (let k = 0; k < a.length; k += 3) { const v = Math.random() < 0.34 ? 1 : 0.06; a[k] = a[k + 1] = a[k + 2] = v; } CIN.c.needsUpdate = true;
  }
  // mesinha de café com duas cadeiras
  const mesinha = (S, x, z, c) => { S.cil(0.42, 0.42, 0.05, 0xf4f0e6, x, 0.74, z, 14); S.cil(0.04, 0.04, 0.72, 0x2a2e34, x, 0.37, z, 5); S.cil(0.24, 0.26, 0.05, 0x2a2e34, x, 0.05, z, 10); [-0.75, 0.75].forEach(l => { S.cx(0.4, 0.06, 0.4, c, x + l, 0.46, z); S.cx(0.05, 0.5, 0.4, c, x + l * 1.27, 0.72, z); [-0.15, 0.15].forEach(a => [-0.15, 0.15].forEach(q => S.cx(0.04, 0.46, 0.04, 0xb58a5a, x + l + a, 0.23, z + q))); }); S.cil(0.07, 0.05, 0.09, 0xffffff, x + 0.12, 0.81, z, 8); };
  CENARIO.registrar('paris', f => { T = f; return {
    ceu: 0xbfd8ee, forca: 0.55, neblina: [125, 430], tarde: 0xffa98a, upd,
    f() {
      const b = T.b, B = b.B, sr = T.sr; CIN = null;
      T.terreno('grama', 0xe6eecb); T.ruaFundo(-24); T.avenida(-26.5, 6, 0xdcd4c2);
      T.calcadas((S, x, z, s, t, k) => T.arv(S, x, z, s, PLAT[k % 3]));
      // na calçada do outro lado: mesinhas de café, coluna de cartazes e postes antigos
      [[-24.4, 18.1, 0xb8443a], [-21, 18.3, 0x2f5a46], [30, 18.2, 0xb8443a], [33.6, 18, 0x2f5a46]].forEach(([x, z, c]) => mesinha(b.S, x, z, c));
      { const S = b.S, x = -7.4, z = 18.2; S.cil(0.62, 0.68, 0.3, 0x24463a, x, 0.15, z, 14); S.cil(0.56, 0.56, 1.9, 0xe8dcc0, x, 1.2, z, 14); [[-0.2, 0xc4553a], [0.24, 0x3a6a9a]].forEach(([a, c]) => S.cx(0.36, 1.1, 0.1, c, x + a, 1.25, z + 0.52)); S.cil(0.72, 0.66, 0.2, 0x24463a, x, 2.22, z, 14); S.esf(0.52, 0x24463a, x, 2.3, z, 1, 0.55, 1); S.cone(0.1, 0.35, 0xd8ae4a, x, 2.72, z, 6); }
      // beira do rio, com as bancas verdes de livros
      T.faixa(-300, 310, -42, -31.2, 0xe2d8c2, 0.0); B.cx(620, 1.1, 0.8, 0xd2c6ac, 5, 0.35, -42.2); T.agua(-42.6, -98, 0x8fb4b0, 0x4f8288);
      for (let x = -128; x < 134; x += 8.5) if (Math.abs(x - 20.7) > 4) T.arv(B, x, -38.2 + sr(-0.5, 0.5), 1.35, T.um(PLAT), 0);
      for (let x = -112; x < 122; x += 6.2) if (Math.abs(x - 20.7) > 5 && T.sorte() < 0.62) { B.cx(3, 0.85, 1, 0x2f5a46, x, 1.35, -41.8); B.cx(3.1, 0.1, 1.3, 0x3a6a54, x, 2.2, -42.2, 0.5); for (let k = 0; k < 6; k++) B.cx(0.3, 0.42, 0.24, T.um([0xc4553a, 0xf0e6d0, 0x3a6a9a, 0xd8ae4a]), x - 1.15 + k * 0.46, 1.95, -41.6); }
      for (let x = -120; x < 134; x += 20) { B.cil(0.09, 0.15, 3.6, 0x24463a, x, 2, -40.6, 6); [-0.5, 0.5].forEach(a => { B.cx(0.5, 0.06, 0.06, 0x24463a, x + a / 2, 3.7, -40.6); B.esf(0.3, 0xfff2cc, x + a, 4, -40.6); }); T.luzes.push(x, 4, -40.4); }
      // a outra margem, com a fileira de prédios claros
      T.faixa(-300, 310, -330, -98, 0x94ab74, 0.0); T.faixa(-300, 310, -106, -98, 0xdcd2bc, 0.05); B.cx(620, 1.4, 0.9, 0xcfc3a8, 5, 0.3, -98);
      const vazio = [[-52, -20], [27, 65]]; for (let x = -150; x < 162;) { const w = sr(9, 12.5), m = x + w / 2; if (!vazio.some(([a, c]) => m > a - 5 && m < c + 5)) predioParis(m, -114, w, Math.round(sr(3.6, 5.4)), T.um(PEDRA), { semLoja: true }); x += w + 0.1; }
      for (let x = -146; x < 160; x += 14) { const m = x + sr(0, 3); if (m > 20 && m < 72 || m > -60 && m < -14) continue; predioParis(m, -134, sr(10, 13), 5, T.um(PEDRA), { semLoja: true }); }
      T.mata(B, -150, 160, -106, -103, 34, PLAT, 1.1, 1.7);
      // a torre de ferro no gramado comprido
      T.faixa(29, 63, -160, -106, 0x9fbd6c, 0.06); B.cx(3.4, 0.06, 50, 0xe6dcc4, 46, 0.06, -132); for (let k = 0; k < 7; k++) [30.5, 61.5].forEach(x => T.arv(B, x, -108 - k * 6.5, 1.5, T.um(PLAT), 0));
      cintilar(torre(46, -126));
      // o arco grande, no meio da praça redonda
      { const x = -36, z = -118, P = 0xe6dabc, P2 = 0xd0c29e; B.cil(15, 15, 0.12, 0xdcd2bc, x, 0.06, z, 30); const s = new THREE.Shape(); s.moveTo(-8, 0); s.lineTo(8, 0); s.lineTo(8, 15.5); s.lineTo(-8, 15.5); s.closePath(); const v = new THREE.Path(); v.moveTo(-2.8, 0.02); v.lineTo(-2.8, 7.4); v.absarc(0, 7.4, 2.8, PI, 0, true); v.lineTo(2.8, 0.02); v.closePath(); s.holes.push(v);
        B.peca(new THREE.ExtrudeGeometry(s, { depth: 7, bevelEnabled: false, curveSegments: 12 }), P, x, 0, z - 3.5); [[0.8, 0.9], [11, 0.5], [15.5, 0.8]].forEach(([y, h]) => { if (y < 2) [-5.4, 5.4].forEach(a => B.cx(5.6, h, 7.6, P2, x + a, y / 2, z)); else B.cx(16.8, h, 7.8, P2, x, y, z); }); B.cx(15.4, 2.2, 6.6, P, x, 17, z); B.cx(16, 0.3, 7.2, P2, x, 18.2, z);
        [-5.4, 5.4].forEach(a => { B.cx(3.4, 4.6, 0.6, P2, x + a, 5, z + 3.6); B.cx(3.2, 1.5, 0.3, P2, x + a, 13.2, z + 3.6); [-0.7, 0.1, 0.8].forEach((q, k) => { B.cil(0.3, 0.42, 2.4, 0xf0e6d0, x + a + q, 4.9 + k % 2 * 0.7, z + 4, 7); B.esf(0.32, 0xf0e6d0, x + a + q, 6.4 + k % 2 * 0.7, z + 4); }); }); T.luzes.push(x - 5.4, 5, z + 5, x + 5.4, 5, z + 5, x, 12, z + 5); [-13, 13].forEach(a => T.arv(B, x + a, z + 7, 1.3, T.um(PLAT), 0)); }
      // a cúpula dourada, a basílica branca no alto do morro e o moinho
      { const x = 0, z = -140, P = 0xe6dabc; B.cx(26, 11, 12, P, x, 5.5, z); B.cx(26.5, 0.5, 12.5, 0xf4ecda, x, 11, z); B.cx(9, 15, 9, P, x, 7.5, z + 3); B.cil(5, 5.4, 6, P, x, 18, z + 2, 18); for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2; B.cil(0.28, 0.28, 5.4, 0xf4ecda, x + Math.cos(a) * 5.6, 18, z + 2 + Math.sin(a) * 5.6, 6); } B.cil(6, 6, 0.4, 0xf4ecda, x, 21, z + 2, 18); B.esf(5.1, 0xd8ae4a, x, 21.4, z + 2, 1, 1.15, 1, 2); B.cil(0.9, 1.1, 2.2, 0xd8ae4a, x, 28, z + 2, 8); B.cone(0.7, 3.4, 0xd8ae4a, x, 30.7, z + 2, 8); T.luzes.push(x, 22, z + 8); }
      { const x = -102, z = -184, h = 17, W = 0xf6f3ea; T.morro(x, z, 50, 26, h, T.corMorro(0x8fae6a, 0x6f8f52, h), { rug: 0.02, pot: 0.8 }); const y = h - 1; B.cx(20, 8, 13, W, x, y + 4, z); B.cx(8, 11, 4, W, x, y + 5.5, z + 7); for (let k = 0; k < 8; k++) B.cx(13 - k * 0.2, 0.7, 1.5, 0xe8e2d2, x, y - 0.4 - k * 0.7, z + 9.6 + k * 1.4); [[0, 0, 4.4, 17], [-7.5, 3.5, 2, 10.5], [7.5, 3.5, 2, 10.5], [-7.5, -3.5, 2, 10.5], [7.5, -3.5, 2, 10.5]].forEach(([a, c, r, t]) => { B.cil(r * 0.86, r * 0.95, t - 6, W, x + a, y + 6 + (t - 6) / 2, z + c, 14); B.esf(r, W, x + a, y + t, z + c, 1, 1.5, 1, 2); B.cil(r * 0.18, r * 0.26, r * 0.6, W, x + a, y + t + r * 1.6, z + c, 8); }); B.cx(3.6, 23, 3.6, W, x, y + 11.5, z - 8); B.cone(2.6, 4.4, W, x, y + 25, z - 8, 4); [-2.4, 0, 2.4].forEach(a => b.J.cx(1.2, 3, 0.1, 0, x + a, y + 3.4, z + 9.03)); T.luzes.push(x, y + 14, z + 9, x - 6, y + 3, z + 10, x + 6, y + 3, z + 10); T.mata(B, x - 46, x + 46, z + 12, z + 24, 26, PLAT, 1.6, 2.6, (a, c) => Math.max(0, h * Math.pow(Math.max(0, 1 - Math.pow((a - x) / 50, 2) - Math.pow((c - z) / 26, 2)), 0.4) - 1)); }
      { const x = 84, z = -100.5, V = 0xa8322e; B.cil(1.8, 2.6, 6, V, x, 3, z, 12); B.cone(2.3, 2, 0x5a3a2a, x, 7, z, 12); [0, 1, 2, 3].forEach(k => { const a = k * PI / 2 + 0.5; B.cx(4.6, 0.12, 0.12, 0x5a3a2a, x + Math.cos(a) * 2.4, 6 + Math.sin(a) * 2.4, z + 2.6, 0, 0, a); B.cx(3.6, 0.9, 0.05, 0xf0e6d0, x + Math.cos(a) * 2.8 - Math.sin(a) * 0.45, 6 + Math.sin(a) * 2.8 + Math.cos(a) * 0.45, z + 2.6, 0, 0, a); }); B.cil(0.2, 0.2, 1.6, 0x5a3a2a, x, 6, z + 2, 6, PI / 2); T.luzes.push(x, 6, z + 3.2); }
      // ponte de pedra em arcos, com postes dourados
      { const z = -70, P = 0xdfd2b2, x0 = -200, n = 9, L = 17, s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(n * L, 0); s.lineTo(n * L, 7); s.lineTo(0, 7); s.closePath(); for (let k = 0; k < n; k++) { const v = new THREE.Path(), a = k * L + L / 2; v.moveTo(a - 6.6, 0.02); v.lineTo(a - 6.6, 0.6); v.absellipse(a, 0.6, 6.6, 4.4, PI, 0, true); v.lineTo(a + 6.6, 0.02); v.closePath(); s.holes.push(v); } B.peca(new THREE.ExtrudeGeometry(s, { depth: 6, bevelEnabled: false, curveSegments: 10 }), P, x0, -0.3, z - 3); [-3, 3].forEach(d => B.cx(n * L, 0.9, 0.4, 0xefe4cc, x0 + n * L / 2, 7.1, z + d)); for (let k = 0; k <= n; k++) { const x = x0 + k * L; B.cil(1.5, 1.7, 3, P, x, 0.6, z + 3, 8); B.cil(0.1, 0.16, 3, 0xd8ae4a, x, 9, z + 3, 6); [-0.45, 0, 0.45].forEach(a => B.esf(0.26, 0xfff2cc, x + a, a ? 10.3 : 10.8, z + 3)); T.luzes.push(x, 10.6, z + 3.4); }
        T.faixa(-49, -40, -76, -42, 0xdcd2bc, 0.1); B.cx(9.6, 0.9, 35, 0xcfc3a8, -44.5, -0.2, -59.4); [[-46, -49], [-42.4, -57]].forEach(([x, q]) => T.arv(B, x, q, 1.2, T.um(PLAT), 0)); }
      // quarteirões dos dois lados do terreno
      for (let x = -130, k = 0; x < -61; k++) { const w = sr(9.4, 11.4); predioParis(x + w / 2, -14, w, 3 + k % 2, PEDRA[k % 5], { d: 9 }); x += w + 0.1; }
      for (let x = 41, k = 1; x < 118; k++) { const w = sr(9.4, 11.4); predioParis(x + w / 2, -15.5, w, k === 1 ? 3 : 3 + k % 2, PEDRA[k % 5], { d: 9 }); x += w + 0.1; }
      // na frente, do outro lado da avenida: jardim baixo em desenho, com canteiros e fonte
      T.faixa(-260, 270, 20.6, 62, 0x93b866, -0.03); T.faixa(-260, 270, 25, 27.4, 0xe8dcc0, -0.01); [-40, 52, 86].forEach(x => { T.faixa(x - 1.4, x + 1.4, 27.4, 60, 0xe8dcc0, -0.01); [-1, 1].forEach(l => { B.cx(8, 0.5, 0.5, 0x4a7040, x + l * 6.4, 0.22, 29); B.cx(8, 0.5, 0.5, 0x4a7040, x + l * 6.4, 0.22, 34); [-3.8, 3.8].forEach(a => B.cx(0.5, 0.5, 5, 0x4a7040, x + l * 6.4 + a, 0.22, 31.5)); B.cx(6.6, 0.3, 3.6, l > 0 ? 0xc8506a : 0xb48ad0, x + l * 6.4, 0.14, 31.5); B.cone(0.7, 2.4, 0x4a7040, x + l * 2.6, 1.2, 28.4, 8); }); });
      T.lago(69, 32, 5, 2.6, 0xa8d4d8, 0x6aa8b4, 0xefe4cc, 0.04); B.cil(0.5, 0.7, 1, 0xefe4cc, 69, 0.5, 32, 10); B.cil(1.2, 0.4, 0.3, 0xefe4cc, 69, 1.1, 32, 14); B.cone(0.24, 1.5, 0xe8f6fa, 69, 1.9, 32, 6);
      // barco de passeio envidraçado e trânsito na avenida do fundo
      T.anda(M => { T.casco(M, 22, 4.6, 1.5, 0xf4f1e8); M.cx(22 * 0.72, 0.3, 4.7, 0x24487a, -1.3, 1.2, 0); M.cx(15, 1.7, 4, 0x9cc0cc, -1.6, 2.1, 0); for (let k = 0; k <= 7; k++) M.cx(0.14, 1.8, 4.1, 0xf4f1e8, -9.1 + k * 2.14, 2.1, 0); M.cx(15.4, 0.2, 4.3, 0xf4f1e8, -1.6, 3.05, 0); }, null, -36, 200, 3, 0, -56, 0.05);
      T.anda(M => { M.cx(24, 1.5, 4.4, 0x3a4a3a, 0, 0.6, 0); M.cx(8, 1.7, 3.6, 0xf0e6d0, -7, 2.1, 0); M.cx(8.06, 0.6, 3.66, 0x2f4656, -7, 2.3, 0); for (let k = 0; k < 5; k++) M.esf(0.5, [0xc8506a, 0xd8ae4a, 0x6b8a4c][k % 3], 0 + k * 2, 1.6, 1.3); }, null, -38, 210, 1.8, 0, -86, 0.05);
      const poe = (M, g, x) => M.em(x, 0, 0, 0, g);
      T.anda(M => { poe(M, () => carrinho(M, 0x9fbfc4), -16); poe(M, () => padaria(M), -5); poe(M, () => carrinho(M, 0xd8c47a), 7); poe(M, () => carrinho(M, 0xc4553a), 18); }, null, -170, 180, 6, 0, -25);
      T.anda(M => { poe(M, () => carrinho(M, 0x3a5a7a), -12); poe(M, () => carrinho(M, 0xe8e0d0), 2); }, null, -170, 180, 5.2, 0, -28.2);
      T.postes(-22.6, 18);
    }
  }; });

  // ---------- 2. o tribunal: palácio de pedra clara, colunas, sacada e telhado de ardósia ----------
  // As medidas de onde se anda são as mesmas do fórum do Brasil: escada em z 7,4..5,9, piso a 0,45 m, porta em z 2,26.
  function tribunal(B, BJ) {
    const PE = 0xf0e6cf, PE2 = 0xdccfae, OU = 0xd0a03e, X = 28.3;
    B.cx(11.6, 0.45, 10.4, PE2, X, 0.22, 0.8); for (let k = 0; k < 3; k++) B.cx(10.4 - k * 0.3, 0.16, 0.5, PE, X, 0.08 + k * 0.16, 6.95 - k * 0.42);
    [22.95, 33.65].forEach(x => { B.cx(0.8, 0.8, 1.9, PE2, x, 0.4, 6.4); B.cil(0.05, 0.07, 1, 0x24463a, x, 1.3, 6.4, 8); BJ.cx(0.3, 0.42, 0.3, 0, x, 2, 6.4); B.cone(0.28, 0.24, OU, x, 2.32, 6.4, 4); });
    // corpo e alas laterais um pouco à frente
    B.cx(10.6, 6.4, 6.8, PE, X, 3.65, -1.2); B.cx(10.8, 0.6, 7, PE2, X, 0.75, -1.2); [23.7, 32.9].forEach(x => { B.cx(1.7, 6.4, 0.7, PE, x, 3.65, 2.3); for (let y = 1.1; y < 6.6; y += 0.62) B.cx(1.76, 0.05, 0.74, PE2, x, y, 2.3); BJ.cx(0.8, 1.7, 0.05, 0, x, 2.3, 2.67); BJ.cx(0.8, 1.7, 0.05, 0, x, 5.2, 2.67); [3.26, 6.16].forEach(y => B.cx(1.2, 0.14, 0.3, PE2, x, y, 2.72)); });
    [-3.6, -1.2, 1.2].forEach(z => [2.2, 5.2].forEach(y => { BJ.cx(0.05, 1.8, 0.82, 0, 22.97, y, z); B.cx(0.16, 0.14, 1.1, PE2, 22.95, y + 1, z); B.cx(0.18, 0.12, 1.1, PE2, 22.95, y - 0.98, z); }));
    // seis colunas altas, com o vão do meio mais largo
    [-4.9, -3.35, -1.75, 1.75, 3.35, 4.9].forEach(a => { B.cx(0.8, 0.22, 0.8, PE2, X + a, 0.56, 4.9); B.cil(0.29, 0.34, 4.3, 0xf8f0de, X + a, 2.8, 4.9, 18); for (let k = 0; k < 6; k++) { const q = k / 6 * PI * 2; B.cx(0.13, 0.36, 0.13, OU, X + a + Math.cos(q) * 0.3, 4.98, 4.9 + Math.sin(q) * 0.3, 0, -q, -0.2); } B.cil(0.42, 0.28, 0.32, 0xf8f0de, X + a, 5.0, 4.9, 12); B.cx(0.88, 0.12, 0.88, PE2, X + a, 5.2, 4.9); });
    B.cx(11.2, 0.74, 3.5, PE, X, 5.62, 3.7); B.cx(11.6, 0.16, 3.9, PE2, X, 6.05, 3.75); for (let x = -5.4; x <= 5.41; x += 0.54) B.cx(0.22, 0.14, 0.12, PE2, X + x, 5.9, 5.5);
    for (let x = -5.2; x <= 5.21; x += 0.4) B.cil(0.07, 0.1, 0.5, PE, X + x, 6.38, 5.3, 6); B.cx(11, 0.14, 0.3, PE, X, 6.7, 5.3); [-5.4, -1.8, 1.8, 5.4].forEach(a => { B.cx(0.44, 0.74, 0.44, PE, X + a, 6.45, 5.3); B.esf(0.24, OU, X + a, 7.02, 5.3); });
    // porta azul com arco de vidro, e janelas altas dos lados
    B.cx(2.5, 3.6, 0.12, PE2, X, 2.25, 2.22); B.cx(1.9, 2.8, 0.1, 0x24487a, X, 1.85, 2.28); B.cx(0.05, 2.8, 0.12, OU, X, 1.85, 2.3); [-0.47, 0.47].forEach(a => [1.1, 2.4].forEach(y => { B.cx(0.68, 1, 0.02, 0x1c3a64, X + a, y, 2.34); B.cx(0.5, 0.04, 0.03, OU, X + a, y + 0.42, 2.36); })); BJ.peca(new THREE.CylinderGeometry(0.95, 0.95, 0.06, 18, 1, false, -PI / 2, PI), 0, X, 3.3, 2.3, PI / 2, 0, 0, 1, 1, 0.7);
    [-2.5, 2.5].forEach(a => { BJ.cx(1, 2.4, 0.05, 0, X + a, 2.2, 2.24); B.cx(1.3, 0.16, 0.24, PE2, X + a, 3.55, 2.28); [-0.25, 0.25].forEach(q => B.cx(0.05, 2.4, 0.03, PE, X + a + q, 2.2, 2.28)); B.cx(1.2, 0.5, 0.04, 0x2a2e34, X + a, 1.1, 2.36); });
    [-2.9, -1.45, 0, 1.45, 2.9].forEach(a => { B.cx(1.0, 1.7, 0.08, PE2, X + a, 5.6, 2.24); BJ.cx(0.74, 1.5, 0.05, 0, X + a, 5.6, 2.3); });
    // cornija, telhado inclinado de ardósia com janelas redondas e o corpo central com o relógio
    B.cx(11, 0.3, 7.2, PE2, X, 6.95, -1.2); B.cx(11.3, 0.14, 7.5, PE, X, 7.16, -1.2); { const t = new THREE.CylinderGeometry(0.76, 1, 1, 4, 1); t.rotateY(PI / 4); B.peca(t, ARD, X, 8.35, -1.2, 0, 0, 0, 7.7, 2.3, 5); } B.cx(8.5, 0.16, 5.6, OU, X, 9.5, -1.2);
    [-3.6, -2.35, 2.35, 3.6].forEach(a => { B.cil(0.44, 0.44, 0.7, PE, X + a, 8.2, 1.85, 16, PI / 2); BJ.cil(0.3, 0.3, 0.1, 0, X + a, 8.2, 2.2, 16, PI / 2); });
    B.cx(3.2, 2.7, 1.2, PE, X, 8.45, 1.75); [-1.5, 1.5].forEach(a => B.cx(0.34, 2.7, 0.3, PE2, X + a, 8.45, 2.4)); { const f = new THREE.Shape(); f.moveTo(-1.95, 0); f.quadraticCurveTo(0, 2, 1.95, 0); f.closePath(); B.peca(new THREE.ExtrudeGeometry(f, { depth: 1.4, bevelEnabled: false, curveSegments: 10 }), PE2, X, 9.8, 1.1); }
    B.peca(new THREE.TorusGeometry(0.86, 0.13, 6, 24), OU, X, 8.55, 2.42); BJ.cil(0.8, 0.8, 0.1, 0, X, 8.55, 2.38, 24, PI / 2); B.cx(0.07, 0.56, 0.04, 0x23262b, X, 8.8, 2.46); B.cx(0.42, 0.07, 0.04, 0x23262b, X + 0.18, 8.55, 2.46);
    // balança dourada em cima do relógio e a cúpula de ardósia
    B.cx(0.05, 0.5, 0.05, OU, X, 10.15, 2.54); B.cx(0.8, 0.05, 0.05, OU, X, 10.36, 2.54); [-0.37, 0.37].forEach(a => { B.cx(0.02, 0.2, 0.02, OU, X + a, 10.26, 2.54); B.cx(0.24, 0.04, 0.07, OU, X + a, 10.15, 2.54); });
    B.cil(1.5, 1.6, 1.3, PE, X, 10.2, -1.2, 16); for (let k = 0; k < 8; k++) { const a = k * PI / 4; BJ.cx(0.4, 0.8, 0.1, 0, X + Math.sin(a) * 1.54, 10.25, -1.2 + Math.cos(a) * 1.54, 0, a); } B.cil(1.75, 1.75, 0.16, OU, X, 10.9, -1.2, 16); B.esf(1.55, ARD, X, 10.95, -1.2, 1, 1.15, 1, 2); B.cil(0.3, 0.4, 0.7, PE, X, 12.9, -1.2, 8); B.cone(0.3, 1.3, OU, X, 13.9, -1.2, 8);
  }
  // mastro com a bandeira de três faixas
  function mastro(B) { B.cil(0.05, 0.05, 7, 0xcfcfcf, 34.4, 3.5, 6.6, 8); [0x2c4a9a, 0xf8f8f6, 0xc4303a].forEach((c, k) => B.cx(0.5, 0.92, 0.02, c, 34.7 + k * 0.5, 6.42, 6.6)); }

  // ---------- 3. carros: o carrinho antigo de teto de lona e a caminhonete da padaria (sem marca) ----------
  const rodas = (B, l, w, r = 0.32) => l.forEach(x => [-w, w].forEach(z => { B.cil(r, r, 0.18, 0x1a1a1a, x, r, z, 14, PI / 2); B.cil(r * 0.55, r * 0.55, 0.2, 0xe8e2d2, x, r, z, 10, PI / 2); }));
  function carrinho(B, c) {
    const e = new THREE.Color(c).offsetHSL(0, 0, -0.09).getHex();
    B.cx(2.7, 0.5, 1.36, c, -0.1, 0.68, 0); B.cx(3.2, 0.14, 1.3, e, 0, 0.4, 0); B.cil(0.46, 0.46, 1.0, c, 1.15, 0.78, 0, 14, PI / 2); B.cx(0.9, 0.24, 0.96, c, 0.85, 1.08, 0, 0, 0, -0.16);
    [[1.1, 0.66], [1.1, -0.66], [-1.05, 0.66], [-1.05, -0.66]].forEach(([x, z]) => B.cil(0.44, 0.44, 0.34, e, x, 0.48, z, 14, PI / 2));
    B.cx(1.85, 0.5, 1.2, 0x35424c, -0.4, 1.18, 0); B.cil(0.62, 0.62, 1.22, 0x4a4038, -0.42, 1.0, 0, 14, PI / 2); B.cx(1.7, 0.1, 1.24, 0x4a4038, -0.42, 1.52, 0); [-1.25, -0.4, 0.44].forEach(x => [-0.61, 0.61].forEach(z => B.cx(0.09, 0.52, 0.05, c, x, 1.18, z)));
    [-0.5, 0.5].forEach(z => { B.esf(0.16, 0xd8dce0, 1.5, 1.05, z); B.cil(0.12, 0.12, 0.06, 0xfff3c4, 1.64, 1.05, z, 12, 0, PI / 2); B.cx(0.05, 0.13, 0.14, 0xb02020, -1.47, 0.82, z); }); B.cx(0.05, 0.36, 0.5, 0xb8bcc0, 1.6, 0.76, 0); [-1.6, 1.72].forEach(x => B.cil(0.05, 0.05, 1.3, 0xd8dce0, x, 0.44, 0, 6, PI / 2));
    rodas(B, [-1.05, 1.1], 0.66);
  }
  function padaria(B) {
    const c = 0xf0e2c4, c2 = 0x2f5a72, PAO = 0xc98a42;
    B.cx(3.7, 0.55, 1.6, c2, 0, 0.66, 0); B.cx(2.4, 1.3, 1.6, c, -0.62, 1.55, 0); for (let k = 0; k < 6; k++) B.cx(0.05, 1.3, 1.63, T ? 0xdccba6 : c, -1.7 + k * 0.42, 1.55, 0); B.cil(0.42, 0.42, 1.1, c2, 1.4, 0.76, 0, 14, PI / 2); B.cx(0.8, 0.6, 1.4, 0x35424c, 0.8, 1.4, 0); B.cx(0.86, 0.14, 1.5, c, 0.76, 1.76, 0); B.cx(2.6, 0.12, 1.7, c2, -0.62, 2.24, 0);
    // o pão comprido no teto e a janelinha com o toldo listrado
    B.cil(0.26, 0.26, 2.5, PAO, -0.6, 2.56, 0, 12, 0, PI / 2); [-1.85, 0.65].forEach(x => B.esf(0.26, PAO, x, 2.56, 0, 1.4, 1, 1)); for (let k = 0; k < 5; k++) B.cx(0.1, 0.05, 0.4, 0xf2d8a0, -1.6 + k * 0.5, 2.8, 0, 0, 0.7);
    [-0.82, 0.82].forEach(z => { B.cx(1.3, 0.6, 0.04, 0x4a3a2a, -0.62, 1.65, z); for (let k = 0; k < 6; k++) B.cx(0.22, 0.24, 0.12, k % 2 ? 0xffffff : 0xb8443a, -1.17 + k * 0.22, 2.02, z * 1.06); [-0.3, 0, 0.3].forEach(a => B.cx(0.1, 0.5, 0.06, PAO, -0.62 + a, 1.6, z * 1.02, 0, 0, 0.2)); });
    [-0.52, 0.52].forEach(z => { B.cil(0.14, 0.14, 0.08, 0xfff3c4, 1.84, 0.95, z, 12, 0, PI / 2); B.cx(0.05, 0.16, 0.16, 0xb02020, -1.86, 0.8, z); }); rodas(B, [-1.15, 1.2], 0.76, 0.34);
  }
  const GEOS = {}, geo = (k, f) => GEOS[k] || (GEOS[k] = (() => { const B = Bloco(); f(B); return B.geo(); })());
  const carro = cor => { const q = Math.random(); return q < 0.16 ? geo('padaria', padaria) : q < 0.62 ? geo('car' + cor, B => carrinho(B, cor)) : (typeof VISUAL !== 'undefined' && VISUAL.geoCarro(cor)) || null; };

  // ---------- 4. gente: malhas, coletes e lenços; tons de pele e cabelo bem variados ----------
  const PELE = [0xe8b894, 0x7a4a2c, 0xf4d6bc, 0xa8714a, 0xd9a57b, 0x5a3620, 0xf1c9a5, 0xc48a5c], CAB = [0x2b1d14, 0x111111, 0x8a3a1e, 0x1a1210, 0x6b4423, 0xb98a4b, 0x3a2a1e, 0xb8b4ac];
  const looks = [
    { camisa: 0xf0ece0, calca: 0x24344e, cachecol: 0xb8323a }, { camisa: 0x24344e, calca: 0xc8b894 }, { camisa: 0xe2c0c8, calca: 0x4a4a52 }, { camisa: 0x2a2e34, calca: 0x2a3a5a, cachecol: 0xe0d4b8 },
    { camisa: 0xdfe6ea, calca: 0x3b3b3b, colete: 0x6a5a48 }, { camisa: 0x9a3040, calca: 0x23262b }, { camisa: 0xc9b48a, calca: 0x3a4660, cachecol: 0x24487a }, { camisa: 0x5f7a6a, calca: 0xd8cdb6 },
    { camisa: 0xf4f1ea, calca: 0x5a4a3a, colete: 0x24487a }, { camisa: 0x7a6a9a, calca: 0x2a2f38 }, { camisa: 0xb8c8d8, calca: 0x4a4036, cachecol: 0xd8ae4a }, { camisa: 0xe8dcc0, calca: 0x24344e, boina: 0x7a2434 }
  ].flatMap((l, k) => [0, 1].map(q => ({ ...l, pele: PELE[(k * 3 + q * 5) % 8], cabelo: CAB[(k * 5 + q * 3) % 8] })));
  return { tribunal, mastro, carro, looks };
})();

// ---------- os dados do país ----------
PAISES.fr = {
  nome: 'França', para: 'a França', de: 'na França', em: 'na França', lon: 5, lat: 46,
  bandeira: PAISES.fr.bandeira,
  resumo: 'Paris · euro (€)', moeda: '€',
  ganho: 1e15, vezes: '1 quatrilhão de vezes',
  // RITMO da França: uma cidade só, com o prédio até o 7º andar. Medido por simulação (Resumo, versão 2.8).
  valor: [1], precos: [10], obra: [5], areas: [8], caixa: 100,
  cidades: ['Paris'], mapas: ['paris'],
  precisa: { pais: 'gb', filial: 0, andar: 5, texto: 'Construa o 5º andar em Londres' },
  // a regra: de tempos em tempos a torre do mapa cintila (o brilho é o upd() do mapa)
  regra: { nome: 'A torre que cintila', icone: '✨', curto: 'Torre acesa: tudo 3×', cada: 240, dura: 40, mult: 3,
    frase: 'a cada 4 minutos a torre de ferro cintila e, por 40 segundos, tudo o que o escritório fatura vale 3×.' },
  recursos: { r2: 'Apelação', t2: 'Corte de Apelação', a2: 'à', r3: 'Pedido de revisão', t3: 'Corte de Cassação', a3: 'à' },
  missaoDe: 'Missão na França',
  missoes: [
    { t: 'Ganhe a primeira sentença em Paris', p: s => [s.life > 0 ? 1 : 0, 1], alvo: { k: 'forum' } },
    { t: 'Leve a recepção de Paris ao nível 25', p: s => [s.rec.lvl, 25], alvo: { k: 'recep' } },
    { t: 'Aproveite 3 brilhos da torre', p: s => [s.cont.regra_fr || 0, 3] },
    { t: 'Construa o 3º andar em Paris', p: s => [s.n - 1, 3], alvo: { k: 'abrir' } },
    { t: 'Termine 2 casos especiais na França', p: s => [s.cont.caso_fr || 0, 2] },
    { t: 'Construa o 7º andar em Paris', p: s => [s.n - 1, 7], alvo: { k: 'abrir' } }
  ],
  personagem: 'elodie',
  chegada: [
    ['elodie', 'Bonjour, {voce}! Quer dizer bom dia. Sou a Élodie Marchand, advogada e guia de padarias nas horas vagas.', 'rua'],
    ['eu', 'Bonjour, Élodie! Que cheiro bom é esse?'],
    ['elodie', 'Pão quente, na caminhonete da esquina. Aqui a conta volta a ser em euro, e cada petição vale muito mais do que em Londres. Os preços acompanham, claro.', 'perto'],
    ['elodie', 'Está vendo a torre de ferro? A cada quatro minutos ela cintila. Paris inteira sai para olhar, e por quarenta segundos tudo rende três vezes mais.', 'rua'],
    ['elodie', 'O tribunal fica ali ao lado, e o prédio pode ir até o 7º andar. Allez! Quer dizer vamos.', 'forum']
  ],
  looks: FRANCA.looks,
  carros: { cores: [0x9fbfc4, 0xd8c47a, 0xc4553a, 0xe8e0d0, 0x3a5a7a, 0x7a9a7a, 0xb8bcc0], geo: FRANCA.carro },
  forum: { placa: 'PALAIS DE JUSTICE · TRIBUNAL', y: 5.62, z: 5.47, fundo: '#f4ead4', letra: '#24344e', desenho: (B, BJ) => FRANCA.tribunal(B, BJ) },
  mastro: B => FRANCA.mastro(B)
};
HIST.PERS.elodie = { n: 'Élodie Marchand', c: 'sua parceira em Paris', svg: () => HIST.rosto({ fundo: '#24487a', pele: '#e8bc98', sombra: '#d2a480', cab: '#2a1a14', est: 'curto', roupa: '#23262b', gola: '#b8323a', brinco: 1, sob: '#2a1a14' }) };
CONQ.push(
  { k: 'fr1', g: 'fr_regra', a: 1, pr: 5, n: 'Luzes de Paris', d: 'Aproveite 1 brilho da torre, na França.' },
  { k: 'fr2', g: 'fr_regra', a: 40, pr: 30, n: 'Nunca cansa de olhar', d: 'Aproveite 40 brilhos da torre.' },
  { k: 'fr3', g: 'fr_andar0', a: 4, pr: 40, n: 'Sacada de ferro', d: 'Construa o 4º andar em Paris.' },
  { k: 'fr4', g: 'fr_andar0', a: 7, pr: 60, n: 'França completa', d: 'Construa os 7 andares em Paris.' }
);
window.FRANCA = FRANCA;
