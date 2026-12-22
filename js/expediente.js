// Idle Advocacia 1.7: relógio do expediente, plantão e recesso do Judiciário.
// Desenho aprovado pelo Dr. Jeferson em "Expediente e recesso - Idle Advocacia.md" (21/12/2026).
// - Segue o ciclo de dia e noite do js/efeitos.js (um dia = 10 minutos; FX.hora() de 0 a 1).
//   A parte clara (0 a 0,685) vale das 6h às 19h; a escura, das 19h às 6h. 8h = 0,105 e 18h = 0,632.
// - Expediente (8h às 18h): 100%. Plantão (18h às 8h): 70% nas petições, clientes e julgamentos.
//   Dr. Renato Dias (Super Gerente 'plant') +3% por nível; item "Escala de plantão" (Automação) sobe para 85%.
// - Cada dia é um mês; o 12º (dezembro) é o recesso: o fórum e os tribunais param.
// - Com o jogo fechado o relógio e o calendário param (o ganho fechado não muda: js/jogo.js usa semEv).
// - Save: S.expd = { hora, mes, ano, pl (plantão começou com o jogo aberto), f1, f2 (falas vistas) };
//   S.cont.plant (plantões atravessados), S.cont.recesso (recessos), S.cont.anos (anos completos).
window.EXPD = (() => {
  const NOITE = 0.685, H8 = NOITE * 120 / 780, H18 = NOITE * 720 / 780;
  const BASE = 0.7, COM_ITEM = 0.85, POR_NIVEL = 0.03, RECESSO = 12;
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  // ---------- regras ----------
  // o js/jogo.js fica num bloco fechado: o estado chega pela ponte window.JOGO
  const jogo = () => { const s = window.JOGO && JOGO.S ? JOGO.S() : null; return s && s.set ? s : null; };
  const E = () => { const s = jogo(); if (!s) return null; if (!s.cont) s.cont = {};
    if (!s.expd) s.expd = { hora: (typeof FX !== 'undefined') ? FX.hora() : 0.12, mes: 1, ano: 1, pl: 0, f1: 0, f2: 0 }; return s.expd; };
  const horaC = () => ((typeof FX !== 'undefined') ? FX.hora() : 0.12);
  const noPlantao = (h = horaC()) => h >= H18 || h < H8;
  const recesso = () => { const e = jogo() && E(); return !!e && e.mes === RECESSO; };
  // velocidade do plantão com o que compensa (Dr. Renato e Escala de plantão), até 100%
  const velPlantao = () => { const s = jogo(); if (!s) return BASE; return Math.min(1, (s.auto && s.auto.plt ? COM_ITEM : BASE) + POR_NIVEL * (s.stars && s.stars.plant || 0)); };
  const vel = () => noPlantao() ? velPlantao() : 1;
  const velJul = () => recesso() ? 0 : vel();
  // relógio: hora do ciclo (0 a 1) → minutos do dia (0 a 1439)
  const minutos = h => Math.floor(h < NOITE ? 360 + h / NOITE * 780 : 1140 + (h - NOITE) / (1 - NOITE) * 660) % 1440;
  const hhmm = (m, passo = 10) => { m = Math.floor(m / passo) * passo; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const pct = x => Math.round(x * 100) + '%';
  const tempo = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? h + ' h' + (m ? ' ' + m + ' min' : '') : m ? m + ' min' : s + ' s'; };
  const DIA_S = 600;

  // ---------- a pilulinha no topo, logo depois do nome do escritório ----------
  const css = document.createElement('style');
  css.textContent = `
#hud h1 .rl-lin{display:flex;align-items:center;gap:8px;min-width:0}
#hud h1 .rl-lin #nomeEsc{min-width:0}
#relo{flex:none;display:inline-flex;align-items:center;gap:4px;min-height:0;height:22px;padding:0 9px 0 6px;border-radius:99px;font:700 12px Inter,sans-serif;font-variant-numeric:tabular-nums;color:#fff;background:#ffffff2b;box-shadow:inset 0 0 0 1px #ffffff40;text-shadow:none;letter-spacing:0;cursor:pointer;transition:background .6s,box-shadow .6s}
#relo svg{width:15px;height:15px;flex:none}
#relo.pl{background:#1d2754;box-shadow:inset 0 0 0 1px #8ea2ff66}
#relo.rc{background:#b8323f;box-shadow:inset 0 0 0 1px #ffd0d066}
#relo .rl-t{font-weight:600;opacity:.92}
#relo.pulsa{animation:rlPulsa .9s ease-out 2}
@keyframes rlPulsa{0%{transform:scale(1)}40%{transform:scale(1.18)}100%{transform:scale(1)}}
@media (max-height:500px){#relo{height:19px;padding:0 7px 0 5px;font-size:11px}#relo svg{width:13px;height:13px}#relo .rl-t{display:none}#hud h1 .rl-lin{gap:6px}}
@media (min-height:501px) and (max-width:999px) and (orientation:landscape){#relo .rl-t{display:none}}
@media (prefers-reduced-motion:reduce){#relo.pulsa{animation:none}}
.rl-tab{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;margin:6px 0 10px;font-size:14px}
.rl-tab b{font-weight:700}`;
  document.head.appendChild(css);
  const IC_SOL = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.6" fill="#ffd24a"/><g stroke="#ffd24a" stroke-width="2.2" stroke-linecap="round"><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></g></svg>';
  const IC_LUA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z" fill="#dfe6ff"/><circle cx="17.5" cy="5.5" r="1.1" fill="#dfe6ff"/><circle cx="20.5" cy="9" r=".8" fill="#dfe6ff"/></svg>';
  const IC_BAL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M7 21h10M4 7h16" stroke="#fff" stroke-width="2.1" stroke-linecap="round" fill="none"/><path d="M4 7l-2.6 6h5.2zM20 7l-2.6 6h5.2z" fill="#ffe3a0"/><circle cx="12" cy="4" r="1.6" fill="#fff"/></svg>';
  let el = null, modoAnt = '', txtAnt = '';
  function montar() {
    if (el || !document.getElementById('nomeEsc')) return;
    const nome = document.getElementById('nomeEsc'), lin = document.createElement('span');
    lin.className = 'rl-lin'; nome.before(lin); lin.appendChild(nome);
    el = document.createElement('button'); el.id = 'relo'; el.type = 'button';
    el.addEventListener('click', ev => { ev.stopPropagation(); try { SOM.clique(); } catch (x) { } janelaRelogio(); });
    lin.appendChild(el);
  }
  function desenhar() {
    if (!el) return;
    const e = E(), m = minutos(horaC()), rc = e.mes === RECESSO, pl = noPlantao();
    const modo = rc ? 'rc' : pl ? 'pl' : 'dia';
    const txt = modo + hhmm(m);
    if (txt === txtAnt) return; txtAnt = txt;
    el.className = modo === 'dia' ? '' : modo;
    el.innerHTML = (rc ? IC_BAL : pl ? IC_LUA : IC_SOL) + '<span>' + hhmm(m) + '</span>' + (rc ? '<span class="rl-t">Recesso</span>' : pl ? '<span class="rl-t">Plantão</span>' : '');
    el.setAttribute('aria-label', 'Relógio do escritório: ' + hhmm(m) + (rc ? ', recesso do Judiciário' : pl ? ', plantão' : ', expediente') + '. Tocar para ver o calendário.');
    if (modoAnt && modo !== modoAnt) { el.classList.remove('pulsa'); void el.offsetWidth; el.classList.add('pulsa'); }
    modoAnt = modo;
  }
  function janelaRelogio() {
    const s = jogo(); if (!s) return;
    const e = E(), h = horaC(), m = minutos(h), rc = e.mes === RECESSO, pl = noPlantao(h);
    const fimDia = (1 - h) * DIA_S;
    const proxRec = rc ? 0 : (RECESSO - e.mes - 1) * DIA_S + fimDia;
    // quanto falta para virar o turno (8h ou 18h)
    const ate = pl ? (h >= H18 ? 1 - h + H8 : H8 - h) : H18 - h;
    const nv = s.stars && s.stars.plant || 0;
    const agora = rc ? `<b>Recesso do Judiciário</b>: o fórum e os tribunais estão parados até janeiro (faltam ${tempo(fimDia)}). As salas continuam peticionando; os processos esperam no fórum e saem juntos na volta.`
      : pl ? `<b>Plantão</b>: o escritório trabalha a <b>${pct(velPlantao())}</b> até as 8h (faltam ${tempo(ate * DIA_S)}).`
      : `<b>Expediente</b>: tudo a 100% até as 18h (faltam ${tempo(ate * DIA_S)}).`;
    (window.JOGO && JOGO.janela || window.janela)('Relógio do escritório', `<div class="rl-tab"><span>Agora</span><b>${hhmm(m, 1)} · ${rc ? 'recesso' : pl ? 'plantão' : 'expediente'}</b><span>Mês</span><b>${MESES[e.mes - 1]}, ano ${e.ano} do escritório</b><span>Recesso</span><b>${rc ? 'agora, até janeiro' : 'em ' + tempo(proxRec) + ' de jogo'}</b></div>
<p>${agora}</p>
<p>O expediente vai das 8h às 18h, com tudo normal. Das 18h às 8h é plantão: petições, clientes e julgamentos andam a 70%. Um dia do jogo dura 10 minutos e vale um mês; dezembro é o recesso, quando o fórum para.</p>
<p>No plantão: Dr. Renato Dias (Plantão 24 horas) ${nv ? 'nível ' + nv + ', +' + pct(POR_NIVEL * nv) : 'dá +3% por nível'}; Escala de plantão, na Automação: ${s.auto && s.auto.plt ? 'instalada (85%)' : 'sobe para 85%'}.</p>
<p class="nt">Com o jogo fechado, o relógio e o calendário param.</p>`, [['Fechar', 'ok']]);
  }

  // ---------- falas do mentor (uma vez cada) ----------
  function cena(falas) {
    if (window.HIST && HIST.cena) HIST.cena(falas);
    else if (window.JOGO && JOGO.fala) JOGO.fala('Dica do Dr. Otávio: ' + falas[0][1], 10000);
  }
  const falaPlantao = () => cena([
    ['otavio', 'O expediente vai das 8h às 18h. Das 18h às 8h é o plantão: o escritório anda mais devagar, a 70%.'],
    ['otavio', 'O relógio fica no topo, ao lado do nome do escritório. Toque nele para ver a hora, o mês e quanto falta para o recesso.'],
    ['otavio', 'Quer noites mais rápidas? O Dr. Renato Dias, do Plantão 24 horas, e a Escala de plantão, na Automação, ajudam.']
  ]);
  const falaRecesso = () => cena([
    ['otavio', 'Chegou dezembro: é o recesso do Judiciário. O fórum e os tribunais param até janeiro.'],
    ['marina', 'Bom recesso, {doutor}! Os processos ficam aqui esperando. Em janeiro, eu julgo tudo o que ficou na fila.', 'forum'],
    ['otavio', 'As salas continuam peticionando. Na volta, as sentenças saem todas juntas.']
  ]);

  // ---------- passagem do tempo (só com o jogo aberto: o céu só anda com a tela rodando) ----------
  let pronto = false, ant = 0, ultDes = 0;
  function passou(a, b, x) { return a < x && b >= x; }
  function tick() {
    const s = jogo(); if (!s || !(typeof FX !== 'undefined')) return;
    const e = E();
    if (!pronto) { pronto = true; FX.hora(e.hora); ant = e.hora; montar(); desenhar(); return; }
    const h = FX.hora();
    if (h === ant) return;
    const virou = h < ant - 0.5;
    if (virou ? ant < H18 : passou(ant, h, H18)) comecaPlantao(e);
    if (virou ? h >= H8 : passou(ant, h, H8)) fimPlantao(e);
    if (virou) novoMes(e);
    e.hora = h; ant = h;
  }
  function comecaPlantao(e) {
    e.pl = 1;
    if (!e.f1 && e.mes !== RECESSO) { e.f1 = 1; falaPlantao(); }
  }
  function fimPlantao(e) {
    const s = jogo();
    if (e.pl) { s.cont.plant = (s.cont.plant || 0) + 1; e.pl = 0; }
  }
  function novoMes(e) {
    const s = jogo();
    e.mes++;
    if (e.mes === RECESSO) {
      s.cont.recesso = (s.cont.recesso || 0) + 1;
      if (window.JOGO.faixa) JOGO.faixa('Recesso do Judiciário', 'O fórum para até janeiro');
      if (!e.f2) { e.f2 = 1; falaRecesso(); }
    } else if (e.mes > RECESSO) {
      e.mes = 1; e.ano++; s.cont.anos = (s.cont.anos || 0) + 1;
      if (window.JOGO.faixa) JOGO.faixa('Feliz ano novo!', 'Ano ' + e.ano + ': o fórum voltou a julgar');
      // 2.0: os julgamentos parados saem espalhados, não todos no mesmo instante
      if (JOGO.espalharRecesso) JOGO.espalharRecesso();
      try { SOM.fanfarra(); } catch (x) { }
      if (s.jul && s.jul.length && JOGO.aviso) JOGO.aviso('O fórum voltou do recesso: ' + s.jul.length + (s.jul.length === 1 ? ' processo esperando' : ' processos esperando') + ' julgamento.', 5000);
    }
    if (JOGO.cache) JOGO.cache();
  }
  function laco(t) {
    try { tick(); if (t - ultDes > 250) { ultDes = t; desenhar(); } } catch (x) { }
    requestAnimationFrame(laco);
  }
  requestAnimationFrame(laco);

  // o item "Escala de plantão" (AUTO, k: plt) e a missão "Atravesse um plantão" (MIS.plant) ficam no js/jogo.js

  return {
    vel, velJul, recesso, noPlantao, velPlantao, minutos, hhmm, janela: janelaRelogio,
    // para testar (?dev): EXPD.ir(0.62) pula para as 17h50; EXPD.mes(11) põe em novembro
    ir(h) { FX.hora(h); ant = h; const e = E(); if (e) e.hora = h; txtAnt = ''; desenhar(); },
    mes(n) { const e = E(); e.mes = n; txtAnt = ''; desenhar(); },
    H8, H18
  };
})();
