// Idle Advocacia 1.0 — aviso de versão nova durante o jogo.
// - O app Android confere o GitHub só ao abrir o jogo (e ao voltar para ele). Se a versão nova terminar
//   de baixar com o jogador já jogando, o app chama window.versaoNova('app'). "Atualizar agora" salva o
//   jogo e pede ao app para reabrir (IdleApp). Nada fica conferindo de tempos em tempos.
// - "Depois": a versão nova entra na próxima vez que o jogo abrir. Ao reabrir, aparece a nota com o prêmio.
(() => {
  let el = null, adiado = false;
  const css = document.createElement('style');
  css.textContent = `
#atu{position:fixed;left:50%;top:calc(var(--hudh,64px) + 10px);transform:translateX(-50%);z-index:35;width:min(460px,calc(100% - 20px));display:grid;grid-template-columns:auto 1fr;gap:4px 12px;align-items:center;padding:12px 14px;border-radius:16px;background:var(--wall,#fffdf8);color:var(--ink,#152230);box-shadow:0 12px 34px #0006,inset 0 0 0 2px #e9b53a;font:15px/1.35 Inter,system-ui,sans-serif;animation:atuIn .45s ease-out both}
#atu .atuI{grid-row:span 2;width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(#f9d470,#e9b53a 55%,#d49a18);box-shadow:inset 0 1px 0 #fff8,0 2px 0 #a8730c}
#atu .atuI svg{width:28px;height:28px}
#atu b{font:800 17px Rubik,Inter,sans-serif}
#atu span{font-size:13px;color:var(--mut,#5a6878)}
#atu .atuB{grid-column:1/-1;display:flex;gap:8px;justify-content:flex-end;margin-top:6px}
#atu button{min-height:40px;padding:6px 14px;border-radius:12px;font-weight:700;font-size:14px;box-shadow:inset 0 1px 0 #ffffff4d,inset 0 -3px 0 #0000003a,0 2px 5px #0003}
#atu .atuJa{color:#fff;background:linear-gradient(#a02d4b,#7d1d35 55%,#68152b)}
#atu .atuDep{color:var(--ink,#152230);background:var(--wall2,#f1ece2)}
@keyframes atuIn{from{opacity:0;transform:translate(-50%,-16px) scale(.92)}to{opacity:1;transform:translate(-50%,0)}}
@media (max-height:500px){#atu{top:calc(var(--hudh,44px) + 6px);padding:8px 12px;font-size:13px}#atu b{font-size:15px}#atu span{font-size:12px}#atu .atuI{width:36px;height:36px}#atu button{min-height:34px;font-size:13px}#atu .atuB{margin-top:2px}}
@media (prefers-reduced-motion:reduce){#atu{animation:none}}`;
  document.head.appendChild(css);
  const ICONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11m0 0l-4.5-4.5M12 14l4.5-4.5" fill="none" stroke="#3a2a00" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.5 15.5v2.5a2 2 0 002 2h11a2 2 0 002-2v-2.5" fill="none" stroke="#3a2a00" stroke-width="2.6" stroke-linecap="round"/></svg>';

  function atualizar(modo) {
    el.querySelector('span').textContent = 'Salvando o jogo e reabrindo…';
    el.querySelectorAll('button').forEach(b => { b.disabled = true; });
    try { if (window.JOGO) JOGO.salvar(); } catch (e) { }
    setTimeout(() => {
      if (modo === 'app' && window.IdleApp && IdleApp.atualizarAgora) IdleApp.atualizarAgora();
      else location.href = location.pathname + '?atualizado=' + Date.now(); // endereço novo: o navegador não usa a página guardada
    }, 700);
  }
  // mostra o aviso (uma vez; "Depois" vale até o jogo abrir de novo)
  function versaoNova(modo) {
    if (adiado) return true;
    if (el) return true;
    el = document.createElement('div'); el.id = 'atu'; el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-label', 'Versão nova do jogo');
    el.innerHTML = `<div class="atuI">${ICONE}</div><b>Versão nova pronta!</b><span>Tem novidade no jogo. Atualize agora: ele salva e reabre em 2 segundos, com a lista do que mudou.</span><div class="atuB"><button class="atuDep">Depois</button><button class="atuJa">Atualizar agora</button></div>`;
    document.body.appendChild(el);
    if (typeof SOM !== 'undefined' && SOM.sino) SOM.sino();
    el.querySelector('.atuJa').onclick = () => atualizar(modo);
    el.querySelector('.atuDep').onclick = () => { adiado = true; el.remove(); el = null; };
    return true;
  }
  window.versaoNova = versaoNova;

})();
