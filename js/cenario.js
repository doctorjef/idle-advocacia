// Idle Advocacia 2.5 — o cenário (mapa) de cada cidade.
// Proposta aprovada pelo Dr. Jeferson em 22/12/2026: "Mapas das cidades - Idle Advocacia 2.5.md".
//
// O prédio, o Fórum, a avenida, as calçadas e o estacionamento são iguais em todas as cidades (js/mundo.js e
// js/estacionamento.js). Aqui fica só o que está em volta: terreno, fundo da rua do lado, árvores, água, morros
// e prédios de fundo. Nada daqui recebe toque nem entra no caminho de quem anda.
//
// O jogo chama CENARIO.trocar(filial) quando a cidade muda (abrir filial, carregar o jogo salvo, recomeçar).
// Só existe um cenário por vez: o anterior sai da cena e da memória. Tudo o que é parado vira poucas peças
// (uma por tipo de material), sem sombra no fundo, para o celular aguentar.
//
// Lugares livres (o resto é do jogo): atrás do prédio z < −20; à direita do Fórum x > 36; à esquerda do
// estacionamento x < −57; na frente z > 19, só coisas baixas perto do prédio.
const CENARIO = (() => {
  const POUCO = OPC.q === 'baixa';                 // qualidade Baixa: menos enfeites e água parada
  const PI = Math.PI;
  let G = null, filial = -1, cfg = {}, limpar = [], andam = [], AG = null, ESP = null, LUZ = null, tempo = 0;
  let b = null;                                    // os blocos do cenário que está sendo montado
  let sem = 1;                                     // sorteio que dá sempre o mesmo resultado em cada cidade
  const sorte = () => { sem = (sem + 0x6D2B79F5) | 0; let t = Math.imul(sem ^ (sem >>> 15), 1 | sem); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const sr = (a, c) => a + sorte() * (c - a), um = l => l[Math.floor(sorte() * l.length)];
  const qtd = n => Math.max(1, Math.round(n * (POUCO ? 0.45 : 1)));
  const guardar = o => { limpar.push(o); return o; };
  const claro = (hex, d) => new THREE.Color(hex).offsetHSL(0, 0, d).getHex();
  const mistura = (a, c, f) => new THREE.Color(a).lerp(new THREE.Color(c), Math.max(0, Math.min(1, f)));

  // ---------- fachadas (uma textura para cada tipo de prédio; as janelas acendem à noite) ----------
  const TXC = {
    vidro: () => tela(64, 64, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#e6f2fa'); gr.addColorStop(0.5, '#b8cfdf'); gr.addColorStop(1, '#d9e8f2'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(20,35,50,.42)'; for (let k = 0; k < 2; k++) g.fillRect(0, k * 32, w, 5);
      g.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 4; k++) g.fillRect(k * 16, 0, 1.5, h);
    }),
    vidroLuz: () => tela(64, 64, (g, w, h) => {
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
      for (let a = 0; a < 4; a++) for (let c = 0; c < 2; c++) if ((a * 3 + c * 5) % 4 !== 1) { g.fillStyle = (a + c) % 2 ? '#8fa8c8' : '#d8b070'; g.fillRect(a * 16 + 2, c * 32 + 7, 13, 23); }
    }),
    // sobrado: janelas altas com moldura branca
    sobrado: () => tela(64, 64, (g, w, h) => {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 2; k++) { const x = k * 32 + 8; g.fillStyle = 'rgba(255,255,255,1)'; g.fillRect(x - 3, 9, 22, 46); g.strokeStyle = 'rgba(60,40,25,.35)'; g.lineWidth = 1.5; g.strokeRect(x - 3, 9, 22, 46); g.fillStyle = '#3c5a68'; g.fillRect(x, 13, 16, 38); g.fillStyle = '#e8ecec'; g.fillRect(x + 7, 13, 2, 38); g.fillRect(x, 28, 16, 2); }
      g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(0, 61, w, 3);
    }),
    sobradoLuz: () => tela(64, 64, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffcf80'; g.fillRect(8, 13, 16, 38); }),
    agua: () => tela(256, 256, (g, w, h) => {
      g.fillStyle = '#e4e9ec'; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 240; k++) {
        const x = Math.random() * w, y = Math.random() * h, l = rnd(10, 44); g.strokeStyle = Math.random() < 0.55 ? `rgba(255,255,255,${rnd(0.3, 0.9)})` : `rgba(120,150,170,${rnd(0.12, 0.32)})`; g.lineWidth = rnd(0.8, 2.2);
        [0, -w].forEach(d => { g.beginPath(); g.moveTo(x + d, y); g.quadraticCurveTo(x + d + l / 2, y - rnd(1, 4), x + d + l, y); g.stroke(); });
      }
    }),
    espuma: () => tela(256, 32, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      const y = x => 15 + 5 * Math.sin(x / w * PI * 2) + 2.5 * Math.sin(x / w * PI * 6);
      for (let x = 0; x < w; x++) { const c = y(x), a = 0.75 + 0.25 * Math.sin(x * 0.7); g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(x, c, 1, 5); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x, c - 9, 1, 9); }
    }),
    // sobrado de azulejo: desenho azul e branco em volta das janelas
    azulejo: () => tela(128, 128, (g, w, h) => {
      g.fillStyle = '#eef4fa'; g.fillRect(0, 0, w, h);
      for (let a = 0; a < 16; a++) for (let c = 0; c < 16; c++) { const x = a * 8, y = c * 8; g.fillStyle = '#4f7fb8'; g.beginPath(); g.moveTo(x + 4, y + 0.8); g.lineTo(x + 7.2, y + 4); g.lineTo(x + 4, y + 7.2); g.lineTo(x + 0.8, y + 4); g.closePath(); g.fill(); g.fillStyle = '#eef4fa'; g.fillRect(x + 3, y + 3, 2, 2); }
      g.fillStyle = '#ffffff'; g.fillRect(0, 118, w, 10);
      for (let k = 0; k < 2; k++) { const x = k * 64 + 16; g.fillStyle = '#fbf8f0'; g.fillRect(x - 5, 16, 42, 98); g.fillStyle = '#35565a'; g.fillRect(x, 24, 32, 86); g.fillStyle = '#e8ecec'; g.fillRect(x + 14, 24, 4, 86); g.fillRect(x, 52, 32, 4); }
    }),
    azulejoLuz: () => tela(128, 128, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffcf80'; g.fillRect(16, 24, 32, 86); }),
    areia: () => tela(256, 256, (g, w, h) => { g.fillStyle = '#ecdcb4'; g.fillRect(0, 0, w, h); ruido(g, w, h, 5200, ['#c9b384', '#fff6dc', '#b89f70'], 0.22); }),
    terra: () => tela(256, 256, (g, w, h) => { g.fillStyle = '#b9724a'; g.fillRect(0, 0, w, h); ruido(g, w, h, 5000, ['#8f4f30', '#d59468', '#a0603c'], 0.2); }),
    luz: () => tela(64, 64, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); })
  };
  const matCid = p => { const m = guardar(new THREE.MeshLambertMaterial(p)); if (p.map) guardar(p.map); if (p.emissiveMap) guardar(p.emissiveMap); return m; };
  const FAB = {
    P: () => MT.predios,                                                                                             // prédio comum
    V: () => matCid({ map: TXC.vidro(), vertexColors: true, emissiveMap: TXC.vidroLuz(), emissive: 0x000000 }),       // torre de vidro
    C: () => matCid({ map: TXC.sobrado(), vertexColors: true, emissiveMap: TXC.sobradoLuz(), emissive: 0x000000 }),   // casa e sobrado
    Z: () => matCid({ map: TXC.azulejo(), vertexColors: true, emissiveMap: TXC.azulejoLuz(), emissive: 0x000000 }),   // sobrado de azulejo
    B: () => MAT_V, S: () => MAT_V,                                                                                  // enfeites (S: perto, com sombra)
    J: () => MT.janelaLuz,                                                                                           // vidros soltos que acendem à noite
    A: () => matCid({ map: TX.asfalto() })
  };
  // b.P, b.V... criam o bloco na primeira vez que são usados
  function novosBlocos() { const o = {}; Object.keys(FAB).forEach(k => { let v = null; Object.defineProperty(o, k, { get: () => v || (v = Bloco()) }); Object.defineProperty(o, '_' + k, { get: () => v }); }); return o; }

  // ---------- terreno, ruas e água ----------
  function terreno(tipo, cor = 0xffffff, rep = 150) {
    const t = tipo === 'areia' ? TXC.areia() : tipo === 'terra' ? TXC.terra() : tipo === 'concreto' ? TX.concreto() : TX.grama();
    t.repeat.set(rep, rep);
    const m = matCid({ map: t, color: lin(cor) }), p = new THREE.Mesh(new THREE.BoxGeometry(700, 0.1, 600), m);
    p.position.set(10, -0.14, -60); p.receiveShadow = true; G.add(p);
  }
  // faixa de chão pintada (largura em x, em z)
  const faixa = (x0, x1, z0, z1, cor, y = -0.05) => b.B.cx(x1 - x0, 0.1, z1 - z0, cor, (x0 + x1) / 2, y - 0.05, (z0 + z1) / 2);
  // o fundo da rua do lado, de z −20 até onde a cidade pedir
  function ruaFundo(zFim = -132.8) {
    cfg.rua = zFim; const c = -20 - zFim, m = (zFim - 20) / 2;
    b.A.cx(3.8, 0.1, c, 0xffffff, 20.7, -0.06, m, 0, 0, 0, [1, c / 4]);
    b.B.cx(0.18, 0.16, c, 0xbab4a8, 18.8, 0.02, m); b.B.cx(0.18, 0.16, c, 0xbab4a8, 22.6, 0.02, m);
    for (let z = -20; z > zFim + 2; z -= 4) b.B.cx(0.14, 0.02, 2, 0xf0f0f0, 20.7, 0.0, z);
  }
  // avenida que cruza o fundo (z = centro), com a calçada dos dois lados
  function avenida(z, larg = 6, calc = 0xcfcabf, x0 = -260, x1 = 270) {
    const c = x1 - x0, m = (x0 + x1) / 2;
    b.A.cx(c, 0.1, larg, 0xffffff, m, -0.05, z, 0, 0, 0, [c / 4, larg / 4]);
    [-1, 1].forEach(l => b.B.cx(c, 0.1, 1.8, calc, m, -0.02, z + l * (larg / 2 + 0.9)));
    for (let x = -130; x < 140; x += 5) if (Math.abs(x - 20.7) > 4) b.B.cx(2.2, 0.02, 0.14, 0xf0f0f0, x, 0.01, z);
  }
  // água: do raso (z0) para o fundo (z1), com ondinhas que andam devagar
  function agua(z0, z1, raso, fundo, o = {}) {
    const x0 = o.x0 != null ? o.x0 : -340, x1 = o.x1 != null ? o.x1 : 360, w = x1 - x0, d = z0 - z1;
    const g = new THREE.PlaneGeometry(w, d, 1, 8); g.rotateX(-PI / 2);
    const p = g.attributes.position, u = g.attributes.uv, cor = [];
    for (let k = 0; k < p.count; k++) {
      const f = Math.max(0, 0.5 - p.getZ(k) / d); // 0 na margem, 1 no fundo (nunca negativo: a cor virava preto)
      const c = mistura(raso, fundo, o.rapido ? Math.min(1, f * o.rapido) : Math.pow(f * 3.2, 0.8)).convertSRGBToLinear(); cor.push(c.r, c.g, c.b);
      u.setXY(k, u.getX(k) * w / 16, u.getY(k) * d / 11);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
    if (!AG) AG = { t: TXC.agua(), m: null };
    if (!AG.m) AG.m = matCid({ map: AG.t, vertexColors: true });
    const me = new THREE.Mesh(g, AG.m); me.position.set((x0 + x1) / 2, o.y != null ? o.y : -0.03, (z0 + z1) / 2); G.add(me); return me;
  }
  // espuma das ondas na beira (vai e volta)
  function espuma(z, x0 = -260, x1 = 270) {
    if (!ESP) { const t = TXC.espuma(); ESP = { m: matCid({ map: t, transparent: true, depthWrite: false }), l: [] }; }
    const w = x1 - x0;
    [[0, 2.5], [-5.5, 1.7], [-12, 1.3]].slice(0, POUCO ? 1 : 3).forEach(([dz, h], k) => {
      const g = new THREE.PlaneGeometry(w, h); g.rotateX(-PI / 2); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / 26 + k * 0.37, 1 - u.getY(i));
      const me = new THREE.Mesh(g, ESP.m); me.position.set((x0 + x1) / 2, 0.02, z + dz); me.renderOrder = 1; G.add(me); ESP.l.push({ me, z: z + dz, f: k * 2.1, a: k ? 1.6 : 1.1 });
    });
  }

  // ---------- plantas ----------
  function arv(B, x, z, s, cor, det = 1, y = 0) {
    B.cil(0.12 * s, 0.2 * s, 2.0 * s, 0x5b4331, x, y + 1.0 * s, z, 6);
    [[0, 2.9, 0, 1.15, 0], [0.75, 2.5, 0.2, 0.85, 0.035], [-0.7, 2.6, -0.15, 0.9, -0.03], [0.1, 2.55, 0.6, 0.75, 0.05]].forEach(([a, c, d, r, l]) => B.esf(r * s, claro(cor, l), x + a * s, y + c * s, z + d * s, 1.05, 0.85, 1.05, det));
  }
  function coqueiro(B, x, z, s = 1, y = 0) {
    const inc = sr(-0.16, 0.16), h = 6.2 * s, giro = sr(0, 6), v = um([0x4f7f3a, 0x5b8a40, 0x467336]);
    for (let k = 0; k < 3; k++) B.cil((0.13 - k * 0.02) * s, (0.17 - k * 0.02) * s, h / 3 + 0.1, k % 2 ? 0x8a7358 : 0x947c60, x + inc * h * (0.12 + k * k * 0.12), y + h / 6 + k * h / 3, z, 6, 0, -inc * (0.5 + k * 0.6));
    const tx = x + inc * h * 0.72, ty = y + h + 0.05;
    for (let k = 0; k < 8; k++) B.em(tx, ty, z, giro + k * PI / 4 + (k % 2) * 0.2, () => {
      B.peca(new THREE.ConeGeometry(0.36, 1.7, 4, 1, true), v, 0.8 * s, 0.12 * s, 0, 0, 0, PI / 2 + 2.95, s, s, s * 0.9);
      B.peca(new THREE.ConeGeometry(0.34, 1.7, 4, 1, true), claro(v, -0.04), 2.0 * s, -0.42 * s, 0, 0, 0, -PI / 2 - 0.65, s, s, s * 0.8);
    });
    B.esf(0.24 * s, 0x6a5230, tx, ty - 0.12 * s, z, 1, 1, 1, 0);
  }
  // araucária: tronco reto e a copa em taça, só no alto
  function araucaria(B, x, z, s = 1, y = 0) {
    const v = um([0x2f4f34, 0x35573a, 0x2a4730]), h = 7.4 * s;
    B.cil(0.16 * s, 0.27 * s, h, 0x5a463a, x, y + h / 2, z, 7);
    [[h - 0.9 * s, 2.5, 9], [h + 0.1 * s, 1.9, 8], [h + 0.9 * s, 1.1, 6]].forEach(([yy, r, n], c) => {
      B.peca(new THREE.CylinderGeometry(r * s, 0.25 * s, 0.75 * s, n), claro(v, c * 0.02), x, y + yy, z);
      for (let k = 0; k < n; k++) { const a = k / n * PI * 2 + c; B.esf(0.5 * s, claro(v, 0.03 + (k % 3) * 0.015), x + Math.cos(a) * r * s, y + yy + 0.42 * s, z + Math.sin(a) * r * s, 1.15, 0.72, 1.15, 0); }
    });
  }
  // mata: muitas copas simples
  function mata(B, x0, x1, z0, z1, n, cores, s0 = 1.6, s1 = 3, y = null) {
    for (let k = 0; k < qtd(n); k++) { const x = sr(x0, x1), z = sr(z0, z1), s = sr(s0, s1); B.esf(s, claro(um(cores), sr(-0.03, 0.03)), x, (y ? y(x, z) : 0) + s * 0.55, z, 1.1, 0.8, 1.1, s > 2.6 ? 1 : 0); }
  }
  // as árvores da calçada e das beiradas (os mesmos lugares em todas as cidades, com a planta de cada uma)
  function calcadas(f) {
    [[-15, 10.0, 0], [-18, 10.0, 1], [38, 10.0, 0], [44, 10.0, 1], [52, 10.0, 0], [-30, 18, 0], [-12, 19, 1], [42, 19.2, 1], [56, 18.8, 0], [-58, -4, 1], [-60, 2, 0], [40, -2, 0], [46, 3, 1], [-26, 8.6, 1], [60, 9.8, 1], [-40, 18.6, 1], [70, 18.8, 0]]
      .forEach(([x, z, t], k) => { f(b.S, x, z, 0.9 + (k % 3) * 0.12, t, k); if (z > 9 && z < 11) b.S.cil(0.62, 0.66, 0.16, 0xcfc8ba, x, 0.06, z, 14); });
  }

  // ---------- morros e serras ----------
  const ruga = (x, z, k) => Math.sin(x * 0.11 + k) * 0.5 + Math.sin(z * 0.17 + k * 2.3) * 0.35 + Math.sin((x + z) * 0.31 + k * 1.7) * 0.22 + Math.sin(x * 0.63 - z * 0.4 + k) * 0.1;
  // pé e topo: cores; rocha: de que altura (0 a 1) para cima aparece a pedra
  const corMorro = (pe, topo, h, rocha, corR = 0x8a8580) => (x, y, z) => { const f = Math.max(0, y / h), n = ruga(x * 2.2, z * 2.2, 1) * 0.16 + ruga(x * 5.3 + y, z * 4.7, 4) * 0.13; return rocha != null && f + n > rocha ? mistura(corR, claro(corR, 0.06), f + n * 2) : mistura(pe, topo, f + n); };
  function morro(x, z, rx, rz, h, cor, o = {}) {
    const g = new THREE.SphereGeometry(1, POUCO ? 14 : 22, POUCO ? 6 : 10, 0, PI * 2, 0, PI / 2), p = g.attributes.position, k0 = o.s != null ? o.s : sr(0, 9), pot = o.pot || 1;
    for (let k = 0; k < p.count; k++) { const a = p.getX(k), c = p.getY(k), d = p.getZ(k), r = 1 + ruga(a * 14, d * 14, k0) * (o.rug != null ? o.rug : 0.12); p.setXYZ(k, a * rx * r, Math.pow(Math.max(0, c), pot) * h * (1 + (r - 1) * 0.6), d * rz * r); }
    g.computeVertexNormals(); b.B.peca(g, cor, x, -0.12, z);
  }
  // cadeia de montanhas ao longo do fundo
  function serra(x0, x1, z, larg, h, cor, o = {}) {
    const n = POUCO ? 34 : 64, g = new THREE.PlaneGeometry(x1 - x0, larg, n, 6), p = g.attributes.position, k0 = o.s || 0, f1 = o.f || 1; g.rotateX(-PI / 2);
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k), d = p.getZ(k) / larg + 0.5; // 0 atrás, 1 na frente
      const crista = 0.68 + 0.2 * Math.sin(x * 0.021 * f1 + k0) + 0.13 * Math.sin(x * 0.057 * f1 + k0 * 2.1) + 0.07 * Math.sin(x * 0.16 * f1 + k0 * 3.7);
      const perfil = o.paredao ? Math.min(1, (1 - d) * 5) : Math.pow(Math.max(0, 1 - d), 0.75);
      p.setY(k, crista * perfil * h * (1 + 0.1 * ruga(x, d * 40, k0)));
    }
    g.computeVertexNormals(); b.B.peca(g, cor, (x0 + x1) / 2, -0.1, z);
  }

  // chapada: paredão em camadas de terra vermelha, com mata em cima (devolve onde fica a frente do paredão)
  function chapada(x, z, rx, rz, h, k0 = 0) {
    const B = b.B, N = POUCO ? 20 : 34, cam = POUCO ? 4 : 7, R = a => 1 + 0.1 * Math.sin(a * 3 + k0) + 0.07 * Math.sin(a * 7 + k0 * 2) + 0.045 * Math.sin(a * 13 + k0 * 3), cores = [0xb4552f, 0xd07a45, 0xc06238, 0xdd9860, 0xc56e40, 0xe0a870, 0xcb7a4a];
    const anel = (r0, r1, y, alt, cor, tampa) => { const g = new THREE.CylinderGeometry(1, 1, 1, N, 1, !tampa), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const a = Math.atan2(p.getX(k), p.getZ(k)), l = Math.hypot(p.getX(k), p.getZ(k)), q = l * R(a) * (p.getY(k) > 0 ? r1 : r0); p.setX(k, Math.sin(a) * q * rx); p.setZ(k, Math.cos(a) * q * rz); } g.computeVertexNormals(); B.peca(g, cor, x, y + alt / 2, z, 0, 0, 0, 1, alt, 1); };
    anel(1.5, 1.02, -0.2, h * 0.24, 0x8f9a4e);
    for (let k = 0; k < cam; k++) { const y = h * (0.2 + 0.74 * k / cam); anel(1.05 - k * 0.018, 1.03 - k * 0.018, y, h * 0.76 / cam, cores[k % 7]); }
    anel(0.98, 0.9, h * 0.93, h * 0.07, 0x6a8f40, true);
    for (let k = 0; k < qtd(12); k++) { const a = sr(-1.5, 1.5), q = sr(0.3, 0.85); B.esf(sr(1.4, 2.4), um(VERDES), x + Math.sin(a) * rx * q, h + 0.6, z + Math.cos(a) * rz * q, 1.2, 0.8, 1, 0); }
    return z + rz * R(0) * 1.05;
  }

  // ---------- prédios e casas ----------
  function predio(x, z, w, d, h, cor, o = {}) {
    const B = b[o.t || 'P'], esc = claro(cor, -0.12), cla = claro(cor, 0.08), pe = o.pe != null ? o.pe : 3.2, vx = o.t === 'V' ? 5 : 11, col = q => o.t === 'V' ? Math.max(1, Math.round(q / vx)) : Math.max(1, Math.round(q / vx * 4) / 4);
    if (pe) b.B.cx(w + 0.3, pe, d + 0.3, o.corPe || esc, x, pe / 2, z);
    B.cx(w, h - pe, d, cor, x, pe + (h - pe) / 2, z, 0, 0, 0, [col(w), Math.max(0.5, Math.round((h - pe) / (o.t === 'V' ? 6.8 : 13.6) * 4) / 4)]);
    b.B.cx(w + 0.4, 0.45, d + 0.4, cla, x, h + 0.2, z);
    if (o.coroa) { const w2 = w * 0.62, d2 = d * 0.62, h2 = h * 0.16; B.cx(w2, h2, d2, cor, x, h + 0.4 + h2 / 2, z, 0, 0, 0, [col(w2), o.t === 'V' ? 1 : 0.5]); b.B.cx(w2 + 0.4, 0.35, d2 + 0.4, cla, x, h + 0.55 + h2, z); b.B.cil(0.06, 0.06, 4, 0x8a8f96, x, h + 2.5 + h2, z, 5); }
    else b.B.cx(w * 0.3, 1.2, d * 0.3, 0x8a8f96, x + w * 0.2, h + 1.0, z - d * 0.1);
  }
  // telhado de duas águas (cumeeira ao longo de x, ou de z com deZ)
  const G_TEL = () => { const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0, 1); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); return g; };
  const telhado = (B, x, y, z, w, h, d, cor, deZ) => deZ ? B.peca(G_TEL(), cor, x, y, z, 0, 0, 0, w, h, d) : B.peca(G_TEL(), cor, x, y, z, 0, PI / 2, 0, d, h, w);
  // casa ou sobrado: andares de 3 m, janelas com moldura e telhado de barro
  function casa(x, z, w, d, andares, cor, tel = 0xa8563a, o = {}) {
    const h = andares * 3.1, y = o.y || 0;
    b.C.cx(w, h, d, cor, x, y + h / 2, z, 0, 0, 0, [Math.max(1, Math.round(w / 3.4)), andares]);
    if (o.barra) b.B.cx(w + 0.06, 0.7, d + 0.06, o.barra, x, y + 0.35, z);
    if (!o.semPorta) b.B.cx(1.0, 2.1, 0.08, o.porta || 0x5a3a24, x + (o.px || 0), y + 1.05, z + d / 2 + 0.03);
    b.B.cx(w + 0.3, 0.18, d + 0.3, 0xf3eee2, x, y + h, z);
    telhado(b.B, x, y + h + 0.08, z, w + 0.7, o.ht || Math.min(2.2, d * 0.28), d + 0.8, tel, o.deZ);
  }
  // igreja: nave, telhado e uma ou duas torres (frente virada para a câmera)
  function igreja(x, z, s, cor, o = {}) {
    const B = b.B, tel = o.tel || 0xa8563a, m = o.moldura || 0xffffff;
    B.cx(7 * s, 6 * s, 12 * s, cor, x, 3 * s, z - 6 * s); telhado(B, x, 6 * s, z - 6 * s, 7.8 * s, 2.6 * s, 12.6 * s, tel, true);
    B.cx(7.2 * s, 7 * s, 0.6 * s, cor, x, 3.5 * s, z + 0.2 * s); telhado(B, x, 7 * s, z + 0.2 * s, 7.2 * s, 2.5 * s, 0.6 * s, cor, true);
    B.cx(1.7 * s, 3 * s, 0.2 * s, 0x5a3a24, x, 1.5 * s, z + 0.55 * s); B.cx(2.2 * s, 0.25 * s, 0.3 * s, m, x, 3.15 * s, z + 0.55 * s);
    [-2.2, 0, 2.2].forEach(a => { b.J.cx(0.9 * s, 1.5 * s, 0.15 * s, 0, x + a * s, 5 * s, z + 0.52 * s); B.cx(1.1 * s, 0.16 * s, 0.25 * s, m, x + a * s, 5.85 * s, z + 0.52 * s); });
    B.cx(7.4 * s, 0.2 * s, 0.8 * s, m, x, 6.95 * s, z + 0.2 * s);
    (o.torres === 1 ? [0] : [-1, 1]).forEach(l => {
      const tx = x + l * 4.7 * s, tz = z - (o.torres === 1 ? 1.4 * s : 0.6 * s), base = o.torres === 1 ? 11.5 : 9;
      B.cx(2.5 * s, base * s, 2.5 * s, cor, tx, base / 2 * s, tz); B.cx(2.8 * s, 0.25 * s, 2.8 * s, m, tx, base * s, tz); B.cx(2.8 * s, 0.25 * s, 2.8 * s, m, tx, (base - 2.6) * s, tz);
      b.J.cx(1.0 * s, 1.5 * s, 2.55 * s, 0, tx, (base - 1.3) * s, tz);
      if (o.bulbo) { B.esf(1.25 * s, o.bulbo, tx, (base + 0.6) * s, tz, 1, 1.05, 1); B.cone(0.4 * s, 1.4 * s, o.bulbo, tx, (base + 2.2) * s, tz, 6); }
      else B.peca(new THREE.ConeGeometry(1.75 * s, 3.2 * s, 4), tel, tx, (base + 1.7) * s, tz, 0, PI / 4, 0);
      B.cx(0.1 * s, 1.1 * s, 0.1 * s, 0x4a4a4a, tx, (base + 3.6) * s, tz); B.cx(0.6 * s, 0.1 * s, 0.1 * s, 0x4a4a4a, tx, (base + 3.8) * s, tz);
    });
  }

  // ---------- barcos, praia e postes ----------
  const casco = (B, c, w, h, cor) => { B.cx(c * 0.72, h, w, cor, -c * 0.06, h * 0.35, 0); B.peca(new THREE.ConeGeometry(w * 0.7, c * 0.3, 4), cor, c * 0.44, h * 0.4, 0, 0, 0, -PI / 2, h / w * 0.95, 1, 1); };
  function veleiro(B, x, z, s = 1, ry = 0, cor = 0xffffff) {
    B.em(x, 0, z, ry, () => { casco(B, 5 * s, 1.5 * s, 0.8 * s, cor); B.cil(0.06 * s, 0.06 * s, 7 * s, 0x8a7358, 0, 3.9 * s, 0, 5); telaVela(B, 0.15 * s, 1 * s, 2.4 * s, 5.8 * s, 0xfdfdf8); telaVela(B, -0.15 * s, 1 * s, -1.7 * s, 4.6 * s, 0xf0f2f4); });
  }
  // vela triangular encostada no mastro (w negativo: para trás)
  function telaVela(B, x, y, w, h, cor) { const s = new THREE.Shape(); if (w > 0) { s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(0, h); } else { s.moveTo(w, 0); s.lineTo(0, 0); s.lineTo(0, h); } s.closePath(); B.peca(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }), cor, x, y, 0); }
  function guardaSol(B, x, z, cor) {
    B.cil(0.04, 0.04, 2, 0xf2f2f2, x, 1, z, 5); B.peca(new THREE.ConeGeometry(1.25, 0.55, 8), cor, x, 2.1, z);
    [-0.75, 0.75].forEach(a => { B.cx(0.55, 0.1, 1.3, 0xf6f6f2, x + a, 0.3, z + 0.5); B.cx(0.55, 0.65, 0.1, 0xf6f6f2, x + a, 0.55, z - 0.15, -0.35); });
  }
  const luzes = [];
  function poste(B, x, z, h = 5) { B.cil(0.06, 0.09, h, 0x3a3f46, x, h / 2, z, 5); B.cx(0.9, 0.1, 0.22, 0x3a3f46, x, h, z); luzes.push(x, h - 0.1, z); }
  // coisa que anda de um lado para o outro do mapa (barco, ônibus, bondinho)
  function anda(f, mat, x0, x1, v, y, z, sobe = 0) {
    const B = Bloco(); f(B); const me = B.malha(mat || MAT_V, false, G); me.receiveShadow = false; me.position.set(sr(x0, x1), y, z);
    andam.push({ me, x0, x1, v, y, sobe }); return me;
  }

  // ---------- os mapas ----------
  const MAPAS = {};
  const VERDES = [0x4d6b3c, 0x587a43, 0x445f36, 0x5f7f4a];

  // Curitiba: centro empresarial de vidro, araucárias, ponto de ônibus em tubo e a estufa no parque
  MAPAS.curitiba = {
    ceu: 0xc3d3dc, forca: 0.5, neblina: [120, 400],
    f() {
      const B = b.B; terreno('grama', 0xdfe8dc); ruaFundo();
      avenida(-29, 9); B.cx(530, 0.03, 0.3, 0xd9b040, 5, 0.01, -31.2); B.cx(530, 0.03, 0.3, 0xd9b040, 5, 0.01, -26.8);
      calcadas((S, x, z, s, t) => t ? araucaria(S, x, z, s * 0.78) : arv(S, x, z, s, 0x4a6b44));
      // ponto de ônibus em forma de tubo, sobre a calçada do outro lado da avenida
      const tubo = (x, z) => {
        B.cx(11, 0.7, 3, 0x9aa2a8, x, 0.35, z);
        for (let k = 0; k <= 5; k++) B.peca(new THREE.TorusGeometry(1.45, 0.09, 4, 14), 0x4b545c, x - 5 + k * 2, 2.0, z, 0, PI / 2, 0);
        b.V.peca(new THREE.CylinderGeometry(1.4, 1.4, 10, 14, 1, true), 0xcfe8f4, x, 2.0, z, 0, 0, PI / 2, 1, 1, 1, [2, 1]);
        B.cx(10.4, 0.12, 0.5, 0xc23a34, x, 3.5, z); B.cx(1.2, 0.5, 2.2, 0x9aa2a8, x - 6.1, 0.25, z);
      };
      [-30, 4, 48, -84].forEach(x => tubo(x, -35.4));
      // ônibus vermelho comprido
      anda(M => { [-6.1, 6.1].forEach(x => { M.cx(11.4, 2.5, 2.4, 0xc4302b, x, 1.75, 0); M.cx(11.44, 0.95, 2.44, 0x27343f, x, 2.15, 0); M.cx(11.2, 0.12, 2.2, 0xe9e9e6, x, 3.05, 0); [-3.6, 3.6].forEach(a => [-1.05, 1.05].forEach(c => M.cil(0.5, 0.5, 0.3, 0x1b1d20, x + a, 0.5, c, 10, PI / 2))); }); M.cx(0.9, 2.2, 2.1, 0x3a3f46, 0, 1.7, 0); }, null, -170, 180, 9, 0, -28.2);
      // parque com a estufa de vidro de três cúpulas e o jardim desenhado
      const px = -27, pz = -58;
      B.cx(44, 0.06, 26, 0x86b566, px, -0.04, pz + 6);
      B.cx(3, 0.08, 24, 0xe6dfcf, px, -0.02, pz + 6);
      [-1, 1].forEach(l => [0, 1, 2].forEach(k => { const x = px + l * (5.2 + k * 0.4), z = pz + 15 - k * 6.4; B.cx(6.6, 0.5, 0.5, 0x3f6b36, x + l * 1.6, 0.2, z + 2); B.cx(6.6, 0.5, 0.5, 0x3f6b36, x + l * 1.6, 0.2, z - 2); B.cx(0.5, 0.5, 4, 0x3f6b36, x + l * 4.6, 0.2, z); B.cx(4.6, 0.34, 2.4, [0xd9536a, 0xf0c23a, 0x9a5ab8][k], x + l * 1.4, 0.15, z); }));
      const estufa = (x, r, h) => { b.V.peca(new THREE.CylinderGeometry(r, r, h, 14, 1, true), 0xe4f6f4, x, h / 2 + 0.4, pz - 6, 0, 0, 0, 1, 1, 1, [6, 1]); b.V.peca(new THREE.SphereGeometry(r, 14, 6, 0, PI * 2, 0, PI / 2), 0xe4f6f4, x, h + 0.4, pz - 6, 0, 0, 0, 1, 1, 1, [6, 1]); for (let k = 0; k < 14; k++) { const a = k / 14 * PI * 2; B.cx(0.12, h, 0.12, 0xffffff, x + Math.cos(a) * r, h / 2 + 0.4, pz - 6 + Math.sin(a) * r); } B.cil(r + 0.12, r + 0.12, 0.2, 0xffffff, x, h + 0.4, pz - 6, 14); };
      B.cx(23, 0.4, 9, 0xe6e2d8, px, 0.15, pz - 6);
      estufa(px, 4, 4.4); estufa(px - 7.4, 2.7, 3.2); estufa(px + 7.4, 2.7, 3.2);
      b.V.cx(18, 3, 4, 0xe4f6f4, px, 1.9, pz - 6, 0, 0, 0, [5, 1]);
      // museu em forma de olho, no pedestal amarelo
      B.cx(4, 5.5, 3, 0xe8b820, 52, 2.75, -52); const olho = () => { const g = new THREE.SphereGeometry(1, 24, 10), p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setY(k, p.getY(k) * Math.pow(Math.max(0, 1 - p.getX(k) * p.getX(k)), 0.45)); g.computeVertexNormals(); return g; };
      B.peca(olho(), 0xf4f3ee, 52, 9.2, -52.3, 0, 0, 0, 12, 5.4, 3); b.J.peca(olho(), 0, 52, 9.2, -51.4, 0, 0, 0, 10.4, 4.3, 2.9);
      B.cx(34, 0.08, 9, 0x5f8fae, 52, -0.03, -44); B.cx(35, 0.06, 10, 0xe2ded4, 52, -0.05, -44);
      // torres de vidro
      [[-74, -58, 14, 13, 40, 0x7fb0cc, 1], [-56, -76, 13, 13, 52, 0x5f93b4, 0], [-94, -84, 15, 13, 56, 0x8fc0c4, 1], [-34, -96, 15, 14, 62, 0x6aa0c0, 1], [-12, -84, 13, 13, 46, 0x92bccf, 0], [8, -66, 12, 12, 34, 0x5d8aa8, 0], [6, -108, 16, 14, 70, 0x7db4cf, 1], [34, -78, 13, 13, 50, 0x6d9fb0, 1], [54, -92, 15, 14, 60, 0x88b8d4, 0], [78, -66, 14, 13, 44, 0x6696b8, 1], [96, -92, 15, 13, 54, 0x90c0cc, 0], [-122, -66, 14, 13, 36, 0x78a8c4, 0], [120, -70, 14, 13, 38, 0x7fb0c0, 0], [34, -118, 16, 14, 74, 0x9cc8dc, 1]]
        .forEach(([x, z, w, d, h, c, k]) => predio(x, z, w, d, h * 0.8, c, { t: 'V', coroa: k, corPe: 0x39434c, pe: 4 }));
      [[-64, -22, 11, 10, 15, 0xc9c6be], [-80, -14, 11, 11, 20, 0xb4bac0], [66, -16, 11, 10, 17, 0xc4c8cc], [84, -30, 12, 11, 24, 0xbdb8ae], [-48, -52, 9, 9, 18, 0xc2c6ca], [76, -44, 11, 10, 22, 0xb8bec4]].forEach(([x, z, w, d, h, c]) => predio(x, z, w, d, h, c));
      // araucárias em grupos
      [[-52, -40], [-49, -44], [-8, -41], [-4, -46], [-10, -50], [12, -40], [15, -45], [28, -40], [31, -45], [26, -52], [36, -41], [70, -40], [66, -46], [-68, -42], [-60, -44], [-90, -40], [90, -42], [42, -14], [46, -20], [54, -10], [-61, -9], [12, -8], [-1, -18], [100, -20], [-100, -16]].slice(0, POUCO ? 14 : 40).forEach(([x, z]) => araucaria(B, x, z, sr(0.95, 1.35)));
      mata(B, -130, 140, -46, -38, 26, [0x4a6b44, 0x567a4c, 0x3f5f3c], 1.1, 1.7);
      for (let x = -112; x < 130; x += 16) if (Math.abs(x - 20.7) > 5) poste(B, x, -23.2, 6);
      serra(-330, 340, -235, 90, 34, corMorro(0x6f8f80, 0x8aa6a8, 34), { s: 2 });
    }
  };

  // Florianópolis: praia, mar, dunas, morros verdes e a ponte pênsil
  MAPAS.floripa = {
    ceu: 0xb4e2fb, forca: 0.6, neblina: [150, 470],
    f() {
      const B = b.B; terreno('grama', 0xf0f4dc); ruaFundo(-24); avenida(-26.5, 6);
      calcadas((S, x, z, s, t) => t ? coqueiro(S, x, z, s * 0.92) : arv(S, x, z, s, 0x4f7a3e));
      faixa(-260, 270, -34.6, -31.2, 0xe9e2d2, 0.02);
      for (let x = -128; x < 138; x += 4) B.cx(2, 0.02, 2.4, 0xc98f6a, x, 0.03, -32.9);
      faixa(-300, 310, -55, -34.6, 0xf0dfb6, 0.0); faixa(-300, 310, -58.5, -55, 0xd9c08e, -0.012);
      agua(-57, -330, 0x7fdcd2, 0x2a83b4); espuma(-57.4);
      for (let x = -122; x < 130; x += 8.5) { const xx = x + sr(-1.4, 1.4); coqueiro(B, xx, -35.6 + sr(-0.8, 0.8), sr(0.95, 1.25)); }
      const CG = [0xe2574c, 0xf2c230, 0x3a8fc4, 0xffffff, 0x4fae7a, 0xf08a3c, 0xe87aa8];
      for (let k = 0; k < qtd(34); k++) guardaSol(B, -92 + k * 5.6 * (POUCO ? 2.2 : 1) + sr(-1.5, 1.5), sr(-51, -40), CG[k % 7]);
      // posto do salva-vidas e rede de vôlei
      [[-6, -44], [62, -45]].forEach(([x, z]) => { [-1, 1].forEach(a => [-1, 1].forEach(c => B.cil(0.09, 0.09, 2.4, 0xd8d2c4, x + a, 1.2, z + c, 5))); B.cx(2.8, 0.15, 2.8, 0xd8d2c4, x, 2.4, z); B.cx(2.2, 1.8, 2.2, 0xe2574c, x, 3.4, z); B.cx(1.6, 0.9, 2.24, 0x2f4656, x, 3.6, z); B.cx(3, 0.18, 3, 0xffffff, x, 4.4, z); B.cil(0.04, 0.04, 2, 0x8a8f96, x + 1.2, 5.4, z, 4); B.cx(0.9, 0.5, 0.04, 0xf2c230, x + 1.65, 6.1, z); });
      [[-46, -46], [38, -46]].forEach(([x, z]) => { [-4, 4].forEach(a => B.cil(0.07, 0.07, 2.6, 0x3a5f8a, x + a, 1.3, z, 5)); for (let k = 0; k < 4; k++) B.cx(8, 0.05, 0.03, 0xffffff, x, 1.6 + k * 0.28, z); });
      // dunas de areia clara
      const dn = corMorro(0xeedcb0, 0xfbf0d2, 6);
      [[82, -42, 15, 7, 5.2], [100, -39, 17, 8, 6.6], [118, -43, 16, 8, 5], [-112, -41, 16, 7, 5], [-132, -40, 17, 8, 6.4]].forEach(([x, z, a, c, h]) => morro(x, z, a, c, h, dn, { rug: 0.07 }));
      // prédios baixos e claros da orla
      [[-66, -16, 10, 9, 15, 0xf2ede2], [-80, -14, 11, 10, 19, 0xe4ecee], [-95, -15, 10, 10, 13, 0xf0e2cc], [-112, -13, 12, 10, 18, 0xe9eef0], [45, -15, 10, 9, 13, 0xf4efe6], [59, -15, 11, 9, 18, 0xe2ebee], [74, -14, 10, 10, 14, 0xf1e4d0], [90, -15, 12, 10, 20, 0xeef0ee], [108, -14, 11, 10, 15, 0xf3eadb]].forEach(([x, z, w, d, h, c]) => predio(x, z, w, d, h, c));
      // ponte pênsil: duas torres de ferro, tabuleiro e as correntes
      const pz = -118, tab = 7, t1 = -72, t2 = -30, FE = 0xb9c0c4, FE2 = 0x9aa4aa;
      B.cx(118, 0.7, 4, FE2, -51, tab, pz); B.cx(118, 0.9, 0.25, FE, -51, tab + 0.9, pz + 2); for (let x = -108; x < 7; x += 3) B.cx(0.2, 1.2, 0.2, FE, x, tab + 0.6, pz + 2);
      [t1, t2].forEach(x => { [-1.7, 1.7].forEach(d => { [-1.5, 1.5].forEach(a => B.cx(0.5, 23, 0.5, FE, x + a * 0.8, 11.5, pz + d)); for (let y = 2; y < 23; y += 3) { B.cx(2.6, 0.22, 0.22, FE, x, y, pz + d); B.cx(3.7, 0.16, 0.16, FE, x, y + 1.5, pz + d, 0, 0, 0.88); } }); [12, 17, 22.6].forEach(y => B.cx(2.8, 0.7, 4, FE, x, y, pz)); B.cx(5, 2.4, 6, 0xc9c2b2, x, 0.6, pz); });
      const cabo = (xa, ya, xc, yc, barriga) => { const n = 12; for (let k = 0; k < n; k++) { const f = k / n, g = (k + 1) / n, y = q => ya + (yc - ya) * q - barriga * 4 * q * (1 - q), x1 = xa + (xc - xa) * f, x2 = xa + (xc - xa) * g, y1 = y(f), y2 = y(g); [-1.9, 1.9].forEach(d => { B.cx(Math.hypot(x2 - x1, y2 - y1) + 0.1, 0.42, 0.3, FE, (x1 + x2) / 2, (y1 + y2) / 2, pz + d, 0, 0, Math.atan2(y2 - y1, x2 - x1)); if (y2 > tab + 1) B.cx(0.1, y2 - tab, 0.1, FE, x2, (y2 + tab) / 2, pz + d); }); } };
      cabo(t1, 23, t2, 23, 13); cabo(-108, tab + 0.5, t1, 23, 2.5); cabo(t2, 23, 6, tab + 0.5, 2.5);
      for (let x = -100; x < 4; x += 10) luzes.push(x, tab + 2.2, pz + 2.4);
      // morros verdes dos dois lados e ilhas
      const v = corMorro(0x4a7d42, 0x6ea35a, 30);
      [[-140, -128, 46, 26, 27], [-196, -150, 60, 34, 40], [22, -134, 24, 15, 13], [58, -150, 42, 24, 25], [112, -138, 52, 28, 34], [170, -150, 60, 34, 44], [-20, -240, 60, 20, 20], [60, -250, 80, 20, 27]].forEach(([x, z, a, c, h]) => morro(x, z, a, c, h, v));
      mata(B, 38, 150, -122, -112, 34, [0x3f6b38, 0x4f7f44, 0x5c8c4c], 2, 3.4); mata(B, -170, -112, -110, -102, 16, [0x3f6b38, 0x4f7f44, 0x5c8c4c], 2, 3.2);
      [[34, -86, 1.1, 0.4], [58, -98, 1.3, 2.8], [-16, -92, 1.2, 0.2], [-88, -84, 1.1, 2.9], [86, -80, 1, 0.3], [8, -74, 0.8, 3.3]].forEach(([x, z, s, r], k) => veleiro(B, x, z, s, r, k % 3 === 1 ? 0xd9e6ee : 0xffffff));
      anda(M => { casco(M, 9, 2.6, 1.3, 0xffffff); M.cx(9 * 0.7, 0.25, 2.66, 0x2f6fa0, -0.5, 0.9, 0); M.cx(3.6, 1.4, 1.9, 0xf4f6f6, -0.6, 1.8, 0); M.cx(3.2, 0.6, 1.94, 0x2f4656, -0.6, 2.0, 0); M.cx(4.2, 0.14, 2.2, 0xffffff, -0.8, 2.6, 0); }, null, -170, 190, 4, 0, -70, 0.12);
      for (let x = -112; x < 130; x += 16) if (Math.abs(x - 20.7) > 5) poste(B, x, -30.6, 6);
    }
  };

  // ---------- peças de apoio usadas em várias cidades ----------
  const CLAROS = [0xf2ede2, 0xe4ecee, 0xf0e2cc, 0xe9eef0, 0xf4efe6, 0xe2ebee, 0xeef0ee];
  const ALEGRES = [0xf2b84a, 0x5fa8c8, 0xe07a5a, 0x7fbf8a, 0xf0d27a, 0xd98aa8, 0x8fb4dc, 0xe8a070, 0xf3ead6, 0x9ccfc0];
  const quadra = l => l.forEach(([x, z, w, d, h, c, t, k]) => predio(x, z, w, d, h, c, { t, coroa: k }));
  // prédios dos dois lados do terreno (à esquerda das vagas e à direita do Fórum)
  function lados(cores, h0, h1, tipo) { [[-66, -16], [-80, -14], [-95, -15], [-112, -13], [59, -17], [74, -14], [90, -15], [107, -14]].forEach(([x, z]) => predio(x, z, sr(9.5, 11.5), sr(9, 10.5), sr(h0, h1) * (x === 59 ? 0.62 : 0.85), um(cores), { t: tipo })); }
  // fileira de casas ou sobrados encostados
  function fileira(x0, x1, z, larg, a0, a1, cores, o = {}) { let x = x0, k = 0; while (x + larg <= x1) { const w = larg * sr(0.9, 1.12); if (!(x < 24.5 && x + w > 17)) casa(x + w / 2, z, w, o.d || 7, Math.round(sr(a0, a1)), cores[k % cores.length], o.tel || 0xa8563a, o); x += w + (o.vao || 0); k++; } }
  function lago(x, z, rx, rz, raso, fundo, borda = 0xd8cba6, y = 0) {
    b.B.peca(new THREE.CylinderGeometry(1, 1, 0.06, 30), borda, x, y - 0.075, z, 0, 0, 0, rx + 1, 1, rz + 1);
    const g = new THREE.CircleGeometry(1, 30); g.rotateX(-PI / 2); g.scale(rx, 1, rz);
    const p = g.attributes.position, u = g.attributes.uv, cor = [];
    for (let k = 0; k < p.count; k++) { const c = new THREE.Color(k ? raso : fundo).convertSRGBToLinear(); cor.push(c.r, c.g, c.b); u.setXY(k, p.getX(k) / 16, p.getZ(k) / 11); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
    if (!AG) { AG = { t: TXC.agua() }; AG.m = matCid({ map: AG.t, vertexColors: true }); }
    const me = new THREE.Mesh(g, AG.m); me.position.set(x, y - 0.02, z); G.add(me);
  }
  // desenha com o chão mais alto (cidade alta, terraço)
  const noAlto = (y, f) => b.B.em(0, y, 0, 0, () => b.J.em(0, y, 0, 0, f));
  // orla: avenida, calçadão, coqueiros, areia e mar
  function orla(raso, fundo, o = {}) {
    ruaFundo(-24); avenida(-26.5, 6);
    if (!o.semCalcadao) { faixa(-260, 270, -34.6, -31.2, 0xe9e2d2, 0.02); for (let x = -128; x < 138; x += 4) b.B.cx(2, 0.02, 2.4, o.listra || 0xb8b0a0, x, 0.03, -32.9); }
    faixa(-300, 310, -55, -34.6, o.areia || 0xf0dfb6, 0.0); faixa(-300, 310, -58.5, -55, claro(o.areia || 0xf0dfb6, -0.12), -0.012);
    agua(-57, -330, raso, fundo); espuma(-57.4);
    for (let x = -122; x < 130; x += o.passo || 8.5) coqueiro(b.B, x + sr(-1.4, 1.4), -35.6 + sr(-0.8, 0.8), sr(0.95, 1.25));
  }
  function guardaSois(n, z0 = -51, z1 = -40, cores = [0xe2574c, 0xf2c230, 0x3a8fc4, 0xffffff, 0x4fae7a, 0xf08a3c, 0xe87aa8]) { const t = qtd(n); for (let k = 0; k < t; k++) guardaSol(b.B, -94 + k * 190 / t + sr(-1.5, 1.5), sr(z0, z1), cores[k % cores.length]); }
  const postes = (z, passo = 16, h = 6) => { for (let x = -112; x < 130; x += passo) if (Math.abs(x - 20.7) > 5) poste(b.B, x, z, h); };
  function jangada(B, x, z, s, ry, cor) { B.em(x, 0, z, ry, () => { for (let k = 0; k < 4; k++) B.cx(5 * s, 0.32 * s, 0.4 * s, k % 2 ? 0xb58a5a : 0xa67c4e, 0, 0.25 * s, (k - 1.5) * 0.42 * s); B.cil(0.06 * s, 0.08 * s, 6 * s, 0x7a5c3c, 1 * s, 3.2 * s, 0, 5, 0, 0.12); telaVela(B, 0.9 * s, 0.9 * s, -3.6 * s, 5.2 * s, cor); }); }
  function barcoRio(B, x, z, s, ry, cor) {
    B.em(x, 0, z, ry, () => { casco(B, 10 * s, 2.6 * s, 1.2 * s, 0xf6f4ee); B.cx(7.4 * s, 0.24 * s, 2.66 * s, cor, -0.5 * s, 0.9 * s, 0); [1, 2].forEach(k => { B.cx(7 * s, 0.14 * s, 2.7 * s, cor, -0.9 * s, (1.1 + k * 1.75) * s, 0); [-4.1, -2.5, -0.9, 0.7, 2.3].forEach(a => [-1.2, 1.2].forEach(d => B.cx(0.12 * s, 1.75 * s, 0.12 * s, 0xf6f4ee, a * s, (0.2 + k * 1.75) * s, d * s))); }); B.cx(2 * s, 1.5 * s, 1.9 * s, 0xf6f4ee, 1 * s, 1.9 * s, 0); });
  }
  // cabos em leque de uma ponte estaiada
  function leque(B, x, y, z, alc, n, cor, tab, esp = 0.14) { for (let k = 1; k <= n; k++) [-1, 1].forEach(l => { const dx = l * alc * k / n, y0 = y - (n - k) * 0.7, c = Math.hypot(dx, y0 - tab); B.cx(c, esp, esp, cor, x + dx / 2, (y0 + tab) / 2, z, 0, 0, -l * Math.atan2(y0 - tab, Math.abs(dx))); }); }
  // meio cilindro deitado (abóbada), com a boca virada para a câmera
  const abobada = (B, x, z, w, h, c, cor) => B.peca(new THREE.CylinderGeometry(1, 1, 1, 16, 1, false, -PI / 2, PI), cor, x, 0, z - c / 2, -PI / 2, 0, 0, w / 2, c, h);

  // Sede: cidade pequena do interior, com igreja, praça, casas baixas, ipês e plantações
  MAPAS.interior = {
    ceu: 0xcbe8f8, forca: 0.45, neblina: [130, 430],
    f() {
      const B = b.B; terreno('grama', 0xf4f2d2); ruaFundo(-62); faixa(18.9, 22.5, -150, -62, 0xc79a6a, -0.03); avenida(-26.5, 5);
      calcadas((S, x, z, s, t, k) => arv(S, x, z, s, t && k % 3 ? 0xeebb2e : 0x5a8240));
      // praça com coreto e igreja
      const px = -33;
      B.cx(34, 0.06, 26, 0xe4d8bc, px, -0.05, -45); [-1, 1].forEach(l => [0, 1].forEach(k => B.cx(12, 0.1, 9, 0x7fae58, px + l * 9.5, -0.03, -38.5 - k * 11.5)));
      igreja(px, -56, 1.15, 0xfbf6ea, { torres: 1, moldura: 0x5f9cc4 });
      B.cil(2.6, 2.8, 0.7, 0xe9e2d2, px, 0.35, -39.5, 8); for (let k = 0; k < 8; k++) B.cil(0.08, 0.08, 2.6, 0xffffff, px + Math.cos(k * PI / 4) * 2.3, 2, -39.5 + Math.sin(k * PI / 4) * 2.3, 5); B.cone(3.3, 1.5, 0xa8563a, px, 4.05, -39.5, 8);
      [[-14, -36], [14, -36], [-14, -49], [14, -49], [-8, -42], [8, -42]].forEach(([a, z], k) => arv(B, px + a, z, 1.25, k % 2 ? 0xeebb2e : 0xe39ac0));
      // casas
      const CC = [0xfaf0dc, 0xf3d9a8, 0xcfe2e8, 0xf0c8b0, 0xdfe8c8, 0xf6e6ee, 0xe8d0a8];
      fileira(-128, -53, -34, 8, 1, 1.4, CC, { vao: 2.6 }); fileira(-12, 16, -34, 8, 1, 1.4, CC, { vao: 2 }); fileira(27, 128, -34, 8, 1, 1.4, CC, { vao: 2.6 });
      fileira(-122, -54, -47, 8.5, 1, 1.9, CC, { vao: 5 }); fileira(28, 120, -47, 8.5, 1, 1.9, CC, { vao: 5 }); fileira(-12, 15, -47, 8.5, 1, 1.9, CC, { vao: 2 });
      fileira(-128, -60, -13, 8.5, 1, 1.4, CC, { vao: 4 }); fileira(40, 122, -14, 8.5, 1, 1.4, CC, { vao: 4 });
      // caixa d'água
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, c]) => B.cil(0.18, 0.22, 10, 0xb8bcc0, 64 + a * 1.7, 5, -58 + c * 1.7, 5)); B.cil(3, 3, 3.6, 0xe8ecee, 64, 11.6, -58, 14); B.cone(3.2, 1.2, 0xc8ccd0, 64, 14, -58, 14);
      // plantações em faixas e celeiro
      [[-128, -34, 0x7aa84a, 0x96bf5a], [-30, 14, 0xc9b04e, 0xd9c468], [28, 78, 0x6a9a44, 0x86b552], [84, 150, 0xb98a5a, 0xc99c6a]].forEach(([x0, x1, c1, c2]) => { for (let z = -70; z > -124; z -= 3) B.cx(x1 - x0, 0.5, 1.7, (z / 3) % 2 ? c1 : c2, (x0 + x1) / 2, 0.12, z); });
      B.cx(12, 6, 9, 0xb0442e, 81, 3, -66); telhado(B, 81, 6, -66, 9.6, 3, 12.6, 0x7a4a34, false); B.cx(3.4, 4, 0.1, 0xf4efe4, 81, 2, -61.4); B.cil(2, 2, 10, 0xd4d8da, 90, 5, -67, 12); B.esf(2, 0xc0c4c8, 90, 10, -67, 1, 0.6, 1);
      for (let k = 0; k < qtd(12); k++) { const x = sr(-60, -36), z = sr(-66, -60), g = um([0xf6f2ea, 0x8a5a3c, 0xf6f2ea]); B.cx(1.7, 0.9, 0.7, g, x, 1.1, z); B.cx(0.5, 0.5, 0.45, g, x + 1.05, 1.4, z); [-0.6, 0.6].forEach(a => B.cx(0.16, 0.7, 0.5, g, x + a, 0.35, z)); }
      anda(M => { M.cx(2.6, 1, 1.3, 0xc4302b, 0, 1.4, 0); M.cx(1.3, 1.5, 1.4, 0x27343f, -0.8, 2.3, 0); M.cx(1.6, 0.14, 1.7, 0xc4302b, -0.8, 3.1, 0); [-0.8, 0.8].forEach(a => { M.cil(0.95, 0.95, 0.4, 0x1b1d20, -1, 0.95, a, 12, PI / 2); M.cil(0.5, 0.5, 0.3, 0x1b1d20, 1.1, 0.5, a, 10, PI / 2); }); }, null, -126, -36, 2.2, 0.3, -80.5);
      mata(B, -140, 150, -130, -124, 40, VERDES, 1.8, 3.2);
      [[-10, -20], [8, -20], [34, -22], [-48, -21], [-30, -21], [38, -8]].forEach(([x, z], k) => arv(B, x, z, 1.1, k % 2 ? 0x5a8240 : 0xe39ac0));
      const v = corMorro(0x86ad5c, 0x6f9c56, 24); serra(-330, 340, -205, 130, 24, v, { s: 1.2, f: 0.6 });
      postes(-23, 24, 5);
    }
  };

  // Porto Alegre: orla do lago, usina com chaminé alta, jacarandás e pôr do sol forte
  MAPAS.portoalegre = {
    ceu: 0xc4dcec, forca: 0.45, tarde: 0xff9a52, neblina: [140, 460],
    f() {
      const B = b.B; terreno('grama', 0xe8f0d4); ruaFundo(-24); avenida(-26.5, 7);
      const JAC = 0x9b7fd0; calcadas((S, x, z, s, t) => arv(S, x, z, s * 1.05, t ? 0x4f7a3e : JAC));
      faixa(-260, 270, -42, -36, 0xd9d2c4, 0.0); for (let k = 0; k < 3; k++) B.cx(530, 0.3, 0.8, claro(0xd9d2c4, -0.03 * k), 5, 0.1 - k * 0.12, -42.4 - k * 0.8);
      agua(-44, -330, 0x9cc4c8, 0x4f8fae);
      // usina: corpo comprido, janelas altas e a chaminé
      B.cx(48, 0.5, 26, 0xcfc8b8, -34, 0.05, -52);
      B.cx(26, 11, 12, 0xe6d8ba, -38, 5.8, -54); B.cx(27, 0.6, 13, 0xf4ead2, -38, 11.4, -54); B.cx(9, 15, 12, 0xe6d8ba, -21, 7.8, -54); B.cx(9.6, 0.6, 12.6, 0xf4ead2, -21, 15.4, -54);
      for (let k = 0; k < 6; k++) b.J.cx(2.4, 7, 0.1, 0, -48.4 + k * 4.2, 6, -47.95); for (let k = 0; k < 2; k++) b.J.cx(2.2, 10, 0.1, 0, -23 + k * 4, 8.2, -47.95);
      B.cil(1.35, 2.1, 34, 0xd8c8a8, -12, 17, -55, 14); [8, 20, 31].forEach(y => B.cil(1.35 + (34 - y) * 0.022 + 0.12, 1.35 + (34 - y) * 0.022 + 0.12, 0.5, 0xb09a78, -12, y, -55, 14)); B.cil(1.6, 1.5, 0.8, 0xb09a78, -12, 34, -55, 14);
      // estádio branco na margem
      B.cx(48, 0.5, 34, 0xcfc8b8, 74, 0.05, -60); B.peca(new THREE.CylinderGeometry(1, 0.86, 9, 28, 1, true), 0xf4f4f0, 74, 5, -60, 0, 0, 0, 20, 1, 14); B.peca(new THREE.TorusGeometry(1, 0.13, 5, 28), 0xffffff, 74, 9.6, -60, PI / 2, 0, 0, 18.6, 12.8, 5); for (let k = 0; k < 28; k++) { const a = k / 28 * PI * 2; B.cx(0.35, 9, 0.35, 0xc43a34, 74 + Math.cos(a) * 19, 5, -60 + Math.sin(a) * 13.3, 0, -a, 0.12); }
      for (let x = -124; x < 136; x += 9) { if (Math.abs(x - 20.7) < 5) continue; arv(B, x + sr(-1, 1), -33.5, sr(1.15, 1.5), sorte() < 0.72 ? JAC : 0x5a8240); }
      [[-46, -21], [-28, -21], [-10, -20], [8, -19], [34, -20], [38, -10]].forEach(([x, z]) => arv(B, x, z, 1.25, JAC));
      lados([0xd8cdb8, 0xc8c4bc, 0xe0d6c4, 0xb8bcc0, 0xcbb79c], 16, 30);
      quadra([[-128, -34, 11, 10, 26, 0xc8c4bc], [128, -30, 12, 10, 28, 0xd8cdb8]]);
      [[4, -78, 1.1, 0.3], [30, -92, 1.2, 2.9], [-58, -86, 1, 0.2], [52, -104, 1.2, 0.5], [-90, -100, 1.1, 3]].forEach(([x, z, s, r]) => veleiro(B, x, z, s, r));
      anda(M => { [-1.6, 1.6].forEach(z => M.cx(13, 1, 0.9, 0xffffff, 0, 0.5, z)); M.cx(11, 1.9, 4, 0xf4f6f6, -0.4, 1.9, 0); M.cx(10, 0.8, 4.04, 0x2f4656, -0.2, 2.1, 0); M.cx(11.4, 0.16, 4.2, 0x2f6fa0, -0.4, 2.95, 0); }, null, -170, 190, 5, 0, -70, 0.08);
      const v = corMorro(0x5f8a5c, 0x7a9c74, 10); [[-120, -230, 90, 24, 12], [40, -245, 110, 22, 10], [170, -225, 80, 26, 15]].forEach(([x, z, a, c, h]) => morro(x, z, a, c, h, v));
      postes(-30.4);
    }
  };

  // São Paulo: metrópole de prédios colados, museu sobre pilares vermelhos, prédio em curva e ponte de cabos
  MAPAS.saopaulo = {
    ceu: 0xc6cbd0, forca: 0.6, neblina: [100, 360],
    f() {
      const B = b.B; terreno('concreto', 0xb9bab6, 90); ruaFundo(); avenida(-29.5, 11, 0xbdb9b0);
      B.cx(530, 0.03, 2, 0xb0443a, 5, 0.02, -29.5);
      calcadas((S, x, z, s, t) => { if (!t || x > 34) arv(S, x, z, s, 0x4d6b3c); });
      faixa(36, 80, -7, 6.6, 0x86ac5e, -0.04); faixa(-80, -57, -6, 6.6, 0x86ac5e, -0.04);
      // museu
      B.cx(36, 0.2, 22, 0xd8d2c6, -30, 0.02, -46);
      b.V.cx(26, 6, 9, 0x8fa8b4, -30, 10.4, -46, 0, 0, 0, [7, 1]); B.cx(26.4, 0.6, 9.4, 0xd0ccc4, -30, 7.2, -46); B.cx(26.4, 0.6, 9.4, 0xd0ccc4, -30, 13.6, -46);
      [-1, 1].forEach(l => { B.cx(30, 1.5, 1.7, 0xc4302b, -30, 15, -46 + l * 3.4); [-14.2, 14.2].forEach(a => B.cx(1.7, 15.6, 1.7, 0xc4302b, -30 + a, 7.8, -46 + l * 3.4)); });
      // prédio em curva, com as faixas horizontais
      for (let k = 0; k < 16; k++) { const f = k / 15, x = 36 + f * 30, z = -47 + Math.sin(f * PI * 2) * 4, r = -Math.atan(Math.cos(f * PI * 2) * 4 * PI * 2 / 30); B.cx(2.4, 25, 6, 0x6f7a80, x, 12.5, z, 0, r); for (let y = 1; y < 26; y += 2) B.cx(2.5, 0.75, 7.2, 0xe9e2d4, x, y, z, 0, r); }
      // muitos prédios
      const CZ = [0xb8b4aa, 0xa4a8ac, 0xc8c2b6, 0x94999e, 0xd2ccc0, 0xa89c8c, 0x8a9096, 0xbcae9a], VZ2 = [0x7fa0b4, 0x6a8ca4, 0x90a8b4, 0x5f7f94];
      [[-42, 14, 26], [-58, 22, 40], [-76, 30, 54], [-96, 40, 66], [-118, 46, 78]].forEach(([z, h0, h1], r) => { for (let x = -150 + r * 4; x < 160; x += r ? 14.5 : 13) { const xx = x + sr(-1, 1); if (Math.abs(xx - 20.7) < 9.5 || (r === 0 && ((xx > -54 && xx < -7) || (xx > 28 && xx < 76)))) continue; if (POUCO && r === 4 && sorte() < 0.4) continue; const v = sorte() < 0.3; predio(xx, z + sr(-1.5, 1.5), sr(9.5, 12), sr(9, 11), sr(h0, h1) * 0.8, um(v ? VZ2 : CZ), { t: v ? 'V' : 'P', coroa: sorte() < 0.25 }); } });
      lados(CZ, 18, 34);
      // antenas no alto
      [[-60, -86, 52], [2, -86, 46], [62, -92, 50]].forEach(([x, z, y]) => { predio(x, z, 10, 9, y, 0x9aa0a4); for (let k = 0; k < 6; k++) B.cil(0.55 - k * 0.07, 0.62 - k * 0.07, 3.2, k % 2 ? 0xf2f2f2 : 0xd0382e, x, y + 2 + k * 3.2, z, 5); });
      // ponte com cabos amarelos
      const x0 = 104, z0 = -46; B.cx(64, 0.9, 5, 0xb4b6b4, x0, 6, z0); for (let x = -28; x <= 28; x += 14) B.cx(1.4, 6, 2, 0xa4a6a4, x0 + x, 3, z0);
      [-1, 1].forEach(l => B.cx(1.5, 33, 1.7, 0xcfcfc9, x0, 16, z0, 0, 0, l * 0.3)); [-2, 2].forEach(d => leque(B, x0, 30, z0 + d, 28, 9, 0xe8c030, 6.6));
      // trânsito na avenida
      const fila = (M, cs) => cs.forEach((c, k) => { const x = k * 11 - 22; M.cx(3.8, 0.75, 1.7, c, x, 0.75, 0); M.cx(2.1, 0.65, 1.5, 0x27343f, x - 0.2, 1.4, 0); M.cx(1.9, 0.08, 1.4, c, x - 0.2, 1.76, 0); [-1.2, 1.2].forEach(a => [-0.8, 0.8].forEach(d => M.cil(0.34, 0.34, 0.2, 0x1b1d20, x + a, 0.34, d, 8, PI / 2))); });
      anda(M => fila(M, [0xf2f2f0, 0x30343a, 0xc4302b, 0xb8bcc0, 0xf0c030]), null, -170, 180, 8, 0, -26.8); anda(M => fila(M, [0x2f5d9a, 0xf2f2f0, 0x8a8f96, 0xf2f2f0, 0x30343a]), null, -170, 180, 6.5, 0, -32.2);
      for (let x = -120; x < 130; x += 15) if (Math.abs(x - 20.7) > 6) arv(B, x, -21.6, 1.05, 0x4d6b3c, 0);
      postes(-36.2, 20, 7);
    }
  };

  // Rio de Janeiro: praia com calçadão de ondas, morros de pedra, bondinho e o Cristo no alto
  MAPAS.rio = {
    ceu: 0xa8dcf8, forca: 0.6, neblina: [150, 480],
    f() {
      const B = b.B; terreno('grama', 0xe6f0d0); orla(0x78d8d0, 0x1f7ba8, { semCalcadao: true, passo: 11 });
      // calçadão de ondas
      { const t = tela(128, 64, (g, w, h) => { g.fillStyle = '#f2efe8'; g.fillRect(0, 0, w, h); g.fillStyle = '#26282b'; for (let k = 0; k < 2; k++) { g.beginPath(); const y = x => k * 32 + 9 + 8 * Math.sin(x / w * PI * 2); g.moveTo(0, y(0)); for (let x = 0; x <= w; x += 4) g.lineTo(x, y(x)); for (let x = w; x >= 0; x -= 4) g.lineTo(x, y(x) + 15); g.closePath(); g.fill(); } });
        t.repeat.set(110, 1); const p = new THREE.Mesh(new THREE.BoxGeometry(530, 0.1, 4.8), matCid({ map: t })); p.position.set(5, 0.0, -33.4); G.add(p); }
      calcadas((S, x, z, s, t) => t ? coqueiro(S, x, z, s * 0.92) : arv(S, x, z, s, 0x4a7a3c));
      guardaSois(42, -51, -40, [0xf2c230, 0xe2574c, 0x3a8fc4, 0x4fae7a, 0xffffff]);
      [[-52, -46], [34, -46]].forEach(([x, z]) => { [-4, 4].forEach(a => B.cil(0.07, 0.07, 2.6, 0x3a5f8a, x + a, 1.3, z, 5)); for (let k = 0; k < 4; k++) B.cx(8, 0.05, 0.03, 0xffffff, x, 1.6 + k * 0.28, z); });
      for (let x = -108; x < 120; x += 38) { B.cx(4, 2.6, 2.6, 0xf4f2ec, x, 1.3, -37.6); B.cx(5, 0.2, 3.6, 0xe2574c, x, 2.7, -37.6); }
      // morro alto de pedra, o morro baixo e o bondinho entre eles
      const pedra = corMorro(0x4a7442, 0x7d7a72, 33, 0.28, 0x857f76), mata1 = corMorro(0x3f6f38, 0x5a8a4a, 26), p1 = [-76, -112, 16.5], p2 = [-36, -116, 33];
      morro(p2[0], p2[1], 13, 12, p2[2], pedra, { s: 3, rug: 0.07 }); morro(p1[0], p1[1], 19, 13, p1[2], corMorro(0x44723c, 0x6a7f58, 17, 0.7), { s: 5 }); morro(-54, -110, 14, 9, 6, mata1, { s: 2 });
      B.cx(3, 1.6, 3, 0xf0ece2, p1[0], p1[2] + 0.6, p1[1]); B.cx(3, 1.6, 3, 0xf0ece2, p2[0], p2[2] + 0.6, p2[1]);
      const c = Math.hypot(p2[0] - p1[0], p2[2] - p1[2]), an = Math.atan2(p2[2] - p1[2], p2[0] - p1[0]); [-0.4, 0.4].forEach(d => B.cx(c, 0.1, 0.1, 0x3a3f46, (p1[0] + p2[0]) / 2, (p1[2] + p2[2]) / 2 + 1.4, (p1[1] + p2[1]) / 2 + d, 0, 0, an));
      anda(M => { M.esf(1.15, 0xf2c230, 0, -1.6, 0, 1.45, 0.8, 0.9); M.cx(2.6, 0.7, 2.12, 0x27343f, 0, -1.5, 0); M.cx(0.1, 1.4, 0.1, 0x3a3f46, 0, -0.5, 0); }, null, p1[0] + 3, p2[0] - 3, 2.4, 0, (p1[1] + p2[1]) / 2);
      Object.assign(andam[andam.length - 1], { y: p1[2] + 1.4 + 3 * Math.tan(an), rampa: Math.tan(an), volta: true });
      // morro com a estátua pequena no alto
      const mx = 68, mz = -126, mh = 27; morro(mx, mz, 40, 22, mh, corMorro(0x3f6f38, 0x54803f, mh, 0.8, 0x7d7a72), { s: 1, pot: 1.5, rug: 0.08 });
      { const y = mh * 1.02; B.cx(2, 1.8, 2, 0xcfccc2, mx, y + 0.4, mz); B.peca(new THREE.CylinderGeometry(0.42, 0.8, 4.4, 8), 0xe9e7df, mx, y + 3.4, mz); B.cx(6, 0.62, 0.6, 0xe9e7df, mx, y + 5.1, mz); B.esf(0.46, 0xe9e7df, mx, y + 6.15, mz); luzes.push(mx, y + 4, mz + 1.5); }
      morro(128, -138, 34, 22, 30, pedra, { s: 6 }); morro(158, -146, 34, 24, 22, mata1, { s: 7 }); morro(104, -124, 26, 14, 12, mata1, { s: 8 }); morro(-150, -140, 48, 26, 26, mata1, { s: 9 }); morro(-190, -150, 40, 26, 38, pedra, { s: 4 });
      mata(B, 34, 150, -112, -105, 30, VERDES, 1.8, 3); [[10, -250, 90, 20, 18], [100, -260, 90, 20, 26], [-80, -255, 60, 18, 14]].forEach(([x, z, a, d, h]) => morro(x, z, a, d, h, mata1));
      lados([0xf2ede2, 0xe9dcc4, 0xe4e8ea, 0xf0e4d4], 18, 30);
      [[2, -84, 1.2, 0.3], [18, -96, 1.1, 2.8], [-14, -78, 1, 0.2], [40, -88, 1.2, 3], [-96, -86, 1.1, 0.4]].forEach(([x, z, s, r]) => veleiro(B, x, z, s, r));
      postes(-30.6);
    }
  };

  // Belo Horizonte: serra fechando o fundo, lagoa com a igrejinha de curvas, prédio ondulado e ipês
  MAPAS.bh = {
    ceu: 0xbfe0f4, forca: 0.45, neblina: [140, 440],
    f() {
      const B = b.B; terreno('grama', 0xeaf0cc); ruaFundo(-120); avenida(-27.5, 7);
      const IPE = 0xe08fbe; calcadas((S, x, z, s, t, k) => arv(S, x, z, s, t ? IPE : 0x567d3e));
      lago(-30, -68, 36, 16, 0x8cc8d0, 0x4a94b0);
      // igrejinha: uma abóbada grande, quatro menores, painel azul e torre fina
      const ix = -34, iz = -40; B.cx(34, 0.08, 14, 0xe6e0d2, ix, -0.03, iz + 1);
      abobada(B, ix - 3, iz + 2, 9.5, 7.4, 12, 0xf6f8fa); abobada(B, ix - 3, iz + 2.12, 8.3, 6.5, 0.2, 0x4f86b8); B.cx(2.2, 3, 0.2, 0x6a4a34, ix - 3, 1.5, iz + 2.2);
      [[5, 5.4, 4.2], [9.2, 4.6, 3.4], [-10.2, 5, 3.8], [-14.2, 4.2, 3.1]].forEach(([a, w, h]) => { abobada(B, ix + a, iz, w, h, 8, 0xf6f8fa); abobada(B, ix + a, iz + 0.1, w - 0.9, h - 0.6, 0.2, 0x7fb0d4); });
      B.peca(new THREE.CylinderGeometry(1.15, 0.55, 10, 4), 0xf6f8fa, ix + 15, 5, iz + 1, 0, PI / 4, 0); for (let k = 0; k < 5; k++) B.cx(1.7, 0.12, 0.2, 0x4f86b8, ix + 15, 3 + k * 1.4, iz + 1.9); B.cx(8, 0.25, 2.2, 0xf6f8fa, ix + 10.5, 3.2, iz + 3.4, 0, 0, -0.08);
      // prédio de curvas com lâminas horizontais
      for (let k = 0; k < 11; k++) { B.peca(new THREE.CylinderGeometry(1, 1, 1.1, 22), 0x3d4c58, 54, 1 + k * 2.1, -42, 0, 0, 0, 8.4, 1, 5); [0.85, 1.35].forEach(y => B.peca(new THREE.CylinderGeometry(1, 1, 0.22, 22), 0xf6f4ee, 54, y + k * 2.1 + 0.4, -42, 0, 0.3, 0, 9.4, 1, 5.8)); }
      B.cx(28, 0.1, 18, 0xdcd4c4, 54, -0.04, -42);
      const CB = [0xd8cfbe, 0xc4c0b8, 0xe4dccc, 0xb4b8bc, 0xcdb89c];
      [[-60, 14, 26], [-78, 20, 36], [-98, 24, 44]].forEach(([z, h0, h1]) => { for (let x = 30; x < 150; x += 14) predio(x + sr(-1.5, 1.5), z, 10.5, 10, sr(h0, h1), um(CB), { t: sorte() < 0.18 ? 'V' : 'P' }); });
      [[-128, -56], [-112, -70], [-96, -88], [-78, -96], [-60, -98], [-40, -100], [-20, -98], [0, -92], [8, -74]].forEach(([x, z]) => predio(x, z, 10.5, 10, sr(14, 30), um(CB)));
      lados(CB, 14, 26);
      for (let x = -124; x < 136; x += 10) { if (Math.abs(x - 20.7) < 5 || (x > -56 && x < -14) || (x > 40 && x < 68)) continue; arv(B, x, -34 + sr(-1, 1), sr(1.1, 1.45), sorte() < 0.6 ? IPE : 0x567d3e); }
      [[-66, -52], [-62, -60], [-58, -44], [6, -46], [2, -54], [10, -58], [-4, -42], [-10, -46], [-46, -21], [-26, -21], [-6, -20], [10, -18], [36, -22]].forEach(([x, z], k) => arv(B, x, z, 1.3, k % 3 ? 0x567d3e : IPE));
      serra(-340, 350, -170, 90, 40, corMorro(0x66885a, 0x9a7a5a, 40, 0.72, 0x9c6e54), { s: 0.6 });
      mata(B, -150, 160, -124, -116, 36, VERDES, 1.8, 3.2); postes(-23, 18);
    }
  };

  // Brasília: horizonte aberto, Palácio do Planalto, torres gêmeas com cúpulas, catedral, blocos iguais e lago
  MAPAS.brasilia = {
    ceu: 0x9fd2f6, forca: 0.6, neblina: [160, 500],
    f() {
      const B = b.B, BR = 0xf7f6f1; terreno('grama', 0xf0e6b8); ruaFundo(-24); avenida(-27, 10, 0xd8d2c4);
      calcadas((S, x, z, s, t) => arv(S, x, z, s * (t ? 0.8 : 1), t ? 0x8a9450 : 0x6f8a44));
      // palácio: laje fina, caixa de vidro, colunas curvas brancas, rampa e espelho d'água
      const cx0 = -33, cz = -50; B.cx(50, 0.12, 34, 0xe2dccc, cx0, -0.02, cz + 3);
      B.cx(40, 0.9, 20, BR, cx0, 1.5, cz); B.cx(41, 0.8, 21, BR, cx0, 10.2, cz); b.V.cx(33, 7.9, 13, 0x9fc0d0, cx0, 5.9, cz, 0, 0, 0, [9, 1.5]); B.cx(33.2, 0.3, 13.2, BR, cx0, 5.8, cz);
      const col = () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(2.9, 1.2, 3.1, 4.4); s.quadraticCurveTo(3, 8.4, 1.2, 9.8); s.lineTo(0.6, 9.8); s.quadraticCurveTo(1.9, 7.6, 1.8, 4.6); s.quadraticCurveTo(1.5, 1.8, 0, 0); return new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false, curveSegments: 6 }); };
      for (let k = 0; k < 9; k++) { const x = cx0 - 18 + k * 4.5; [1, -1].forEach(l => B.peca(col(), BR, x, 0, cz + l * 8.4, 0, l > 0 ? -PI / 2 : PI / 2, 0)); B.cx(0.5, 8.6, 0.5, BR, x, 5.2, cz + 9.6); }
      B.cx(5, 0.35, 15, BR, cx0 - 9, 1, cz + 16, 0.13); B.cx(3.4, 3.4, 2.6, BR, cx0 + 9, 2.2, cz + 11.4);
      B.cx(30, 0.06, 5, 0x5fa3cc, cx0 + 6, 0.06, cz + 16);
      [0, 1].forEach(k => { B.cil(0.08, 0.08, 9, 0xd8d8d4, cx0 + 23 + k * 2, 4.5, cz + 14, 6); B.cx(2, 1.3, 0.04, k ? 0x2f5d9a : 0x1f8a3a, cx0 + 24.1 + k * 2, 8 - k, cz + 14); });
      // torres gêmeas, a plataforma e as duas cúpulas (uma para baixo, outra para cima)
      const gx = 56, gz = -62; B.cx(60, 0.1, 40, 0x9cba62, gx, -0.04, gz + 6); B.cx(52, 3.4, 16, BR, gx, 2.4, gz); b.V.cx(50, 2.2, 16.1, 0x7f9cac, gx, 2.3, gz, 0, 0, 0, [14, 0.5]); B.cx(54, 0.7, 18, BR, gx, 4.3, gz); B.cx(5, 0.4, 14, BR, gx, 2, gz + 15, 0.26);
      [-2.6, 2.6].forEach(a => { B.cx(3.2, 27, 9, BR, gx + a, 13.5, gz - 11); b.V.cx(2.6, 25.4, 9.1, 0x8fb0b8, gx + a, 13.7, gz - 11, 0, 0, 0, [1, 4]); }); B.cx(2.6, 1.8, 5, BR, gx, 15, gz - 11);
      B.peca(new THREE.SphereGeometry(6, 22, 8, 0, PI * 2, 0, PI / 2), BR, gx - 15, 4.6, gz, 0, 0, 0, 1, 0.62, 1); B.peca(new THREE.CylinderGeometry(8, 4.4, 3.8, 24), BR, gx + 15, 6.5, gz); B.cil(7.4, 7.4, 0.1, 0xd4d2ca, gx + 15, 8.42, gz, 24);
      B.cx(44, 0.06, 7, 0x5fa3cc, gx, 0.04, gz + 21);
      // catedral: coroa de colunas curvas
      const kx = -78, kz = -42; for (let k = 0; k < 16; k++) B.em(kx, 0, kz, k / 16 * PI * 2, () => { [[7, 0, 4.4, 5], [4.4, 5, 2.9, 9], [2.9, 9, 3.5, 12], [3.5, 12, 5, 14.6]].forEach(([r0, y0, r1, y1]) => B.cx(Math.hypot(r1 - r0, y1 - y0) + 0.3, 0.55, 0.5, BR, (r0 + r1) / 2, (y0 + y1) / 2, 0, 0, 0, Math.atan2(y1 - y0, r1 - r0))); });
      b.J.peca(new THREE.CylinderGeometry(2.7, 6.4, 9, 16, 1, true), 0, kx, 4.5, kz); B.cil(9.5, 9.5, 0.1, 0xdcd6c6, kx, 0, kz, 24);
      // blocos iguais em fila
      for (let k = 0; k < 6; k++) [-1, 1].forEach(l => { const x = l < 0 ? -76 - k * 13 : 12 + k * 26; if (l > 0 && k === 0) return; b.V.cx(8, 13, 24, 0x8fb0a4, x, 7.4, -100, 0, 0, 0, [2, 2]); B.cx(8.6, 0.6, 24.6, BR, x, 14.2, -100); [-12.2, 12.2].forEach(d => B.cx(8.4, 14, 0.4, BR, x, 7.2, -100 + d)); });
      // cerrado: árvores baixas e manchas de terra vermelha
      [[-54, -34, 9, 3], [14, -36, 8, 4], [-100, -36, 12, 5], [100, -36, 12, 4], [-14, -84, 16, 6], [-60, -86, 12, 5], [120, -70, 18, 8]].forEach(([x, z, a, c]) => B.peca(new THREE.CylinderGeometry(1, 1, 0.05, 16), 0xc47a4a, x, -0.06, z, 0, 0, 0, a, 1, c));
      for (let k = 0; k < qtd(40); k++) { const x = sr(-130, 140), z = um([sr(-39, -34), sr(-88, -78)]); if (Math.abs(x - 20.7) < 3 && z > -40) continue; if ((x > -62 && x < -4 && z < -33 && z > -72) || (x > 26 && x < 88 && z < -36) || Math.hypot(x - kx, z - kz) < 12) continue; arv(B, x, z, sr(0.8, 1.2), um([0x7f9048, 0x6f8a44, 0x94984e]), 0); }
      [[-64, -14], [-72, -10], [-90, -14], [-104, -8], [42, -12], [50, -16], [64, -10], [78, -15], [94, -12], [-44, -20], [-24, -20], [-4, -19], [12, -16]].forEach(([x, z], k) => arv(B, x, z, 1.15, k % 3 ? 0x6f8a44 : 0xeebb2e));
      // lago com a ponte de três arcos
      agua(-126, -330, 0x86c0dc, 0x3f88b8); const py = -146; B.cx(130, 0.7, 4, 0xe4e4e0, -30, 3.4, py); [[-66, -1], [-30, 1], [6, -1]].forEach(([x, l]) => { B.em(x, 3, py, l * 0.28, () => B.peca(new THREE.TorusGeometry(17, 0.7, 6, 22, PI), BR, 0, 0, 0, 0, 0, 0, 1, 0.85, 1)); for (let k = -4; k <= 4; k++) { const h = Math.sqrt(Math.max(0, 289 - k * k * 12)) * 0.85; B.cx(0.1, h, 0.1, 0xd0d4d4, x + k * 3.46, 3 + h / 2, py); } });
      serra(-340, 350, -300, 50, 7, corMorro(0x8aa07a, 0x9cae90, 7), { s: 3 }); postes(-21, 20, 7);
    }
  };

  // Salvador: cidade alta com casarões coloridos e igreja, elevador, farol na ponta e a baía
  MAPAS.salvador = {
    ceu: 0xaee0fa, forca: 0.55, neblina: [150, 470],
    f() {
      const B = b.B; terreno('grama', 0xeaf0cc); ruaFundo(-24); avenida(-26.5, 6, 0xd8c8a8);
      calcadas((S, x, z, s, t) => t ? coqueiro(S, x, z, s * 0.92) : arv(S, x, z, s, 0x4a7a3c));
      faixa(-46, 270, -46, -31, 0xe6d6b4, 0.0); agua(-48, -330, 0x74d0d0, 0x1f80ac); espuma(-48.4, -44, 270);
      // cidade alta sobre o paredão
      const ALT = 10; B.cx(150, ALT, 46, 0xb89a72, -121, ALT / 2 - 0.05, -70); B.cx(150.6, 0.8, 46.6, 0xe4d8bc, -121, ALT - 0.1, -70);
      for (let k = 0; k < qtd(46); k++) B.esf(sr(1.2, 2.3), um(VERDES), sr(-150, -48), sr(0.6, ALT - 2.4), -46.6 + sr(-0.4, 0.5), 1.2, 0.9, 0.7, 0);
      fileira(-150, -92, -53, 6.4, 2, 3.4, ALEGRES, { y: ALT, d: 7 }); fileira(-72, -50, -53, 6.2, 2, 3.4, ALEGRES, { y: ALT, d: 7 }); fileira(-150, -50, -66, 6.6, 3, 4.4, ALEGRES, { y: ALT, d: 7 });
      noAlto(ALT, () => igreja(-82, -56, 0.95, 0xf8efd8, { bulbo: 0x5f86a4 }));
      // cidade baixa, na avenida
      fileira(-150, -50, -36, 6.4, 2, 3.2, ALEGRES, { d: 8 });
      // elevador: torre alta e a passarela para a cidade alta
      const ex = -36, ez = -44; B.cx(4.6, 21, 4.6, 0xf2e6cc, ex, 10.5, ez); B.cx(5.2, 0.7, 5.2, 0xffffff, ex, 21, ez); B.cx(3, 2.4, 3, 0xf2e6cc, ex, 22.4, ez); [-1.2, 1.2].forEach(a => b.J.cx(0.7, 17, 0.1, 0, ex + a, 10.5, ez + 2.34)); B.cx(8, 4, 7, 0xf2e6cc, ex, 2, ez); B.cx(8.6, 0.4, 7.6, 0xffffff, ex, 4.1, ez);
      B.cx(13, 2.6, 2.8, 0xf2e6cc, ex - 8, ALT + 3, ez - 1); b.J.cx(12, 1.1, 2.9, 0, ex - 8, ALT + 3.2, ez - 1); B.cx(1.4, ALT + 1.6, 1.4, 0xe0d2b4, ex - 6, (ALT + 1.6) / 2, ez - 1);
      // ponta com o forte e o farol listrado
      morro(62, -74, 34, 17, 3.2, corMorro(0x7a9a50, 0x8aa85c, 4, 0.1, 0x7a6a58), { rug: 0.1, s: 3 }); B.cil(12, 13, 4, 0xf4efe2, 62, 4, -74, 8); B.cil(12.4, 12.4, 0.5, 0xd8d0be, 62, 6, -74, 8); telhado(B, 57, 6, -74, 8, 1.8, 9, 0xa8563a, false);
      for (let k = 0; k < 6; k++) B.cil(1.5 - k * 0.1, 1.6 - k * 0.1, 2.6, k % 2 ? 0x26282b : 0xf8f8f4, 65, 7.5 + k * 2.6, -74, 12); B.cil(1.5, 1.5, 0.3, 0x26282b, 65, 22, -74, 12); b.J.cil(0.8, 0.8, 1.6, 0, 65, 22.9, -74, 10); B.cone(1.1, 1, 0xc4302b, 65, 24.2, -74, 10); luzes.push(65, 23, -73);
      for (let x = -26; x < 132; x += 8) coqueiro(B, x + sr(-1.5, 1.5), -34 + sr(-1, 1), sr(0.95, 1.25)); guardaSois(16, -45, -39); 
      fileira(-128, -60, -13, 7, 2, 3.4, ALEGRES, { d: 9 }); fileira(40, 118, -14, 7, 2, 3.4, ALEGRES, { d: 9 }); [[-46, -21], [-26, -21], [-8, -20], [10, -18]].forEach(([x, z]) => coqueiro(B, x, z, 1));
      [[-10, -74, 1.1, 0.3], [12, -88, 1.3, 2.9], [30, -110, 1.2, 0.4], [-24, -104, 1.1, 3], [104, -92, 1.2, 0.2], [2, -126, 1.2, 2.8]].forEach(([x, z, s, r], k) => veleiro(B, x, z, s, r, k % 2 ? 0x3a6f9a : 0xffffff));
      const v = corMorro(0x4a7d42, 0x6ea35a, 12); [[40, -240, 90, 20, 13], [150, -235, 70, 22, 17], [-30, -260, 60, 18, 9]].forEach(([x, z, a, d, h]) => morro(x, z, a, d, h, v)); postes(-30.4);
    }
  };

  // Recife: rio com pontes, casario colorido na margem, prédios da praia e a linha de pedras no mar
  MAPAS.recife = {
    ceu: 0xa8e0f6, forca: 0.55, neblina: [150, 470],
    f() {
      const B = b.B; terreno('grama', 0xecf0cc); ruaFundo(-62); avenida(-25.5, 6, 0xd8ceb8); avenida(-58, 0.1, 0xe0d6c0);
      calcadas((S, x, z, s, t) => t ? coqueiro(S, x, z, s * 0.92) : arv(S, x, z, s, 0x4a7a3c));
      [-31.6, -51.4].forEach(z => { B.cx(530, 0.9, 0.8, 0xc4baa4, 5, -0.05, z); B.cx(530, 0.12, 1, 0xe0d8c6, 5, 0.42, z); });
      agua(-32, -51, 0x7fb4b0, 0x5a9aa0, { rapido: 1 });
      // a rua do lado cruza o rio, e mais duas pontes
      [[20.7, 5], [-22, 6], [-78, 6], [64, 6]].forEach(([x, w], k) => { if (k) { B.cx(w, 0.5, 21, 0xb8b2a4, x, 0.35, -41.5); B.cx(w - 1.6, 0.1, 21, 0x5a5e64, x, 0.62, -41.5); } [-1, 1].forEach(l => { B.cx(0.3, 1, 21, 0xefe8d8, x + l * w / 2, 1, -41.5); if (k % 2) for (let q = 0; q < 2; q++) B.peca(new THREE.TorusGeometry(5, 0.28, 5, 14, PI), k === 1 ? 0x4f7f9c : 0xefe8d8, x + l * w / 2, 0.7, -36.4 - q * 10.2, 0, PI / 2, 0); [-32, -51].forEach(z => { B.cx(1, 3, 1, 0xefe8d8, x + l * w / 2, 1.5, z); luzes.push(x + l * w / 2, 3.6, z); }); }); });
      // casario estreito com a frente em bico
      const col = [0xe8674a, 0xf2c24a, 0x4f9cc0, 0xf4ead4, 0x7cbc8a, 0xe08aa8, 0xf0a050, 0x8a9cd0, 0xf6e08a];
      fileira(-150, -84, -56.5, 5, 3, 4.4, col, { d: 9, deZ: true, ht: 2.6 }); fileira(-73, -27, -56.5, 5, 3, 4.4, col, { d: 9, deZ: true, ht: 2.6 }); fileira(-17, 16, -56.5, 5, 3, 4.4, col, { d: 9, deZ: true, ht: 2.6 }); fileira(26, 59, -56.5, 5, 3, 4.4, col, { d: 9, deZ: true, ht: 2.6 }); fileira(69, 150, -56.5, 5, 3, 4.4, col, { d: 9, deZ: true, ht: 2.6 });
      igreja(-50, -68, 1.1, 0xf6efdc, { bulbo: 0xb8a078 });
      // prédios altos da praia
      [[-136, 40], [-120, 52], [-104, 44], [-88, 56], [-72, 38], [-30, 42], [-14, 50], [2, 40], [36, 46], [52, 56], [68, 44], [84, 52], [100, 40], [116, 50], [132, 44]].forEach(([x, h], k) => predio(x, -88 - (k % 2) * 7, 9, 9, h * 0.78, um(CLAROS), { t: k % 4 === 1 ? 'V' : 'P' }));
      faixa(-300, 310, -116, -102, 0xf0dfb6, 0.0); agua(-114, -330, 0x7fdcca, 0x2690ac); espuma(-114.4);
      for (let k = 0; k < qtd(60); k++) B.esf(sr(0.8, 1.6), um([0x6a5c4c, 0x7a6a56, 0x5c5246]), -150 + k * 5.2 + sr(-1.5, 1.5), 0.05, -128 + sr(-1, 1), 1.9, 0.5, 0.9, 0);
      for (let x = -124; x < 134; x += 9) { if ([20.7, -22, -78, 64].some(q => Math.abs(x - q) < 5)) continue; coqueiro(B, x + sr(-1, 1), -30, sr(0.95, 1.25)); }
      lados(CLAROS, 16, 28); [[-46, -20], [-26, -20], [-8, -20], [10, -18], [38, -21]].forEach(([x, z]) => coqueiro(B, x, z, 1.05));
      anda(M => { [-1.2, 1.2].forEach(z => M.cx(11, 0.9, 0.8, 0xffffff, 0, 0.4, z)); M.cx(9, 0.2, 3.4, 0xf0c030, 0, 1, 0); [-4, -1.4, 1.4, 4].forEach(x => [-1.5, 1.5].forEach(z => M.cx(0.1, 1.2, 0.1, 0xffffff, x, 1.6, z))); M.cx(9.6, 0.16, 3.6, 0x2f6fa0, 0, 2.2, 0); }, null, -74, -26, 2.6, 0, -41.5, 0.06); andam[andam.length - 1].volta = true;
      [[-52, -36, 0.7, 0], [-8, -46, 0.6, 3], [44, -37, 0.7, 0.2], [90, -45, 0.6, 3.1]].forEach(([x, z, s, r]) => { B.em(x, 0, z, r, () => { casco(B, 5 * s, 1.5 * s, 0.7 * s, um(ALEGRES)); B.cx(2 * s, 0.9 * s, 1.1 * s, 0xf6f4ee, -0.5 * s, 1.1 * s, 0); }); }); postes(-22, 18);
    }
  };

  // Manaus: floresta fechada, teatro rosado de cúpula colorida, rio escuro ao lado do barrento, barcos e ponte
  MAPAS.manaus = {
    ceu: 0xc2e4ea, forca: 0.45, neblina: [120, 400],
    f() {
      const B = b.B, FL = [0x2f5f30, 0x3a6e36, 0x28542c, 0x4a7f3e, 0x356232]; terreno('grama', 0xc4dca8); ruaFundo(-60); avenida(-26.5, 6);
      calcadas((S, x, z, s, t) => t ? coqueiro(S, x, z, s * 0.95) : arv(S, x, z, s * 1.1, 0x3a6a34));
      // teatro
      const tx = -30, tz = -47, RO = 0xe8a9a0; B.cx(40, 1.6, 26, 0xe4dcc8, tx, 0.75, tz); for (let k = 0; k < 4; k++) B.cx(14 - k, 0.4, 1, 0xf0eadc, tx, 0.2 + k * 0.4, tz + 15.4 - k * 0.8);
      B.cx(22, 9, 18, RO, tx, 6, tz - 1); B.cx(12, 9.6, 4, RO, tx, 6.3, tz + 9); B.cx(23, 0.6, 19, 0xffffff, tx, 10.6, tz - 1); B.cx(12.8, 0.6, 4.8, 0xffffff, tx, 11.2, tz + 9); telhado(B, tx, 11.5, tz + 9, 12.8, 2.4, 4.4, 0xffffff, true); B.cx(22.4, 0.35, 18.4, 0xffffff, tx, 6, tz - 1);
      for (let k = 0; k < 6; k++) { const x = tx - 5 + k * 2; B.cil(0.28, 0.3, 4, 0xffffff, x, 3.6, tz + 11.4, 8); B.cil(0.26, 0.28, 4, 0xffffff, x, 8.6, tz + 11.4, 8); if (k < 5) { b.J.cx(1, 2.4, 0.1, 0, x + 1, 3.2, tz + 11.04); b.J.cx(1, 2.4, 0.1, 0, x + 1, 8.4, tz + 11.04); } } B.cx(12.4, 0.4, 1.4, 0xffffff, tx, 6.2, tz + 11.4);
      [-1, 1].forEach(l => [0, 1].forEach(k => [3.6, 8.4].forEach(y => { B.cx(1.5, 2.9, 0.1, 0xffffff, tx + l * (7.4 + k * 2.4), y, tz + 8.02); b.J.cx(1, 2.4, 0.1, 0, tx + l * (7.4 + k * 2.4), y, tz + 8.1); })));
      B.cil(5.4, 5.6, 2, 0xf4ead8, tx, 11.8, tz - 2, 24); { const cores = [0x2f8a4a, 0xf2c230, 0x2f6fb0]; const g = new THREE.SphereGeometry(5.3, 24, 10, 0, PI * 2, 0, PI / 2); B.peca(g, (x, y, z) => cores[Math.abs(Math.floor(Math.atan2(z - tz + 2, x - tx) * 6 / PI) + Math.floor(y * 0.7)) % 3], tx, 12.8, tz - 2, 0, 0, 0, 1, 1.05, 1); } B.cil(0.9, 1.1, 1.6, 0xf4ead8, tx, 18.8, tz - 2, 10); B.cone(1.1, 1.4, 0xf2c230, tx, 20.2, tz - 2, 10);
      // rios que não se misturam
      agua(-74, -106, 0x5c564a, 0x47443c, { rapido: 1.5 }); agua(-106, -168, 0xb48e5c, 0xc09a68, { rapido: 1 }); espuma(-106, -300, 300); faixa(-300, 310, -76, -71, 0xc9a878, -0.01);
      // porto flutuante e barcos de madeira
      B.cx(46, 0.7, 6, 0xb8b0a0, 48, 0.3, -80); B.cx(3, 0.5, 14, 0xb8b0a0, 34, 0.5, -72); [30, 42, 54, 66].forEach((x, k) => barcoRio(B, x + 4, -86.4, 1, PI / 2, [0x2f6fb0, 0x2f8a4a, 0xc4302b, 0xe0a030][k])); [[-64, -84, 1.1, 0.2], [-10, -92, 1, 3], [6, -120, 1.1, 0.1]].forEach(([x, z, s, r], k) => barcoRio(B, x, z, s, r, [0xc4302b, 0x2f6fb0, 0x2f8a4a][k]));
      anda(M => barcoRio(M, 0, 0, 1.15, 0, 0x2f6fb0), null, -170, 190, 3, 0, -98, 0.08);
      // ponte longa com o mastro de cabos
      const pz = -140; B.cx(260, 0.9, 5, 0xd8d8d2, 130, 7, pz); for (let x = 16; x < 250; x += 15) if (Math.abs(x - 90) > 12) B.cx(1.6, 7, 3, 0xc4c4be, x, 3.5, pz); [-1, 1].forEach(l => { B.cx(1.3, 17, 1.6, 0xe0dcc8, 90, 8, pz + l * 3, l * -0.16); B.cx(1.3, 19, 1.6, 0xe0dcc8, 90, 23, pz + l * 1.7, l * 0.22); }); [-1.4, 1.4].forEach(d => leque(B, 90, 31, pz + d, 40, 9, 0xe8d070, 7.6)); for (let x = 20; x < 180; x += 14) luzes.push(x, 9, pz + 2.6);
      // floresta
      mata(B, -160, -56, -68, -32, 90, FL, 2.2, 4.2); mata(B, 74, 160, -68, -32, 70, FL, 2.2, 4.2); mata(B, -8, 15, -68, -36, 22, FL, 2, 3.4); mata(B, 27, 72, -66, -54, 26, FL, 1.4, 2.2); mata(B, -52, -10, -68, -62, 18, FL, 2, 3.4);
      mata(B, -230, 240, -186, -170, 110, FL, 4, 7.5); faixa(-340, 350, -330, -167, 0x35602f, 0.0);
      for (let k = 0; k < qtd(26); k++) { const x = um([sr(-130, -58), sr(76, 134), sr(-6, 14)]); coqueiro(B, x, sr(-66, -36), sr(1.3, 1.7)); }
      lados([0xe8e0d0, 0xd8dcd8, 0xf0e4cc, 0xcfd6d8], 13, 24); quadra([[62, -40, 11, 9, 14, 0xe8dcc4], [76, -41, 11, 9, 20, 0xd8dcd8]]);
      [[-46, -21], [-28, -21], [-8, -20], [10, -18], [38, -7]].forEach(([x, z]) => arv(B, x, z, 1.5, 0x3a6a34)); postes(-31, 18);
    }
  };

  // Fortaleza: praia larga, jangadas, fila de prédios à beira-mar, píer e sol forte
  MAPAS.fortaleza = {
    ceu: 0x9fe0fa, forca: 0.65, neblina: [160, 500],
    f() {
      const B = b.B; terreno('grama', 0xf6f0c8); orla(0x8fead0, 0x1f9aa4, { areia: 0xf6e6bc, listra: 0x5fa8b8, passo: 6.5 });
      calcadas((S, x, z, s) => coqueiro(S, x, z, s * 0.95));
      const VL = [0xffffff, 0xfdf6e4, 0xf2c230, 0xffffff, 0xe2574c, 0x3a8fc4];
      [[-62, -50], [-50, -52], [-40, -50.5], [-28, -52], [6, -51], [18, -52.5], [34, -50.5], [46, -52], [60, -51]].forEach(([x, z], k) => jangada(B, x, z, 1, sr(-0.4, 0.4), VL[k % 6]));
      [[-72, -78, 0.2], [-44, -92, 2.9], [-24, -72, 0.3], [10, -84, 3], [30, -74, 0.1], [54, -96, 2.8], [78, -80, 0.3], [-100, -90, 0.2], [100, -100, 3]].forEach(([x, z, r], k) => jangada(B, x, z, 1.25, r, VL[(k + 2) % 6]));
      anda(M => jangada(M, 0, 0, 1.3, PI, 0xffffff), null, -170, 190, 3, 0, -66, 0.14);
      // píer antigo
      B.cx(4, 0.4, 44, 0xa88a66, -12, 2.4, -72); for (let z = -52; z > -94; z -= 5) [-1.6, 1.6].forEach(a => B.cil(0.16, 0.16, 3, 0x7a6248, -12 + a, 1, z, 5)); [-1.9, 1.9].forEach(a => { B.cx(0.1, 0.1, 44, 0xf0ece2, -12 + a, 3.4, -72); for (let z = -51; z > -94; z -= 3) B.cx(0.1, 0.9, 0.1, 0xf0ece2, -12 + a, 3, z); }); B.cx(7, 0.4, 7, 0xa88a66, -12, 2.4, -96); B.cone(3.4, 1.8, 0xe2574c, -12, 6.2, -96, 8); [[-2, -2], [2, -2], [-2, 2], [2, 2]].forEach(([a, c]) => B.cil(0.1, 0.1, 3, 0xf0ece2, -12 + a, 4, -96 + c, 5));
      // espigão de pedras
      for (let k = 0; k < qtd(34); k++) B.esf(sr(1, 1.8), um([0x7a7068, 0x8a8078, 0x6a625a]), 86 + sr(-2, 2), 0.3, -58 - k * 1.3 * (POUCO ? 2.2 : 1), 1.2, 0.8, 1, 0);
      // mercado de peixes: boxes com toldo
      for (let k = 0; k < 7; k++) { const x = 28 + k * 5; B.cx(4.4, 2.6, 3, 0xf6f4ee, x, 1.3, -38.6); B.cx(4.8, 0.14, 4.4, [0x3a8fc4, 0xf2c230, 0xe2574c][k % 3], x, 2.9, -38.2, 0.14); }
      guardaSois(34, -48, -41, [0xf2c230, 0xffffff, 0x3a8fc4, 0xf08a3c, 0x4fae7a]);
      [[-64, 30], [-77, 36], [-90, 28], [-103, 38], [-117, 32], [-131, 36], [58, 24], [71, 32], [84, 40], [98, 30], [112, 36], [126, 32]].forEach(([x, h], k) => predio(x, -15 + (k % 2) * 2, 9.5, 9.5, h * 0.85, um(CLAROS), { t: k % 3 === 1 ? 'V' : 'P' }));
      [[-46, -21], [-32, -21], [-18, -21], [-4, -20], [10, -18]].forEach(([x, z]) => coqueiro(B, x, z, 1.1)); postes(-30.6);
      morro(150, -46, 30, 9, 7, corMorro(0xf2dfae, 0xfcf2d4, 7), { rug: 0.06 }); morro(-150, -44, 28, 9, 6, corMorro(0xf2dfae, 0xfcf2d4, 7), { rug: 0.06 });
    }
  };

  // Belém: mercado azul de ferro com quatro torres, feira, galpões do porto, barcos e mangueiras
  MAPAS.belem = {
    ceu: 0xc4dcea, forca: 0.45, neblina: [130, 420],
    f() {
      const B = b.B, MG = 0x32582c, AZ = 0x5b8cb4; terreno('grama', 0xd2e0b4); ruaFundo(-24); avenida(-26.5, 6, 0xd4cab4);
      calcadas((S, x, z, s, t) => arv(S, x, z, s * (t ? 1.15 : 1.3), t ? 0x3d6a34 : MG));
      faixa(-260, 270, -57, -31, 0xd2c6ae, 0.0); B.cx(530, 1, 1, 0xb8ab92, 5, -0.05, -57.4); agua(-57.8, -330, 0x93a07e, 0x5f8f96, { rapido: 2.2 });
      // mercado
      const mx = -31, mz = -47; B.cx(26, 5.6, 13, AZ, mx, 2.8, mz); for (let k = 0; k < 7; k++) { b.J.cx(2, 2.6, 0.1, 0, mx - 9.6 + k * 3.2, 2.8, mz + 6.54); B.cx(0.3, 5.6, 0.3, 0xe8eef2, mx - 11.2 + k * 3.2, 2.8, mz + 6.6); }
      B.cx(27, 0.4, 14, 0xe8eef2, mx, 5.7, mz); B.peca(new THREE.CylinderGeometry(0.62, 1, 2.4, 4), 0x8a9aa6, mx, 7.1, mz, 0, PI / 4, 0, 18.6, 1, 9.4); B.cx(13, 1.6, 4, AZ, mx, 9, mz); telhado(B, mx, 9.8, mz, 4.8, 1.5, 13.8, 0x8a9aa6, false);
      [-1, 1].forEach(a => [-1, 1].forEach(c => { const x = mx + a * 13, z = mz + c * 6.5; B.cil(1.7, 1.7, 9, AZ, x, 4.5, z, 8); B.cil(1.95, 1.95, 0.35, 0xe8eef2, x, 6, z, 8); B.cil(2, 2, 0.4, 0xe8eef2, x, 9, z, 8); b.J.cil(1.74, 1.74, 1.4, 0, x, 7.6, z, 8); B.cone(2.1, 4.6, 0x7a8c9a, x, 11.5, z, 8); B.cil(0.05, 0.05, 1.4, 0x3a3f46, x, 14.3, z, 4); }));
      // feira de barracas brancas
      for (let a = 0; a < 5; a++) for (let c = 0; c < 3; c++) { const x = -11 + a * 5.4, z = -38 - c * 5.6; if (POUCO && (a + c) % 2) continue; B.peca(new THREE.ConeGeometry(3.4, 1.9, 4), 0xfafaf6, x, 4, z, 0, PI / 4, 0); [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]].forEach(([p, q]) => B.cil(0.06, 0.06, 3.1, 0xe0e0dc, x + p, 1.55, z + q, 4)); B.cx(3.4, 0.9, 1.4, um([0xe2574c, 0xf2a030, 0x4fae5a, 0x8a4a9a]), x, 0.5, z); }
      // galpões do porto e guindastes amarelos
      [34, 60, 86].forEach(x => { b.V.cx(22, 6, 12, 0xcfd8c8, x, 3.2, -45, 0, 0, 0, [6, 1]); for (let k = 0; k <= 6; k++) B.cx(0.35, 6.4, 0.35, 0xd8a838, x - 11 + k * 3.67, 3.2, -38.9); telhado(B, x, 6.4, -45, 13.4, 2.8, 23.4, 0xb0863a, false); });
      [48, 74, 100].forEach(x => { [-1.6, 1.6].forEach(a => [-1.6, 1.6].forEach(c => B.cx(0.35, 7, 0.35, 0xf0b820, x + a, 3.5, -54.4 + c))); B.cx(4, 2.4, 4, 0xf0b820, x, 8, -54.4); B.cx(0.6, 12, 0.6, 0xf0b820, x + 3, 12.4, -55.4, 0, 0, -0.65); B.cx(0.06, 9, 0.06, 0x3a3f46, x + 6.6, 12.4, -55.4); });
      // barcos coloridos encostados
      for (let k = 0; k < 11; k++) { const x = -62 + k * 6.4; B.em(x, 0, -61.4 - (k % 2), PI / 2 + sr(-0.12, 0.12), () => { const c = ALEGRES[k % 10]; casco(B, 6, 1.7, 0.9, c); B.cx(2.6, 1.1, 1.3, 0xf6f4ee, -1, 1.4, 0); B.cx(3, 0.12, 1.6, c, -1, 2, 0); B.cil(0.05, 0.05, 3.4, 0x7a5c3c, 1.2, 2.2, 0, 4); }); }
      [[34, -72, 1.2, 0.1], [8, -90, 1.1, 3], [-60, -88, 1.2, 0.2], [70, -98, 1.2, 2.9]].forEach(([x, z, s, r], k) => barcoRio(B, x, z, s, r, [0x2f8a4a, 0x2f6fb0, 0xc4302b, 0xe0a030][k])); anda(M => barcoRio(M, 0, 0, 1.1, 0, 0xc4302b), null, -170, 190, 3.2, 0, -78, 0.08);
      for (let x = -124; x < 136; x += 11) if (Math.abs(x - 20.7) > 6) arv(B, x, -22, sr(1.6, 1.95), MG); [[38, -8], [44, -4], [-61, -8], [-70, -5]].forEach(([x, z]) => arv(B, x, z, 1.6, MG));
      [[-68, 26], [-82, 34], [-98, 24], [-114, 32], [58, 20], [72, 30], [86, 26], [101, 34], [116, 26]].forEach(([x, h]) => predio(x, -13, 9.5, 9, h * 0.85, um(CLAROS)));
      faixa(-340, 350, -330, -212, 0x3f6a38, 0.02); mata(B, -240, 250, -222, -208, 70, [0x3f6a38, 0x4a7740, 0x355c30], 4, 6.5); mata(B, 40, 130, -176, -168, 22, [0x3f6a38, 0x4a7740], 3, 5); postes(-31.6, 18);
    }
  };

  // Goiânia: parque com lago no meio, prédios altos em volta, muitas árvores e ipês
  MAPAS.goiania = {
    ceu: 0xb4def4, forca: 0.5, neblina: [140, 440],
    f() {
      const B = b.B, AM = 0xf2be2a, RS = 0xe08fbe; terreno('grama', 0xeef4c8); ruaFundo(-100); avenida(-27, 7);
      calcadas((S, x, z, s, t, k) => arv(S, x, z, s, t ? (k % 2 ? AM : RS) : 0x4f7d3a));
      // pista de caminhada em volta do lago, ponte de madeira, fonte e pedalinhos
      const lx = -30, lz = -56; B.peca(new THREE.CylinderGeometry(1, 1, 0.05, 40), 0xd08a62, lx, -0.085 + 0.03, lz, 0, 0, 0, 37, 1, 20.5); B.peca(new THREE.CylinderGeometry(1, 1, 0.05, 40), 0x7fae52, lx, -0.05, lz, 0, 0, 0, 34.5, 1, 18.4);
      lago(lx, lz, 30, 14, 0x86c8cc, 0x3f8ea4, 0xd8cba6, 0.05);
      for (let k = 0; k < 13; k++) { const f = k / 12, x = lx + 14 + f * 1, z = lz - 13.6 + f * 27.2, y = 0.5 + Math.sin(f * PI) * 1.4; B.cx(2.8, 0.18, 2.4, 0xa87a4c, x, y, z); [-1.3, 1.3].forEach(a => { B.cx(0.12, 1.1, 0.12, 0x7a5434, x + a, y + 0.6, z); B.cx(0.1, 0.1, 2.4, 0x7a5434, x + a, y + 1.1, z); }); }
      B.cil(0.1, 0.9, 5.5, 0xf4fbff, lx - 8, 2.7, lz, 8); B.cil(1.6, 1.8, 0.4, 0xe8f6fa, lx - 8, 0.15, lz, 12);
      [[-46, -52], [-42, -60], [-24, -49], [-22, -62], [-50, -57]].forEach(([x, z], k) => { B.cx(1.8, 0.5, 1.4, [0xf2c230, 0xe2574c, 0xffffff, 0x3a8fc4, 0xffffff][k], x, 0.35, z); B.cx(0.3, 1.2, 0.3, [0xf2c230, 0xe2574c, 0xffffff, 0x3a8fc4, 0xffffff][k], x + 0.8, 1, z); B.esf(0.32, [0xf2c230, 0xe2574c, 0xffffff, 0x3a8fc4, 0xffffff][k], x + 0.95, 1.7, z); });
      // árvores do parque
      for (let k = 0; k < qtd(64); k++) { const a = sr(0, PI * 2), r = sr(1.1, 1.42), x = lx + Math.cos(a) * 37 * r, z = lz + Math.sin(a) * 20.5 * r; if (z > -33 || (x > 15 && x < 26)) continue; arv(B, x, z, sr(1, 1.5), um([0x4f7d3a, 0x5c8a44, 0x44702f, AM, RS, 0x5c8a44]), k % 2); }
      // torre do relógio em estilo antigo
      const rx = 48, rz = -42; B.cx(20, 0.1, 18, 0xe4dcca, rx, -0.03, rz); [[5, 3], [4, 7], [3.2, 6]].reduce((y, [w, h]) => { B.cx(w, h, w, 0xf2e8d2, rx, y + h / 2, rz); B.cx(w + 0.4, 0.35, w + 0.4, 0xd8b878, rx, y + h, rz); return y + h; }, 0); b.J.peca(new THREE.CylinderGeometry(1.1, 1.1, 0.2, 18), 0, rx, 13.4, rz + 1.62, PI / 2); B.cx(1.8, 1.4, 1.8, 0xf2e8d2, rx, 16.8, rz); [-1, 1].forEach(a => B.cx(0.35, 8, 0.3, 0xd8b878, rx + a, 6, rz + 2.05));
      // prédios altos em volta
      const CG = [0xf0ebe0, 0xe2e6e8, 0xdcd2c0, 0xf4f0e8, 0xc8d0d4, 0xe8d8bc];
      [[-128, -56, 40], [-112, -70, 46], [-96, -54, 34], [-98, -86, 50], [-78, -90, 42], [-60, -96, 52], [-42, -92, 38], [-24, -98, 50], [-6, -90, 42], [8, -82, 34], [34, -72, 40], [50, -64, 34], [66, -58, 44], [48, -90, 52], [68, -84, 46], [84, -66, 38], [86, -92, 54], [102, -60, 42], [104, -84, 48], [120, -70, 40], [134, -60, 44]].forEach(([x, z, h], k) => predio(x, z, 10.5, 10, h * 0.8, um(CG), { t: k % 4 === 2 ? 'V' : 'P', coroa: k % 5 === 0 }));
      lados(CG, 18, 30);
      for (let x = -124; x < 136; x += 9) if (Math.abs(x - 20.7) > 6 && !(x > 37 && x < 60)) arv(B, x, -33, sr(1, 1.3), um([0x4f7d3a, 0x5c8a44, AM, RS])); [[-46, -21], [-32, -21], [-14, -21], [0, -20], [12, -17], [38, -21]].forEach(([x, z], k) => arv(B, x, z, 1.2, [0x4f7d3a, AM, RS][k % 3]));
      serra(-330, 340, -230, 80, 11, corMorro(0x86a868, 0x9ab488, 11), { s: 4 }); postes(-22.4, 18);
    }
  };

  // São Luís: sobrados de azulejo em dois níveis, escadaria de pedra, rio largo e barcos de vela colorida
  MAPAS.saoluis = {
    ceu: 0xb8e0f4, forca: 0.5, neblina: [140, 450],
    f() {
      const B = b.B; terreno('grama', 0xe6eec8); ruaFundo(-24); avenida(-26.5, 5, 0xc8bca4); faixa(-260, 270, -33, -30.8, 0xb4a890, 0.0); faixa(-260, 270, -62, -33, 0xbcb098, -0.02);
      calcadas((S, x, z, s, t) => t ? coqueiro(S, x, z, s * 0.92) : arv(S, x, z, s, 0x4a7a3c));
      const AZU = [0xffffff, 0xe4f0fa, 0xfff6dc, 0xe6f4e6, 0xffffff], LIS = [0xf4e2b8, 0xe8a888, 0xf6f0e2, 0xf0cc70, 0xa8cce0];
      const azul = (x0, x1, z, y, a0, a1, d = 8) => { let x = x0, k = 0; while (x + 6 <= x1) { const w = sr(6.4, 8.6), a = Math.round(sr(a0, a1)), h = a * 3.3; if (k % 3 === 2) casa(x + w / 2, z, w, d, a, LIS[k % 5], 0xa8563a, { y }); else { b.Z.cx(w, h, d, AZU[k % 5], x + w / 2, y + h / 2, z, 0, 0, 0, [Math.round(w / 3.4), a]); B.cx(w + 0.06, 0.9, d + 0.06, 0xc8bca4, x + w / 2, y + 0.45, z); B.cx(1.1, 2.3, 0.1, 0x2f5a48, x + w / 2, y + 1.15, z + d / 2 + 0.05); for (let q = 1; q < a; q++) B.cx(w * 0.8, 0.12, 0.7, 0x3a3f46, x + w / 2, y + q * 3.3 + 0.25, z + d / 2 + 0.3); B.cx(w + 0.4, 0.22, d + 0.4, 0xf6f0e2, x + w / 2, y + h, z); telhado(B, x + w / 2, y + h + 0.1, z, w + 0.6, 2, d + 0.9, 0xa8563a, false); } x += w + 0.1; k++; } };
      azul(-150, -26, -38, 0, 2, 3); azul(-12, 128, -38, 0, 2, 3);
      // segundo nível, muro de pedra e a escadaria
      B.cx(300, 5.5, 14, 0x9c8c74, 0, 2.7, -55); B.cx(300.4, 0.5, 14.4, 0xd4c8ae, 0, 5.4, -55); azul(-148, -25, -54, 5.6, 2, 3.4); azul(-13, 146, -54, 5.6, 2, 3.4);
      for (let k = 0; k < 14; k++) B.cx(11, 0.42, 1.15, k % 2 ? 0xd8ccb4 : 0xcabda4, -19, 0.2 + k * 0.4, -34 - k * 1.05); [-1, 1].forEach(l => B.cx(0.6, 1, 15.6, 0xe6dcc6, -19 + l * 5.7, 3.4, -41, 0.365)); 
      noAlto(5.6, () => igreja(-19, -53, 0.85, 0xf8f2e2, { moldura: 0xf0cc70 }));
      agua(-63, -330, 0x9cbcb0, 0x5a94a4); B.cx(530, 1, 1, 0xa89a80, 5, 0, -62.6);
      const VC = [0xb0442e, 0xe09030, 0x2f6fa0, 0xf4efe0, 0x3f8a5a]; [[-90, -96], [-58, -112], [-34, -92], [6, -104], [34, -92], [62, -116], [92, -98]].forEach(([x, z], k) => { B.em(x, 0, z, k % 2 ? 2.9 : 0.2, () => { casco(B, 7, 1.9, 1, VC[(k + 2) % 5]); B.cil(0.08, 0.1, 9.4, 0x7a5c3c, 0.6, 5, 0, 5); telaVela(B, 0.45, 1.6, -4.4, 8, VC[k % 5]); telaVela(B, 0.75, 1.6, 2.6, 6, claro(VC[k % 5], 0.1)); }); });
      anda(M => { casco(M, 7, 1.9, 1, 0xf4efe0); M.cil(0.08, 0.1, 9.4, 0x7a5c3c, 0.6, 5, 0, 5); telaVela(M, 0.45, 1.6, -4.4, 8, 0xe09030); telaVela(M, 0.75, 1.6, 2.6, 6, 0xf2b050); }, null, -170, 190, 3, 0, -84, 0.1);
      azul(-130, -60, -13, 0, 2, 3, 9); azul(40, 122, -14, 0, 2, 3, 9);
      [[-46, -21], [-34, -21], [-18, -21], [-2, -20], [12, -17], [37, -20], [37, -6]].forEach(([x, z]) => coqueiro(B, x, z, 1.05)); for (let x = -120; x < 130; x += 17) { B.cil(0.07, 0.1, 3.4, 0x23262b, x, 1.7, -31.6, 6); B.cx(0.4, 0.55, 0.4, 0xfff1cf, x, 3.6, -31.6); luzes.push(x, 3.7, -31.4); }
      const v = corMorro(0x4f8046, 0x6a9c5c, 9); [[-90, -235, 110, 22, 10], [80, -245, 120, 20, 9]].forEach(([x, z, a, d, h]) => morro(x, z, a, d, h, v));
    }
  };

  // Cuiabá: paredões avermelhados com cachoeira, campo alagado, palmeiras, tuiuiús e gado
  MAPAS.cuiaba = {
    ceu: 0xf0e2c4, forca: 0.35, tarde: 0xff8a4a, neblina: [150, 470],
    f() {
      const B = b.B; terreno('grama', 0xf6e8a8); ruaFundo(-66); faixa(18.9, 22.5, -112, -66, 0xc8814e, -0.03); avenida(-26.5, 6);
      calcadas((S, x, z, s, t, k) => t ? coqueiro(S, x, z, s) : arv(S, x, z, s, k % 2 ? 0x6f8a3c : 0xe8a8c8));
      // paredões em camadas, com mata em cima
      serra(-330, 345, -235, 90, 30, corMorro(0x9aa860, 0xc07a4e, 30, 0.6, 0xc4794c), { s: 2.4, f: 0.8 });
      const wx = -34; [[-150, -138, 40, 22, 34, 1], [-88, -142, 30, 18, 26, 4], [30, -146, 26, 16, 22, 2], [88, -138, 32, 18, 32, 5], [150, -134, 34, 20, 27, 3]].forEach(a => chapada(...a));
      // cachoeira caindo do paredão do meio
      const fr = chapada(wx, -136, 27, 16, 28, 0); B.cx(3.4, 27.6, 0.8, 0xf4fbff, wx, 13.6, fr + 0.35, 0.03); [-1.1, 0.9].forEach(d => B.cx(0.5, 27.6, 0.9, 0xcfe8f4, wx + d, 13.6, fr + 0.4, 0.03)); for (let k = 0; k < 11; k++) B.esf(sr(1, 2.2), 0xf2fafd, wx + sr(-3.6, 3.6), 0.6, fr + 1.6 + sr(-1, 1.4), 1.2, 0.7, 1, 0);
      lago(wx, -110, 14, 7.5, 0x9ad0d0, 0x4a9aa4); faixa(wx - 1.6, wx + 1.6, -103, -72, 0x74b4bc, -0.03);
      // campo alagado com vitórias-régias
      [[-34, -62, 26, 11], [48, -56, 20, 9], [-92, -56, 20, 9], [102, -64, 20, 10], [4, -48, 9, 5]].forEach(([x, z, a, c]) => { lago(x, z, a, c, 0x8cc4b8, 0x4f94a0, 0x8aa04c); for (let k = 0; k < qtd(9); k++) { const g = sr(0, 6.28), r = sr(0.35, 0.85), q = sr(0.6, 1.2); B.cil(q, q, 0.08, 0x5f9a48, x + Math.cos(g) * a * r, 0.04, z + Math.sin(g) * c * r, 10); if (k % 4 === 0) B.esf(0.25, 0xf4c8dc, x + Math.cos(g) * a * r, 0.25, z + Math.sin(g) * c * r, 1, 0.8, 1, 0); } });
      const ave = (x, z, s, r) => B.em(x, 0, z, r, () => { [-0.14, 0.14].forEach(a => B.cx(0.07 * s, 1.5 * s, 0.07 * s, 0x26282b, a * s, 0.75 * s, 0)); B.esf(0.55 * s, 0xffffff, 0, 1.8 * s, 0, 1.4, 0.8, 0.8); B.cil(0.11 * s, 0.17 * s, 0.8 * s, 0x1c1d20, 0.75 * s, 2.7 * s, 0, 6, 0, -0.2); B.cil(0.2 * s, 0.2 * s, 0.26 * s, 0xc4302b, 0.68 * s, 2.24 * s, 0, 6, 0, -0.2); B.esf(0.2 * s, 0x1c1d20, 0.85 * s, 3.15 * s, 0, 1, 1, 1, 0); B.peca(new THREE.ConeGeometry(0.1 * s, 0.9 * s, 4), 0x1c1d20, 1.35 * s, 3.05 * s, 0, 0, 0, -PI / 2 - 0.15); });
      [[-46, -56, 1.3, 0.4], [-26, -58, 1.2, 2.8], [-18, -66, 1.3, 0.2], [40, -52, 1.3, 3], [56, -54, 1.2, 0.3], [2, -46, 1.1, 0.5]].forEach(a => ave(...a));
      for (let k = 0; k < qtd(44); k++) { const x = sr(-134, 140), z = sr(-96, -36); if (Math.abs(x - 20.7) < 4 || Math.hypot((x + 34) / 27, (z + 62) / 12) < 1 || Math.hypot((x - 48) / 21, (z + 56) / 10) < 1) continue; k % 3 ? coqueiro(B, x, z, sr(1, 1.45)) : arv(B, x, z, sr(1, 1.5), um([0x6f8a3c, 0x7f9444, 0xe8a8c8, 0x5f7f38]), 0); }
      for (let k = 0; k < qtd(10); k++) { const x = sr(68, 92), z = sr(-48, -38); B.cx(1.8, 0.95, 0.75, 0xf4f0e6, x, 1.1, z); B.cx(0.5, 0.5, 0.45, 0xf4f0e6, x + 1.1, 1.4, z); B.esf(0.35, 0xf4f0e6, x + 0.5, 1.7, z, 1, 1, 1, 0); [-0.6, 0.6].forEach(a => B.cx(0.16, 0.7, 0.5, 0xe4e0d4, x + a, 0.35, z)); }
      for (let x = -130; x < 140; x += 3) if (Math.abs(x - 20.7) > 4) B.cx(0.16, 1.2, 0.16, 0x8a6444, x, 0.6, -33.4); [0.5, 0.95].forEach(y => [[-130, 17], [25, 140]].forEach(([a, c]) => B.cx(c - a, 0.09, 0.07, 0x9a7452, (a + c) / 2, y, -33.4)));
      lados([0xf0e4cc, 0xe8d4b4, 0xe4e6e2, 0xf4ead8, 0xdcc4a4], 12, 24); [[-46, -21], [-30, -21], [-12, -21], [4, -20], [38, -21]].forEach(([x, z], k) => k % 2 ? coqueiro(B, x, z, 1.1) : arv(B, x, z, 1.2, 0xe8a8c8)); postes(-22.6, 18);
    }
  };

  // ---------- ordem das cidades (a mesma de CIDADES, em js/dados.js) ----------
  const ORDEM = ['interior', 'curitiba', 'floripa', 'portoalegre', 'saopaulo', 'rio', 'bh', 'brasilia', 'salvador', 'recife', 'manaus', 'fortaleza', 'belem', 'goiania', 'saoluis', 'cuiaba'];
  // acabaram as cidades com nome: os mapas das filiais se repetem em rodízio (a sede não entra)
  // 2.6: também aceita o nome do mapa (os outros países, registrados com CENARIO.registrar)
  const mapaDe = f => typeof f === 'string' ? f : ORDEM[f < ORDEM.length ? Math.max(0, f | 0) : 1 + (f - 1) % (ORDEM.length - 1)];

  function apagar() {
    if (!G) return;
    cena.remove(G); G.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    limpar.forEach(o => o.dispose()); limpar = []; andam = []; luzes.length = 0; AG = ESP = LUZ = G = null;
  }
  // 2.6: os mapas dos outros países ficam em js/pais-XX.js. registrar('lisboa', T => ({ ceu, neblina, f() { ... } })),
  // onde T são as ferramentas de desenho daqui (T.b são os blocos do mapa que está sendo montado)
  const FERR = { get b() { return b; }, get G() { return G; }, guardar, POUCO, sorte, orla, guardaSois, terreno, faixa, ruaFundo, avenida, agua, espuma, arv, coqueiro, araucaria, mata, calcadas, corMorro, morro, serra, predio, telhado, casa, igreja, casco, veleiro, telaVela, guardaSol, poste, postes, anda, lados, fileira, lago, noAlto, luzes, claro, sr, um, qtd, VERDES };
  const registrar = (nome, f) => { MAPAS[nome] = f(FERR); };
  function trocar(f) {
    const nome = mapaDe(f);
    filial = f; if (G && cfg.nome === nome) return;
    apagar();
    const M = MAPAS[nome] || MAPAS.curitiba; sem = 1000 + nome.length * 77 + nome.charCodeAt(0);
    cfg = { nome, upd: M.upd, ceu: new THREE.Color(M.ceu || 0xcfe9f6), azul: lin(new THREE.Color(M.ceu || 0xcfe9f6).offsetHSL(0, 0.05, -0.1).getHex()), forca: M.forca || 0, tarde: M.tarde ? new THREE.Color(M.tarde) : null, brasa: M.tarde ? lin(M.tarde) : null };
    cena.fog.near = (M.neblina || [110, 380])[0]; cena.fog.far = (M.neblina || [110, 380])[1];
    G = new THREE.Group(); b = novosBlocos(); M.f();
    Object.keys(FAB).forEach(k => { const B = b['_' + k]; if (!B || B.vazio()) return; const m = FAB[k](), me = soFrente(B.malha(m, k === 'S', G)); me.receiveShadow = k === 'S' || k === 'A'; if (k === 'V') cfg.vidro = m; if (k === 'C') cfg.sobrado = m; if (k === 'Z') cfg.azulejo = m; });
    b = null;
    if (luzes.length) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(luzes, 3));
      LUZ = guardar(new THREE.PointsMaterial({ map: guardar(TXC.luz()), color: lin(0xffc870), size: 3.4, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      const p = new THREE.Points(g, LUZ); p.visible = false; LUZ.userData.p = p; G.add(p);
    }
    cena.add(G);
  }
  const LUZ_COR = lin(0xffcf7a);
  function upd(dt, n) {
    if (!G) return;
    tempo += dt;
    if (AG && !POUCO) { AG.t.offset.x = (tempo * 0.012) % 1; AG.t.offset.y = (tempo * 0.02) % 1; }
    if (ESP && !POUCO) ESP.l.forEach(e => { e.me.position.z = e.z + Math.sin(tempo * 0.7 + e.f) * e.a; });
    if (cfg.upd) cfg.upd(dt, n); // 2.8: movimento próprio de um mapa (a torre de Paris)
    andam.forEach(a => { const p = a.me.position; p.x += a.v * dt; if (a.volta) { if (p.x > a.x1) { p.x = a.x1; a.v = -a.v; } else if (p.x < a.x0) { p.x = a.x0; a.v = -a.v; } } else if (p.x > a.x1) p.x = a.x0; if (a.rampa) p.y = a.y + (p.x - a.x0) * a.rampa; else if (a.sobe) p.y = a.y + Math.sin(tempo * 1.3) * a.sobe; });
    const luz = Math.max(0, (n - 0.2) / 0.8);
    if (cfg.vidro) cfg.vidro.emissive.copy(LUZ_COR).multiplyScalar(0.8 * luz);
    if (cfg.sobrado) cfg.sobrado.emissive.copy(LUZ_COR).multiplyScalar(0.9 * luz);
    if (cfg.azulejo) cfg.azulejo.emissive.copy(LUZ_COR).multiplyScalar(0.9 * luz);
    if (LUZ) { LUZ.opacity = 0.9 * luz; LUZ.userData.p.visible = luz > 0.01; }
  }
  // o céu do dia ganha o tom da cidade; à noite, quase nada
  const tingir = (cor, n) => {
    if (cfg.forca) cor.lerp(cfg.ceu, cfg.forca * Math.pow(1 - n, 3));
    if (cfg.tarde) cor.lerp(cfg.tarde, 0.45 * Math.max(0, 1 - Math.abs(n - 0.32) / 0.28)); // nascer e pôr do sol mais fortes
    return cor;
  };

  // a cor do pano do céu: de dia, azul da cidade; no fim da tarde e à noite, igual à neblina
  const corCeu = (cor, n) => {
    tingir(cor, n); if (cfg.azul) cor.lerp(cfg.azul, 0.9 * Math.pow(1 - n, 3));
    if (cfg.brasa) cor.lerp(cfg.brasa, 0.8 * Math.max(0, 1 - Math.abs(n - 0.32) / 0.3));
    return cor;
  };

  return { registrar, trocar, upd, tingir, corCeu, mapaDe, get rua() { return cfg.rua; }, get filial() { return filial; }, get grupo() { return G; } };
})();
window.CENARIO = CENARIO;
