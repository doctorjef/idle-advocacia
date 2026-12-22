// Idle Advocacia 2.9 — Japão: Tóquio. Segue o modelo de js/pais-pt.js (explicação em js/paises.js).
// Tudo o que é do país está neste arquivo. Lugares simplificados e sem nome escrito; nenhuma marca nem pessoa real;
// nada de templo, santuário ou outro sinal de religião. O Direito aqui é brincadeira do jogo, não é informação.
const JAPAO = (() => {
  let T; const PI = Math.PI;
  const CEREJA = [0xf6b8cc, 0xf2a6c0, 0xfbd0dc, 0xf0b0c4], VERDE = [0x4a6b42, 0x587a48, 0x3f5f3c];
  // peças que brilham sozinhas (painéis e letreiros de cor, sem nada escrito)
  function brilha(f) { const N = Bloco(); f(N); const me = N.malha(T.guardar(new THREE.MeshBasicMaterial({ vertexColors: true })), false, T.G); me.receiveShadow = false; return me; }
  // tronco de pirâmide de 4 lados, reto com a rua (raios de cima e de baixo; 0,707 = largura 1)
  const quatro = (rt, rb) => { const g = new THREE.CylinderGeometry(rt, rb, 1, 4, 1); g.rotateY(PI / 4); return g; };
  // cerejeira: tronco escuro que se abre e a copa larga, cor-de-rosa
  function cerejeira(B, x, z, s = 1, y = 0, k = 0) {
    B.cil(0.13 * s, 0.24 * s, 1.7 * s, 0x4a3430, x, y + 0.85 * s, z, 6); B.cil(0.07 * s, 0.12 * s, 1.3 * s, 0x4a3430, x + 0.4 * s, y + 2.0 * s, z, 5, 0, -0.7); B.cil(0.07 * s, 0.12 * s, 1.3 * s, 0x4a3430, x - 0.4 * s, y + 2.0 * s, z, 5, 0, 0.7);
    [[0, 2.95, 0, 1.15], [1.0, 2.6, 0.2, 0.88], [-1.0, 2.65, -0.1, 0.92], [0.15, 2.5, 0.8, 0.8], [-0.2, 2.6, -0.8, 0.8]].forEach(([a, c, d, r], i) => B.esf(r * s, CEREJA[(i + k) % 4], x + a * s, y + c * s, z + d * s, 1.12, 0.72, 1.12, 1));
  }
  // pinheiro podado em nuvens
  function pinheiro(B, x, z, s = 1, y = 0) {
    B.cil(0.1 * s, 0.2 * s, 1.5 * s, 0x5a463a, x, y + 0.75 * s, z, 6, 0, 0.16); B.cil(0.07 * s, 0.1 * s, 1.5 * s, 0x5a463a, x + 0.05 * s, y + 2.0 * s, z, 5, 0, -0.24);
    [[-0.55, 1.6, 0.2, 0.8], [0.65, 2.05, -0.1, 0.78], [-0.15, 2.65, 0, 0.8], [0.3, 3.2, 0.1, 0.5]].forEach(([a, c, d, r], i) => B.esf(r * s, i % 2 ? 0x3c5f3e : 0x456b44, x + a * s, y + c * s, z + d * s, 1.25, 0.42, 1.1, 1));
  }
  // casa baixa de telhado escuro e beiral largo
  function casinha(x, z, w, andares, cor) {
    const B = T.b.B, tel = T.um([0x4a5560, 0x56606a, 0x3f4a55, 0x5d5148]);
    for (let k = 0; k < andares; k++) {
      const q = w - k * 1.1, y = k * 3;
      B.cx(q, 2.8, 7 - k, cor, x, y + 1.4, z); T.b.J.cx(q * 0.62, 1.3, 0.1, 0, x, y + 1.7, z + (7 - k) / 2 + 0.02);
      for (let i = -3; i <= 3; i++) B.cx(0.07, 1.4, 0.06, 0x5a4030, x + i * q * 0.103, y + 1.7, z + (7 - k) / 2 + 0.08);
      B.cx(q * 0.66, 0.1, 0.12, 0x5a4030, x, y + 2.4, z + (7 - k) / 2 + 0.06); B.cx(q * 0.66, 0.1, 0.12, 0x5a4030, x, y + 1.0, z + (7 - k) / 2 + 0.06);
      T.telhado(B, x, y + 2.8, z, q + 1.5, k === andares - 1 ? 1.9 : 1.0, 8.4 - k, tel);
    }
  }
  // trem: o de ponta comprida (trem-bala) e os vagões; anda de lado a lado no viaduto
  function trem(B, vagoes) {
    const BR = 0xf6f8fa, AZ = 0x2f6fb0, VI = 0x27343f, C = 11.6, L = vagoes * C;
    for (let k = 0; k < vagoes; k++) {
      const x = -L / 2 + C / 2 + k * C;
      B.cx(C - 0.3, 1.75, 2.5, BR, x, 1.35, 0); B.cx(C - 0.3, 0.5, 2.1, BR, x, 2.35, 0); B.cx(C - 0.3, 0.26, 2.54, AZ, x, 0.95, 0); B.cx(C - 0.3, 0.3, 2.2, 0x59636c, x, 0.35, 0);
      B.cx(0.3, 1.7, 2.1, 0x59636c, x + C / 2, 1.35, 0);
      for (let i = -4; i <= 4; i++) B.cx(0.72, 0.5, 2.56, VI, x + i * 1.18, 1.75, 0);
    }
    [-1, 1].forEach(l => {
      const x = l * (L / 2 - 0.1);
      B.peca(new THREE.SphereGeometry(1, 12, 8), BR, x, 1.2, 0, 0, 0, 0, 5.6, 1.42, 1.25); B.peca(new THREE.SphereGeometry(1, 10, 6), VI, x + l * 1.3, 1.85, 0, 0, 0, 0, 1.9, 0.62, 0.86);
      B.peca(new THREE.SphereGeometry(1, 10, 6), AZ, x + l * 0.2, 0.72, 0, 0, 0, 0, 5.2, 0.42, 1.29); [-0.6, 0.6].forEach(z => B.esf(0.16, 0xfff3c4, x + l * 4.4, 1.35, z, 1.4, 0.8, 1));
    });
  }
  const TREM = { me: null, x: 0, anda: false, y: 6.35, z: -37.5 };

  CENARIO.registrar('toquio', f => {
    T = f;
    return {
      ceu: 0xcfe0f0, forca: 0.5, neblina: [130, 450], tarde: 0xffa890,
      f() {
        const { terreno, ruaFundo, avenida, calcadas, faixa, lago, arv, predio, anda, postes, sr, um, mata, luzes, claro, qtd, POUCO } = T, B = T.b.B, b = T.b;
        terreno('concreto', 0xc4c6c4, 90); ruaFundo(-24); avenida(-28.5, 9, 0xcbc8c0);
        calcadas((S, x, z, s, t, k) => t ? pinheiro(S, x, z, s * 1.05) : cerejeira(S, x, z, s * 0.95, 0, k));
        faixa(36, 80, -7, 6.6, 0x9bbf74, -0.04); faixa(-80, -57, -6, 6.6, 0x9bbf74, -0.04);
        // pétalas caídas na grama
        for (let k = 0; k < qtd(60); k++) { const l = k % 2, x = l ? sr(37, 74) : sr(-76, -58), z = sr(-6, 6); B.cx(0.22, 0.02, 0.18, um(CEREJA), x, 0.03, z, 0, sr(0, 3)); }
        // cruzamento de faixas em X na avenida
        [-1, 1].forEach(l => { for (let k = -5; k <= 5; k++) B.cx(0.5, 0.02, 2.0, 0xf4f4f2, 20.7 + k * 1.05, 0.03, -28.5 + l * k * 0.62, 0, l * 0.5); });

        // montanha de neve, bem longe
        { const pts = []; for (let k = 0; k <= 12; k++) { const q = k / 12; pts.push(new THREE.Vector2(104 * Math.pow(1 - q, 1.7) + 5 * (k < 12 ? 1 : 0.7), 54 * q)); }
          const g = new THREE.LatheGeometry(pts, POUCO ? 20 : 34); g.computeVertexNormals();
          B.peca(g, (x, y, z) => { const a = Math.atan2(z + 262, x + 70), n = Math.sin(a * 9) * 3 + Math.sin(a * 17 + 2) * 2; return y > 32 + n ? 0xfdfdff : y > 28 + n ? 0xc4d2e4 : y > 10 ? 0x7f98ba : 0x8fa8b8; }, -70, -1, -262); }
        [[-190, -215, 70, 26, 12], [60, -236, 90, 26, 12], [170, -210, 70, 30, 16]].forEach(([x, z, rx, rz, h]) => T.morro(x, z, rx, rz, h, T.corMorro(0x7f9a80, 0x6f8f86, h)));

        // viaduto do trem
        const vz = TREM.z; B.cx(560, 0.7, 5.4, 0xc9ccce, 5, 5.6, vz); [-2.6, 2.6].forEach(d => B.cx(560, 0.75, 0.22, 0xdfe2e4, 5, 6.2, vz + d)); [-0.75, 0.75].forEach(d => B.cx(560, 0.1, 0.12, 0x6a7076, 5, 6.0, vz + d));
        for (let x = -140; x < 150; x += 11.5) { const q = Math.abs(x - 20.7) < 3.4 ? x + 5 : x; B.cx(1.6, 5.3, 1.8, 0xb8bcc0, q, 2.6, vz); B.cx(1.8, 0.7, 4.6, 0xb8bcc0, q, 5.0, vz); if (x % 23 === 0 || POUCO === false) { B.cx(0.14, 3.2, 0.14, 0x7a828a, q, 7.6, vz - 2.6); B.cx(0.1, 0.1, 3, 0x7a828a, q, 9.1, vz - 1.3); } }
        const M = Bloco(); trem(M, POUCO ? 4 : 6); TREM.me = M.malha(MAT_V, false, T.G); TREM.me.receiveShadow = false; TREM.me.visible = false; TREM.anda = false; TREM.me.position.set(-200, TREM.y, TREM.z);

        // castelo branco de telhados verdes, no alto do muro de pedra, com o fosso e as cerejeiras
        const cx = -46, cz = -72; faixa(-86, -10, -96, -42.5, 0x8fb56c, -0.03); lago(cx, -56, 31, 8.5, 0x86b4b0, 0x4f8088, 0xb0aca0, 0.02);
        B.peca(quatro(0.62, 0.78), 0xa8a498, cx, 3.2, cz, 0, 0, 0, 24, 6.6, 15);
        for (let k = 0; k < 4; k++) B.peca(quatro(0.745 - k * 0.04, 0.75 - k * 0.04), 0x8c887c, cx, 1.2 + k * 1.6, cz, 0, 0, 0, 24.2, 0.12, 15.2);
        let y = 6.4; [[17, 3.6, 11], [13, 3.3, 8.6], [9.4, 3.1, 6.6], [6.4, 2.9, 4.8]].forEach(([w, h, d], k) => {
          B.cx(w, h, d, 0xfaf8f2, cx, y + h / 2, cz); B.cx(w + 0.06, 0.5, d + 0.06, 0x4c4640, cx, y + 0.25, cz); const n = 5 - k;
          for (let i = 0; i < n; i++) b.J.cx(0.8, 1.0, 0.1, 0, cx + (i - (n - 1) / 2) * (w / n) * 0.9, y + h * 0.62, cz + d / 2 + 0.03);
          y += h; const TE = 0x55786c; // telhado de beiral aberto, com as pontas viradas para cima
          B.peca(quatro(0.5, 0.74), TE, cx, y + 0.45, cz, 0, 0, 0, w + 0.9, 1.1, d + 0.9);
          [-1, 1].forEach(a => [-1, 1].forEach(c => B.cx(1.1, 0.18, 0.3, TE, cx + a * (w / 2 + 0.75), y + 0.2, cz + c * (d / 2 + 0.7), 0, -a * c * 0.7, a * 0.45)));
          if (k === 1) T.telhado(B, cx, y + 0.5, cz + d / 2 - 0.4, 4.6, 1.9, 2.2, TE, true); luzes.push(cx - w / 3, y - 1, cz + d / 2 + 1, cx + w / 3, y - 1, cz + d / 2 + 1); y += 0.7;
        });
        T.telhado(B, cx, y - 0.1, cz, 7.4, 2.4, 4.6, 0x55786c); B.cx(6.2, 0.3, 0.4, 0x3f5c52, cx, y + 2.3, cz);
        B.cx(3.4, 0.3, 19, 0xb08a60, cx + 17, 1.3, -55); [-1.6, 1.6].forEach(d => { B.cx(0.14, 0.14, 19, 0x8a4a34, cx + 17 + d, 2.2, -55); for (let k = 0; k < 8; k++) B.cx(0.16, 1.0, 0.16, 0x8a4a34, cx + 17 + d, 1.8, -63.5 + k * 2.4); });
        for (let k = 0; k < qtd(18); k++) { const x = -84 + k * 74 / qtd(18), f = k % 2; cerejeira(B, x + sr(-1, 1), f ? -44.5 : -67 - sr(0, 5), sr(1.2, 1.6), 0, k); }
        [[-70, -80], [-28, -82], [-22, -74], [-76, -70]].forEach(([x, z]) => pinheiro(B, x, z, 2)); mata(B, -88, -8, -98, -88, 22, VERDE, 2, 3.4);

        // centro de prédios, com painéis de cor
        const CZ = [0xd4d8dc, 0xe6e4de, 0xb8c2ca, 0xc8ccd0, 0xa8b4be, 0xdcd4c8];
        const NEON = [[-1, -52, 10, 25], [10.5, -50, 9, 19], [31, -49, 10, 23], [42.5, -51, 11, 30], [55, -49, 10, 20], [67, -52, 11, 27], [80, -50, 10, 18]];
        NEON.forEach(([x, z, w, h], k) => predio(x, z, w, 9, h, CZ[k % 6], { t: k % 3 === 1 ? 'V' : 'P' }));
        const PAL = [0xff4f7a, 0x39c4ff, 0xffc83a, 0x5ae0a0, 0xff7a3a, 0xa878ff, 0xf6f6ff];
        brilha(N => NEON.forEach(([x, z, w, h], k) => {
          const f = z + 4.9, c = PAL[k % 7], d = PAL[(k + 3) % 7], e = PAL[(k + 5) % 7];
          // faixa em pé na quina, em quadros de cor
          for (let i = 0; i < 5; i++) { N.cx(1.5, 1.7, 0.5, i % 2 ? c : d, x - w / 2 + 0.9, h - 3 - i * 1.95, f); N.cx(0.8, 0.8, 0.1, i % 2 ? 0xfff6e0 : 0x2a2e38, x - w / 2 + 0.9, h - 3 - i * 1.95, f + 0.28); }
          if (k % 2 === 0) { N.cx(w * 0.56, 4.4, 0.4, 0x20242c, x + w * 0.14, h - 4.6, f); N.cx(w * 0.52, 4, 0.1, e, x + w * 0.14, h - 4.6, f + 0.24); N.esf(1.3, c, x + w * 0.14, h - 4.6, f + 0.3, 1, 1, 0.15); N.cx(w * 0.52, 0.4, 0.06, 0xffffff, x + w * 0.14, h - 6.1, f + 0.32); }
          else { for (let i = 0; i < 3; i++) N.cx(w * 0.5, 0.75, 0.4, [c, d, e][i], x + w * 0.15, h - 3 - i * 1.5, f); }
          N.cx(w * 0.9, 0.9, 0.5, d, x, 3.7, f); for (let i = 0; i < 4; i++) N.cx(w * 0.12, 0.45, 0.1, 0xfffaf0, x - w * 0.33 + i * w * 0.22, 3.7, f + 0.28);
        }));
        [[-2, -92, 44], [12, -104, 56], [30, -84, 38], [44, -100, 62, 1], [82, -96, 50], [98, -80, 40, 1], [114, -98, 58], [130, -84, 42], [66, -118, 70, 1], [100, -122, 64], [24, -126, 66, 1], [-110, -92, 40], [-126, -76, 32, 1], [-142, -96, 46], [-104, -120, 34]].forEach(([x, z, h, v], k) => { predio(x, z, sr(10, 13), 11, h * 0.86, um(CZ), { t: v ? 'V' : 'P', coroa: k % 3 === 0 }); if (h > 48) luzes.push(x, h * 0.86 + 3, z + 5); });

        // torre de ferro vermelha e branca
        { const tx = 64, tz = -84, VM = 0xe2502f, BR = 0xf8f4ee, H = 50, R = h => 7.4 * Math.pow(1 - h / (H + 7), 1.9) + 0.42; let ant = 0;
          [6, 12, 18.5, 25, 31, 36.5, 41.5, 46, H].forEach((h, i) => {
            const r0 = R(ant), r1 = R(h), c = i % 2 ? BR : VM, m = (ant + h) / 2, dh = h - ant;
            [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, e], j, l) => {
              const liga = (x0, y0, z0, x1, y1, z1, g) => { const v = new THREE.Vector3(x1 - x0, y1 - y0, z1 - z0), c2 = v.length(), q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize())); B.peca(new THREE.BoxGeometry(g, c2, g), c, tx + (x0 + x1) / 2, (y0 + y1) / 2, tz + (z0 + z1) / 2, q.x, q.y, q.z); };
              const [a2, e2] = l[(j + 1) % 4]; liga(a * r0, ant, e * r0, a * r1, h, e * r1, Math.max(0.34, 0.95 - h * 0.013));
              if (r0 > 0.9 && (j === 2 || !POUCO)) { liga(a * r0, ant, e * r0, a2 * r1, h, e2 * r1, 0.26); liga(a2 * r0, ant, e2 * r0, a * r1, h, e * r1, 0.26); } B.cx(Math.abs(a - a2) * r1 + 0.3, 0.32, Math.abs(e - e2) * r1 + 0.3, c, tx + (a + a2) / 2 * r1, h, tz + (e + e2) / 2 * r1);
            }); ant = h;
          });
          [[19, 5.4, 2.2], [38.5, 2.3, 1.7]].forEach(([h, r, a]) => { B.cx(r * 2, a, r * 2, BR, tx, h, tz); b.J.cx(r * 2.04, a * 0.5, r * 2.04, 0, tx, h + 0.1, tz); }); B.cil(0.12, 0.3, 9, VM, tx, H + 4, tz, 6);
          for (let h = 4; h < 58; h += 5) luzes.push(tx, h, tz + R(Math.min(h, 49)) + 0.8); luzes.push(tx - 4, 7, tz + 6, tx + 4, 7, tz + 6); }

        // casas baixas dos dois lados do escritório, e as máquinas de bebida acesas na calçada
        const PAREDE = [0xf2ead8, 0xe8dcc4, 0xd8c8ac, 0xf4f0e6, 0xc8b494];
        for (let x = -122; x < -58; x += 8.6) casinha(x + 3.4, -13.5, sr(7, 7.8), sr(0, 1) < 0.55 ? 2 : 1, um(PAREDE)); for (let x = 44; x < 122; x += 8.6) casinha(x + 3.4, -13.5, sr(7, 7.8), sr(0, 1) < 0.55 ? 2 : 1, um(PAREDE));
        const maq = (x, z, c) => { B.cx(0.95, 1.85, 0.75, c, x, 0.93, z); B.cx(0.95, 0.12, 0.8, 0xf4f4f2, x, 1.9, z); b.J.cx(0.74, 0.85, 0.06, 0, x, 1.32, z + 0.38); for (let i = 0; i < 4; i++) [1.18, 1.52].forEach((h, j) => B.cx(0.11, 0.2, 0.05, [0xc4413a, 0x3a8f5a, 0xe0b030, 0x3a6fb0][(i + j) % 4], x - 0.27 + i * 0.18, h, z + 0.42)); B.cx(0.6, 0.14, 0.04, 0x23262b, x, 0.4, z + 0.39); };
        [[-62.5, -8.4, 0xd8463c], [-61.4, -8.4, 0x3a78b8], [42.3, -8.4, 0xf2efe6], [43.4, -8.4, 0xd8463c], [28, -34.2, 0x3a78b8], [29.1, -34.2, 0xf2efe6], [-8, -34.2, 0xd8463c]].forEach(a => maq(...a));
        // lojas baixas de toldo listrado debaixo do viaduto
        for (let k = 0; k < 9; k++) { const x = -48 + k * 11.5; if (Math.abs(x - 20.7) < 7) continue; const c = [0xc4483e, 0x3a6f8a, 0xe0a63a, 0x4f8a5a][k % 4]; B.cx(8.6, 3.2, 3, 0xece4d2, x, 1.6, vz + 0.2); b.J.cx(7.4, 1.7, 0.1, 0, x, 1.5, vz + 1.74); for (let i = 0; i < 9; i++) B.cx(0.94, 0.1, 1.5, i % 2 ? 0xf8f4ea : c, x - 3.8 + i * 0.95, 2.85, vz + 2.3, 0.42); }
        postes(-33.4);
        anda(N => { N.cx(9.4, 2.4, 2.3, 0xf4f1e6, 0, 1.65, 0); N.cx(9.44, 0.5, 2.34, 0x3f8f6a, 0, 0.85, 0); N.cx(9.3, 0.9, 2.36, 0x2a3742, 0, 2.05, 0); N.cx(9, 0.14, 2.1, 0xffffff, 0, 2.92, 0); [-3, 3].forEach(a => [-1, 1].forEach(c => N.cil(0.46, 0.46, 0.3, 0x1b1d20, a, 0.46, c, 10, PI / 2))); }, null, -170, 180, 8, 0, -30.4);
      }
    };
  });

  // ---------- o trem-bala: passa quando a regra do país vale ----------
  function passa() { if (!TREM.me || !TREM.me.parent || !TREM.me.parent.parent || TREM.anda) return; TREM.anda = true; TREM.x = -190; TREM.me.visible = true; }
  function tick(dt) { if (!TREM.anda) return; if (!TREM.me.parent || !TREM.me.parent.parent) { TREM.anda = false; return; } TREM.x += 62 * dt; TREM.me.position.x = TREM.x; if (TREM.x > 215) { TREM.anda = false; TREM.me.visible = false; } }
  // a cada CADA sentenças procedentes, a última vale MULT vezes
  const REGRA = { cada: 10, mult: 5 };
  function sentenca(S) {
    const c = S.cont; c.trem_jp = (c.trem_jp || 0) + 1; if (c.trem_jp < REGRA.cada) return null;
    c.trem_jp = 0; c.regra_jp = (c.regra_jp || 0) + 1; passa();
    return { x: REGRA.mult, t: '🚄 Trem-bala na hora: ' + REGRA.mult + '×!', de: 'sentença do trem-bala' };
  }

  // ---------- tribunal: linhas retas, beiral largo, madeira e vidro ----------
  function tribunal(B, BJ) {
    const X = 28.3, PE = 0xdedcd4, PE2 = 0xc4c2ba, MA = 0x9a6a44, MA2 = 0x7a5234, TE = 0x4a5560, BR = 0xf7f5ef, OURO = 0xc9a15a;
    B.cx(11.6, 0.45, 10.4, PE2, X, 0.22, 0.8); for (let k = 0; k < 3; k++) B.cx(10.4 - k * 0.3, 0.16, 0.5, PE, X, 0.08 + k * 0.16, 6.95 - k * 0.42);
    // jardim de pedra nos dois cantos, com pinheiro podado
    [22.95, 33.65].forEach((x, k) => { B.cx(0.95, 0.42, 1.9, PE2, x, 0.21, 6.4); B.cx(0.8, 0.06, 1.75, 0xefeade, x, 0.44, 6.4); B.esf(0.24, 0x8a8a86, x, 0.52, 6.95, 1.2, 0.7, 1); pinheiro(B, x, 6.1, 0.5, 0.42); });
    // corpo claro, com cantos de pedra e ripas de madeira em pé
    B.cx(10.6, 5.7, 6.8, BR, X, 3.3, -1.2); B.cx(10.8, 0.7, 7.0, PE2, X, 0.8, -1.2); B.cx(10.72, 0.3, 6.92, MA2, X, 3.75, -1.2);
    [-4.1, 4.1].forEach(a => { BJ.cx(1.9, 2.2, 0.05, 0, X + a, 2.4, 2.23); for (let i = 0; i <= 8; i++) B.cx(0.09, 2.5, 0.16, MA, X + a - 1.08 + i * 0.27, 2.4, 2.34); });
    for (let i = 0; i < 5; i++) { const x = X - 4 + i * 2; BJ.cx(1.5, 1.3, 0.05, 0, x, 5.0, 2.23); B.cx(1.66, 0.1, 0.14, MA2, x, 5.7, 2.27); B.cx(1.66, 0.1, 0.14, MA2, x, 4.3, 2.27); [-0.4, 0, 0.4].forEach(a => B.cx(0.05, 1.3, 0.08, MA, x + a, 5.0, 2.27)); }
    [-3.6, -1.2, 1.2].forEach(z => [2.4, 5.0].forEach(q => { BJ.cx(0.05, 1.4, 1.3, 0, 22.97, q, z); [-0.4, 0, 0.4].forEach(a => B.cx(0.08, 1.5, 0.06, MA, 22.93, q, z + a)); }));
    // porta larga de correr, de madeira e vidro
    B.cx(3.0, 3.1, 0.12, MA2, X, 2.0, 2.24); [-0.68, 0.68].forEach(a => { BJ.cx(1.2, 2.6, 0.05, 0, X + a, 1.8, 2.32); for (let i = -1; i <= 1; i++) B.cx(0.05, 2.6, 0.06, MA, X + a + i * 0.32, 1.8, 2.36); [1.0, 1.8, 2.6].forEach(q => B.cx(1.2, 0.05, 0.06, MA, X + a, q, 2.36)); });
    // varanda: seis pilares de madeira e o beiral
    [-4.9, -3.2, -1.7, 1.7, 3.2, 4.9].forEach(a => { B.cx(0.5, 0.18, 0.5, PE2, X + a, 0.54, 4.9); B.cx(0.32, 3.5, 0.32, MA, X + a, 2.35, 4.9); B.cx(0.44, 0.16, 1.0, MA2, X + a, 4.02, 4.9); });
    B.cx(10.9, 0.34, 0.4, MA2, X, 4.2, 4.9); B.cx(11.6, 0.6, 3.9, BR, X, 4.55, 3.9); 
    const beiral = (w, d, yy, z, h) => { B.cx(w, 0.16, d, PE2, X, yy, z); B.peca(quatro(0.56, 0.707), TE, X, yy + 0.08 + h / 2, z, 0, 0, 0, w, h, d); [-1, 1].forEach(a => [-1, 1].forEach(c => B.cx(0.9, 0.1, 0.24, TE, X + a * (w / 2 - 0.1), yy + 0.22, z + c * (d / 2 - 0.1), 0, -a * c * 0.7, a * 0.3))); };
    beiral(12.3, 4.6, 4.95, 3.9, 0.5); beiral(12.4, 8.8, 6.2, -1.2, 1.0); T.telhado(B, X, 7.2, -1.2, 9.6, 1.5, 5.8, TE); B.cx(9.8, 0.26, 0.36, 0x38424c, X, 8.7, -1.2);
    // balança dourada no alto da varanda
    const yb = 6.0, zb = 4.3; B.cx(1.7, 0.16, 0.5, PE2, X, 5.5, zb); B.cx(0.07, 1.0, 0.07, OURO, X, yb, zb); B.cx(1.4, 0.07, 0.07, OURO, X, yb + 0.44, zb); [-0.64, 0.64].forEach(a => { B.cx(0.03, 0.34, 0.03, OURO, X + a, yb + 0.26, zb); B.cil(0.24, 0.12, 0.1, OURO, X + a, yb + 0.06, zb, 10); });
  }

  // ---------- carros: compacto quadradinho, caminhãozinho e táxi ----------
  const GEOS = {}; let vez = 0;
  function geoCarro(cor) {
    const t = vez++ % 7, tipo = t === 2 ? 'taxi' : t === 5 ? 'mini' : 'kei', k = tipo === 'taxi' ? tipo : tipo + cor; if (GEOS[k]) return GEOS[k];
    const B = Bloco(), roda = (x, z, r = 0.29) => { B.cil(r, r, 0.2, 0x1a1a1a, x, r, z, 14, PI / 2); B.cil(r * 0.55, r * 0.55, 0.22, 0xc8ccd0, x, r, z, 10, PI / 2); }, esc = new THREE.Color(cor).offsetHSL(0, 0, -0.08).getHex(), VI = 0x2c3a46;
    if (tipo === 'mini') { // caminhãozinho de caçamba
      B.cx(1.15, 1.35, 1.46, cor, 1.02, 1.0, 0); B.cx(0.06, 0.62, 1.3, VI, 1.6, 1.3, 0); B.cx(0.7, 0.5, 1.5, VI, 1.1, 1.3, 0); B.cx(1.1, 0.08, 1.42, 0xffffff, 1.0, 1.7, 0);
      B.cx(2.1, 0.14, 1.5, 0x9aa2a8, -0.65, 0.62, 0); [-0.72, 0.72].forEach(z => B.cx(2.1, 0.34, 0.07, cor, -0.65, 0.84, z)); B.cx(0.07, 0.34, 1.5, cor, -1.68, 0.84, 0); B.cx(3.2, 0.2, 1.3, 0x3a3f46, 0, 0.42, 0);
      [[-0.95, 0.85, 0.3, 0xb98a5a], [-0.3, 0.82, -0.25, 0xd8b078], [-1.15, 0.84, -0.35, 0xc89a66]].forEach(([x, y, z, c]) => B.cx(0.55, 0.5, 0.55, c, x, y + 0.1, z));
      roda(1.0, 0.66); roda(1.0, -0.66); roda(-1.0, 0.66); roda(-1.0, -0.66); [-0.5, 0.5].forEach(z => { B.cil(0.11, 0.11, 0.05, 0xfff3c4, 1.62, 0.72, z, 10, 0, PI / 2); B.cx(0.05, 0.12, 0.18, 0xb02020, -1.72, 0.6, z); });
    } else if (tipo === 'taxi') { // táxi alto, azul bem escuro, com a luz no teto
      const c = 0x1f2a44; B.cx(4.0, 0.62, 1.66, c, 0, 0.62, 0); B.cx(3.9, 0.16, 1.62, 0x141c30, 0, 0.3, 0); B.cx(2.5, 0.68, 1.5, VI, -0.45, 1.25, 0); B.cx(2.35, 0.1, 1.5, c, -0.5, 1.63, 0); [-1.62, -0.45, 0.62].forEach(x => [-0.76, 0.76].forEach(z => B.cx(0.1, 0.7, 0.03, c, x, 1.26, z))); B.cx(0.42, 0.7, 1.44, c, 0.92, 1.08, 0, 0, 0, 0.7);
      B.cx(0.3, 0.2, 0.62, 0x6ad08a, -0.3, 1.78, 0); B.cx(0.34, 0.05, 0.68, 0x23262b, -0.3, 1.68, 0); B.cx(4.04, 0.06, 1.68, 0xc9a15a, 0, 0.72, 0);
      [-1.28, 1.28].forEach(x => { roda(x, 0.78, 0.32); roda(x, -0.78, 0.32); }); [-0.56, 0.56].forEach(z => { B.cx(0.05, 0.16, 0.34, 0xfff3c4, 2.0, 0.72, z); B.cx(0.05, 0.3, 0.16, 0xb02020, -2.0, 0.8, z * 1.2); });
    } else { // compacto quadradinho, de duas cores
      B.cx(3.2, 0.72, 1.46, cor, 0, 0.68, 0); B.cx(3.1, 0.16, 1.42, 0x3a3f46, 0, 0.3, 0); B.cx(2.35, 0.62, 1.34, VI, -0.32, 1.33, 0); B.cx(2.42, 0.12, 1.42, 0xf8f6f0, -0.32, 1.69, 0); [-1.44, -0.4, 0.78].forEach(x => [-0.68, 0.68].forEach(z => B.cx(0.11, 0.64, 0.03, cor, x, 1.33, z)));
      B.cx(0.1, 0.64, 1.36, cor, -1.5, 1.33, 0); B.cx(0.7, 0.1, 1.4, esc, 1.2, 1.05, 0); [-1.02, 1.02].forEach(x => { roda(x, 0.68); roda(x, -0.68); });
      [-0.48, 0.48].forEach(z => { B.cil(0.15, 0.15, 0.05, 0xfff3c4, 1.61, 0.78, z, 12, 0, PI / 2); B.cx(0.05, 0.3, 0.14, 0xb02020, -1.61, 0.85, z * 1.25); }); B.cx(0.05, 0.14, 0.7, 0xe8eaec, 1.62, 0.5, 0);
    }
    return (GEOS[k] = B.geo());
  }
  // gente: roupa de trabalho e de rua, malhas e casacos leves de primavera (nada de fantasia)
  const GENTE = { peles: [0xf4d6bc, 0xecc6a2, 0xe0b48c, 0xf1c9a5, 0xd9a57b], cabelos: [0x15110f, 0x1f1814, 0x2b1d14, 0x3a2a20, 0x6b4a32, 0x8a8a8a, 0x15110f], roupas: [0x2a3344, 0xe8e2d4, 0x6a7a8a, 0xc8a8a0, 0x3f4a42, 0xf2efe8, 0x8fa8b8, 0x4a4a52, 0xb8a888, 0x7a3a48], calcas: [0x23262b, 0x2a3a5a, 0x4a4a4a, 0xc8bfa8, 0x24344e] };
  const looks = GENTE.roupas.flatMap((r, k) => [0, 1].map(q => Object.assign({ camisa: r, calca: GENTE.calcas[(k + q * 2) % 5], pele: GENTE.peles[(k * 2 + q * 3) % 5], cabelo: GENTE.cabelos[(k * 3 + q * 2) % 7] }, k % 3 === 0 ? { colete: 0x3a4654 } : k % 4 === 1 ? { cachecol: [0xc8707a, 0x6f8fa8][q] } : {})));
  return { tribunal, geoCarro, looks, sentenca, tick, passa, REGRA, TREM };
})();

PAISES.jp = {
  nome: 'Japão', em: 'no Japão', de: 'no Japão', lon: PAISES.jp.lon, lat: PAISES.jp.lat, bandeira: PAISES.jp.bandeira,
  resumo: 'Tóquio · iene (¥)', moeda: '¥',
  ganho: 1e18, vezes: '1 quintilhão de vezes',
  // RITMO do Japão: uma cidade só, até o 7º andar. Medido por simulação com a 2.8 pronta (Resumo, versão 2.9).
  valor: [1], precos: [11], obra: [5], areas: [8], caixa: 100,
  cidades: ['Tóquio'], mapas: ['toquio'],
  precisa: { pais: 'fr', filial: 0, andar: 4, texto: 'Construa o 4º andar em Paris' },
  regra: { nome: 'O trem-bala', icone: '🚄', curto: 'Trem-bala na hora: 5×', mult: JAPAO.REGRA.mult, frase: 'o trem-bala nunca se atrasa: ele passa a cada 10 sentenças procedentes, e a 10ª vale 5×.' },
  sentenca: S => JAPAO.sentenca(S), tick: dt => JAPAO.tick(dt),
  linhaForum: S => ['Próximo trem-bala', (JAPAO.REGRA.cada - (S.cont.trem_jp || 0)), 'sentenças até a de 5×'],
  recursos: { r2: 'Recurso', t2: 'Tribunal Superior', a2: 'ao', r3: 'Recurso final', t3: 'Supremo', a3: 'ao' },
  missaoDe: 'Missão no Japão',
  missoes: [
    { t: 'Ganhe a primeira sentença no Japão', p: s => [s.life > 0 ? 1 : 0, 1], alvo: { k: 'forum' } },
    { t: 'Leve a recepção de Tóquio ao nível 20', p: s => [s.rec.lvl, 20], alvo: { k: 'recep' } },
    { t: 'Receba 5 sentenças do trem-bala', p: s => [s.cont.regra_jp || 0, 5], alvo: { k: 'forum' } },
    { t: 'Construa o 4º andar em Tóquio', p: s => [s.n - 1, 4], alvo: { k: 'abrir' } },
    { t: 'Leve a primeira sala ao nível 50', p: s => [s.set[0].lvl, 50], alvo: { k: 'set', i: 0 } },
    { t: 'Construa o 7º andar em Tóquio', p: s => [s.n - 1, 7], alvo: { k: 'abrir' } }
  ],
  personagem: 'haruto',
  chegada: [
    ['haruto', '{voce}, que alegria receber você em Tóquio! Sou Haruto Minazuki, advogado daqui. O Dr. Otávio me ligou às 9h em ponto. Já gostei dele.', 'rua'],
    ['eu', 'Muito prazer, Dr. Haruto! E o meu escritório, já está de pé?'],
    ['haruto', 'Uma sala, uma recepção e o tribunal ao lado. Aqui se paga em ienes, e cada petição vale muito mais. Os preços também, claro.', 'forum'],
    ['haruto', 'Está vendo o viaduto? O trem-bala passa a cada 10 sentenças ganhas, sempre na hora. A sentença que chega com ele vale cinco vezes mais.', 'rua'],
    ['haruto', 'O segredo é não deixar o trabalho parar: ele nunca se atrasa. Vamos começar?', 'perto']
  ],
  looks: JAPAO.looks,
  carros: { cores: [0xf2c4cc, 0xbfe0d4, 0xf4ecd0, 0xb8d4ea, 0xf4f4f0, 0xe0a07a, 0x8fa8b8, 0xd8dce0], geo: cor => JAPAO.geoCarro(cor) },
  forum: { placa: 'TRIBUNAL DE TÓQUIO', y: 4.56, z: 5.9, fundo: '#7a5234', letra: '#fdf6e6', desenho: (B, BJ) => JAPAO.tribunal(B, BJ) },
  mastro: B => { B.cil(0.05, 0.05, 7, 0xcfcfcf, 34.4, 3.5, 6.6, 8); B.cx(1.3, 0.87, 0.02, 0xfafafa, 35.1, 6.4, 6.6); B.cil(0.26, 0.26, 0.04, 0xc4303a, 35.1, 6.4, 6.6, 20, Math.PI / 2); },
  // nomes dos clientes nos casos especiais gerais, e os casos só daqui (entram em js/casos.js)
  casos: {
    nomes: { galo: 'Sra. Fumiko', bolo: 'Hana, confeiteira', geladeira: 'Sr. Isamu', pousada: 'Yuki e Ren', padeiro: 'Sr. Goro', costureira: 'Sra. Michiko', pipoca: 'Akemi', relogio: 'Takumi', molho: 'Chef Daigo', sombra: 'Sr. Tadashi', praca: 'Amigos da Praça' },
    lista: [
      { k: 'pontual', a: 0, so: ['jp'], t: 'O trem que saiu cedo demais', n: { jp: 'Sra. Emi' }, r: { fundo: '#4a6f9a', pele: '#ecc6a2', sombra: '#d9ae88', cab: '#1f1814', est: 'longo', roupa: '#c8707a', gola: '#f6f0e6', sob: '#1f1814' },
        f: 'O trem de passeio saiu 20 segundos antes da hora e deixou a Sra. Emi na plataforma, com a passagem e o lanche na mão. A empresa diz que “adiantado não é atrasado”.',
        prova: [['A foto do painel, com a hora, e o trem já indo embora', 2, 'Vinte segundos. Dava para ver até o maquinista.'], ['A passagem com o horário marcado', 1, 'Mostra a hora certa, mas não a hora em que o trem saiu.'], ['O lanche, ainda embrulhado', 0, 'Parecia ótimo. O juiz pediu para guardar.']],
        perg: [['Para que serve o horário escrito na passagem?', 2, '“Para o passageiro… chegar até essa hora.” Obrigado, é isso.'], ['O senhor viu a minha cliente correndo?', 1, '“Vi. Corre bem.” Já ajuda.'], ['O senhor gosta de trens?', 0, 'Ele falou quarenta minutos. Com alegria.']],
        fim: [['Horário combinado vale para os dois lados: nem depois, nem antes', 2, 'O escrivão conferiu o relógio. Todo mundo conferiu.'], ['Ela perdeu um passeio que esperava há meses', 1, 'É triste, mas o ponto era o horário.'], ['Vinte segundos não são nada', 0, 'Era o que a empresa ia dizer.']] },
      { k: 'maquina', a: 1, so: ['jp'], t: 'A máquina que só dava chá', n: { jp: 'Sr. Kaito' }, r: { fundo: '#c45a4a', pele: '#e0b48c', sombra: '#cca078', cab: '#15110f', est: 'cacheado', roupa: '#3f5a7a', oculos: '#23262b', sob: '#15110f' },
        f: 'Ele apertou “café gelado” onze vezes. Vieram onze chás quentes. O dono da máquina diz que “chá também acorda”.',
        prova: [['O vídeo dos onze apertos, com o botão bem à vista', 2, 'Café, café, café. Chá, chá, chá.'], ['As onze latas de chá', 1, 'Provam o chá. Falta provar o pedido de café.'], ['Uma lata aberta, para o juiz experimentar', 0, 'Estava morno. Ninguém gostou.']],
        perg: [['Quando foi a última vez que o senhor conferiu os botões?', 2, '“Na… inauguração.” Faz seis anos.'], ['Outras pessoas reclamaram?', 1, '“Só as que queriam café.” Interessante.'], ['O senhor prefere chá?', 0, '“Prefiro.” Agora está tudo explicado, e nada resolvido.']],
        fim: [['Quem paga por café tem de receber café', 2, 'Oito palavras. Não precisava de nenhuma a mais.'], ['O meu cliente nem dormiu, de tanto chá', 1, 'Teve pena, mas a questão era o botão.'], ['Onze chás é muita coisa', 0, 'O outro lado respondeu: “de nada”.']] },
      { k: 'robo', a: 2, so: ['jp'], t: 'O robô que pediu folga', n: { jp: 'Sra. Noriko' }, r: { fundo: '#5a7f6a', pele: '#f1c9a5', sombra: '#ddb48e', cab: '#8a8a8a', est: 'coque', roupa: '#4a4a62', gola: '#f2efe8', ruga: 1 },
        f: 'O robô do hotel quebrava todo domingo, e a Sra. Noriko fazia o serviço dele sem receber. O chefe diz que “a vaga era do robô”.',
        prova: [['A escala de domingo, com o nome dela escrito por cima do “robô”', 2, 'O nome dela estava ali, à caneta, em todos os domingos.'], ['Foto do robô desligado', 1, 'Prova a folga do robô, não o trabalho dela.'], ['O manual do robô', 0, 'Tem 400 páginas. Ninguém passou da segunda.']],
        perg: [['Quem carregou as malas nos domingos?', 2, '“Bem… ela.” Era só isso.'], ['O robô quebrava muito?', 1, '“Só quando havia hóspedes.” Anotado.'], ['O robô está bem?', 0, '“Está em férias.” A sala inteira ficou com inveja.']],
        fim: [['Trabalhou no lugar do robô, recebe pelo trabalho', 2, 'Frase curta, conta fácil.'], ['Ela nunca reclamou', 1, 'Mostra paciência. Faltou mostrar o direito.'], ['Então contratem um robô para o robô', 0, 'O chefe anotou a ideia. Não era para anotar.']] }
    ]
  }
};
HIST.PERS.haruto = { n: 'Dr. Haruto Minazuki', c: 'seu parceiro no Japão', svg: () => HIST.rosto({ fundo: '#4a6f9a', pele: '#ecc6a2', sombra: '#d6ac86', cab: '#1a1512', est: 'penteado', roupa: '#2a3344', gola: '#f6f4ee', gravata: '#b04a5a', oculos: '#2a2e36', sob: '#1a1512' }) };
CONQ.push(
  { k: 'jp1', g: 'jp_regra', a: 25, pr: 20, n: 'Pontualidade', d: 'Receba 25 sentenças do trem-bala no Japão.' },
  { k: 'jp2', g: 'jp_regra', a: 200, pr: 40, n: 'Passe livre do trem-bala', d: 'Receba 200 sentenças do trem-bala no Japão.' },
  { k: 'jp3', g: 'jp_andar0', a: 4, pr: 30, n: 'Flor de cerejeira', d: 'Construa o 4º andar em Tóquio.' },
  { k: 'jp4', g: 'jp_andar0', a: 7, pr: 60, n: 'Japão completo', d: 'Construa os 7 andares em Tóquio.' }
);
