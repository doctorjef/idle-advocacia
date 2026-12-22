// Idle Advocacia 3.1 — posição da tela: o jogador escolhe se joga deitado ou em pé.
// - A escolha fica em idleAdvocacia.opcoes (campo "tela": 'deitada' ou 'empe'); vazio = ainda não perguntou.
// - App Android 3.1 em diante: IdleApp.virarTela('empe' | 'deitada') vira a tela e guarda a escolha no aparelho.
// - App Android até o 3.0: ele é travado deitado. A escolha "em pé" fica guardada, o jogo explica o que falta
//   (instalar o aplicativo 3.1 uma vez) e continua deitado, sem pedir para girar.
// - Navegador: tenta tela cheia + travar. Onde não dá (iPhone), pede para girar, sempre com a saída "Jogar ... mesmo".
// - Computador sem tela de toque: não pergunta, não mostra a opção e nunca pede para girar.
const POSICAO = (() => {
  const APP = location.host === 'appassets.androidplatform.net' || location.protocol === 'file:' || !!window.IdleApp;
  const VIRA = !!(window.IdleApp && IdleApp.virarTela);   // o app sabe virar a tela (APK 3.1 em diante)
  const ANTIGO = APP && !VIRA;
  const TOQUE = APP || matchMedia('(pointer: coarse)').matches;
  // posição do APARELHO, não da janela: com o teclado aberto em pé, a janela fica mais larga que alta
  const emPe = () => {
    const t = screen.orientation && screen.orientation.type;
    if (t) return t.startsWith('portrait');
    if (typeof window.orientation === 'number') return window.orientation % 180 === 0;
    return matchMedia('(orientation:portrait)').matches;
  };
  // a posição que vale de verdade neste aparelho ('' = ainda não escolheu)
  const vale = () => !TOQUE ? '' : ANTIGO && OPC.tela ? 'deitada' : OPC.tela;
  const app = () => { if (VIRA && OPC.tela) try { IdleApp.virarTela(OPC.tela); } catch (e) { } };

  // navegador: só funciona a partir de um toque do jogador, e em geral só em tela cheia
  function travar() {
    if (APP || !TOQUE || !vale()) return;
    const so = screen.orientation, el = document.documentElement;
    const trava = () => {
      try { if (so && so.unlock) so.unlock(); } catch (e) { }
      try { const p = so && so.lock && so.lock(vale() === 'empe' ? 'portrait' : 'landscape'); if (p && p.catch) p.catch(() => { }); } catch (e) { }
    };
    if (document.fullscreenElement || !document.fullscreenEnabled || !el.requestFullscreen) return trava();
    try { el.requestFullscreen({ navigationUI: 'hide' }).then(trava, trava); } catch (e) { trava(); }
  }
  function escolher(t) { OPC.definirTela(t); app(); travar(); desde = Date.now(); ver(); }

  // ---------- pedido para girar: só quando o aparelho está na posição contrária da escolhida ----------
  const g = document.getElementById('gire');
  let desde = Date.now(), antes = null;
  function ver() {
    // com um campo de escrever aberto (teclado na tela), nunca cobre o que o jogador está digitando
    const f = document.activeElement, digita = !!f && /^(INPUT|SELECT|TEXTAREA)$/.test(f.tagName) && f.type !== 'range';
    const v = vale(), errado = !!v && !digita && emPe() !== (v === 'empe');
    if (errado !== antes) { antes = errado; desde = Date.now(); }
    // espera um pouco: o aparelho pode estar no meio do giro
    const mostra = errado && Date.now() - desde >= 900;
    if (mostra) {
      const p = v === 'empe';
      if (g.dataset.p !== v) {
        g.dataset.p = v;
        g.querySelector('b').textContent = p ? 'Gire o aparelho para jogar em pé' : 'Gire o aparelho para jogar deitado';
        g.querySelector('button').textContent = p ? 'Prefiro jogar deitado' : 'Prefiro jogar em pé';
      }
    }
    if (g.classList.contains('ver') !== mostra) g.classList.toggle('ver', mostra);
  }
  g.querySelector('button').addEventListener('click', () => { if (typeof SOM !== 'undefined') SOM.clique(); escolher(vale() === 'empe' ? 'deitada' : 'empe'); });
  setInterval(ver, 300);
  app(); // ao abrir: o aparelho segue a escolha guardada no jogo

  // desenho simples de cada posição (o celular com o prédio)
  const DES = {
    deitada: '<svg viewBox="0 0 64 44" aria-hidden="true"><rect x="3" y="7" width="58" height="30" rx="5" fill="#fffdf8" stroke="#e9b53a" stroke-width="3"/><rect x="9" y="11" width="46" height="22" rx="1.5" fill="#a9d7ee"/><path d="M9 29h46v4H9z" fill="#7fae6a"/><path d="M20 17h17v13H20z" fill="#7d1d35"/><path d="M23 20h3v3h-3zM30 20h3v3h-3zM23 25h3v3h-3zM30 25h3v5h-3z" fill="#ffe08a"/><path d="M42 22h9v8h-9z" fill="#d9d2c3"/></svg>',
    empe: '<svg viewBox="0 0 64 44" aria-hidden="true"><rect x="20" y="1.5" width="24" height="41" rx="4" fill="#fffdf8" stroke="#e9b53a" stroke-width="3"/><rect x="24" y="6" width="16" height="31" rx="1.5" fill="#a9d7ee"/><path d="M24 33h16v4H24z" fill="#7fae6a"/><path d="M26.5 13h11v21h-11z" fill="#7d1d35"/><path d="M28.5 16h2.5v2.5h-2.5zM33 16h2.5v2.5H33zM28.5 21h2.5v2.5h-2.5zM33 21h2.5v2.5H33zM28.5 26h2.5v2.5h-2.5zM33 26h2.5v2.5H33z" fill="#ffe08a"/></svg>'
  };
  const NOME = { deitada: 'Deitada', empe: 'Em pé' };
  const botoes = () => `<div class="mpos" role="group" aria-label="Posição da tela">${['deitada', 'empe'].map(t => `<button class="mq mpo${OPC.tela === t ? ' sel' : ''}" data-tela="${t}" aria-pressed="${OPC.tela === t}">${DES[t]}<b>${NOME[t]}</b></button>`).join('')}</div>`;
  const AVISO = 'Para jogar em pé, instale o aplicativo 3.1 uma vez, por cima do atual, sem desinstalar. Até lá, o jogo continua deitado.';
  return { TOQUE, ANTIGO, AVISO, botoes, escolher, travar, falta: () => TOQUE && !OPC.tela, preso: () => ANTIGO && OPC.tela === 'empe' };
})();
