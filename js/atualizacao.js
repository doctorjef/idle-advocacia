// Idle Advocacia 2.4 — aviso de versão nova durante o jogo.
// - Com o jogo aberto e a tela visível, confere o versao.txt publicado a cada 5 minutos. Sem internet, não faz nada.
// - Navegador: só avisa depois de conferir que os arquivos publicados são mesmo os da versão nova.
// - App Android 2.4 em diante: pede ao app para baixar (IdleApp.baixarAgora); quando termina, ele chama versaoNova('app').
// - App Android antigo (até o APK 2.3): ele só baixa ao abrir e ao voltar para o jogo, e isso no máximo a cada 5 minutos.
//   Por isso o aviso ensina a sair e voltar; depois de baixar, o app chama versaoNova('app') e aparece "Atualizar agora".
// - "Depois" vale para aquela versão. O aviso espera cena da história, menu e janelas fecharem.
(() => {
  let el = null;
  const css = document.createElement('style');
  css.textContent = `
#atu{position:fixed;left:50%;top:calc(var(--hudh,64px) + 10px);transform:translateX(-50%);z-index:35;width:min(460px,calc(100% - 20px));display:grid;grid-template-columns:auto 1fr;gap:4px 12px;align-items:center;padding:12px 14px;border-radius:16px;background:var(--wall,#fffdf8);color:var(--ink,#152230);box-shadow:0 12px 34px #0006,inset 0 0 0 2px #e9b53a;font:15px/1.35 Inter,system-ui,sans-serif;animation:atuIn .45s ease-out both}
#atu[hidden]{display:none}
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
  // ---------- o aviso ----------
  let mostra = null;   // aviso atual: { v, modo } (modo: 'web', 'app' ou 'sair')
  const adiadas = {};  // 'pronta'/'sair' -> versão que o jogador já dispensou
  const tipo = modo => modo === 'sair' ? 'sair' : 'pronta';
  const ocupada = () => { const d = document.getElementById('dlg'), m = document.getElementById('menu'); return document.hidden || document.body.classList.contains('em-cena') || !!(d && d.open) || !!(m && !m.hidden); };
  function avisar(v, modo) {
    if (adiadas[tipo(modo)] === v) return;
    if (mostra && mostra.v === v && mostra.modo === modo) return;
    if (mostra && mostra.saindo) return; // já está reabrindo
    if (el) { el.remove(); el = null; }
    mostra = { v, modo };
    desenhar();
  }
  function desenhar() {
    if (!mostra) return;
    if (el) { el.hidden = !mostra.saindo && ocupada(); return; }
    if (ocupada()) return;
    const sair = mostra.modo === 'sair';
    el = document.createElement('div'); el.id = 'atu'; el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-label', 'Versão nova do jogo');
    el.innerHTML = sair
      ? `<div class="atuI">${ICONE}</div><b>Saiu uma versão nova!</b><span>Para baixar, vá para a tela inicial do celular e volte ao jogo. Em alguns segundos aparece o botão "Atualizar agora".</span><div class="atuB"><button class="atuDep">Entendi</button></div>`
      : `<div class="atuI">${ICONE}</div><b>Versão nova pronta!</b><span>Tem novidade no jogo. Atualize agora: ele salva e reabre em alguns segundos, com a lista do que mudou.</span><div class="atuB"><button class="atuDep">Depois</button><button class="atuJa">Atualizar agora</button></div>`;
    document.body.appendChild(el);
    if (typeof SOM !== 'undefined' && SOM.sino) SOM.sino();
    const { v, modo } = mostra;
    if (!sair) el.querySelector('.atuJa').onclick = () => { mostra.saindo = true; atualizar(modo); };
    el.querySelector('.atuDep').onclick = () => { adiadas[tipo(modo)] = v; mostra = null; el.remove(); el = null; };
  }
  setInterval(desenhar, 500);

  // ---------- a conferência ----------
  const PAGES = 'https://doctorjef.github.io/idle-advocacia/', CADA = 5 * 60 * 1000;
  const noApp = () => !!(window.IdleApp && IdleApp.atualizarAgora);
  let minha = 0, vista = 0, ultima = Date.now(), voltou = Date.now(), conferindo = false;
  async function buscar(url, op) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 20000);
    try { const r = await fetch(url, Object.assign({ signal: c.signal }, op)); if (!r.ok) throw new Error('resposta ' + r.status); return await r.arrayBuffer(); }
    finally { clearTimeout(t); }
  }
  function ler(buf) {
    const l = { v: 0, arq: {} };
    new TextDecoder().decode(buf).split('\n').forEach(x => { const p = x.trim().split(' '); if (p.length === 2 && p[0] === 'versao') l.v = +p[1] || 0; else if (p.length === 3) l.arq[p[0]] = p[1]; });
    return l;
  }
  const publicada = async () => ler(await buscar((noApp() ? PAGES : '') + 'versao.txt?t=' + Date.now(), { cache: 'no-store' }));
  const codigo = async buf => [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map(x => x.toString(16).padStart(2, '0')).join('');
  // navegador: a página e os programas que ela chama já são os da versão nova? (também deixa tudo baixado para reabrir rápido)
  async function noAr(l) {
    const pag = await buscar(location.pathname, { cache: 'reload' });
    if (await codigo(pag) !== l.arq['index.html']) return false;
    const urls = [...new TextDecoder().decode(pag).matchAll(/<script src="(js\/[^"]+)"/g)].map(m => m[1]);
    const ok = await Promise.all(urls.map(async u => await codigo(await buscar(u)) === l.arq[u.split('?')[0]]));
    return urls.length > 0 && ok.every(Boolean);
  }
  async function conferir() {
    if (conferindo || !minha) return;
    conferindo = true; ultima = Date.now();
    try {
      const l = await publicada();
      if (l.v > minha) {
        vista = l.v;
        if (adiadas.pronta === l.v) return;
        if (!noApp()) { if (await noAr(l)) avisar(l.v, 'web'); }
        else if (IdleApp.baixarAgora) IdleApp.baixarAgora();
        else if (!(mostra && mostra.modo === 'app')) {
          if (Date.now() - voltou > CADA + 10000) avisar(l.v, 'sair'); // antes disso, sair e voltar não faria o app baixar
          else ultima = voltou + 10500;
        }
      }
    } catch (e) { /* sem internet: tenta de novo mais tarde */ }
    finally { conferindo = false; }
  }
  // o app terminou de baixar (o aviso só entra se o jogador não dispensou esta versão)
  window.versaoNova = modo => {
    publicada().then(l => { vista = Math.max(vista, l.v); }, () => { }).then(() => avisar(vista || 'baixada', modo || 'app'));
    return true;
  };
  // a versão que está aberta (na pasta de trabalho não há versao.txt: aí nada é conferido)
  buscar('versao.txt?t=' + Date.now(), { cache: 'no-store' }).then(b => { minha = ler(b).v; }).catch(() => { });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) voltou = Date.now(); });
  setInterval(() => { if (!document.hidden && Date.now() - ultima >= CADA) conferir(); }, 5000);
})();
