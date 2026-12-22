// Idle Advocacia 2.9 — o jogo mais leve: o mesmo desenho, com menos trabalho (e a "Economia de bateria").
// Carrega depois de pessoas.js e antes de jogo.js. Nada daqui muda regra, preço, prazo ou ganho.
//
// O que sempre vale (não se vê na tela):
//   1. Quem está fora da tela não é desenhado nem anima (a posição e o trabalho dele continuam andando).
//   2. Quem está parado de longe ("estátua") não refaz as contas do corpo a cada quadro.
//   3. Com a câmera parada e longe, as plaquinhas e os números do topo são conferidos 11 vezes por segundo.
//   4. Cliente que vai embora sai também da memória (VISUAL.largar: o esqueleto e as cores da roupa).
//   5. Atrás do menu ou de uma janela, a cena anda a 30 quadros por segundo.
// O que só vale com a "Economia de bateria" (menu > Opções; começa desligada): 30 quadros por segundo.
// Enquanto o dedo arrasta a tela, o movimento volta ao normal.
//
// Tempo do jogo: js/jogo.js divide o tempo de cada quadro em passos de 1/60 s. Assim, com 60, 30 ou 20 quadros
// por segundo, o escritório produz e fatura o mesmo.
const LEVE = (() => {
  const TODOS = new Set();                         // as pessoas que estão no jogo
  const O3 = THREE.Object3D.prototype.updateMatrixWorld, ESQ = THREE.Skeleton.prototype.update;
  const L = { posar: true, passo: 1 / 60 };        // posar: só o último passo do quadro mexe o corpo dos bonecos
  cena.matrixAutoUpdate = false;                   // a cena não sai do lugar: sem isso, tudo era recalculado sempre
  const esfera = new THREE.Sphere(), tronco = new THREE.Frustum(), M4 = new THREE.Matrix4();

  // ---------- pessoas ----------
  function nasce(p) {
    TODOS.add(p);
    const g = p.g; let vis = true; p._fora = false; p._pronta = false;
    // fora da tela conta como invisível, sem apagar o que o jogo pediu (ex.: cliente dentro do carro)
    Object.defineProperty(g, 'visible', { get: () => vis && !p._fora, set: v => { vis = v; }, configurable: true, enumerable: true });
    g.updateMatrixWorld = function (force) {
      if (p._fora && !force) return;
      const P = this.position;
      if (p._e) {                                  // estátua: só refaz se mudou de lugar, de pose ou de roupa
        const t = p.M ? p.M.tipo : '', c = p.carga.visible, r = this.rotation.y;
        if (p._pronta && !force && P.x === p._px && P.y === p._py && P.z === p._pz && r === p._pr && t === p._pt && c === p._pc) return;
        p._px = P.x; p._py = P.y; p._pz = P.z; p._pr = r; p._pt = t; p._pc = c; p._pronta = true; p._osso = false;
      } else p._pronta = p._osso = false;
      O3.call(this, force);
    };
  }
  // quando o boneco 3D entra no lugar do corpo de código, o corpo escondido sai das contas
  function vestiu(p) {
    p.corpo.updateMatrixWorld = function () { };
    const s = p.M.malha.skeleton;
    s.update = function () { if (p._pronta && p._osso) return; ESQ.call(this); p._osso = p._pronta; };
  }
  function sai(p) {
    TODOS.delete(p);
  }
  const mudou = p => { p._pronta = false; };
  // chamado logo antes de desenhar: quem está na tela? (folga maior quando a pessoa faz sombra)
  function ver(cam, sombras) {
    cam.updateMatrixWorld(); tronco.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    TODOS.forEach(p => {
      const q = p.g.position; esfera.center.set(q.x, q.y + 0.9, q.z); esfera.radius = sombras && p._s !== false ? 8 : 1.6;
      const fora = !tronco.intersectsSphere(esfera); if (fora === p._fora) return;
      p._fora = fora; p._pronta = false;
    });
  }

  // ---------- quadros por segundo ----------
  // devolve true se este quadro deve ser pulado (o tempo dele entra no próximo)
  const T30 = 1000 / 30 - 4;
  let coberta = false, tCob = 0;
  function pular(agora, antes, mexendo) {
    if (agora - tCob > 200) { tCob = agora; coberta = !!document.querySelector('dialog[open]') || (typeof MENU !== 'undefined' && MENU.aberto()); }
    if (!(OPC.eco && !mexendo) && !coberta) return false;
    return agora - antes < T30;
  }

  // ---------- etiquetas e números do topo ----------
  // Precisam ser refeitos agora? Sim se a câmera ou a tela mexeu, se há etiqueta de perto, número subindo ou etiqueta
  // nova; senão, a cada 90 ms (de longe só ficam plaquinhas e botões, que não saem do lugar).
  let kE = '', tE = 0;
  function etiquetas(agora, chave, vivas) {
    if (!vivas && chave === kE && agora >= tE && agora - tE < 90) return false;
    kE = chave; tE = agora; return true;
  }

  // ---------- aparelho lento: uma sugestão, uma vez só ----------
  let nQ = 0, tQ = 0, ruins = 0;
  function medir(agora) {
    if (OPC.sugerido || coberta || document.hidden) { nQ = 0; tQ = agora; return; }
    if (!nQ) tQ = agora; nQ++;
    const s = (agora - tQ) / 1000; if (s < 10) return;
    const fps = (nQ - 1) / s; nQ = 0;
    ruins = fps < 22 ? ruins + 1 : 0;
    if (ruins < 3) return;
    OPC.sugerir();
    if (window.JOGO && JOGO.aviso) JOGO.aviso('O jogo está pesado neste aparelho. No menu: ' + (OPC.q === 'baixa' ? 'em Opções, ligue a Economia de bateria.' : 'em Qualidade, escolha "' + (OPC.q === 'ultra' ? 'Média' : 'Baixa') + '".'), 8000);
  }
  return Object.assign(L, { nasce, vestiu, sai, mudou, ver, etiquetas, pular, medir, TODOS });
})();
window.LEVE = LEVE;
