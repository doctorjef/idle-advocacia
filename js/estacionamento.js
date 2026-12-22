// Idle Advocacia — o estacionamento (desenho aprovado pelo Dr. Jeferson em 21/12/2026:
// "Estacionamento - Idle Advocacia.md"). Fica à esquerda do prédio, com entrada e saída pela avenida.
// 30 vagas em 6 lotes de 5: 3 ruas internas, cada uma com 5 vagas de cada lado. O cliente comum chega de
// carro; se não houver vaga, espera na fila da entrada e, se demorar, vai embora bravo. A satisfação dos
// clientes e os lotes abertos fazem as petições valerem mais (até 2,4×).
//
// Mão única: entrada (x −7,4, sobe) → rua do fundo (z −13,4, para a esquerda) → ruas das vagas (descem)
// → rua da frente (z 3,6, para a esquerda) → saída (x −52,6, desce até a avenida).
// O jogo (js/jogo.js) chama ESTAC.ligar, ESTAC.chegar, ESTAC.tick, ESTAC.quadro, ESTAC.painel,
// ESTAC.acao e ESTAC.mult. O estado fica no save, em S.est.
const ESTAC = (() => {
  // ---------- números (balanceamento) ----------
  const LOTES = [ // [preço, nível da recepção que libera]
    [0, 0], [600, 10], [5e3, 25], [1.2e5, 50], [8e7, 100], [4e13, 200]
  ];
  const ITENS = [
    { k: 'faixa', n: 'Faixas e placas pintadas', d: 'Vagas numeradas e setas no chão: o carro estaciona mais rápido e a vaga libera 15% antes.', c: 1500 },
    { k: 'som', n: 'Som ambiente', d: 'Música calma nos postes: o cliente espera 50% a mais antes de ficar bravo.', c: 8e3 },
    { k: 'cancela', n: 'Cancela automática', d: 'Guarita com cancela: os carros entram e saem mais rápido e a vaga libera 15% antes.', c: 5e4 },
    { k: 'outdoor', n: 'Outdoor do estacionamento', d: 'Outdoor iluminado com o nome do escritório: o cliente espera 2× mais e chegam 30% mais super clientes.', c: 2e6 },
    { k: 'solar', n: 'Cobertura com placas solares', d: 'Carros na sombra: a satisfação dos clientes sobe 2× mais rápido.', c: 3e8 },
    { k: 'manob', n: 'Manobrista', d: 'O cliente desce na porta e o manobrista estaciona: o atendimento fica 2× mais rápido.', c: 5e10 }
  ];
  const PAC_BASE = 20;          // segundos que o cliente espera na fila antes de desistir
  const FILA_MAX = 4;           // carros esperando na entrada
  const MEDIA = 30;             // a satisfação é a média dos últimos ~30 clientes
  const VEL_AV = 8, VEL_LOTE = 4.2, VEL_PE = 2.2;

  // ---------- medidas ----------
  const ENT_X = -7.4, SAI_X = -52.6, FUNDO_Z = -13.4, FRENTE_Z = 3.6, PASSEIO_Z = 6.3, PORTAO_X = -4.4, AV_Z = 12;
  const RUA_X = [-16.3, -30.1, -43.9], VZ = [0.3, -2.3, -4.9, -7.5, -10.1], FILA_Z = [-10.4, -5.6, -0.8, 3.6];
  const X0 = -54.6, X1 = -5.2, Z0 = -15.6, Z1 = 7.0;
  const PORTA_X = 9.6, CALC_IDA = 8.9, CALC_VOLTA = 9.5;
  // lote L (0 a 5): rua L>>1; lado direito (leste, +1) nos pares, esquerdo (oeste, −1) nos ímpares
  const VAGAS = [];
  for (let L = 0; L < 6; L++) for (let j = 0; j < 5; j++) {
    const rua = L >> 1, lado = L % 2 ? -1 : 1, lx = RUA_X[rua];
    VAGAS.push({ L, j, rua, lado, lx, x: lx + lado * 4.6, z: VZ[j], carro: null });
  }

  let J = null, Sref = null;
  const S = () => J.S();
  const E = () => S().est;
  const it = k => !!(S().est && S().est.itens[k]);
  const pac = () => PAC_BASE * (it('som') ? 1.5 : 1) * (it('outdoor') ? 2 : 1);
  const velPe = () => VEL_PE * (it('faixa') ? 1.15 : 1) * (it('cancela') ? 1.15 : 1);
  const velLote = () => VEL_LOTE * (it('cancela') ? 1.4 : 1);
  const abertas = () => E().lotes * 5;
  const livre = () => VAGAS.find(v => v.L < E().lotes && !v.carro);
  const ocupadas = () => VAGAS.filter(v => v.L < E().lotes && v.carro).length;
  // bônus nas petições: satisfação (até +50%) e lotes (+10% cada)
  const multSat = s => 1 + 0.5 * (s.est ? s.est.sat : 100) / 100;
  const multLot = s => 1 + 0.1 * (s.est ? s.est.lotes : 1);
  function mult(s) { s = s || (J && S()); return s && s.est ? multSat(s) * multLot(s) : 1; }
  const novoEst = () => ({ lotes: 1, itens: {}, sat: 100, atend: 0, perd: 0 });
  // registro da última hora (fica só na memória)
  const HORA = { at: [], pe: [] };
  const naHora = l => { const t = performance.now() - 3600e3; while (l.length && l[0] < t) l.shift(); return l.length; };

  // ---------- desenho do terreno ----------
  const G = new THREE.Group(); cena.add(G);
  // postes dentro do terreno (nos canteiros e no fundo); as caixas de som vão neles
  const POSTES_L = [[-23.2, -11.6], [-23.2, 1.4], [-37.0, -11.6], [-37.0, 1.4], [-9.0, -14.9], [-50.6, -14.9]];
  const TX_ASF = TX.asfalto();
  {
    const asf = matTex(TX_ASF, 12, 6);
    const chaoL = (w, d, x, z, m, y) => { const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), m); p.position.set(x, y, z); p.receiveShadow = true; G.add(p); };
    chaoL(X1 - X0, Z1 - Z0, (X0 + X1) / 2, (Z0 + Z1) / 2, asf, -0.075);
    // entrada e saída atravessam a calçada
    chaoL(4, 3.6, ENT_X, 8.9, matTex(TX_ASF, 1, 1), -0.02);
    chaoL(3.8, 3.6, SAI_X, 8.9, matTex(TX_ASF, 1, 1), -0.02);
    const B = Bloco(), MEIO = 0xbab4a8, FAIXA = 0x9a9c9e;
    // meio-fio em volta (com as aberturas da entrada, da saída e do portão de pedestres)
    B.cx(X1 - X0, 0.16, 0.18, MEIO, (X0 + X1) / 2, 0.02, Z0);
    B.cx(0.18, 0.16, Z1 - Z0, MEIO, X0, 0.02, (Z0 + Z1) / 2);
    B.cx(0.18, 0.16, Z1 - Z0 - 1.6, MEIO, X1, 0.02, (Z0 + Z1) / 2 - 0.8);
    // passeio de pedestres (z 5,6 a 7,0), de concreto claro, com faixa de pedestres na entrada
    B.cx(SAI_X + 2 - (ENT_X - 2) + 0.01, 0.06, 1.3, 0xc9c6bf, (SAI_X + 2 + ENT_X - 2) / 2, 0.0, PASSEIO_Z);
    B.cx(X1 - (ENT_X + 2), 0.06, 1.3, 0xc9c6bf, (X1 + ENT_X + 2) / 2, 0.0, PASSEIO_Z);
    for (let k = 0; k < 6; k++) B.cx(0.42, 0.02, 1.2, 0xeeeeee, ENT_X - 1.5 + k * 0.6, 0.0, PASSEIO_Z);
    // canteiros entre as ruas (costas com costas), com arbustos
    [-23.2, -37.0].forEach(x => {
      B.cx(0.7, 0.2, 13.2, 0xbab4a8, x, 0.06, -4.9); B.cx(0.5, 0.06, 13.0, 0x5a7a44, x, 0.17, -4.9);
      for (let z = -10.8; z <= 1.2; z += 2.4) B.esf(0.32, (z * 7 | 0) % 2 ? 0x4a6b3a : 0x527546, x, 0.42, z, 1, 0.75, 1, 1);
    });
    B.cx(0.4, 0.18, 13.2, MEIO, -9.4, 0.04, -4.9); B.cx(0.4, 0.18, 13.2, MEIO, -50.8, 0.04, -4.9);
    // marcas apagadas no chão (as vivas vêm com a melhoria "Faixas")
    VAGAS.forEach(v => { [-1.3, 1.3].forEach(d => B.cx(4.4, 0.02, 0.08, FAIXA, v.x, -0.01, v.z + d)); });
    // postes do terreno (as caixas de som vão neles)
    POSTES_L.forEach(([x, z]) => {
      B.cil(0.12, 0.15, 0.3, 0x23262b, x, 0.15, z, 8); B.cil(0.05, 0.07, 4.6, 0x23262b, x, 2.4, z, 8);
      B.cx(0.9, 0.08, 0.3, 0x23262b, x, 4.7, z); B.cx(0.7, 0.05, 0.24, 0xfff1cf, x, 4.64, z);
    });
    // placa grande "P" na entrada
    B.cil(0.08, 0.08, 4.2, 0x5d6670, ENT_X - 2.6, 2.1, 7.3, 8);
    soFrente(B.malha(MAT_V, true, G));
    const pP = placaL('P', 1.5, 1.5, ENT_X - 2.6, 4.6, 7.36, '#1f4e8c', '#ffffff');
    const pN = placaL('ESTACIONAMENTO', 3.2, 0.55, ENT_X - 2.6, 3.55, 7.36, '#1f4e8c', '#ffffff');
    // entrada e saída: setas fixas
    placaL('ENTRADA', 1.8, 0.45, ENT_X + 2.4, 1.2, 7.25, '#2d6a3e', '#fff');
    placaL('SAÍDA', 1.6, 0.45, SAI_X + 2.3, 1.2, 7.25, '#8a2a2a', '#fff');
    [pP, pN].forEach(m => { m.material.toneMapped = false; });
  }
  function placaL(txt, w, h, x, y, z, fundo, cor, rotY = 0) { return placa(txt, w, h, x, y, z, fundo, cor, rotY, G); }

  // ---------- peças que mudam ----------
  const MEL = {}; // grupos das melhorias
  const PLACAS_L = []; // 2.6: redesenham o preço quando muda o país ou a cidade
  const LOTE_G = []; // cones, corrente e placa de cada lote fechado
  function montarPecas() {
    // lotes fechados: cones na boca das vagas, corrente e placa com o preço
    for (let L = 1; L < 6; L++) {
      const g = new THREE.Group(), B = Bloco(), rua = L >> 1, lado = L % 2 ? -1 : 1, lx = RUA_X[rua], bx = lx + lado * 2.45;
      for (let j = 0; j < 5; j++) {
        const z = VZ[j];
        B.cone(0.22, 0.62, 0xe8651a, bx, 0.31, z - 0.9, 10); B.cx(0.42, 0.04, 0.42, 0x2a2a2a, bx, 0.02, z - 0.9);
        B.cx(0.26, 0.07, 0.26, 0xf4f4f4, bx, 0.36, z - 0.9);
        B.cone(0.22, 0.62, 0xe8651a, bx, 0.31, z + 0.9, 10); B.cx(0.42, 0.04, 0.42, 0x2a2a2a, bx, 0.02, z + 0.9);
        B.cx(0.26, 0.07, 0.26, 0xf4f4f4, bx, 0.36, z + 0.9);
      }
      B.cx(0.05, 0.05, 12.0, 0xd8b23a, bx, 0.5, -4.9);  // corrente amarela
      // vagas fechadas ficam mais escuras
      B.cx(4.5, 0.02, 12.9, 0x3a3d42, lx + lado * 4.6, -0.005, -4.9);
      const m = B.malha(MAT_V, false, g);
      const desenha = (c, w, h) => {
        c.fillStyle = '#7d1d35'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e9b53a'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
        c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = '700 64px Rubik, sans-serif'; c.fillText('LOTE ' + (L + 1), w / 2, 62);
        c.font = '700 58px Rubik, sans-serif'; c.fillStyle = '#ffd86a'; c.fillText(R(custoFixo(LOTES[L][0])).replace('\u00a0', ' '), w / 2, 138);
        c.font = '500 36px Rubik, sans-serif'; c.fillStyle = '#fff'; c.fillText('recepção nível ' + LOTES[L][1], w / 2, 208);
      }, t = tela(512, 256, desenha);
      PLACAS_L.push(() => { desenha(t.image.getContext('2d'), 512, 256); t.needsUpdate = true; });
      t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: t }));
      pl.position.set(lx + lado * 4.6, 1.5, 2.1); g.add(pl);
      const B2 = Bloco(); B2.cil(0.05, 0.05, 1.1, 0x5d6670, lx + lado * 4.6 - 0.8, 0.55, 2.05, 6); B2.cil(0.05, 0.05, 1.1, 0x5d6670, lx + lado * 4.6 + 0.8, 0.55, 2.05, 6); B2.malha(MAT_V, false, g);
      G.add(g); LOTE_G[L] = g;
    }
    // faixas e placas pintadas: separadores brancos, números, setas nas ruas e placas "P"
    {
      const g = new THREE.Group(), B = Bloco();
      VAGAS.forEach(v => {
        [-1.3, 1.3].forEach(d => B.cx(4.4, 0.025, 0.12, 0xf4f4f0, v.x, 0.0, v.z + d));
        B.cx(0.12, 0.025, 2.5, 0xf4f4f0, v.x + v.lado * 2.2, 0.0, v.z);
      });
      const seta = (x, z, ry) => B.em(x, 0, z, ry, () => { B.cx(1.6, 0.025, 0.28, 0xf0d040, 0, 0.0, 0); B.cx(0.5, 0.025, 0.9, 0xf0d040, 0.85, 0.0, 0, 0, 0.7); B.cx(0.5, 0.025, 0.9, 0xf0d040, 0.85, 0.0, 0, 0, -0.7); });
      RUA_X.forEach(x => { seta(x, -8, -Math.PI / 2); seta(x, -1.5, -Math.PI / 2); });
      [-12, -26, -40].forEach(x => seta(x, FUNDO_Z, Math.PI)); [-23, -37, -48].forEach(x => seta(x, FRENTE_Z, Math.PI));
      seta(ENT_X, -2.5, Math.PI / 2); seta(SAI_X, 6.5, -Math.PI / 2);
      B.malha(MAT_V, false, g);
      RUA_X.forEach((x, k) => { const pl = placaL('RUA ' + (k + 1), 1.3, 0.42, x, 2.4, -15.3, '#1f4e8c', '#fff'); G.remove(pl); g.add(pl); });
      MEL.faixa = g; G.add(g);
    }
    // som ambiente: caixas de som nos postes
    {
      const g = new THREE.Group(), B = Bloco();
      POSTES_L.forEach(([x, z]) => { B.cx(0.34, 0.46, 0.3, 0x2a2e34, x + 0.12, 3.6, z + 0.2); B.cil(0.11, 0.11, 0.04, 0x55595f, x + 0.12, 3.62, z + 0.36, 12, Math.PI / 2); });
      B.malha(MAT_V, false, g); MEL.som = g; G.add(g);
    }
    // cancela automática: guarita e braço que sobe
    {
      const g = new THREE.Group(), B = Bloco();
      B.cx(1.5, 2.3, 1.5, 0xe6e2da, -3.9, 1.15, 3.6); B.cx(1.56, 0.9, 1.56, 0x9cc8e0, -3.9, 1.6, 3.6);
      B.cx(1.8, 0.14, 1.8, 0x7d1d35, -3.9, 2.37, 3.6); B.cx(0.4, 0.95, 0.4, 0xe8c23a, -5.1, 0.48, 4.6);
      B.malha(MAT_V, true, g);
      const braco = new THREE.Group(); braco.position.set(-5.1, 0.85, 4.6);
      const Bb = Bloco(); for (let k = 0; k < 8; k++) Bb.cx(0.45, 0.1, 0.1, k % 2 ? 0xd8302a : 0xf4f4f4, -0.25 - k * 0.45, 0, 0); Bb.malha(MAT_V, false, braco);
      g.add(braco); MEL.cancela = g; MEL.braco = braco; G.add(g);
    }
    // outdoor iluminado no fundo do terreno
    {
      const g = new THREE.Group(), B = Bloco();
      [-35, -25].forEach(x => B.cx(0.3, 6, 0.3, 0x5d6670, x, 3, -16.8));
      B.cx(12.4, 4.4, 0.3, 0x30353c, -30, 7.6, -16.9); B.cx(12.4, 0.12, 0.8, 0x5d6670, -30, 5.35, -16.6);
      B.malha(MAT_V, true, g);
      MEL.outdoor = g; G.add(g);
    }
    // cobertura com placas solares sobre a metade de dentro de cada fileira de vagas
    {
      const g = new THREE.Group(), B = Bloco();
      for (let L = 0; L < 6; L++) {
        const rua = L >> 1, lado = L % 2 ? -1 : 1, x = RUA_X[rua] + lado * 5.9;
        [-10.4, -4.9, 0.6].forEach(z => B.cx(0.16, 2.9, 0.16, 0x8d939b, x, 1.45, z));
        B.cx(2.3, 0.1, 13.4, 0x8d939b, x, 2.92, -4.9);
        for (let k = 0; k < 6; k++) B.cx(2.1, 0.06, 2.05, 0x1d3a6a, x, 3.0, -11.1 + k * 2.22, 0, 0, lado * 0.12);
      }
      B.malha(MAT_V, true, g); MEL.solar = g; G.add(g);
    }
    // manobrista de colete vermelho no portão
    MEL.manob = null;
  }

  // ---------- carros ----------
  const CORES = [0x9a2a2a, 0x2c4a6e, 0xc8c8c8, 0xeeeeee, 0x2a2e34, 0x3f6f5f, 0x6a6a72, 0xb08a3a, 0x5a3a6a];
  const GEO_C = {};
  function geoProprio(cor) {
    if (GEO_C[cor]) return GEO_C[cor];
    const B = Bloco();
    B.cx(3.9, 0.55, 1.7, cor, 0, 0.55, 0); B.cx(3.7, 0.2, 1.66, new THREE.Color(cor).offsetHSL(0, 0, -0.08).getHex(), 0, 0.27, 0);
    B.cx(2.1, 0.55, 1.5, cor, -0.25, 1.1, 0); B.cx(2.14, 0.44, 1.54, 0x2c3a46, -0.25, 1.1, 0);
    [[-1.25, -0.8], [1.25, -0.8], [-1.25, 0.8], [1.25, 0.8]].forEach(([a, b]) => B.cil(0.32, 0.32, 0.22, 0x1a1a1a, a, 0.32, b, 14, Math.PI / 2));
    B.cx(0.05, 0.14, 0.34, 0xfff3c4, 1.95, 0.62, 0.55); B.cx(0.05, 0.14, 0.34, 0xfff3c4, 1.95, 0.62, -0.55);
    B.cx(0.05, 0.12, 0.3, 0xb02020, -1.95, 0.64, 0.6); B.cx(0.05, 0.12, 0.3, 0xb02020, -1.95, 0.64, -0.6);
    return (GEO_C[cor] = B.geo());
  }
  const GEO_PISCA = new THREE.BoxGeometry(0.07, 0.1, 0.2), MAT_PISCA = new THREE.MeshBasicMaterial({ color: 0xffa020 });
  // onde vai cada seta: mede a lataria do modelo (sedã, SUV ou o carro feito em código) e encosta nela.
  // Uma medida por modelo (as cores do mesmo modelo dividem as posições dos vértices).
  const LUGAR_PISCA = new Map();
  function lugarPisca(geo) {
    const k = geo.attributes.position; if (LUGAR_PISCA.has(k)) return LUGAR_PISCA.get(k);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), rc = new THREE.Raycaster(), Y = 0.55, l = [];
    const bate = (s, z) => { rc.set(new THREE.Vector3(6 * s, Y, z), new THREE.Vector3(-s, 0, 0)); const h = rc.intersectObject(m)[0]; return h ? h.point.x : 1.9 * s; };
    [1, -1].forEach(s => [1, -1].forEach(d => {
      const a = bate(s, 0.52 * d), b = bate(s, 0.7 * d);
      l.push({ x: (a + b) / 2, y: Y, z: 0.61 * d, r: Math.atan2(b - a, 0.18 * d) });
    }));
    m.material.dispose(); LUGAR_PISCA.set(k, l); return l;
  }
  // barrinha de paciência e carinha brava (sprites: sempre de frente para a câmera)
  const MAT_BG = new THREE.SpriteMaterial({ color: 0x1c1f24, depthTest: false, transparent: true, opacity: 0.8 });
  const TX_BRAVO = tela(128, 128, (c, w, h) => {
    c.fillStyle = '#d8402a'; c.beginPath(); c.arc(64, 64, 58, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 6; c.stroke();
    c.strokeStyle = '#2a1010'; c.lineWidth = 8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(34, 44); c.lineTo(56, 54); c.moveTo(94, 44); c.lineTo(72, 54); c.stroke();
    c.fillStyle = '#2a1010'; c.beginPath(); c.arc(46, 64, 6, 0, 7); c.arc(82, 64, 6, 0, 7); c.fill();
    c.beginPath(); c.arc(64, 98, 18, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
  });
  const MAT_BRAVO = new THREE.SpriteMaterial({ map: TX_BRAVO, depthTest: false, transparent: true });
  const CARROS = [], FILA = [];
  function novoCarro() {
    const cor = CORES[Math.floor(Math.random() * CORES.length)], doPais = window.VIAGEM && VIAGEM.carro(); // 2.6: carros do país
    const g = new THREE.Group();
    const m = new THREE.Mesh(doPais || (typeof VISUAL !== 'undefined' && VISUAL.geoCarro(cor)) || geoProprio(cor), MAT_V); m.castShadow = true; g.add(m);
    G.add(g);
    return { g, x: 72, z: AV_Z, r: Math.PI, pts: [], vel: VEL_AV, vmax: VEL_AV, st: 'chegando', vaga: null, espera: 0, man: null, t: 0 };
  }
  function rota(c, pts, vmax, fim) { c.pts = pts.slice(); c.vmax = vmax; c.fim = fim; }
  function pisca(c, on) {
    if (on && !c.pis) {
      c.pis = []; lugarPisca(c.g.children[0].geometry).forEach(q => { const p = new THREE.Mesh(GEO_PISCA, MAT_PISCA); p.position.set(q.x, q.y, q.z); p.rotation.y = q.r; c.g.add(p); c.pis.push(p); });
      c.bg = new THREE.Sprite(MAT_BG); c.bg.scale.set(2.0, 0.26, 1); G.add(c.bg);
      c.bar = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0x3fbf5f, depthTest: false })); c.bar.center.set(0, 0.5); c.bar.scale.set(1.9, 0.18, 1); G.add(c.bar);
    } else if (!on && c.pis) { c.pis.forEach(p => c.g.remove(p)); G.remove(c.bg); G.remove(c.bar); c.bar.material.dispose(); c.pis = c.bg = c.bar = null; }
  }
  function bravo(c) { const s = new THREE.Sprite(MAT_BRAVO); s.scale.set(1.1, 1.1, 1); s.position.set(0, 2.7, 0); c.g.add(s); c.brv = s; }
  function tirar(c) { pisca(c, false); G.remove(c.g); const k = CARROS.indexOf(c); if (k >= 0) CARROS.splice(k, 1); }

  // ---------- satisfação ----------
  function nota(v) {
    const e = E(), k = (it('solar') && v > e.sat ? 2 : 1) / MEDIA;
    e.sat = Math.max(0, Math.min(100, e.sat + (v - e.sat) * k));
  }
  let ultPop = 0;
  function desistiu(c, txt) {
    const e = E(); e.perd++; HORA.pe.push(performance.now()); nota(0);
    if (c) bravo(c);
    const agora = performance.now();
    if (J.pop && agora - ultPop > 2500) { ultPop = agora; J.pop(txt || 'Cliente desistiu!', c && c.st !== 'passando' ? c.x : ENT_X, 3.2, c && c.st !== 'passando' ? c.z : 8, 'pop'); }
  }

  // ---------- chegada: decide vaga, fila ou passar direto ----------
  function chegar() {
    if (!J) return false;
    // já não cabe ninguém (vagas livres + lugares na fila − carros a caminho)? só alguns carros vêm até a entrada (leve no celular):
    // chegam sem carinha e lá decidir() vê se abriu lugar ou se o cliente fica bravo. Os outros contam na hora, sem carro.
    const vindo = CARROS.filter(c => c.st === 'chegando').length, passando = CARROS.filter(c => c.st === 'passando').length;
    const livres = VAGAS.filter(v => v.L < E().lotes && !v.carro).length;
    if (livres + FILA_MAX - FILA.length - vindo <= 0) {
      if (passando < 2 && CARROS.length < 40) {
        const c = novoCarro(); CARROS.push(c); c.g.position.set(c.x, 0, c.z); c.g.rotation.y = Math.PI;
        c.st = 'passando'; rota(c, [{ x: ENT_X + 2.6, z: AV_Z }], VEL_AV, () => decidir(c));
      } else desistiu(null, 'Estacionamento lotado!');
      return true;
    }
    const c = novoCarro(); CARROS.push(c);
    c.g.position.set(c.x, 0, c.z); c.g.rotation.y = Math.PI;
    rota(c, [{ x: ENT_X + 2.6, z: AV_Z }], VEL_AV, () => decidir(c));
    return true;
  }
  function decidir(c) {
    const v = !FILA.length && livre();
    if (v) return irVaga(c, v, 0);
    if (FILA.length < FILA_MAX) {
      c.st = 'fila'; c.espera = 0; FILA.push(c); pisca(c, true);
      rota(c, [{ x: ENT_X, z: 9.6 }, { x: ENT_X, z: FILA_Z[FILA.length - 1] }], velLote(), null);
      return;
    }
    // fila cheia: passa direto
    c.st = 'passando'; desistiu(c, 'Estacionamento lotado!');
    rota(c, [{ x: -92, z: AV_Z }], VEL_AV, () => tirar(c));
  }
  function irVaga(c, v, espera) {
    v.carro = c; c.vaga = v; c.st = 'indo';
    nota(espera < 0.5 ? 100 : Math.max(30, 90 - 60 * espera / pac()));
    pisca(c, false);
    const pts = [];
    if (c.z > 9) pts.push({ x: ENT_X, z: 9.6 });
    pts.push({ x: ENT_X, z: FUNDO_Z }, { x: v.lx, z: FUNDO_Z }, { x: v.lx, z: v.z });
    if (MEL.braco && it('cancela')) c.cancela = true;
    rota(c, pts, velLote(), () => manobra(c, { x: v.x, z: v.z, r: v.lado > 0 ? 0 : Math.PI }, () => estacionou(c)));
  }
  function manobra(c, ate, fim) { c.man = { de: { x: c.x, z: c.z, r: c.g.rotation.y }, ate, t: 0, dur: it('faixa') ? 0.8 : 1.5, fim }; c.st = c.st === 'saindo' ? 'saindo' : 'manobra'; }
  function andarFila() {
    FILA.forEach((c, k) => { if (c.st === 'fila') rota(c, [{ x: ENT_X, z: FILA_Z[k] }], velLote(), null); });
  }
  function servirFila() {
    while (FILA.length) {
      const v = livre(); if (!v) return;
      const c = FILA.shift(); irVaga(c, v, c.espera); andarFila();
    }
  }
  // o cliente desce e vai à recepção (a pé, com boneco, ou contado sem boneco quando já há muita gente)
  function estacionou(c) {
    c.st = 'parado'; const v = c.vaga;
    const vp = velPe(), manob = it('manob');
    const ini = manob ? { x: PORTAO_X, z: CALC_IDA } : { x: v.lx + v.lado * 1.7, z: v.z + 0.4 };
    const ida = manob ? [{ x: PORTA_X, z: CALC_IDA }] : [{ x: v.lx + 0.3 * v.lado, z: v.z + 0.4 }, { x: v.lx + 0.3 * v.lado, z: PASSEIO_Z }, { x: PORTAO_X, z: PASSEIO_Z }, { x: PORTAO_X, z: CALC_IDA }, { x: PORTA_X, z: CALC_IDA }];
    const volta = manob ? [{ x: PORTA_X, z: CALC_VOLTA }, { x: PORTAO_X + 0.4, z: CALC_VOLTA }] : [{ x: PORTA_X, z: CALC_VOLTA }, { x: PORTAO_X + 0.4, z: CALC_VOLTA }, { x: PORTAO_X + 0.4, z: PASSEIO_Z + 0.3 }, { x: v.lx - 0.3 * v.lado, z: PASSEIO_Z + 0.3 }, { x: v.lx - 0.3 * v.lado, z: v.z + 0.4 }, ini];
    const balcao = 1.8 / (1 + 0.5 * J.nRecep());
    const de = { x: ini.x, z: ini.z, vel: vp, w: balcao, ida, volta, pago: () => atendido(null), fim: () => sair(c) };
    if (J.pedestre(de)) { c.pe = true; return; }
    // sem boneco: o tempo é o do caminho
    let d = 0, p = ini; const todos = [...ida, { x: PORTA_X, z: 7.9 }, { x: 8.9, z: 3.8 }, { x: PORTA_X, z: 7.9 }, ...volta];
    todos.forEach(q => { d += Math.hypot(q.x - p.x, q.z - p.z); p = q; });
    c.t = d / vp + balcao + 1; c.pagar = c.t * 0.5; c.pe = false;
  }
  function atendido(c) {
    const e = E(); e.atend++; S().cont.cli = (S().cont.cli || 0) + 1; HORA.at.push(performance.now());
    if (!c) return;
    J.consulta();
  }
  function sair(c) {
    const v = c.vaga; if (!v || c.st === 'saindo') return;
    c.st = 'saindo';
    manobra(c, { x: v.lx, z: v.z, r: -Math.PI / 2 }, () => {
      v.carro = null; c.vaga = null; servirFila();
      rota(c, [{ x: v.lx, z: FRENTE_Z }, { x: SAI_X, z: FRENTE_Z }, { x: SAI_X, z: AV_Z }, { x: -92, z: AV_Z }], velLote(), () => tirar(c));
      c.saiAv = true;
    });
    // a vaga fica livre assim que o carro começa a sair (a manobra é curta)
  }

  // ---------- movimento ----------
  const angulo = (a, b, f) => { let d = b - a; d = Math.atan2(Math.sin(d), Math.cos(d)); return a + d * f; };
  function mover(c, dt) {
    if (c.man) {
      const m = c.man; m.t += dt; const f = Math.min(1, m.t / m.dur), e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
      c.x = m.de.x + (m.ate.x - m.de.x) * e; c.z = m.de.z + (m.ate.z - m.de.z) * e;
      c.g.rotation.y = angulo(m.de.r, m.ate.r, e); c.g.position.set(c.x, 0, c.z);
      if (f >= 1) { c.man = null; m.fim && m.fim(); }
      return;
    }
    const a = c.pts[0]; if (!a) return;
    const dx = a.x - c.x, dz = a.z - c.z, d = Math.hypot(dx, dz);
    // na avenida o carro acelera; nas curvas e na chegada, freia
    const lim = c.pts.length === 1 && c.st === 'fila' ? Math.max(0.8, d * 1.2) : c.vmax;
    c.vel += (Math.min(c.vmax, lim) - c.vel) * Math.min(1, dt * 3);
    if (c.saiAv && c.z > 10) c.vmax = VEL_AV;
    const st = c.vel * dt;
    if (d <= st) { c.x = a.x; c.z = a.z; c.pts.shift(); if (!c.pts.length) { const f = c.fim; c.fim = null; f && f(); } }
    else { c.x += dx / d * st; c.z += dz / d * st; const r = Math.atan2(-dz, dx); c.g.rotation.y = angulo(c.g.rotation.y, r, Math.min(1, dt * 7)); }
    c.g.position.set(c.x, 0, c.z);
  }

  // ---------- a cada passo do jogo ----------
  let chave = '', tChave = 0, tPisca = 0;
  function tick(dt) {
    if (!J) return;
    const s = S();
    if (!s.est) s.est = novoEst();
    if (s !== Sref) { resetar(); Sref = s; }
    if ((tChave -= dt) <= 0) { tChave = 0.5; const k = s.est.lotes + '|' + Object.keys(s.est.itens).sort().join(',') + '|' + (s.nome || ''); if (k !== chave) { chave = k; syncVisual(); } }
    tPisca += dt; const on = Math.floor(tPisca * 2.5) % 2 === 0;
    for (let k = CARROS.length - 1; k >= 0; k--) {
      const c = CARROS[k];
      mover(c, dt);
      if (c.st === 'fila') {
        c.espera += dt; const f = Math.max(0, 1 - c.espera / pac());
        if (c.pis) { c.pis.forEach(p => { p.visible = on; }); c.bar.scale.x = 1.9 * f; c.bar.position.set(c.x - 0.95, 2.6, c.z); c.bg.position.set(c.x, 2.6, c.z); c.bar.material.color.setHSL(0.33 * f, 0.7, 0.5); }
        if (c.espera > pac() && FILA[0] === c) {
          FILA.shift(); pisca(c, false); c.st = 'desistiu'; desistiu(c); andarFila();
          rota(c, [{ x: ENT_X, z: FUNDO_Z }, { x: SAI_X, z: FUNDO_Z }, { x: SAI_X, z: AV_Z }, { x: -92, z: AV_Z }], velLote(), () => tirar(c)); c.saiAv = true;
        }
      } else if (c.st === 'parado' && !c.pe) {
        c.t -= dt;
        if (c.pagar !== null && c.t <= c.pagar) { c.pagar = null; atendido(c); }
        if (c.t <= 0) sair(c);
      }
    }
    // cancela: abre quando um carro passa por ela
    if (MEL.braco && MEL.cancela.visible) {
      const perto = CARROS.some(c => Math.abs(c.x - ENT_X) < 2.4 && c.z > 2 && c.z < 8.2);
      MEL.braco.rotation.z += ((perto ? -1.35 : 0) - MEL.braco.rotation.z) * Math.min(1, dt * 5);
    }
    servirFila();
  }
  function resetar() {
    CARROS.slice().forEach(tirar); FILA.length = 0; VAGAS.forEach(v => { v.carro = null; });
    chave = '';
  }
  function syncVisual() {
    const e = E();
    LOTE_G.forEach((g, L) => { if (g) g.visible = L >= e.lotes; });
    ['faixa', 'som', 'cancela', 'outdoor', 'solar'].forEach(k => { MEL[k].visible = it(k); });
    // outdoor: nome do escritório
    if (it('outdoor')) {
      const nome = (S().nome || 'Seu escritório');
      if (MEL.outdoorTxt !== nome) {
        MEL.outdoorTxt = nome; if (MEL.outdoorP) { MEL.outdoor.remove(MEL.outdoorP); MEL.outdoorP.material.map.dispose(); }
        const t = tela(1024, 360, (c, w, h) => {
          const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#7d1d35'); gr.addColorStop(1, '#3a0f1a'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
          c.strokeStyle = '#e9b53a'; c.lineWidth = 12; c.strokeRect(10, 10, w - 20, h - 20);
          c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
          let px = 110; c.font = `700 ${px}px Rubik, sans-serif`; while (c.measureText(nome).width > w * 0.88 && px > 40) { px -= 6; c.font = `700 ${px}px Rubik, sans-serif`; }
          c.fillText(nome, w / 2, 140); c.fillStyle = '#ffd86a'; c.font = '500 54px Rubik, sans-serif'; c.fillText('Advocacia · atendimento rápido', w / 2, 262);
        });
        const pl = new THREE.Mesh(new THREE.PlaneGeometry(12, 4.2), new THREE.MeshBasicMaterial({ map: t }));
        pl.material.toneMapped = false; pl.position.set(-30, 7.6, -16.74); MEL.outdoor.add(pl); MEL.outdoorP = pl;
      }
    }
    // manobrista
    if (it('manob') && !MEL.manob && typeof Pessoa !== 'undefined') {
      const p = new Pessoa({ camisa: 0xc0392b, calca: 0x2a2f38, pele: PELES[2], cabelo: CABELOS[0], carga: 'prancheta' });
      p.g.position.set(PORTAO_X + 0.2, 0, 7.75); p.g.rotation.y = 0.3; MEL.manob = p;
    } else if (!it('manob') && MEL.manob) { MEL.manob.remover(); MEL.manob = null; }
  }

  // ---------- etiqueta flutuante (chip) e toque ----------
  const OV = document.getElementById('ov');
  const chipEl = document.createElement('div'); chipEl.className = 'lb';
  const chipB = document.createElement('button'); chipB.className = 'chip'; chipEl.appendChild(chipB); chipEl.inn = chipB;
  if (OV) OV.appendChild(chipEl);
  chipB.onclick = () => { if (J) J.selecionar({ k: 'est' }); };
  const V3 = new THREE.Vector3();
  let chipTxt = '';
  function quadro() {
    if (!J) return;
    const e = E(); if (!e) return;
    const t = `<b>Estacionamento</b><span>${ocupadas()}/${abertas()} vagas · ${Math.round(e.sat)}%${FILA.length ? ' · fila ' + FILA.length : ''}</span>`;
    if (t !== chipTxt) { chipTxt = t; chipB.innerHTML = t; }
    V3.set(-20, 3.4, 7).project(cam);
    const vis = V3.z < 1 && Math.abs(V3.x) < 1.1 && Math.abs(V3.y) < 1.1;
    chipEl.style.display = vis ? '' : 'none';
    if (vis) chipEl.style.transform = `translate(${((V3.x + 1) / 2 * cv.clientWidth).toFixed(1)}px,${((1 - V3.y) / 2 * cv.clientHeight).toFixed(1)}px)`;
  }
  alvo(X0, X1, 0, 3, Z0, Z1, { k: 'est' });
  montarPecas();

  // ---------- painel ----------
  const pct = x => Math.round(x) + '%';
  function painel() {
    const s = S(), e = s.est, L = e.lotes, livres = abertas() - ocupadas();
    const bon = mult(s);
    const prox = L < 6 ? [custoFixo(LOTES[L][0]), LOTES[L][1]] : null;
    let h = `<div class="ph"><div><h2>Estacionamento</h2><span class="lv">${abertas()} de 30 vagas</span><p class="sb">Os clientes chegam de carro. Sem vaga, esperam na fila da entrada e, se demorar, vão embora bravos. Cliente atendido rápido fica satisfeito, e a satisfação e os lotes abertos fazem <b>todas as petições valerem mais</b>.</p></div><button class="x" id="pX">Fechar</button></div>
      <div class="st"><div><small>Vagas livres</small><b>${livres} de ${abertas()}</b><em>${FILA.length ? FILA.length + ' na fila' : 'fila vazia'}</em></div><div><small>Satisfação</small><b>${pct(e.sat)}</b><em>petições +${pct(50 * e.sat / 100)}</em></div><div><small>Bônus nas petições</small><b>×${NF2.format(bon)}</b><em>lotes +${L * 10}% · satisfação +${pct(50 * e.sat / 100)}</em></div><div><small>Última hora</small><b>${naHora(HORA.at)} atendidos</b><em>${naHora(HORA.pe)} desistiram</em></div></div>
      <p class="nt">Paciência na fila: <b>${Math.round(pac())} s</b>${it('som') || it('outdoor') ? '' : ' (o som ambiente e o outdoor aumentam)'}. Atendido sem esperar conta 100; quem esperou conta de 90 a 30; quem desistiu conta 0.${prox ? ` Próximo lote: <b>${R(prox[0])}</b>${s.rec.lvl < prox[1] ? `, libera com a recepção no nível ${prox[1]} (agora ${s.rec.lvl})` : ''}.` : ' Todos os lotes estão abertos.'}</p>
      <h3 class="sub">Lotes · ${L} de 6</h3><div class="loja">`;
    for (let k = 1; k < 6; k++) {
      const c = custoFixo(LOTES[k][0]), nv = LOTES[k][1], rua = (k >> 1) + 1, lado = k % 2 ? 'esquerdo' : 'direito';
      let b;
      if (k < L) b = '<button class="hire" disabled>Aberto ✓</button>';
      else if (k > L) b = `<button class="hire" disabled>Depois do lote ${k}</button>`;
      else if (s.rec.lvl < nv) b = `<button class="hire" disabled>Recepção no nível ${nv}</button>`;
      else b = `<button class="up" id="eL" ${s.cash < c ? 'disabled' : ''}><small>Abrir o lote</small><b>${R(c)}</b></button>`;
      h += `<div class="item"><h3>Lote ${k + 1}</h3><p>Rua ${rua}, lado ${lado}: +5 vagas e +10% nas petições.</p>${b}</div>`;
    }
    h += `</div><h3 class="sub">Melhorias · ${ITENS.filter(x => it(x.k)).length} de ${ITENS.length}</h3><div class="loja">${ITENS.map(x => `<div class="item"><h3>${x.n}</h3><p>${x.d}</p>${it(x.k) ? '<button class="hire" disabled>Já instalado ✓</button>' : `<button class="up" id="eI_${x.k}" ${s.cash < custoFixo(x.c) ? 'disabled' : ''}><small>Comprar</small><b>${R(custoFixo(x.c))}</b></button>`}</div>`).join('')}</div>`;
    return h;
  }
  function acao(id) {
    if (!J) return false;
    const s = S(), e = s.est;
    if (id === 'cEst') { irEst(); J.selecionar({ k: 'est' }); return true; }
    if (id === 'eL') {
      const L = e.lotes; if (L >= 6) return true;
      const c = custoFixo(LOTES[L][0]), nv = LOTES[L][1];
      if (s.rec.lvl >= nv && s.cash >= c) {
        s.cash -= c; e.lotes++; s.cont.lotes = Math.max(s.cont.lotes || 1, e.lotes); chave = ''; syncVisual(); servirFila();
        SOM.fanfarra(); J.faixa('Lote ' + (L + 1) + ' aberto!', '+5 vagas no estacionamento');
        const rua = L >> 1, lado = L % 2 ? -1 : 1; if (typeof FX !== 'undefined') FX.confete(RUA_X[rua] + lado * 4.6, 1.5, 40);
        J.salvar();
      }
      return true;
    }
    if (id.startsWith('eI_')) {
      const x = ITENS.find(y => 'eI_' + y.k === id);
      if (x && !it(x.k) && s.cash >= custoFixo(x.c)) { s.cash -= custoFixo(x.c); e.itens[x.k] = 1; chave = ''; syncVisual(); SOM.fanfarra(); J.aviso(x.n + ' instalado! ' + x.d, 4500); J.salvar(); }
      return true;
    }
    return false;
  }
  function irEst() { if (J) J.irPara(-29, 2.5); }
  function ligar(j) { J = j; }
  // há uma melhoria do estacionamento que dá para comprar agora? (bolinha no chip)
  return {
    precos: () => PLACAS_L.forEach(f => f()),
    ligar, chegar, tick, quadro, painel, acao, mult, irEst, novoEst, ITENS, LOTES,
    fatorSuper: () => (J && it('outdoor') ? 1.3 : 1),
    get chip() { return chipEl; },
    estado: () => ({ fila: FILA.length, carros: CARROS.length, ocupadas: ocupadas(), abertas: J ? abertas() : 5, hora: { at: naHora(HORA.at), pe: naHora(HORA.pe) } })
  };
})();

window.ESTAC = ESTAC; // o jogo (js/jogo.js) procura por window.ESTAC
