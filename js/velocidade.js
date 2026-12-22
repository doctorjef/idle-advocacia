// Idle Advocacia 2.1: botão de velocidade 1× / 2×.
// Decisões do Dr. Jeferson (21/12/2026): só 1× e 2×; o 2× é por tempo: dura 5 minutos e recarrega em 20.
// - Em 2×, js/jogo.js dá o dobro de passos em logica(): pessoas, petições, elevador, julgamentos, clientes,
//   carros e o relógio do expediente andam em dobro. O tamanho do passo continua no máximo 0,05 s.
// - Ficam no relógio de verdade: obra, Passe VIP, poderes, impulso da história, missões do dia, ganho com o
//   jogo fechado, eventos (duração e intervalo) e o prazo das decisões de recurso.
// - Com cena, janela ou menu na tela, o jogo anda em 1× e o tempo do 2× não gasta.
// - Voltar para 1× guarda o tempo que sobrou; a recarga só começa quando ele acaba, e conta com o jogo fechado.
// - Save: S.vel = { on, rest (segundos que sobram), c (hora em que a recarga termina) }.
window.VELO = (() => {
  const DURA = 300, RECARGA = 20 * 60000, VEZES = 2;
  const S = () => { const s = window.JOGO && JOGO.S ? JOGO.S() : null; return s && s.set ? s : null; };
  const novo = () => ({ on: 0, rest: DURA, c: 0 });
  const E = s => s.vel || (s.vel = novo());
  const mmss = t => { t = Math.max(0, Math.ceil(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  const minutos = ms => { const m = Math.max(1, Math.ceil(ms / 60000)); return m + (m === 1 ? ' minuto' : ' minutos'); };

  const css = document.createElement('style');
  css.textContent = `
#velB{display:inline-grid;align-content:center;justify-items:center;line-height:1.05;font-variant-numeric:tabular-nums}
#velB[hidden]{display:none}
#velB b{font-size:15px;font-weight:800}
#velB small{font-size:10px;font-weight:700;opacity:.92}
#velB.on{background:#f5c542;color:#3a2205}
#velB.on small{opacity:1}
#velB.carga small{opacity:.75}
#velB.pronto{box-shadow:inset 0 0 0 2px #f5c542}
#velB.pulsa{animation:velPulsa .8s ease-out 2}
@keyframes velPulsa{0%{transform:scale(1)}40%{transform:scale(1.15)}100%{transform:scale(1)}}
/* computador: fora da faixa do topo, para não criar outra linha */
@media (min-width:1181px) and (min-height:501px){#velB{position:fixed;right:12px;top:calc(var(--hudh,64px) + 10px);min-width:56px;min-height:46px;border-radius:12px;background:#152230d9;box-shadow:0 3px 12px #0004}#velB.on{background:#f5c542}#velB.pronto{box-shadow:inset 0 0 0 2px #f5c542,0 3px 12px #0004}}
@media (max-height:500px){#velB b{font-size:13px}#velB small{font-size:9.5px}}
@media (prefers-reduced-motion:reduce){#velB.pulsa{animation:none}}`;
  document.head.appendChild(css);

  let vez = 1, ant = '', modoAnt = '';
  // chamado uma vez por quadro, com o tempo de verdade; devolve 1 ou 2
  function passo(dt, pausado) {
    const s = S(); if (!s) return (vez = 1);
    const e = E(s), agora = Date.now();
    if (e.c > agora + RECARGA) e.c = agora + RECARGA; // relógio do aparelho foi mexido
    if (e.rest <= 0 && agora >= e.c) { e.rest = DURA; e.on = 0; }
    vez = 1;
    if (e.on && e.rest > 0 && !pausado) {
      vez = VEZES; e.rest -= Math.min(dt, 10);
      if (e.rest <= 0) {
        e.rest = 0; e.on = 0; e.c = agora + RECARGA;
        JOGO.aviso('Acabou o 2×: o jogo voltou ao normal. Ele recarrega em ' + minutos(RECARGA) + ', até com o jogo fechado.', 4500);
      }
    }
    desenhar(s, e, agora);
    return vez;
  }
  function desenhar(s, e, agora) {
    const b = document.getElementById('velB'); if (!b) return;
    const some = s.tut < 3; if (b.hidden !== some) b.hidden = some; // aparece depois da primeira sentença
    const modo = e.on ? 'on' : e.rest > 0 ? 'pronto' : 'carga';
    const peq = modo === 'carga' ? Math.max(1, Math.ceil((e.c - agora) / 60000)) + ' min' : mmss(e.rest);
    const t = modo + peq; if (t === ant) return; ant = t;
    b.innerHTML = '<b>' + (e.on ? '2×' : '1×') + '</b><small>' + peq + '</small>';
    b.classList.toggle('on', modo === 'on'); b.classList.toggle('pronto', modo === 'pronto'); b.classList.toggle('carga', modo === 'carga');
    b.setAttribute('aria-pressed', e.on ? 'true' : 'false');
    if (modo !== modoAnt) {
      const dica = modo === 'on' ? 'Velocidade 2×: tocar para voltar ao normal e guardar o tempo' : modo === 'pronto' ? 'Velocidade 1×: tocar para ligar o 2×' : 'Velocidade 1×: o 2× está recarregando';
      b.setAttribute('aria-label', dica); b.title = dica;
      if (modoAnt === 'carga' && modo === 'pronto') { b.classList.remove('pulsa'); void b.offsetWidth; b.classList.add('pulsa'); }
      modoAnt = modo;
    }
  }
  function tocar() {
    const s = S(); if (!s) return;
    const e = E(s), agora = Date.now();
    if (e.on) { e.on = 0; JOGO.aviso('Velocidade normal. Ficaram guardados ' + mmss(e.rest) + ' de 2×.', 3000); }
    else if (e.rest > 0) { e.on = 1; JOGO.aviso('Velocidade 2×: o escritório anda em dobro por ' + mmss(e.rest) + '. Toque de novo para parar e guardar o tempo.', 4000); }
    else return JOGO.aviso('O 2× está recarregando: volta em ' + minutos(e.c - agora) + '.', 3000);
    JOGO.salvar();
  }
  return { passo, tocar, novo, vez: () => vez, DURA, RECARGA };
})();
