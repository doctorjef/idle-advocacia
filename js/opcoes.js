// Idle Advocacia 1.0 — opções do jogador (volumes e qualidade), guardadas à parte do jogo salvo.
// Carrega ANTES do mundo 3D: a qualidade decide como o desenho é criado (antisserrilhado, resolução, sombras).
// Chave: idleAdvocacia.opcoes = { q: 'baixa'|'media'|'ultra', qAuto: true|false, vm, ve, vc (volumes de 0 a 1),
//   tela: 'deitada'|'empe'|'' (3.1, posição da tela; vazio = ainda não perguntou) }
const QUALIDADES = {
  baixa: { nome: 'Baixa', resol: 1, aa: false, sombra: 0, nuvens: false, part: 0.4,
    txt: 'Para aparelhos simples: sem sombras, sem nuvens, resolução menor, menos partículas e sem antisserrilhado (bordas um pouco serrilhadas).' },
  media: { nome: 'Média', resol: 1.5, aa: true, sombra: 1024, nuvens: true, part: 0.7,
    txt: 'Equilíbrio: sombras simples, nuvens, resolução boa, partículas em quantidade média e antisserrilhado ligado.' },
  ultra: { nome: 'Ultra', resol: 2, aa: true, sombra: 2048, nuvens: true, part: 1,
    txt: 'Para aparelhos fortes: sombras macias e nítidas, nuvens, resolução máxima, todas as partículas e antisserrilhado.' }
};
const OPC = (() => {
  const CHAVE = 'idleAdvocacia.opcoes';
  let o = {};
  try { o = JSON.parse(localStorage.getItem(CHAVE) || '{}') || {}; } catch (e) { o = {}; }
  const vol = (v, p) => (typeof v === 'number' && v >= 0 && v <= 1) ? v : p;
  // escolhe a qualidade sozinho pelo aparelho: memória, núcleos, placa de vídeo e tamanho da tela
  function detectar() {
    const nav = navigator, mem = nav.deviceMemory || 0, nucleos = nav.hardwareConcurrency || 0;
    const toque = matchMedia('(pointer: coarse)').matches || (nav.maxTouchPoints || 0) > 0;
    const lado = Math.min(screen.width, screen.height);
    let gpu = '';
    try {
      const c = document.createElement('canvas'), gl = c.getContext('webgl') || c.getContext('experimental-webgl');
      if (gl) { const d = gl.getExtension('WEBGL_debug_renderer_info'); gpu = String(d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)); const p = gl.getExtension('WEBGL_lose_context'); if (p) p.loseContext(); }
    } catch (e) { }
    const fraca = /swiftshader|llvmpipe|software|mali-[34]\d\d|mali-t[67]|adreno[^0-9]*[1-4]\d\d\b|powervr sgx|powervr rogue g[56]|intel.*(hd|gma).*(graphics)? ?[2-5]\d{2,3}\b/i.test(gpu);
    let q;
    if (fraca || (mem && mem <= 2) || (nucleos && nucleos <= 2)) q = 'baixa';
    else if (toque || lado < 700) q = ((mem && mem <= 3) || (nucleos && nucleos <= 4)) ? 'baixa' : 'media';
    else q = ((mem && mem <= 4) || (nucleos && nucleos <= 4) || /intel/i.test(gpu) && !/iris|arc|uhd graphics 7/i.test(gpu)) ? 'media' : 'ultra';
    return { q, mem, nucleos, gpu, toque, lado };
  }
  const det = detectar();
  const q = (o.qAuto === false && QUALIDADES[o.q]) ? o.q : det.q;
  const st = { q, qAuto: !(o.qAuto === false && QUALIDADES[o.q]), vm: vol(o.vm, 0.8), ve: vol(o.ve, 1), vc: vol(o.vc, 1), eco: !!o.eco, sug: !!o.sug, tela: o.tela === 'empe' || o.tela === 'deitada' ? o.tela : '' };
  const gravar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(st)); } catch (e) { } };
  return {
    get q() { return st.q; }, get qAuto() { return st.qAuto; }, det,
    get Q() { return QUALIDADES[st.q]; },
    // 2.9: economia de bateria (30 quadros por segundo) e a sugestão para aparelho lento, que só aparece uma vez
    get eco() { return st.eco; }, definirEco(v) { st.eco = !!v; gravar(); },
    get sugerido() { return st.sug; }, sugerir() { st.sug = true; gravar(); },
    // 3.1: posição da tela escolhida pelo jogador (js/posicao.js)
    get tela() { return st.tela; }, definirTela(t) { st.tela = t === 'empe' ? 'empe' : 'deitada'; gravar(); },
    vol: k => st[k],
    definirVol(k, v) { st[k] = Math.max(0, Math.min(1, v)); gravar(); },
    // trocar a qualidade vale ao reabrir o jogo (o desenho 3D é criado com ela)
    definirQual(q, auto) { st.qAuto = !!auto; st.q = auto ? det.q : q; gravar(); }
  };
})();
