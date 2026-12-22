// Idle Advocacia 3.0 — o escritório global: a sede mundial, os diretores, os casos internacionais e os marcos.
//
// A IDEIA: até a 2.9, o país que ficava para trás parava no tempo. Agora vale a pena cuidar de todos:
//   1. BÔNUS MUNDIAL: cada andar construído, em qualquer país, dá +1% ao que TODOS os escritórios faturam; país completo, +5%.
//   2. DIRETORES: quem viaja deixa o escritório com o parceiro do lugar. A obra continua e parte do faturamento é guardada.
//   3. CASOS INTERNACIONAIS: casos especiais de dois países; os dois escritórios recebem.
//   4. MARCOS: a tela com tudo o que o jogador já construiu.
// Nada de "dinheiro do nada": cada valor aparece com a conta e a origem. Os números ficam em MUNDO (js/dados.js, ao lado do RITMO).
//
// JOGO SALVO (campos novos e opcionais): S.cont.dir, S.cont.casoInt, S.cont.mundo, S.cont.cap2, S.marcosV e, no caso em
// andamento, S.caso.k2 (o outro país). O país parado usa S.mundos[k].saiu, que já existia.
// js/paises.js, js/jogo.js, js/casos.js e js/historia.js chamam: GLOBAL.mult, aberta, voltar, tick, painel, acao, podeCaso, querCaso…
const GLOBAL = (() => {
  let J = null;
  const S = () => J.S();
  const PRONTOS = () => ORDEM_PAISES.filter(k => !PAISES[k].breve);
  const DIRETOR = k => k === 'br' ? 'marta' : PAISES[k].personagem;
  const nomeDir = k => { const p = HIST.PERS[DIRETOR(k)]; return p ? (typeof p.n === 'function' ? p.n() : p.n) : 'Equipe'; };

  // ---------- 1. o bônus mundial ----------
  // cidades que contam: no Brasil, as 4 primeiras (as outras seguem opcionais); nos outros países, todas
  const nCid = k => k === 'br' ? MUNDO.cidadesBR : PAISES[k].cidades.length;
  const areasDe = (k, c) => daCidade(PAISES[k].areas || RITMO.areas, c);
  const andaresTot = k => { let t = 0; for (let c = 0; c < nCid(k); c++) t += areasDe(k, c) - 1; return t; };
  function andares(k, w = VIAGEM.mundo(k)) {
    if (!w) return 0; const f = w.filial || 0, lim = nCid(k); let t = 0;
    for (let c = 0; c < Math.min(f, lim); c++) t += areasDe(k, c) - 1;      // cidade que já passou conta inteira
    if (f < lim) t += Math.min(w.n, areasDe(k, f)) - 1;
    return t;
  }
  const completo = k => andares(k) >= andaresTot(k);
  // a sede mundial abre quando o jogador tem escritório em 2 países
  const aberta = () => { const m = J && S() && S().mundos; return !!m && Object.keys(m).length > 0; };
  const bonus = () => aberta() ? PRONTOS().reduce((t, k) => { const a = andares(k); return t + a * MUNDO.andar + (a && a >= andaresTot(k) ? MUNDO.pais : 0); }, 0) : 0;
  // guardado: só muda quando muda o prédio, a cidade ou o país (é chamado muitas vezes por segundo)
  let cv = 1, cs, cn, cf, cp, cm;
  function mult() {
    const s = J && S(); if (!s) return 1;
    if (s !== cs || s.n !== cn || s.filial !== cf || s.pais !== cp || s.mundos !== cm) { cs = s; cn = s.n; cf = s.filial; cp = s.pais; cm = s.mundos; cv = 1 + bonus(); }
    return cv;
  }
  const horas = s => fmtT(s).replace(' 0 min', '');
  const pct = x => NF1.format(Math.round(x * 1000) / 10) + '%';

  // ---------- 2. os diretores: o escritório de quem viajou não para mais ----------
  const REND = {};                                       // faturamento por segundo de cada escritório parado
  function porSeg(k) {
    const w = VIAGEM.mundo(k); if (!w || k === paisAgora()) return 0;
    const c = REND[k]; if (c && c.w === w && c.m === mult()) return c.v;
    const v = J.ritmoDe(Object.assign({}, S(), w, { pais: k })); REND[k] = { w, m: mult(), v }; return v;
  }
  const fora = (w, agora = Date.now()) => Math.max(0, (agora - (w.saiu || agora)) / 1000);
  const guardado = (v, s) => v * Math.min(s, MUNDO.dirTeto) * MUNDO.dirParte;
  // js/jogo.js chama depois de voltar a um país: paga na hora (nada fica pendente) e mostra o relatório com a conta
  function voltar(k, saiu, obraPronta) {
    const s = fora({ saiu }); if (s < 60) { if (obraPronta) J.faixa(ANDAR_NOME(obraPronta) + ' pronto!', SETORES[obraPronta].n); return; }
    const rs = J.ritmoDe(S()), v = guardado(rs, s);
    if (!(v > 0) && !obraPronta) return;
    S().cont.dir = (S().cont.dir || 0) + 1;
    if (v > 0) J.ganhar(v, 'guardado por ' + nomeDir(k));
    const t = Math.min(s, MUNDO.dirTeto);
    J.janela('Relatório: ' + nomeDir(k), `<div class="gl-rel"><div class="gl-ret">${HIST.PERS[DIRETOR(k)].svg()}</div><div><p>Você ficou fora ${horas(s)}. ${obraPronta ? `A obra do <b>${ANDAR_NOME(obraPronta)}</b> (${SETORES[obraPronta].n}) ficou pronta.` : S().obra ? 'A obra do ' + ANDAR_NOME(S().obra.i) + ' continuou andando.' : 'O escritório está em ordem.'}</p>${v > 0 ? `<div class="big">${R(v)}</div><p class="nt">A conta: o escritório fatura ${R(rs)} por segundo com os coordenadores. Guardamos ${pct(MUNDO.dirParte)} disso por ${horas(t)}${s > MUNDO.dirTeto ? ' (o limite)' : ''}. Já está no cofre.</p>` : '<p class="nt">Sem coordenadores em todas as etapas, o faturamento esperou por você.</p>'}</div></div>`, [['Obrigad' + (S().trat === 'Dra.' ? 'a' : 'o') + '!', 'ok']]);
  }

  // ---------- 3. casos internacionais (a tela e as regras são de js/casos.js) ----------
  const podeCaso = (c, p) => c.dupla.includes(p) && c.dupla.every(k => !PAISES[k].breve && VIAGEM.mundo(k));
  const querCaso = () => !!(window.HIST && HIST.querCaso && HIST.querCaso());
  const outro = (c, p) => c.dupla.find(k => k !== p);
  const nota = k2 => ` É um caso internacional: o escritório ${PAISES[k2].em} também recebe a parte dele, pela mesma conta.`;
  const parte = c => { const p = PAISES[c.k2], w = VIAGEM.mundo(c.k2); return p && w ? porSeg(c.k2) * c.seg : 0; };
  const comMoeda = (k, v) => PAISES[k].moeda + '\u00a0' + fmt(v);
  const notaFim = c => { const v = parte(c); return v > 0 ? `<p class="nt"><b>${PAISES[c.k2].nome}:</b> ${nomeDir(c.k2)} guardou ${comMoeda(c.k2, v)} no cofre de lá, pela mesma conta.</p>` : ''; };
  function receberCaso(c) {
    const s = S(), v = parte(c), w = VIAGEM.mundo(c.k2);
    s.cont.casoInt = (s.cont.casoInt || 0) + 1;
    if (v > 0 && w && c.k2 !== paisAgora()) { w.cash = (w.cash || 0) + v; w.life = (w.life || 0) + v; s.lifeTot = (s.lifeTot || 0) + v / PAISES[c.k2].ganho; }
  }

  // ---------- a tela "Sede mundial" (aba do botão Filiais) ----------
  const tab = (id, sel, t) => `<button id="${id}" role="tab" aria-selected="${sel}">${t}</button>`;
  const falta = () => 'Abra o escritório em outro país (aba Passaporte) e a sede mundial começa a funcionar.';
  function linha(k) {
    const p = PAISES[k], w = VIAGEM.mundo(k), a = andares(k), t = andaresTot(k), at = k === paisAgora();
    if (!w) return `<div class="gl-p fecha">${VIAGEM.bandeira(p)}<div class="gl-t"><b>${p.nome}</b><span>${VIAGEM.falta(k) ? '🔒 ' + VIAGEM.falta(k) : 'Pronto para a primeira viagem'}</span></div><em>até +${pct(t * MUNDO.andar + MUNDO.pais)}</em></div>`;
    let d = 'Você está aqui', bt = '<span></span>';
    if (!at) {
      const s = Math.floor(fora(w) / 30) * 30, v = guardado(porSeg(k), s), o = w.obra && w.obra.fim ? (w.obra.fim - Date.now()) / 1000 : null;
      d = `${nomeDir(k)} cuida daqui` + (v > 0 ? ` · guardou <b>${comMoeda(k, v)}</b>${s >= MUNDO.dirTeto ? ' (limite)' : ''}` : '') + (o === null ? '' : o > 0 ? ` · obra: faltam ${fmtT(Math.max(60, o))}` : ' · <b>obra pronta!</b>');
      bt = `<button class="hire" id="vi_${k}">Voltar</button>`;
    }
    return `<div class="gl-p${at ? ' aqui' : ''}">${VIAGEM.bandeira(p)}<div class="gl-t"><b>${p.nome}</b><span>${d}</span></div><em>+${pct(a * MUNDO.andar + (a >= t ? MUNDO.pais : 0))}</em>${bt}<div class="prog" title="${a} de ${t} andares"><i style="width:${(100 * a / t).toFixed(0)}%"></i></div><small>${a} de ${t} andares${a >= t ? ' · país completo' : ''}</small></div>`;
  }
  function painel() {
    const s = S(), b = bonus(), ab = aberta(), br = ORDEM_PAISES.filter(k => PAISES[k].breve).length;
    return `<div class="ph"><div><h2>Sede mundial</h2><p class="sb">Cada andar, em qualquer país, dá <b>+${pct(MUNDO.andar)}</b> ao que <b>todos</b> os seus escritórios faturam. País completo: mais ${pct(MUNDO.pais)}.</p></div><button class="x" id="pX">Fechar</button></div>${VIAGEM.abas('sede')}
      <div class="gl-topo"><div><small>Bônus mundial</small><b>${ab ? '+' + pct(b) : 'em breve'}</b></div><button class="up" id="gl_marcos"><small>Tudo o que você construiu</small><b>Ver os marcos</b></button></div>
      ${ab ? '' : `<p class="nt">${falta()}</p>`}
      <div class="gl-ps">${PRONTOS().map(linha).join('')}</div>${br ? `<p class="nt">Mais ${br} ${br === 1 ? 'país chega' : 'países chegam'} em breve.</p>` : ''}
      <h3 class="sub">Quem cuida quando você viaja</h3><p class="nt">A obra continua, e o parceiro do lugar guarda ${pct(MUNDO.dirParte)} do que os coordenadores faturam, por até ${horas(MUNDO.dirTeto)}. Você recebe quando volta.</p>
      <h3 class="sub">Casos internacionais · ${s.cont.casoInt || 0}</h3><p class="nt">São casos especiais de dois países em que você tem escritório. Os dois recebem o prêmio, cada um na sua moeda. Aparecem mais durante as obras.</p>${HIST.carta ? HIST.carta() : ''}`;
  }
  function acao(id) {
    if (id === 'vA_sede') { J.selecionar({ k: 'sede' }); return true; }
    if (id === 'gl_marcos') { marcos(); return true; }
    return false;
  }

  // ---------- 4. os marcos: a cidade de todos os prédios que o jogador já fez ----------
  const COR = { br: ['#2f8f5a', '#1f6b45'], pt: ['#c9563c', '#9a3a2a'], us: ['#4a6fb0', '#2f4c80'], gb: ['#8a4a5a', '#63303e'], fr: ['#6a78c0', '#48549a'], jp: ['#c85a6a', '#963a48'], ae: ['#c99a3a', '#96702a'] };
  function predios(k) {
    const w = VIAGEM.mundo(k); if (!w) return []; const l = [], f = w.filial || 0;
    for (let c = 0; c <= f; c++) l.push({ n: c < f ? areasDe(k, c) : w.n, nome: ((k === 'br' ? CIDADES[c] : PAISES[k].cidades[c]) || 'Filial ' + c).replace('Filial ', '').replace('Seu primeiro escritório', 'Sede'), agora: c === f && k === paisAgora() });
    return l;
  }
  function desenho() {
    let x = 14, h = ''; const CH = 118, AL = 9, LG = 17;
    ORDEM_PAISES.forEach(k => {
      const l = predios(k), p = PAISES[k], x0 = x, [c1, c2] = COR[k] || COR.br;
      if (!l.length) { h += `<path d="M${x} ${CH}v-34h15v34" class="gl-v"/><text x="${x + 7.5}" y="${CH - 14}" class="gl-q">?</text>`; x += 22; }
      l.forEach(q => {
        const al = 8 + q.n * AL, y = CH - al;
        h += `<g><title>${esc(q.nome)}: ${q.n - 1} andares</title><rect x="${x}" y="${y}" width="${LG}" height="${al}" rx="1.5" fill="${c1}"/><rect x="${x + LG - 5}" y="${y}" width="5" height="${al}" rx="1.5" fill="${c2}"/><path d="M${x - 1} ${y}h${LG + 2}" stroke="#e9b53a" stroke-width="2"/>`;
        for (let i = 0; i < q.n; i++) h += `<path d="M${x + 2.5} ${CH - 5 - i * AL}h3.2M${x + 7.6} ${CH - 5 - i * AL}h3.2" stroke="#ffe9a8" stroke-width="3.6"/>`;
        if (q.agora) h += `<path d="M${x + LG / 2} ${y - 5}l-4.5 -7h9z" fill="#e9b53a"/>`;
        h += '</g>'; x += LG + 5;
      });
      const m = (x0 + x - 5) / 2; h += `<svg x="${m - 9}" y="${CH + 6}" width="18" height="12" viewBox="0 0 30 20"${l.length ? '' : ' opacity=".45"'}>${p.bandeira}</svg>`;
      x += 11;
    });
    return `<div class="gl-ceu" tabindex="0" role="img" aria-label="Todos os prédios que você já construiu, país por país"><svg viewBox="0 0 ${x + 4} 142" style="width:100%;max-width:${Math.round((x + 4) * 1.35)}px;min-width:${Math.round((x + 4) * 0.8)}px">${h}<path d="M0 ${CH + .5}H${x + 4}" stroke="#ffffff55"/></svg></div>`;
  }
  function numeros() {
    const s = S(), c = s.cont, pr = ORDEM_PAISES.map(predios), nA = pr.reduce((t, l) => t + l.reduce((a, q) => a + q.n - 1, 0), 0), nC = pr.reduce((t, l) => t + l.length, 0), nP = pr.filter(l => l.length).length;
    const H = s.hist2 || {}, caps = Object.keys(H.feitos || {}).length + Object.keys((H.p2 && H.p2.feitos) || {}).length;
    const u = (n, a, b) => [fmtD(n), n === 1 ? a : b];
    return [u(nA, 'andar construído', 'andares construídos'), u(nC, 'cidade', 'cidades'), u(nP, 'país', 'países'), u(s.julgados || 0, 'sentença ganha', 'sentenças ganhas'), u(c.pet || 0, 'petição', 'petições'), u(c.cli || 0, 'cliente atendido', 'clientes atendidos'),
      u(c.caso || 0, 'caso especial', 'casos especiais'), u(c.casoInt || 0, 'caso internacional', 'casos internacionais'), u(caps, 'capítulo da história', 'capítulos da história'), u(STARS.filter(x => (s.stars || {})[x.k]).length, 'Super Gerente', 'Super Gerentes'),
      u(CONQ.filter(q => s.conq[q.k]).length, 'conquista', 'conquistas'), ...(s.expd && s.expd.ano > 1 ? [u(s.expd.ano - 1, 'ano de escritório', 'anos de escritório')] : [])].filter((x, i) => i < 4 || x[0] !== '0');
  }
  const fmtD = x => x < 1e6 ? Math.floor(x).toLocaleString('pt-BR') : fmt(x);
  function marcos() {
    const s = S(), lema = HIST.lema && HIST.lema(), prox = ORDEM_PAISES.find(k => !PAISES[k].breve && !VIAGEM.mundo(k));
    if (J.selecionar) J.selecionar(null);
    J.janela(s.nome ? s.nome + ' no mundo' : 'O seu escritório no mundo', `<div class="gl-m">${desenho()}<div class="gl-n">${numeros().map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('')}</div>
      <p>Tudo o que você faturou, na medida do primeiro escritório: <b>${RS(s.lifeTot || 0)}</b>.${aberta() ? ' Bônus mundial: <b>+' + pct(bonus()) + '</b>.' : ''}</p>${lema ? `<p class="gl-l">“${esc(lema)}”</p>` : ''}${prox ? `<p class="nt">Próximo país: <b>${PAISES[prox].nome}</b>${VIAGEM.falta(prox) ? '. ' + VIAGEM.falta(prox) + '.' : ', já liberado no Passaporte.'}</p>` : ORDEM_PAISES.some(k => PAISES[k].breve) ? '' : '<p class="nt">Você tem escritório em todos os países do jogo.</p>'}</div>`, [['Continuar', 'ok']]);
    const c = document.querySelector('.gl-ceu'); if (c) c.scrollLeft = c.scrollWidth;
  }

  // ---------- o globo dourado no telhado, quando a sede mundial funciona ----------
  let globo = null;
  function telhado(dt) {
    const on = aberta();
    if (on && !globo) {
      const B = Bloco(); globo = new THREE.Group(); globo.position.set(13.1, 1.95, 5.2);
      const base = new THREE.Group(), OURO = 0xd9a93a;
      B.cil(0.55, 0.7, 0.5, 0x2c3a50, 0, -1.35, 0, 14); B.cil(0.07, 0.07, 0.5, OURO, 0, -1.0, 0, 8); B.malha(MAT_V, true, base); globo.add(base);
      // a bola, os 3 meridianos e o equador numa peça só
      const g = globo.gira = new THREE.Group(), G = Bloco(); g.rotation.z = 0.4;
      G.peca(new THREE.SphereGeometry(0.62, 18, 12), 0x2f6f9f, 0, 0, 0);
      for (let i = 0; i < 3; i++) G.peca(new THREE.TorusGeometry(0.7, 0.035, 5, 28), OURO, 0, 0, 0, 0, i * Math.PI / 3);
      G.peca(new THREE.TorusGeometry(0.7, 0.035, 5, 28), OURO, 0, 0, 0, Math.PI / 2);
      G.malha(MAT_V, true, g); globo.add(g); TELHADO.add(globo);
    }
    if (globo) { globo.visible = on; if (on) globo.gira.rotation.y += dt * 0.35; }
  }

  // ---------- uma vez por segundo ----------
  function tick() {
    const s = S(); if (!s) return;
    const b = Math.round(bonus() * 100); if (b > (s.cont.mundo || 0)) s.cont.mundo = b;
    s.cont.cap2 = Object.keys((s.hist2 && s.hist2.p2 && s.hist2.p2.feitos) || {}).length;
    // quem já jogava vê os marcos uma vez, ao abrir a 3.0; quem começa agora encontra a tela pelo botão
    if (s.marcosV === undefined) { if ((s.filial || 0) < 1 && !aberta()) s.marcosV = 0; else if (J.telaLivre() && cmpVersao(s.notas || '0', VERSAO_JOGO) >= 0) { s.marcosV = 1; marcos(); } }
  }

  const css = document.createElement('style'); css.textContent = `
.gl-topo{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;background:var(--wall2);border-radius:14px;padding:9px 12px;box-shadow:inset 0 0 0 2px var(--gold)}.gl-topo div{display:grid}.gl-topo small{font-size:12px;color:var(--mut)}.gl-topo>div>b{font:800 22px Rubik,sans-serif;color:var(--gold2)}.gl-topo button{display:grid;line-height:1.15;min-height:44px;padding:5px 14px}.gl-topo button small{color:inherit;opacity:.9;font-size:11px}
.gl-ps{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:8px}
.gl-p{display:grid;grid-template-columns:30px minmax(0,1fr) auto auto;gap:4px 9px;align-items:center;background:var(--wall2);border-radius:12px;padding:8px 10px}.gl-p.aqui{box-shadow:inset 0 0 0 2px var(--gold)}.gl-p.fecha{opacity:.75}
.gl-t{display:grid;line-height:1.25;min-width:0}.gl-t b{font-size:14.5px}.gl-t span{font-size:12px;color:var(--mut)}.gl-t span b{font-size:12px;color:var(--ink)}.gl-p em{font-style:normal;font-weight:800;font-size:14px;color:var(--gold2)}.gl-p .hire{min-height:38px;padding:3px 11px;font-size:13px;font-weight:700}
.gl-p .prog{grid-column:1/3;height:7px}.gl-p>small{grid-column:3/-1;font-size:11px;color:var(--mut);text-align:right}
.gl-rel{display:grid;grid-template-columns:64px 1fr;gap:12px;align-items:start}.gl-ret svg{width:64px;height:64px;display:block}.gl-rel p{margin:0 0 6px}
.gl-m{display:grid;gap:10px}.gl-m p{margin:0}.gl-ceu{overflow-x:auto;border-radius:12px;background:linear-gradient(#23385c,#7a5a72 70%,#d9906a)}.gl-ceu svg{display:block;height:auto;margin:0 auto}.gl-ceu svg svg{margin:0}
.gl-v{fill:none;stroke:#ffffff77;stroke-width:1.2;stroke-dasharray:3 3}.gl-q{font:800 13px Rubik,sans-serif;fill:#ffffff99;text-anchor:middle}
.gl-n{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:7px}.gl-n div{display:grid;background:var(--wall2);border-radius:10px;padding:6px 10px;line-height:1.2}.gl-n b{font:800 18px Rubik,sans-serif;color:var(--gold2)}.gl-n span{font-size:12px;color:var(--mut)}
.gl-l{font-style:italic;font-weight:700;text-align:center}.gl-c{display:grid;gap:4px;margin:0;padding:0;list-style:none}.gl-c li{display:grid;grid-template-columns:30px 1fr;gap:9px;align-items:center;font-size:13.5px;background:var(--wall2);border-radius:9px;padding:5px 9px}.gl-c li.falta{opacity:.55}
#dlg:has(.gl-m){max-width:min(680px,94vw)}
@media (max-height:500px){#dlg:has(.gl-m){max-width:min(700px,94vw);padding:10px 14px}#dlg:has(.gl-m) h2{font-size:17px;margin-bottom:4px}#dlg:has(.gl-m) .btns{margin-top:8px}.gl-m{gap:6px}.gl-m p{font-size:12.5px;line-height:1.25}.gl-ceu>svg{height:112px;width:auto!important;min-width:0!important}.gl-n{grid-template-columns:repeat(4,1fr);gap:5px}.gl-n div{padding:3px 8px;grid-template-columns:auto 1fr;gap:5px;align-items:baseline}.gl-n b{font-size:14px}.gl-n span{font-size:11px;line-height:1.1}
 .gl-ps{grid-template-columns:1fr;gap:6px}.gl-p{padding:6px 8px}.gl-topo{padding:6px 10px}.gl-topo>div>b{font-size:18px}.gl-rel{grid-template-columns:48px 1fr}.gl-ret svg{width:48px;height:48px}}`;
  document.head.appendChild(css);

  return { ligar: j => { J = j; }, mult, bonus, aberta, andares, andaresTot, completo, porSeg, voltar, podeCaso, querCaso, outro, nota, notaFim, receberCaso, painel, acao, marcos, tick, telhado, horas, nomeDir, DIRETOR, tab };
})();
window.GLOBAL = GLOBAL;

// ---------- as histórias internacionais (mesmo formato de CASOS_LISTA, em js/casos.js; dupla = os 2 países) ----------
// a área é sempre a 0 ou a 1, para poderem chegar com o prédio baixo. Só aparecem com escritório nos dois países.
CASOS_LISTA.push(
  { k: 'i_queijo', a: 0, dupla: ['br', 'pt'], t: 'O queijo que atravessou o mar', n: { br: 'Seu Abílio', pt: 'Sr. Abílio' }, r: { fundo: '#7a5a2e', pele: '#e0ae88', cab: '#8a8a8a', est: 'calvo', roupa: '#f2efe8', bigode: '#8a8a8a', ruga: 1 },
    f: 'Dois primos, um em Minas e outro em Lisboa, dizem que o queijo da avó é só seu. Os dois vendem com a mesma foto dela no rótulo.',
    prova: [['O caderno da avó: “receita para todos os netos”', 2, 'A avó resolveu o caso há quarenta anos, a lápis.'], ['Foto dos primos pequenos na cozinha', 1, 'Mostra que os dois aprenderam. Falta de quem é a receita.'], ['Um queijo de cada, para provar', 0, 'Os dois ótimos. Ninguém decidiu nada, mas todos repetiram.']],
    perg: [['Quem ensinou a receita ao senhor?', 2, '“A avó.” E ao primo? “…A avó também.”'], ['Qual dos dois vende mais?', 1, '“Depende do mês.” Pouco ajudou.'], ['O senhor prefere goiabada ou marmelada?', 0, 'Começou outra briga, essa sem solução.']],
    fim: [['A receita é da família: os dois vendem, cada um no seu país, com a foto da avó', 2, 'Os primos se abraçaram pela tela do computador.'], ['Família não deveria brigar', 1, 'Verdade. Mas quem pode vender?'], ['O melhor queijo é o que está mais perto', 0, 'Aplausos só de quem estava com fome.']] },
  { k: 'i_fado', a: 1, dupla: ['br', 'pt'], t: 'O samba que virou fado', n: { br: 'Jandira', pt: 'Jandira' }, r: { fundo: '#5a2a4a', pele: '#7a4a2c', sombra: '#693d22', cab: '#1a1210', est: 'cacheado', roupa: '#d9a93a', brinco: 1 },
    f: 'A compositora ouviu, numa casa de fados, o samba dela cantado bem devagar. O cantor jura que a música lhe “veio num sonho”.',
    prova: [['Gravação antiga do samba, com a data', 2, 'Cinco anos antes do sonho.'], ['Um músico que acha as duas parecidas', 1, 'Parecidas, sim. Mas quem fez primeiro?'], ['O violão dela', 0, 'Bonito. E calado.']],
    perg: [['O senhor esteve no Brasil antes do sonho?', 2, '“Estive… numa roda de samba.” O sonho acordou.'], ['O senhor compõe há muito tempo?', 1, '“Trinta anos.” Não respondeu ao principal.'], ['O senhor canta um pedacinho?', 0, 'Cantou tão bem que a sala pediu bis.']],
    fim: [['A música nasceu antes, com data: ele pode cantar, com o nome dela e a parte dela', 2, 'Hoje eles cantam juntos, uma noite em cada ritmo.'], ['Todo artista merece respeito', 1, 'Os dois lados concordaram, cada um a seu favor.'], ['Sonho não paga direito autoral', 0, 'Rimou, mas não convenceu.']] },
  { k: 'i_mala', a: 1, dupla: ['br', 'us'], t: 'A mala trocada', n: { br: 'Sônia', us: 'Sônia' }, r: { fundo: '#2f6f9f', pele: '#efc6a4', cab: '#8a5a2e', est: 'rabo', roupa: '#3d8a6e', oculos: '#5a3a2a' },
    f: 'Ela saiu do Brasil com uma mala de brigadeiros e abriu, em Nova York, uma mala de sapatos de palhaço. A companhia diz que “mala é mala”.',
    prova: [['O recibo com o número da mala dela', 2, 'O número do recibo e o da mala entregue não batem.'], ['Foto dos brigadeiros antes da viagem', 1, 'Deu para ver o que se perdeu, não quem errou.'], ['O sapato de palhaço', 0, 'Fez barulho quando alguém apertou.']],
    perg: [['O número da etiqueta foi conferido na entrega?', 2, '“Naquele dia… não.” Era só isso.'], ['Quantas malas se perdem por dia?', 1, '“Poucas!” E essa foi uma delas.'], ['O palhaço conseguiu trabalhar?', 0, '“Descalço.” Todos ficaram com pena do palhaço.']],
    fim: [['A companhia recebeu uma mala com número e devolveu outra: paga o que se perdeu', 2, 'Simples como conferir uma etiqueta.'], ['Eram trezentos brigadeiros', 1, 'Houve um suspiro geral, mas faltou a etiqueta.'], ['Sapato de palhaço não se come', 0, 'Ninguém tinha pensado em discordar.']] },
  { k: 'i_farol', a: 0, dupla: ['pt', 'us'], t: 'O farol do bisavô', n: { pt: 'Sr. Duarte', us: 'Sr. Duarte' }, r: { fundo: '#24405e', pele: '#d9a07a', sombra: '#c68e6a', cab: '#cfcac2', est: 'bone', roupa: '#24476b', barba: '#cfcac2', ruga: 1 },
    f: 'Uma placa em Miami diz que o farol foi feito por “autor desconhecido”. O neto de um pedreiro português guarda o desenho original em casa.',
    prova: [['O desenho original, com assinatura e data', 2, 'O autor deixou de ser desconhecido na mesma hora.'], ['Cartas do bisavô falando de “um farol do outro lado”', 1, 'Lindas. Há muitos faróis do outro lado.'], ['Uma pedra que ele trouxe de lembrança', 0, 'Era uma pedra.']],
    perg: [['Alguém procurou o autor antes de fazer a placa?', 2, '“Era tarde, e a placa era pequena.” Silêncio.'], ['Quantas pessoas trabalharam na obra?', 1, '“Umas vinte.” Mas só uma assinou o desenho.'], ['O farol ainda acende?', 0, '“Toda noite.” Bonito, mas não ajudou.']],
    fim: [['Há desenho, data e assinatura: a placa deve ter o nome dele', 2, 'A placa nova tem nome, e a família inteira foi à festa.'], ['O bisavô atravessou o mar para trabalhar', 1, 'Comoveu. Faltou ligar o desenho ao farol.'], ['Desconhecido é quem escreveu a placa', 0, 'Quem escreveu a placa estava na sala.']] },
  { k: 'i_cha', a: 0, dupla: ['us', 'gb'], t: 'O bule que apitava', n: { us: 'Sra. Collins', gb: 'Sra. Collins' }, r: { fundo: '#4a5a4a', pele: '#f1c9a5', cab: '#d8b878', est: 'coque', roupa: '#6a4f8a', brinco: 1, ruga: 1 },
    f: 'O bule comprado em Londres apita o hino errado em Nova York. O vendedor diz que é só “sotaque”.',
    prova: [['A caixa, que prometia “apito sem música”', 2, 'Sem música. Estava em letras grandes.'], ['Os vizinhos que acordam às cinco', 1, 'Provam o barulho, não a promessa.'], ['Um chá para todos', 0, 'Muito agradável. E o caso ficou parado.']],
    perg: [['O senhor testou o bule antes de vender?', 2, '“Testei a tampa.” E o apito? “…Não.”'], ['O bule é bonito?', 1, '“Muito.” Ninguém negava.'], ['O senhor sabe assobiar?', 0, 'Sabia. Por muito tempo.']],
    fim: [['Prometeu apito sem música e entregou uma banda: troque o bule', 2, 'O bule novo só faz “fiu”.'], ['Ela só queria tomar chá em paz', 1, 'Quem não quer? Faltou a promessa da caixa.'], ['Que toque ao menos a música certa', 0, 'O vendedor aceitou depressa demais.']] },
  { k: 'i_guarda', a: 0, dupla: ['gb', 'fr'], t: 'Dois guarda-chuvas e um trem', n: { gb: 'Oliver', fr: 'Olivier' }, r: { fundo: '#3a3f5a', pele: '#e3b48e', cab: '#5a4030', est: 'penteado', roupa: '#8a6a4a', gravata: '#2c3a50' },
    f: 'No trem entre Londres e Paris, dois passageiros saíram com o guarda-chuva um do outro. Cada um diz que ficou com o pior.',
    prova: [['As iniciais gravadas nos dois cabos', 2, 'O. T. e O. B. Bastou ler.'], ['A nota de compra de um deles', 1, 'Prova que ele tinha um. Não prova qual.'], ['A previsão do tempo', 0, 'Chuva. Nos dois lugares.']],
    perg: [['O que está gravado no cabo do seu?', 2, '“As minhas inic… ah.” Resolvido pela metade ali mesmo.'], ['Em que banco o senhor sentou?', 1, '“Ao lado dele.” Explica a troca.'], ['O senhor se molhou?', 0, 'Os dois se molharam. Empate.']],
    fim: [['Cada cabo tem um dono: destroquem, e está resolvido', 2, 'Eles destrocaram. E combinaram um café.'], ['Foi um engano honesto', 1, 'Foi. E os guarda-chuvas?'], ['Fiquem com os dois', 0, 'Matematicamente, não ajudou.']] },
  { k: 'i_pao', a: 1, dupla: ['pt', 'fr'], t: 'A padaria das duas vitrines', n: { pt: 'Dona Celeste', fr: 'Dona Celeste' }, r: { fundo: '#8a5038', pele: '#e8c2a0', cab: '#4a2c1a', est: 'lenco', roupa: '#f2efe8', ruga: 1 },
    f: 'Ela abriu uma padaria portuguesa em Paris, e o vizinho copiou a vitrine inteira: até o vaso rachado.',
    prova: [['Foto da vitrine dela, um ano antes da outra', 2, 'Com o mesmo vaso, rachado no mesmo lugar.'], ['Clientes que entraram na loja errada', 1, 'Mostra a confusão. Faltava mostrar quem copiou.'], ['Uma bandeja de doces', 0, 'A bandeja voltou vazia.']],
    perg: [['Por que o seu vaso também é rachado?', 2, '“É… moda.” Ninguém mais conhecia essa moda.'], ['Quando o senhor abriu a loja?', 1, '“Depois dela.” Já é alguma coisa.'], ['Qual doce o senhor recomenda?', 0, 'Todos anotaram a resposta. Do caso, nada.']],
    fim: [['Copiar até a rachadura não é coincidência: mude a vitrine', 2, 'O vizinho mudou. E passou a comprar pão com ela.'], ['Ela trabalha desde as quatro da manhã', 1, 'Admirável. Mas e a vitrine?'], ['Há vasos melhores para copiar', 0, 'O dono do vaso se ofendeu.']] },
  { k: 'i_carta', a: 0, dupla: ['br', 'jp'], t: 'A carta de setenta anos', n: { br: 'Dona Hana', jp: 'Dona Hana' }, r: { fundo: '#7a3a48', pele: '#f0cfa8', sombra: '#ddb890', cab: '#d8d4cc', est: 'coque', roupa: '#5f7f9a', oculos: '#4a4a4a', ruga: 1 },
    f: 'A avó veio menina para o Brasil. Uma casa pequena no Japão ficou “para quem voltasse um dia”. A prefeitura de lá não sabe quem é a família.',
    prova: [['O registro da viagem de navio, com nome e aldeia', 2, 'Nome, data e aldeia: tudo no mesmo papel.'], ['Uma foto da casa', 1, 'A casa é essa. Falta provar de quem.'], ['Uma receita de família', 0, 'Todos quiseram copiar. A prefeitura também.']],
    perg: [['O nome da aldeia está no registro de vocês?', 2, 'O funcionário procurou com calma. Estava.'], ['A casa ainda está de pé?', 1, '“Está, e os vizinhos cuidam do jardim.”'], ['Chove muito por lá?', 0, '“Em junho, sim.” Informação bonita e inútil.']],
    fim: [['Os dois registros têm o mesmo nome e a mesma aldeia: a casa é da família', 2, 'Dona Hana voltou, e os vizinhos a esperavam no portão.'], ['Setenta anos é muito tempo', 1, 'É. Por isso o papel certo faz falta.'], ['Quem cuida do jardim devia ficar com a casa', 0, 'Os vizinhos agradeceram e disseram que não.']] },
  { k: 'i_bici', a: 1, dupla: ['fr', 'jp'], t: 'A bicicleta dobrável demais', n: { fr: 'Camille', jp: 'Kenji' }, r: { fundo: '#2f6a5e', pele: '#e8b894', cab: '#111111', est: 'curto', roupa: '#4f7fb0' },
    f: 'A bicicleta desenhada em Paris e montada em Tóquio dobra sozinha no meio da rua. Cada fábrica diz que a culpa é da outra.',
    prova: [['O desenho com a medida do parafuso', 2, 'O desenho pedia um; montaram com outro.'], ['Vídeo da bicicleta dobrando sozinha', 1, 'Assustador. Mas de quem é o erro?'], ['A buzina', 0, 'Funciona muito bem.']],
    perg: [['Que parafuso foi usado na montagem?', 2, '“O menor… acabou o outro.” Estava ali a resposta.'], ['Quantas foram vendidas?', 1, '“Duzentas.” Bom saber, para avisar os donos.'], ['O senhor vem de bicicleta?', 0, '“Hoje vim de trem.” Entendido.']],
    fim: [['O desenho estava certo e o parafuso, não: quem montou conserta todas', 2, 'As duzentas bicicletas voltaram a dobrar só quando pedem.'], ['Alguém podia ter se machucado', 1, 'Podia, e ninguém quer isso. Mas quem conserta?'], ['Andar a pé é mais saudável', 0, 'Ninguém tinha vindo falar disso.']] },
  { k: 'i_tapete', a: 1, dupla: ['gb', 'ae'], t: 'O tapete que chegou pela metade', n: { gb: 'Sr. Whitby', ae: 'Sr. Whitby' }, r: { fundo: '#6a5a2e', pele: '#e8c2a0', cab: '#cfcac2', est: 'penteado', roupa: '#3a4660', gravata: '#c9a227', oculos: '#4a3a2a', ruga: 1 },
    f: 'Ele encomendou em Dubai um tapete de seis metros. Em Londres chegaram três. A transportadora diz que ele “encolheu com o frio”.',
    prova: [['O recibo assinado na saída: seis metros', 2, 'Seis metros, com assinatura e carimbo.'], ['A foto do tapete na sala, sobrando chão', 1, 'Mostra que falta. Não mostra onde sumiu.'], ['O gato dormindo no tapete', 0, 'O gato estava satisfeito com o tamanho.']],
    perg: [['Onde está escrito que ele encolheria?', 2, '“Em lugar nenhum.” Muito obrigado.'], ['Fez muito frio na viagem?', 1, '“Dezoito graus.” O tapete aguentaria.'], ['Dá para comprar uma sala menor?', 0, 'O cliente não gostou da ideia.']],
    fim: [['Saíram seis metros e chegaram três: a transportadora responde pela metade que falta', 2, 'A outra metade apareceu num depósito, enrolada e com frio.'], ['Era um presente de aniversário', 1, 'O aniversariante ficou com meio presente.'], ['Metade de um bom tapete ainda é bom', 0, 'A transportadora concordou na hora.']] },
  { k: 'i_cafe', a: 0, dupla: ['br', 'ae'], t: 'O café na areia', n: { br: 'Seu Nilo', ae: 'Seu Nilo' }, r: { fundo: '#5a3a2a', pele: '#a8724c', sombra: '#93613e', cab: '#4a3a2e', est: 'bone', roupa: '#6b8a4a', bigode: '#4a3a2e', ruga: 1 },
    f: 'O produtor mandou café especial para um hotel em Dubai. O hotel serviu outro, mais barato, com o nome dele no cardápio.',
    prova: [['As sacas dele, ainda fechadas no depósito', 2, 'Se estavam fechadas, o que havia nas xícaras?'], ['O cardápio com o nome do sítio', 1, 'Prova o uso do nome. Faltava o café.'], ['Uma garrafa térmica cheia', 0, 'O depoimento seguinte foi muito animado.']],
    perg: [['Quantas sacas do Seu Nilo foram abertas?', 2, '“Nenhuma, ainda.” A colher caiu da mão de alguém.'], ['Os hóspedes reclamaram?', 1, '“Um, que é de Minas.” Pessoa atenta.'], ['Com ou sem açúcar?', 0, 'A sala se dividiu ao meio.']],
    fim: [['Nome no cardápio é promessa: sirvam o café dele ou tirem o nome', 2, 'Abriram as sacas. O perfume chegou até o elevador.'], ['Ele acorda às quatro para cuidar do café', 1, 'Bonito. Mas o que estava na xícara?'], ['Café é tudo igual', 0, 'Seu Nilo quase caiu da cadeira.']] },
  { k: 'i_boneco', a: 1, dupla: ['us', 'jp'], t: 'O robô que só sabia pedir desculpas', n: { us: 'Sra. Parker', jp: 'Sra. Parker' }, r: { fundo: '#3a5a7a', pele: '#8a5a3c', sombra: '#77492f', cab: '#1a1210', est: 'curto', roupa: '#c4702a', brinco: 1 },
    f: 'O robô de limpeza veio de Tóquio, bate no sofá e pede desculpas, mas não limpa. A loja diz que ele é “muito educado”.',
    prova: [['O manual: “limpa três cômodos por hora”', 2, 'Três por hora. Ele fez zero, com muita educação.'], ['Vídeo do robô se desculpando com o sofá', 1, 'Todos riram. Faltou o que ele deveria fazer.'], ['O pó da sala, num saquinho', 0, 'Alguém espirrou.']],
    perg: [['O modelo da loja limpa?', 2, '“Limpa.” E este? “…Este pede desculpas.”'], ['Ele aprendeu isso sozinho?', 1, '“Achamos que sim.” Curioso.'], ['Ele aceita um abraço?', 0, 'Aceitou. A sala se emocionou à toa.']],
    fim: [['O manual promete limpeza, e educação não tira pó: troquem o robô', 2, 'O novo limpa. O antigo virou recepcionista da loja.'], ['A cliente está cansada de varrer', 1, 'Compreensível. E o manual?'], ['Pelo menos ele é gentil', 0, 'Era o argumento da loja.']] }
);
CONQ.push(
  { k: 'glb1', g: 'mundo', a: 25, pr: 20, n: 'Rede mundial', d: 'Chegue a +25% de bônus mundial.' },
  { k: 'glb2', g: 'mundo', a: 50, pr: 40, n: 'Presença em todo lugar', d: 'Chegue a +50% de bônus mundial.' },
  { k: 'glb3', g: 'mundo', a: 100, pr: 100, n: 'Escritório global', d: 'Chegue a +100% de bônus mundial.' },
  { k: 'dir1', g: 'dir', a: 1, pr: 10, n: 'Em boas mãos', d: 'Volte a um país e receba o relatório de quem cuidou do escritório.' },
  { k: 'int1', g: 'casoInt', a: 1, pr: 10, n: 'Os dois lados do mar', d: 'Termine 1 caso internacional.' },
  { k: 'int2', g: 'casoInt', a: 10, pr: 40, n: 'Sem fronteiras', d: 'Termine 10 casos internacionais.' },
  { k: 'cap2', g: 'cap2', a: 18, pr: 100, n: 'A Carta dos Sete', d: 'Termine a parte 2 da história.' }
);
