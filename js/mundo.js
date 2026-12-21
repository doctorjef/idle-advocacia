// Idle Advocacia 0.8 — o mundo em 3D: o prédio que sobe, visto em corte (como casa de bonecas),
// com a calçada, a avenida, a rua do lado e o fórum ao lado do térreo.
//
// Medidas (metros). O prédio vai de x 0 a 18 e de z 0 (fundo) a 7 (frente aberta, virada para a câmera).
// Cada andar tem 3,4 m (AND). O elevador de vidro fica do lado de fora, à esquerda (x −2,6 a 0).
//   Térreo: Expedição (x 0..4,5), Recepção (4,5..11, porta de vidro em x 9,6) e Juizado Cível (11..18).
//   Do 1º andar para cima: uma área do direito por andar. No topo, a cobertura dos Super Gerentes.
//   Calçada z 7,2..10,6 · avenida z 10,6..16,4 · rua lateral x 18,8..22,6 (faixa na calçada) · fórum x 23,5..33.
//
// Tudo é desenhado aqui mesmo, sem imagens de fora. Os móveis de cada andar viram uma peça só,
// pintada por vértice (o "Bloco"), para o celular aguentar.

const cena = new THREE.Scene();
const cv = document.getElementById('cv');
const render = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
render.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
render.shadowMap.enabled = true;
const CELULAR = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 700;
render.shadowMap.type = THREE.PCFSoftShadowMap;
render.outputEncoding = THREE.sRGBEncoding;
render.toneMapping = THREE.ACESFilmicToneMapping;
render.toneMappingExposure = 1.0;
const cam = new THREE.PerspectiveCamera(32, 1, 0.5, 600);
const lin = c => new THREE.Color(c).convertSRGBToLinear();
const AND = 3.4;                 // altura de cada andar
const yA = i => i * AND;         // a área i fica no andar i

// ---------- texturas feitas em código ----------
const rnd = (a, b) => a + Math.random() * (b - a);
const ANISO = Math.min(8, render.capabilities.getMaxAnisotropy());
function tela(w, h, f) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ANISO;
  return t;
}
const tom = (hex, d) => { const c = new THREE.Color(hex); c.offsetHSL(0, 0, d); return '#' + c.getHexString(); };
const ruido = (g, w, h, n, cores, a = 0.08) => { for (let k = 0; k < n; k++) { g.fillStyle = cores[k % cores.length]; g.globalAlpha = a; g.fillRect(Math.random() * w, Math.random() * h, rnd(1, 3), rnd(1, 3)); } g.globalAlpha = 1; };
const TX = {
  // tábuas de madeira com veios
  madeira: base => tela(256, 256, (g, w, h) => {
    const fil = 8, ph = h / fil;
    for (let r = 0; r < fil; r++) {
      let x = -rnd(0, 120);
      while (x < w) {
        const len = rnd(110, 200);
        g.fillStyle = tom(base, rnd(-0.045, 0.035)); g.fillRect(x, r * ph, len, ph);
        g.strokeStyle = 'rgba(60,35,15,.10)'; g.lineWidth = 1;
        for (let k = 0; k < 4; k++) { const y = r * ph + rnd(3, ph - 3); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + len * .3, y + rnd(-2, 2), x + len * .7, y + rnd(-2, 2), x + len, y + rnd(-1.5, 1.5)); g.stroke(); }
        g.fillStyle = 'rgba(40,22,10,.28)'; g.fillRect(x, r * ph, 1, ph);
        x += len;
      }
      g.fillStyle = 'rgba(40,22,10,.28)'; g.fillRect(0, r * ph, w, 1);
    }
  }),
  ladrilho: (base, rej = 'rgba(0,0,0,.10)', n = 4) => tela(256, 256, (g, w, h) => {
    const s = w / n;
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { g.fillStyle = tom(base, rnd(-0.02, 0.02)); g.fillRect(a * s, b * s, s, s); }
    ruido(g, w, h, 900, ['#000', '#fff'], 0.04);
    g.fillStyle = rej; for (let a = 0; a <= n; a++) { g.fillRect(a * s - 1, 0, 2, h); g.fillRect(0, a * s - 1, w, 2); }
  }),
  marmore: () => tela(256, 256, (g, w, h) => {
    g.fillStyle = '#e8e4dc'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 12; k++) { g.strokeStyle = `rgba(120,112,104,${rnd(0.06, 0.16)})`; g.lineWidth = rnd(0.5, 1.6); g.beginPath(); g.moveTo(rnd(0, w), 0); g.bezierCurveTo(rnd(0, w), rnd(0, h), rnd(0, w), rnd(0, h), rnd(0, w), h); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(0, 0, w, 1.5); g.fillRect(0, 0, 1.5, h);
  }),
  carpete: (hex, borda) => tela(128, 128, (g, w, h) => {
    g.fillStyle = hex; g.fillRect(0, 0, w, h);
    ruido(g, w, h, 1500, ['#000', '#fff'], 0.06);
    g.strokeStyle = borda; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10);
  }),
  grama: () => tela(256, 256, (g, w, h) => {
    g.fillStyle = '#7fae5e'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 2600; k++) { g.fillStyle = ['#74a556', '#8ab969', '#6a9a4c', '#93be72'][k % 4]; g.fillRect(Math.random() * w, Math.random() * h, 2, rnd(2, 5)); }
  }),
  asfalto: () => tela(256, 256, (g, w, h) => { g.fillStyle = '#4a4e55'; g.fillRect(0, 0, w, h); ruido(g, w, h, 4000, ['#000', '#fff', '#6a6f76'], 0.1); }),
  calcada: () => tela(256, 128, (g, w, h) => {
    const bw = 64, bh = 32;
    for (let r = 0; r < h / bh; r++) for (let c = -1; c < w / bw + 1; c++) { const x = c * bw + (r % 2) * bw / 2; g.fillStyle = tom('#d4d0c8', rnd(-0.025, 0.025)); g.fillRect(x, r * bh, bw, bh); }
    ruido(g, w, h, 900, ['#000', '#fff'], 0.05);
    g.fillStyle = 'rgba(0,0,0,.12)';
    for (let r = 0; r <= h / bh; r++) { g.fillRect(0, r * bh - 1, w, 2); for (let c = -1; c < w / bw + 1; c++) g.fillRect(c * bw + (r % 2) * bw / 2 - 1, r * bh, 2, bh); }
  }),
  concreto: () => tela(128, 128, (g, w, h) => { g.fillStyle = '#b4b7ba'; g.fillRect(0, 0, w, h); ruido(g, w, h, 1600, ['#000', '#fff'], 0.07); }),
  // vista da janela: céu, prédios ao longe e um reflexo
  janela: () => {
    const t = tela(128, 128, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7fb6da'); gr.addColorStop(0.7, '#c3dfee'); gr.addColorStop(1, '#e3eef3'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(120,135,150,.55)'; [[0, 70, 26], [24, 84, 18], [44, 60, 22], [70, 92, 30], [98, 74, 30]].forEach(([x, y, bw]) => g.fillRect(x, y, bw, h - y));
      g.fillStyle = 'rgba(255,255,255,.30)'; g.beginPath(); g.moveTo(20, h); g.lineTo(62, 0); g.lineTo(80, 0); g.lineTo(38, h); g.fill();
    });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
  },
  // prédios da cidade ao fundo: janelas em grade (a cor vem de cada prédio)
  predios: () => tela(128, 128, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { g.fillStyle = Math.random() < 0.5 ? '#5d6f82' : '#4e5f72'; g.fillRect(a * 32 + 6, b * 32 + 7, 20, 18); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(a * 32 + 6, b * 32 + 7, 20, 4); }
  }),
  predLuz: () => tela(128, 128, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (Math.random() < 0.55) { g.fillStyle = Math.random() < 0.7 ? '#ffd38a' : '#cfe3ff'; g.fillRect(a * 32 + 6, b * 32 + 7, 20, 18); }
  }),
  ceu: () => {
    const t = tela(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9cc6e6'); gr.addColorStop(0.62, '#e2eff7'); gr.addColorStop(1, '#ffffff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
  }
};
function matTex(t, rx, ry, cor = 0xffffff) {
  const k = t.clone(); k.needsUpdate = true; k.repeat.set(rx, ry);
  return new THREE.MeshLambertMaterial({ map: k, color: lin(cor) });
}
// peças pintadas por vértice (uma cor por pedaço): móveis, paredes, árvores, carros
const MAT_V = new THREE.MeshLambertMaterial({ vertexColors: true });
const MT = {
  vidro: new THREE.MeshLambertMaterial({ color: lin(0xcfe8f2), transparent: true, opacity: 0.2, depthWrite: false }),
  janela: new THREE.MeshBasicMaterial({ map: TX.janela() }),
  // janelas que acendem à noite (fórum)
  janelaLuz: new THREE.MeshLambertMaterial({ color: lin(0x41586c), emissive: 0x000000 }),
  luz: new THREE.MeshBasicMaterial({ color: lin(0xfff1c4) }),
  predios: (() => { const m = new THREE.MeshLambertMaterial({ map: TX.predios(), vertexColors: true, emissiveMap: TX.predLuz(), emissive: 0x000000 }); return m; })()
};

// ---------- reflexo dos pisos ----------
const ENV = (() => {
  const lado = (cima, baixo, janelas) => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, cima); gr.addColorStop(1, baixo); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); if (janelas) { g.fillStyle = '#fff6e0'; g.fillRect(6, 10, 18, 26); g.fillRect(38, 10, 18, 26); g.fillStyle = '#3a3630'; g.fillRect(14, 10, 2, 26); g.fillRect(46, 10, 2, 26); } return c; };
  const t = new THREE.CubeTexture([lado('#3a3630', '#141210', 1), lado('#3a3630', '#141210', 1), lado('#8a8680', '#5a5650'), lado('#0a0908', '#000000'), lado('#3a3630', '#141210', 1), lado('#3a3630', '#141210', 1)]);
  t.encoding = THREE.sRGBEncoding; t.needsUpdate = true; return t;
})();
const BRILHOS = []; // pisos com reflexo (o efeito diminui à noite)
function matBrilho(t, rx, ry, refl = 0.15, cor = 0xffffff) {
  const k = t.clone(); k.needsUpdate = true; k.repeat.set(rx, ry);
  const m = new THREE.MeshPhongMaterial({ map: k, color: lin(cor), envMap: ENV, combine: THREE.AddOperation, reflectivity: refl, shininess: 50, specular: lin(0x222222) });
  m.userData.refl = refl; BRILHOS.push(m); return m;
}

// ---------- céu, névoa de distância e luz ----------
cena.fog = new THREE.Fog(lin(0xdcebf3), 110, 380);
cena.add(new THREE.HemisphereLight(0xe8f2fb, 0x8a7a64, 0.7));
const sol = new THREE.DirectionalLight(0xfff0d6, 1.05);
sol.castShadow = true;
sol.shadow.mapSize.set(CELULAR ? 1024 : 2048, CELULAR ? 1024 : 2048);
sol.shadow.radius = 3;
Object.assign(sol.shadow.camera, { left: -26, right: 26, top: 22, bottom: -22, near: 5, far: 160 });
sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.025;
cena.add(sol, sol.target);
// o sol acompanha a câmera (a sombra fica nítida onde o jogador olha)
const SOL_DIR = new THREE.Vector3(-26, 46, 40);
function solSegue(x, y, raio) {
  const tx = Math.round(x / 2) * 2, ty = Math.max(0, Math.round(y / 2) * 2);
  sol.target.position.set(tx, ty, 3);
  sol.position.set(tx + SOL_DIR.x, ty + SOL_DIR.y, 3 + SOL_DIR.z);
  const r = Math.max(16, Math.min(44, raio));
  const c = sol.shadow.camera;
  if (Math.abs(c.right - r) > 1) { c.left = -r; c.right = r; c.top = r * 0.85; c.bottom = -r * 0.85; c.updateProjectionMatrix(); }
}
// céu ao fundo (um painel grande com degradê; a cor muda com a hora do dia)
const CEU = new THREE.Mesh(new THREE.PlaneGeometry(1400, 520), new THREE.MeshBasicMaterial({ map: TX.ceu(), fog: false, depthWrite: false }));
CEU.position.set(10, 150, -320); CEU.renderOrder = -1; cena.add(CEU);
cena.background = new THREE.Color(0xdcebf3);

// ---------- o Bloco: junta muitas peças pintadas por vértice numa só (1 desenho) ----------
function Bloco() {
  const pos = [], nor = [], cor = [], uv = [], pilha = [new THREE.Matrix4()];
  const M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), c = new THREE.Color(), P = new THREE.Vector3(), Sx = new THREE.Vector3(1, 1, 1), N3 = new THREE.Matrix3(), v = new THREE.Vector3();
  const add = (g, hex, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, uvs) => {
    g = g.index ? g.toNonIndexed() : g;
    M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), Sx.set(sx, sy, sz)).premultiply(pilha[pilha.length - 1]);
    N3.getNormalMatrix(M);
    c.set(hex).convertSRGBToLinear();
    const a = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
    for (let k = 0; k < a.count; k++) {
      v.fromBufferAttribute(a, k).applyMatrix4(M); pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(n, k).applyMatrix3(N3).normalize(); nor.push(v.x, v.y, v.z);
      cor.push(c.r, c.g, c.b);
      uv.push(u ? u.getX(k) * (uvs ? uvs[0] : 1) : 0, u ? u.getY(k) * (uvs ? uvs[1] : 1) : 0);
    }
    g.dispose();
  };
  return {
    cx(w, h, d, hex, x, y, z, rx, ry, rz, uvs) { add(new THREE.BoxGeometry(w, h, d), hex, x, y, z, rx, ry, rz, 1, 1, 1, uvs); },
    cil(rt, rb, h, hex, x, y, z, lados = 12, rx = 0, rz = 0) { add(new THREE.CylinderGeometry(rt, rb, h, lados), hex, x, y, z, rx, 0, rz); },
    esf(r, hex, x, y, z, sx = 1, sy = 1, sz = 1, det = 1) { add(new THREE.IcosahedronGeometry(r, det), hex, x, y, z, 0, 0, 0, sx, sy, sz); },
    cone(r, h, hex, x, y, z, lados = 8) { add(new THREE.ConeGeometry(r, h, lados), hex, x, y, z); },
    // tudo o que for desenhado dentro de f fica deslocado e girado (em volta do eixo vertical)
    em(x, y, z, ry, f) { const m = new THREE.Matrix4().compose(P.set(x, y, z), Q.setFromEuler(E.set(0, ry, 0)), Sx.set(1, 1, 1)); pilha.push(pilha[pilha.length - 1].clone().multiply(m)); f(); pilha.pop(); },
    vazio: () => pos.length === 0,
    geo() {
      const bg = new THREE.BufferGeometry();
      bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      bg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      bg.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
      bg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      bg.computeBoundingSphere(); return bg;
    },
    malha(m = MAT_V, sombra = true, pai = cena) { const me = new THREE.Mesh(this.geo(), m); me.castShadow = sombra; me.receiveShadow = true; pai.add(me); return me; }
  };
}

// ---------- peças básicas soltas (as que mudam: pilhas de papel, placas) ----------
const ALVOS = []; // o que pode ser tocado na tela
function caixa(w, h, d, cor, x, y, z, o = {}) {
  const m = new THREE.Mesh(geo('b' + w + '_' + h + '_' + d, () => new THREE.BoxGeometry(w, h, d)), o.mat || mat(cor));
  m.position.set(x, y, z); m.castShadow = o.sombra !== false; m.receiveShadow = true;
  (o.pai || cena).add(m); return m;
}
function textura(txt, w, h, fundo, cor, fonte) {
  return tela(w, h, (g) => {
    g.fillStyle = fundo; g.fillRect(0, 0, w, h);
    g.fillStyle = cor; g.font = fonte; g.textAlign = 'center'; g.textBaseline = 'middle';
    let t = txt; const max = w * 0.92; while (g.measureText(t).width > max && g.font) { const px = parseInt(g.font.match(/(\d+)px/)[1], 10) - 4; if (px < 10) break; g.font = fonte.replace(/\d+px/, px + 'px'); fonte = g.font; }
    g.fillText(t, w / 2, h / 2 + 2);
  });
}
function placa(txt, w, h, x, y, z, fundo, cor, rotY = 0, pai = cena) {
  const t = textura(txt, 1024, Math.round(1024 * h / w), fundo, cor, `700 ${Math.round(1024 * h / w * 0.5)}px Rubik, sans-serif`);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
  m.position.set(x, y, z); m.rotation.y = rotY; pai.add(m);
  return m;
}
// caixa invisível que recebe o toque (cobre a sala inteira)
function alvo(x0, x1, y0, y1, z0, z1, sel) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), new THREE.MeshBasicMaterial());
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.visible = false; m.userData.sel = sel;
  cena.add(m); ALVOS.push(m); return m;
}

// ---------- móveis (desenhados dentro de um Bloco) ----------
const MADEIRA = 0x8a5f3e, MADEIRA_C = 0xb08560, MADEIRA_E = 0x5a3d28, METAL = 0x5d6670, PRETO = 0x24272c, BRANCO = 0xf2f0ea;
const CORES_LIVROS = [0x6a1c30, 0x2c4a6e, 0xb08a3a, 0x30363f, 0x7a5236, 0x2f6a5e, 0xc8c0ae, 0x8a2a40, 0x1f3550, 0x4a5a3a];
function planta(B, x, y, z, s = 1, tipo = 0) {
  B.cil(0.2 * s, 0.15 * s, 0.4 * s, 0xd8d2c6, x, y + 0.2 * s, z, 12);
  B.cil(0.18 * s, 0.18 * s, 0.03 * s, 0x4a3324, x, y + 0.39 * s, z, 12);
  if (tipo === 1) { // folhagem alta (palmeira de vaso)
    for (let k = 0; k < 7; k++) { const a = k * 0.9; B.cx(0.05 * s, 0.9 * s, 0.2 * s, k % 2 ? 0x3f7a42 : 0x4d8a4c, x + Math.cos(a) * 0.08, y + 0.85 * s, z + Math.sin(a) * 0.08, Math.sin(a) * 0.45, a, Math.cos(a) * 0.4); }
    return;
  }
  B.esf(0.32 * s, 0x4a8247, x, y + 0.72 * s, z, 1, 0.9, 1);
  B.esf(0.22 * s, 0x5a944f, x + 0.12 * s, y + 0.92 * s, z + 0.05, 1, 0.9, 1);
  B.esf(0.2 * s, 0x3f7840, x - 0.13 * s, y + 0.88 * s, z - 0.07, 1, 0.9, 1);
}
function estante(B, x, y, z, w, ry = 0, h = 2.1) {
  B.em(x, y, z, ry, () => {
    // estante aberta: fundo, laterais e prateleiras (os livros ficam à mostra)
    B.cx(w, h, 0.03, 0x3a2716, 0, h / 2, -0.165);
    B.cx(0.04, h, 0.36, MADEIRA_E, -w / 2 + 0.02, h / 2, 0); B.cx(0.04, h, 0.36, MADEIRA_E, w / 2 - 0.02, h / 2, 0);
    B.cx(w, 0.08, 0.36, MADEIRA_E, 0, 0.04, 0);
    const nP = Math.round((h - 0.2) / 0.4);
    for (let p = 0; p < nP; p++) {
      const yp = 0.1 + p * 0.4; B.cx(w - 0.06, 0.03, 0.34, MADEIRA, 0, yp, 0.01);
      let xx = -w / 2 + 0.08; let q = (x * 7 + p * 13) | 0;
      while (xx < w / 2 - 0.12) {
        const bw = 0.05 + ((q * 37) % 5) * 0.012, bh = 0.24 + ((q * 53) % 4) * 0.025; q++;
        if ((q % 9) === 0) { xx += 0.12; continue; }
        B.cx(bw, bh, 0.24, CORES_LIVROS[q % CORES_LIVROS.length], xx + bw / 2, yp + 0.015 + bh / 2, 0.04);
        xx += bw + 0.008;
      }
    }
    B.cx(w + 0.04, 0.04, 0.4, MADEIRA, 0, h, 0);
  });
}
// mesa de trabalho com notebook, papéis, caneca e luminária (o advogado senta atrás, olhando para a frente)
function mesaTrabalho(B, k = 0) {
  B.cx(1.4, 0.05, 0.72, MADEIRA, 0, 0.75, 0);
  B.cx(0.04, 0.72, 0.66, MADEIRA_E, -0.66, 0.36, 0); B.cx(0.04, 0.72, 0.66, MADEIRA_E, 0.66, 0.36, 0);
  B.cx(1.28, 0.42, 0.02, MADEIRA_E, 0, 0.5, 0.3);                   // painel da frente
  B.cx(0.4, 0.56, 0.6, MADEIRA_C, 0.42, 0.44, -0.02);               // gaveteiro
  for (let j = 0; j < 3; j++) B.cx(0.14, 0.015, 0.01, METAL, 0.42, 0.62 - j * 0.17, 0.285);
  // notebook aberto (a tela fica para o advogado)
  B.cx(0.36, 0.015, 0.25, 0x8d939b, -0.05, 0.785, -0.06);
  B.cx(0.36, 0.24, 0.012, 0x8d939b, -0.05, 0.9, 0.07, -0.25);
  B.cx(0.33, 0.21, 0.004, 0x2a5a8a, -0.05, 0.9, 0.062, -0.25);
  // papéis, caneta e caneca
  B.cx(0.22, 0.012, 0.3, BRANCO, 0.38, 0.783, -0.05, 0, 0.12); B.cx(0.22, 0.012, 0.3, 0xf3ecd2, 0.4, 0.795, -0.06, 0, -0.05);
  B.cx(0.13, 0.008, 0.012, 0x1f3550, 0.3, 0.805, 0.08, 0, 0.6);
  B.cil(0.04, 0.035, 0.1, [0x6a1c30, BRANCO, 0x2c4a6e, 0xb08a3a][k % 4], -0.5, 0.83, 0.1, 10);
  // luminária de mesa
  B.cil(0.07, 0.08, 0.02, PRETO, -0.55, 0.785, -0.22, 10); B.cx(0.02, 0.3, 0.02, PRETO, -0.55, 0.93, -0.22); B.cil(0.05, 0.1, 0.1, 0xc9a15a, -0.55, 1.1, -0.2, 10);
}
// cadeira de escritório comum (gira, encosto de tela)
function cadeiraTrab(B, x, y, z, ry = 0, cor = 0x30353c) {
  B.em(x, y, z, ry, () => {
    B.cx(0.48, 0.07, 0.46, cor, 0, 0.47, 0); B.cx(0.46, 0.52, 0.05, cor, 0, 0.8, -0.24, -0.08);
    B.cx(0.05, 0.36, 0.05, METAL, 0, 0.27, 0);
    for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5; B.cx(0.28, 0.03, 0.04, PRETO, Math.cos(a) * 0.14, 0.06, Math.sin(a) * 0.14, 0, -a); }
    B.cx(0.04, 0.04, 0.3, PRETO, -0.25, 0.64, 0); B.cx(0.04, 0.04, 0.3, PRETO, 0.25, 0.64, 0);
  });
}
// cadeira do coordenador: poltrona de couro de encosto alto, na cor da área
function cadeiraCoord(B, cor, estilo = 0) {
  const esc = new THREE.Color(cor).offsetHSL(0, 0, -0.06).getHex(), clr = new THREE.Color(cor).offsetHSL(0, 0, 0.06).getHex();
  B.cx(0.62, 0.14, 0.58, cor, 0, 0.5, 0);
  B.cx(0.58, 0.05, 0.5, clr, 0, 0.6, 0.02);
  const alto = estilo % 2 ? 1.05 : 0.9;
  B.cx(0.62, alto, 0.12, cor, 0, 0.55 + alto / 2, -0.28, -0.1);
  for (let k = 0; k < 3; k++) B.cx(0.5, 0.02, 0.02, esc, 0, 0.7 + k * alto * 0.28, -0.215, -0.1); // costuras do capitonê
  B.cx(0.1, 0.24, 0.5, esc, -0.33, 0.68, 0.0); B.cx(0.1, 0.24, 0.5, esc, 0.33, 0.68, 0.0);
  B.cx(0.06, 0.3, 0.06, 0xc9a15a, 0, 0.28, 0);
  for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5; B.cx(0.34, 0.035, 0.05, 0xb08a3a, Math.cos(a) * 0.17, 0.07, Math.sin(a) * 0.17, 0, -a); }
  // mesinha lateral com abajur
  B.cil(0.24, 0.24, 0.03, MADEIRA_E, 0.65, 0.58, 0.1, 16); B.cil(0.03, 0.03, 0.56, MADEIRA_E, 0.65, 0.29, 0.1, 8); B.cil(0.16, 0.18, 0.02, MADEIRA_E, 0.65, 0.01, 0.1, 12);
  B.cil(0.03, 0.05, 0.2, 0xd8d2c6, 0.65, 0.7, 0.1, 10); B.cil(0.08, 0.13, 0.16, 0xf2e6c8, 0.65, 0.88, 0.1, 12);
}
function sofa(B, x, y, z, cor, ry = 0, w = 1.9) {
  B.em(x, y, z, ry, () => {
    const clr = new THREE.Color(cor).offsetHSL(0, 0, 0.05).getHex();
    B.cx(w, 0.3, 0.82, cor, 0, 0.25, 0);
    B.cx(w / 2 - 0.06, 0.12, 0.62, clr, -w / 4, 0.46, 0.06); B.cx(w / 2 - 0.06, 0.12, 0.62, clr, w / 4, 0.46, 0.06);
    B.cx(w, 0.5, 0.2, cor, 0, 0.62, -0.31);
    B.cx(0.18, 0.4, 0.82, cor, -w / 2 + 0.09, 0.48, 0); B.cx(0.18, 0.4, 0.82, cor, w / 2 - 0.09, 0.48, 0);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => B.cx(0.05, 0.1, 0.05, PRETO, a * (w / 2 - 0.1), 0.05, b * 0.33));
  });
}
function quadroParede(B, x, y, z, w = 0.9, h = 0.65, cor = 0x2c4a6e) {
  B.cx(w, h, 0.03, 0x3a2716, x, y, z); B.cx(w - 0.1, h - 0.1, 0.01, 0xf0ebe0, x, y, z + 0.017);
  B.cx(w - 0.26, h - 0.26, 0.01, cor, x, y, z + 0.024);
}
function bebedouro(B, x, y, z) { B.cx(0.34, 1.0, 0.34, 0xe6e8ea, x, y + 0.5, z); B.cil(0.14, 0.14, 0.4, 0x9cc8e0, x, y + 1.2, z, 12); B.cx(0.08, 0.04, 0.06, 0x2a6a9a, x, y + 0.82, z + 0.17); }

// ---------- chão da cidade ----------
function chao(w, d, x, z, m, y = -0.05) {
  const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), m);
  p.position.set(x, y, z); p.receiveShadow = true; cena.add(p); return p;
}
chao(600, 600, 10, -60, matTex(TX.grama(), 150, 150), -0.14);
const TX_CALC = TX.calcada();
chao(200, 3.4, 10, 8.9, matTex(TX_CALC, 100, 1.7), -0.03);           // calçada da frente
chao(200, 5.8, 10, 13.5, matTex(TX.asfalto(), 50, 1.45), -0.06);       // avenida
chao(200, 2.6, 10, 17.7, matTex(TX_CALC, 100, 1.3), -0.03);           // calçada do outro lado
chao(3.8, 140, 20.7, -62.8, matTex(TX.asfalto(), 1, 35), -0.06);      // rua do lado (vai para o fundo)
chao(22, 9, 8, 2.7, matTex(TX.concreto(), 7, 3), -0.09);               // base do prédio
chao(12, 9, 28.4, 2.8, matTex(TX.concreto(), 4, 3), -0.09);            // base do fórum
{
  const B = Bloco();
  // meio-fio, faixas da avenida e faixa de pedestres na rua do lado
  B.cx(200, 0.16, 0.18, 0xbab4a8, 10, 0.02, 10.6); B.cx(200, 0.16, 0.18, 0xbab4a8, 10, 0.02, 16.4);
  for (let x = -90; x < 110; x += 4) if (x < 17 || x > 24) B.cx(2, 0.02, 0.14, 0xf0f0f0, x, 0.0, 13.5);
  for (let k = 0; k < 5; k++) B.cx(3.6, 0.02, 0.42, 0xf4f4f4, 20.7, 0.0, 7.7 + k * 0.66);
  B.cx(0.18, 0.16, 140, 0xbab4a8, 18.8, 0.02, -62.8); B.cx(0.18, 0.16, 140, 0xbab4a8, 22.6, 0.02, -62.8);
  for (let z = -120; z < 4; z += 4) B.cx(0.14, 0.02, 2, 0xf0f0f0, 20.7, 0.0, z);
  B.malha(MAT_V, false);
}

// ---------- o prédio ----------
// cada andar: laje, parede do fundo com janelas, paredes dos lados, pilares e friso da frente
const COR_PAREDE = 0xebe6dc, COR_FACHADA = 0xd9d3c7, COR_FRISO = 0x6a1c30;
const ANDARES = [];  // grupos de cada andar construído
let FACHADA_NOBRE = false;
function janelaFundo(B, BJ, x, y, w = 1.6, h = 1.6) {
  B.cx(w + 0.12, h + 0.12, 0.06, 0x30353c, x, y, 0.08);           // moldura
  BJ.cx(w, h, 0.02, 0, x, y, 0.12);                                // vidro com a vista
  B.cx(0.04, h, 0.03, 0x30353c, x, y, 0.13);                       // divisória
  B.cx(w + 0.2, 0.05, 0.16, 0xd8d2c6, x, y - h / 2 - 0.06, 0.14);  // peitoril
}
// estrutura comum de um andar (sem os móveis)
function estrutura(f, corParede) {
  const g = new THREE.Group(); g.position.y = yA(f); cena.add(g);
  const B = Bloco(), BJ = Bloco(), BV = Bloco();
  // laje (o teto do andar de baixo) e friso da frente
  B.cx(18.4, 0.24, 7.4, COR_FACHADA, 9, -0.12, 3.5);
  B.cx(18.5, 0.3, 0.1, FACHADA_NOBRE ? 0x3a3f46 : COR_FACHADA, 9, -0.1, 7.22);
  if (f > 0) B.cx(18.5, 0.05, 0.12, FACHADA_NOBRE ? 0xc9a15a : COR_FRISO, 9, 0.03, 7.24);
  // parede do fundo, com rodapé
  B.cx(18.2, AND, 0.16, corParede, 9, AND / 2, -0.08);
  B.cx(18, 0.1, 0.03, MADEIRA_E, 9, 0.05, 0.02);
  // paredes dos lados (a da esquerda tem a porta do elevador)
  B.cx(0.16, AND, 4.9, COR_FACHADA, -0.08, AND / 2, 2.45); B.cx(0.16, AND, 0.4, COR_FACHADA, -0.08, AND / 2, 6.8); B.cx(0.16, AND - 2.25, 1.7, COR_FACHADA, -0.08, 2.25 + (AND - 2.25) / 2, 5.75);
  B.cx(0.2, 2.25, 0.08, 0x8d939b, 0.02, 1.125, 4.9); B.cx(0.2, 2.25, 0.08, 0x8d939b, 0.02, 1.125, 6.6); B.cx(0.2, 0.08, 1.78, 0x8d939b, 0.02, 2.25, 5.75);
  B.cx(0.16, AND, 7.2, COR_FACHADA, 18.08, AND / 2, 3.5);
  B.cx(0.04, 0.1, 6.9, MADEIRA_E, 0.02, 0.05, 2.4); B.cx(0.04, 0.1, 7, MADEIRA_E, 17.98, 0.05, 3.5);
  // pilares da frente
  [0, 18].forEach(x => B.cx(0.34, AND, 0.34, FACHADA_NOBRE ? 0x3a3f46 : COR_FACHADA, x, AND / 2, 7.05));
  // luminárias de teto (placas de LED)
  [4.5, 9, 13.5].forEach(x => B.cx(1.2, 0.03, 0.6, 0xfafaf4, x, AND - 0.26, 3.0));
  B.cx(18, 0.02, 7, 0xf6f4ee, 9, AND - 0.25, 3.5); // forro
  // janelas do fundo, com a cidade lá fora
  [2.8, 6.4, 11.6, 15.2].forEach(x => janelaFundo(B, BJ, x, 1.85));
  return { g, B, BJ, BV };
}
function fecharEstrutura(e) {
  const est = e.B.malha(MAT_V, false, e.g); est.receiveShadow = true;
  if (!e.BJ.vazio()) e.BJ.malha(MT.janela, false, e.g);
  if (!e.BV.vazio()) { const v = e.BV.malha(MT.vidro, false, e.g); v.renderOrder = 2; }
}
// piso de cada andar (com reflexo); é também o que brilha quando a parte é escolhida
function piso(g, w, x, m) { const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, 7), m); p.position.set(x, 0.02, 3.5); p.receiveShadow = true; g.add(p); return p; }

// ---------- térreo: Expedição, Recepção e a sala do Juizado ----------
const T = estrutura(0, 0xece7dd);
const pisoExp = piso(T.g, 4.5, 2.25, matBrilho(TX.ladrilho('#c9ced4'), 2.2, 3.5, 0.22));
const pisoRec = piso(T.g, 6.5, 7.75, matBrilho(TX.marmore(), 2.2, 2.4, 0.4));
const pisoJuiz = piso(T.g, 7, 14.5, matBrilho(TX.madeira('#' + new THREE.Color(SETORES[0].piso).getHexString()), 2.4, 2.4, 0.14));
{
  const B = T.B, BV = T.BV;
  // fachada de vidro do térreo (com a porta em x 9,6) e marquise
  [[0.17, 8.75], [10.45, 17.83]].forEach(([a, b]) => {
    BV.cx(b - a, 2.7, 0.04, 0xffffff, (a + b) / 2, 1.42, 7.12);
    for (let x = a + 1.4; x < b - 0.3; x += 1.75) B.cx(0.06, 2.7, 0.08, 0x30353c, x, 1.42, 7.12);
    B.cx(b - a, 0.08, 0.1, 0x30353c, (a + b) / 2, 0.04, 7.12); B.cx(b - a, 0.08, 0.1, 0x30353c, (a + b) / 2, 2.8, 7.12);
  });
  B.cx(18.5, 0.5, 0.1, COR_FACHADA, 9, 3.1, 7.16);
  B.cx(3.2, 0.12, 1.6, 0x30353c, 9.6, 2.95, 7.9);  // marquise da entrada
  B.cx(1.7, 0.02, 1.1, 0x4a3324, 9.6, 0.01, 7.75); // tapete da porta
  // divisórias de vidro entre as partes (o corredor da frente fica livre)
  [4.5, 11].forEach(x => {
    BV.cx(0.04, 2.5, 4.9, 0xffffff, x, 1.35, 2.45);
    B.cx(0.08, 0.1, 4.9, 0x30353c, x, 0.05, 2.45); B.cx(0.08, 0.08, 4.9, 0x30353c, x, 2.62, 2.45); B.cx(0.08, 2.6, 0.08, 0x30353c, x, 1.3, 4.9);
  });
  // ----- Expedição -----
  estante(B, 1.3, 0, 0.32, 2.2, 0, 2.0);
  B.cx(1.2, 1.9, 0.5, 0x8d939b, 3.4, 0.95, 0.35);                             // arquivo de aço
  for (let k = 0; k < 4; k++) B.cx(1.0, 0.02, 0.02, 0x5d6670, 3.4, 0.3 + k * 0.45, 0.61);
  B.cx(1.6, 0.05, 0.8, MADEIRA_C, 2.3, 0.8, 2.6);                             // mesa da Expedição
  [[-0.74, -0.35], [0.74, -0.35], [-0.74, 0.35], [0.74, 0.35]].forEach(([a, b]) => B.cx(0.05, 0.78, 0.05, METAL, 2.3 + a, 0.39, 2.6 + b));
  B.cx(0.55, 0.42, 0.45, 0xe6e8ea, 0.6, 0.95, 2.0); B.cx(0.62, 0.74, 0.52, 0xd4d7da, 0.6, 0.37, 2.0); B.cx(0.38, 0.02, 0.28, BRANCO, 0.6, 1.17, 2.0); // impressora
  for (let k = 0; k < 3; k++) B.cx(0.42, 0.32, 0.36, [0xc8a676, 0xb8955f, 0xd6b888][k], 1.1 + k * 0.08, 0.16 + k * 0.32, 0.95, 0, k * 0.15); // caixas
  // ----- Recepção -----
  B.cx(4.4, 1.0, 0.04, 0x3a2716, 8.5, 1.95, 0.04);                            // painel de madeira atrás do balcão
  planta(B, 10.55, 0, 0.55, 1.1, 1);
  // cofre
  B.cx(0.85, 1.05, 0.7, 0x4a5058, 5.15, 0.53, 0.55); B.cx(0.7, 0.88, 0.03, 0x5d646d, 5.15, 0.55, 0.91);
  B.cil(0.12, 0.12, 0.05, 0xc9a15a, 5.15, 0.6, 0.93, 16, Math.PI / 2); B.cx(0.04, 0.2, 0.05, 0xc9a15a, 5.45, 0.55, 0.94);
  // ----- Juizado -----
  estante(B, 14.5, 0, 0.3, 2.6, 0, 2.1);
  planta(B, 11.6, 0, 0.6, 1, 0); planta(B, 17.5, 0, 0.6, 1.05, 1);
  quadroParede(B, 12.6, 1.9, 0.06, 0.8, 0.6, 0x2c4a6e); quadroParede(B, 16.6, 1.9, 0.06, 0.8, 0.6, 0x7a5236);
  B.cx(0.8, 0.05, 0.5, MADEIRA_E, 11.75, 0.8, 4.9); B.cx(0.05, 0.78, 0.45, MADEIRA_E, 11.4, 0.39, 4.9); B.cx(0.05, 0.78, 0.45, MADEIRA_E, 12.1, 0.39, 4.9); // mesinha de apoio
  B.cx(0.4, 0.04, 0.3, 0x30353c, 11.75, 0.84, 4.9);
  fecharEstrutura(T);
}
const COFRE = { x: 5.15, y: 1.15, z: 0.6 };
pisoExp.userData.sel = { k: 'prot' }; pisoRec.userData.sel = { k: 'recep' }; pisoJuiz.userData.sel = { k: 'set', i: 0 };
alvo(0.1, 4.5, 0, 3.2, 0, 7, { k: 'prot' });
alvo(4.5, 11, 0, 3.2, 0, 7, { k: 'recep' });
alvo(11, 17.9, 0, 3.2, 0, 7, { k: 'set', i: 0 });
// placa com o nome do escritório (em cima da porta e atrás do balcão): muda quando o jogador escolhe o nome
let PLACAS_NOME = [];
function placaNome(nome) {
  PLACAS_NOME.forEach(p => { p.parent.remove(p); p.material.map.dispose(); p.material.dispose(); p.geometry.dispose(); });
  PLACAS_NOME = [
    placa(nome.toUpperCase(), 7.4, 0.42, 9.6, 3.1, 7.23, FACHADA_NOBRE ? '#2a2e34' : '#6a1c30', '#f3e2b0'),
    placa(nome, 3.4, 0.46, 8.5, 1.95, 0.07, '#3a2716', '#e8cf8a')
  ];
}

// ---------- pessoas fixas da recepção são criadas no jogo; aqui, as peças que aparecem com o tempo ----------
// mesas: cada advogado novo ganha uma mesa nova (com montagem animada)
const MESAS_T = [[12.9, 1.85], [16.1, 1.85], [12.9, 4.0], [16.1, 4.0]];      // térreo (Juizado)
const MESAS_A = [[4.6, 2.6], [7.8, 2.6], [11.0, 2.6], [14.2, 2.6]];          // andares de cima
const mesaXZ = (i, k) => (i ? MESAS_A : MESAS_T)[k];
const assento = (i, k) => { const [x, z] = mesaXZ(i, k); return { x, z: z - 0.66, y: yA(i) }; };
// onde o advogado deixa a petição pronta (e o estagiário busca)
const deposito = i => i ? { x: 1.75, z: 5.0, y: yA(i) } : { x: 12.35, z: 4.9, y: 0 };
const corredor = i => i ? 5.75 : 6.15;
const COORD_POS = i => i ? { x: 16.9, z: 4.5, r: -Math.PI / 2 } : { x: 17.35, z: 5.6, r: -Math.PI / 2 };
const GEO_MESA = [], GEO_CADC = {};
function geoMesa(k) {
  if (GEO_MESA[k]) return GEO_MESA[k];
  const B = Bloco(); mesaTrabalho(B, k); cadeiraTrab(B, 0, 0, -0.66, 0); return (GEO_MESA[k] = B.geo());
}
function geoCadeiraCoord(i) {
  if (GEO_CADC[i]) return GEO_CADC[i];
  const B = Bloco(); cadeiraCoord(B, SETORES[i].cad, i); return (GEO_CADC[i] = B.geo());
}
function novaMesa(i, k) {
  const [x, z] = mesaXZ(i, k);
  const m = new THREE.Mesh(geoMesa(k), MAT_V); m.position.set(x, yA(i), z); m.castShadow = true; m.receiveShadow = true; cena.add(m);
  return m;
}
function cadeiraDoCoord(i) {
  const p = COORD_POS(i), m = new THREE.Mesh(geoCadeiraCoord(i), MAT_V);
  m.position.set(p.x, yA(i), p.z); m.rotation.y = p.r; m.castShadow = true; m.receiveShadow = true; cena.add(m); return m;
}

// ---------- andares das áreas do direito (1º andar para cima) ----------
const SALAS = []; // por área: { g, piso, pilha, mesas: [], cadeira }
for (let i = 0; i < 8; i++) SALAS.push({ g: null, piso: i === 0 ? pisoJuiz : null, pilha: null, mesas: [], cadeira: null, alvo: null });
function montarAndar(i) {
  const s = SALAS[i]; if (i === 0 || s.g) return;
  const d = SETORES[i];
  const e = estrutura(i, d.parede); s.g = e.g;
  const B = Bloco(), BV = e.BV, tap = new THREE.Color(d.tapete);
  s.piso = piso(e.g, 18, 9, matBrilho(TX.madeira('#' + new THREE.Color(d.piso).getHexString()), 6, 2.4, 0.14));
  s.piso.userData.sel = { k: 'set', i };
  const tapete = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.02, 2.9), matTex(TX.carpete('#' + tap.getHexString(), '#' + tap.clone().offsetHSL(0, 0, -0.07).getHexString()), 3, 1));
  tapete.position.set(9.4, 0.05, 2.35); tapete.receiveShadow = true; e.g.add(tapete);
  // mesa de apoio ao lado do elevador
  B.cx(0.9, 0.05, 0.5, MADEIRA_E, 1.75, 0.8, 4.3); B.cx(0.05, 0.78, 0.45, MADEIRA_E, 1.35, 0.39, 4.3); B.cx(0.05, 0.78, 0.45, MADEIRA_E, 2.15, 0.39, 4.3);
  B.cx(0.4, 0.04, 0.3, 0x30353c, 1.55, 0.84, 4.3);
  // estantes, plantas, quadros e um canto de espera (muda um pouco de andar para andar)
  estante(e.B, 9.0, 0, 0.3, 2.0, 0, 2.2); estante(e.B, 13.4, 0, 0.3, 1.2, 0, 2.2);
  planta(B, 0.6, 0, 0.6, 1.1, 1); planta(B, 17.4, 0, 0.6, 1.05, i % 2);
  quadroParede(B, 4.6, 2.25, 0.06, 1.0, 0.7, d.tapete);
  if (i % 2) { sofa(B, 16.6, 0, 1.6, d.cad, -Math.PI / 2, 1.6); bebedouro(B, 0.55, 0, 3.0); }
  else { B.cx(1.0, 0.04, 1.0, MADEIRA, 16.4, 0.72, 1.5); B.cil(0.06, 0.08, 0.7, PRETO, 16.4, 0.36, 1.5, 8); [[15.7, 1.5], [17.1, 1.5]].forEach(([x, z]) => cadeiraTrab(B, x, 0, z, x < 16.4 ? -Math.PI / 2 : Math.PI / 2, d.cad)); bebedouro(B, 0.55, 0, 3.0); }
  // divisória de vidro do corredor (só um friso baixo para não esconder ninguém)
  BV.cx(15, 0.9, 0.03, 0xffffff, 10.2, 0.5, 5.15); e.B.cx(15, 0.05, 0.06, 0x30353c, 10.2, 0.96, 5.15);
  fecharEstrutura(e);
  const mv = B.malha(MAT_V, true, e.g);
  s.alvo = alvo(0.1, 17.9, yA(i), yA(i) + 3.2, 0, 7, { k: 'set', i });
}
function pilhaSala(i) {
  const s = SALAS[i]; if (s.pilha) return s.pilha;
  const d = deposito(i), x = i ? 1.95 : 11.75, z = i ? 4.3 : 4.75;
  s.pilha = caixa(0.36, 0.1, 0.27, 0xfbfaf4, x, d.y + 0.88, z); s.pilha.visible = false; return s.pilha;
}
const PILHA_EXP = caixa(0.6, 0.1, 0.4, 0xfbfaf4, 2.3, 0.87, 2.6); PILHA_EXP.visible = false;

// ---------- telhado, elevador e obra do próximo andar ----------
const TELHADO = new THREE.Group(); cena.add(TELHADO);
{
  const B = Bloco();
  B.cx(18.6, 0.3, 7.6, 0xc8c2b6, 9, 0.15, 3.5);
  B.cx(18.6, 0.7, 0.15, COR_FACHADA, 9, 0.6, 7.25); B.cx(18.6, 0.7, 0.15, COR_FACHADA, 9, 0.6, -0.25);
  B.cx(0.15, 0.7, 7.6, COR_FACHADA, -0.25, 0.6, 3.5); B.cx(0.15, 0.7, 7.6, COR_FACHADA, 18.25, 0.6, 3.5);
  B.cx(2.4, 1.4, 1.8, 0x9aa0a8, 15.6, 1.0, 1.4); B.cx(2.6, 0.1, 2.0, 0x7a8088, 15.6, 1.75, 1.4); // casa de máquinas
  B.cil(0.7, 0.7, 1.4, 0xb8bcc2, 3.2, 1.0, 1.4, 16);                                              // caixa d'água
  B.cx(2.0, 0.1, 1.2, 0x2a3a5a, 7.5, 0.45, 2.2, -0.35); B.cx(2.0, 0.1, 1.2, 0x2a3a5a, 10, 0.45, 2.2, -0.35); // placas solares
  B.malha(MAT_V, true, TELHADO);
}
// poço do elevador (vidro), do térreo até o telhado
const ELEV = new THREE.Group(); cena.add(ELEV);
{
  const B = Bloco(), BV = Bloco();
  [[-2.6, 4.6], [0, 4.6], [-2.6, 7.0], [0, 7.0]].forEach(([x, z]) => B.cx(0.12, 1, 0.12, 0x30353c, x, 0.5, z));
  BV.cx(2.6, 1, 0.03, 0xffffff, -1.3, 0.5, 7.0); BV.cx(0.03, 1, 2.4, 0xffffff, -2.6, 0.5, 5.8); BV.cx(2.6, 1, 0.03, 0xffffff, -1.3, 0.5, 4.6);
  B.malha(MAT_V, false, ELEV); const v = BV.malha(MT.vidro, false, ELEV); v.renderOrder = 2;
}
const ELEV_TOPO = new THREE.Group(); cena.add(ELEV_TOPO);
{ const B = Bloco(); B.cx(2.9, 0.4, 2.7, 0x30353c, -1.3, 0.2, 5.8); B.malha(MAT_V, true, ELEV_TOPO); }
// cabine que leva os estagiários (uma por estagiário)
const GEO_CABINE = (() => { const B = Bloco(); B.cx(1.5, 0.08, 1.6, 0x8d939b, 0, -0.04, 0); B.cx(1.5, 0.06, 1.6, 0x5d6670, 0, 2.35, 0); [[-0.72, -0.76], [0.72, -0.76], [-0.72, 0.76], [0.72, 0.76]].forEach(([a, b]) => B.cx(0.05, 2.4, 0.05, 0xc9a15a, a, 1.18, b)); B.cx(1.4, 0.04, 0.04, 0xc9a15a, 0, 1.0, -0.76); return B.geo(); })();
function cabine() { const m = new THREE.Mesh(GEO_CABINE, MAT_V); m.visible = false; cena.add(m); return m; }

// obra: andaime, estrutura que cresce, guindaste no telhado e tapumes
const OBRA = { g: null, est: null, braco: null, i: -1 };
function obraAndar(i, f) {
  if (OBRA.g && OBRA.i !== i) tirarObra();
  if (!OBRA.g) {
    const g = OBRA.g = new THREE.Group(); g.position.y = yA(i); cena.add(g); OBRA.i = i;
    const B = Bloco();
    B.cx(18.4, 0.24, 7.4, 0xb4b7ba, 9, -0.12, 3.5);
    // andaime na frente
    for (let x = 0; x <= 18; x += 3) { B.cx(0.07, AND, 0.07, 0x8d939b, x, AND / 2, 7.6); B.cx(0.07, AND, 0.07, 0x8d939b, x, AND / 2, 8.4); }
    [1.1, 2.3].forEach(y => { B.cx(18.2, 0.05, 0.9, 0xb07a45, 9, y, 8.0); B.cx(18.2, 0.04, 0.04, 0xe0a030, 9, y + 0.5, 8.42); });
    // material
    for (let k = 0; k < 4; k++) B.cx(0.5, 0.18, 0.34, 0xd8cfb8, 3 + k * 0.1, 0.09 + k * 0.18, 5, 0, k * 0.2);
    B.cx(2.4, 0.1, 0.4, 0xc49058, 6, 0.05, 5.6); B.cx(2.4, 0.1, 0.4, 0xc49058, 6.1, 0.15, 5.5, 0, 0.1);
    B.cx(1.2, 0.6, 1.0, 0xe25d2a, 13, 0.3, 5.2);
    B.malha(MAT_V, true, g);
    // pilares e vigas (crescem conforme a obra anda)
    const BE = Bloco();
    [0.2, 6, 12, 17.8].forEach(x => [0.2, 6.8].forEach(z => BE.cx(0.3, AND, 0.3, 0x9aa0a8, x, AND / 2, z)));
    BE.cx(18, 0.3, 0.3, 0x9aa0a8, 9, AND - 0.15, 0.2); BE.cx(18, 0.3, 0.3, 0x9aa0a8, 9, AND - 0.15, 6.8);
    BE.cx(17.6, AND * 0.9, 0.05, 0xd4c9a8, 9, AND * 0.45, 0.05);
    OBRA.est = BE.malha(MAT_V, true, g);
    // guindaste em cima do telhado
    const G = Bloco();
    for (let y = 0; y < 13; y += 1) { G.cx(0.08, 1, 0.08, 0xe0b020, -0.4, y + 0.5, -0.4); G.cx(0.08, 1, 0.08, 0xe0b020, 0.4, y + 0.5, -0.4); G.cx(0.08, 1, 0.08, 0xe0b020, -0.4, y + 0.5, 0.4); G.cx(0.08, 1, 0.08, 0xe0b020, 0.4, y + 0.5, 0.4); G.cx(0.9, 0.06, 0.06, 0xe0b020, 0, y, 0.4, 0, 0, 0.8); }
    G.cx(1.0, 0.6, 1.0, 0xd0a018, 0, 13.3, 0);
    const torre = G.malha(MAT_V, true, g); torre.position.set(16.2, AND + 0.4, -1.6);
    const A = Bloco();
    A.cx(16, 0.5, 0.5, 0xe0b020, -5, 0, 0); A.cx(3.5, 0.5, 0.5, 0xe0b020, 4.5, 0, 0); A.cx(1.4, 1.2, 1.2, 0x8d939b, 5.6, -0.6, 0); A.cx(1.6, 1.1, 1.1, 0x30353c, 0.9, 0.5, 0);
    A.cx(0.03, 5, 0.03, 0x222222, -9, -2.5, 0); A.cx(0.9, 0.5, 0.6, 0xb07a45, -9, -5.1, 0);
    OBRA.braco = A.malha(MAT_V, true, g); OBRA.braco.position.set(16.2, AND + 14.1, -1.6);
    OBRA.alvo = alvo(0.1, 17.9, yA(i), yA(i) + AND, 0, 8.6, { k: 'abrir' });
  }
  OBRA.est.scale.y = Math.max(0.05, f);
}
function tirarObra() { if (OBRA.g) { cena.remove(OBRA.g); OBRA.g = null; } if (OBRA.alvo) { cena.remove(OBRA.alvo); ALVOS.splice(ALVOS.indexOf(OBRA.alvo), 1); OBRA.alvo = null; } OBRA.i = -1; }

// ---------- cobertura dos Super Gerentes (aparece com o primeiro contratado) ----------
const COBERTURA = new THREE.Group(); COBERTURA.visible = false; cena.add(COBERTURA);
{
  const B = Bloco(), BV = Bloco(), BJ = Bloco();
  B.cx(18.4, 0.24, 7.4, 0x3a3f46, 9, -0.12, 3.5);
  const pisoC = new THREE.Mesh(new THREE.BoxGeometry(18, 0.04, 7), matBrilho(TX.marmore(), 4, 2, 0.45, 0x5a5048)); pisoC.position.set(9, 0.02, 3.5); pisoC.receiveShadow = true; COBERTURA.add(pisoC);
  B.cx(18.2, AND, 0.16, 0x2a2e34, 9, AND / 2, -0.08);
  [3.4, 9, 14.6].forEach(x => { B.cx(4.0, 2.3, 0.06, 0xc9a15a, x, 1.75, 0.06); BJ.cx(3.8, 2.1, 0.02, 0, x, 1.75, 0.1); });
  B.cx(0.16, AND, 7.2, 0x2a2e34, -0.08, AND / 2, 3.5); B.cx(0.16, AND, 7.2, 0x2a2e34, 18.08, AND / 2, 3.5);
  [0, 18].forEach(x => B.cx(0.34, AND, 0.34, 0x2a2e34, x, AND / 2, 7.05));
  B.cx(18.6, 0.4, 7.6, 0x2a2e34, 9, AND + 0.05, 3.5); B.cx(18.7, 0.08, 0.12, 0xc9a15a, 9, AND - 0.1, 7.3);
  // bar, sofás de couro e mesa de reunião
  B.cx(3.2, 1.05, 0.6, 0x1c1f24, 3.2, 0.53, 1.0); B.cx(3.4, 0.05, 0.8, 0xc9a15a, 3.2, 1.08, 1.0);
  for (let k = 0; k < 6; k++) B.cil(0.04, 0.05, 0.28, [0x7a2a1a, 0x2a5a2a, 0xc9a15a][k % 3], 2.0 + k * 0.45, 1.24, 0.85, 8);
  sofa(B, 7.6, 0, 4.6, 0x3a2216, Math.PI, 2.4); sofa(B, 10.6, 0, 3.0, 0x3a2216, -Math.PI / 2, 2.0);
  B.cx(1.4, 0.05, 0.8, MADEIRA_E, 7.6, 0.42, 3.3); B.cx(1.2, 0.38, 0.6, 0x2a1a10, 7.6, 0.2, 3.3);
  B.cx(3.6, 0.06, 1.3, MADEIRA_E, 14.4, 0.76, 2.4); B.cx(0.1, 0.74, 0.1, 0xc9a15a, 13, 0.37, 2.4); B.cx(0.1, 0.74, 0.1, 0xc9a15a, 15.8, 0.37, 2.4);
  planta(B, 17.4, 0, 0.6, 1.2, 1); planta(B, 0.6, 0, 6.2, 1.1, 0);
  BV.cx(17.6, 1.0, 0.04, 0xffffff, 9, 0.55, 7.2);
  B.malha(MAT_V, true, COBERTURA); const v = BV.malha(MT.vidro, false, COBERTURA); v.renderOrder = 2; BJ.malha(MT.janela, false, COBERTURA);
}
const ALVO_COB = alvo(0.1, 17.9, 0, AND, 0, 7, { k: 'stars' }); ALVO_COB.userData.cob = true;

// ---------- o prédio cresce: coloca telhado, elevador e cobertura na altura certa ----------
let TOPO = 1;
function ajustarPredio(andares, obra, cob) {
  // andares = quantos andares prontos (térreo conta); obra = tem um andar em obra em cima
  const base = andares + (obra ? 1 : 0);
  COBERTURA.visible = !!cob; COBERTURA.position.y = yA(base);
  ALVO_COB.position.y = yA(base) + AND / 2;
  const topo = base + (cob ? 1 : 0);
  TELHADO.position.y = yA(topo); TOPO = topo;
  ELEV.scale.y = yA(andares) + 0.01; ELEV_TOPO.position.y = yA(andares);
}

// ---------- a cidade em volta ----------
function arvore(B, x, z, s = 1, tipo = 0) {
  B.cil(0.13 * s, 0.2 * s, 1.8 * s, 0x6a4a30, x, 0.9 * s, z, 8);
  if (tipo === 1) { [[1.2, 1.6, 1.9], [0.95, 1.4, 2.8], [0.65, 1.2, 3.6]].forEach(([r, h, y]) => B.cone(r * s, h * s, 0x3e7a48, x, y * s, z, 9)); return; }
  const cor = [0x5a8f4a, 0x66994f, 0x537f42][Math.floor(Math.abs(x * 7 + z * 3)) % 3];
  B.esf(1.1 * s, cor, x, 2.5 * s, z, 1, 0.9, 1); B.esf(0.8 * s, new THREE.Color(cor).offsetHSL(0, 0, 0.04).getHex(), x + 0.6 * s, 2.9 * s, z + 0.2 * s); B.esf(0.75 * s, new THREE.Color(cor).offsetHSL(0, 0, -0.04).getHex(), x - 0.55 * s, 2.7 * s, z - 0.3 * s);
}
const POSTES = [-12, -3, 23.6, 35, 48];
{
  const B = Bloco();
  // postes da calçada
  POSTES.forEach(x => { B.cil(0.06, 0.09, 4.4, 0x3a3f47, x, 2.2, 10.3, 8); B.cx(0.9, 0.06, 0.1, 0x3a3f47, x, 4.35, 10.0); B.cx(0.4, 0.12, 0.3, 0xeeeeee, x, 4.28, 9.6); });
  // árvores e canteiros (longe da frente do prédio, para não tapar)
  [[-8, 10.0, 0], [-18, 10.0, 1], [38, 10.0, 0], [44, 10.0, 1], [52, 10.0, 0], [-30, 18, 0], [-12, 19, 1], [42, 19.2, 1], [56, 18.8, 0], [-14, -4, 1], [-20, 2, 0], [40, -2, 0], [46, 3, 1]].forEach(([x, z, t], k) => arvore(B, x, z, 0.9 + (k % 3) * 0.12, t));
  for (let x = -40; x < 70; x += 2.2) if (x < -4.5 || x > 34) B.cx(1.6, 0.5, 0.6, 0x4f7f3f, x, 0.25, 7.45);
  // bancos e lixeiras na calçada
  [[-6, 9.9], [40, 9.9]].forEach(([x, z]) => { B.cx(1.7, 0.06, 0.45, MADEIRA, x, 0.45, z); B.cx(1.7, 0.4, 0.06, MADEIRA, x, 0.7, z + 0.2); B.cx(0.07, 0.45, 0.45, PRETO, x - 0.75, 0.22, z); B.cx(0.07, 0.45, 0.45, PRETO, x + 0.75, 0.22, z); });
  B.malha(MAT_V, true);
}
// prédios da cidade ao fundo (uma peça só, com janelas que acendem à noite)
{
  const B = Bloco();
  const cores = [0xb8b2a8, 0xa8adb4, 0xc2bcaf, 0x98a0aa, 0xb2a490, 0x8a929c, 0xc6c0b6, 0x7f8a96];
  let q = 3;
  const ar = new THREE.Color(0xc4d4e0);
  const pr = (x, z, w, d, h) => { h = Math.round(h * 0.72); const c = new THREE.Color(cores[q++ % cores.length]).lerp(ar, Math.min(0.55, -z / 220)).getHex(); B.cx(w, h, d, c, x, h / 2, z, 0, 0, 0, [w / 4, h / 3.4]); B.cx(w + 0.4, 0.5, d + 0.4, 0x8a8f96, x, h + 0.25, z, 0, 0, 0, [0, 0]); };
  [[-40, -48, 14, 12, 34], [-16, -58, 16, 12, 48], [6, -70, 14, 12, 30], [30, -52, 12, 12, 40], [52, -62, 14, 12, 56], [-62, -66, 14, 12, 60], [22, -96, 16, 14, 76], [76, -54, 14, 12, 32],
   [-84, -46, 14, 12, 26], [0, -120, 18, 14, 88], [-34, -104, 16, 14, 66], [48, -112, 18, 14, 84], [96, -86, 16, 14, 46], [-96, -96, 14, 14, 44], [-52, -14, 10, 10, 14], [64, -18, 10, 10, 16], [-30, -26, 10, 10, 18], [46, -28, 10, 10, 12]]
    .forEach(([x, z, w, d, h]) => pr(x, z, w, d, h));
  B.malha(MT.predios, false);
}

// ---------- fórum (ao lado do térreo, do outro lado da rua) ----------
const FORUM_G = new THREE.Group(); cena.add(FORUM_G);
{
  const B = Bloco(), PEDRA = 0xece6d8, PEDRA2 = 0xe0d9c8;
  B.cx(11.6, 0.45, 10.4, PEDRA2, 28.3, 0.22, 0.8);
  for (let k = 0; k < 3; k++) B.cx(7.4 - k * 0.6, 0.16, 0.5, PEDRA, 28.3, 0.08 + k * 0.16, 6.95 - k * 0.42);
  B.cx(10.6, 5.2, 6.8, PEDRA, 28.3, 2.95, -1.2);                              // corpo do prédio
  B.cx(11, 0.3, 7.2, PEDRA2, 28.3, 5.65, -1.2);
  for (let k = 0; k < 6; k++) { const x = 23.8 + k * 1.8; B.cil(0.26, 0.29, 4.2, 0xfbf8f2, x, 2.55, 4.9, 16); B.cx(0.64, 0.16, 0.64, PEDRA2, x, 0.53, 4.9); B.cx(0.64, 0.16, 0.64, PEDRA2, x, 4.7, 4.9); }
  B.cx(11.2, 0.6, 3.5, PEDRA2, 28.3, 5.1, 3.7);                               // entablamento e teto do pórtico
  B.cx(2.0, 2.9, 0.1, 0x5a3a22, 28.3, 1.9, 2.26);                            // porta
  B.cx(0.06, 2.9, 0.12, 0xc9a15a, 28.3, 1.9, 2.3);
  B.malha(MAT_V, true, FORUM_G);
  // frontão (triângulo) e telhado
  const sh = new THREE.Shape(); sh.moveTo(-5.8, 0); sh.lineTo(5.8, 0); sh.lineTo(0, 1.6); sh.closePath();
  const fr = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 9, bevelEnabled: false }), mat(0xe9e3d6));
  fr.position.set(28.3, 5.4, -4.6); fr.castShadow = true; fr.receiveShadow = true; FORUM_G.add(fr);
  // janelas altas (acendem à noite)
  const BJ = Bloco();
  [24.6, 26.2, 30.4, 32.0].forEach(x => BJ.cx(1.0, 2.4, 0.05, 0, x, 2.6, 2.24));
  BJ.malha(MT.janelaLuz, false, FORUM_G);
}
placa('FÓRUM DA COMARCA', 8.4, 0.46, 28.3, 5.1, 5.47, '#e0d9c8', '#3a2d1a');
{
  const m = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), new THREE.MeshBasicMaterial({ color: lin(0x6a1c30) }));
  m.position.set(28.3, 6.05, 4.42); cena.add(m);
  const n = new THREE.Mesh(new THREE.CircleGeometry(0.28, 24), new THREE.MeshBasicMaterial({ color: lin(0xc9a15a) }));
  n.position.set(28.3, 6.05, 4.43); cena.add(n);
}
alvo(22.8, 33.8, 0, 7, -4.6, 7.4, { k: 'forum' });
// mastro com a bandeira
{ const B = Bloco(); B.cil(0.05, 0.05, 7, 0xcfcfcf, 34.4, 3.5, 6.6, 8); B.cx(1.3, 0.85, 0.02, 0x1f8a3a, 35.1, 6.4, 6.6); B.cx(0.55, 0.55, 0.03, 0xf2c230, 35.1, 6.4, 6.6, 0, 0, Math.PI / 4); B.malha(MAT_V, true); }

// ---------- destaque da parte escolhida (o chão brilha um pouco) ----------
let DESTAQUE = null;
function destacar(sel) {
  [...SALAS.map(s => s.piso), pisoExp, pisoRec].forEach(p => p && p.material.emissive && p.material.emissive.setHex(0));
  let p = null;
  if (sel && sel.k === 'set') p = SALAS[sel.i] && SALAS[sel.i].piso;
  else if (sel && sel.k === 'prot') p = pisoExp;
  else if (sel && sel.k === 'recep') p = pisoRec;
  if (p && p.material.emissive) p.material.emissive.setHex(0x3a2a08);
  DESTAQUE = p;
}

// ---------- névoa sobre o que ainda não é seu (a Expedição, antes do nível 20 da recepção) ----------
function nevoa(x0, y0, z0, w, d, h = 2.6) {
  const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color: lin(0xf0f2f4), transparent: true, opacity: 0.9, depthWrite: false });
  cena.add(g);
  const base = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, h, d - 0.1), m);
  base.position.set(x0 + w / 2, y0 + h / 2, z0 + d / 2); g.add(base);
  const puffs = [], n = Math.max(4, Math.round(w * d / 6));
  for (let k = 0; k < n; k++) {
    const p = new THREE.Mesh(geo('np', () => new THREE.IcosahedronGeometry(1, 2)), m);
    p.scale.setScalar(0.8 + Math.random() * 0.5);
    p.position.set(x0 + 0.8 + Math.random() * (w - 1.6), y0 + h - 0.2 + Math.random() * 0.4, z0 + 0.8 + Math.random() * (d - 1.6));
    p.userData.y0 = p.position.y; p.userData.f = Math.random() * 6;
    g.add(p); puffs.push(p);
  }
  return { g, m, puffs };
}

// ---------- itens da recepção que aparecem com o tempo (feitos no jogo, com as peças daqui) ----------
function grupoPecas(f) { const g = new THREE.Group(); cena.add(g); const B = Bloco(); f(B, g); if (!B.vazio()) B.malha(MAT_V, true, g); return g; }
