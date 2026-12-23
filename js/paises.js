// Idle Advocacia 2.6 — a base dos países ("Passaporte").
//
// COMO ACRESCENTAR O PRÓXIMO PAÍS
//   1. Em PAISES, troque o cartão "em breve" do país pelos dados completos, num arquivo novo js/pais-XX.js
//      (copie js/pais-pt.js, que é o modelo) e ponha a linha dele no index.html, logo depois de pais-pt.js.
//   2. O que cada país tem:
//        nome, de, bandeira, lon, lat ........ textos e lugar no mapa-múndi
//        moeda ............................... só aparência: o cálculo por dentro é um só
//        ganho ............................... quantas vezes TODO o dinheiro vale mais que no 1º escritório (cada
//                                              país: mil vezes o anterior). Multiplica o que entra E o que se paga.
//        valor, precos, obra, areas .......... uma casa por cidade: quanto a cidade rende, quanto custa, quantas
//                                              vezes a obra demora e quantas áreas (andares + térreo) cabem
//        caixa ............................... dinheiro para começar numa cidade nova (sem ele: 10; vezes o bônus)
//        cidades, mapas ...................... nomes e cenários (CENARIO.registrar, no arquivo do país)
//        precisa ............................. o que libera: { pais, filial, cheio ou andar, texto }
//        regra ............................... a regra própria: { nome, frase, na, cada, dura, mult, veiculo }
//        recursos ............................ nomes dos tribunais (só brincadeira leve)
//        forum { placa, desenho }, mastro .... a fachada do fórum e a bandeira
//        carros { cores, geo }, looks ........ os carros da rua e as roupas de quem passa
//        personagem, chegada ................. quem recebe o jogador (HIST.PERS) e a cena curta
//        missoes ............................. missões do país, uma vez cada
//   3. Some o país em ORDEM_PAISES (já estão todos) e as conquistas dele em CONQ.
//   Ganho alto com preço baixo é o "dinheiro do nada" que a 2.3 corrigiu: mexa sempre nos dois e meça.
//
// O JOGO SALVO: S.pais diz onde o jogador está (sem o campo: Brasil). O escritório de cada país que ficou para
// trás fica inteiro em S.mundos, parado, e volta igual. Diamantes, Super Gerentes, conquistas e história são um só.

const ORDEM_PAISES = ['br', 'pt', 'us', 'gb', 'fr', 'jp', 'ae'];
const PAISES = {
  br: { nome: 'Brasil', em: 'no Brasil', de: 'no Brasil', lon: -50, lat: -14, moeda: 'R$', ganho: 1, cidades: CIDADES,
    bandeira: '<rect width="30" height="20" fill="#1f8a3a"/><path d="M15 2.5L27 10 15 17.5 3 10z" fill="#f2c230"/><circle cx="15" cy="10" r="4.2" fill="#24407a"/>' },
  us: { nome: 'Estados Unidos', breve: 1, lon: -80, lat: 39, ganho: 1e9, precisa: { pais: 'pt', filial: 1, andar: 3, texto: 'Construa o 3º andar no Porto' },
    bandeira: '<rect width="30" height="20" fill="#f4f4f4"/><path d="M0 1.4h30M0 4.6h30M0 7.8h30M0 11h30M0 14.2h30M0 17.4h30" stroke="#b8313a" stroke-width="1.6"/><rect width="13" height="10" fill="#2c3f73"/>' },
  gb: { nome: 'Inglaterra', breve: 1, lon: -1, lat: 53, ganho: 1e12, precisa: { texto: 'Depois dos Estados Unidos' },
    bandeira: '<rect width="30" height="20" fill="#f6f6f6"/><path d="M15 0v20M0 10h30" stroke="#c4303a" stroke-width="4"/>' },
  fr: { nome: 'França', breve: 1, lon: 5, lat: 46, ganho: 1e15, precisa: { texto: 'Depois da Inglaterra' },
    bandeira: '<rect width="10" height="20" fill="#2c4a9a"/><rect x="10" width="10" height="20" fill="#f6f6f6"/><rect x="20" width="10" height="20" fill="#c4303a"/>' },
  jp: { nome: 'Japão', breve: 1, lon: 138, lat: 36, ganho: 1e18, precisa: { texto: 'Depois da França' },
    bandeira: '<rect width="30" height="20" fill="#f8f8f8"/><circle cx="15" cy="10" r="5.6" fill="#c4303a"/>' },
  ae: { nome: 'Emirados', breve: 1, lon: 54, lat: 24, ganho: 1e21, precisa: { texto: 'Depois do Japão' },
    bandeira: '<rect width="30" height="6.7" fill="#2a7a44"/><rect y="6.7" width="30" height="6.6" fill="#f6f6f6"/><rect y="13.3" width="30" height="6.7" fill="#23262b"/><rect width="8" height="20" fill="#c4303a"/>' }
};
let paisAgora = () => 'br';                       // o js/jogo.js liga no país do jogo aberto
const PAIS = () => PAISES[paisAgora()] || PAISES.br;
// o valor da cidade f numa lista com uma casa por cidade (a última vale para as seguintes)
const daCidade = (l, f) => l[Math.min(Math.max(0, f | 0), l.length - 1)];
// quanto a cidade rende e quanto custa. No Brasil: dobra a cada cidade e custa 6× mais (RITMO, em js/dados.js)
const rendaCid = f => { const p = PAIS(); return p.ganho * (p.valor ? daCidade(p.valor, f) : Math.pow(RITMO.dobra, f)); };
const custoCid = f => { const p = PAIS(); return p.ganho * (p.precos ? daCidade(p.precos, f) : Math.pow(RITMO.preco, f)); };
// itens de preço fixo (automação, itens da recepção e estacionamento): no Brasil não mudam de cidade para cidade
const custoFixo = c => { const p = PAIS(); return p.precos ? c * custoCid(filialAgora()) : c; };
const nomeCidade = f => cidade(f).replace('Filial ', '');
const temCidade = f => !PAIS().precos || f < PAIS().cidades.length;
const RS = x => 'R$\u00a0' + fmt(x);              // sempre em reais (conquistas de faturamento)

const VIAGEM = (() => {
  let J = null;
  const S = () => J.S();
  // ---------- jogo salvo: a parte que é de cada país ----------
  const LOCAIS = ['cash', 'life', 'n', 'set', 'prot', 'forum', 'exp', 'taps', 'obra', 'jul', 'superCli', 'tut', 'rep', 'filial', 'auto', 'rec', 'est', 'trib', 'dec', 'fil1', 'caso'];
  const pass = () => { const s = S(); if (!s.pass) s.pass = { vis: {}, mis: {}, ok: {} }; return s.pass; };
  const fora = () => paisAgora() !== 'br';
  // o escritório de um país: o de agora ou o que ficou guardado (null: nunca esteve lá)
  const mundo = k => k === paisAgora() ? S() : (S().mundos || {})[k] || null;
  // tira o retrato do país de agora e devolve o jogo salvo já no outro país
  function mudar(foto, para, novo) {
    const agora = Date.now(), deK = paisAgora(), g = {}, l = { saiu: agora };
    Object.keys(foto).forEach(k => { (LOCAIS.includes(k) ? l : g)[k] = foto[k]; });
    g.mundos = Object.assign({}, g.mundos); g.mundos[deK] = l;
    const v = g.mundos[para]; delete g.mundos[para];
    const base = novo(), s = {};
    LOCAIS.forEach(k => { if (k in base) s[k] = base[k]; });
    if (v) {
      // os poderes dos coordenadores ficaram parados: andam o tempo que o jogador esteve fora
      const dt = Math.max(0, agora - (v.saiu || agora)), ab = u => { if (u && u.ab) ['u', 'c'].forEach(q => { if (u.ab[q] > v.saiu) u.ab[q] += dt; }); };
      // 3.0: a obra não para mais: o diretor do país cuida dela (js/global.js)
      if (v.set) v.set.forEach(ab); ab(v.prot); ab(v.forum);
      Object.keys(v).forEach(k => { if (k !== 'saiu') s[k] = v[k]; });
    } else { s.tut = 9; s.fil1 = 1; }
    g.pais = para;
    return { s: Object.assign(base, g, s), novo: !v, saiu: v && v.saiu };
  }

  // ---------- o que libera cada país ----------
  function falta(k) {
    const p = PAISES[k]; if (k === 'br' || mundo(k)) return '';
    if (p.breve) return 'Em breve';
    const q = p.precisa, m = mundo(q.pais);
    if (!m) return q.texto;
    const ok = (m.filial || 0) > q.filial || ((m.filial || 0) === q.filial && (!q.cheio || m.n >= daCidade(PAISES[q.pais].areas || RITMO.areas, q.filial)) && m.n > (q.andar || 0)); // 2.7: andar
    return ok ? '' : q.texto;
  }
  const liberado = k => !falta(k);

  // ---------- a regra própria do país (js/pais-XX.js: regra) ----------
  // De tempos em tempos (cada), por alguns segundos (dura), tudo rende mult vezes. Com veículo, ele chega, para,
  // e a regra vale enquanto está parado. Com o jogo fechado não conta.
  const V = { t: 60, vale: 0, m: null, x: 0, v: 0, st: '' };
  const X0 = -100, X1 = 112;
  function limparRegra() { if (V.m) { cena.remove(V.m); V.m = null; } V.t = 60; V.vale = 0; V.st = ''; pilula(); }
  function comecaRegra(r) {
    V.vale = r.dura; V.fechada = false;
    J.pop(r.icone + ' ' + r.curto, r.veiculo ? r.veiculo.para : 9, 4.6, r.veiculo ? r.veiculo.z - 2 : 5); SOM.sino && SOM.sino();
  }
  function fimRegra() { V.vale = 0; const c = S().cont, k = 'regra_' + paisAgora(); c[k] = (c[k] || 0) + 1; }
  function tick(dt, real) {
    const r = PAIS().regra, c = r && r.veiculo;
    if (!r || !r.cada) return; // 2.7: o júri não é de tempos em tempos
    if (V.vale > 0) { V.vale -= real; if (V.vale <= 0) { fimRegra(); if (c) V.st = 'sai'; } }
    else if (!V.st) {
      V.t -= real;
      if (V.t <= 0 && S().tut >= 3) {
        if (!c) { V.t = r.cada; comecaRegra(r); }
        else if (!J.carros().some(a => Math.abs(a.z - c.z) < 1 && a.x < X0 + 26)) {
          if (!V.geo || V.geo.de !== paisAgora()) { V.geo = c.geo(); V.geo.de = paisAgora(); }
          V.m = new THREE.Mesh(V.geo, MAT_V); V.m.castShadow = true; cena.add(V.m); V.x = X0; V.v = 9; V.st = 'vem';
        }
      }
    }
    if (!V.m) return;
    // freia para parar no ponto e não encosta no carro da frente
    let alvo = 9; if (V.st === 'vem') alvo = Math.min(9, Math.sqrt(Math.max(0, 2 * 3 * (c.para - V.x)))); else if (V.st === 'para') alvo = 0;
    J.carros().forEach(a => { const d = a.x - V.x; if (Math.abs(a.z - c.z) < 1 && d > 0 && d < 10) alvo = Math.min(alvo, Math.max(0, a.v * (d - 6.5) / 3)); });
    V.v += (alvo - V.v) * Math.min(1, dt * (alvo < V.v ? 8 : 1.2)); V.x += V.v * dt;
    if (V.st === 'vem' && c.para - V.x < 0.12) { V.st = 'para'; V.v = 0; comecaRegra(r); }
    V.m.position.set(V.x, 0, c.z);
    if (V.x > X1) { cena.remove(V.m); V.m = null; V.st = ''; V.t = r.cada - r.dura; }
  }
  // 2.9: sempre(S) é a regra que vale o tempo todo (a vista do alto, nos Emirados)
  const multRegra = () => { const r = J && PAIS().regra; return !r ? 1 : r.sempre ? r.sempre(S()) : V.vale > 0 ? r.mult : 1; };
  // os carros da faixa freiam atrás do veículo da regra (como atrás do carrão do super cliente)
  const obstaculo = (x, z) => !!V.m && Math.abs(z - V.m.position.z) < 1.2 && Math.abs(x - V.x) < 8;
  // pílula pequena no alto, com X (igual à do impulso da história)
  let pil = null;
  function pilula() {
    const r = PAIS().regra, on = V.vale > 0 && r && !V.fechada;
    if (!on) { if (pil) pil.hidden = true; return; }
    if (!pil) {
      pil = document.createElement('div'); pil.className = 'hist-imp regrap'; pil.setAttribute('role', 'status'); pil.innerHTML = '<span></span> <b></b><button type="button" class="fx" aria-label="Fechar este aviso"></button>';
      pil.querySelector('.fx').onclick = () => { V.fechada = true; pil.hidden = true; }; document.getElementById('app').appendChild(pil);
    }
    const t = r.icone + ' ' + r.curto, u = Math.ceil(V.vale) + ' s', a = pil.firstChild, b = pil.querySelector('b');
    if (a.textContent !== t) a.textContent = t; if (b.textContent !== u) b.textContent = u;
    const im = document.querySelector('.hist-imp:not(.regrap)'); pil.classList.toggle('desce', !!im && !im.hidden);
    pil.hidden = false;
  }

  // ---------- missões do país (uma vez cada, 5 diamantes; todas: carimbo de 20) ----------
  const PR_MIS = 5, PR_CARIMBO = 20;
  function metas(avisar) {
    const k = paisAgora(), p = PAIS(); if (!p.missoes) return;
    const P = pass(), f = P.mis[k] || (P.mis[k] = {});
    const pg = S().pago || {}, jaM = (pg.mis || {})[k] || {}, jaC = (pg.ok || {})[k]; // 3.2: o que já foi pago antes do recomeço não se repete
    p.missoes.forEach((m, j) => {
      if (f[j]) return; const [a, b] = m.p(S()); if (a < b) return;
      f[j] = 1; if (!jaM[j]) { S().diam += PR_MIS; SOM.diamante(); }
      if (avisar) J.aviso(p.missaoDe + ' cumprida: ' + m.t + (jaM[j] ? '.' : '. +' + PR_MIS + ' 💎'), 5000);
    });
    if (!P.ok[k] && p.missoes.every((m, j) => f[j])) { P.ok[k] = Date.now(); if (!jaC) S().diam += PR_CARIMBO; SOM.fanfarra(); J.faixa('Passaporte carimbado: ' + p.nome + '!', jaC ? 'Os diamantes dele você já tinha recebido' : '+' + PR_CARIMBO + ' diamantes'); }
  }
  // a próxima missão no balão de dicas (no lugar da história, que espera no Brasil)
  function passo() {
    const p = PAIS(), f = (S().pass || { mis: {} }).mis[paisAgora()] || {}; if (!p.missoes) return null;
    const j = p.missoes.findIndex((m, i) => !f[i]);
    // 2.8: com as missões feitas, aponta o próximo país (quando ele já abriu e ainda não foi visitado)
    if (j < 0) { const q = proximo(); return q && !PAISES[q].breve && !mundo(q) && !falta(q) ? ['Próxima viagem: ' + PAISES[q].nome, () => J.selecionar({ k: 'pass' }), true, 'vp' + q] : null; }
    const m = p.missoes[j], [a, b] = m.p(S());
    return [p.missaoDe + ' · ' + m.t + (b > 1 ? ' (' + Math.min(a, b) + ' de ' + b + ')' : ''), () => J.selecionar(m.alvo || { k: 'pass' }), true, 'v' + paisAgora() + j];
  }
  // 2.8: o país que vem depois deste, se ele já abriu, e a frase do painel de filiais para quem está na última cidade
  const proximo = () => ORDEM_PAISES[ORDEM_PAISES.indexOf(paisAgora()) + 1];
  const pronto = () => { const q = proximo(); return !!(q && !PAISES[q].breve && !falta(q)); };
  function adiante() {
    const q = proximo(); if (!q) return 'Você chegou ao último país.'; const p = PAISES[q];
    if (p.breve) return `Este é o último país por enquanto. <b>${p.nome}</b> chega numa próxima versão.`;
    if (mundo(q)) return `<b>${p.nome}</b>: o seu escritório de lá está guardado, esperando você voltar.`;
    return pronto() ? `<b>${p.nome}</b> já está no Passaporte. O escritório daqui fica guardado, e você volta quando quiser.` : `Próximo país: <b>${p.nome}</b>. Para abrir: ${falta(q).replace(/^./, c => c.toLowerCase())}.`;
  }
  // conquistas de países (os nomes estão em CONQ, no arquivo de cada país)
  function conq(g) {
    if (g === 'fil') { const b = mundo('br'); return b ? b.filial || 0 : 0; }
    if (g === 'paises') return Object.keys((S().pass || { vis: {} }).vis).length;
    const m = /^(\w\w)_(regra|andar\d|filial)$/.exec(g); if (!m) return undefined;
    if (m[2] === 'regra') return S().cont['regra_' + m[1]] || 0;
    const w = mundo(m[1]); if (!w) return 0;
    if (m[2] === 'filial') return w.filial || 0;
    const c = +m[2].slice(5); return (w.filial || 0) > c ? daCidade(PAISES[m[1]].areas, c) - 1 : (w.filial || 0) === c ? w.n - 1 : 0;
  }

  // ---------- a tela do Passaporte ----------
  const TERRA = ['-165,62 -160,70 -125,70 -95,72 -82,68 -95,60 -82,52 -78,60 -65,58 -56,50 -66,44 -75,38 -81,30 -80,25 -84,30 -97,27 -97,20 -88,21 -83,10 -78,8 -92,14 -105,20 -112,30 -118,34 -124,42 -125,50 -135,58 -150,60',
    '-78,8 -72,12 -60,9 -50,0 -35,-6 -39,-16 -48,-26 -57,-36 -65,-42 -68,-53 -73,-50 -72,-30 -70,-18 -80,-5', '-16,15 -10,30 -5,35 10,37 20,32 32,31 36,22 43,11 51,11 40,-3 40,-16 33,-27 26,-34 18,-34 12,-18 9,-1 8,4 -7,5',
    '-9,37 -9,43 -1,44 -4,48 3,51 8,54 20,55 23,59 30,60 22,62 24,66 17,62 13,56 6,58 6,62 14,68 26,71 42,67 60,69 75,72 100,74 130,72 170,69 179,66 163,60 160,53 156,58 140,55 135,44 128,38 126,35 121,38 121,30 110,20 107,12 100,8 103,2 98,10 92,22 80,13 77,8 72,20 62,25 57,26 50,30 56,25 59,22 45,13 35,29 36,36 28,37 26,40 23,37 19,41 13,45 18,40 15,38 9,44 3,42 -2,37',
    '-5,50 1,51 -2,56 -5,58 -4,54', '130,32 136,34 141,36 142,43 139,38 133,35', '114,-22 122,-17 131,-12 137,-16 142,-11 150,-24 153,-30 147,-38 138,-34 130,-32 116,-34', '95,5 104,-5 114,-8 106,-7', '109,1 117,6 118,-3 111,-3', '131,-1 146,-6 141,-9 133,-4', '-55,60 -45,60 -22,70 -20,76 -55,76', '44,-24 47,-25 50,-15 48,-14'];
  const px = lon => (lon + 180) * 1.02, py = lat => (76 - lat) * 1.16;
  const terra = TERRA.map(l => '<path d="M' + l.split(' ').map(q => { const [a, b] = q.split(','); return px(+a).toFixed(1) + ' ' + py(+b).toFixed(1); }).join('L') + 'z"/>').join('');
  const bandeira = p => `<svg class="bd" viewBox="0 0 30 20" aria-hidden="true">${p.bandeira}</svg>`;
  function mapaMundi() {
    const a = PAISES[paisAgora()], at = paisAgora();
    const arcos = ORDEM_PAISES.slice(1).map((k, i) => { const p = PAISES[ORDEM_PAISES[i]], q = PAISES[k], x1 = px(p.lon), y1 = py(p.lat), x2 = px(q.lon), y2 = py(q.lat); return `<path class="rt${mundo(k) ? ' foi' : ''}" d="M${x1.toFixed(1)} ${y1.toFixed(1)}Q${((x1 + x2) / 2).toFixed(1)} ${(Math.min(y1, y2) - 16).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}"/>`; }).join('');
    const pinos = ORDEM_PAISES.map(k => { const p = PAISES[k], x = px(p.lon), y = py(p.lat); return `<circle class="pn ${k === at ? 'aqui' : p.breve ? 'breve' : liberado(k) || MODO_TESTE ? 'pode' : 'fecha'}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${k === at ? 6 : p.breve ? 3.4 : 5}"/>`; }).join('');
    const rot = ORDEM_PAISES.filter(k => !PAISES[k].breve).map(k => { const p = PAISES[k], e = k !== 'br' && k !== 'fr'; if (k === 'jp') return `<text x="${px(p.lon).toFixed(1)}" y="${(py(p.lat) + 17).toFixed(1)}" text-anchor="middle">${p.nome}</text>`; return `<text x="${(px(p.lon) + (e ? -9 : 10)).toFixed(1)}" y="${(py(p.lat) + (k === 'gb' ? 0 : k === 'fr' ? 7 : 4)).toFixed(1)}" text-anchor="${e ? 'end' : 'start'}">${p.nome}</text>`; }).join('');
    return `<div><svg class="mundi" viewBox="0 0 368 156" role="img" aria-label="Mapa-múndi. Você está ${a.de}.">${terra}${arcos}${pinos}${rot}</svg></div>`;
  }
  const abas = q => `<div class="abas" role="tablist"><button id="vA_cid" role="tab" aria-selected="${q === 'cid'}">Cidades</button><button id="vA_pass" role="tab" aria-selected="${q === 'pass'}">Passaporte</button>${GLOBAL.tab('vA_sede', q === 'sede', 'Sede mundial')}</div>`;
  const vezes = p => '×' + fmt(p.ganho);
  function listaMissoes() {
    const p = PAIS(), k = paisAgora(), f = (S().pass || { mis: {} }).mis[k] || {}; if (!p.missoes) return '';
    return `<h3 class="sub">Missões ${p.em} · ${p.missoes.filter((m, j) => f[j]).length} de ${p.missoes.length}</h3><p class="nt">Cada uma dá ${PR_MIS} 💎. Com todas, o passaporte ganha o carimbo e mais ${PR_CARIMBO} 💎.${((S().pago || {}).mis || {})[k] ? ' O que você já tinha recebido antes do recomeço não se repete.' : ''}</p><div class="mlista">` + p.missoes.map((m, j) => {
      const [a, b] = m.p(S()); return `<div class="mis${f[j] ? ' feita' : ''}"><div class="mt"><b>${m.t}</b><span>${f[j] ? 'Feita' : Math.min(a, b) + ' de ' + b}</span></div>${f[j] ? '<button class="hire" disabled>Feita ✓</button>' : '<span></span>'}<div class="prog"><i style="width:${f[j] ? 100 : (100 * Math.min(1, a / b)).toFixed(0)}%"></i></div></div>`; }).join('') + '</div>';
  }
  function cartao(k) {
    const p = PAISES[k], at = k === paisAgora(), m = mundo(k), f = falta(k), carimbo = (S().pass || { ok: {} }).ok[k];
    if (p.breve) return `<div class="vbr">${bandeira(p)}<b>${p.nome}</b><span>${vezes(p)} · ${p.precisa.texto}</span></div>`;
    const cid = m ? daCidade(p.cidades, m.filial || 0).replace('Filial ', '') : '';
    let bt;
    if (at) bt = '<button class="hire" disabled>Você está aqui</button>';
    else if (!f) bt = `<button class="up" id="vi_${k}"><small>${m ? GLOBAL.nomeDir(k) + ' está cuidando de lá' : 'A viagem é grátis'}</small><b>${m ? 'Voltar' : 'Viajar'} para ${p.para || 'o ' + p.nome}</b></button>`;
    else if (MODO_TESTE) bt = `<button class="up" id="vi_${k}"><small>Grátis na versão de teste</small><b>Viajar agora</b></button>`;
    else bt = `<button class="hire" disabled>🔒 ${f}</button>`;
    return `<div class="vca${at ? ' aqui' : ''}"><div class="vct">${bandeira(p)}<div><h3>${p.nome}${carimbo ? ' <em>carimbado</em>' : ''}</h3><span>${m ? (at ? 'Agora ' : 'Escritório ') + (/^Seu /.test(cid) ? 'no seu ' + cid.slice(4) : 'em ' + cid) + ' · ' + (m.n > 1 ? (m.n - 1) + (m.n > 2 ? ' andares' : ' andar') : 'térreo') : p.resumo}</span></div></div>
      ${k === 'br' ? '' : `<p>Tudo vale <b>${p.vezes}</b> o que valia no seu primeiro escritório: o que entra e o que se paga.</p><p>${p.regra.icone} <b>${p.regra.nome}:</b> ${p.regra.frase}</p>`}
      ${f ? `<p class="fal">🔒 Para liberar: ${f}.</p>` : ''}${bt}</div>`;
  }
  function painel() {
    const br = ORDEM_PAISES.filter(k => PAISES[k].breve);
    return `<div class="ph"><div><h2>Passaporte</h2><p class="sb">Cada país tem o seu escritório, o seu dinheiro e as suas estrelas. Quando você viaja, o parceiro do lugar cuida do escritório: a obra continua, e metade do faturamento fica guardada para a sua volta.</p></div><button class="x" id="pX">Fechar</button></div>${abas('pass')}${mapaMundi()}
      <div class="vcs">${ORDEM_PAISES.filter(k => !PAISES[k].breve).map(cartao).join('')}</div>${listaMissoes()}
      ${br.length ? `<h3 class="sub">Em breve</h3><div class="vbs">${br.map(cartao).join('')}</div>` : ''}`;
  }
  function acao(id) {
    if (id === 'vA_cid') { J.selecionar({ k: 'filial' }); return true; }
    if (id === 'vA_pass') { J.selecionar({ k: 'pass' }); return true; }
    if (!/^vi_\w\w$/.test(id)) return false;
    const k = id.slice(3), p = PAISES[k]; if (!p || p.breve || k === paisAgora() || (falta(k) && !MODO_TESTE)) return true;
    const a = PAIS(), m = mundo(k);
    J.janela((m ? 'Voltar para ' : 'Viajar para ') + (p.para || 'o ' + p.nome) + '?', `<p>O escritório ${a.em} fica com ${GLOBAL.nomeDir(paisAgora())}: a obra continua, e metade do que os coordenadores faturam (por até ${GLOBAL.horas(MUNDO.dirTeto)}) fica guardada até você voltar.</p>${m ? `<p>${p.nome}: ${GLOBAL.nomeDir(k)} espera você com o relatório.</p>` : `<p>Lá você abre um escritório do zero em <b>${p.cidades[0]}</b>, e tudo vale <b>${p.vezes}</b> mais, inclusive os preços.</p>`}<p>Diamantes, Super Gerentes, Passe VIP, conquistas e a sua vocação vão junto.</p>`,
      [['Agora não', 'no'], [m ? 'Voltar' : 'Embarcar', 'ok', () => J.viajar(k)]]);
    return true;
  }

  // ---------- o que muda na rua: fórum, bandeira, carros e roupas ----------
  let vestido = 'br';
  const FORUNS = {};
  function vestir() {
    const k = paisAgora(); if (k === vestido) return; vestido = k;
    limparRegra();
    const p = PAIS(), br = !p.forum;
    [FORUM_G, FORUM_PLACA, MASTRO].forEach(o => { o.visible = br; });
    if (!br && !FORUNS[k]) {
      const g = FORUNS[k] = new THREE.Group(), B = Bloco(), BJ = Bloco();
      p.forum.desenho(B, BJ); p.mastro(B); soFrente(B.malha(MAT_V, true, g)); soFrente(BJ.malha(MT.janelaLuz, false, g));
      placa(p.forum.placa, 7.2, 0.46, 28.3, p.forum.y, p.forum.z, p.forum.fundo, p.forum.letra, 0, g); cena.add(g);
    }
    Object.keys(FORUNS).forEach(q => { FORUNS[q].visible = q === k; });
    render.shadowMap.needsUpdate = true;
  }
  const mapa = () => { const p = PAIS(), f = S().filial; return p.mapas ? daCidade(p.mapas, f) : f; };
  // um carro da rua: { cor, geo } do país (null: os do Brasil, como sempre)
  function carro() { const c = PAIS().carros; if (!c) return null; const cor = c.cores[Math.floor(Math.random() * c.cores.length)]; return c.geo(cor); }
  const look = () => { const l = PAIS().looks; return l ? l[Math.floor(Math.random() * l.length)] : null; };

  return {
    ligar: j => { J = j; }, LOCAIS, mudar, mundo, falta, liberado, fora, pass, tick, multRegra, obstaculo, pilula, metas, passo, conq, painel, abas, acao, vestir, adiante, pronto, mapa, carro, look, listaMissoes, limparRegra, bandeira,
    regra: V // para os testes
  };
})();
window.VIAGEM = VIAGEM;
