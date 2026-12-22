// Idle Advocacia — efeitos visuais: dia e noite, luzes acesas à noite, faróis,
// moedinhas voando até o cofre, confete na sala nova, brilho ao melhorar e poeira da obra.
// Tudo feito em código, sem imagens de fora.
const FX = (() => {
  // ---------- texturas ----------
  const mini = (f, n = 128) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); return new THREE.CanvasTexture(c); };
  const TX_LUZ = mini((g, n) => { const r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, n, n); });
  const TX_ESTRELA = mini((g, n) => {
    const c = n / 2, r = g.createRadialGradient(c, c, 0, c, c, c * 0.5); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, n, n);
    g.fillStyle = '#fff'; g.beginPath();
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rr = k % 2 ? c * 0.16 : c * 0.95; g.lineTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr); }
    g.closePath(); g.fill();
  });
  const TX_FUMACA = mini((g, n) => { const r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(0.6, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, n, n); }, 64);
  const aditivo = (cor, map = TX_LUZ) => new THREE.MeshBasicMaterial({ map, color: lin(cor), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const halo = cor => new THREE.SpriteMaterial({ map: TX_LUZ, color: lin(cor), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });

  // ---------- luzes da noite (só aparecem quando escurece) ----------
  const NOITE = new THREE.Group(); cena.add(NOITE);
  const M_RUA = aditivo(0xffc56a), M_SALA = aditivo(0xffd89a), M_FORUM = aditivo(0xffe2a8), H_POSTE = halo(0xffd07a), H_FORUM = halo(0xffe6b0);
  const G_POCA = new THREE.PlaneGeometry(1, 1); G_POCA.rotateX(-Math.PI / 2);
  function poca(x, z, r, m, y = 0.04, rx = 1) { const p = new THREE.Mesh(G_POCA, m); p.position.set(x, y, z); p.scale.set(2 * r * rx, 1, 2 * r); p.renderOrder = 2; NOITE.add(p); return p; }
  function brilhoAlto(x, y, z, s, m) { const sp = new THREE.Sprite(m); sp.position.set(x, y, z); sp.scale.set(s, s, 1); NOITE.add(sp); return sp; }
  // postes da calçada
  POSTES.forEach(x => { brilhoAlto(x, 4.2, 9.6, 1.8, H_POSTE); poca(x, 9.4, 3.2, M_RUA, 0.06); });
  // luz de cada andar (só nos andares prontos): o chão fica clarinho
  const POCA_AND = [];
  function luzAndar(f) { while (POCA_AND.length <= f) { const i = POCA_AND.length; POCA_AND.push([poca(9, 3.2, 3.2, M_SALA, yA(i) + 0.06, 2.6), poca(9, 6.4, 1.2, M_SALA, yA(i) + 0.06, 6.4)]); } }
  // fórum iluminado
  poca(28.3, 6.2, 3.8, M_FORUM, 0.5, 1.6);
  [24.6, 26.2, 30.4, 32.0].forEach(x => brilhoAlto(x, 3.6, 2.6, 1.4, H_FORUM));
  brilhoAlto(28.3, 6.05, 4.7, 2.0, H_FORUM);
  // abajures das mesas: um brilho por mesa, num bloco só (1 desenho para todos)
  const G_ABAJ = new THREE.BufferGeometry(); G_ABAJ.setAttribute('position', new THREE.Float32BufferAttribute([0, -99, 0], 3));
  const M_ABAJ = new THREE.PointsMaterial({ map: TX_LUZ, color: lin(0xffc45a), size: 1.3, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const P_ABAJ = new THREE.Points(G_ABAJ, M_ABAJ); P_ABAJ.frustumCulled = false; NOITE.add(P_ABAJ);
  function abajures(lista) { const a = []; lista.forEach(([x, y, z]) => a.push(x, y, z)); if (!a.length) a.push(0, -99, 0); G_ABAJ.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); }
  // arandelas da entrada
  [8.5, 10.7].forEach(x => brilhoAlto(x, 2.5, 7.35, 1.1, H_POSTE));
  // faróis dos carros
  const H_FAROL = halo(0xfff2cc), M_FAROL = aditivo(0xfff0c0);
  function farol(g) {
    [0.5, -0.5].forEach(z => { const s = new THREE.Sprite(H_FAROL); s.position.set(1.9, 0.72, z); s.scale.set(0.9, 0.9, 1); g.add(s); });
    const p = new THREE.Mesh(G_POCA, M_FAROL); p.position.set(4.4, 0.08, 0); p.scale.set(4.6, 1, 2.2); p.renderOrder = 2; g.add(p);
  }

  // ---------- dia e noite ----------
  // um dia inteiro do jogo dura 10 minutos: manhã, tarde, pôr do sol, noite e amanhecer
  const DIA_SEG = 600;
  let hora = 0.12;
  const C = (h, ceu, chao, hemi, sol, solI, fundo, n) => ({ t: h, ceu: new THREE.Color(ceu), chao: new THREE.Color(chao), hemi, sol: new THREE.Color(sol), solI, fundo: new THREE.Color(fundo), n });
  const DIA = C(0, 0xe4f2ff, 0x8a7458, 0.62, 0xffeccc, 1.15, 0xcfe9f6, 0);
  const NOT = C(0, 0x6a80c4, 0x1e2036, 0.29, 0x9fb4ff, 0.26, 0x141d3a, 1);
  const K = [
    { ...C(0, 0xffcfb0, 0x6a5a50, 0.45, 0xffa86b, 0.16, 0xf3c3a0, 0.55) },
    { ...DIA, t: 0.07 }, { ...DIA, t: 0.56 },
    { ...C(0.64, 0xffc6a0, 0x7a5a48, 0.52, 0xff9a5a, 0.8, 0xf2b38c, 0.3) },
    { ...C(0.685, 0xa49ac8, 0x4a4058, 0.42, 0xff8a6a, 0.1, 0x8579a8, 0.8) },
    { ...NOT, t: 0.73 }, { ...NOT, t: 0.94 },
    { ...C(1, 0xffcfb0, 0x6a5a50, 0.45, 0xffa86b, 0.16, 0xf3c3a0, 0.55) }
  ];
  const ceuLuz = cena.children.find(o => o.isHemisphereLight);
  cena.background = new THREE.Color();
  const tmp = new THREE.Color(), FUNDO = new THREE.Color(), BRANCO_C = new THREE.Color(0xffffff);
  const mistura = (a, b, f, k) => tmp.copy(a[k]).lerp(b[k], f);
  const JANELA_DIA = new THREE.Color(0xffffff), JANELA_NOITE = new THREE.Color(0x34467a), VIDRO_LUZ = lin(0xffcf7a);
  let nAtual = -1;
  function ceu(dt) {
    hora = (hora + dt / DIA_SEG) % 1;
    let j = 0; while (j < K.length - 2 && hora > K[j + 1].t) j++;
    const a = K[j], b = K[j + 1], f = (hora - a.t) / (b.t - a.t || 1);
    const s = f * f * (3 - 2 * f); // passagem suave
    if (ceuLuz) { ceuLuz.color.copy(mistura(a, b, s, 'ceu')); ceuLuz.groundColor.copy(mistura(a, b, s, 'chao')); ceuLuz.intensity = a.hemi + (b.hemi - a.hemi) * s; }
    sol.color.copy(mistura(a, b, s, 'sol')); sol.intensity = a.solI + (b.solI - a.solI) * s;
    const n = a.n + (b.n - a.n) * s; // cada cidade tem o seu tom de céu (js/cenario.js)
    const fundo = CENARIO.tingir(mistura(a, b, s, 'fundo'), n); FUNDO.copy(fundo); fundo.convertSRGBToLinear().lerp(FUNDO, 0.6 * n); cena.background.copy(fundo); cena.fog.color.copy(fundo); // de noite, a neblina acompanha o céu
    CEU.material.color.copy(CENARIO.corCeu(mistura(a, b, s, 'fundo'), n)).lerp(BRANCO_C, 0.2 * (1 - n));
    // o sol (e depois a lua) cruza o céu de um lado para o outro
    const dia = hora < 0.685, p = dia ? hora / 0.685 : (hora - 0.685) / 0.315, ang = Math.PI * p;
    SOL_DIR.set(-58 * Math.cos(ang), 16 + (dia ? 40 : 30) * Math.sin(ang), 40);
    if (Math.abs(n - nAtual) > 0.004) {
      nAtual = n;
      const luz = Math.max(0, (n - 0.2) / 0.8);
      M_RUA.opacity = 0.75 * luz; M_SALA.opacity = 0.8 * luz; M_FORUM.opacity = 0.6 * luz;
      H_POSTE.opacity = 0.95 * luz; H_FORUM.opacity = 0.75 * luz; H_FAROL.opacity = 0.9 * luz; M_FAROL.opacity = 0.32 * luz;
      NOITE.visible = luz > 0.01; render.toneMappingExposure = 0.95 - 0.17 * n;
      MT.janela.color.copy(JANELA_DIA).lerp(JANELA_NOITE, n);
      MT.vidro.emissive.copy(VIDRO_LUZ).multiplyScalar(0.28 * luz); MT.vidro.opacity = 0.25 + 0.15 * luz;
      MT.janelaLuz.emissive.copy(VIDRO_LUZ).multiplyScalar(0.85 * luz);
      MT.predios.emissive.copy(VIDRO_LUZ).multiplyScalar(0.9 * luz);
      BRILHOS.forEach(m => { m.reflectivity = m.userData.refl * (1 - 0.65 * n); });
      M_ABAJ.opacity = 0.85 * luz;
      NUVENS.forEach(o => { o.claro = 1 - 0.55 * n; });
    }
  }

  // ---------- céu: nuvens fofas na beira da cidade e a sombra delas passando no chão ----------
  // (a câmera olha de cima, então o céu aparece nas nuvens e nas sombras que andam com o vento)
  const VENTO = 0.9;
  const NUVENS = [];
  const G_NUV = (() => {
    const lista = [];
    [[0, 0, 0, 2.6], [2.4, -0.3, 0.4, 2], [-2.3, -0.4, -0.2, 1.9], [0.9, 0.9, -0.6, 1.8], [-1, 0.7, 0.8, 1.6], [3.8, -0.8, -0.3, 1.3], [-3.6, -0.9, 0.5, 1.2]].forEach(([x, y, z, r]) => {
      const g = new THREE.IcosahedronGeometry(r, 1); g.scale(1, 0.72, 0.9); g.translate(x, y, z); lista.push(g);
    });
    let n = 0; lista.forEach(g => { n += g.attributes.position.count; });
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0;
    lista.forEach(g => { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; g.dispose(); });
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); bg.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); bg.computeBoundingSphere(); return bg;
  })();
  // ficam no céu, atrás da cidade (a câmera olha o prédio de frente)
  [[-90, 44, -150, 2.2], [-50, 58, -190, 2.6], [-10, 40, -140, 1.8], [30, 62, -210, 2.8], [60, 46, -160, 2.0], [100, 56, -190, 2.4], [140, 42, -150, 2.0], [-130, 52, -180, 2.4], [10, 74, -240, 3.0]].forEach(([x, y, z, s]) => {
    const m = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: lin(0x6a7282), transparent: true, opacity: 0.9, depthWrite: false, fog: false });
    const o = new THREE.Mesh(G_NUV, m); o.position.set(x, y, z); o.scale.set(s * 1.6, s * 0.8, s); o.rotation.y = Math.random() * 3;
    o.renderOrder = 0; cena.add(o); NUVENS.push({ o, m, v: VENTO * (0.7 + Math.random() * 0.6), claro: 1 });
  });
  // qualidade Baixa: sem nuvens
  if (!QUAL.nuvens) NUVENS.forEach(n => { n.o.visible = false; });
  function nuvens(dt) {
    if (!QUAL.nuvens) return;
    NUVENS.forEach(n => {
      const o = n.o; o.position.x += n.v * dt;
      if (o.position.x > 190) o.position.x = -170;
      n.m.color.setScalar(n.claro); n.m.opacity = 0.9;
    });
  }

  // ---------- portas de vidro da entrada: abrem sozinhas quando alguém chega ----------
  const PORTAS = [-1, 1].map(lado => {
    const g = new THREE.Group(); g.position.set(9.6 + lado * 0.42, 0, 7.12); cena.add(g);
    const v = new THREE.Mesh(geo('pv', () => new THREE.BoxGeometry(0.84, 2.24, 0.03)), MT.vidro); v.position.y = 1.18; g.add(v);
    const q = new THREE.Mesh(pecaP('portaq', cx => {
      cx(0.9, 0.07, 0.06, 0x30363f, 0, 2.31, 0); cx(0.9, 0.07, 0.06, 0x30363f, 0, 0.035, 0);
      cx(0.05, 2.3, 0.06, 0x30363f, -0.43, 1.17, 0); cx(0.05, 2.3, 0.06, 0x30363f, 0.43, 1.17, 0);
      cx(0.04, 0.6, 0.05, 0xc9a15a, 0.32, 1.15, 0.05); cx(0.04, 0.6, 0.05, 0xc9a15a, 0.32, 1.15, -0.05); // puxador
      cx(0.84, 0.05, 0.035, 0xc9a15a, 0, 1.5, 0); // faixa dourada (para ninguém bater no vidro)
    }), MAT_PESSOA);
    q.rotation.y = lado > 0 ? Math.PI : 0; q.castShadow = true; g.add(q);
    return { g, lado, x0: 9.6 + lado * 0.42 };
  });
  let abertura = 0;
  function porta(aberta, dt) {
    abertura += ((aberta ? 1 : 0) - abertura) * Math.min(1, dt * (aberta ? 6 : 3));
    PORTAS.forEach(p => { p.g.position.x = p.x0 + p.lado * 0.78 * abertura; });
  }

  // ---------- partículas (peças guardadas e reaproveitadas) ----------
  const VIVAS = [];
  const G_MOEDA = new THREE.CylinderGeometry(0.26, 0.26, 0.06, 18);
  const M_MOEDA = new THREE.MeshLambertMaterial({ color: lin(0xf2c230), emissive: lin(0x6a4a00) });
  const LIVRE = { moeda: [], confete: [], estrela: [], fumaca: [] };
  function pegar(tipo, criar) { const o = LIVRE[tipo].pop() || criar(); o.visible = true; cena.add(o); return o; }
  function soltar(p) { cena.remove(p.o); LIVRE[p.tipo].push(p.o); }
  const CORES_CONF = [0xe25d6a, 0xf2c230, 0x2f5d9a, 0x3f8f45, 0xffffff, 0xd66ab0, 0x7d1d35].map(c => new THREE.MeshBasicMaterial({ color: lin(c), side: THREE.DoubleSide }));
  const G_CONF = new THREE.PlaneGeometry(0.14, 0.08);

  // moedinhas: saem do fórum em arco e caem no cofre
  const COFRE_TOPO = new THREE.Vector3(COFRE.x, COFRE.y, COFRE.z);
  let ultPulso = 0;
  function moedas(x, y, z, valor) {
    const n = Math.max(2, Math.round(Math.min(9, 3 + Math.floor(Math.log10(Math.max(1, valor)) / 1.5)) * QUAL.part));
    if (VIVAS.filter(p => p.tipo === 'moeda').length > 40) return;
    for (let k = 0; k < n; k++) {
      const o = pegar('moeda', () => { const m = new THREE.Mesh(G_MOEDA, M_MOEDA); m.castShadow = true; return m; });
      const de = new THREE.Vector3(x + rnd(-0.8, 0.8), y + rnd(-0.3, 0.3), z + rnd(-0.4, 0.4));
      const meio = de.clone().lerp(COFRE_TOPO, 0.5); meio.y += 6 + rnd(-1, 1.5); meio.z += 3 + rnd(-1, 1);
      o.position.copy(de); o.scale.setScalar(0.01);
      VIVAS.push({ tipo: 'moeda', o, t: -k * 0.09, dur: 1.25 + rnd(0, 0.3), de, meio, giro: rnd(8, 14) });
    }
  }
  function pulsoCaixa() {
    const agora = performance.now(); if (agora - ultPulso < 160) return; ultPulso = agora;
    const el = document.getElementById('cash'); if (!el) return;
    el.classList.remove('pulsa'); void el.offsetWidth; el.classList.add('pulsa');
  }
  // confete: festa quando a sala fica pronta
  function confete(x, z, n = 70, y0 = 0) {
    n = Math.max(8, Math.round(n * QUAL.part));
    for (let k = 0; k < n; k++) {
      const o = pegar('confete', () => new THREE.Mesh(G_CONF, CORES_CONF[0]));
      o.material = CORES_CONF[k % CORES_CONF.length];
      o.position.set(x + rnd(-1, 1), y0 + 0.6, z + rnd(-1, 1)); o.scale.setScalar(1);
      const a = rnd(0, Math.PI * 2), v = rnd(1.5, 4);
      VIVAS.push({ tipo: 'confete', o, y0, t: -rnd(0, 0.25), dur: rnd(2.2, 3.2), v: new THREE.Vector3(Math.cos(a) * v, rnd(7, 11), Math.sin(a) * v), r: new THREE.Vector3(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)) });
    }
  }
  // brilho dourado: subir de nível, contratar coordenador
  const OURO = lin(0xffd45a);
  function brilho(x, z, n = 12, raio = 1.6, cor, y0 = 0) {
    n = Math.max(2, Math.round(n * QUAL.part));
    const c = cor != null ? lin(cor) : OURO;
    for (let k = 0; k < n; k++) {
      const o = pegar('estrela', () => new THREE.Sprite(new THREE.SpriteMaterial({ map: TX_ESTRELA, color: lin(0xffd45a), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })));
      o.material.color.copy(c);
      const a = (k / n) * Math.PI * 2 + rnd(-0.3, 0.3), r = raio * rnd(0.4, 1);
      o.position.set(x + Math.cos(a) * r, y0 + rnd(0.2, 1), z + Math.sin(a) * r);
      VIVAS.push({ tipo: 'estrela', o, t: -k * 0.035, dur: rnd(0.9, 1.3), sobe: rnd(1.5, 2.6), s: rnd(0.45, 0.8) });
    }
  }
  // poeira da obra
  function poeira(x, y, z) {
    if (Math.random() > QUAL.part) return;
    if (LIVRE.fumaca.length === 0 && VIVAS.filter(p => p.tipo === 'fumaca').length > 24) return;
    const o = pegar('fumaca', () => new THREE.Sprite(new THREE.SpriteMaterial({ map: TX_FUMACA, color: lin(0xd8cdb8), transparent: true, depthWrite: false })));
    o.position.set(x + rnd(-0.3, 0.3), y, z + rnd(-0.3, 0.3));
    VIVAS.push({ tipo: 'fumaca', o, t: 0, dur: rnd(1.2, 1.8), vx: rnd(-0.3, 0.3), vz: rnd(-0.3, 0.3) });
  }
  const B = new THREE.Vector3();
  function particulas(dt) {
    for (let k = VIVAS.length - 1; k >= 0; k--) {
      const p = VIVAS[k], o = p.o; p.t += dt;
      if (p.t < 0) { o.visible = false; continue; }
      o.visible = true;
      const f = Math.min(1, p.t / p.dur);
      if (p.tipo === 'moeda') {
        const u = f * f * (3 - 2 * f) * 0.4 + f * 0.6, w = 1 - u; // curva com leve aceleração
        B.set(0, 0, 0).addScaledVector(p.de, w * w).addScaledVector(p.meio, 2 * w * u).addScaledVector(COFRE_TOPO, u * u);
        o.position.copy(B); o.rotation.set(Math.PI / 2 + Math.sin(p.t * 3) * 0.4, 0, p.t * p.giro);
        o.scale.setScalar(Math.min(1, p.t * 6) * (f > 0.9 ? (1 - f) * 10 : 1) + 0.01);
        if (f >= 1) { brilho(COFRE_TOPO.x, COFRE_TOPO.z, 2, 0.4, null, COFRE_TOPO.y - 0.6); pulsoCaixa(); if (typeof SOM !== 'undefined') SOM.moeda(); }
      } else if (p.tipo === 'confete') {
        p.v.y -= 9 * dt; p.v.multiplyScalar(1 - 1.6 * dt);
        if (p.v.y < -1.6) p.v.y = -1.6; // cai devagar, rodopiando
        o.position.addScaledVector(p.v, dt);
        if (o.position.y < p.y0 + 0.03) { o.position.y = p.y0 + 0.03; p.v.set(0, 0, 0); p.r.set(0, 0, 0); o.rotation.set(-Math.PI / 2, 0, o.rotation.z); }
        else { o.rotation.x += p.r.x * dt; o.rotation.y += p.r.y * dt; o.rotation.z += p.r.z * dt; }
        if (f > 0.8) o.scale.setScalar((1 - f) * 5);
      } else if (p.tipo === 'estrela') {
        o.position.y += p.sobe * dt;
        const s = p.s * Math.sin(Math.PI * f); o.scale.set(s, s, 1); o.material.opacity = 1 - f * 0.4;
        o.material.rotation = p.t * 3;
      } else if (p.tipo === 'fumaca') {
        o.position.x += p.vx * dt; o.position.z += p.vz * dt; o.position.y += 0.7 * dt;
        const s = 0.5 + f * 1.3; o.scale.set(s, s, 1); o.material.opacity = 0.55 * (1 - f);
      }
      if (f >= 1) { soltar(p); VIVAS.splice(k, 1); }
    }
  }

  // ---------- chão da parte escolhida pulsa de leve ----------
  let fase = 0;
  function pulsoDestaque(dt) {
    fase += dt;
    const p = typeof DESTAQUE !== 'undefined' && DESTAQUE; if (!p || !p.material.emissive) return;
    const k = 0.6 + 0.4 * Math.sin(fase * 3.2);
    p.material.emissive.setRGB(0.227 * k, 0.165 * k, 0.031 * k);
  }

  // ---------- evento: o chão da área do evento brilha na cor dele e sobem faíscas ----------
  const EVG = new THREE.Group(); cena.add(EVG);
  const TX_AREA = mini((g, n) => { const r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(0.62, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, n, n); });
  const M_EV = new THREE.MeshBasicMaterial({ map: TX_AREA, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false });
  let evCor = null, evAreas = [], evT = 0, evFase = 0;
  function evento(cor, areas) {
    while (EVG.children.length) EVG.remove(EVG.children[0]);
    evCor = cor; evAreas = areas || [];
    if (cor == null) { M_EV.opacity = 0; return; }
    M_EV.color.copy(lin(cor));
    evAreas.forEach(([x, y, z, w, d]) => { const p = new THREE.Mesh(G_POCA, M_EV); p.position.set(x, y + 0.08, z); p.scale.set(w * 1.3, 1, d * 1.3); p.renderOrder = 3; EVG.add(p); });
  }
  function auraEvento(dt) {
    if (evCor == null || !evAreas.length) return;
    evFase += dt; M_EV.opacity = 0.5 + 0.2 * Math.sin(evFase * 2.6);
    evT -= dt;
    if (evT <= 0) {
      evT = 0.5 / Math.min(4, evAreas.length);
      const [x, y, z, w, d] = evAreas[Math.floor(Math.random() * evAreas.length)];
      brilho(x + rnd(-w / 2.4, w / 2.4), z + rnd(-d / 2.4, d / 2.4), 2, 0.5, evCor, y);
    }
  }

  return {
    farol, moedas, confete, brilho, poeira, evento, porta, abajures,
    upd(dt, andares, dia = dt) { // dia: o céu e o relógio do expediente seguem a velocidade do jogo
      ceu(dia); nuvens(dt); CENARIO.upd(dt, nAtual);
      luzAndar(andares); POCA_AND.forEach((l, i) => { l[0].visible = l[1].visible = i < andares; });
      particulas(dt); pulsoDestaque(dt); auraEvento(dt);
    },
    // para testar: pular para uma hora do dia (0 a 1)
    hora(h) { if (h === undefined) return hora; hora = h; nAtual = -1; }
  };
})();
