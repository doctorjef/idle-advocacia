// Idle Advocacia — modo história. Roteiro aprovado pelo Dr. Jeferson em 21/12/2026:
// "Modo história - Idle Advocacia.md". Personagens e nomes inventados.
// Parte 1 ("A primeira sala") tem 25 capítulos presos aos marcos do jogo. Cada capítulo: cena de abertura,
// missões que precisam ser cumpridas, cena de fim e 5 diamantes. Os capítulos 1 a 4 fazem o papel do tutorial.
// As partes 2 a 6 (outros mapas) entram depois: basta acrescentar em PARTES e os capítulos delas em CAPS.
// O jogo (js/jogo.js) chama: HIST.ligar, HIST.abertura, HIST.tick, HIST.passo, HIST.alvo, HIST.painel,
// HIST.mult, HIST.multCons, HIST.multJul, HIST.acao. O estado fica no save, em S.hist2.
const HIST = (() => {
  const $ = id => document.getElementById(id);
  const G = () => window.JOGO;
  const S = () => G().S();

  // ---------- retratos desenhados (SVG), no mesmo estilo do Dr. Otávio ----------
  function rosto(o) {
    const pele = o.pele || '#e3b48e', cab = o.cab || '#3a2a1e', sombra = o.sombra || '#d0a07c';
    let s = `<svg class="ic retrato" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="${o.fundo || '#24405e'}"/>`;
    // cabelo de trás
    if (o.est === 'longo') s += `<path d="M18.5 27c-1-11 6-17 13.5-17s14.5 6 13.5 17l1.5 18H17z" fill="${cab}"/>`;
    if (o.est === 'rabo') s += `<path d="M41 17c7 1 9 10 6 20-1-6-3-10-6.5-12z" fill="${cab}"/>`;
    if (o.est === 'coque') s += `<circle cx="32" cy="11.5" r="5.2" fill="${cab}"/>`;
    if (o.est === 'lenco') s += `<path d="M41 33c4 2 6 6 5 10l-4-1c1-3 0-6-2-8z" fill="${cab}"/>`;
    // corpo
    if (o.toga) {
      s += `<path d="M8 58c3-11 12-15 24-15s21 4 24 15a31 31 0 0 1-48 0z" fill="#1c1c24"/><path d="M26 43l6 7 6-7z" fill="#f2efe8"/><path d="M30 47h4l-.5 6h-3z" fill="#f2efe8"/>`;
    } else if (o.gravata) {
      s += `<path d="M8 58c3-11 12-15 24-15s21 4 24 15a31 31 0 0 1-48 0z" fill="${o.roupa}"/><path d="M26 43l6 9 6-9z" fill="${o.gola || '#f2efe8'}"/><path d="M30.5 45h3l1 2-2.5 7-2.5-7z" fill="${o.gravata}"/><path d="M26 43l-5 3 5 12 6-6zM38 43l5 3-5 12-6-6z" fill="#0000002e"/>`;
    } else {
      s += `<path d="M8 58c3-11 12-15 24-15s21 4 24 15a31 31 0 0 1-48 0z" fill="${o.roupa}"/><path d="M26.5 43l5.5 6 5.5-6z" fill="${o.gola || '#00000022'}"/>`;
    }
    // pescoço, cabeça e orelhas
    s += `<rect x="27.5" y="36" width="9" height="8" rx="3" fill="${sombra}"/><ellipse cx="32" cy="27" rx="11" ry="12.5" fill="${pele}"/><ellipse cx="20.8" cy="28" rx="2" ry="3" fill="${sombra}"/><ellipse cx="43.2" cy="28" rx="2" ry="3" fill="${sombra}"/>`;
    // cabelo da frente
    const F = {
      curto: `<path d="M21 25c-1-9 5-14.5 11-14.5S44 16 43 25c-2-5-5-7.5-11-7.5S23 20 21 25z" fill="${cab}"/>`,
      penteado: `<path d="M21 25c-.6-9.5 5-15 11-15s11.6 5.5 11 15c-1-4-2.6-6.5-5.5-7-3.5 1.6-8.5 1.6-11 0-2.9.5-4.5 3-5.5 7z" fill="${cab}"/>`,
      calvo: `<path d="M21 24c-.5 3 0 6 .5 7l1-6zM43 24c.5 3 0 6-.5 7l-1-6z" fill="${cab}"/>`,
      cacheado: `<path d="M19.5 27c-3-4-1.5-11 3.5-13 2-4.5 8-6 11.5-3.5 4.5-1 9.5 2 9.5 7.5 2 3 1.5 7-.5 9-1-4-3-6.5-5.5-7.5-3 2-10 2-13 0-2.5 1-4.5 3.5-5.5 7.5z" fill="${cab}"/>`,
      longo: `<path d="M20.5 27c0-9.5 5-15 11.5-15s11.5 5.5 11.5 15c-3-5.5-7-7.8-11.5-8.2-4.5.4-8.5 2.7-11.5 8.2z" fill="${cab}"/>`,
      rabo: `<path d="M21 26c0-9.5 5-14.5 11-14.5S43 16.5 43 26c-2.5-5.5-6.5-8-11-8.2-4.5.2-8.5 2.7-11 8.2z" fill="${cab}"/>`,
      coque: `<path d="M21 26c0-9.5 5-14.5 11-14.5S43 16.5 43 26c-2-5-5.5-7.5-11-7.8-5.5.3-9 2.8-11 7.8z" fill="${cab}"/>`,
      lenco: `<path d="M19.5 28c0-11.5 6-17.5 12.5-17.5S44.5 16.5 44.5 28c-2.5-6.5-6.5-9.5-12.5-9.5s-10 3-12.5 9.5z" fill="${cab}"/>`,
      bone: `<path d="M21 24c-1-8.5 5-13 11-13s12 4.5 11 13z" fill="${cab}"/><path d="M29 22.5h17c0 2-2 3.2-5 3.2H29z" fill="${cab}"/><path d="M21 25c0 2 .5 4 1 5l.5-5z" fill="#3a2a1e"/>`
    };
    s += F[o.est] || F.curto;
    // sobrancelhas, olhos, nariz e boca
    const sob = o.sob || '#3a2a1e';
    s += `<path d="M24.5 23.6c1.5-1.1 4.3-1.3 5.8-.3M33.7 23.3c1.5-1 4.3-.8 5.8.3" stroke="${sob}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
    s += `<circle cx="27.5" cy="27.3" r="1.25" fill="#2a1e16"/><circle cx="36.5" cy="27.3" r="1.25" fill="#2a1e16"/><circle cx="27.9" cy="26.9" r=".4" fill="#fff"/><circle cx="36.9" cy="26.9" r=".4" fill="#fff"/>`;
    s += `<path d="M32 28.6l-1.2 3.9h2.2" stroke="${sombra}" stroke-width="1" fill="none" stroke-linecap="round"/>`;
    if (o.cora !== false) s += `<ellipse cx="24.6" cy="31.6" rx="2" ry="1.1" fill="#e8806a33"/><ellipse cx="39.4" cy="31.6" rx="2" ry="1.1" fill="#e8806a33"/>`;
    if (o.ruga) s += `<path d="M23.4 29.6l1.4.9M40.6 29.6l-1.4.9M28.3 37.4c2.2.7 5.2.7 7.4 0" stroke="${sombra}" stroke-width=".8" fill="none" stroke-linecap="round"/>`;
    if (o.barba) s += `<path d="M21.5 29c0 7 4 11.5 10.5 11.5S42.5 36 42.5 29c-1.5 3-3 5-5 5.6-2 .9-8 .9-11 0-2-.6-3.5-2.6-5-5.6z" fill="${o.barba}"/>`;
    if (o.bigode || o.barba) s += `<path d="M27.3 33c2-1.3 3.5-1.5 4.7-.8 1.2-.7 2.7-.5 4.7.8-1.7 1.3-3.4 1.4-4.7.8-1.3.6-3 .5-4.7-.8z" fill="${o.bigode || o.barba}"/>`;
    s += `<path d="M28.6 34.6c2 1.5 4.8 1.5 6.8 0" stroke="#9a4a3a" stroke-width="1.15" fill="none" stroke-linecap="round"/>`;
    if (o.oculos) s += `<circle cx="27.5" cy="27.3" r="3.6" fill="#ffffff1a" stroke="${o.oculos}" stroke-width="1.1"/><circle cx="36.5" cy="27.3" r="3.6" fill="#ffffff1a" stroke="${o.oculos}" stroke-width="1.1"/><path d="M31.1 27.2h1.8" stroke="${o.oculos}" stroke-width="1.1"/>`;
    if (o.brinco) s += `<circle cx="21" cy="31.6" r="1" fill="#e9b53a"/><circle cx="43" cy="31.6" r="1" fill="#e9b53a"/>`;
    return s + '</svg>';
  }
  const PERS = {
    otavio: { n: 'Dr. Otávio', c: 'seu mentor', svg: () => ICO.mentor },
    eu: { n: () => G().nomeAdv(), c: 'você', svg: () => S().trat === 'Dra.'
      ? rosto({ fundo: '#7d1d35', pele: '#e6b994', cab: '#4a2c1a', est: 'longo', roupa: '#24344e', gravata: null, gola: '#f2efe8', brinco: 1, sob: '#4a2c1a' })
      : rosto({ fundo: '#7d1d35', pele: '#e0ae88', cab: '#2e2016', est: 'penteado', roupa: '#24344e', gravata: '#7a2434' }) },
    rosa: { n: 'Dona Rosa', c: 'a primeira cliente', svg: () => rosto({ fundo: '#a8475f', pele: '#d9a07a', sombra: '#c68e6a', cab: '#cfcac2', est: 'coque', roupa: '#d9708a', gola: '#f6e7c8', oculos: '#5a3a2a', ruga: 1, sob: '#9a958c' }) },
    bruno: { n: 'Bruno', c: 'correspondente', svg: () => rosto({ fundo: '#2f6f9f', pele: '#b07a52', sombra: '#9a6844', cab: '#1d1410', est: 'cacheado', roupa: '#3f7fb8', gola: '#e8eef4' }) },
    marta: { n: 'Marta', c: 'recepcionista', svg: () => rosto({ fundo: '#5a4a72', pele: '#e8c2a0', cab: '#20181a', est: 'coque', roupa: '#6a4f8a', gola: '#f2efe8', oculos: '#20181a', brinco: 1, cora: false }) },
    davi: { n: 'Davi', c: 'estagiário', svg: () => rosto({ fundo: '#2f6a5e', pele: '#f0c8a6', sombra: '#ddb090', cab: '#8a5a2e', est: 'curto', roupa: '#3d8a6e', gola: '#f2efe8', sob: '#7a4e26' }) },
    marina: { n: 'Juíza Marina Couto', c: 'juíza do fórum', svg: () => rosto({ fundo: '#3a3a48', pele: '#8a5a3c', sombra: '#77492f', cab: '#1a1210', est: 'longo', toga: 1, brinco: 1, cora: false }) },
    pacheco: { n: 'Dr. Valter Pacheco', c: 'o rival', svg: () => rosto({ fundo: '#1c1f24', pele: '#e8b896', cab: '#8a8a8a', est: 'penteado', roupa: '#14161a', gravata: '#b01c2a', bigode: '#7a7a7a', ruga: 1, sob: '#6a6a6a', cora: false }) },
    jair: { n: 'Seu Jair', c: 'cliente do Consumidor', svg: () => rosto({ fundo: '#2f4f72', pele: '#c98e66', sombra: '#b47c56', cab: '#4a3a2e', est: 'calvo', roupa: '#8a6a4a', barba: '#4a3a2e', ruga: 1 }) },
    ferraz: { n: 'Sr. Ferraz', c: 'super cliente', svg: () => rosto({ fundo: '#c9a227', pele: '#e8bc98', cab: '#1a1a1a', est: 'penteado', roupa: '#141414', gravata: '#c9a227', cora: false }) },
    lauro: { n: 'Seu Lauro', c: 'cliente do Trabalhista', svg: () => rosto({ fundo: '#4a3a62', pele: '#a8724c', sombra: '#93613e', cab: '#2a4a7a', est: 'bone', roupa: '#6a7a8a', gola: '#00000022', bigode: '#2a2018', ruga: 1 }) },
    cida: { n: 'Dona Cida', c: 'cliente do Previdenciário', svg: () => rosto({ fundo: '#1f5248', pele: '#b98258', sombra: '#a2704a', cab: '#c9b27a', est: 'lenco', roupa: '#8a6a3a', ruga: 1, sob: '#8a8278' }) },
    lucia: { n: 'Lúcia', c: 'cliente de Família', svg: () => rosto({ fundo: '#7a4430', pele: '#efc6a4', cab: '#8a3a1e', est: 'rabo', roupa: '#a85a3a', gola: '#f2efe8', brinco: 1, sob: '#7a3218' }) },
    henrique: { n: 'Sr. Henrique', c: 'rede de padarias', svg: () => rosto({ fundo: '#2c3a50', pele: '#e2b08a', cab: '#5a4030', est: 'curto', roupa: '#c8b89a', gravata: '#2c3a50', barba: '#5a4030' }) }
  };
  const nomeP = q => { const p = PERS[q]; return typeof p.n === 'function' ? p.n() : p.n; };

  // ---------- texto: troca os marcadores pelos nomes ----------
  const VOC = {
    pessoas: { t: 'ajudar as pessoas', b: 'Consultas da recepção rendem 20% a mais' },
    justica: { t: 'fazer justiça', b: 'Julgamentos 10% mais rápidos' },
    negocio: { t: 'ter o próprio negócio', b: 'Todos os honorários rendem 5% a mais' }
  };
  function tx(t) {
    if (typeof t === 'function') t = t();
    const s = S(), fem = s.trat === 'Dra.', sob = (s.adv || '').trim().split(/\s+/).pop() || 'colega';
    const H = s.hist2 || {};
    return String(t).replace(/\{dr\}/g, G().nomeAdv()).replace(/\{voce\}/g, (s.trat || 'Dr.') + ' ' + sob)
      .replace(/\{esc\}/g, s.nome || 'escritório').replace(/\{o\}/g, fem ? 'a' : 'o').replace(/\{doutor\}/g, fem ? 'doutora' : 'doutor')
      .replace(/\{Doutor\}/g, fem ? 'Doutora' : 'Doutor').replace(/\{voc\}/g, H.voc ? VOC[H.voc].t : 'fazer a diferença');
  }

  // ---------- presentes das escolhas ----------
  const PRES = { din: 'Presente: dinheiro na hora', diam: 'Presente: +3 diamantes', imp: 'Presente: tudo rende 2× por 3 min' };
  const presente = b => b.startsWith('voc:') ? 'Para sempre: ' + VOC[b.slice(4)].b.replace(/^./, c => c.toLowerCase()) : PRES[b];
  // 3.2: prêmios já recebidos antes do recomeço (S.pago) não se repetem; a escolha que dava diamantes passa a dar dinheiro
  const pago = () => S().pago || {};
  const capPago = (d2, n) => !!((d2 ? pago().c2 : pago().c1) || {})[n];
  const presDe = (p, o) => o.b === 'diam' && (pago().esc || {})[p.esc] ? 'din' : o.b;
  function dar(b) {
    const H = h(), s = S();
    if (b.startsWith('voc:')) { H.voc = b.slice(4); SOM.fanfarra(); return 'Vocação: ' + VOC[H.voc].t + ' · ' + VOC[H.voc].b; }
    if (b === 'din') { const v = Math.max(G().maleta() / 12, 50 * G().multG()); G().ganhar(v, 'presente da história'); SOM.moeda && SOM.moeda(); return 'Você ganhou ' + R(v); }
    if (b === 'diam') { s.diam += 3; SOM.diamante(); return 'Você ganhou 3 diamantes'; }
    if (b === 'imp') { H.imp = Date.now() + 180000; SOM.nivel(); return 'Impulso: tudo rende 2× por 3 minutos'; }
    return '';
  }

  // ---------- missões (cada uma diz quanto já tem e quanto precisa) ----------
  const nivel = (i, L, extra) => ({ t: SETORES[i].n + ' no nível ' + L + (extra ? ' (' + extra + ')' : ''), p: s => [i < s.n ? s.set[i].lvl : 0, L], alvo: 'sala' + i });
  const recep = (L, extra) => ({ t: 'Recepção no nível ' + L + (extra ? ' (' + extra + ')' : ''), p: s => [s.rec.lvl, L], alvo: 'recep' });
  const coord = i => ({ t: 'Contrate o coordenador ' + (i ? 'do ' + SETORES[i].n : 'do Juizado'), p: s => [i < s.n && s.set[i].mgr ? 1 : 0, 1], alvo: 'sala' + i, um: 1 });
  // 2.3: os andares são liberados por cidade, então a 2ª e a 3ª filial vêm antes do 6º e do 7º andar
  const filialN = n => ({ t: 'Abra a ' + n + 'ª filial (Filiais, no topo)', p: s => [Math.min(s.filial, n), n], alvo: 'fil' });
  const andar = i => ({ t: 'Obra do ' + ANDAR_NOME(i) + ' pronta (' + SETORES[i].n + ')', p: s => [s.n > i ? 1 : 0, 1], alvo: 'obra', um: 1 });
  const melhorSala = s => { let k = 0; for (let i = 1; i < s.n; i++) if (s.set[i].lvl > s.set[k].lvl) k = i; return k; };
  const promo = (L, cargo) => ({ t: 'Uma área no nível ' + L + ' (promoção a ' + cargo + ')', p: s => [Math.max(...s.set.slice(0, Math.max(1, s.n)).map(u => u.lvl)), L], alvo: s => 'sala' + melhorSala(s) });
  // estacionamento (js/estacionamento.js): enquanto ele não existir no jogo, estas missões contam como feitas e ficam escondidas
  const temEst = () => typeof ESTAC !== 'undefined';
  const estItem = (k, t) => ({ t, p: s => [s.est && s.est.itens && s.est.itens[k] ? 1 : 0, 1], alvo: 'est', um: 1, est: 1 });
  const estLote = n => ({ t: 'Compre o ' + n + 'º lote do estacionamento', p: s => [s.est && s.est.lotes >= n ? 1 : 0, 1], alvo: 'est', um: 1, est: 1 });
  const P = { // falas curtas que usam a mesma pessoa várias vezes
    o: t => ({ q: 'otavio', t }), eu: t => ({ q: 'eu', t })
  };
  const f = (q, t, cam) => ({ q, t, cam });
  const escolha = (k, q, t, op) => ({ esc: k, q, t, op });
  const r = (q, t) => [q, t];

  const VOC_ESC = escolha('voc', 'otavio', 'Por que você escolheu a advocacia?', [
    { t: 'Para ajudar as pessoas', b: 'voc:pessoas', r: [r('otavio', 'Então você vai gostar da recepção cheia. Cada consulta vai render mais para o {esc}.')] },
    { t: 'Para fazer justiça', b: 'voc:justica', r: [r('otavio', 'Os juízes percebem quem trabalha com seriedade. Seus processos vão andar mais rápido.')] },
    { t: 'Para ter o meu próprio negócio', b: 'voc:negocio', r: [r('otavio', 'Cabeça de empresário! Cada peça sua vai valer um pouco mais.')] }
  ]);

  // ---------- as partes (mapas) e os capítulos ----------
  const PARTES = [
    { n: 'A primeira sala', mapa: 'cidade-natal', pronta: true },
    { n: 'O mundo é a cidade grande', mapa: 'mundo', pronta: true }, // 3.0: contada pelos países (js/historia2.js)
    { n: 'Na estrada', mapa: 'interior' },
    { n: 'O porto', mapa: 'porto' },
    { n: 'Brasília', mapa: 'brasilia' },
    { n: 'O legado', mapa: 'escola' }
  ];
  const CAPS = [
    { t: 'Aprovad{o}!', ini: [
        // 2.0: abertura curta (cerca de 9 toques, antes 15), decisão do Dr. Jeferson: falas juntas,
        // ficam o cartão da OAB, o nome, a vocação e a escolha da resposta à Dona Rosa
        { card: 'oab' },
        f('otavio', 'Parabéns pela aprovação na OAB! Eu sou o Dr. Otávio: advoguei a vida inteira nesta cidade e hoje estou aposentado. Se você quiser, eu ajudo você a começar.', 'perto'),
        { form: 'nomes' },
        Object.assign({}, VOC_ESC, { t: 'Muito prazer, {dr}! Me diga uma coisa: por que você escolheu a advocacia?' }),
        f('rosa', 'Com licença… é aqui o escritório novo? Comprei uma geladeira com defeito e a loja não quer trocar. Já fui lá três vezes!', 'rec'),
        escolha('rosa', 'eu', 'O que você responde à Dona Rosa?', [
          { t: 'Pode deixar: eu aceito o seu caso.', b: 'din', r: [r('rosa', 'Deus lhe pague! Tome, a consulta. É pouco, mas é de coração.')] },
          { t: 'Aceito, e a consulta é por minha conta.', b: 'diam', r: [r('rosa', 'Que pessoa boa! Vou falar de você para a vizinhança inteira.')] },
          { t: 'Aceito, e já vou peticionar agora mesmo!', b: 'imp', r: [r('otavio', 'Esse é o espírito! Aproveite o embalo: por alguns minutos tudo rende em dobro.')] }
        ]),
        f('otavio', 'Esta é a sua sala, no Juizado Cível; o resto do prédio ainda é obra. Toque nela para peticionar: o prazo aparece em cima da sua cabeça.', 'juizado')
      ],
      m: [
        { t: 'Peticione: toque na sua sala', p: s => [s.taps > 0 || s.cont.pet > 0 || s.julgados > 0 ? 1 : 0, 1], alvo: 'sala0', um: 1 },
        { t: 'Leve a petição ao fórum (você mesm{o}, a pé)', p: s => [s.jul.length > 0 || s.julgados > 0 ? 1 : 0, 1], alvo: 'forum', um: 1, fala: 'No meu tempo também era assim: a gente mesmo levava a petição ao fórum, do outro lado da rua.' },
        { t: 'Receba a primeira sentença', p: s => [Math.min(s.julgados, 1), 1], alvo: 'forum', um: 1, fala: 'A Juíza Marina Couto é rigorosa, mas justa. Agora é esperar a sentença.' }
      ],
      fim: [
        f('marina', 'Julgo procedente o pedido: a loja deve trocar a geladeira e indenizar a autora.', 'forum'),
        f('rosa', '{Doutor}, deu certo! Trouxe um bolo de fubá para comemorar.', 'rec'),
        P.o('Os primeiros honorários caíram no cofre. Guarde este dia: é o começo do {esc}.')
      ] },
    { t: 'Os primeiros honorários', ini: [
        f('otavio', 'Dinheiro de escritório pequeno se reinveste. Toque na sua sala e em “Melhorar”: a petição sai mais rápido e vale mais.', 'juizado'),
        P.o('E cuide da recepção: é por ela que os clientes chegam.'),
        { q: 'otavio', t: 'Os clientes chegam de carro. O estacionamento tem 5 vagas: se lotar, eles esperam um pouco e, se demorar, vão embora bravos. Cliente bem atendido deixa o escritório com boa fama, e cada petição vale mais.', cam: 'est', se: temEst }
      ], m: [nivel(0, 5), recep(3), { t: 'Atenda 5 clientes do estacionamento', p: s => [Math.min(s.cont.cli || 0, 5), 5], alvo: 'est', est: 1 }],
      fim: [f('rosa', '{Doutor}, a minha vizinha também tem um problema com a loja. Posso mandar ela aqui?', 'rec'), P.o('Viu? Cliente satisfeito é a melhor propaganda.')] },
    { t: 'Um amigo no fórum', ini: [
        P.o('Ir a pé ao fórum toma o seu tempo. Com a recepção no nível 5, dá para ter um correspondente.'),
        P.o('Conhece alguém de confiança?'), P.eu('Conheço: o Bruno, da minha turma da faculdade!')
      ], m: [Object.assign(recep(5, 'chega o Bruno'), { ok: 'O Bruno chegou! Agora é ele quem leva as petições ao fórum. Toque no fórum para mandá-lo.' }),
        { t: 'Receba 10 sentenças', p: s => [Math.min(s.julgados, 10), 10], alvo: 'forum' }],
      fim: [
        f('bruno', '{voce}! Quem diria, hein? Na faculdade você cochilava na aula de Processo Civil.', 'forum'),
        escolha('bruno', 'eu', 'Como você recebe o Bruno?', [
          { t: '“Bem-vindo! O café é por minha conta.”', b: 'imp', r: [r('bruno', 'Com café eu corro até o fórum duas vezes mais rápido!')] },
          { t: '“Cochilava, mas passei de primeira!”', b: 'diam', r: [r('bruno', 'Isso é verdade. Vou contar para todo mundo no fórum.')] },
          { t: '“Vamos ao trabalho: tem prazo correndo.”', b: 'din', r: [r('bruno', 'Sim, chefe! Já peguei a primeira pilha.')] }
        ])
      ] },
    { t: 'Aprender a delegar', ini: [
        f('otavio', 'Advogado que faz tudo sozinho não cresce. Contrate um coordenador para o Juizado: ele peticiona por você, sem precisar tocar.', 'juizado'),
        P.o('Depois, um coordenador para o fórum: o Bruno passa a ir sozinho, até com o jogo fechado.')
      ], m: [coord(0), { t: 'Contrate o coordenador do fórum', p: s => [s.forum.mgr ? 1 : 0, 1], alvo: 'forum', um: 1 }],
      fim: [
        P.o('Pronto: o {esc} funciona sozinho, até com o jogo fechado. De presente, mais 10 diamantes.'),
        f('pacheco', 'Então é você o novato da salinha… Escritório pequeno não dura um ano.', 'rua'),
        escolha('pacheco', 'eu', 'O que você responde ao Dr. Pacheco?', [
          { t: '“Veremos, doutor. Veremos.”', b: 'imp', r: [r('pacheco', 'Hum. Pelo menos tem coragem.')] },
          { t: '“Quando eu crescer, alugo a sua sala.”', b: 'din', r: [r('pacheco', 'Engraçadinho. Vamos ver quem ri por último.')] },
          { t: '(Sorrir e voltar ao trabalho)', b: 'diam', r: [r('otavio', 'Fez bem. Quem fala muito é ele; o seu trabalho responde por você.')] }
        ]),
        P.o('Esse é o Dr. Valter Pacheco, dono do escritório grande da avenida. Você ainda vai ouvir falar dele.')
      ] },
    { t: 'A Marta chegou', ini: [
        f('otavio', 'A recepção está virando bagunça. No nível 10, ela ganha um balcão e uma recepcionista.', 'rec'),
        P.o('E o Juizado no nível 10 traz o seu segundo advogado, com mesa nova.'),
        { q: 'marta', t: 'E os clientes reclamam que não acham vaga no estacionamento.', cam: 'est', se: temEst }
      ], m: [recep(10, 'chega a Marta'), nivel(0, 10, '2ª mesa'), estLote(2)],
      fim: [
        f('marta', 'Bom dia. Sou a Marta. Organizei os clientes por ordem de chegada e joguei fora três copos de café velho.', 'rec'),
        P.eu('Seja bem-vinda, Marta!'), r('marta', 'Hum. Vamos ver se aqui eu fico.'),
        P.o('Ela é de poucas palavras, mas não perde um prazo.')
      ] },
    { t: 'O primeiro estagiário', ini: [
        f('otavio', 'Com a recepção no nível 20 abre a Expedição, e chega o primeiro estagiário. Ele busca as petições nas mesas e deixa na Expedição para o Bruno.', 'rec')
      ], m: [recep(20, 'Expedição e estagiário'), { t: 'Contrate o coordenador da Expedição', p: s => [s.prot.mgr ? 1 : 0, 1], alvo: 'prot', um: 1 }],
      fim: [
        f('davi', 'O-oi! Sou o Davi, do 3º ano da faculdade. Nunca entrei num escritório de verdade…', 'exp'),
        escolha('davi', 'eu', 'Que conselho você dá ao Davi?', [
          { t: '“Leia o processo inteiro, sempre.”', b: 'diam', r: [r('davi', 'Inteiro? Tá bom! Vou ler até a capa.')] },
          { t: '“Prazo é sagrado.”', b: 'imp', r: [r('davi', 'Anotei na mão, para não esquecer!')] },
          { t: '“Trate todo cliente como a Dona Rosa.”', b: 'din', r: [r('rosa', 'Ouvi meu nome! Trouxe mais bolo.')] }
        ])
      ] },
    { t: 'Promoção a Pleno', ini: [
        f('otavio', 'Advogado bom vai sendo promovido. No nível 25 do Juizado você vira Pleno, e cada peça passa a valer o dobro.', 'juizado'),
        P.o('E com a recepção no nível 25 os clientes ganham uma sala de espera.')
      ], m: [nivel(0, 25, 'promoção a Pleno'), recep(25, 'sala de espera'), estItem('faixa', 'Pinte as faixas do estacionamento')],
      fim: [P.o('Advogad{o} plen{o}! Lembro da minha primeira promoção: comemorei com pastel na feira.'), f('marta', 'A sala de espera ficou boa. Os clientes pararam de reclamar do banco duro.', 'rec')] },
    { t: 'O quarto advogado', ini: [
        f('otavio', 'Quando o Juizado chegar ao nível 50, vem o quarto advogado e a sala fica completa.', 'juizado'),
        P.o('Aí será hora de subir o primeiro andar.')
      ], m: [nivel(0, 50, '4ª mesa')],
      fim: [P.o('Sala cheia! Você me disse que queria {voc}. Olhe só onde já chegou.'), f('pacheco', 'Quatro advogados numa salinha? Logo vão trabalhar no corredor.', 'rua'), P.o('Ele está com ciúmes. Vamos construir.')] },
    { t: 'Sobe o primeiro andar', ini: [f('otavio', 'Toque na obra no alto do prédio: o primeiro andar será do Direito do Consumidor.', 'obra')],
      m: [andar(1)],
      fim: [f('otavio', 'Primeiro andar! Quando abri o meu escritório, aluguei a sala de cima com o dinheiro contado.', 'andar1'), r('bruno', 'Agora o Davi sobe de elevador para buscar as petições. Ele está achando o máximo.')] },
    { t: 'Direito do Consumidor', ini: [
        f('jair', '{Doutor}, o banco cobra uma tarifa que eu nunca contratei. Todo mês!', 'andar1'),
        P.o('Caso típico do Consumidor: dá trabalho, mas cada peça vale bem mais que no Juizado.')
      ], m: [coord(1), nivel(1, 10)],
      fim: [r('jair', 'O juiz mandou devolver em dobro! Nunca pensei que fosse ganhar de um banco.'), P.o('Repare: o coordenador cuida do andar enquanto você pensa no próximo passo.')] },
    { t: 'Cliente especial', ini: [
        f('ferraz', 'Boa tarde. Sou o Ferraz. Tenho uma rede de lojas e ouvi falar bem do {esc}.', 'rec'),
        P.o('Clientes assim aparecem de vez em quando, de terno escuro e maleta: a próxima petição da área dele vale muito mais.'),
        P.o('E fique atent{o} aos eventos da cidade, como a Semana da Conciliação: quem fica até o fim ganha diamantes.')
      ], m: [{ t: 'Atenda 1 super cliente', p: s => [Math.min(s.cont.scli, 1), 1], alvo: 'recep', um: 1 },
        { t: 'Fique até o fim de 1 evento (eles começam sozinhos)', p: s => [Math.min(s.cont.ev, 1), 1], um: 1 },
        { t: 'Atenda 100 clientes do estacionamento', p: s => [Math.min(s.cont.cli || 0, 100), 100], alvo: 'est', est: 1 }],
      fim: [r('ferraz', 'Gostei do atendimento. Vou mandar mais trabalho.'), f('marta', 'Ele deixou um cartão dourado. Guardei na gaveta das coisas importantes.', 'rec')] },
    { t: 'Mais braços', ini: [f('bruno', '{voce}, sozinho eu não dou conta! O fórum precisa de reforço.', 'forum'), f('davi', 'A Expedição também… as pilhas estão maiores que eu.', 'exp')],
      m: [{ t: 'Expedição no nível 30', p: s => [s.prot.lvl, 30], alvo: 'prot' }, { t: 'Fórum no nível 30', p: s => [s.forum.lvl, 30], alvo: 'forum' }],
      fim: [r('bruno', 'Agora somos três correspondentes. Montei até uma escala no quadro.'), P.o('Equipe boa é a que não depende de uma pessoa só.')] },
    { t: 'Consumidor a todo vapor', ini: [f('otavio', 'O Consumidor também precisa da 4ª mesa (nível 50) para o prédio subir de novo.', 'andar1')],
      m: [nivel(1, 50, '4ª mesa')],
      fim: [f('marina', 'Tenho reparado nas petições do {esc}: claras e bem fundamentadas. Continue assim.', 'forum'), P.o('Elogio de juíza não tem preço. Mas os honorários também ajudam.')] },
    { t: 'Trabalhista', ini: [f('otavio', 'Hora da obra do 2º andar: o Trabalhista.', 'obra')],
      m: [andar(2), coord(2)],
      fim: [
        f('lauro', 'Trabalhei dez anos de motorista e nunca recebi as horas extras, {doutor}.', 'andar2'),
        escolha('lauro', 'eu', 'O que você diz ao Seu Lauro?', [
          { t: '“Vamos calcular hora por hora.”', b: 'din', r: [r('lauro', 'Guardei todos os papéis numa caixa de sapato!')] },
          { t: '“O senhor tem direito, e vamos provar.”', b: 'imp', r: [r('lauro', 'Faz tempo que ninguém me ouvia assim.')] },
          { t: '“Primeiro, vamos tentar um acordo.”', b: 'diam', r: [r('otavio', 'Bom acordo vale mais que boa briga. Ótima escolha.')] }
        ])
      ] },
    { t: 'Dia cheio', ini: [f('marta', 'Temos fila até a calçada. Preciso de ajuda no balcão.', 'rec'), P.o('E não se esqueça das missões do dia: toque no troféu, no topo.')],
      m: [{ t: 'Receba 1 missão do dia (troféu, no topo)', p: s => [Math.min(s.cont.mis, 1), 1], alvo: 'mis', um: 1 }, recep(50, '2ª recepcionista'), estItem('som', 'Som ambiente no estacionamento'), estLote(4)],
      fim: [r('marta', 'A nova recepcionista é boa. Quase tão boa quanto eu.'), P.o('Vindo da Marta, isso é um elogio enorme.')] },
    { t: 'Um café para os clientes', ini: [
        f('otavio', 'Cliente bem recebido volta e traz outros. Uma máquina de café na recepção faz milagre.', 'rec'),
        P.o('E o Trabalhista também precisa da 4ª mesa (nível 50).')
      ], m: [{ t: 'Compre a máquina de café (recepção)', p: s => [s.rec.itens.cafe ? 1 : 0, 1], alvo: 'recep', um: 1 }, nivel(2, 50, '4ª mesa')],
      fim: [f('rosa', '{Doutor}! Trouxe a vizinhança inteira. E o café daqui é melhor que o da padaria!', 'rec'), P.eu('Dona Rosa, a senhora é a nossa melhor propaganda.')] },
    { t: 'Previdenciário', ini: [f('otavio', 'O 3º andar será o Previdenciário. Foi onde eu mais aprendi.', 'obra')],
      m: [andar(3)],
      fim: [
        f('cida', 'Trabalhei a vida inteira na roça e o INSS negou a minha aposentadoria, {doutor}.', 'andar3'),
        escolha('cida', 'eu', 'O que você diz à Dona Cida?', [
          { t: '“Vamos juntar as provas do trabalho rural.”', b: 'diam', r: [r('cida', 'Tenho as notas do armazém e a carteirinha do sindicato!')] },
          { t: '“A senhora não vai sair daqui sem resposta.”', b: 'din', r: [r('cida', 'Deus abençoe este escritório.')] },
          { t: '“Vamos pedir a perícia e a audiência.”', b: 'imp', r: [r('otavio', 'Isso. No Previdenciário, prova bem feita é meio caminho andado.')] }
        ]),
        P.o('Quando vier o Mutirão do INSS, este andar fatura cinco vezes mais.')
      ] },
    { t: 'O primeiro milhão', ini: [P.o('Faturar um milhão de reais nesta cidade: poucos escritórios chegam lá.')],
      m: [{ t: 'Fature R$ 1 milhão nesta cidade', p: s => [Math.min(s.life, 1e6), 1e6], din: 1 }, coord(3), estItem('cancela', 'Cancela automática no estacionamento')],
      fim: [f('pacheco', 'Um milhão… Admito que não esperava. Mas o meu escritório fatura isso num mês.', 'rua'), P.o('Repare na voz dele: pela primeira vez, está preocupado.')] },
    { t: 'Expedição completa', ini: [f('davi', '{voce}, me formei! E passei na OAB. Posso coordenar a Expedição?', 'exp'), P.o('Com a Expedição no nível 100, ela fica completa: cinco estagiários.')],
      m: [{ t: 'Expedição no nível 100 (5 estagiários)', p: s => [s.prot.lvl, 100], alvo: 'prot' }],
      fim: [
        escolha('davi2', 'eu', 'O que você diz ao Davi, agora advogado?', [
          { t: '“A Expedição é sua. Confio em você.”', b: 'imp', r: [r('davi', 'Prometo ler cada processo inteiro. Até a capa!')] },
          { t: '“Parabéns, Dr. Davi!”', b: 'diam', r: [r('davi', 'Dr. Davi… ainda não me acostumei.')] },
          { t: '“Vamos comemorar com o bolo da Dona Rosa.”', b: 'din', r: [r('rosa', 'Já trouxe dois!')] }
        ])
      ] },
    { t: 'A primeira filial', ini: [
        P.o('Um bom escritório não cabe numa cidade só. Toque em Filiais, no topo, e abra a primeira.'),
        P.o('O prédio recomeça do térreo na cidade nova. As petições valem mais, e cabe um andar a mais. E a história continua lá.')
      ], m: [{ t: 'Abra a 1ª filial (Filiais, no topo)', p: s => [Math.min(s.filial, 1), 1], alvo: 'fil', um: 1 }],
      fim: [f('otavio', 'Cidade nova, mesmo {esc}. A Marta, o Bruno e o Davi cuidam da sede.', 'predio'), r('bruno', 'Liguei para o fórum daqui: já sabem quem é você!')] },
    { t: 'Família e Sucessões', ini: [P.o('Reconstrua o prédio até o 4º andar: Família e Sucessões. Aqui a pressa não ajuda.')],
      m: [andar(4)],
      fim: [f('lucia', 'Meu pai faleceu e meus irmãos não se falam há anos. Precisamos fazer o inventário.', 'andar4'), P.o('Família e Sucessões pede tato. Cada caso é uma história.'), r('lucia', 'Hoje, pela primeira vez, sentamos à mesma mesa. Obrigada.')] },
    { t: 'A cobertura', ini: [P.o('Os melhores profissionais do país querem trabalhar com você. Contrate o primeiro Super Gerente, com diamantes, no botão Gerentes.')],
      m: [{ t: 'Contrate 1 Super Gerente (Gerentes, no topo)', p: s => [STARS.some(x => s.stars && s.stars[x.k]) ? 1 : 0, 1], alvo: 'stars', um: 1 }],
      fim: [f('otavio', 'Que honra: um Super Gerente! Eles ficam na cobertura e acompanham você para sempre, até nas filiais.', 'cob')] },
    { t: 'Empresarial', ini: [P.o('O 5º andar é o Empresarial: contratos grandes, honorários grandes.')],
      m: [andar(5), estItem('outdoor', 'Outdoor no estacionamento')],
      fim: [
        f('henrique', 'Tenho uma rede de padarias com vinte lojas. Quero o {esc} cuidando dos nossos contratos.', 'andar5'),
        escolha('pad', 'eu', 'Como você fecha com o Sr. Henrique?', [
          { t: '“Contrato mensal, com tudo incluído.”', b: 'din', r: [r('henrique', 'Feito! E pão quentinho para a equipe toda sexta.')] },
          { t: '“Primeiro, vamos revisar os contratos antigos.”', b: 'diam', r: [r('henrique', 'Cuidadoso. É disso que eu gosto.')] },
          { t: '“Começamos hoje mesmo.”', b: 'imp', r: [r('otavio', 'Velocidade também conquista cliente grande.')] }
        ])
      ] },
    { t: 'Tributário', ini: [P.o('O 6º andar é o Tributário, e ele só é liberado na próxima cidade. Complete o prédio daqui e abra a 2ª filial.')],
      m: [filialN(2), andar(6), estItem('solar', 'Cobertura solar no estacionamento')],
      fim: [f('otavio', 'Tributário é xadrez: quem conhece as regras ganha. E você aprendeu a jogar.', 'andar6'), f('marta', 'Chegou uma carta da capital. Um escritório de lá quer conversar com você.', 'rec')] },
    { t: 'Tribunais Superiores', ini: [P.o('Falta o último andar: os Tribunais Superiores, liberado na 3ª filial. Seus processos vão chegar a Brasília.')],
      m: [filialN(3), andar(7), estItem('manob', 'Manobrista no estacionamento')],
      fim: [
        f('otavio', 'Tribunais Superiores! Advoguei quarenta anos e nunca tive um prédio assim. Tenho orgulho de você, {voce}.', 'predio'),
        f('pacheco', '{voce}… vim dar os parabéns. Eu estava errado: o seu escritório não durou um ano. Veio para ficar.', 'rua'),
        P.eu('Obrigad{o}, Dr. Pacheco. A gente se encontra no fórum.'),
        P.o('Prédio completo não é linha de chegada, {voce}. Agora começa a construção da sua carreira.')
      ] },
    // ---------- capítulos 26 a 35 (pedido de 21/12/2026: a história acompanha a carreira até Lenda do Direito) ----------
    { t: 'Sócio do próprio escritório', ini: [P.o('No nível 100 de uma área, o advogado vira Sócio, e as peças dela passam a valer 12 vezes mais.')],
      m: [promo(100, 'Sócio')],
      fim: [f('marta', 'Mandei fazer placas novas para as portas. Está escrito “Sócio”. Conferi a grafia três vezes.', 'rec'), P.o('Quando virei sócio, meu pai pendurou o diploma na parede da padaria dele. Aproveite este dia.')] },
    { t: 'A recepção de mármore', ini: [f('marta', 'Com tanto cliente importante, a recepção precisa de mais gente. E de um balcão à altura.', 'rec')],
      m: [recep(100, '3ª recepcionista')],
      fim: [r('marta', 'Três recepcionistas e nenhuma fila. Pela primeira vez, tomei o café quente.'), P.o('A recepção é a porta de entrada do {esc}. Está à altura do nome.')] },
    { t: 'Mais uma cidade', ini: [P.o('Hora de abrir a 4ª filial. Cada cidade nova dobra o valor das petições, e cobra mais por tudo.')],
      m: [filialN(4)],
      fim: [
        f('bruno', 'Agora eu viajo mais que advogado de novela! Qual vai ser a prioridade aqui?', 'predio'),
        escolha('fil2', 'eu', 'Qual vai ser a prioridade na cidade nova?', [
          { t: '“Atender bem desde o primeiro dia.”', b: 'diam', r: [r('bruno', 'Vou avisar a recepção: café e sorriso!')] },
          { t: '“Crescer rápido.”', b: 'imp', r: [r('bruno', 'Então vamos acelerar. Já peguei as primeiras pilhas.')] },
          { t: '“Conhecer o fórum e os juízes.”', b: 'din', r: [r('otavio', 'Sábio. Quem conhece a casa trabalha melhor.')] }
        ])
      ] },
    { t: 'A equipe dos sonhos', ini: [P.o('Um Super Gerente já faz diferença. Três fazem o {esc} voar. Eles ficam com você para sempre, em todas as cidades.')],
      m: [{ t: 'Tenha 3 Super Gerentes (Gerentes, no topo)', p: s => [Math.min(3, STARS.filter(x => s.stars && s.stars[x.k]).length), 3], alvo: 'stars' }],
      fim: [f('otavio', 'A cobertura ficou animada. Ouvi dizer que até o Dr. Pacheco quer conhecer.', 'cob')] },
    { t: 'Sócio-diretor', ini: [P.o('Nível 200: Sócio-diretor. Poucos advogados chegam a dirigir um escritório deste tamanho.')],
      m: [promo(200, 'Sócio-diretor')],
      fim: [
        f('pacheco', '{voce}, vim fazer uma proposta. Que tal unirmos os nossos escritórios?', 'rua'),
        escolha('fusao', 'eu', 'O que você responde ao Dr. Pacheco?', [
          { t: '“Obrigad{o}, mas o {esc} segue independente.”', b: 'diam', r: [r('pacheco', 'Eu imaginei. No seu lugar, eu diria o mesmo.')] },
          { t: '“Uma parceria em alguns casos, pode ser.”', b: 'din', r: [r('pacheco', 'Fechado. Quem diria, hein? Trabalhando juntos.')] },
          { t: '“Vou pensar com carinho.”', b: 'imp', r: [r('otavio', 'Boa resposta. Nunca feche uma porta que pode servir depois.')] }
        ])
      ] },
    { t: 'Fachada de granito', ini: [P.o('O prédio merece uma fachada à altura: granito e vidro espelhado. E a recepção, um balcão de mármore.')],
      m: [{ t: 'Compre a Fachada de granito (recepção)', p: s => [s.rec.itens.torre ? 1 : 0, 1], alvo: 'recep', um: 1 }, recep(200, 'balcão de mármore')],
      fim: [f('rosa', '{Doutor}, passei aqui na frente e quase não reconheci! Lembra da salinha do começo?', 'predio'), P.eu('Lembro, Dona Rosa. Tudo começou com a sua geladeira.')] },
    { t: 'A quinta filial', ini: [P.o('Mais uma cidade: a 5ª filial. E fique de olho nos eventos: cada um que você acompanha até o fim deixa a equipe mais experiente.')],
      m: [filialN(5), { t: 'Fique até o fim de 5 eventos', p: s => [Math.min(s.cont.ev, 5), 5] }],
      fim: [r('davi', 'Já são cinco filiais! Montei um mapa na parede da Expedição com alfinetes coloridos.'), P.o('Daqui a pouco vai faltar parede, Davi.')] },
    { t: 'Sócio-fundador', ini: [P.o('Nível 300: Sócio-fundador. É o cargo de quem construiu a casa, tijolo por tijolo.')],
      m: [promo(300, 'Sócio-fundador')],
      fim: [f('marina', 'Fui promovida a desembargadora. Antes de subir, quis dizer: o {esc} elevou o nível do fórum desta cidade.', 'forum'), P.eu('Parabéns, Dra. Marina. Foi uma honra.')] },
    { t: 'Jurista renomado', ini: [P.o('Nível 400: Jurista renomado. Seus pareceres viram referência, e as faculdades começam a chamar você.')],
      m: [promo(400, 'Jurista renomado')],
      fim: [
        f('davi', 'A minha faculdade quer você para uma aula especial. O auditório lotou em uma hora!', 'exp'),
        escolha('aula', 'eu', 'Sobre o que vai ser a aula?', [
          { t: '“O primeiro cliente a gente nunca esquece.”', b: 'diam', r: [r('rosa', 'Fui de convidada! Sentei na primeira fila.')] },
          { t: '“Prazo é sagrado.”', b: 'imp', r: [r('davi', 'Eu sabia que você ia dizer isso!')] },
          { t: '“Como transformar uma salinha num prédio.”', b: 'din', r: [r('otavio', 'Essa aula eu queria ter assistido aos vinte e cinco anos.')] }
        ])
      ] },
    { t: 'Lenda do Direito', ini: [P.o('Nível 500: Lenda do Direito. Advoguei quarenta anos e nunca cheguei lá. Vamos ver você chegar.')],
      m: [promo(500, 'Lenda do Direito')],
      fim: [
        f('otavio', 'Lenda do Direito! Lembra do dia em que vi o seu nome na lista da OAB? Eu sabia.', 'predio'),
        f('pacheco', 'Tenho uma confissão: guardei o recorte do jornal do dia em que você abriu a salinha.', 'rua'),
        f('marta', 'Chegou outra carta da capital. Dessa vez, eles insistem.', 'rec'),
        P.o('A cidade grande está chamando, {voce}. Mas isso fica para a próxima parte da história.'),
        { card: 'fimParte' }
      ] }
  ];

  // 3.0: a parte 2 (js/historia2.js) anda ao lado da parte 1: fora do Brasil, ou no Brasil depois do fim da parte 1.
  // E() é o andamento da trilha de agora ({ cap, ini, ok, fj, feitos }) e LISTA(), os capítulos dela.
  const CAPS2 = [];
  const fora = () => !!window.VIAGEM && VIAGEM.fora();
  const t2 = () => CAPS2.length > 0 && (fora() || h().cap > CAPS.length);
  function p2() {
    const H = h(); if (H.p2) return H.p2;
    const e = H.p2 = { cap: 1, ini: 0, ok: [], fj: 0, feitos: {} }, s = S(); let n = 0, g = 0;
    // quem já andou pelos países antes da 3.0: os capítulos cumpridos ficam feitos (com os diamantes), e as cenas, em "Rever"
    while (e.cap < CAPS2.length && CAPS2[e.cap - 1].m.every(m => feita(m, s))) { if (!capPago(true, e.cap)) g += 5; e.feitos[e.cap] = Date.now(); e.cap++; n++; }
    if (n) { s.diam += g; fila.push({ p: [P.o('{voce}, a história continua, agora pelos países! Você já tinha cumprido ' + n + ' capítulo' + (n > 1 ? 's' : '') + ' da parte 2' + (g ? ': ganhou ' + g + ' diamantes.' : '.')), P.o('Em História, no topo, toque em Rever para conhecer as cenas e fazer as escolhas, que também dão presente.')] }); }
    return e;
  }
  const E = () => t2() ? p2() : h(), LISTA = () => t2() ? CAPS2 : CAPS;
  const premioCap = c => c.premio || 5;
  // ---------- estado (fica no save, em S.hist2) ----------
  const novoH = () => ({ v: 1, parte: 1, mapa: 'cidade-natal', cap: 1, ini: 0, ok: [], fj: 0, feitos: {}, esc: {}, voc: null, imp: 0 });
  function h() { const s = S(); if (!s.hist2 || typeof s.hist2 !== 'object') s.hist2 = novoH(); return s.hist2; }
  const feita = (m, s) => { if (m.est && !temEst()) return true; const [a, b] = m.p(s); return a >= b; };
  const capAtual = () => { const e = E(), l = LISTA(); return e.cap <= l.length ? l[e.cap - 1] : null; };
  // o capítulo espera um país que ainda não chegou ao jogo
  const espPais = c => !!(c && c.pais && PAISES[c.pais].breve);

  // ---------- a cena: retrato, nome e fala embaixo; escolhas em botões ----------
  let ativo = false, cena = null, pend = null, espera = 0, travaAte = 0, digit = null;
  const raiz = document.createElement('div');
  raiz.id = 'hist'; raiz.hidden = true;
  raiz.innerHTML = `<div class="hist-veu"></div>
    <div class="hist-card" hidden></div>
    <div class="hist-caixa" role="dialog" aria-modal="true" aria-labelledby="histN">
      <div class="hist-ret"></div>
      <div class="hist-tx"><div class="hist-cab"><b id="histN"></b><small></small></div><p aria-live="polite"></p><div class="hist-pres" hidden></div><div class="hist-ops"></div><span class="hist-seg" aria-hidden="true">toque para continuar ▸</span></div>
    </div>
    <button class="hist-pular" type="button">Pular ▸▸</button>`;
  const el = k => raiz.querySelector(k);
  function montar() { if (!raiz.isConnected) ($('app') || document.body).appendChild(raiz); }

  function tocar(passos, fim, op = {}) {
    montar();
    cena = { passos: passos.slice(), i: -1, fim, replay: !!op.replay, pres: '' };
    G().selecionar(null);
    raiz.hidden = false; document.body.classList.add('em-cena');
    travaAte = Date.now() + 450;
    prox();
  }
  function terminar() {
    const c = cena; cena = null; pararDigit();
    raiz.hidden = true; document.body.classList.remove('em-cena');
    el('.hist-card').hidden = true;
    espera = Date.now() + 1500;
    G().salvar();
    if (c && c.fim) c.fim();
  }
  function pararDigit() { if (digit) { clearInterval(digit.t); digit = null; } }
  function escrever(p, t) {
    pararDigit();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { p.textContent = t; return; }
    let n = 0; p.textContent = '';
    digit = { t: setInterval(() => { n += 2; p.textContent = t.slice(0, n); if (n >= t.length) pararDigit(); }, 22), tudo: () => { pararDigit(); p.textContent = t; } };
  }
  function irCam(c) {
    if (!c) return;
    const s = S();
    if (c === 'juizado' || c === 'rec' || c === 'forum' || c === 'exp' || c === 'rua' || c === 'predio' || c === 'perto' || c === 'cob' || c === 'est') return G().ir(c);
    if (c === 'obra') return G().ir('andar', Math.min(s.n, 7));
    if (c.startsWith('andar')) return G().ir('andar', +c.slice(5));
  }
  function prox() {
    if (!cena) return;
    cena.i++;
    const p = cena.passos[cena.i];
    if (!p) return terminar();
    if (Array.isArray(p)) { cena.passos[cena.i] = { q: p[0], t: p[1] }; cena.i--; return prox(); }
    if (p.se && !p.se()) return prox();
    const card = el('.hist-card'), caixa = el('.hist-caixa');
    if (p.card) {
      if (p.card === 'fimParte' && !cena.replay) h().fimParte = 1;
      card.innerHTML = p.card === 'oab'
        ? `<small>Exame de Ordem · resultado final</small><div class="hist-lista"><span>…</span><span>…</span><b>${ICO.balanca} Seu nome está na lista!</b><span>…</span></div><h2>Aprovação na OAB</h2><p>Toque para continuar</p>`
        : `<small>Fim da parte 1</small><h2>A primeira sala</h2><p class="hist-sub">Parte 2: <b>O mundo é a cidade grande</b></p><p>Toque para continuar</p>`;
      if (p.card === 'carta7') card.innerHTML = `<small>Escrita por sete amigos</small><h2>A Carta dos Sete</h2>${HIST.cartao7()}<p>Toque para continuar</p>`;
      if (p.card === 'fimParte2') card.innerHTML = `<small>Fim da parte 2</small><h2>O mundo é a cidade grande</h2><p class="hist-sub">A Rede está completa. O escritório continua.</p><p>Toque para continuar</p>`;
      card.hidden = false; caixa.hidden = true; el('.hist-pular').hidden = false;
      if (!cena.replay && p.card !== 'fimParte') { SOM.fanfarra(); G().confete && G().confete(); }
      return;
    }
    card.hidden = true; caixa.hidden = false;
    if (p.form) {
      if (cena.replay) return prox();
      return formNomes();
    }
    if (p.cam) irCam(p.cam);
    const q = p.q || 'otavio', pe = PERS[q];
    el('.hist-ret').innerHTML = pe.svg();
    el('#histN').textContent = nomeP(q); el('.hist-cab small').textContent = pe.c;
    caixa.classList.toggle('eu', q === 'eu');
    const ops = el('.hist-ops'); ops.innerHTML = '';
    const pr = el('.hist-pres');
    pr.hidden = !cena.pres; pr.innerHTML = cena.pres ? (cena.presT === 'diam' ? ICO.diam : cena.presT === 'din' ? ICO.moeda : ICO.estrela) + ' ' + esc(cena.pres) : ''; cena.pres = '';
    if (p.esc) {
      const H = h(), ja = H.esc[p.esc];
      // revendo a cena: mostra a resposta que o jogador já deu
      // 3.0: na parte 2, quem revê uma cena que não viu pode escolher (e ganha o presente)
      if (cena.replay && !(ja === undefined && p.esc.startsWith('m_'))) { if (ja === undefined) return prox(); cena.passos.splice(cena.i + 1, 0, { q: 'eu', t: p.op[ja].t }, ...p.op[ja].r.map(x => ({ q: x[0], t: x[1] }))); return prox(); }
      escrever(el('.hist-tx p'), tx(p.t)); if (digit) digit.tudo();
      caixa.classList.add('escolha');
      p.op.forEach((o, j) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'hist-op';
        b.innerHTML = `<b>${esc(tx(o.t))}</b><small>${esc(presente(presDe(p, o)))}</small>`;
        b.onclick = ev => { ev.stopPropagation(); if (Date.now() < travaAte) return; escolher(p, j); };
        ops.appendChild(b);
      });
      setTimeout(() => { const b = ops.querySelector('button'); if (b && !CELULAR_H()) b.focus({ preventScroll: true }); }, 30);
      return;
    }
    caixa.classList.remove('escolha');
    escrever(el('.hist-tx p'), tx(p.t));
  }
  const CELULAR_H = () => matchMedia('(pointer: coarse)').matches;
  function escolher(p, j) {
    const H = h(), o = p.op[j];
    if (H.esc[p.esc] === undefined || p.esc === 'voc') { H.esc[p.esc] = j; const b = presDe(p, o); cena.pres = dar(b); cena.presT = b; }
    SOM.clique && SOM.clique();
    el('.hist-caixa').classList.remove('escolha');
    cena.passos.splice(cena.i + 1, 0, ...o.r.map(x => ({ q: x[0], t: x[1] })));
    travaAte = Date.now() + 250;
    prox();
  }
  function formNomes() {
    const s = S(), caixa = el('.hist-caixa');
    const ex = ['Lima & Associados', 'Advocacia Horizonte', 'Escritório Central', 'Souza Advocacia'][Math.floor(Math.random() * 4)];
    el('.hist-ret').innerHTML = ICO.mentor; el('#histN').textContent = 'Dr. Otávio'; el('.hist-cab small').textContent = 'seu mentor';
    caixa.classList.add('escolha'); caixa.classList.remove('eu'); el('.hist-pres').hidden = true; pararDigit();
    el('.hist-tx p').textContent = 'Como você se chama, e qual vai ser o nome do seu escritório?';
    const ops = el('.hist-ops');
    ops.innerHTML = `<div class="hist-form">
      <label class="campo">Seu nome<span class="nm"><select id="hTrat" aria-label="Tratamento"><option${s.trat !== 'Dra.' ? ' selected' : ''}>Dr.</option><option${s.trat === 'Dra.' ? ' selected' : ''}>Dra.</option></select><input id="hAdv" maxlength="24" autocomplete="off" value="${esc(s.adv || '')}" placeholder="Ex.: Ana Lima"></span></label>
      <label class="campo">Nome do escritório<input id="hEsc" maxlength="28" autocomplete="off" value="${esc(s.nome || '')}" placeholder="Ex.: ${ex}"></label>
      <button type="button" class="hist-ok">Abrir o escritório</button></div>`;
    el('.hist-pular').hidden = true;
    const ok = () => {
      const e = ($('hEsc').value || '').trim().slice(0, 28), a = ($('hAdv').value || '').trim().slice(0, 24);
      s.nome = e || ex; s.adv = a || 'Advogado'; s.trat = $('hTrat').value === 'Dra.' ? 'Dra.' : 'Dr.';
      G().aplicarNomes(); G().salvar();
      el('.hist-pular').hidden = false; caixa.classList.remove('escolha');
      travaAte = Date.now() + 300; prox();
    };
    ops.querySelector('.hist-ok').onclick = ev => { ev.stopPropagation(); ok(); };
    ops.querySelectorAll('input').forEach(i => i.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); ok(); } }));
    ops.addEventListener('pointerdown', ev => ev.stopPropagation());
    setTimeout(() => { const i = $('hAdv'); if (i && !CELULAR_H()) i.focus(); }, 60);
  }
  function avancar() {
    if (!cena || Date.now() < travaAte) return;
    const caixa = el('.hist-caixa');
    if (!caixa.hidden && caixa.classList.contains('escolha')) return; // precisa escolher
    if (digit) { digit.tudo(); return; }
    travaAte = Date.now() + 120;
    prox();
  }
  function pular() {
    if (!cena) return;
    if (cena.replay) return terminar();
    pararDigit();
    // passa as falas, mas para na próxima escolha ou formulário (para não perder o bônus)
    for (let j = cena.i + 1; j < cena.passos.length; j++) {
      const p = cena.passos[j];
      if (p && !Array.isArray(p) && (p.esc || p.form)) { cena.i = j - 1; return prox(); }
      if (p && p.card === 'fimParte') h().fimParte = 1;
    }
    terminar();
  }
  raiz.addEventListener('pointerdown', ev => {
    if (ev.button !== 0) return;
    if (ev.target.closest('.hist-pular')) { ev.preventDefault(); return pular(); }
    if (ev.target.closest('.hist-op, .hist-form, select, input')) return;
    avancar();
  });
  document.addEventListener('keydown', ev => {
    if (!cena || raiz.hidden) return;
    if ((ev.key === 'Enter' || ev.key === ' ') && !ev.target.closest('input, select, button')) { ev.preventDefault(); avancar(); }
  });

  // ---------- o andamento: um capítulo por vez ----------
  const bloqueado = () => document.hidden || ($('dlg') && $('dlg').open) || ($('menu') && !$('menu').hidden);
  function ligar() {
    ativo = true;
    const s = S();
    if (!s.hist2) { s.hist2 = novoH(); if (s.nome) migrar(); }
  }
  // quem já jogava antes do modo história: os capítulos já cumpridos ficam feitos de uma vez (com os diamantes)
  function migrar() {
    const H = h(), s = S(); let n = 0;
    while (H.cap <= CAPS.length && CAPS[H.cap - 1].m.every(m => feita(m, s))) { H.feitos[H.cap] = Date.now(); H.cap++; n++; }
    s.diam += 5 * n; H.migrou = n;
    pend = [
      P.o('{voce}, o {esc} agora tem uma história! Cada etapa virou um capítulo, com missões e 5 diamantes de prêmio.'),
      ...(n ? [P.o('Você já tinha passado por ' + n + ' capítulo' + (n > 1 ? 's' : '') + ': ganhou ' + 5 * n + ' diamantes.')] : []),
      P.o('Só uma pergunta que eu nunca fiz:'),
      VOC_ESC,
      P.o('Toque em História, no topo, para ver o capítulo atual, as missões e rever as cenas.')
    ];
  }
  function abertura() {
    ligar();
    const H = h();
    H.cap = 1; H.ini = 0; H.ok = []; H.fj = 0;
    pend = null;
    tocar(CAPS[0].ini, () => { H.ini = 1; falaMissao(); });
  }
  function falaMissao() {
    if (fora() && !t2()) return;
    const H = E(), c = capAtual(); if (!c) return;
    const j = c.m.findIndex((m, k) => !H.ok[k]);
    if (j < 0) return;
    const id = H.cap * 10 + j + 1;
    if (H.fj !== id) { H.fj = id; if (c.m[j].fala) G().fala('Dr. Otávio: ' + tx(c.m[j].fala), 9000); }
  }
  function concluir() {
    const H = E(), s = S(), n = H.cap, d2 = t2(), pr = capPago(d2, n) ? 0 : premioCap(LISTA()[n - 1]);
    H.feitos[n] = Date.now(); s.diam += pr;
    H.cap++; H.ini = 0; H.ok = []; H.fj = 0;
    SOM.fanfarra(); if (pr) setTimeout(() => SOM.diamante(), 500);
    G().faixa('Capítulo ' + n + (d2 ? ' da parte 2' : '') + ' concluído!', pr ? '+' + pr + ' diamantes' : 'Os diamantes dele você já tinha recebido');
    if (d2 ? H.cap > CAPS2.length : H.cap > CAPS.length) setTimeout(() => G().faixa(d2 ? 'Parte 2 concluída!' : 'Parte 1 concluída!', d2 ? 'A Rede está completa' : 'A história continua pelo mundo'), 2800);
    espera = Date.now() + 3200;
    G().salvar(); G().cache();
  }
  // cena avulsa para outras partes do jogo: HIST.cena([['otavio', 'texto'], ['marina', 'texto', 'forum'], ...], depois)
  // quem fala: uma chave de PERS (otavio, eu, rosa, bruno, marta, davi, marina, pacheco...); lugar opcional da câmera.
  // Se já houver cena ou janela aberta, ela espera na fila. Marcadores no texto: {voce}, {dr}, {esc}, {o}, {doutor}.
  const fila = [];
  function cenaAvulsa(falas, depois) {
    fila.push({ p: falas.map(x => Array.isArray(x) ? { q: x[0], t: x[1], cam: x[2] } : x), fim: depois });
    if (ativo && !cena && !bloqueado()) tick(true);
  }
  function tick(agora) {
    impulsoUI();
    if (!ativo || cena || bloqueado() || (Date.now() < espera && !agora)) return;
    const s = S(), H = E();
    if (pend) { const p = pend; pend = null; return tocar(p, () => falaMissao()); }
    if (fila.length) { const c = fila.shift(); return tocar(c.p, () => { falaMissao(); c.fim && c.fim(); }); }
    if (fora() && !t2()) return; // 2.6: fora do Brasil, a parte 1 espera (3.0: anda a parte 2)
    const c = capAtual(); if (!c || espPais(c) || (!H.ini && c.quando && !c.quando())) return;
    let nova = false;
    c.m.forEach((m, j) => {
      if (H.ok[j] || !feita(m, s)) return;
      H.ok[j] = 1; nova = true;
      if (H.ini && !(m.est && !temEst()) && c.m.some((x, k) => !H.ok[k])) {
        if (m.ok) G().fala('Dr. Otávio: ' + tx(m.ok), 9000);
        else G().aviso('Missão do capítulo ' + H.cap + (t2() ? ' da parte 2' : '') + ' cumprida: ' + tx(m.t) + '.', 3500);
        SOM.nivel();
      }
    });
    const tudo = c.m.every((m, j) => H.ok[j]);
    if (!H.ini) {
      // as missões já estavam cumpridas quando o capítulo começou: pula a abertura e vai direto ao fim
      if (tudo && !t2()) H.ini = 2; // 3.0: na parte 2 a abertura passa sempre (a trama está nela)
      else return tocar(c.ini, () => { H.ini = 1; falaMissao(); });
    }
    if (tudo) return tocar(c.fim || [], concluir);
    if (nova) falaMissao();
  }

  // ---------- dica no balão e destaque da sala certa ----------
  const ALVO_FN = {
    recep: () => { G().ir('rec'); G().selecionar({ k: 'recep' }); },
    forum: () => { G().ir('forum'); G().selecionar({ k: 'forum' }); },
    prot: () => { G().ir('exp'); G().selecionar({ k: 'prot' }); },
    obra: () => { G().ir('andar', Math.min(S().n, 7)); G().selecionar({ k: 'abrir' }); },
    stars: () => G().selecionar({ k: 'stars' }),
    fil: () => G().selecionar({ k: 'filial' }),
    pass: () => G().selecionar({ k: 'pass' }),
    sede: () => G().selecionar({ k: 'sede' }),
    mis: () => G().selecionar({ k: 'missoes' }),
    est: () => { G().ir('est'); G().selecionar({ k: 'est' }); }
  };
  const alvoDe = m => typeof m.alvo === 'function' ? m.alvo(S()) : m.alvo;
  function irAlvo(a) {
    if (typeof a === 'object' && a) { if (a.pais && a.pais !== paisAgora()) return G().selecionar({ k: 'pass' }); a = alvoDe(a); } // 3.0: missão de outro país
    if (!a) return;
    if (a.startsWith('sala')) { const i = +a.slice(4); G().ir('andar', i); G().selecionar({ k: 'set', i }); if (i === 0 && !S().set[0].mgr && S().tut < 1) G().tocarSala(0); return; }
    ALVO_FN[a] && ALVO_FN[a]();
  }
  function missaoAtual() {
    if (fora() && !t2()) return null;
    const H = E(), c = capAtual(); if (!c || !H.ini || cena || espPais(c)) return null;
    const j = c.m.findIndex((m, k) => !H.ok[k]);
    return j < 0 ? null : { c, j, m: c.m[j] };
  }
  const progTxt = (m, s) => { if (m.um) return ''; const [a, b] = m.p(s); return ' (' + (m.din ? R(Math.min(a, b)) + ' de ' + R(b) : Math.min(a, b) + ' de ' + b) + ')'; };
  // urgente = capítulos 1 a 4 (no lugar do tutorial, com prioridade); depois, só quando não há dica mais importante
  function passo(urgente) {
    // 3.0: na parte 2, primeiro a missão que dá para fazer aqui; se a do capítulo for em outro país, vale a missão do país
    if (t2()) {
      if (urgente || cena) return null;
      const x = missaoAtual(), aqui = x && (!x.m.pais || x.m.pais === paisAgora()), v = fora() && !aqui ? VIAGEM.passo() : null;
      if (v || !x) return v;
      return ['Parte 2, capítulo ' + E().cap + ' · ' + tx(x.m.t) + progTxt(x.m, S()), () => irAlvo(x.m), true, 'm' + E().cap + '.' + x.j];
    }
    const x = missaoAtual(); if (!x) return null;
    const H = h(); if (urgente !== undefined && urgente !== (H.cap <= 4)) return null;
    return ['Capítulo ' + H.cap + ' · ' + tx(x.m.t) + progTxt(x.m, S()), () => irAlvo(x.m), true, 'h' + H.cap + '.' + x.j];
  }
  function alvo() { const x = missaoAtual(); return x && !t2() && h().cap <= 8 ? alvoDe(x.m) : null; }

  // ---------- painel "História" ----------
  const fmtD = x => x < 1e6 ? Math.floor(x).toLocaleString('pt-BR') : fmt(x);
  const barra = f => `<div class="prog"><i style="width:${(100 * Math.min(1, f)).toFixed(1)}%"></i></div>`;
  function painel() {
    const H = h(), e2 = E(), d2 = t2(), LS = LISTA(), s = S(), c = capAtual();
    let x = `<div class="ph"><div><h2>${ICO.livro} História</h2><p class="sb">Parte ${d2 ? 2 : 1}: ${PARTES[d2 ? 1 : 0].n} · ${Math.min(e2.cap - 1, LS.length)} de ${LS.length} capítulos</p></div><button class="x" id="pX">Fechar</button></div>`;
    if (c && espPais(c)) x += `<div class="hist-atual"><small>Capítulo ${e2.cap}</small><b>${esc(tx(c.t))}</b><span>Este capítulo se passa ${PAISES[c.pais].em || 'em outro país: ' + PAISES[c.pais].nome}, que chega em breve.</span></div>`;
    else if (c) {
      x += `<div class="hist-atual"><small>Capítulo ${e2.cap}${c.pais && c.pais !== paisAgora() ? ' · ' + PAISES[c.pais].nome : ''}</small><b>${esc(tx(c.t))}</b><span>${capPago(d2, e2.cap) ? 'Cumpra as missões para terminar o capítulo. Os diamantes dele você já recebeu antes do recomeço.' : `Cumpra as missões para terminar o capítulo e ganhar <b>${premioCap(c)} ${ICO.diam}</b>.`}</span></div><div class="mlista">`;
      x += c.m.map((m, j) => {
        if (m.est && !temEst()) return '';
        const [a, b] = m.p(s), ok = e2.ok[j];
        const val = m.um ? (ok ? 'Feito' : 'Falta fazer') : m.din ? R(Math.min(a, b)) + ' de ' + R(b) : fmtD(Math.min(a, b)) + ' de ' + fmtD(b);
        const bt = ok ? '<button class="hire" disabled>Feito ✓</button>' : m.alvo ? `<button class="hire" id="hI_${j}">Ir</button>` : '<span></span>';
        return `<div class="mis${ok ? ' feita' : ''}"><div class="mt"><b>${esc(tx(m.t))}</b><span>${val}</span></div>${bt}${barra(ok ? 1 : a / b)}</div>`;
      }).join('') + '</div>';
      if (!e2.ini) x += '<p class="nt">' + (c.quando && !c.quando() ? 'A cena deste capítulo começa depois da primeira sentença ' + PAISES[c.pais].em + '.' : 'A cena deste capítulo começa em instantes.') + '</p>';
    } else x += `<div class="hist-atual"><small>Parte ${d2 ? 2 : 1} concluída</small><b>${esc(PARTES[d2 ? 1 : 0].n)}</b><span>${d2 ? 'A Carta dos Sete está completa. As cenas ficam aqui embaixo, em Rever.' : 'A história continua nos outros países.'}</span></div>`;
    if (fora()) x += VIAGEM.listaMissoes();
    if (d2 && H.cap <= CAPS.length) x += `<p class="nt">A parte 1 espera você no Brasil, no capítulo ${H.cap}.</p>`;
    else if (!d2 && H.p2 && H.p2.cap <= CAPS2.length) x += `<p class="nt">A parte 2 espera você nos outros países, no capítulo ${H.p2.cap}.</p>`;
    if (H.voc) x += `<p class="nt">Sua vocação: <b>${VOC[H.voc].t}</b> · ${VOC[H.voc].b}.</p>`;
    if (H.imp > Date.now()) x += `<p class="nt">Impulso ativo: tudo rende 2× por mais ${fmtT((H.imp - Date.now()) / 1000)}.</p>`;
    const caps = (l, e, pre) => '<div class="hist-caps">' + l.map((k, i) => {
      const n = i + 1, feito = e.feitos[n], atual = n === e.cap;
      return `<div class="hist-cap${feito ? ' feito' : ''}${atual ? ' atual' : ''}"><span>${n}</span><b>${feito || atual ? esc(tx(k.t)) : '???'}</b>${feito || (atual && e.ini) ? `<button class="x" id="hR_${pre}${n}">Rever</button>` : ''}</div>`;
    }).join('') + '</div>';
    if (H.p2) x += (d2 ? '' : '<h3 class="sub">Parte 1</h3>' + caps(CAPS, H, '')) + '<h3 class="sub">Parte 2</h3>' + caps(CAPS2, H.p2, 'b') + (d2 ? '<h3 class="sub">Parte 1</h3>' + caps(CAPS, H, '') : '');
    else x += '<h3 class="sub">Capítulos</h3>' + caps(CAPS, H, '');
    x += `<h3 class="sub">Próximas partes</h3><p class="nt">${PARTES.map((p, i) => p.pronta ? '' : '<b>' + (i + 1) + '</b> ' + p.n).filter(Boolean).join(' · ')}: em breve.${H.p2 ? '' : ' A parte 2, <b>' + PARTES[1].n + '</b>, começa quando você viajar para outro país.'}</p>`;
    return x;
  }
  function rever(n) {
    const b = String(n)[0] === 'b', l = b ? CAPS2 : CAPS; n = +String(n).replace('b', '');
    const c = l[n - 1]; if (!c || cena) return;
    const H = b ? p2() : h();
    tocar(n === H.cap ? c.ini : c.ini.concat(c.fim || []), null, { replay: true });
  }
  // botões do painel (o jogo repassa os cliques que começam com "h")
  function acao(id) {
    if (id.startsWith('hR_')) { rever(id.slice(3)); return true; }
    if (id.startsWith('hI_')) { const c = capAtual(), m = c && c.m[+id.slice(3)]; if (m) { G().selecionar(null); irAlvo(m); } return true; }
    return false;
  }

  // ---------- bônus da vocação e do impulso (o jogo multiplica por estes números) ----------
  const imp = () => { const s = S(); return s && s.hist2 && s.hist2.imp > Date.now() ? 2 : 1; };
  const voc = () => { const s = S(); return s && s.hist2 && s.hist2.voc; };
  const mult = () => imp() * (voc() === 'negocio' ? 1.05 : 1);
  const multCons = () => imp() * (voc() === 'pessoas' ? 1.2 : 1);
  const multJul = () => voc() === 'justica' ? 1.1 : 1;
  // pílula do impulso no canto (com o relógio)
  let pil = null, pilFechada = 0;
  function impulsoUI() {
    const s = S(); if (!s) return;
    const fim = s.hist2 && s.hist2.imp, rest = fim ? (fim - Date.now()) / 1000 : 0;
    if (rest > 0) {
      if (!pil) { pil = document.createElement('div'); pil.className = 'hist-imp'; pil.setAttribute('role', 'status'); ($('app') || document.body).appendChild(pil);
        // 2.3: X para tirar a faixa da tela (o impulso continua valendo; o tempo fica no painel História)
        pil.innerHTML = `${ICO.estrela} Impulso 2× <b></b><button type="button" class="fx" aria-label="Fechar este aviso"></button>`;
        pil.querySelector('.fx').onclick = () => { pilFechada = S().hist2.imp; pil.hidden = true; };
      }
      const m = Math.floor(rest / 60), sg = Math.floor(rest % 60), b = pil.querySelector('b'), t = `${m}:${String(sg).padStart(2, '0')}`;
      if (b.textContent !== t) b.textContent = t;
      pil.hidden = pilFechada === fim;
    } else if (pil) pil.hidden = true;
  }

  // ícone do botão "História" (livro)
  ICO.livro = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5C4.7 19 4 19.7 4 20.5z" fill="#f2e6c8"/><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5.7 1.5 1.5z" fill="#fffaf0"/><path d="M12 5v15M4 5.5V20.5M20 5.5V20.5" stroke="#7d1d35" stroke-width="1.6" stroke-linecap="round"/><path d="M6.5 8h2.5M6.5 11h2.5M15 8h2.5M15 11h2.5" stroke="#c9a227" stroke-width="1.3" stroke-linecap="round"/><path d="M15.5 4v6l1.5-1.2L18.5 10V4" fill="#c9302c"/></svg>';

  // 3.2: o que a história já pagou (capítulos e escolhas com diamantes), para o recomeço não pagar de novo
  function pagos(H) {
    const um = f => Object.keys(f || {}).reduce((o, k) => { o[k] = 1; return o; }, {}), e = (H && H.esc) || {}, x = {};
    [...CAPS, ...CAPS2].forEach(c => [...(c.ini || []), ...(c.fim || [])].forEach(p => { if (p && p.esc && e[p.esc] !== undefined && (p.op[e[p.esc]] || {}).b === 'diam') x[p.esc] = 1; }));
    return { c1: um(H && H.feitos), c2: um(H && H.p2 && H.p2.feitos), esc: x };
  }

  return { novo: novoH, pagos, ligar, abertura, tick, cena: cenaAvulsa, passo, alvo, painel, acao, mult, multCons, multJul, CAPS, CAPS2, cap2: () => { const c = t2() && capAtual(), e = c && E(); return c && e.ini && !espPais(c) ? { c, e } : null; }, PARTES, PERS, emCena: () => !!cena, estado: h, rosto };
})();

window.HIST = HIST;
