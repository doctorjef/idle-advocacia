// Idle Advocacia — os bonecos (advogados, estagiários, correspondentes, clientes)
// e o jeito de andar de um ponto a outro.
// Versão 0.7: rosto com brilho nos olhos, bochechas e sorriso; 6 penteados; terno com
// lapela, camisa, gravata e lenço no bolso; joelhos e cotovelos (andar mais natural).
// Para o celular aguentar, cada parte do corpo vira uma peça só, pintada por vértice
// (cerca de 11 peças por boneco, antes eram 30).
// Versão 0.8: proporções mais realistas (cabeça menor, rosto discreto) e o andar sobe de elevador.

let SEQ_PESSOA = 0;
const MAT_PESSOA = new THREE.MeshLambertMaterial({ vertexColors: true });
// junta caixinhas coloridas numa peça só (com cache: bonecos iguais usam a mesma peça)
const PECAS_P = {};
function pecaP(chave, f) {
  if (PECAS_P[chave]) return PECAS_P[chave];
  const pos = [], nor = [], cor = [], M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), c = new THREE.Color(), S1 = new THREE.Vector3(1, 1, 1), P = new THREE.Vector3();
  const cx = (w, h, d, hex, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const g = new THREE.BoxGeometry(w, h, d).toNonIndexed();
    M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S1); g.applyMatrix4(M);
    c.set(hex).convertSRGBToLinear();
    const a = g.attributes.position, n = g.attributes.normal;
    for (let k = 0; k < a.count; k++) { pos.push(a.getX(k), a.getY(k), a.getZ(k)); nor.push(n.getX(k), n.getY(k), n.getZ(k)); cor.push(c.r, c.g, c.b); }
    g.dispose();
  };
  f(cx);
  const bg = new THREE.BufferGeometry();
  bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  bg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  bg.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  bg.computeBoundingSphere();
  return (PECAS_P[chave] = bg);
}
const corTom = (hex, d) => new THREE.Color(hex).offsetHSL(0, 0, d).getHex();
const corMix = (a, b, f) => new THREE.Color(a).lerp(new THREE.Color(b), f).getHex();

// junta as peças pintadas por vértice de um grupo numa geometria só, na posição de agora
function assar(raiz, base, filtro) {
  base.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(base.matrixWorld).invert(), M = new THREE.Matrix4(), N = new THREE.Matrix3(), v = new THREE.Vector3();
  const pos = [], nor = [], cor = [];
  raiz.traverse(o => {
    if (!o.isMesh || !o.visible || (filtro && !filtro(o))) return;
    M.multiplyMatrices(inv, o.matrixWorld); N.getNormalMatrix(M);
    const P = o.geometry.attributes.position, Nn = o.geometry.attributes.normal, C = o.geometry.attributes.color;
    for (let k = 0; k < P.count; k++) {
      v.fromBufferAttribute(P, k).applyMatrix4(M); pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(Nn, k).applyMatrix3(N).normalize(); nor.push(v.x, v.y, v.z);
      cor.push(C.getX(k), C.getY(k), C.getZ(k));
    }
  });
  const bg = new THREE.BufferGeometry();
  bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  bg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  bg.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  bg.computeBoundingSphere(); return bg;
}
class Pessoa {
  // o: { camisa, calca, pele, cabelo, gravata, carga, estilo, terno, capacete }
  constructor(o) {
    const g = this.g = new THREE.Group();
    this.o = o;
    const estilo = this.estilo = o.estilo ?? (o.fem === true ? [1, 2, 5][SEQ_PESSOA++ % 3] : o.fem === false ? [0, 3, 4][SEQ_PESSOA++ % 3] : SEQ_PESSOA++ % 6);
    this.terno = o.terno ?? !!o.gravata;
    const peca = (geo, x, y, z, pai) => { const me = new THREE.Mesh(geo, MAT_PESSOA); me.position.set(x, y, z); me.castShadow = true; pai.add(me); return me; };
    const C = this.corpo = new THREE.Group(); g.add(C);
    // pernas: coxa + canela (com joelho) e sapato
    const sapato = this.terno ? 0x1a1614 : [0x1d1d1d, 0x5a3a22, 0xeeeeee, 0x30363f][Math.floor(Math.random() * 4)];
    const coxa = pecaP('coxa' + o.calca, cx => { cx(0.18, 0.42, 0.21, o.calca, 0, -0.21, 0); });
    const canela = pecaP('can' + o.calca + '_' + sapato, cx => {
      cx(0.17, 0.36, 0.2, o.calca, 0, -0.18, 0);
      cx(0.19, 0.08, 0.3, sapato, 0, -0.35, 0.05);
      cx(0.2, 0.025, 0.31, corTom(sapato, sapato === 0xeeeeee ? -0.25 : 0.12), 0, -0.395, 0.05);
    });
    this.pE = new THREE.Group(); this.pE.position.set(-0.11, 0.82, 0); C.add(this.pE);
    this.pD = new THREE.Group(); this.pD.position.set(0.11, 0.82, 0); C.add(this.pD);
    this.jE = new THREE.Group(); this.jD = new THREE.Group();
    [[this.pE, this.jE], [this.pD, this.jD]].forEach(([p, j]) => { peca(coxa, 0, 0, 0, p); j.position.y = -0.41; p.add(j); peca(canela, 0, 0, 0, j); });
    // tronco (gira e inclina na cintura): terno com lapela ou camisa
    const T = this.tronco = new THREE.Group(); T.position.y = 0.85; C.add(T);
    this.mTronco = peca(this.geoTronco(o.camisa, o.gravata), 0, 0, 0, T);
    // braços: ombro + cotovelo
    this.bE = new THREE.Group(); this.bE.position.set(-0.32, 0.55, 0); T.add(this.bE);
    this.bD = new THREE.Group(); this.bD.position.set(0.32, 0.55, 0); T.add(this.bD);
    this.cE = new THREE.Group(); this.cD = new THREE.Group();
    this.mBraco = []; this.mAnte = [];
    [[this.bE, this.cE], [this.bD, this.cD]].forEach(([b, c]) => {
      this.mBraco.push(peca(this.geoBraco(o.camisa), 0, 0, 0, b));
      c.position.y = -0.29; b.add(c);
      this.mAnte.push(peca(this.geoAnte(o.camisa), 0, 0, 0, c));
    });
    // cabeça (vira e balança um pouco)
    const K = this.cabeca = new THREE.Group(); K.position.y = 0.72; K.scale.setScalar(0.84); T.add(K);
    peca(this.geoCabeca(), 0, 0, 0, K);
    // o que ele carrega (pasta, maleta ou prancheta)
    const tipo = o.carga;
    const geoC = pecaP('carga' + tipo, cx => {
      if (tipo === 'maleta') { cx(0.42, 0.3, 0.12, 0x4a2d1c, 0, 0, 0); cx(0.43, 0.03, 0.125, 0x6b4329, 0, 0.06, 0); cx(0.06, 0.04, 0.13, 0xd8b45a, 0, 0.1, 0); cx(0.16, 0.04, 0.04, 0x2b1a10, 0, 0.17, 0); }
      else if (tipo === 'prancheta') { cx(0.28, 0.36, 0.03, 0x8a5a3a, 0, 0, 0); cx(0.22, 0.27, 0.01, 0xffffff, 0, -0.02, 0.016); cx(0.1, 0.04, 0.02, 0x9aa3ad, 0, 0.17, 0.02); for (let k = 0; k < 4; k++) cx(0.15, 0.012, 0.005, 0x7a8592, 0, 0.06 - k * 0.05, 0.022); }
      else { cx(0.36, 0.1, 0.28, 0xe9d8a6, 0, 0, 0); cx(0.34, 0.012, 0.26, 0xffffff, 0, 0.055, 0); cx(0.1, 0.02, 0.01, 0x7d1d35, 0.08, 0.02, 0.142); }
    });
    this.carga = peca(geoC, 0, 1.06, 0.38, C);
    if (tipo === 'prancheta') this.carga.rotation.x = -0.5;
    this.carga.visible = false;
    this.fase = Math.random() * 6; this.t = Math.random() * 20; this.semente = Math.random() * 10;
    C.scale.setScalar(0.95 + Math.random() * 0.1);
    cena.add(g);
    if (window.LEVE) LEVE.nasce(this); // 2.9
    // 1.1: na qualidade Média/Ultra, troca pelo boneco 3D (js/visual.js)
    if (typeof VISUAL !== 'undefined') VISUAL.vestir(this);
  }
  // peito, barriga, ombros, gola, gravata e lapelas
  geoTronco(cam, grav) {
    const ter = this.terno;
    return pecaP('tr' + cam + '_' + grav + '_' + ter, cx => {
      const esc = corTom(cam, -0.07);
      if (ter) {
        cx(0.5, 0.36, 0.28, cam, 0, 0.36, 0);           // peito
        cx(0.48, 0.22, 0.27, cam, 0, 0.1, 0);           // barriga
        cx(0.5, 0.06, 0.285, esc, 0, -0.01, 0);         // barra do paletó
        cx(0.56, 0.07, 0.27, cam, 0, 0.53, 0);          // ombros
        // camisa branca em V, gravata e lapelas
        cx(0.16, 0.06, 0.02, 0xffffff, 0, 0.52, 0.135); cx(0.12, 0.06, 0.02, 0xffffff, 0, 0.46, 0.136); cx(0.08, 0.06, 0.02, 0xfafafa, 0, 0.4, 0.137); cx(0.05, 0.05, 0.02, 0xf2f2f2, 0, 0.35, 0.138);
        if (grav) { cx(0.06, 0.05, 0.025, grav, 0, 0.525, 0.15); cx(0.05, 0.2, 0.02, grav, 0, 0.41, 0.148); cx(0.035, 0.04, 0.02, grav, 0, 0.3, 0.146, 0, 0, 0.78); }
        cx(0.065, 0.27, 0.016, esc, -0.075, 0.43, 0.146, 0, 0, -0.36); cx(0.065, 0.27, 0.016, esc, 0.075, 0.43, 0.146, 0, 0, 0.36);
        cx(0.03, 0.03, 0.012, corTom(cam, -0.15), 0, 0.22, 0.145); cx(0.03, 0.03, 0.012, corTom(cam, -0.15), 0, 0.13, 0.145); // botões
        cx(0.08, 0.035, 0.012, grav === 0xe9b53a ? 0xe9b53a : 0xffffff, 0.15, 0.4, 0.145); // lenço no bolso
        cx(0.1, 0.012, 0.01, esc, 0.15, 0.38, 0.146); cx(0.1, 0.012, 0.01, esc, -0.15, 0.12, 0.146); cx(0.1, 0.012, 0.01, esc, 0.15, 0.12, 0.146); // bolsos
      } else {
        cx(0.5, 0.62, 0.28, cam, 0, 0.28, 0);
        cx(0.24, 0.05, 0.3, corTom(cam, 0.08), 0, 0.57, 0);           // gola
        cx(0.03, 0.22, 0.01, esc, 0, 0.44, 0.141);                     // carcela
        if (grav) { cx(0.06, 0.05, 0.025, grav, 0, 0.53, 0.15); cx(0.05, 0.22, 0.02, grav, 0, 0.4, 0.148); }
        cx(0.51, 0.06, 0.29, 0x2a2420, 0, 0.0, 0); cx(0.06, 0.05, 0.02, 0xbfa15a, 0, 0.0, 0.146); // cinto
      }
    });
  }
  geoBraco(cam) { return pecaP('br' + cam, cx => { cx(0.15, 0.3, 0.17, cam, 0, -0.14, 0); cx(0.155, 0.06, 0.175, cam, 0, -0.01, 0); }); }
  geoAnte(cam) {
    const pele = this.o.pele, ter = this.terno;
    return pecaP('an' + cam + '_' + pele + '_' + ter, cx => {
      cx(0.14, 0.24, 0.16, cam, 0, -0.12, 0);
      if (ter) cx(0.13, 0.04, 0.15, 0xffffff, 0, -0.25, 0);
      cx(0.11, 0.11, 0.12, pele, 0, -0.32, 0.005);
      cx(0.035, 0.06, 0.04, pele, 0.045, -0.3, 0.06);
    });
  }
  // cabeça arredondada, rosto e cabelo
  geoCabeca() {
    const o = this.o, pe = o.pele, cab = o.cabelo, es = this.estilo, cap = o.capacete;
    return pecaP('cb' + pe + '_' + cab + '_' + es + '_' + !!cap, cx => {
      cx(0.14, 0.09, 0.14, pe, 0, -0.1, 0);                  // pescoço
      cx(0.34, 0.3, 0.3, pe, 0, 0.05, 0); cx(0.3, 0.34, 0.3, pe, 0, 0.05, 0); cx(0.3, 0.3, 0.33, pe, 0, 0.05, 0); // cabeça com cantos chanfrados
      cx(0.24, 0.05, 0.28, corTom(pe, -0.04), 0, -0.115, 0);  // queixo
      cx(0.045, 0.09, 0.08, pe, -0.18, 0.05, 0); cx(0.045, 0.09, 0.08, pe, 0.18, 0.05, 0); // orelhas
      cx(0.02, 0.05, 0.04, corTom(pe, -0.1), -0.2, 0.05, 0); cx(0.02, 0.05, 0.04, corTom(pe, -0.1), 0.2, 0.05, 0);
      const fem = es === 1 || es === 2 || es === 5;
      [-1, 1].forEach(s => {
        const x = 0.072 * s;
        cx(0.062, 0.04, 0.01, 0xf4f1ec, x, 0.072, 0.166);               // olho
        cx(0.034, 0.04, 0.012, 0x3a2516, x - 0.006 * s, 0.07, 0.17);     // íris
        cx(0.016, 0.022, 0.012, 0x0d0907, x - 0.006 * s, 0.07, 0.173);   // pupila
        cx(0.085, 0.02, 0.012, cab, x, 0.13 + (fem ? 0.005 : 0), 0.168, 0, 0, -0.12 * s); // sobrancelha
        if (fem) cx(0.07, 0.01, 0.012, 0x1a1210, x + 0.004 * s, 0.096, 0.169, 0, 0, -0.12 * s); // cílios
        cx(0.05, 0.028, 0.008, corMix(pe, 0xd9867a, 0.1), 0.115 * s, 0.0, 0.164); // maçã do rosto
      });
      cx(0.05, 0.07, 0.04, corTom(pe, -0.05), 0, 0.02, 0.17);             // nariz
      cx(0.03, 0.02, 0.03, corTom(pe, 0.04), 0, 0.045, 0.185);
      cx(0.07, 0.014, 0.01, corMix(pe, 0x8a3b3b, 0.55), 0, -0.048, 0.166); // boca
      if (cap) { // capacete de obra
        cx(0.38, 0.14, 0.36, cab, 0, 0.23, 0); cx(0.32, 0.06, 0.3, cab, 0, 0.31, 0); cx(0.4, 0.025, 0.46, cab, 0, 0.17, 0.04); cx(0.06, 0.06, 0.36, corTom(cab, 0.08), 0, 0.3, 0);
        return;
      }
      const lado = corTom(cab, -0.04);
      if (es === 3) { // careca, com laterais e barba curta
        cx(0.05, 0.14, 0.28, cab, -0.17, 0.1, -0.02); cx(0.05, 0.14, 0.28, cab, 0.17, 0.1, -0.02); cx(0.32, 0.14, 0.05, cab, 0, 0.1, -0.155);
        cx(0.26, 0.04, 0.02, lado, 0, -0.09, 0.158); cx(0.03, 0.12, 0.02, lado, -0.15, -0.03, 0.13); cx(0.03, 0.12, 0.02, lado, 0.15, -0.03, 0.13);
      } else if (es === 4) { // black power
        cx(0.44, 0.24, 0.42, cab, 0, 0.27, -0.02); cx(0.4, 0.3, 0.12, cab, 0, 0.1, -0.17); cx(0.08, 0.2, 0.36, cab, -0.2, 0.15, -0.02); cx(0.08, 0.2, 0.36, cab, 0.2, 0.15, -0.02); cx(0.36, 0.06, 0.36, lado, 0, 0.4, -0.02);
      } else {
        cx(0.36, 0.11, 0.34, cab, 0, 0.255, -0.01);                       // topo
        cx(0.05, 0.16, 0.3, cab, -0.175, 0.14, -0.02); cx(0.05, 0.16, 0.3, cab, 0.175, 0.14, -0.02); // laterais
        cx(0.34, 0.2, 0.06, cab, 0, 0.15, -0.16);                         // nuca
        if (es === 0) { cx(0.24, 0.07, 0.06, cab, 0.05, 0.2, 0.15, 0, 0, -0.12); cx(0.1, 0.05, 0.06, lado, -0.11, 0.2, 0.15); cx(0.01, 0.06, 0.3, lado, -0.07, 0.31, 0); } // franja de lado e risca
        else if (es === 1) { cx(0.38, 0.5, 0.1, cab, 0, -0.06, -0.16); cx(0.06, 0.4, 0.26, cab, -0.19, 0.02, -0.02); cx(0.06, 0.4, 0.26, cab, 0.19, 0.02, -0.02); cx(0.32, 0.07, 0.06, cab, 0, 0.2, 0.15); cx(0.09, 0.1, 0.05, cab, -0.12, 0.15, 0.155); } // longo com franja
        else if (es === 2) { cx(0.34, 0.07, 0.06, cab, 0, 0.21, 0.15); cx(0.2, 0.18, 0.16, cab, 0, 0.27, -0.22); cx(0.12, 0.04, 0.1, corTom(cab, 0.1), 0, 0.37, -0.22); } // coque
        else if (es === 5) { cx(0.3, 0.07, 0.06, cab, 0, 0.2, 0.15); cx(0.16, 0.14, 0.14, cab, 0, 0.18, -0.22); cx(0.12, 0.34, 0.1, cab, 0, -0.02, -0.26); cx(0.13, 0.05, 0.11, 0x7d1d35, 0, 0.11, -0.25); } // rabo de cavalo
      }
    });
  }
  roupa(camisa, gravata) {
    this.o.camisa = camisa; if (gravata) this.o.gravata = gravata;
    if (this.M) { VISUAL.recolorir(this); return; }
    this.mTronco.geometry = this.geoTronco(camisa, this.o.gravata);
    this.mBraco.forEach(m => { m.geometry = this.geoBraco(camisa); });
    this.mAnte.forEach(m => { m.geometry = this.geoAnte(camisa); });
    this.refazer();
  }
  remover() { if (window.LEVE) LEVE.sai(this); if (typeof VISUAL !== 'undefined') VISUAL.largar(this); cena.remove(this.g); if (this.est) this.est.geometry.dispose(); if (this.meioG) Object.values(this.meioG).forEach(g => g.dispose()); }
  // "estátua": de longe, quem está parado (sentado ou em pé) vira uma peça só (1 desenho em vez de 11)
  estatua(on) {
    if (this.M) { this._e = on; VISUAL.congelar(this, on); return; } // boneco 3D: de longe só para de se mexer
    if (on === this._e) return;
    if (on && !this.est) {
      this.est = new THREE.Mesh(assar(this.corpo, this.g, o => o !== this.carga || this.carga.visible), MAT_PESSOA);
      this.est.castShadow = false; this.est.receiveShadow = true; this.g.add(this.est);
    }
    this._e = on;
    this.corpo.visible = !on; if (this.est) this.est.visible = on;
  }
  // de longe, quem anda junta tronco, braços e cabeça numa peça só (as pernas continuam andando)
  meio(on) {
    if (this.M) return;
    const cv = this.carga.visible;
    if (on === this._m && (!on || this._mc === cv)) return;
    this._m = on; this._mc = cv;
    if (on) {
      this.meioG = this.meioG || {};
      if (!this.meioG[cv]) this.meioG[cv] = assar(this.tronco, this.corpo);
      if (!this.mMeio) { this.mMeio = new THREE.Mesh(this.meioG[cv], MAT_PESSOA); this.mMeio.receiveShadow = true; this.corpo.add(this.mMeio); }
      else this.mMeio.geometry = this.meioG[cv];
      this.mMeio.castShadow = !!this._s;
    }
    this.tronco.visible = !on; if (this.mMeio) this.mMeio.visible = on;
  }
  // a estátua fica velha quando a roupa ou o que carrega muda
  refazer() { this._pronta = false; if (this.meioG) { Object.values(this.meioG).forEach(g => g.dispose()); this.meioG = null; const m = this._m; this._m = undefined; if (m) this.meio(true); } if (this.est) { this.g.remove(this.est); this.est.geometry.dispose(); this.est = null; } const e = this._e; this._e = undefined; if (e) this.estatua(true); }
  // liga/desliga a sombra (quem está sentado não precisa: fica mais leve)
  sombra(on) { if (this._s === on) return; this._s = on; this.g.traverse(o => { if (o.isMesh) o.castShadow = on; }); }
  // poses: sentado, digitar, martelar, andar e parado
  pose(tipo, dt) {
    // 2.9: o corpo só se mexe no último passo do quadro (com o tempo de todos os passos) e se estiver na tela
    if (window.LEVE) { this._dt = Math.min(2, (this._dt || 0) + dt); if (!LEVE.posar || (this._fora && (!this.M || this.M.tipo === tipo))) return; dt = this._dt; this._dt = 0; }
    if (this.M && VISUAL.pose(this, tipo, dt)) return;
    this.fase += dt * 8.4; this.t += dt;
    const s = Math.sin(this.fase), c = Math.cos(this.fase), C = this.corpo, T = this.tronco, K = this.cabeca;
    const resp = Math.sin(this.t * 1.7 + this.semente) * 0.012; // respiração
    if (tipo === 'sentado' || tipo === 'digitar') {
      C.position.y = -0.37; C.rotation.z = 0;
      this.pE.rotation.x = this.pD.rotation.x = -1.5; this.jE.rotation.x = this.jD.rotation.x = 1.45;
      T.rotation.set(0.1, 0, 0); T.position.y = 0.85 + resp * 0.4;
      if (tipo === 'digitar') {
        const d = this.t * 15;
        this.bE.rotation.x = -0.8 + Math.sin(d) * 0.05; this.bD.rotation.x = -0.8 - Math.sin(d * 1.13) * 0.05;
        this.cE.rotation.x = -0.85 + Math.max(0, Math.sin(d * 1.7)) * 0.12; this.cD.rotation.x = -0.85 + Math.max(0, Math.sin(d * 1.9 + 1)) * 0.12;
        K.rotation.set(0.12 + Math.sin(this.t * 0.9) * 0.03, Math.sin(this.t * 0.5 + this.semente) * 0.08, 0);
      } else {
        this.bE.rotation.x = this.bD.rotation.x = -0.35; this.cE.rotation.x = this.cD.rotation.x = -0.75;
        K.rotation.set(0, Math.sin(this.t * 0.35 + this.semente) * 0.3, 0);
      }
      this.bE.rotation.z = this.bD.rotation.z = 0;
      return;
    }
    if (tipo === 'martelar') {
      C.position.y = 0; C.rotation.z = 0; this.pE.rotation.x = -0.15; this.pD.rotation.x = 0.1; this.jE.rotation.x = 0.25; this.jD.rotation.x = 0.1;
      const m = Math.sin(this.fase * 1.4);
      T.rotation.set(0.18 + m * 0.06, 0.1, 0); T.position.y = 0.85;
      this.bE.rotation.x = -0.6; this.cE.rotation.x = -0.6;
      this.bD.rotation.x = -1.9 + m * 0.7; this.cD.rotation.x = -0.6 - m * 0.35;
      K.rotation.set(0.25, 0, 0); this.bE.rotation.z = this.bD.rotation.z = 0;
      return;
    }
    const carrega = this.carga.visible;
    if (tipo === 'andar') {
      // passo: coxa vai e volta, o joelho dobra quando a perna volta para a frente
      C.position.y = Math.abs(c) * 0.05 - 0.012;
      C.rotation.z = c * 0.025;
      this.pE.rotation.x = s * 0.55; this.pD.rotation.x = -s * 0.55;
      this.jE.rotation.x = 0.08 + Math.max(0, -c) * 0.85; this.jD.rotation.x = 0.08 + Math.max(0, c) * 0.85;
      T.rotation.set(0.05, s * 0.09, 0); T.position.y = 0.85;
      K.rotation.set(-0.03, -s * 0.07, 0);
      if (!carrega) {
        this.bE.rotation.x = -s * 0.5; this.bD.rotation.x = s * 0.5;
        this.cE.rotation.x = -0.2 - Math.max(0, -s) * 0.35; this.cD.rotation.x = -0.2 - Math.max(0, s) * 0.35;
        this.bE.rotation.z = -0.06; this.bD.rotation.z = 0.06;
      }
    } else {
      C.position.y = 0; C.rotation.z = Math.sin(this.t * 0.6 + this.semente) * 0.012;
      this.pE.rotation.x = this.pD.rotation.x = 0; this.jE.rotation.x = this.jD.rotation.x = 0.02;
      T.rotation.set(0, 0, 0); T.position.y = 0.85 + resp;
      // de vez em quando olha para os lados
      const olha = Math.sin(this.t * 0.31 + this.semente) > 0.6 ? Math.sin(this.t * 0.9 + this.semente) * 0.45 : 0;
      K.rotation.y += (olha - K.rotation.y) * Math.min(1, dt * 3); K.rotation.x = 0; K.rotation.z = 0;
      if (!carrega) { this.bE.rotation.x = this.bD.rotation.x = 0.02 + resp; this.cE.rotation.x = this.cD.rotation.x = -0.12; this.bE.rotation.z = -0.05; this.bD.rotation.z = 0.05; }
    }
    if (carrega) { this.bE.rotation.set(-0.35, 0, 0.12); this.bD.rotation.set(-0.35, 0, -0.12); this.cE.rotation.x = this.cD.rotation.x = -1.15; }
  }
}

// Anda por uma fila de pontos {x, z, y?}. Cada ponto pode ter uma espera (w) e uma ação (fn) ao chegar.
// Se o ponto só muda de altura (mesmo x e z), a pessoa sobe ou desce de elevador.
class Agente {
  constructor(p, x, z, vel, y = 0) {
    this.p = p; this.x = x; this.z = z; this.y = y; this.vel = vel;
    this.fila = []; this.espera = 0; this.parado = 'parado'; this.subindo = false;
    p.g.position.set(x, y, z);
  }
  ir(pontos) { this.fila.push(...pontos); }
  livre() { return !this.fila.length && this.espera <= 0; }
  passo(dt) {
    const p = this.p;
    this.subindo = false;
    if (this.espera > 0) { this.espera -= dt; p.pose('parado', dt); return; }
    const a = this.fila[0];
    if (!a) { p.pose(this.parado, dt); return; }
    const ty = a.y === undefined ? this.y : a.y;
    const dx = a.x - this.x, dz = a.z - this.z, d = Math.hypot(dx, dz), st = this.vel * dt;
    if (d < 0.001 && Math.abs(ty - this.y) > 0.001) {
      // elevador
      const sv = VEL_ELEV * dt, dy = ty - this.y;
      this.subindo = true;
      if (Math.abs(dy) <= sv) { this.y = ty; this.fila.shift(); if (a.w) this.espera = a.w; if (a.fn) a.fn(); }
      else this.y += Math.sign(dy) * sv;
      p.g.position.set(this.x, this.y, this.z); p.pose('parado', dt); return;
    }
    if (d <= st) {
      this.x = a.x; this.z = a.z; this.y = ty; this.fila.shift();
      if (a.w) this.espera = a.w;
      if (a.fn) a.fn();
    } else {
      this.x += dx / d * st; this.z += dz / d * st; this.y += (ty - this.y) * (st / d);
      const alvo = Math.atan2(dx, dz); let dif = alvo - p.g.rotation.y;
      dif = Math.atan2(Math.sin(dif), Math.cos(dif));
      p.g.rotation.y += dif * Math.min(1, dt * 10);
    }
    p.g.position.set(this.x, this.y, this.z);
    p.pose(d > st ? (this.vel > 4.6 && p.M ? 'correr' : 'andar') : 'parado', d > st ? dt * Math.max(0.8, Math.min(1.6, this.vel / 1.8)) : dt);
  }
  olhar(x, z) { this.p.g.rotation.y = Math.atan2(x - this.x, z - this.z); }
}
