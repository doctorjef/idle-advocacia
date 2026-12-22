// Idle Advocacia 1.0 — menu iniciar: Jogar, Opções (três volumes), Qualidade e Sobre.
// Aparece ao abrir o jogo (o escritório já aparece ao fundo) e volta pelo botão de menu do topo.
// 3.1: antes do primeiro Jogar, pergunta se a tela fica deitada ou em pé (js/posicao.js); a escolha também fica em Opções.
const MENU = (() => {
  const $ = id => document.getElementById(id);
  const raiz = $('menu'), corpo = $('mCorpo');
  let tela = 'inicio', jogando = false, aberto = true, ultimoFoco = null;
  const ICO_MENU = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>';
  const pct = v => Math.round(v * 100) + '%';
  const qNome = k => QUALIDADES[k].nome;

  // ---------- telas ----------
  function inicio() {
    return `<div class="mbts">
      <button class="mjogar" data-m="jogar">${jogando ? 'Voltar ao jogo' : 'Jogar'}</button>
      <button class="mbt" data-m="opcoes">${ICO.engrenagem} Opções</button>
      <button class="mbt" data-m="qual">${ICO.estrela} Qualidade <small>${qNome(OPC.q)}${OPC.qAuto ? ' · automática' : ''}</small></button>
      <button class="mbt" data-m="sobre">${ICO.balanca} Sobre</button>
    </div>`;
  }
  function barra(k, nome, desc) {
    const v = OPC.vol(k);
    return `<label class="mvol"><span class="mvt"><b>${nome}</b><output id="o_${k}">${pct(v)}</output></span>
      <input type="range" min="0" max="100" step="5" value="${Math.round(v * 100)}" data-vol="${k}" aria-label="Volume: ${nome}">
      <small>${desc}</small></label>`;
  }
  function opcoes() {
    const lig = SOM.ligado();
    return `<h2>Opções</h2>
      ${POSICAO.TOQUE ? `<div class="mvol"><span class="mvt"><b>Posição da tela</b></span>${POSICAO.botoes()}${POSICAO.preso() ? `<small>${POSICAO.AVISO}</small>` : ''}</div>` : ''}
      ${barra('vm', 'Música', 'A música leve de fundo.')}
      ${barra('ve', 'Efeitos e ações', 'Teclado, moedas no cofre, martelo do juiz, fanfarras e diamantes.')}
      ${barra('vc', 'Cliques e botões', 'O "tic" ao tocar nos botões.')}
      <div class="mlinha"><span>Todo o som</span><button class="mbt mini" data-m="som" aria-pressed="${lig}">${lig ? ICO.somOn + ' Ligado' : ICO.somOff + ' Desligado'}</button></div>
      <div class="mlinha"><span>Economia de bateria<small>30 quadros por segundo: o aparelho esquenta menos e a bateria dura mais. Os prazos, a velocidade e o ganho não mudam.</small></span><button class="mbt mini" data-m="eco" aria-pressed="${OPC.eco}">${OPC.eco ? 'Ligada' : 'Desligada'}</button></div>
      ${jogando ? `<div class="mlinha"><button class="mbt mini" data-m="tut">Ver o tutorial</button><button class="mbt mini perigo" data-m="reset">Recomeçar do zero</button></div>` : ''}
      <button class="mvoltar" data-m="inicio">Voltar</button>`;
  }
  function qual() {
    const item = k => `<button class="mq${!OPC.qAuto && OPC.q === k ? ' sel' : ''}" data-q="${k}" aria-pressed="${!OPC.qAuto && OPC.q === k}"><b>${qNome(k)}</b><small>${QUALIDADES[k].txt}</small></button>`;
    return `<h2>Qualidade</h2>
      <p class="mnt">Hoje: <b>${qNome(OPC.q)}</b>${OPC.qAuto ? ' (escolhida sozinha para este aparelho)' : ''}. Se o jogo ficar lento ou o aparelho esquentar, escolha uma mais baixa.</p>
      <div class="mqs">
        <button class="mq${OPC.qAuto ? ' sel' : ''}" data-q="auto" aria-pressed="${OPC.qAuto}"><b>Automática</b><small>O jogo escolhe pelo aparelho (memória, processador, placa de vídeo e tela). Para este aparelho: ${qNome(OPC.det.q)}.</small></button>
        ${item('baixa')}${item('media')}${item('ultra')}
      </div>
      <button class="mvoltar" data-m="inicio">Voltar</button>`;
  }
  function sobre() {
    const notas = NOTAS.slice().reverse().map(n => `<details${n.v === VERSAO_JOGO ? ' open' : ''}><summary>Versão ${n.v} · ${n.titulo} <small>${n.data}</small></summary><ul>${n.itens.map(i => '<li>' + i + '</li>').join('')}</ul></details>`).join('');
    return `<h2>Sobre</h2>
      <p class="mnt"><b>Idle Advocacia</b>, versão ${VERSAO_JOGO}, de ${DATA_VERSAO}. Jogo de teste: nada é cobrado.</p>
      <dl class="mcred">
        <dt>Ideia e direção</dt><dd>Dr. Jeferson Anjos</dd>
        <dt>Programação, desenhos e sons</dt><dd>Feitos com o Claude (Anthropic), em código, sem imagens nem músicas de fora</dd>
        <dt>3D</dt><dd>Three.js</dd>
        <dt>Letras</dt><dd>Rubik e Inter (Google Fonts)</dd>
        <dt>Personagens</dt><dd>O Dr. Otávio, o escritório e as pessoas são inventados</dd>
      </dl>
      <h3 class="msub">O que entrou em cada versão</h3>
      <div class="mnotas">${notas}</div>
      <button class="mvoltar" data-m="inicio">Voltar</button>`;
  }
  // 3.1: a pergunta da posição da tela (uma vez) e o aviso de quem tem o aplicativo antigo
  function telaPos() {
    return `<h2>Como você quer jogar?</h2>
      <p class="mnt">Escolha a posição da tela. Dá para trocar quando quiser, no menu, em Opções.</p>
      ${POSICAO.botoes()}`;
  }
  function telaApp() {
    return `<h2>Falta um passo</h2>
      <p class="mnt">${POSICAO.AVISO}</p>
      <button class="mjogar" data-m="jogar">Jogar deitado por enquanto</button>`;
  }
  const TELAS = { inicio, opcoes, qual, sobre, tela: telaPos, app: telaApp };
  function mostrar(t) {
    tela = t; corpo.innerHTML = TELAS[t]();
    corpo.scrollTop = 0;
    const f = corpo.querySelector(t === 'inicio' ? '.mjogar' : 'h2'); if (f) { if (f.tagName === 'H2') f.tabIndex = -1; f.focus({ preventScroll: true }); }
  }

  // ---------- abrir e fechar ----------
  function abrir(t = 'inicio') {
    if (document.querySelector('dialog[open]')) return; // espera a janela aberta terminar
    ultimoFoco = document.activeElement; aberto = true; raiz.hidden = false; mostrar(t);
    if (jogando && window.JOGO) JOGO.salvar();
  }
  function fechar() {
    aberto = false; raiz.hidden = true;
    if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus({ preventScroll: true });
  }
  function jogar(travada) {
    if (!jogando && POSICAO.falta()) return mostrar('tela'); // 3.1: uma vez só, antes de notas, história e tutorial
    if (!travada) POSICAO.travar();
    fechar();
    if (!jogando) { jogando = true; JOGO.jogar(); }
  }

  // ---------- trocar a qualidade: reabre o jogo (o desenho 3D é criado com ela) ----------
  function trocarQual(k) {
    const auto = k === 'auto', nova = auto ? OPC.det.q : k;
    if (auto === OPC.qAuto && nova === OPC.q) return;
    const reabre = nova !== OPC.q;
    OPC.definirQual(nova, auto);
    if (!reabre) return mostrar('qual');
    corpo.innerHTML = `<h2>Qualidade ${qNome(nova)}</h2><p class="mnt">Reabrindo o jogo para aplicar… Seu progresso fica salvo.</p>`;
    if (window.JOGO) JOGO.salvar();
    try { sessionStorage.setItem('idleAdvocacia.menu', 'qual'); } catch (e) { }
    setTimeout(() => location.reload(), 350);
  }

  // ---------- cliques ----------
  raiz.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.m !== 'som') SOM.clique();
    const m = b.dataset.m;
    if (b.dataset.q) return trocarQual(b.dataset.q);
    if (b.dataset.tela) { // 3.1
      const pergunta = tela === 'tela', y = corpo.scrollTop;
      POSICAO.escolher(b.dataset.tela);
      if (!pergunta) { mostrar('opcoes'); corpo.scrollTop = y; return; }
      return POSICAO.preso() ? mostrar('app') : jogar(true);
    }
    if (m === 'jogar') return jogar();
    if (m === 'som') { SOM.alternar(); if (window.JOGO) JOGO.somBotao(); return mostrar('opcoes'); }
    if (m === 'eco') { OPC.definirEco(!OPC.eco); const y = corpo.scrollTop; mostrar('opcoes'); corpo.scrollTop = y; return; }
    if (m === 'tut' || m === 'reset') { fechar(); return JOGO.clicar(m); }
    if (TELAS[m]) mostrar(m);
  });
  raiz.addEventListener('input', e => {
    const k = e.target.dataset.vol; if (!k) return;
    OPC.definirVol(k, e.target.value / 100); SOM.volumes();
    const o = $('o_' + k); if (o) o.textContent = pct(OPC.vol(k));
  });
  // ao soltar a barrinha, toca um exemplo do som
  raiz.addEventListener('change', e => {
    const k = e.target.dataset.vol; if (!k) return;
    if (k === 've') SOM.moeda(); else if (k === 'vc') SOM.clique();
  });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return;
    if (aberto) { if (tela !== 'inicio') mostrar('inicio'); else if (jogando) fechar(); }
    else if (jogando) abrir();
  });
  // botão de menu no topo do jogo
  const bt = $('menuB');
  if (bt) { bt.innerHTML = ICO_MENU; bt.addEventListener('click', () => abrir()); }

  // abre o menu já na tela de qualidade quando o jogo acabou de reabrir por causa dela
  let primeira = 'inicio';
  try { primeira = sessionStorage.getItem('idleAdvocacia.menu') || 'inicio'; sessionStorage.removeItem('idleAdvocacia.menu'); } catch (e) { }
  $('mVer').textContent = 'Versão ' + VERSAO_JOGO;
  mostrar(TELAS[primeira] ? primeira : 'inicio');
  return { abrir, fechar, aberto: () => aberto };
})();
