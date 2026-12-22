// Idle Advocacia 2.9 — Emirados: Dubai. Segue o modelo de js/pais-pt.js (explicação em js/paises.js).
// Tudo o que é do país está neste arquivo. Lugares simplificados e sem nome escrito; nenhuma marca nem pessoa real;
// nada de mesquita ou outro sinal de religião. O Direito aqui é brincadeira do jogo, não é informação.
const EMIRADOS = (() => {
  let T; const PI = Math.PI, AREIA = [0xe8d3a8, 0xe0c594, 0xf0dfba, 0xd8bc8c, 0xead8b4], FOLHA = [0x5f8a44, 0x6b9650, 0x557d3e];
  // tamareira: tronco grosso e reto, copa cheia e cachos dourados
  function tamareira(B, x, z, s = 1, y = 0) {
    const h = 4.6 * s, v = T.um(FOLHA), g = T.sr(0, 6), nt = T.POUCO ? 3 : 5, nf = T.POUCO ? 8 : 10; // na Baixa, menos folhas
    for (let k = 0; k < nt; k++) B.cil(0.23 * s, 0.18 * s, h / nt + 0.04, k % 2 ? 0x8a6c4a : 0x7a5e40, x, y + h * (k + 0.5) / nt, z, 7);
    for (let k = 0; k < nf; k++) { const alto = k % 2; B.em(x, y + h, z, g + k * PI * 2 / nf, () => {
      B.peca(new THREE.ConeGeometry(0.26, 1.5, 4, 1, true), v, 0.62 * s, (alto ? 0.62 : 0.2) * s, 0, 0, 0, -PI / 2 + (alto ? 0.75 : 0.28) + PI, s, s, s * 0.8);
      B.peca(new THREE.ConeGeometry(0.26, 1.5, 4, 1, true), T.claro(v, -0.04), 1.66 * s, (alto ? 0.72 : -0.12) * s, 0, 0, 0, -PI / 2 - (alto ? 0.45 : 0.6), s, s, s * 0.7); }); }
    B.esf(0.34 * s, T.claro(v, -0.06), x, y + h, z, 1, 0.8, 1, 0); [0.5, 2.6, 4.7].forEach(a => B.esf(0.17 * s, 0xd99a3a, x + Math.cos(a) * 0.36 * s, y + h - 0.36 * s, z + Math.sin(a) * 0.36 * s, 0.8, 1.4, 0.8, 0));
  }
  // casa antiga cor de areia, com a torre de vento (o ar-condicionado de antigamente)
  function casaVento(x, z, w, h, cor, torre) {
    const B = T.b.B, J = T.b.J, MA = 0x7a5636, d = 7; B.cx(w, h, d, cor, x, h / 2, z); B.cx(w + 0.2, 0.3, d + 0.2, T.claro(cor, 0.06), x, h, z);
    for (let k = 0; k < Math.round(w / 1.1); k++) B.cx(0.5, 0.42, 0.3, cor, x - w / 2 + 0.55 + k * 1.1, h + 0.32, z + d / 2 - 0.12);
    for (let k = 0; k < Math.round(w / 1.6); k++) B.cil(0.08, 0.08, 0.5, MA, x - w / 2 + 0.8 + k * 1.6, h - 0.55, z + d / 2 + 0.1, 5, PI / 2);
    B.cx(1.2, 2.2, 0.1, MA, x, 1.1, z + d / 2 + 0.03); B.cx(1.5, 0.18, 0.16, T.claro(cor, -0.1), x, 2.32, z + d / 2 + 0.05);
    [-w * 0.32, w * 0.32].forEach(a => { J.cx(0.8, 1.1, 0.1, 0, x + a, h * 0.52, z + d / 2 + 0.02); [-0.22, 0.22].forEach(c => B.cx(0.06, 1.1, 0.06, MA, x + a + c, h * 0.52, z + d / 2 + 0.07)); B.cx(1.0, 0.1, 0.14, MA, x + a, h * 0.52 + 0.6, z + d / 2 + 0.05); });
    if (torre) { const tx = x + (torre > 0 ? 1 : -1) * w * 0.27, tz = z - 0.8, H = h + 4.6; B.cx(2.3, H, 2.3, cor, tx, H / 2, tz); B.cx(2.6, 0.26, 2.6, T.claro(cor, 0.07), tx, H, tz); B.cx(2.5, 0.16, 2.5, T.claro(cor, -0.08), tx, H - 2.9, tz);
      [-0.7, 0, 0.7].forEach(a => { B.cx(0.42, 2.2, 0.06, 0x6a5238, tx + a, H - 1.4, tz + 1.15); B.cx(0.06, 2.2, 0.42, 0x6a5238, tx + 1.15, H - 1.4, tz + a); B.cx(0.06, 2.2, 0.42, 0x6a5238, tx - 1.15, H - 1.4, tz + a); }); }
  }
  // barco de madeira coberto, que atravessa o canal
  function abra(M) { T.casco(M, 7.6, 2.3, 1.0, 0x7a5030); M.cx(6, 0.12, 2.0, 0xb98a5a, -0.3, 0.86, 0); [-2.4, 0, 2.0].forEach(x => [-0.9, 0.9].forEach(z => M.cx(0.1, 1.6, 0.1, 0x5a3a22, x, 1.6, z))); M.cx(5.4, 0.14, 2.4, 0xf0e6cc, -0.2, 2.45, 0); M.cx(5.44, 0.26, 0.05, 0xc8553a, -0.2, 2.32, 1.2); M.cx(5.44, 0.26, 0.05, 0xc8553a, -0.2, 2.32, -1.2); M.cx(3.4, 0.36, 0.5, 0x8a5c38, -0.3, 1.08, 0); }
  const FONTE = { me: null, t: 0 };

  CENARIO.registrar('dubai', f => {
    T = f;
    return {
      ceu: 0xd4e6ee, forca: 0.5, neblina: [130, 460], tarde: 0xffb46a,
      f() {
        const { terreno, ruaFundo, avenida, calcadas, faixa, agua, espuma, lago, predio, anda, postes, sr, um, luzes, claro, qtd, POUCO, casco } = T, B = T.b.B, b = T.b;
        terreno('areia', 0xf6e8c8, 90); ruaFundo(-40); avenida(-27.5, 8, 0xe2d8c2);
        calcadas((S, x, z, s, t, k) => t ? (S.esf(0.62 * s, 0xd85a8a, x, 0.75 * s, z, 1.15, 0.8, 1.15, 1), S.esf(0.5 * s, 0xe87aa4, x + 0.5 * s, 0.6 * s, z + 0.3 * s, 1, 0.8, 1, 1), S.esf(0.5 * s, 0x5f8a44, x - 0.4 * s, 0.45 * s, z - 0.2 * s, 1.2, 0.7, 1.2, 1)) : tamareira(S, x, z, s * 0.95));
        faixa(36, 80, -7, 6.6, 0x9cbf6a, -0.04); faixa(-80, -57, -6, 6.6, 0x9cbf6a, -0.04); for (let x = -76; x < -58; x += 5.5) tamareira(B, x, -4.6, 1.15); for (let x = 52; x < 80; x += 6.5) tamareira(B, x, -4.6, 1.15);

        // dunas ao longe
        [[-170, -210, 90, 34, 17], [-70, -250, 110, 36, 20], [40, -262, 120, 38, 19], [-230, -150, 60, 40, 15], [-110, -226, 70, 24, 13]].forEach(([x, z, rx, rz, h], k) => T.morro(x, z, rx, rz, h, T.corMorro(0xe6c48c, 0xf2d8a4, h), { rug: 0.07, s: k * 1.7, pot: 1.35 }));

        // metrô no alto, com o trem azul
        const mz = -35.5; B.cx(560, 0.6, 3.6, 0xe9e2d2, 5, 5.4, mz); [-1.75, 1.75].forEach(d => B.cx(560, 0.5, 0.16, 0xd8cfba, 5, 5.9, mz + d));
        for (let x = -138; x < 150; x += 14) { const q = Math.abs(x - 20.7) < 3.4 ? x + 5 : x; B.cil(0.75, 0.6, 5.2, 0xdcd3bf, q, 2.6, mz, 10); B.cx(1.6, 0.6, 3.2, 0xdcd3bf, q, 4.9, mz); }
        anda(M => { for (let k = 0; k < 4; k++) { const x = -13.5 + k * 9; M.cx(8.7, 1.8, 2.2, 0xe8eef2, x, 1.2, 0); M.cx(8.72, 0.8, 2.24, 0x27465e, x, 1.5, 0); M.cx(8.72, 0.24, 2.24, 0x3a9ac4, x, 0.72, 0); M.cx(8.4, 0.3, 1.8, 0xf6f8fa, x, 2.2, 0); } [-1, 1].forEach(l => M.peca(new THREE.SphereGeometry(1, 10, 6), 0x3a9ac4, l * 17.8, 1.2, 0, 0, 0, 0, 1.6, 0.92, 1.1)); }, null, -210, 220, 15, 5.7, mz);
        // estação em casca dourada
        [58].forEach(x => { B.peca(new THREE.SphereGeometry(1, 18, 8, 0, PI * 2, 0, PI / 2), 0xd8a94a, x, 5.2, mz, 0, 0, 0, 10.5, 5.2, 4); b.V.peca(new THREE.SphereGeometry(1, 18, 8, 0, PI * 2, 0, PI / 2), 0xbfe0ee, x, 5.0, mz + 0.4, 0, 0, 0, 9.4, 4.4, 4.05, [5, 2]); B.cx(17, 5, 5, 0xe9e2d2, x, 2.5, mz); b.J.cx(14, 2.6, 0.1, 0, x, 2.0, mz + 2.52); });

        // lago com as fontes, ao pé da torre mais alta
        const lx = -36, lz = -58; lago(lx, lz, 26, 12.5, 0x4fc0cc, 0x2a90a8, 0xe6dcc4, 0.03); B.cx(56, 0.08, 4, 0xe6dcc4, lx, 0.0, -43.6); for (let x = lx - 26; x <= lx + 26; x += 7.4) if (Math.abs(x - 20.7) > 4) tamareira(B, x, -43.4, 1.2);
        { const M = Bloco(); for (let k = 0; k < (POUCO ? 12 : 26); k++) { const a = k / (POUCO ? 12 : 26) * PI * 2, h = 5 + 2.2 * Math.sin(a * 3); M.peca(new THREE.CylinderGeometry(0.42, 0.12, 1, 6), 0xf4fbff, lx + Math.cos(a) * 17, h / 2, lz + Math.sin(a) * 6.2, 0, 0, 0, 1, h, 1); }
          for (let k = -3; k <= 3; k++) M.peca(new THREE.CylinderGeometry(0.6, 0.16, 1, 6), 0xffffff, lx + k * 3.6, 6 - Math.abs(k), lz, 0, 0, 0, 1, 12 - Math.abs(k) * 2, 1);
          FONTE.me = M.malha(T.guardar(new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.72, emissive: 0x334a55 })), false, T.G); FONTE.me.receiveShadow = false; for (let k = 0; k < 8; k++) luzes.push(lx + Math.cos(k * PI / 4) * 17, 1.4, lz + Math.sin(k * PI / 4) * 6.2); }
        // a torre mais alta: três braços que vão recuando em degraus até a ponta
        { const x = lx, z = -100, C = 0xc4d4de; let y = 0; [[9.4, 15], [8.5, 13], [7.6, 13], [6.7, 12], [5.7, 11], [4.7, 10], [3.6, 9], [2.6, 8]].forEach(([r, h], k) => {
            b.V.peca(new THREE.CylinderGeometry(r * 0.5, r * 0.5, h, 9), C, x, y + h / 2, z, 0, 0, 0, 1, 1, 1, [6, h / 5]);
            for (let j = 0; j < 3; j++) { const a = PI / 2 + j * PI * 2 / 3 + 0.35, q = r * (j === k % 3 ? 0.62 : 0.84), hh = h * (j === k % 3 ? 0.55 : 1); b.V.peca(new THREE.CylinderGeometry(r * 0.3, r * 0.3, hh, 9), claro(C, j * 0.02), x + Math.cos(a) * q, y + hh / 2, z + Math.sin(a) * q, 0, 0, 0, 1, 1, 1, [4, hh / 5]); B.cil(r * 0.32, r * 0.32, 0.3, 0xf0f4f6, x + Math.cos(a) * q, y + hh, z + Math.sin(a) * q, 9); }
            y += h; B.cil(r * 0.52, r * 0.52, 0.35, 0xf0f4f6, x, y, z, 9); luzes.push(x, y, z + r); });
          B.cil(0.5, 1.1, 9, 0xd8e2e8, x, y + 4.5, z, 8); B.cil(0.1, 0.45, 13, 0xe4ecf0, x, y + 15, z, 6); luzes.push(x, y + 21, z); B.cil(17, 18, 1.2, 0xe6dcc4, x, 0.5, z, 24); }

        // outras torres: a torcida, a de vela no mar, as gêmeas de topo inclinado e a moldura dourada
        { const x = 45, z = -86; for (let k = 0; k < 17; k++) b.V.cx(10 - k * 0.08, 3.1, 10 - k * 0.08, k % 2 ? 0xb4ccd8 : 0xc4d8e2, x, 1.55 + k * 3.1, z, 0, k * 0.09, 0, [3, 0.5]); B.cx(9, 0.5, 9, 0xeef2f4, x, 53, z, 0, 1.53); luzes.push(x, 54, z + 5); }
        [[62, -76, 40], [74, -78, 46]].forEach(([x, z, h]) => { b.V.cx(8.5, h, 8.5, 0x9fc0d0, x, h / 2, z, 0, 0, 0, [2, Math.round(h / 6.8)]); T.telhado(B, x, h, z, 8.6, 6, 8.6, 0xdfe8ec, true); B.cx(0.3, h, 0.3, 0xf0f4f6, x - 4.2, h / 2, z + 4.3); B.cx(0.3, h, 0.3, 0xf0f4f6, x + 4.2, h / 2, z + 4.3); });
        { const x = -80, z = -92, O = 0xe0b03c, O2 = 0xc8952a, H = 34; [-9, 9].forEach(a => { B.cx(4.4, H, 3.4, O, x + a, H / 2, z); for (let y = 3; y < H - 3; y += 3) B.cx(3.2, 1.7, 3.5, O2, x + a, y, z); }); B.cx(22.4, 4.4, 3.6, O, x, H, z); b.V.cx(13, 1.5, 3.7, 0xcfe6f0, x, H, z, 0, 0, 0, [3, 0.5]); B.cx(22.4, 2.4, 3.6, O, x, 1.2, z); B.cx(22.6, 0.4, 3.9, 0xf4d27a, x, H + 2.3, z); luzes.push(x - 9, H + 2, z + 2, x, H + 2, z + 2, x + 9, H + 2, z + 2); }
        // o mar à direita, a praia e a torre em forma de vela na ilha
        agua(-104, -330, 0x5fd0cc, 0x2a86a8, { x0: 70, x1: 380, rapido: 1.6 }); B.cx(300, 0.06, 5, 0xfdf6e2, 225, 0.0, -103);
        { const x = 118, z = -132, H = 50; B.cil(15, 17, 2, 0xe6d6b0, x, 0.4, z, 20); const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(11, 0); s.quadraticCurveTo(12.4, H * 0.62, 0, H); s.closePath(); B.peca(new THREE.ExtrudeGeometry(s, { depth: 7, bevelEnabled: false, curveSegments: 12 }), 0xfbfbf8, x - 5, 1, z - 3.5);
          for (let k = 1; k < 9; k++) { const y = 1 + k * H / 10, w = 10.6 * (1 - Math.pow(k / 10, 2.2)); b.J.cx(w * 0.86, 1.5, 7.2, 0, x - 5 + w * 0.5, y, z); } B.cx(0.9, H + 7, 0.9, 0xe4eaee, x - 5.6, H / 2 + 3, z); B.cil(2.6, 2.0, 0.6, 0xf0f4f6, x - 7.6, H * 0.86, z, 14); luzes.push(x - 5, H + 6, z); for (let k = -2; k <= 2; k++) tamareira(B, x + k * 5, z + 13, 1.3, 1.2); B.cx(2.4, 0.5, 28, 0xe6dcc4, x - 2, 0.5, z + 26); }
        [[98, -120, 1.3, 0.4], [150, -124, 1.5, 2.8], [172, -146, 1.6, 0.2], [82, -142, 1.3, 3]].forEach(([x, z, s, r]) => T.veleiro(B, x, z, s, r)); anda(M => { casco(M, 11, 3, 1.6, 0xffffff); M.cx(6, 1.3, 2.2, 0xffffff, -0.8, 1.9, 0); M.cx(6.04, 0.6, 2.24, 0x27465e, -0.7, 2.0, 0); M.cx(3.4, 0.9, 1.9, 0xffffff, -1.4, 2.9, 0); }, null, 76, 240, 4, 0.1, -113, 0.08);

        // avenida das torres: prédios claros e de vidro
        const TC = [0xdfe6ea, 0xb8d0dc, 0xeadfc8, 0xa8c4d2, 0xe6e8e6, 0xc8d8e0];
        [[34, -52, 20], [48, -54, 30, 1], [62, -52, 22], [76, -55, 33, 1], [90, -53, 25], [104, -58, 36, 1], [30, -70, 34, 1], [92, -74, 44, 1], [108, -80, 38], [28, -108, 50, 1], [60, -104, 56, 1], [80, -98, 48], [-8, -92, 38, 1], [-14, -114, 50], [-60, -112, 42, 1], [-106, -92, 34], [-120, -102, 46, 1], [-136, -84, 30], [8, -106, 44]].forEach(([x, z, h, v], k) => { predio(x, z, sr(9, 11), 10, h * 0.9, um(TC), { t: v ? 'V' : 'P', coroa: k % 4 === 1, corPe: 0xd8ccb4 }); if (h > 40) luzes.push(x, h * 0.9 + 3, z + 4); });

        // bairro antigo, à esquerda, com o canal e os barcos
        lago(-106, -50, 32, 8, 0x6fc0bc, 0x3a8a98, 0xd8c49a, 0.02); for (let x = -124; x < -56; x += 8.2) casaVento(x + 3, -12.5, sr(6.6, 7.8), sr(4, 6), um(AREIA), [0, 1, -1][Math.round((x + 124) / 8.2) % 3]); for (let x = 46; x < 122; x += 8.2) casaVento(x + 3, -12.5, sr(6.6, 7.8), sr(4, 6), um(AREIA), [1, 0, -1][Math.round((x - 46) / 8.2) % 3]);
        for (let k = 0; k < 6; k++) casaVento(-120 + k * 10, -66, 8.4, sr(4.4, 6.4), um(AREIA), [1, 0, -1][k % 3]); [[-122, -48, 0.3], [-104, -52, 2.8], [-86, -48, 0.2]].forEach(([x, z, r]) => B.em(x, 0, z, r, () => abra(B)));
        // toldos do mercado, com pilhas de especiarias e tecidos
        for (let k = 0; k < 7; k++) { const x = -112 + k * 6.6; [-1, 1].forEach(a => [-1, 1].forEach(c => B.cx(0.1, 2.5, 0.1, 0x7a5636, x + a * 2.2, 1.25, -40.8 + c * 1.1))); B.cx(5, 0.1, 2.9, [0xc8553a, 0x3a8a8a, 0xe0a63a, 0x8a4a6a][k % 4], x, 2.6, -40.8, 0.14); B.cx(4.4, 0.8, 1.6, 0x9a7048, x, 0.4, -40.8); for (let i = 0; i < 5; i++) B.cone(0.36, 0.5, [0xd8a02a, 0xb8432a, 0x8a5a2a, 0xe0c060, 0x7a8a3a][(i + k) % 5], x - 1.6 + i * 0.8, 1.04, -40.7, 8); }
        for (let x = -50; x < 120; x += 10) if (Math.abs(x - 20.7) > 5 && Math.abs(x - 58) > 11) tamareira(B, x, -33 + sr(-0.4, 0.2), 1.1); postes(-31.6);
      }
    };
  });
  // as fontes sobem e descem (na qualidade Baixa ficam paradas)
  function tick(dt) { const m = FONTE.me; if (!m || !m.parent || !m.parent.parent || T.POUCO) return; FONTE.t += dt; m.scale.y = 0.62 + 0.38 * Math.sin(FONTE.t * 1.1) * Math.sin(FONTE.t * 0.37 + 1); }

  // cada andar pronto do prédio faz tudo render mais POR
  const POR = 0.1, sempre = S => 1 + POR * Math.max(0, S.n - 1);

  // ---------- tribunal: pedra clara, arcos altos, sombra de treliça e vidro ----------
  function tribunal(B, BJ) {
    const X = 28.3, PE = 0xf6eedc, PE2 = 0xe2d3b4, AR = 0xeadbbc, VI = 0x2f7f8a, OURO = 0xd0a24a, SO = 0xc4ab7c;
    B.cx(11.6, 0.45, 10.4, PE2, X, 0.22, 0.8); for (let k = 0; k < 3; k++) B.cx(10.4 - k * 0.3, 0.16, 0.5, PE, X, 0.08 + k * 0.16, 6.95 - k * 0.42);
    [22.95, 33.65].forEach(x => { B.cx(0.9, 0.7, 0.9, PE2, x, 0.35, 6.4); B.cil(0.34, 0.26, 0.5, 0xc98a5a, x, 0.95, 6.4, 10); tamareiraFixa(B, x, 6.4, 0.42, 1.1); });
    B.cx(10.6, 6.3, 6.8, AR, X, 3.6, -1.2); B.cx(10.8, 0.7, 7.0, PE2, X, 0.8, -1.2); B.cx(11.0, 0.3, 7.2, PE, X, 6.85, -1.2); B.cx(11.3, 0.16, 7.5, PE2, X, 7.05, -1.2);
    // frente com cinco arcos altos e finos
    const s = new THREE.Shape(); s.moveTo(-5.7, 0); s.lineTo(5.7, 0); s.lineTo(5.7, 4.9); s.lineTo(-5.7, 4.9); s.closePath();
    [[-4.4, 0.78, 3.5], [-2.4, 0.78, 3.5], [0, 1.2, 3.75], [2.4, 0.78, 3.5], [4.4, 0.78, 3.5]].forEach(([x, r, t]) => { const h = new THREE.Path(), y = t - r; h.moveTo(x - r, 0.02); h.lineTo(x - r, y); h.quadraticCurveTo(x - r, y + r * 0.85, x, t); h.quadraticCurveTo(x + r, y + r * 0.85, x + r, y); h.lineTo(x + r, 0.02); h.closePath(); s.holes.push(h); });
    B.peca(new THREE.ExtrudeGeometry(s, { depth: 0.55, bevelEnabled: false, curveSegments: 10 }), PE, X, 0.45, 4.8); B.cx(11.6, 0.2, 3.7, PE2, X, 5.4, 3.65); B.cx(11.8, 0.14, 3.9, PE, X, 5.56, 3.65); [23.0, 33.6].forEach(x => B.cx(0.5, 4.8, 3.0, AR, x, 2.85, 3.6));
    // muretas de pontas no alto da varanda e do prédio
    for (let k = -8; k <= 8; k++) { B.cx(0.4, 0.44, 0.24, PE, X + k * 0.68, 5.84, 5.4); B.cx(0.4, 0.44, 0.24, PE, X + k * 0.68, 7.34, 2.3); }
    // porta de madeira escura e vidros atrás dos arcos
    B.cx(2.6, 3.4, 0.12, PE2, X, 2.15, 2.22); B.cx(2.1, 2.9, 0.1, 0x5a3a24, X, 1.9, 2.28); B.cx(0.05, 2.9, 0.12, OURO, X, 1.9, 2.31); [-0.52, 0.52].forEach(a => [0.95, 1.9, 2.85].forEach(y => B.cx(0.72, 0.7, 0.03, 0x6e4a30, X + a, y, 2.34))); [-0.16, 0.16].forEach(a => B.cil(0.05, 0.05, 0.5, OURO, X + a, 1.9, 2.4, 6));
    [-4.4, -2.4, 2.4, 4.4].forEach(a => { BJ.cx(1.2, 2.5, 0.05, 0, X + a, 2.2, 2.24); for (let i = -2; i <= 2; i++) { B.cx(0.05, 2.5, 0.05, SO, X + a + i * 0.28, 2.2, 2.29); } for (let j = 0; j < 8; j++) B.cx(1.2, 0.05, 0.05, SO, X + a, 1.1 + j * 0.32, 2.29); });
    // andar de cima: janelas altas com treliça
    for (let k = -3; k <= 3; k++) { const x = X + k * 1.4; BJ.cx(0.78, 1.0, 0.05, 0, x, 6.2, 2.23); B.cx(0.94, 0.08, 0.1, SO, x, 6.74, 2.26); }
    [-3.6, -1.2, 1.2].forEach(z => [2.4, 5.3].forEach(y => { BJ.cx(0.05, 1.7, 1.0, 0, 22.97, y, z); B.cx(0.12, 0.12, 1.3, SO, 22.93, y + 0.92, z); [-0.3, 0, 0.3].forEach(a => B.cx(0.06, 1.7, 0.05, SO, 22.93, y, z + a)); }));
    // torres de vento nos cantos e a caixa de vidro no meio do telhado
    [-4.0, 4.0].forEach(a => { B.cx(2.0, 3.6, 2.0, AR, X + a, 8.8, -1.6); B.cx(2.3, 0.22, 2.3, PE, X + a, 10.6, -1.6); B.cx(2.2, 0.14, 2.2, PE2, X + a, 8.4, -1.6); [-0.6, 0, 0.6].forEach(c => { B.cx(0.36, 1.7, 0.06, 0x7a6244, X + a + c, 9.5, -0.6); [-1, 1].forEach(l => B.cx(0.06, 1.7, 0.36, 0x7a6244, X + a + l * 1.0, 9.5, -1.6 + c)); }); });
    B.cx(4.2, 1.8, 3.2, VI, X, 8.0, -1.4); for (let i = -3; i <= 3; i++) B.cx(0.08, 1.8, 3.26, 0xe8eef0, X + i * 0.68, 8.0, -1.4); B.cx(4.6, 0.2, 3.6, PE, X, 8.95, -1.4);
    // balança dourada
    const yb = 6.55, zb = 4.6; B.cx(1.8, 0.2, 0.6, PE2, X, 5.72, zb); B.cx(0.08, 1.15, 0.08, OURO, X, yb - 0.2, zb); B.cx(1.5, 0.08, 0.08, OURO, X, yb + 0.32, zb); [-0.68, 0.68].forEach(a => { B.cx(0.03, 0.38, 0.03, OURO, X + a, yb + 0.12, zb); B.cil(0.27, 0.13, 0.11, OURO, X + a, yb - 0.1, zb, 10); });
  }
  // palmeirinha de vaso (o tribunal é montado fora do sorteio do mapa)
  function tamareiraFixa(B, x, z, s, y) { B.cil(0.12 * s, 0.18 * s, 1.6 * s, 0x7a5e40, x, y + 0.8 * s, z, 6); for (let k = 0; k < 7; k++) B.em(x, y + 1.6 * s, z, k * PI * 2 / 7, () => { B.peca(new THREE.ConeGeometry(0.26, 1.5, 4, 1, true), 0x5f8a44, 0.6 * s, 0.35 * s, 0, 0, 0, PI / 2 + 0.5, s, s, s); B.peca(new THREE.ConeGeometry(0.24, 1.3, 4, 1, true), 0x6b9650, 1.5 * s, 0.35 * s, 0, 0, 0, -PI / 2 - 0.5, s, s, s); }); }

  // ---------- carros: utilitário alto de passeio no deserto, esportivo baixo e táxi ----------
  const GEOS = {}; let vez = 0; const ESPORTE = [0xf2b81e, 0xe8602a, 0xf6f6f2, 0x2aa0a8, 0xc8a24a];
  function geoCarro(cor) {
    const t = vez++ % 7, tipo = t === 1 ? 'taxi' : t === 3 || t === 6 ? 'esporte' : 'alto', c0 = tipo === 'esporte' ? ESPORTE[vez % 5] : cor, k = tipo === 'taxi' ? tipo : tipo + c0; if (GEOS[k]) return GEOS[k];
    const B = Bloco(), VI = 0x26323c, roda = (x, z, r, l = 0.24) => { B.cil(r, r, l, 0x1a1a1a, x, r, z, 14, PI / 2); B.cil(r * 0.6, r * 0.6, l + 0.02, 0xc8ccd0, x, r, z, 8, PI / 2); }, esc = c => new THREE.Color(c).offsetHSL(0, 0, -0.08).getHex();
    if (tipo === 'esporte') {
      B.cx(4.1, 0.34, 1.8, c0, 0, 0.5, 0); B.cx(4.0, 0.14, 1.76, 0x23262b, 0, 0.27, 0); B.cx(1.6, 0.16, 1.7, c0, 1.15, 0.72, 0, 0, 0, -0.12); B.cx(1.3, 0.2, 1.7, c0, -1.35, 0.76, 0); B.cx(1.7, 0.42, 1.36, VI, -0.3, 0.92, 0); B.cx(1.0, 0.07, 1.3, c0, -0.45, 1.15, 0); B.cx(0.8, 0.07, 1.32, VI, 0.6, 0.92, 0, 0, 0, -0.55); B.cx(0.9, 0.07, 1.3, c0, -1.3, 1.0, 0, 0, 0, 0.35);
      B.cx(0.3, 0.06, 1.8, 0x23262b, -1.95, 1.12, 0); [-0.7, 0.7].forEach(z => { B.cx(0.08, 0.26, 0.08, 0x23262b, -1.92, 0.98, z); B.cx(0.8, 0.2, 0.05, 0x23262b, -0.95, 0.62, z * 1.3); B.cx(0.05, 0.1, 0.44, 0xfff3c4, 2.05, 0.6, z * 0.85); }); B.cx(0.05, 0.08, 1.5, 0xc02424, -2.06, 0.68, 0); [-1.28, 1.28].forEach(x => { roda(x, 0.8, 0.34, 0.3); roda(x, -0.8, 0.34, 0.3); });
    } else if (tipo === 'taxi') {
      const c = 0xeadfc4, v = 0xb8404a; B.cx(4.0, 0.56, 1.66, c, 0, 0.6, 0); B.cx(3.9, 0.16, 1.62, esc(c), 0, 0.29, 0); B.cx(2.3, 0.54, 1.48, VI, -0.3, 1.13, 0); B.cx(2.0, 0.12, 1.5, v, -0.35, 1.43, 0); [-1.36, -0.32, 0.72].forEach(x => [-0.75, 0.75].forEach(z => B.cx(0.1, 0.56, 0.03, c, x, 1.13, z))); B.cx(0.5, 0.08, 1.46, VI, 0.92, 1.1, 0, 0, 0, -0.9);
      B.cx(0.3, 0.17, 0.7, 0xfff4cc, -0.3, 1.57, 0); [-1.26, 1.26].forEach(x => { roda(x, 0.76, 0.31); roda(x, -0.76, 0.31); }); [-0.56, 0.56].forEach(z => { B.cx(0.05, 0.14, 0.32, 0xfff3c4, 2.0, 0.68, z); B.cx(0.05, 0.14, 0.3, 0xb02020, -2.0, 0.7, z); });
    } else {
      B.cx(4.1, 0.72, 1.8, cor, 0, 0.92, 0); B.cx(4.2, 0.24, 1.84, 0x3a3f46, 0, 0.52, 0); B.cx(2.9, 0.7, 1.6, VI, -0.5, 1.6, 0); B.cx(2.95, 0.12, 1.68, cor, -0.52, 2.0, 0); [-1.95, -0.95, 0.05, 0.9].forEach(x => [-0.81, 0.81].forEach(z => B.cx(0.13, 0.72, 0.04, cor, x, 1.6, z))); B.cx(0.1, 0.7, 1.62, cor, -1.98, 1.6, 0); B.cx(1.1, 0.1, 1.7, esc(cor), 1.4, 1.32, 0);
      [-0.7, 0.7].forEach(z => B.cx(2.4, 0.07, 0.07, 0x23262b, -0.55, 2.16, z)); [-1.4, -0.5, 0.4].forEach(x => B.cx(0.07, 0.07, 1.4, 0x23262b, x, 2.16, 0)); B.cx(1.1, 0.3, 0.9, 0xb98a5a, -0.8, 2.34, 0); B.cil(0.38, 0.38, 0.2, 0x1a1a1a, -2.2, 1.25, 0.25, 14, 0, PI / 2);
      [-1.3, 1.3].forEach(x => { roda(x, 0.82, 0.42, 0.3); roda(x, -0.82, 0.42, 0.3); }); [-0.62, 0.62].forEach(z => { B.cx(0.05, 0.22, 0.3, 0xfff3c4, 2.06, 1.0, z); B.cx(0.05, 0.3, 0.16, 0xb02020, -2.06, 1.0, z * 1.2); });
    }
    return (GEOS[k] = B.geo());
  }
  // gente do mundo todo: linho claro, camisa, terno leve; tons de pele e cabelo bem variados
  const GENTE = { peles: [0xf1c9a5, 0xd9a57b, 0xa8714a, 0x7a4a2c, 0xe0b48c, 0x5a3620, 0xc48a5c], cabelos: [0x1a1210, 0x111111, 0x2b1d14, 0x6b4423, 0x555555, 0xb98a4b, 0x1a1210], roupas: [0xf8f5ec, 0xe6dcc4, 0xb8d4e0, 0xf4ead4, 0x2f4a6a, 0xd8a890, 0x9cc4b4, 0xffffff, 0x8a6a8a, 0xc8b48a], calcas: [0xd8ccb0, 0xf0ebdc, 0x2a3a5a, 0xb8a684, 0x4a4a4a] };
  const looks = GENTE.roupas.flatMap((r, k) => [0, 1, 2].map(q => Object.assign({ camisa: r, calca: GENTE.calcas[(k + q * 2) % 5], pele: GENTE.peles[(k * 3 + q * 5) % 7], cabelo: GENTE.cabelos[(k * 5 + q * 3) % 7] }, k % 5 === 2 && q === 1 ? { colete: 0x3a4a5a } : {})));
  return { tribunal, geoCarro, looks, tick, sempre, POR, FONTE };
})();

PAISES.ae = {
  nome: 'Emirados', para: 'os Emirados', em: 'nos Emirados', de: 'nos Emirados', lon: PAISES.ae.lon, lat: PAISES.ae.lat, bandeira: PAISES.ae.bandeira,
  resumo: 'Dubai · dirham (Dh)', moeda: 'Dh',
  ganho: 1e21, vezes: '1 sextilhão de vezes',
  // RITMO dos Emirados: uma cidade só, até o 7º andar. Medido por simulação com a 2.8 pronta (Resumo, versão 2.9).
  valor: [1], precos: [11], obra: [5.5], areas: [8], caixa: 100,
  cidades: ['Dubai'], mapas: ['dubai'],
  precisa: { pais: 'jp', filial: 0, andar: 4, texto: 'Construa o 4º andar em Tóquio' },
  regra: { nome: 'A vista do alto', icone: '🏙️', curto: 'Vista do alto', sempre: S => EMIRADOS.sempre(S), frase: 'cada andar pronto do seu prédio faz o escritório inteiro render mais 10%, o tempo todo.' },
  tick: dt => EMIRADOS.tick(dt),
  linhaForum: S => ['Vista do alto', '+' + Math.round((EMIRADOS.sempre(S) - 1) * 100) + '%', '+10% em tudo a cada andar'],
  recursos: { r2: 'Recurso', t2: 'Tribunal de Recursos', a2: 'ao', r3: 'Recurso final', t3: 'Tribunal Superior', a3: 'ao' },
  missaoDe: 'Missão nos Emirados',
  missoes: [
    { t: 'Ganhe a primeira sentença nos Emirados', p: s => [s.life > 0 ? 1 : 0, 1], alvo: { k: 'forum' } },
    { t: 'Leve a recepção de Dubai ao nível 20', p: s => [s.rec.lvl, 20], alvo: { k: 'recep' } },
    { t: 'Chegue a +30% com a vista do alto (3º andar)', p: s => [s.n - 1, 3], alvo: { k: 'abrir' } },
    { t: 'Construa o 5º andar em Dubai', p: s => [s.n - 1, 5], alvo: { k: 'abrir' } },
    { t: 'Leve a primeira sala ao nível 50', p: s => [s.set[0].lvl, 50], alvo: { k: 'set', i: 0 } },
    { t: 'Construa o 7º andar em Dubai', p: s => [s.n - 1, 7], alvo: { k: 'abrir' } }
  ],
  personagem: 'layla',
  chegada: [
    ['layla', '{voce}, que bom que chegou! Sou Layla Karam, advogada aqui em Dubai. O Dr. Otávio disse que você gosta de prédio alto.', 'rua'],
    ['eu', 'Muito prazer, Dra. Layla! Prédio alto é comigo. Onde fica o meu?'],
    ['layla', 'Por enquanto é uma sala no térreo, com recepção e o tribunal ao lado. Aqui se paga em dirhams: cada petição vale muito mais, e os preços também.', 'forum'],
    ['layla', 'Mas repare na cidade: aqui todo mundo quer ver mais longe. Cada andar que você constrói faz o escritório inteiro render mais 10%.', 'rua'],
    ['layla', 'Ou seja: construa para cima! Eu trouxe água e um café com cardamomo. Vamos começar?', 'perto']
  ],
  looks: EMIRADOS.looks,
  carros: { cores: [0xf6f4ee, 0xe0cfa8, 0x23262b, 0xb8bcc0, 0x7a2434, 0x3a5a6a, 0xf6f4ee], geo: cor => EMIRADOS.geoCarro(cor) },
  forum: { placa: 'TRIBUNAL DE DUBAI', y: 4.86, z: 5.42, fundo: '#2f7f8a', letra: '#fdf6e6', desenho: (B, BJ) => EMIRADOS.tribunal(B, BJ) },
  mastro: B => { B.cil(0.05, 0.05, 7, 0xcfcfcf, 34.4, 3.5, 6.6, 8); [[0x2a7a44, 6.69], [0xf6f6f6, 6.4], [0x23262b, 6.11]].forEach(([c, y]) => B.cx(1.02, 0.29, 0.02, c, 35.26, y, 6.6)); B.cx(0.34, 0.87, 0.02, 0xc4303a, 34.6, 6.4, 6.6); },
  casos: {
    nomes: { galo: 'Sra. Farida', bolo: 'Noor, confeiteira', geladeira: 'Sr. Anwar', pousada: 'Priya e Omar', padeiro: 'Sr. Samir', costureira: 'Sra. Zahra', pipoca: 'Dalia', relogio: 'Tariq', molho: 'Chef Nadim', sombra: 'Sr. Faisal', praca: 'Amigos da Praça' },
    lista: [
      { k: 'elevador', a: 0, so: ['ae'], t: 'O elevador que parava em todos', n: { ae: 'Sr. Nabil' }, r: { fundo: '#2f7f8a', pele: '#c98e66', sombra: '#b47c56', cab: '#1a1210', est: 'curto', roupa: '#e6dcc4', barba: '#1a1210', sob: '#1a1210' },
        f: 'Venderam ao Sr. Nabil um “elevador direto” para o 90º andar. Ele para nos noventa. A construtora diz que “direto é o caminho, não a viagem”.',
        prova: [['O anúncio: “do térreo à sua porta sem parar”', 2, 'Sem parar. Estava escrito, e em letra grande.'], ['O vídeo da viagem inteira', 1, 'Dura 47 minutos. O juiz viu os cinco primeiros.'], ['Uma foto da vista', 0, 'Linda. Todo mundo esqueceu o assunto.']],
        perg: [['O senhor já subiu nesse elevador?', 2, '“Já. Levei almoço.” Não foi preciso mais nada.'], ['Quantas vezes ele para?', 1, '“Algumas…” Oitenta e nove, para ser exato.'], ['O senhor tem medo de altura?', 0, '“Só do elevador.” Quase ajudou.']],
        fim: [['Prometeu sem parar, tem de ir sem parar', 2, 'Direto. Como o elevador deveria ser.'], ['O meu cliente chega atrasado todos os dias', 1, 'É um problema, mas a promessa pesa mais.'], ['Que ele use a escada', 0, 'São noventa andares. Ninguém riu.']] },
      { k: 'ilha', a: 1, so: ['ae'], t: 'A sombra do vizinho', n: { ae: 'Sra. Amal' }, r: { fundo: '#c4702a', pele: '#a8714a', sombra: '#93613e', cab: '#2b1d14', est: 'longo', roupa: '#3a8a8a', brinco: 1, sob: '#2b1d14' },
        f: 'Ela pagou por uma piscina “com sol o dia inteiro”. O hotel montou um telão gigante bem na frente, e agora só bate sol às 6h da manhã. O hotel diz que “6h também é dia”.',
        prova: [['A foto do contrato: “sol o dia inteiro”', 2, 'O dia inteiro tem mais horas do que uma.'], ['A foto da piscina na sombra, ao meio-dia', 1, 'Mostra a sombra. Faltava mostrar a promessa.'], ['O protetor solar ainda fechado', 0, 'Fator 50. Sem uso.']],
        perg: [['O telão já estava ali quando ela assinou?', 2, '“Não. Chegou na semana seguinte.” Então está explicado.'], ['O telão pode mudar de lugar?', 1, '“Pode, mas é pesado.” Interessante.'], ['O que passa no telão?', 0, '“Um pôr do sol.” O juiz tossiu para não rir.']],
        fim: [['Vendeu sol o dia inteiro, não pode tapar o sol depois', 2, 'Claro como o meio-dia.'], ['Ela gosta muito de nadar', 1, 'Simpático. Faltou falar do que foi prometido.'], ['Que ela nade às 6h', 0, 'A cliente olhou feio. Com razão.']] },
      { k: 'pipa', a: 2, so: ['ae'], t: 'O instrutor de sandboard', n: { ae: 'Sr. Idris' }, r: { fundo: '#d8a24a', pele: '#7a4a2c', sombra: '#693d22', cab: '#111111', est: 'bone', roupa: '#e8602a', sob: '#111111' },
        f: 'Contratado para ensinar a descer dunas de prancha, ele também tinha de subir carregando as pranchas de todo mundo. O chefe diz que “subir faz parte de descer”.',
        prova: [['O contrato: “dar aulas”. E a mensagem: “leve as vinte pranchas”', 2, 'Aula é uma coisa. Vinte pranchas são outra.'], ['O marcador de passos dele', 1, 'Subiu um prédio por dia. Mas por ordem de quem?'], ['Um saquinho de areia', 0, 'Sobrou areia na mesa até o fim da audiência.']],
        perg: [['Quem levava as pranchas antes dele?', 2, '“O carro da empresa.” E o carro foi vendido.'], ['As pranchas são pesadas?', 1, '“Vinte? São.” Já ajuda.'], ['O senhor já desceu uma duna?', 0, '“De barriga.” Ele não quis explicar.']],
        fim: [['Se fazia o serviço do carro, recebe por esse serviço', 2, 'O chefe olhou para o estacionamento, com saudade.'], ['Subir na areia cansa o dobro', 1, 'Cansa mesmo. Faltou ligar ao contrato.'], ['Que nivelem o deserto', 0, 'Orçamento recusado.']] }
    ]
  }
};
HIST.PERS.layla = { n: 'Dra. Layla Karam', c: 'sua parceira nos Emirados', svg: () => HIST.rosto({ fundo: '#2f7f8a', pele: '#d9a57b', sombra: '#c49168', cab: '#2a1a14', est: 'longo', roupa: '#f0e6d0', gola: '#ffffff', brinco: 1, sob: '#2a1a14' }) };
CONQ.push(
  { k: 'ae1', g: 'ae_andar0', a: 1, pr: 20, n: 'Primeira vista', d: 'Construa o 1º andar em Dubai.' },
  { k: 'ae2', g: 'ae_andar0', a: 3, pr: 30, n: 'Acima das dunas', d: 'Construa o 3º andar em Dubai.' },
  { k: 'ae3', g: 'ae_andar0', a: 5, pr: 40, n: 'Horizonte dourado', d: 'Construa o 5º andar em Dubai.' },
  { k: 'ae4', g: 'ae_andar0', a: 7, pr: 60, n: 'Emirados completos', d: 'Construa os 7 andares em Dubai.' }
);
