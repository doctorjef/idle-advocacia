// Idle Advocacia 1.1 — visual elegante: bonecos 3D baixados (Quaternius, licença CC0; ver modelos/CREDITOS.txt).
// Carrega depois de pessoas.js. Na qualidade Baixa (ou se o carregador faltar) o jogo continua com os bonecos
// feitos em código. Os bonecos nascem com o corpo feito em código e trocam pelo modelo assim que ele chega.
// Cada boneco vira UMA peça só (as partes do modelo são juntadas e pintadas por vértice): 1 desenho por pessoa.
const VISUAL = (() => {
  const ativo = typeof THREE.GLTFLoader === 'function' && !!(THREE.SkeletonUtils && THREE.SkeletonUtils.clone) && OPC.q !== 'baixa';
  const ARQ = ['advogado-terno', 'advogada-blazer', 'advogada-vestido', 'estagiario', 'cliente-mulher', 'cliente-homem'];
  const ALTURA = 1.78;
  const MOD = {};                       // nome -> { cena, geo, cat (categoria por vértice), base (cor original), clips, esc }
  const ESPERA = new Set();             // pessoas criadas antes de os modelos chegarem
  const MAT = new THREE.MeshLambertMaterial({ vertexColors: true, skinning: true });
  const CORES = {};                     // cache das cores por modelo + roupa
  let pronto = false;
  const POSE = { andar: 'Walk', parado: 'Idle', sentado: 'Sitting', digitar: 'Sitting', martelar: 'Idle', correr: 'Run', palmas: 'Clapping' };

  // categoria de cada parte do modelo, pelo nome do material
  // roupa = cor da camisa/terno que o jogo pede; roupa2 = a mesma, um tom mais clara; camisa = camisa branca por baixo
  const CAT = {
    'advogado-terno': { Shirt: 'roupa', Pants: 'roupaCalca', Skin: 'pele', Hair: 'cabelo', Details: 'camisa', TieTexture: 'camisa' },
    'advogada-blazer': { Shirt: 'camisa', LightJacket: 'roupa2', Jacket: 'roupa', Pants: 'calca', Skin: 'pele', HairBase: 'cabelo', Hair: 'cabelo', Eyebrows: 'cabelo', Shoes: 'sapato' },
    'advogada-vestido': { Dress: 'roupa', Skin: 'pele', Hair: 'cabelo', Shoes: 'sapato' },
    'estagiario': { Shirt: 'roupa', Pants: 'calca', Skin: 'pele', Hair: 'cabelo' },
    'cliente-mulher': { Shirt: 'roupa', Pants: 'calca', Skin: 'pele', HairBase: 'cabelo', Hair: 'cabelo', Shoes: 'sapato' },
    'cliente-homem': { Shirt2: 'roupa2', Shirt: 'roupa', Pants: 'calca', Skin: 'pele', Hair2: 'cabelo', Hair: 'cabelo', Shoes: 'sapato' },
  };
  const NCAT = ['outro', 'roupa', 'roupa2', 'roupaCalca', 'calca', 'pele', 'cabelo', 'camisa', 'gravata', 'sapato'];

  // junta as partes (uma por material) numa geometria só, guardando a categoria e a cor original de cada vértice
  function juntar(nome, gl) {
    const partes = [];
    gl.scene.traverse(o => { if (o.isSkinnedMesh) partes.push(o); });
    if (!partes.length) return null;
    const pos = [], nor = [], si = [], sw = [], cat = [], base = [], idx = [];
    let n0 = 0;
    partes.forEach(m => {
      const g = m.geometry, A = g.attributes, cn = (CAT[nome][m.material.name] || 'outro'), ci = NCAT.indexOf(cn), c = m.material.color;
      for (let k = 0; k < A.position.count; k++) {
        pos.push(A.position.getX(k), A.position.getY(k), A.position.getZ(k));
        nor.push(A.normal.getX(k), A.normal.getY(k), A.normal.getZ(k));
        si.push(A.skinIndex.getX(k), A.skinIndex.getY(k), A.skinIndex.getZ(k), A.skinIndex.getW(k));
        sw.push(A.skinWeight.getX(k), A.skinWeight.getY(k), A.skinWeight.getZ(k), A.skinWeight.getW(k));
        cat.push(ci); base.push(c.r, c.g, c.b);
      }
      if (g.index) for (let k = 0; k < g.index.count; k++) idx.push(g.index.getX(k) + n0);
      else for (let k = 0; k < A.position.count; k++) idx.push(k + n0);
      n0 += A.position.count;
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
    geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    geo.setIndex(idx); geo.computeBoundingSphere();
    // troca as partes por uma malha só, presa ao mesmo esqueleto
    const p0 = partes[0], unica = new THREE.SkinnedMesh(geo, MAT);
    unica.name = 'corpo3d';
    p0.parent.add(unica); unica.bind(p0.skeleton, p0.bindMatrix);
    partes.forEach(m => { m.parent.remove(m); m.geometry.dispose(); });
    const caixa = new THREE.Box3().setFromObject(gl.scene);
    return { cena: gl.scene, geo, cat, base, clips: gl.animations, esc: ALTURA / Math.max(0.1, caixa.max.y - caixa.min.y) };
  }

  const lin = h => new THREE.Color(h).convertSRGBToLinear();
  // 2.6: onde ficam o tronco, o pescoço e o alto da cabeça de um modelo (medido uma vez, no boneco parado)
  function medidas(M) {
    if (M.med) return M.med;
    const P = M.geo.attributes.position, cx = { roupa: [], cabelo: [] };
    for (let k = 0; k < P.count; k++) { const n = NCAT[M.cat[k]], q = n === 'roupa2' ? 'roupa' : n; if (cx[q]) cx[q].push([P.getX(k), P.getY(k), P.getZ(k)]); }
    const lim = (l, e) => { let a = Infinity, b = -Infinity; l.forEach(v => { a = Math.min(a, v[e]); b = Math.max(b, v[e]); }); return [a, b]; };
    const eixo = [0, 1, 2].map(e => { const t = lim(cx.roupa.concat(cx.cabelo), e); return t[1] - t[0]; });
    // o eixo da altura é o que separa melhor o cabelo da roupa
    const med = (l, e) => l.reduce((a, v) => a + v[e], 0) / Math.max(1, l.length), dif = [0, 1, 2].map(e => (med(cx.cabelo, e) - med(cx.roupa, e)) / (eixo[e] || 1)), alt = dif.reduce((a, v, e) => Math.abs(v) > Math.abs(dif[a]) ? e : a, 0), sg = Math.sign(dif[alt]) || 1;
    const outros = [0, 1, 2].filter(e => e !== alt), lar = eixo[outros[0]] > eixo[outros[1]] ? outros[0] : outros[1];
    const ra = lim(cx.roupa, alt), rl = lim(cx.roupa, lar), ca = lim(cx.cabelo, alt), meio = (rl[0] + rl[1]) / 2, meia = (rl[1] - rl[0]) / 2;
    const get = [k => P.getX(k), k => P.getY(k), k => P.getZ(k)];
    const alto = (k, l) => { const f = (get[alt](k) - l[0]) / (l[1] - l[0] || 1); return sg > 0 ? f : 1 - f; };
    return (M.med = (k, n, col, cac, boi) => {
      if (n === 'roupa' || n === 'roupa2') { const d = Math.abs(get[lar](k) - meio) / meia; if (cac && alto(k, ra) > 0.86 && d < 0.32) return cac; if (col && d < 0.4) return col; }
      else if (n === 'cabelo' && boi && alto(k, ca) > 0.55) return boi;
      return null;
    });
  }
  // pinta os vértices de um modelo com as cores da pessoa (cache: quem veste igual usa a mesma peça)
  function geoCores(nome, o) {
    const M = MOD[nome];
    const chave = nome + '|' + [o.camisa, o.calca, o.pele, o.cabelo, o.gravata, o.colete, o.cachecol, o.boina].join(',');
    if (CORES[chave]) return CORES[chave];
    const terno = !!(o.gravata || o.terno), roupa = lin(o.camisa ?? 0x2a2f38);
    if (terno) roupa.offsetHSL(0, -0.12, -0.015); // ternos um pouco mais sóbrios (a cor do cargo continua reconhecível)
    const tab = {
      roupa, roupa2: roupa.clone().offsetHSL(0, 0, 0.05), roupaCalca: terno ? roupa.clone().offsetHSL(0, 0, -0.02) : lin(o.calca ?? 0x2a2f38),
      calca: lin(o.calca ?? 0x2a2f38), pele: lin(o.pele ?? 0xd9a888), cabelo: lin(o.cabelo ?? 0x3a2a1e),
      camisa: lin(0xf3f0e8), gravata: lin(o.gravata ?? 0x6a1c30), sapato: lin(terno ? 0x17130f : 0x2b2622),
    };
    const cor = new Float32Array(M.cat.length * 3);
    // 2.6: colete (só o tronco), cachecol (em volta do pescoço) e boina (alto da cabeça): pintura, sem peça a mais
    const ext = o.colete || o.cachecol || o.boina ? medidas(M) : null, cCol = o.colete && lin(o.colete), cCac = o.cachecol && lin(o.cachecol), cBoi = o.boina && lin(o.boina);
    for (let k = 0; k < M.cat.length; k++) {
      let c = tab[NCAT[M.cat[k]]];
      if (ext) c = ext(k, NCAT[M.cat[k]], cCol, cCac, cBoi) || c;
      if (c) { cor[k * 3] = c.r; cor[k * 3 + 1] = c.g; cor[k * 3 + 2] = c.b; }
      else { cor[k * 3] = M.base[k * 3]; cor[k * 3 + 1] = M.base[k * 3 + 1]; cor[k * 3 + 2] = M.base[k * 3 + 2]; }
    }
    const g = new THREE.BufferGeometry();
    ['position', 'normal', 'skinIndex', 'skinWeight'].forEach(a => g.setAttribute(a, M.geo.attributes[a]));
    g.setIndex(M.geo.index); g.setAttribute('color', new THREE.BufferAttribute(cor, 3));
    g.boundingSphere = M.geo.boundingSphere;
    g.userData.chave = chave; return (CORES[chave] = g);
  }

  // 2.9: roupas que ninguém mais usa saem da memória (ficam as 24 últimas, para quem chegar vestido igual)
  const SEM_USO = [];
  function usar(g) { const u = g.userData; u.uso = (u.uso || 0) + 1; if (u.uso === 1) { const k = SEM_USO.indexOf(g); if (k >= 0) SEM_USO.splice(k, 1); } }
  function largarCor(g) {
    const u = g.userData; u.uso = (u.uso || 1) - 1; if (u.uso > 0) return;
    SEM_USO.push(g);
    if (SEM_USO.length > 24) {
      const v = SEM_USO.shift(); delete CORES[v.userData.chave];
      // o formato do corpo é o mesmo para todos: só as cores são apagadas
      ['position', 'normal', 'skinIndex', 'skinWeight'].forEach(a => v.deleteAttribute(a)); v.setIndex(null); v.dispose();
    }
  }

  // qual modelo combina com a pessoa (o jogo só passa cores e se usa terno)
  let alterna = 0;
  function escolher(p) {
    const o = p.o, fem = [1, 2, 5].includes(p.estilo), terno = !!(p.terno || o.gravata);
    if (fem) return terno ? (o.carga === 'maleta' || alterna++ % 2 ? 'advogada-blazer' : 'advogada-vestido') : 'cliente-mulher';
    if (terno) return 'advogado-terno';
    return o.carga === 'pasta' || alterna++ % 2 ? 'estagiario' : 'cliente-homem';
  }

  const acharOsso = (raiz, re) => { let b = null; raiz.traverse(o => { if (!b && o.isBone && re.test(o.name)) b = o; }); return b; };
  const V = new THREE.Vector3();

  // veste a pessoa com o modelo 3D (troca o corpo feito em código)
  function vestir(p) {
    if (!ativo || p.o.capacete || p.M) return;
    if (!pronto) { ESPERA.add(p); return; }
    const nome = escolher(p), M = MOD[nome];
    if (!M) return;
    const raiz = THREE.SkeletonUtils.clone(M.cena);
    let malha = null; raiz.traverse(o => { if (o.isSkinnedMesh) malha = o; });
    malha.geometry = geoCores(nome, p.o); malha.frustumCulled = false;
    malha.castShadow = p._s !== false; malha.receiveShadow = false;
    raiz.scale.multiplyScalar(M.esc * p.corpo.scale.x);
    p.g.add(raiz);
    // esconde o corpo de código (e a "estátua" dele, se existir)
    p.corpo.visible = false; if (p.est) p.est.visible = false; if (p.mMeio) p.mMeio.visible = false;
    // o que ele carrega passa a ir na mão direita
    p.g.add(p.carga); p.carga.rotation.set(0, 0, 0); if (p.o.carga !== 'maleta') p.carga.scale.setScalar(0.75);
    const mix = new THREE.AnimationMixer(raiz), acoes = {};
    M.clips.forEach(c => { acoes[c.name] = mix.clipAction(c); });
    p.M = { nome, raiz, malha, mix, acoes, atual: null, mao: acharOsso(raiz, /^Palm.?R$/i) || acharOsso(raiz, /Hand.?R/i), bracos: [acharOsso(raiz, /^UpperArm.?L$/i), acharOsso(raiz, /^UpperArm.?R$/i), acharOsso(raiz, /^LowerArm.?L$/i), acharOsso(raiz, /^LowerArm.?R$/i)], parado: false };
    p.M.fase = Math.random() * 10; usar(malha.geometry); if (window.LEVE) LEVE.vestiu(p); // 2.9
    tocar(p, 'parado', 0); mix.update(0.0001);
  }

  function tocar(p, tipo, fade = 0.25) {
    const M = p.M, nome = POSE[tipo] || 'Idle', a = M.acoes[nome] || M.acoes.Idle;
    M.tipo = tipo;
    if (!a || M.atual === a) return;
    a.reset(); a.enabled = true; a.setEffectiveWeight(1); a.time = nome === 'Sitting' ? a.getClip().duration * 0.98 : Math.random() * a.getClip().duration;
    if (nome === 'Sitting') { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
    if (M.atual && fade > 0) a.crossFadeFrom(M.atual, fade, false); else if (M.atual) M.atual.stop();
    a.play(); M.atual = a;
  }

  // chamado por Pessoa.pose(): devolve true se o boneco 3D cuidou da pose
  function pose(p, tipo, dt) {
    const M = p.M; if (!M) return false;
    if (M.tipo !== tipo) { tocar(p, tipo, M.parado ? 0 : 0.25); if (M.parado) M.mix.update(0.0001); }
    if (!M.parado) {
      M.mix.update(dt);
    }
    // a carga acompanha a mão direita
    if (p.carga.visible && M.mao) {
      M.mao.getWorldPosition(V); p.g.worldToLocal(V);
      p.carga.position.copy(V);
      const mal = p.o.carga === 'maleta';
      p.carga.position.y -= mal ? 0.2 : 0.1;
      if (mal) p.carga.rotation.set(0, Math.PI / 2, 0); else p.carga.rotation.set(0, 0, Math.PI / 2);
    }
    return true;
  }

  // ---------- carros e helicóptero (modelos baixados, juntados numa peça só pintada por vértice) ----------
  // valem em todas as qualidades (são leves: 1 desenho cada); sem eles, fica o carro feito em código
  const VEIC = {};
  const temLoader = typeof THREE.GLTFLoader === 'function';
  const CORES_VEIC = {
    'carro-sedan': { Blue: 'lataria', Windows: 0x1d2630, Black: 0x141414, Grey: 0x9aa0a8, Headlights: 0xfff3c4, TailLights: 0xb02020 },
    'carro-suv': { White: 'lataria', Windows: 0x1d2630, Black: 0x141414, Grey: 0x9aa0a8, Headlights: 0xfff3c4, TailLights: 0xb02020 },
    'helicoptero': { 'Material.003': 'lataria' },
  };
  // junta as partes, deita o comprimento no eixo x (frente para +x) e põe as rodas no chão
  function juntarVeic(nome, gl, comp) {
    gl.scene.updateMatrixWorld(true);
    const pos = [], nor = [], cat = [], base = [], N = new THREE.Matrix3(), v = new THREE.Vector3();
    let fz = 0, nf = 0;
    gl.scene.traverse(m => {
      if (!m.isMesh) return;
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, P = g.attributes.position, Nn = g.attributes.normal;
      N.getNormalMatrix(m.matrixWorld);
      const regra = CORES_VEIC[nome][m.material.name], c = m.material.color;
      for (let k = 0; k < P.count; k++) {
        v.fromBufferAttribute(P, k).applyMatrix4(m.matrixWorld); pos.push(v.x, v.y, v.z);
        if (m.material.name === 'Headlights') { fz += v.z; nf++; }
        v.fromBufferAttribute(Nn, k).applyMatrix3(N).normalize(); nor.push(v.x, v.y, v.z);
        cat.push(regra === 'lataria' ? 1 : 0);
        const cc = typeof regra === 'number' ? new THREE.Color(regra).convertSRGBToLinear() : c;
        base.push(cc.r, cc.g, cc.b);
      }
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.computeBoundingBox();
    const bb = geo.boundingBox, sz = bb.getSize(new THREE.Vector3()), longoZ = sz.z >= sz.x;
    const frenteZ = nf ? fz / nf > (bb.min.z + bb.max.z) / 2 : true;
    const M = new THREE.Matrix4().makeTranslation(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
    if (longoZ) M.premultiply(new THREE.Matrix4().makeRotationY(frenteZ ? Math.PI / 2 : -Math.PI / 2));
    M.premultiply(new THREE.Matrix4().makeScale(1, 1, 1).multiplyScalar(comp / Math.max(sz.x, sz.z)));
    geo.applyMatrix4(M); geo.computeBoundingSphere();
    return { geo, cat, base, cores: {} };
  }
  function geoVeic(nome, cor) {
    const V = VEIC[nome]; if (!V) return null;
    if (V.cores[cor]) return V.cores[cor];
    const l = new THREE.Color(cor).convertSRGBToLinear(), c = new Float32Array(V.cat.length * 3);
    for (let k = 0; k < V.cat.length; k++) {
      if (V.cat[k]) { c[k * 3] = l.r; c[k * 3 + 1] = l.g; c[k * 3 + 2] = l.b; }
      else { c[k * 3] = V.base[k * 3]; c[k * 3 + 1] = V.base[k * 3 + 1]; c[k * 3 + 2] = V.base[k * 3 + 2]; }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', V.geo.attributes.position); g.setAttribute('normal', V.geo.attributes.normal);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.boundingSphere = V.geo.boundingSphere;
    return (V.cores[cor] = g);
  }
  // carros da avenida (js/jogo.js pergunta aqui antes de usar o carro feito em código)
  let qualCarro = 0;
  function geoCarroTrafego(cor) { return geoVeic(qualCarro++ % 3 ? 'carro-sedan' : 'carro-suv', cor); }

  // ---------- super cliente: chega de carrão (e, com heliponto, às vezes de helicóptero) ----------
  // medidas do jogo (js/jogo.js fica dentro de um bloco; estas são cópias): porta da recepção e elevador
  const PORTA_X = 9.6, ELEV_X = -1.3, ELEV_Z = 5.75;
  const COR_VIP = 0x15171b;
  const MAT_VIP = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: 0x555555 });
  const VIAGENS = [];              // carros e helicópteros em movimento
  const CARROES = new Set();       // todos os carrões e helicópteros que estão na cena (andando ou parados)
  const PARADO_VIP = [];           // onde há carrão parado (os carros da avenida freiam antes)
  const LADO_X = 70;               // de onde o carro vem (e para onde vai)
  const PARADA = () => ({ x: PORTA_X + 1.2, z: 11.55 });
  function novoCarroVip() {
    const geo = geoVeic('carro-suv', COR_VIP);
    if (!geo) return null;
    const g = new THREE.Group(), m = new THREE.Mesh(geo, MAT_VIP); m.castShadow = true; g.add(m);
    if (typeof FX !== 'undefined' && FX.farol) FX.farol(g);
    cena.add(g); CARROES.add(g); return g;
  }
  // trajeto do carro: vem pela faixa de perto da calçada, encosta, espera e vai embora
  function dirigir(g, de, ate, vmax, aoChegar) {
    const v = { g, x: de.x, z: de.z, ate, vmax, vel: vmax, aoChegar };
    g.position.set(de.x, 0, de.z); g.rotation.y = Math.atan2(-(ate.z - de.z), ate.x - de.x);
    VIAGENS.push(v); return v;
  }
  function vipChega(cli, forcar) {
    if (!cli.vip) return;
    const heli = forcar ? forcar === 'heli' : HELI.on && Math.random() < 0.5;
    const fila = cli.ag.fila.slice();     // trajeto original: rua → porta → recepção (com o aviso) → porta → rua
    const dentro = fila.slice(1, 6);       // porta (7,9) → hall → balcão (fn) → hall → porta
    cli.ag.fila.length = 0; cli.p.g.visible = false;
    const seguir = (x, z, y) => { cli.ag.x = x; cli.ag.z = z; if (y !== undefined) cli.ag.y = y; };
    if (heli) return vipDeHelicoptero(cli, dentro, seguir);
    const g = novoCarroVip(); if (!g) { cli.ag.fila.push(...fila); cli.p.g.visible = true; return; }
    const P = PARADA();
    seguir(LADO_X, 12);
    const ida = dirigir(g, { x: LADO_X, z: 12 }, P, 7, () => {
      PARADO_VIP.push(P);
      // desce do carro na calçada e entra
      cli.ag.x = P.x - 0.4; cli.ag.z = 10.35; cli.ag.y = 0; cli.p.g.position.set(cli.ag.x, 0, cli.ag.z); cli.p.g.visible = true;
      cli.ag.ir([{ x: PORTA_X, z: 9.6 }, ...dentro, { x: PORTA_X, z: 9.6 }, { x: P.x - 0.4, z: 10.35, fn: () => {
        // entra no carro e vai embora
        cli.p.g.visible = false;
        PARADO_VIP.splice(PARADO_VIP.indexOf(P), 1);
        const volta = dirigir(g, { x: P.x, z: P.z }, { x: -LADO_X, z: 12 }, 7, () => { cena.remove(g); CARROES.delete(g); cli.fim = true; });
        volta.seguir = seguir; volta.vel = 0.3;
      } }]);
    });
    ida.seguir = seguir; ida.parar = true;
  }

  // 2.3: ao trocar de cidade (filial), o carrão ou o helicóptero do super cliente antigo sai de cena
  function limparVip() { CARROES.forEach(g => cena.remove(g)); CARROES.clear(); VIAGENS.length = 0; PARADO_VIP.length = 0; }

  // ---------- heliponto e helicóptero ----------
  const HELI = { on: false };
  let ROTOR = null;
  function novoHeli() {
    const geo = geoVeic('helicoptero', 0x1f2a3a); if (!geo) return null;
    const g = new THREE.Group(), m = new THREE.Mesh(geo, MAT_VIP); m.castShadow = true; g.add(m);
    // hélice girando (disco translúcido + pás)
    const bb = new THREE.Box3().setFromObject(m), topo = bb.max.y + 0.05;
    const r = new THREE.Group(); r.position.set((bb.min.x + bb.max.x) / 2, topo, 0); g.add(r);
    const pa = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.03, 0.2), new THREE.MeshLambertMaterial({ color: 0x222222 }));
    r.add(pa); const pa2 = pa.clone(); pa2.rotation.y = Math.PI / 2; r.add(pa2);
    const disco = new THREE.Mesh(new THREE.CircleGeometry(3.6, 28), new THREE.MeshBasicMaterial({ color: 0x333333, transparent: true, opacity: 0.12, depthWrite: false }));
    disco.rotation.x = -Math.PI / 2; r.add(disco);
    g.userData.rotor = r;
    cena.add(g); CARROES.add(g); return g;
  }
  function vipDeHelicoptero(cli, dentro, seguir) {
    const g = novoHeli(); if (!g) { cli.p.g.visible = true; return; }
    // a etiqueta "Super cliente" só aparece quando ele está no térreo
    const u0 = cli.upd.bind(cli); cli.upd = dt => { u0(dt); if (cli.lb) cli.lb.style.visibility = cli.p.g.visible && cli.ag.y < 0.5 ? '' : 'hidden'; };
    const R = TELHADO.position.y, H = { x: HELI_POS.x, z: HELI_POS.z };
    const alto = { x: H.x - 60, y: R + 30, z: H.z - 50 };
    seguir(alto.x, alto.z);
    voar(g, alto, { x: H.x, y: R + 0.45, z: H.z }, () => {
      // desce pelo elevador até o térreo e vai à recepção
      cli.ag.x = H.x + 1.6; cli.ag.z = H.z + 1.2; cli.ag.y = R + 0.45; cli.p.g.position.set(cli.ag.x, cli.ag.y, cli.ag.z); cli.p.g.visible = true;
      const elev = [{ x: 0.6, z: ELEV_Z, y: R + 0.45 }, { x: ELEV_X, z: ELEV_Z, y: R + 0.45 }, { x: ELEV_X, z: ELEV_Z, y: 0 }, { x: 1.0, z: 6.0, y: 0 }, { x: PORTA_X - 1, z: 6.3 }];
      cli.ag.ir([...elev, ...dentro.slice(1, 4), { x: 1.0, z: 6.0 }, { x: ELEV_X, z: ELEV_Z }, { x: ELEV_X, z: ELEV_Z, y: R + 0.45 }, { x: 0.6, z: ELEV_Z }, { x: H.x + 1.6, z: H.z + 1.2, fn: () => {
        cli.p.g.visible = false;
        voar(g, { x: H.x, y: R + 0.45, z: H.z }, { x: H.x + 70, y: R + 34, z: H.z - 60 }, () => { cena.remove(g); CARROES.delete(g); cli.fim = true; }, seguir);
      } }]);
    }, seguir);
  }
  function voar(g, de, ate, aoChegar, seguir) {
    const v = { g, heli: true, de, ate, t: 0, dur: 9, aoChegar, seguir };
    g.position.set(de.x, de.y, de.z); VIAGENS.push(v); return v;
  }
  // liga o heliponto quando o prédio cresce (a partir do 5º andar pronto: área de Família e Sucessões)
  const ANDAR_HELI = 5;
  function conferirHeliponto() {
    const S = window.JOGO && JOGO.S && JOGO.S();
    if (!S || typeof heliponto !== 'function') return;
    const on = HELI.forcar !== undefined ? HELI.forcar : (S.n || 0) >= ANDAR_HELI; // HELI.forcar: só para testes
    if (on !== HELI.on) { HELI.on = on; heliponto(on); }
  }

  // ---------- movimento (um laço próprio, leve) ----------
  let ult = performance.now(), conf = 0;
  function laco(agora) {
    const dt = Math.min(0.1, (agora - ult) / 1000) * (window.VELO ? VELO.vez() : 1); ult = agora;
    if ((conf -= dt) <= 0) { conf = 1; conferirHeliponto(); }
    for (let k = VIAGENS.length - 1; k >= 0; k--) {
      const v = VIAGENS[k];
      if (v.heli) {
        v.t += dt; const f = Math.min(1, v.t / v.dur), e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
        // chega por cima e desce na vertical no fim (ou sobe primeiro, ao sair)
        const sai = v.ate.y > v.de.y, fv = sai ? Math.min(1, e * 2.2) : Math.max(0, e * 1.6 - 0.6), fh = sai ? Math.max(0, e * 1.4 - 0.4) : Math.min(1, e * 1.35);
        v.g.position.set(v.de.x + (v.ate.x - v.de.x) * fh, v.de.y + (v.ate.y - v.de.y) * fv, v.de.z + (v.ate.z - v.de.z) * fh);
        v.g.rotation.y = Math.atan2(-(v.ate.z - v.de.z), v.ate.x - v.de.x) * (1 - (sai ? 0 : fv * 0.6));
        v.g.rotation.z = (fh > 0 && fh < 1 ? -0.12 : 0) * (sai ? 1 : -1);
        if (v.g.userData.rotor) v.g.userData.rotor.rotation.y += dt * 28;
        if (v.seguir) v.seguir(v.g.position.x, v.g.position.z);
        if (f >= 1) { VIAGENS.splice(k, 1); v.aoChegar && v.aoChegar(); }
        continue;
      }
      const dx = v.ate.x - v.x, dz = v.ate.z - v.z, d = Math.hypot(dx, dz);
      // freia suave quando vai parar; sai devagar
      const alvo = v.parar ? Math.min(v.vmax, Math.max(0.6, d * 0.9)) : v.vmax;
      v.vel += (alvo - v.vel) * Math.min(1, dt * 2.5);
      const st = v.vel * dt;
      if (d <= st) { v.x = v.ate.x; v.z = v.ate.z; VIAGENS.splice(k, 1); v.g.position.set(v.x, 0, v.z); v.aoChegar && v.aoChegar(); continue; }
      v.x += dx / d * st; v.z += dz / d * st;
      v.g.position.set(v.x, 0, v.z);
      const rot = Math.atan2(-dz, dx); let dif = rot - v.g.rotation.y; dif = Math.atan2(Math.sin(dif), Math.cos(dif));
      v.g.rotation.y += dif * Math.min(1, dt * 3);
      if (v.seguir) v.seguir(v.x, v.z);
    }
    requestAnimationFrame(laco);
  }
  requestAnimationFrame(laco);

  function carregar() {
    if (temLoader) {
      const ldV = new THREE.GLTFLoader();
      [['carro-sedan', 4.4], ['carro-suv', 4.6], ['helicoptero', 7.5]].forEach(([n, comp]) => ldV.load('modelos/' + n + '.glb?v=53', gl => { try { VEIC[n] = juntarVeic(n, gl, comp); } catch (e) { console.warn(e); } }, undefined, () => {}));
    }
    if (!ativo) return;
    const ld = new THREE.GLTFLoader();
    Promise.all(ARQ.map(n => new Promise(ok => ld.load('modelos/' + n + '.glb?v=53', gl => ok([n, gl]), undefined, () => ok([n, null])))))
      .then(lista => {
        lista.forEach(([n, gl]) => { if (gl) { const m = juntar(n, gl); if (m) MOD[n] = m; } });
        pronto = Object.keys(MOD).length > 0;
        if (!pronto) return;
        ESPERA.forEach(p => { if (p.g.parent) vestir(p); }); ESPERA.clear();
      }).catch(e => console.warn('Modelos 3D não carregaram; seguem os bonecos em código.', e));
  }
  carregar();

  return {
    get ativo() { return ativo; }, get pronto() { return pronto; }, MOD,
    vestir, pose,
    // 2.8: solta também o esqueleto do boneco (cada um guarda uma textura na placa de vídeo) e as animações dele; 2.9: e as cores da roupa
    largar(p) { ESPERA.delete(p); const M = p.M; if (!M) return; M.mix.stopAllAction(); M.mix.uncacheRoot(M.raiz); p.g.remove(M.raiz); M.malha.skeleton.dispose(); largarCor(M.malha.geometry); },
    congelar(p, on) { if (p.M) p.M.parado = on; },
    recolorir(p) { if (p.M) { const g = p.M.malha.geometry; p.M.malha.geometry = geoCores(p.M.nome, p.o); usar(p.M.malha.geometry); largarCor(g); } },
    // carros e super cliente
    geoCarro: geoCarroTrafego, geoVeic, vipChega, limparVip, HELI,
    // os carros da avenida freiam se há um carrão parado logo à frente
    obstaculo(x, z) { return PARADO_VIP.some(P => Math.abs(x - P.x) < 2.5 && Math.abs(z - P.z) < 1.2); },
  };
})();
