// Idle Advocacia 0.8 — regras do jogo, rotina dos bonecos, a história do mentor, tela e câmera.
// O escritório começa só com a recepção e a sala do advogado (Juizado Cível, no térreo).
// O próprio advogado leva a petição ao fórum, a pé, até a recepção liberar o correspondente (nível 5),
// a recepcionista (10) e a Expedição com o estagiário (20). Cada advogado novo ganha uma mesa nova, e
// quando a área do último andar tem a 4ª mesa, começa a obra do próximo andar.
{
const $ = id => document.getElementById(id);
// 3.2: o jogo passou a ser salvo em v4. O v3 é o jogo das versões até a 3.1: ele fica como estava, e uma aba antiga
// ainda aberta continua gravando lá, sem estragar o jogo novo. "chave" só volta a ser o v3 se o recomeço não pôde ser gravado.
const SAVE = 'idleAdvocacia.v4', SAVE_31 = 'idleAdvocacia.v3', COPIA_31 = 'idleAdvocacia.copia-3.1';
const SAVE_07 = 'idleAdvocacia.v2', COPIA_07 = 'idleAdvocacia.copia-0.7';
let chave = SAVE;
let S;
filialAgora = () => (S && S.filial) || 0;
paisAgora = () => (S && PAISES[S.pais] && !PAISES[S.pais].breve && S.pais) || 'br'; // 2.6 (js/paises.js)
const novo = () => ({
  v: 3, cash: 10, life: 0, last: Date.now(), n: 1,
  set: SETORES.map(() => ({ lvl: 1, mgr: false, ab: { u: 0, c: 0 }, pile: 0 })),
  prot: { lvl: 1, mgr: false, ab: { u: 0, c: 0 } },
  forum: { lvl: 1, mgr: false, ab: { u: 0, c: 0 } },
  exp: 0, buy: '1', taps: 0, obra: null,
  jul: [], julgados: 0, diam: 0, vip: 0, superG: false, tut: 0, superCli: null,
  stars: {}, rep: 0, filial: 0, lifeTot: 0,
  auto: { pet: false, log: false, ia: false, rob: false },
  cont: { pet: 0, niv: 0, poder: 0, scli: 0, coord: 0, salas: 0, ev: 0, mis: 0, cli: 0, lotes: 1 },
  conq: {}, mis: null,
  rec: { lvl: 1, itens: {} },
  // estacionamento (js/estacionamento.js): lotes abertos, melhorias e satisfação dos clientes
  est: { lotes: 1, itens: {}, sat: 100, atend: 0, perd: 0 },
  ev: { k: null, rest: 0, prox: EV_PRIMEIRO, i: -1, ult: null },
  // nomes escolhidos pelo jogador e capítulos da história já contados
  nome: '', adv: '', trat: 'Dr.', hist: {},
  // velocidade 2× (js/velocidade.js): ligada, segundos que sobram e hora em que a recarga termina
  vel: VELO.novo(),
  // última versão cuja nota de atualização o jogador já viu (jogo novo: a atual, sem nota)
  notas: VERSAO_JOGO
});
// melhorias de automação (compradas com honorários)
const AUTO = [
  { k: 'pet', n: 'Peticionamento eletrônico', d: 'Todas as petições ficam 25% mais rápidas.', c: 5e3 },
  { k: 'log', n: 'Protocolo digital', d: 'Estagiários e correspondentes andam 25% mais rápido e levam 50% a mais por viagem.', c: 2e4 },
  { k: 'plt', n: 'Escala de plantão', d: 'No plantão (18h às 8h), o escritório trabalha a 85% em vez de 70%.', c: 5e4 }, // 1.7 (js/expediente.js)
  { k: 'ia', n: 'Assistente com IA', d: 'Os poderes dos coordenadores duram o dobro e recarregam 2× mais rápido.', c: 1e5 },
  { k: 'rob', n: 'Robô de distribuição', d: 'Todo andar novo já nasce com coordenador: nada de toque.', c: 5e5 }
];
const fmtD = x => x < 1e6 ? Math.floor(x).toLocaleString('pt-BR') : fmt(x);
const st = k => (S.stars && S.stars[k]) || 0;
const caixaIni = () => PAIS().caixa || 10; // 2.6: dinheiro para começar numa cidade (vezes o bônus)
const multG = () => bonusRep(S.rep) * rendaCid(S.filial) * (1 + st('honor')) * (window.ESTAC ? ESTAC.mult(S) : 1) * GLOBAL.mult(); // 3.0: o bônus mundial (js/global.js)
let semEv = false;
const evK = k => !semEv && S.ev && S.ev.k === k;
// 1.7 relógio do expediente (js/expediente.js): plantão a 70% e recesso; com o jogo fechado (semEv) não conta
const velExp = () => !semEv && window.EXPD ? EXPD.vel() : 1;
const velExpJ = () => !semEv && window.EXPD ? EXPD.velJul() : 1;
const regraP = () => semEv && !(PAIS().regra || {}).sempre ? 1 : VIAGEM.multRegra(); // 2.6: a regra própria do país (o elétrico de Portugal); 2.9: a dos Emirados (sempre) vale também com o jogo fechado
const multEv = i => regraP() * (evK('conc') ? 2 : 1) * (evK('inss') && i === S.ev.i ? 5 : 1);
// modo história (js/historia.js): vocação e impulso das escolhas
const multH = () => window.HIST ? HIST.mult() : 1;
const valorEf = (i, L) => valorPeca(i, L) * multG() * multEv(i) * (S.rec && S.rec.itens.torre ? 1.5 : 1) * multH();
// o que a recepção já liberou
const forumAberto = () => S.rec.lvl >= REC_FORUM;
const expAberta = () => S.rec.lvl >= REC_EXP;
const temBalcao = () => S.rec.lvl >= REC_BALCAO;
let ritmoC = 0;
const itRec = k => !!(S.rec && S.rec.itens[k]);
const nRecep = L => (L >= REC_BALCAO) + (L >= 50) + (L >= 100);
const proxRecep = L => [REC_BALCAO, 50, 100].find(x => x > L);
const consulta = L => Math.max(PAIS().ganho, ritmoC * 0.06) * (1 + 0.02 * (L - 1)) * (itRec('cafe') ? 1.5 : 1) * (itRec('aqua') ? 2 : 1) * (window.HIST ? HIST.multCons() : 1);
const intervaloCli = L => Math.max(1, Math.max(2.5, 9 - Math.log10(S.life / PAIS().ganho + 10)) / ((1 + 0.01 * Math.min(L, 200)) * (itRec('totem') ? 1.3 : 1))) * (L < REC_BALCAO ? 2 : 1) / velExp();
const fatorSuper = L => (1 + 0.5 * st('capt')) * (itRec('tv') ? 1.5 : 1) * (itRec('out') ? 2 : 1) * (1 + 0.002 * Math.min(L, 250)) * (window.ESTAC ? ESTAC.fatorSuper() : 1);
const tetoOff = () => Math.min(24 * 3600, TETO_OFF * (1 + st('plant')));
const repGanho = () => Math.floor(Math.sqrt(S.life / PAIS().ganho / 1e6)); // 2.6: na mesma medida em todos os países
const prazoEf = (i, L) => prazo(i, L) * (S.auto.pet ? 0.75 : 1) / (1 + 0.25 * st('prazo')) / velExp();
// 2.8 ("cada compra vale"): a Dra. Helena também apressa o caminho de quem leva a petição (era de 70% a 90% do tempo)
const passoH = () => 1 + 0.25 * st('prazo');
const velAdv = () => VEL_ADV * passoH(), velPeAdv = () => VEL_PE * passoH();
// Dr. Ítalo: uma parte das sentenças sai "expressa" e paga EXPRESSA.x vezes. O fórum julga tudo ao mesmo tempo, então
// julgar mais rápido não aumentava o ganho. exprMedia: a média, para o "faturando", a maleta e o jogo fechado
const EXPRESSA = { ch: 0.1, x: 3 };
const exprMedia = () => 1 + Math.min(1, EXPRESSA.ch * st('jul')) * (EXPRESSA.x - 1);
// Dra. Sofia: cada super cliente fecha um contrato na recepção e paga na hora estes segundos do que o escritório fatura
const contratoSeg = () => st('capt') ? 15 + 10 * st('capt') : 0;
const velEf = L => velTrab(L) * (S.auto.log ? 1.25 : 1) * (1 + 0.1 * st('logi'));
const capP = L => capProt(L) * (S.auto.log ? 1.5 : 1) * multG() * (1 + st('logi')) * (evK('conc') ? 2 : 1) * regraP() * multH();
const capF = L => capForum(L) * (S.auto.log ? 1.5 : 1) * multG() * (1 + st('logi')) * (evK('conc') ? 2 : 1) * regraP() * multH();
const velJulBase = () => (S.vip > Date.now() ? 2 : 1) * (S.superG ? 1.5 : 1) * (1 + 0.5 * st('jul')) * (window.HIST ? HIST.multJul() : 1);
const velJul = () => velJulBase() * (ativo(S.forum) ? 2 : 1) * (evK('plant') ? 3 : 1) * velExpJ();
const ativo = u => Date.now() < u.ab.u;
// a próxima obra de andar: a área de cima precisa da 4ª mesa e a Expedição precisa existir
const cheio = () => S.n >= areasMax(S.filial); // 2.3: já tem todos os andares liberados nesta cidade
const cidadeDoAndar = n => { let f = 0; while (areasMax(f) <= n && f < 9) f++; return nomeCidade(f); };
const podeFilial = () => temCidade(S.filial + 1) && S.n >= areasFilial(S.filial) && repGanho() >= 1;
const podeObra = () => !cheio() && !S.obra && nAdv(S.set[S.n - 1].lvl) >= 4 && expAberta();
const nomeAdv = () => (S.trat || 'Dr.') + ' ' + (S.adv || 'Advogado');

// ---------- etiquetas que flutuam sobre o 3D ----------
const OV = $('ov');
const V = new THREE.Vector3();
let W = 1, H = 1;
function etq(cls, html, tag = 'div') {
  const o = document.createElement('div'); o.className = 'lb';
  const d = document.createElement(tag); d.className = cls; if (html) d.innerHTML = html;
  o.appendChild(d); OV.appendChild(o); o.inn = d; o._v = true; return o;
}
function por(el, x, y, z, vis = true) {
  if (vis) { V.set(x, y, z).project(cam); vis = V.z < 1 && Math.abs(V.x) < 1.15 && Math.abs(V.y) < 1.15; }
  if (vis !== el._v) { el.style.display = vis ? '' : 'none'; el._v = vis; }
  if (vis) mover(el, (V.x + 1) / 2 * W, (1 - V.y) / 2 * H);
}
// 2.9: só mexe na etiqueta quando o lugar dela mudou
function mover(el, x, y) { const t = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; if (el._tr !== t) { el._tr = t; el.style.transform = t; } }
// as etiquetas somem aos poucos quando o zoom se afasta (pedido de 21/12/2026: "só deixa bem perto mesmo").
// Conta quantos andares cabem na altura da tela: até ETQ_PERTO aparecem inteiras; de ETQ_LONGE para cima, somem.
// As urgentes (classe 'urg': passo da história piscando, super cliente, andar pronto…) ficam, só que menores.
const ETQ_PERTO = 2.6, ETQ_LONGE = 3.6;
let etqA = -1;
// 2.3: com a câmera longe, o que continua na tela (plaquinhas, botão de abrir andar, passo piscando e dica)
// diminui junto com o prédio: tamanho ETQ_K vai de 1 (até 4 andares na altura da tela) a ETQ_MIN (11 ou mais)
const ETQ_MIN = 0.72;
let ETQ_K = 1;
function etqZoom() {
  const andares = 2 * CAM.d * Math.tan(cam.fov * Math.PI / 360) / AND;
  const k = Math.round(50 * Math.max(ETQ_MIN, Math.min(1, 1 - (andares - 4) * 0.04))) / 50;
  if (k !== ETQ_K) { ETQ_K = k; $('app').style.setProperty('--k', k); OV.classList.toggle('mini', k < 1); }
  const a = Math.round(20 * Math.max(0, Math.min(1, (ETQ_LONGE - andares) / (ETQ_LONGE - ETQ_PERTO)))) / 20;
  if (a === etqA) return; etqA = a;
  OV.style.setProperty('--ea', a); OV.classList.toggle('longe', a < 0.5); OV.classList.toggle('sumiu', a === 0);
}
const txt = (el, s) => { if (el._t !== s) { el._t = s; el.textContent = s; } };
const htm = (el, s) => { if (el._h !== s) { el._h = s; el.innerHTML = ico(s); } };

// ---------- caminhos ----------
// porta de vidro da recepção (x 9,6) e calçada: ida em z 8,9 e volta em z 9,5; o fórum fica em x 28,3
const PORTA_X = 9.6, CALC_IDA = 8.9, CALC_VOLTA = 9.5;
const rotaForum = zc => [{ x: PORTA_X, z: zc, y: 0 }, { x: PORTA_X, z: 7.9 }, { x: PORTA_X, z: CALC_IDA }, { x: 23.4, z: CALC_IDA }, { x: 28.3, z: 7.5, y: 0 }, { x: 28.3, z: 5.6, y: 0.45 }, { x: 28.3, z: 2.75, y: 0.45 }];
const rotaVolta = zc => [{ x: 28.3, z: 5.6, y: 0.45 }, { x: 28.3, z: 7.5, y: 0 }, { x: 23.4, z: CALC_VOLTA }, { x: PORTA_X, z: CALC_VOLTA }, { x: PORTA_X, z: 7.9 }, { x: PORTA_X, z: zc }];
const FORUM_PROT = { x: 28.3, y: 0.45, z: 2.75 };
// Expedição: casa dos estagiários, mesa onde deixam as petições, saída para o elevador
const casaEst = k => ({ x: 0.7 + 0.62 * k, z: 4.45 });
const EXP_MESA = { x: 2.3, z: 3.35 };
const casaCor = k => ({ x: 10.45, z: 1.35 + 0.5 * k });
const ELEV_X = -1.3, ELEV_Z = 5.75;
const proxSala = i => { for (let j = i; j < S.n; j++) if (S.set[j].pile > 0.0001) return j; return -1; };
// lado por onde o advogado sai da mesa
const ladoX = (i, k) => { const a = assento(i, k); return a.x + (i === 0 && k % 2 ? -0.95 : 0.95); };

// ---------- ritmos (painel e ganho com o jogo fechado) ----------
const RITMO_FORUM_PE = () => 2 * comprimento([{ x: 14, z: 6.15 }, ...rotaForum(6.15)]) / velPeAdv() + 1;
const overAdv = (i, k) => {
  const a = assento(i, k), sx = ladoX(i, k);
  if (i === 0 && !forumAberto()) return comprimento([a, { x: sx, z: a.z }, { x: sx, z: 6.15 }]) * 2 / velPeAdv() + RITMO_FORUM_PE();
  const d = deposito(i), cz = corredor(i);
  return 2 * comprimento([a, { x: sx, z: a.z }, { x: sx, z: cz }, { x: d.x, z: cz }, d]) / velAdv() + 0.35;
};
const ritmoSetor = i => { const L = S.set[i].lvl, v = valorEf(i, L), p = prazoEf(i, L); let r = 0; for (let k = 0; k < nAdv(L); k++) r += v / (p + overAdv(i, k)); return r; };
const ritmoProt = () => {
  if (!expAberta()) return Infinity;
  const horiz = 2 * 11.5 + 2 * 2.5 * Math.max(0, S.n - 1) + 6, vert = 2 * yA(Math.max(0, S.n - 1)) / VEL_ELEV;
  return nTrab(S.prot.lvl) * capP(S.prot.lvl) / (horiz / velEf(S.prot.lvl) + vert + 0.4 * (S.n + 1));
};
const ritmoForum = () => {
  if (!forumAberto()) return Infinity;
  const pts = [casaCor(0), { x: 10.45, z: 6.15 }, ...rotaForum(6.15), ...rotaVolta(6.15), casaCor(0)];
  return nTrab(S.forum.lvl) * capF(S.forum.lvl) / (comprimento(pts) / velEf(S.forum.lvl) + 2 + 1.3);
};

// ---------- personagens ----------
const ADV = SETORES.map(() => []), EST = [], COR = [], CLI = [], CARROS = [], POPS = [];
const COORD = { set: [], prot: null, forum: null };
// valor de uma petição pronta (com o super cliente, se for desta área)
function valorPeticao(i, x, y, z) {
  let v = valorEf(i, S.set[i].lvl);
  if (S.superCli && S.superCli.i === i) { v *= S.superCli.m; pop('Super cliente ×' + S.superCli.m + '!', x, y + 2.6, z, 'pop tap urg'); S.superCli = null; S.cont.scli++; }
  S.cont.pet++;
  return v;
}

class Advogado {
  constructor(i, k, chegando) {
    this.i = i; this.k = k;
    const c = carreira(S.set[i].lvl); this.rank = c.i;
    const eu = i === 0 && k === 0;
    this.p = new Pessoa({ camisa: TERNOS[c.i], calca: 0x2a2f38, pele: PELES[(i * 3 + k) % 5], cabelo: CABELOS[(i + k * 2) % 5], gravata: c.i >= 3 ? 0xc9a227 : 0x7a2434, carga: 'pasta', fem: eu ? S.trat === 'Dra.' : undefined });
    const a = assento(i, k);
    this.st = 'idle'; this.t = 0; this.tt = 1; this.leva = 0;
    this.lb = etq('tm', '<b></b><i><u></u></i>');
    this.lbC = etq('cg');
    if (chegando) {
      // o advogado novo chega pela porta (térreo) ou pelo elevador e vai até a mesa nova
      const ent = i ? [{ x: ELEV_X, z: ELEV_Z }, { x: 0.6, z: ELEV_Z }] : [{ x: PORTA_X, z: 9.2 }, { x: PORTA_X, z: 7.8 }];
      this.ag = new Agente(this.p, ent[0].x, ent[0].z, VEL_ADV, a.y);
      const sx = ladoX(i, k), cz = corredor(i);
      this.st = 'chega';
      this.ag.ir([ent[1], { x: ent[1].x, z: cz }, { x: sx, z: cz }, { x: sx, z: a.z }, { x: a.x, z: a.z, fn: () => this.sentar() }]);
    } else { this.ag = new Agente(this.p, a.x, a.z, VEL_ADV, a.y); this.sentar(); }
  }
  sentar() { const a = assento(this.i, this.k); this.ag.x = a.x; this.ag.z = a.z; this.p.g.position.set(a.x, a.y, a.z); this.p.g.rotation.y = 0; this.p.carga.visible = false; this.st = 'idle'; this.ag.vel = velAdv(); this.p.sombra(false); }
  trabalhar() { if (this.st !== 'idle') return false; this.st = 'work'; this.tt = this.t = prazoEf(this.i, S.set[this.i].lvl); return true; }
  upd(dt) {
    if (this.st === 'idle') { if (S.set[this.i].mgr) this.trabalhar(); this.p.pose('sentado', dt); return; }
    if (this.st === 'work') { this.t -= dt; this.p.pose('digitar', dt); if (this.t <= 0) this.levar(); return; }
    if (this.st === 'walkV') { this.tv -= dt; this.p.pose('sentado', dt); if (this.tv <= 0) { const d = deposito(this.i); S.set[this.i].pile += valorPeticao(this.i, d.x, d.y, d.z); this.st = 'idle'; } return; }
    this.ag.passo(dt);
  }
  levar() {
    const i = this.i, a = assento(i, this.k), sx = ladoX(i, this.k);
    this.p.carga.visible = true; this.p.sombra(true);
    if (i === 0 && !forumAberto()) {
      // começo do jogo: o próprio advogado leva a petição ao fórum, a pé
      this.st = 'forum'; this.ag.vel = velPeAdv();
      this.ag.ir([{ x: sx, z: a.z }, { x: sx, z: 6.15 }, ...rotaForum(6.15).map(p => ({ ...p })),
        { ...FORUM_PROT, w: 0.8, fn: () => {
          const v = valorPeticao(0, FORUM_PROT.x, FORUM_PROT.y, FORUM_PROT.z);
          S.jul.push({ v, rest: JUL_SEG, total: JUL_SEG }); pop('Protocolado!', 28.3, 3.6, 4.5, 'pop tap');
          this.p.carga.visible = false; if (S.tut === 1) S.tut = 2;
        } },
        ...rotaVolta(6.15).map(p => ({ ...p })), { x: sx, z: 6.15 }, { x: sx, z: a.z }, { x: a.x, z: a.z, fn: () => this.sentar() }]);
      return;
    }
    // de longe, com muita gente andando, a entrega acontece sem o boneco sair da mesa (mesmo tempo)
    if (CAM.d > 24 && ANDANDO >= 8) { this.st = 'walkV'; this.tv = overAdv(i, this.k); this.p.carga.visible = false; this.p.sombra(false); return; }
    this.st = 'walk'; this.ag.vel = velAdv();
    const d = deposito(i), cz = corredor(i);
    this.ag.ir([{ x: sx, z: a.z }, { x: sx, z: cz }, { x: d.x, z: cz },
      { x: d.x, z: d.z, w: 0.35, fn: () => { S.set[i].pile += valorPeticao(i, d.x, d.y, d.z); this.p.carga.visible = false; this.ag.olhar(d.x, d.z - 1); } },
      { x: d.x, z: cz }, { x: sx, z: cz }, { x: sx, z: a.z }, { x: a.x, z: a.z, fn: () => this.sentar() }]);
  }
  etiqueta() {
    const a = assento(this.i, this.k);
    if (this.st === 'work' && (!S.set[this.i].mgr || CAM.d < 30)) {
      txt(this.lb.inn.firstChild, 'Prazo ' + seg1(Math.max(0, this.t)));
      this.lb.inn.lastChild.firstChild.style.width = (100 * (1 - this.t / this.tt)).toFixed(0) + '%';
      por(this.lb, a.x, a.y + 1.95, a.z);
    } else por(this.lb, 0, 0, 0, false);
    if (this.st === 'forum' && this.p.carga.visible) { txt(this.lbC.inn, this.i === 0 && this.k === 0 ? nomeAdv() : 'Petição'); por(this.lbC, this.ag.x, this.ag.y + 2.1, this.ag.z); }
    else por(this.lbC, 0, 0, 0, false);
  }
  remover() { this.p.remover(); this.lb.remove(); this.lbC.remove(); }
}

class Estagiario {
  constructor(k) {
    this.k = k; const h = casaEst(k);
    this.p = new Pessoa({ camisa: 0x4a7fae, calca: 0xb8a586, pele: PELES[(k + 2) % 5], cabelo: CABELOS[(k + 1) % 5], carga: 'pasta' });
    this.ag = new Agente(this.p, h.x, h.z, velEf(S.prot.lvl), 0);
    this.ag.olhar(h.x, h.z + 1);
    this.st = 'casa'; this.load = 0; this.pedido = false; this.onde = -1; // -1 = Expedição
    this.lb = etq('cg'); this.cab = cabine();
  }
  upd(dt) {
    this.ag.vel = velEf(S.prot.lvl);
    if (this.st === 'casa' && this.ag.livre() && (S.prot.mgr || this.pedido) && proxSala(0) >= 0) { this.pedido = false; this.viagem(); }
    this.ag.passo(dt);
    const noPoco = this.ag.x < -0.4;
    this.cab.visible = noPoco; if (noPoco) this.cab.position.set(this.ag.x, this.ag.y, this.ag.z);
  }
  // caminho daqui (Expedição ou mesa de apoio de um andar) até a mesa de apoio do andar j
  rota(j) {
    const de = this.onde, pts = [];
    const sair = () => { // até o hall do térreo (perto do elevador)
      if (de === 0) pts.push({ x: 12.35, z: 6.15 }, { x: 1.0, z: 6.0 });
      else if (de === -1) pts.push({ x: 1.0, z: 6.0 });
    };
    if (j === 0) { sair(); if (de > 0) pts.push({ x: 0.6, z: ELEV_Z }, { x: ELEV_X, z: ELEV_Z }, { x: ELEV_X, z: ELEV_Z, y: 0 }, { x: 1.0, z: 6.0 }); pts.push({ x: 12.35, z: 6.15 }); return pts; }
    if (de > 0) pts.push({ x: 0.6, z: ELEV_Z }, { x: ELEV_X, z: ELEV_Z });
    else { sair(); pts.push({ x: ELEV_X, z: ELEV_Z }); }
    pts.push({ x: ELEV_X, z: ELEV_Z, y: yA(j) }, { x: 0.6, z: ELEV_Z }, { x: 1.75, z: 5.75 });
    return pts;
  }
  viagem() {
    this.st = 'viagem'; this.load = 0; this.cap = capP(S.prot.lvl); this.p.sombra(true);
    this.sala(proxSala(0));
  }
  sala(j) {
    const d = deposito(j);
    this.ag.ir([...this.rota(j), { x: d.x, z: d.z, y: d.y, w: 0.4, fn: () => {
      this.onde = j;
      const u = S.set[j], t = Math.min(u.pile, this.cap - this.load);
      u.pile -= t; this.load += t;
      if (this.load > 0) this.p.carga.visible = true;
      const n = this.load < this.cap ? proxSala(j + 1) : -1;
      if (n >= 0) this.sala(n); else this.voltar();
    } }]);
  }
  voltar() {
    const h = casaEst(this.k), pts = [];
    if (this.onde === 0) pts.push({ x: 12.35, z: 6.15 }, { x: 1.0, z: 6.0 });
    else if (this.onde > 0) pts.push({ x: 0.6, z: ELEV_Z }, { x: ELEV_X, z: ELEV_Z }, { x: ELEV_X, z: ELEV_Z, y: 0 }, { x: 1.0, z: 6.0 });
    this.ag.ir([...pts,
      { x: EXP_MESA.x, z: EXP_MESA.z, y: 0, w: 0.4, fn: () => { S.exp += this.load; this.load = 0; this.p.carga.visible = false; this.onde = -1; } },
      { x: h.x, z: h.z, fn: () => { this.st = 'casa'; this.ag.olhar(h.x, h.z + 1); this.p.sombra(false); } }]);
  }
  etiqueta() { if (this.load > 0) { txt(this.lb.inn, R(this.load)); por(this.lb, this.ag.x, this.ag.y + 2.1, this.ag.z); } else por(this.lb, 0, 0, 0, false); }
  remover() { this.p.remover(); this.lb.remove(); cena.remove(this.cab); }
}

class Correspondente {
  constructor(k) {
    this.k = k; const h = casaCor(k);
    this.p = new Pessoa({ camisa: 0x2d3f55, calca: 0x2a2f38, pele: PELES[(k + 4) % 5], cabelo: CABELOS[(k + 3) % 5], gravata: 0x5a1a2a, carga: 'maleta' });
    this.ag = new Agente(this.p, h.x, h.z, velEf(S.forum.lvl), 0); this.ag.olhar(h.x - 1, h.z);
    this.st = 'casa'; this.load = 0; this.pedido = false;
    this.lb = etq('cg'); this.p.sombra(false);
  }
  tem() { return expAberta() ? S.exp > 0.0001 : S.set[0].pile > 0.0001; }
  upd(dt) {
    this.ag.vel = velEf(S.forum.lvl);
    if (this.st === 'casa' && this.ag.livre() && (S.forum.mgr || this.pedido) && this.tem()) { this.pedido = false; this.viagem(); }
    this.ag.passo(dt);
  }
  viagem() {
    this.st = 'viagem'; this.p.sombra(true);
    const cap = capF(S.forum.lvl), h = casaCor(this.k), exp = expAberta();
    const pega = exp ? { x: EXP_MESA.x + 0.6, z: EXP_MESA.z } : { x: 12.35, z: 4.9 };
    this.ag.ir([{ x: h.x, z: 6.15 }, { x: pega.x, z: 6.15 }, { x: pega.x, z: pega.z, w: 0.4, fn: () => {
      let t;
      if (exp) { t = Math.min(S.exp, cap); S.exp -= t; } else { t = Math.min(S.set[0].pile, cap); S.set[0].pile -= t; }
      this.load = t;
      if (t <= 0) { this.ag.ir([{ x: pega.x, z: 6.15 }, { x: h.x, z: 6.15 }, { x: h.x, z: h.z, fn: () => this.emCasa() }]); return; }
      this.p.carga.visible = true;
      this.ag.ir([{ x: pega.x, z: 6.15 }, ...rotaForum(6.15).map(p => ({ ...p })),
        { ...FORUM_PROT, w: 0.9, fn: () => { S.jul.push({ v: this.load, rest: JUL_SEG, total: JUL_SEG }); pop('Protocolado!', 28.3, 3.6, 4.5, 'pop tap'); this.load = 0; this.p.carga.visible = false; } },
        ...rotaVolta(6.15).map(p => ({ ...p })), { x: h.x, z: 6.15 }, { x: h.x, z: h.z, fn: () => this.emCasa() }]);
    } }]);
  }
  emCasa() { const h = casaCor(this.k); this.st = 'casa'; this.ag.olhar(h.x - 1, h.z); this.p.sombra(false); }
  etiqueta() { if (this.load > 0) { txt(this.lb.inn, R(this.load)); por(this.lb, this.ag.x, this.ag.y + 2.15, this.ag.z); } else por(this.lb, 0, 0, 0, false); }
  remover() { this.p.remover(); this.lb.remove(); }
}

const ROUPAS = [0x8a5a4a, 0x6a8a7a, 0xc8b28a, 0x3d405b, 0x7a6044, 0x5d4f6a, 0x9a4040, 0x4f7f8a, 0xd8d2c6, 0x2a3a4a];
const CALCAS = [0x2a3a5a, 0x3b3b3b, 0x6b5b45, 0x24476b, 0x4a4a4a];
const sorte = a => a[Math.floor(Math.random() * a.length)];
// de: cliente que vem do estacionamento (js/estacionamento.js): sai do carro, vai ao balcão e volta ao carro
class Cliente {
  constructor(vip, de) {
    const esq = Math.random() < 0.5, x0 = esq ? -34 : 54, x1 = esq ? 54 : -34, zc = esq ? CALC_IDA : CALC_VOLTA;
    this.vip = vip;
    const look = VIAGEM.look() || { camisa: sorte(ROUPAS), calca: sorte(CALCAS) }; // 2.6: as roupas do país
    this.p = vip ? new Pessoa({ camisa: 0x1c1f24, calca: 0x1c1f24, pele: sorte(PELES), cabelo: sorte(CABELOS), gravata: 0xc9a227, carga: 'maleta' })
      : new Pessoa({ pele: sorte(PELES), cabelo: sorte(CABELOS), ...look });
    if (vip) { this.p.carga.visible = true; this.lb = etq('pw sg'); this.lb.classList.add('urg'); this.lb.inn.textContent = 'Super cliente'; }
    this.ag = de ? new Agente(this.p, de.x, de.z, de.vel, 0) : new Agente(this.p, x0, zc, vip ? 2.0 : 1.4 + Math.random() * 0.4, 0);
    this.fim = false;
    if (de) this.ag.ir([...de.ida]);
    this.ag.ir([...(de ? [] : [{ x: PORTA_X, z: zc }]), { x: PORTA_X, z: 7.9 }, { x: PORTA_X, z: 6.3 }, { x: 8.9, z: 3.8, w: de ? de.w : 1.8, fn: () => {
      if (de) de.pago();
      this.ag.olhar(8.9, 2);
      if (vip) {
        const i = Math.floor(Math.random() * S.n), m = 5 + Math.floor(Math.random() * (6 + 2 * st('capt'))) + (itRec('letr') ? 1 + Math.floor(Math.random() * 5) : 0);
        S.superCli = { i, m };
        pop('Super cliente! A próxima petição de ' + SETORES[i].n + ' vale ×' + m, 8.9, 3.0, 3.8, 'pop tap urg'); SOM.sino();
        // 2.8: com a Dra. Sofia, ele assina um contrato e paga uma entrada na hora
        if (st('capt')) { const v = maleta() / 7200 * contratoSeg(); ganhar(v, undefined, 0, 0, 'contrato fechado pela Dra. Sofia'); pop('Dra. Sofia fechou contrato: +' + R(v), 8.9, 2.2, 3.8, 'pop tap'); }
      } else if (S.tut >= 3) ganhar(consulta(S.rec.lvl), 8.9, 2.2, 3.6, 'consulta de cliente');
    } },
      { x: PORTA_X, z: 6.3 }, { x: PORTA_X, z: 7.9 }, ...(de ? [...de.volta.slice(0, -1), { ...de.volta[de.volta.length - 1], fn: () => { this.fim = true; de.fim(); } }]
        : [{ x: PORTA_X, z: esq ? CALC_VOLTA : CALC_IDA }, { x: x1, z: esq ? CALC_VOLTA : CALC_IDA, fn: () => { this.fim = true; } }])]);
    if (vip && typeof VISUAL !== 'undefined') VISUAL.vipChega(this); // 1.1: o super cliente chega de carrão (js/visual.js)
  }
  upd(dt) { this.ag.passo(dt); if (this.lb) por(this.lb, this.ag.x, 2.3, this.ag.z); }
  remover() { this.p.remover(); if (this.lb) this.lb.remove(); }
}

// carros: andam pela avenida e pela rua do lado; param na faixa quando alguém atravessa
const ROTAS_CARRO = [
  [{ x: -90, z: 15 }, { x: 110, z: 15 }],
  [{ x: 110, z: 12 }, { x: -90, z: 12 }],
  [{ x: 19.9, z: -130 }, { x: 19.9, z: 10.6 }, { x: 18.4, z: 12 }, { x: -90, z: 12 }],
  [{ x: 110, z: 12 }, { x: 24, z: 12 }, { x: 21.5, z: 10.4 }, { x: 21.5, z: -130 }]
];
// 2.6: onde a rua do lado acaba na avenida do fundo (cidades com praia ou rio atrás), o carro vem e vai por ela
function rotaCarro(r) {
  const f = CENARIO.rua; if (!(f > -60)) return r;
  return r.flatMap(p => p.z !== -130 ? [p] : p === r[0] ? [{ x: -120, z: f - 1 }, { x: 18.4, z: f - 1 }, { x: 19.9, z: f + 0.6 }] : [{ x: 21.5, z: f + 0.6 }, { x: 23, z: f - 1 }, { x: 140, z: f - 1 }]);
}
const GEO_CARRO = {};
function geoCarro(cor) {
  if (GEO_CARRO[cor]) return GEO_CARRO[cor];
  const B = Bloco();
  B.cx(3.9, 0.55, 1.7, cor, 0, 0.55, 0); B.cx(3.7, 0.2, 1.66, new THREE.Color(cor).offsetHSL(0, 0, -0.08).getHex(), 0, 0.27, 0);
  B.cx(2.1, 0.55, 1.5, cor, -0.25, 1.1, 0); B.cx(2.14, 0.44, 1.54, 0x2c3a46, -0.25, 1.1, 0);
  [[-1.25, -0.8], [1.25, -0.8], [-1.25, 0.8], [1.25, 0.8]].forEach(([a, b]) => B.cil(0.32, 0.32, 0.22, 0x1a1a1a, a, 0.32, b, 14, Math.PI / 2));
  B.cx(0.05, 0.14, 0.34, 0xfff3c4, 1.95, 0.62, 0.55); B.cx(0.05, 0.14, 0.34, 0xfff3c4, 1.95, 0.62, -0.55);
  B.cx(0.05, 0.12, 0.3, 0xb02020, -1.95, 0.64, 0.6); B.cx(0.05, 0.12, 0.3, 0xb02020, -1.95, 0.64, -0.6);
  return (GEO_CARRO[cor] = B.geo());
}
const naFaixa = (x, z) => x > 18.6 && x < 22.8 && z > 7.4 && z < 10.6;
class Carro {
  constructor() {
    this.r = rotaCarro(sorte(ROTAS_CARRO)); this.k = 1; this.x = this.r[0].x; this.z = this.r[0].z;
    this.vmax = 6 + Math.random() * 3; this.v = this.vmax;
    const g = this.g = new THREE.Group();
    const cor = sorte([0x9a2a2a, 0x2c4a6e, 0xc8c8c8, 0xeeeeee, 0x2a2e34, 0x3f6f5f, 0x6a6a72]);
    const m = new THREE.Mesh(VIAGEM.carro() || (typeof VISUAL !== 'undefined' && VISUAL.geoCarro(cor)) || geoCarro(cor), MAT_V); m.castShadow = true; g.add(m); // 1.1: carro baixado, se houver
    FX.farol(g); g.position.set(this.x, 0, this.z); g.rotation.y = Math.atan2(-(this.r[1].z - this.z), this.r[1].x - this.x); cena.add(g);
  }
  upd(dt, gente) {
    const a = this.r[this.k], dx = a.x - this.x, dz = a.z - this.z, d = Math.hypot(dx, dz);
    const ux = dx / (d || 1), uz = dz / (d || 1);
    // olha 6 m à frente: se a faixa tem gente e o carro ainda não entrou nela, para
    const frente = naFaixa(this.x + ux * 5.5, this.z + uz * 5.5) || naFaixa(this.x + ux * 3, this.z + uz * 3);
    const vipFrente = VIAGEM.obstaculo(this.x + ux * 7.5, this.z + uz * 7.5) || typeof VISUAL !== 'undefined' && VISUAL.obstaculo(this.x + ux * 7.5, this.z + uz * 7.5); // 1.1: carrão parado à frente
    const alvo = (gente && frente && !naFaixa(this.x, this.z)) || vipFrente ? 0 : this.vmax;
    this.v += (alvo - this.v) * Math.min(1, dt * 4);
    const st = this.v * dt;
    if (d <= st) { this.x = a.x; this.z = a.z; this.k++; if (this.k >= this.r.length) return false; }
    else { this.x += ux * st; this.z += uz * st; }
    const rot = Math.atan2(-uz, ux); let dif = rot - this.g.rotation.y; dif = Math.atan2(Math.sin(dif), Math.cos(dif));
    this.g.rotation.y += dif * Math.min(1, dt * 6);
    this.g.position.set(this.x, 0, this.z);
    return true;
  }
}

// ---------- coordenadores: sentam na cadeira deles ----------
const GEO_CAD_EXP = (() => { const B = Bloco(); cadeiraCoord(B, 0x3a4048, 2); return B.geo(); })();
let CAD_EXP = null;
function novoCoordSentado(x, y, z, r, i) {
  const p = new Pessoa({ camisa: 0x1f2f45, calca: 0x2a2f38, pele: sorte(PELES), cabelo: sorte(CABELOS), gravata: 0xc9a227, carga: 'prancheta' });
  p.carga.visible = true; p.g.position.set(x, y + 0.1, z); p.g.rotation.y = r; p.sombra(false);
  return { p, sentado: true, lb: etq('pw'), x, y, z };
}
function novoCoordEmPe(x, y, z, ox, oz) {
  const p = new Pessoa({ camisa: 0x1f2f45, calca: 0x2a2f38, pele: sorte(PELES), cabelo: sorte(CABELOS), gravata: 0xc9a227, carga: 'prancheta' });
  p.carga.visible = true; p.g.position.set(x, y, z); p.g.rotation.y = Math.atan2(ox - x, oz - z);
  return { p, sentado: false, lb: etq('pw'), x, y, z };
}
function syncCoord() {
  for (let i = 0; i < S.n; i++) {
    const s = SALAS[i];
    if (!s.cadeira) s.cadeira = cadeiraDoCoord(i);
    if (S.set[i].mgr && !COORD.set[i]) { const c = COORD_POS(i); COORD.set[i] = novoCoordSentado(c.x, yA(i), c.z, c.r, i); }
  }
  if (expAberta() && !CAD_EXP) { CAD_EXP = new THREE.Mesh(GEO_CAD_EXP, MAT_V); CAD_EXP.position.set(3.95, 0, 2.6); CAD_EXP.rotation.y = -Math.PI / 2; CAD_EXP.castShadow = true; cena.add(CAD_EXP); }
  if (S.prot.mgr && expAberta() && !COORD.prot) COORD.prot = novoCoordSentado(3.95, 0, 2.6, -Math.PI / 2, -1);
  if (S.forum.mgr && forumAberto() && !COORD.forum) COORD.forum = novoCoordEmPe(32.2, 0.45, 5.6, 28.3, 7);
  if (S.superG && !COORD.sg) {
    const p = new Pessoa({ camisa: 0x1c1f24, calca: 0x1c1f24, pele: PELES[3], cabelo: CABELOS[1], gravata: 0xc9a227, carga: 'maleta' });
    p.carga.visible = true; p.g.position.set(24.6, 0.45, 5.9); p.g.rotation.y = 0.3;
    COORD.sg = { p, lb: etq('pw sg') }; COORD.sg.lb.inn.textContent = 'Super Gerente';
  }
}
// Super Gerentes em pessoa, na cobertura do prédio
const STAR_P = {};
const STAR_POS = [[2.2, 1.9], [4.2, 1.9], [6.4, 5.0], [8.8, 5.0], [11.4, 3.6], [13.4, 3.4], [15.4, 3.4], [16.8, 5.2]];
const temStar = () => STARS.some(s => st(s.k) > 0);
const yCob = () => yA(S.n + (S.obra ? 1 : 0));
function syncStars() {
  STARS.forEach((s, k) => {
    if (!st(s.k) || STAR_P[s.k]) return;
    const p = new Pessoa({ camisa: s.cor, calca: 0x1d1d1d, pele: PELES[k % PELES.length], cabelo: CABELOS[(k + 2) % CABELOS.length], gravata: 0xc9a227, carga: 'maleta' });
    p.carga.visible = true; p.sombra(false);
    const [x, z] = STAR_POS[k];
    p.g.position.set(x, yCob(), z); p.g.rotation.y = Math.atan2(9 - x, 6 - z);
    const lb = etq('pw sg'); lb.inn.innerHTML = ico('★ ' + esc(s.cargo));
    STAR_P[s.k] = { p, lb, x, z };
  });
  for (const k in STAR_P) STAR_P[k].p.g.position.y = yCob();
}

// ---------- mesas novas e andares que nascem (animação suave, sem pulos) ----------
const NASC = [];
function nascer(obj, dur = 1.1, eixo = 'todo', fim) { NASC.push({ g: obj, t: 0, dur, eixo, fim }); if (eixo === 'y') obj.scale.y = 0.01; else obj.scale.setScalar(0.01); }
function animarNasc(dt) {
  for (let k = NASC.length - 1; k >= 0; k--) {
    const o = NASC[k]; o.t += dt;
    const x = Math.min(1, o.t / o.dur), s = Math.max(0.01, 1 - Math.pow(1 - x, 3));
    if (o.eixo === 'y') o.g.scale.y = s; else o.g.scale.setScalar(s);
    if (x >= 1) { NASC.splice(k, 1); if (o.fim) o.fim(); }
  }
}
// as mesas de um andar viram uma peça só depois de montadas (mais leve)
function fundirMesas(i) {
  const s = SALAS[i];
  if (s.mesaU) { cena.remove(s.mesaU); s.mesaU.geometry.dispose(); s.mesaU = null; }
  if (!s.mesas.length || NASC.some(q => s.mesas.includes(q.g))) return;
  const g = new THREE.Group(); s.mesas.forEach(m => { m.visible = true; g.add(m.clone()); }); cena.add(g);
  s.mesaU = new THREE.Mesh(assar(g, cena), MAT_V); s.mesaU.castShadow = true; s.mesaU.receiveShadow = true; cena.remove(g);
  cena.add(s.mesaU); soFrente(s.mesaU); s.mesas.forEach(m => { m.visible = false; }); // 2.9: só as faces que a câmera alcança
}
function syncMesas(animar) {
  for (let i = 0; i < S.n; i++) {
    const s = SALAS[i], n = nAdv(S.set[i].lvl);
    if (s.mesas.length >= n) { if (!s.mesaU && s.mesas.length) fundirMesas(i); continue; }
    if (s.mesaU) { cena.remove(s.mesaU); s.mesaU.geometry.dispose(); s.mesaU = null; s.mesas.forEach(m => { m.visible = true; }); }
    while (s.mesas.length < n) {
      const k = s.mesas.length, m = novaMesa(i, k); s.mesas.push(m);
      if (animar) { nascer(m, 1.2, 'todo', () => fundirMesas(i)); const [x, z] = mesaXZ(i, k); for (let q = 0; q < 4; q++) FX.poeira(x + rnd(-0.6, 0.6), yA(i) + 0.3, z); FX.brilho(x, z, 10, 1.0, null, yA(i)); }
    }
    if (!animar) fundirMesas(i);
  }
  const l = []; for (let i = 0; i < S.n; i++) SALAS[i].mesas.forEach((m, k) => { const [x, z] = mesaXZ(i, k); l.push([x - 0.55, yA(i) + 1.14, z - 0.2]); });
  FX.abajures(l);
}
function syncAgentes(animar = false) {
  for (let i = 0; i < S.n; i++) montarAndar(i);
  syncMesas(animar);
  for (let i = 0; i < 8; i++) {
    const L = S.set[i].lvl, c = carreira(L), lista = ADV[i];
    while (i < S.n && lista.length < nAdv(L)) lista.push(new Advogado(i, lista.length, animar));
    lista.forEach(a => { if (a.rank !== c.i) { a.rank = c.i; a.p.roupa(TERNOS[c.i], c.i >= 3 ? 0xc9a227 : 0x7a2434); } });
  }
  if (S.obra) obraAndar(S.obra.i, obraFrac());
  syncNevoa(); syncOperarios();
  if (expAberta()) while (EST.length < nTrab(S.prot.lvl)) EST.push(new Estagiario(EST.length));
  if (forumAberto()) while (COR.length < nTrab(S.forum.lvl)) COR.push(new Correspondente(COR.length));
  syncCoord(); ajustar(); syncStars(); syncRecepcao(false);
}
// telhado, elevador e cobertura na altura certa
let alturaAnt = -1;
function ajustar() {
  ajustarPredio(S.n, !!S.obra, temStar());
  const chave = S.n * 10 + (S.obra ? 1 : 0) + (temStar() ? 100 : 0);
  if (chave !== alturaAnt) { alturaAnt = chave; for (const k in STAR_P) STAR_P[k].p.g.position.y = yCob(); if (REC3D.torre) { cena.remove(REC3D.torre); delete REC3D.torre; syncRecepcao(false); } }
}
// 2.8: solta da placa de vídeo o que saiu da cena (móveis, pisos e tapetes do prédio antigo). O que ainda está em uso fica.
function descartar(l) {
  const uso = new Set(), mapas = new Set(); cena.traverse(o => [].concat(o.material || []).forEach(m => { uso.add(m); if (m.map) mapas.add(m.map); }));
  l.forEach(r => r.traverse(o => {
    if (o.isSkinnedMesh) return;                                 // os bonecos dividem o mesmo modelo
    if (o.geometry) o.geometry.dispose();
    [].concat(o.material || []).forEach(m => { if (uso.has(m)) return; if (m.map && !mapas.has(m.map)) m.map.dispose(); m.dispose(); });
  }));
}
function limparTudo() {
  const antes = cena.children.slice();
  ADV.forEach(l => { l.forEach(a => a.remover()); l.length = 0; });
  [EST, COR].forEach(l => { l.forEach(a => a.remover()); l.length = 0; });
  [...COORD.set, COORD.prot, COORD.forum, COORD.sg].forEach(c => { if (c) { c.p.remover(); c.lb.remove(); } });
  COORD.set = []; COORD.prot = COORD.forum = COORD.sg = null;
  if (CAD_EXP) { cena.remove(CAD_EXP); CAD_EXP = null; }
  SALAS.forEach((s, i) => {
    s.mesas.forEach(m => cena.remove(m)); s.mesas = []; if (s.mesaU) { cena.remove(s.mesaU); s.mesaU.geometry.dispose(); s.mesaU = null; }
    if (s.cadeira) { cena.remove(s.cadeira); s.cadeira = null; }
    if (s.pilha) s.pilha.visible = false;
    if (i > 0 && s.g) { cena.remove(s.g); s.g = null; s.piso = null; if (s.alvo) { cena.remove(s.alvo); ALVOS.splice(ALVOS.indexOf(s.alvo), 1); s.alvo = null; } }
  });
  tirarObra();
  if (NEV_EXP) { cena.remove(NEV_EXP.g); NEV_EXP = null; }
  OPER.forEach(o => o.remover()); OPER.length = 0;
  Object.keys(REC3D).forEach(k => { cena.remove(REC3D[k]); delete REC3D[k]; }); REC_P.forEach(p => p.remover()); REC_P.length = 0;
  Object.keys(STAR_P).forEach(k => { STAR_P[k].p.remover(); STAR_P[k].lb.remove(); delete STAR_P[k]; });
  // 2.3: os clientes e o super cliente que estavam na tela ficam na cidade antiga (antes, continuavam
  // andando e pagavam a consulta na filial nova, às vezes ainda pelo valor da cidade antiga)
  CLI.forEach(c => c.remover()); CLI.length = 0;
  if (typeof VISUAL !== 'undefined' && VISUAL.limparVip) VISUAL.limparVip();
  POPS.forEach(o => o.el.remove()); POPS.length = 0;
  alturaAnt = -1;
  descartar(antes.filter(o => o.parent !== cena));
}
// 2.3: contas que ficam só na memória e não podem passar de uma cidade para a outra: o valor da consulta
// (ritmoC), o "faturando" do topo (média de 15 s), avisos e o relógio dos próximos clientes
function zerarContas() {
  ganhos = []; origem = null; ritmoC = maleta() / 7200;
  autoRecN = 0; autoRecG = 0; avisoAte = 0; falaAte = 0; proxCliente = 2; proxSuper = 45;
}

// ---------- recepção que cresce: peças que aparecem no 3D conforme o nível e os itens ----------
const REC3D = {}, REC_P = [];
const MT_VIDRO_AQ = new THREE.MeshLambertMaterial({ color: lin(0x6ab8e0), transparent: true, opacity: 0.5 });
function peca(k, festa, f) {
  if (REC3D[k]) return;
  const g = grupoPecas(f); REC3D[k] = g;
  if (festa) { const b = new THREE.Box3().setFromObject(g); if (!b.isEmpty()) { const c = b.getCenter(new THREE.Vector3()); FX.brilho(c.x, c.z, 16, 1.6, null, Math.max(0, c.y - 0.6)); FX.confete(c.x, c.z, 30, Math.max(0, c.y - 0.8)); } }
}
function recepcionista(x, k) {
  const p = new Pessoa({ camisa: 0xf2efe8, calca: 0x2a2f38, pele: PELES[(k + 3) % 5], cabelo: CABELOS[(k + 1) % 5], gravata: 0x5a1a2a, fem: k % 2 === 0 });
  p.g.position.set(x, 0, 1.8); p.sombra(false); REC_P.push(p);
}
function computador(B, x) { B.cx(0.5, 0.32, 0.03, PRETO, x, 1.32, 2.42); B.cx(0.46, 0.28, 0.005, 0x2a5a8a, x, 1.32, 2.44); B.cx(0.04, 0.2, 0.04, PRETO, x, 1.12, 2.4); }
function syncRecepcao(festa) {
  const L = S.rec.lvl;
  if (L < REC_BALCAO) peca('mesinha', false, B => { B.cx(1.2, 0.05, 0.6, MADEIRA, 8.6, 0.76, 2.6); [[-0.55, -0.25], [0.55, -0.25], [-0.55, 0.25], [0.55, 0.25]].forEach(([a, b]) => B.cx(0.04, 0.74, 0.04, MADEIRA_E, 8.6 + a, 0.37, 2.6 + b)); B.cil(0.06, 0.08, 0.06, 0xc9a15a, 8.9, 0.82, 2.7, 12); B.cx(0.3, 0.02, 0.22, BRANCO, 8.4, 0.79, 2.6); });
  else if (REC3D.mesinha) { cena.remove(REC3D.mesinha); delete REC3D.mesinha; }
  if (L >= REC_BALCAO) peca('balcao', festa, B => {
    B.cx(3.0, 1.05, 0.7, MADEIRA_E, 8.6, 0.53, 2.6); B.cx(3.1, 0.05, 0.8, 0xe8e4dc, 8.6, 1.08, 2.62);
    B.cx(2.8, 0.06, 0.02, 0xc9a15a, 8.6, 0.9, 2.96); computador(B, 8.6);
    if (!REC_P.length) recepcionista(8.6, 0);
  });
  if (L >= 25) peca('espera', festa, B => { sofa(B, 5.4, 0, 4.7, 0x2c4a6e, Math.PI / 2, 1.5); B.cx(0.6, 0.4, 0.6, MADEIRA_E, 6.3, 0.2, 4.7); planta(B, 5.1, 0, 5.8, 0.8, 0); });
  if (L >= 50) peca('rec2', festa, B => { computador(B, 7.6); recepcionista(7.6, 1); });
  if (L >= 100) peca('rec3', festa, B => { computador(B, 9.6); recepcionista(9.6, 2); });
  if (L >= 200) peca('ouro', festa, B => { B.cx(3.12, 0.06, 0.82, 0xf0ece4, 8.6, 1.12, 2.62); [0.95, 0.15].forEach(y => B.cx(3.0, 0.05, 0.02, 0xc9a15a, 8.6, y, 2.97)); });
  if (itRec('cafe')) peca('cafe', festa, B => { B.cx(0.7, 0.85, 0.45, MADEIRA_E, 6.4, 0.43, 0.35); B.cx(0.36, 0.44, 0.32, 0x2a2e34, 6.3, 1.07, 0.35); B.cil(0.04, 0.035, 0.09, BRANCO, 6.62, 0.9, 0.42, 10); });
  if (itRec('totem')) peca('totem', festa, B => { B.cx(0.34, 1.4, 0.24, 0x30363f, 7.3, 0.7, 5.3); B.cx(0.28, 0.4, 0.01, 0x2a5a8a, 7.3, 1.15, 5.43); });
  if (itRec('tv')) peca('tv', festa, B => { B.cx(1.3, 0.74, 0.05, 0x111111, 8.5, 2.8, 0.1); B.cx(1.22, 0.66, 0.01, 0x3a6a9a, 8.5, 2.8, 0.13); });
  if (itRec('aqua')) peca('aqua', festa, (B, g) => {
    B.cx(0.5, 0.62, 1.2, MADEIRA_E, 4.85, 0.31, 2.6);
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.55, 1.15), MT_VIDRO_AQ); v.position.set(4.85, 0.9, 2.6); g.add(v);
    [[2.4, 0.86, 0xf07c2a], [2.8, 0.98, 0xf2c230], [2.6, 0.76, 0xe25d6a]].forEach(([z, y, c]) => B.esf(0.05, c, 4.85, y, z, 0.7, 1, 1.6, 0));
  });
  if (itRec('letr')) peca('letr', festa, (B, g) => { B.cx(3.0, 0.7, 0.12, 0x1c1f24, 2.25, 3.05, 7.3); g.add(placa('ADVOCACIA', 2.8, 0.55, 2.25, 3.05, 7.37, '#1c1f24', '#ffd45a', 0, g)); });
  if (itRec('out')) peca('out', festa, (B, g) => {
    [38.4, 43.6].forEach(x => B.cx(0.2, 3.4, 0.2, 0x5b6470, x, 1.7, 3.4));
    B.cx(6.4, 2.3, 0.16, 0xf0ece4, 41, 4.4, 3.4);
    placa('SEU DIREITO, NOSSA CAUSA', 6.1, 2.0, 41, 4.4, 3.49, '#1f3550', '#ffffff', 0, g);
  });
  if (itRec('torre')) peca('torre', festa, B => {
    // fachada de granito: pilares escuros com filete dourado em todos os andares
    for (let f = 0; f < TOPO; f++) { const y = yA(f); [0, 18].forEach(x => B.cx(0.42, AND, 0.42, 0x2e3238, x, y + AND / 2, 7.08)); B.cx(18.6, 0.32, 0.12, 0x2e3238, 9, y - 0.1, 7.3); B.cx(18.6, 0.05, 0.14, 0xc9a15a, 9, y + 0.07, 7.32); }
  });
}
// painel da recepção: níveis com novidades e lista de itens
function painelRecep() {
  const u = S.rec, L = u.lvl, n = qtd(RECEP_C, R_LOG, L), c = custoN(RECEP_C, R_LOG, L, n), L2 = L + n, pr = proxRecep(L);
  const marco = RECEP_MARCOS.find(m => m[0] > L);
  return `<div class="ph"><div><h2>Recepção</h2><span class="lv">Nível ${L}</span><p class="sb">É aqui que os clientes chegam e que o escritório cresce: cada nível da recepção traz mais gente, e alguns níveis liberam contratações (correspondente, recepcionista, Expedição e estagiário). Cada cliente comum paga uma consulta.</p></div><button class="x" id="pX">Fechar</button></div>
    <div class="st">${estat('Recepcionistas', nRecep(L), pr ? 'nova no nível ' + pr : '')}${estat('Consulta', R(consulta(L)), '→ ' + R(consulta(L2)))}${estat('Clientes por minuto', NF1.format(60 / intervaloCli(L)), '→ ' + NF1.format(60 / intervaloCli(L2)))}${estat('Super clientes', NF2.format(fatorSuper(L)) + '× mais', 'Dra. Sofia, TV e painel ajudam')}</div>
    <p class="nt">${marco ? `Próxima novidade: <b>${marco[1]}</b> no nível ${marco[0]}${marco[0] > recorde().rec ? ` (+${marco[2]} 💎)` : ''}.` : 'Todas as novidades da recepção já chegaram.'} Novidades: ${RECEP_MARCOS.map(m => (L >= m[0] ? '✓ ' : '') + m[1] + ' (' + m[0] + ')').join(' · ')}</p>
    <div class="bt"><button class="up" id="pU" ${S.cash < c ? 'disabled' : ''}><small>Melhorar ${L} → ${L2}</small><b>${R(c)}</b></button></div>
    <h3 class="sub">Itens da recepção · ${RECEP_ITENS.filter(x => itRec(x.k)).length} de ${RECEP_ITENS.length}</h3>
    <div class="loja">${RECEP_ITENS.map(x => `<div class="item"><h3>${x.n}</h3><p>${x.d}</p>${itRec(x.k) ? '<button class="hire" disabled>Já instalado ✓</button>' : `<button class="up" id="ri_${x.k}" ${S.cash < custoFixo(x.c) ? 'disabled' : ''}><small>Comprar</small><b>${R(custoFixo(x.c))}</b></button>`}</div>`).join('')}</div>`;
}

// ---------- dinheiro ----------
let ganhos = [];
// 2.3: de onde veio o dinheiro. Quando entra um valor grande perto do que havia no caixa (1/4 ou mais), a linha
// pequena embaixo do dinheiro mostra o valor e a origem por 4 s, em vez do "faturando"
let origem = null;
function ganhar(v, x, y, z, de) {
  if (de && v >= 0.25 * S.cash && v >= 1) origem = { t: '+' + R(v) + ' · ' + de, ate: Date.now() + 4000 };
  // 2.6: o total de todos os países (lifeTot: missões e conquistas) fica sempre na medida do Brasil, em reais
  S.cash += v; S.life += v; S.lifeTot = (S.lifeTot || 0) + v / PAIS().ganho; ganhos.push([Date.now(), v]);
  if (x !== undefined) pop('+' + R(v), x, y, z);
}
let explica = 0;
const vezesFilial = (rep, fil) => bonusRep(rep) * rendaCid(fil) * (1 + st('honor')) * GLOBAL.mult();
function explicarFilial() {
  if (!explica || pausaRec()) return;
  if (VIAGEM.fora()) fala('Primeira sentença: ' + R(explica) + '! Em ' + nomeCidade(S.filial) + ', cada petição vale ' + fmt(vezesFilial(S.rep, S.filial)) + (vezesFilial(S.rep, S.filial) >= 1e6 ? ' de vezes' : '×') + ' o que valia no seu primeiro escritório. Os preços também subiram.', 12000);
  else fala('Dr. Otávio: ' + R(explica) + ' da primeira sentença daqui! Não veio da cidade antiga: com as suas ' + fmtD(S.rep) + ' estrelas de reputação, cada petição desta filial vale ' + fmt(vezesFilial(S.rep, S.filial)) + '×.', 14000);
  explica = 0;
}
function sentenca(v) {
  // depois do tutorial, às vezes (REC.ch para cada caso) a sentença pede uma decisão do jogador
  const x = S.tut >= 9 ? Math.random() : 1;
  if (x < 3 * REC.ch) return novaDecisao(x < REC.ch ? 'imp' : x < 2 * REC.ch ? 'ape' : 'pag', v);
  // 2.7: nos Estados Unidos, uma parte das sentenças vai a júri (js/pais-us.js); nunca paga menos que a comum
  const jr = S.tut >= 9 && PAIS().juri ? PAIS().juri() : null; let ts;
  if (jr) { S.cont.regra_us = (S.cont.regra_us || 0) + 1; creditar(v * jr.x, 'Júri: ' + jr.votos + ' de 12 votos! ×' + NF1.format(jr.x), 'pop tap', 'sentença do júri (' + jr.votos + ' de 12 votos)'); }
  else if (S.tut >= 9 && PAIS().sentenca && (ts = PAIS().sentenca(S))) { creditar(v * ts.x, ts.t, 'pop tap', ts.de); } // 2.8: o precedente (js/pais-gb.js); 2.9: o trem-bala (js/pais-jp.js)
  else creditar(v, 'Sentença procedente!');
  // 2.3: a primeira sentença de cada filial explica por que já vem alta
  if (S.fil1) { delete S.fil1; explica = v; }
  if (S.tut <= 2 && S.tut >= 0 && S.tut < 3) { S.tut = 3; if (!window.HIST) fala('Sua primeira sentença! Os honorários caíram no cofre da recepção. Agora toque na sua sala e em “Melhorar”: a petição sai mais rápido e vale mais.', 9000); }
}
// honorários de uma sentença paga (ou de um recurso ganho): conta como sentença
function creditar(v, t, cls = 'pop tap', de = 'sentença') {
  if (st('jul') && Math.random() < EXPRESSA.ch * st('jul')) { v *= EXPRESSA.x; t += ' Expressa ×' + EXPRESSA.x + '!'; de += ' expressa do Dr. Ítalo, ×' + EXPRESSA.x; } // 2.8
  ganhar(v, COFRE.x, COFRE.y + 0.8, COFRE.z, de);
  pop(t, 28.3, 4.6, 5, cls); SOM.martelo();
  FX.moedas(28.3, 3.4, 4.6, v);
  S.julgados++;
  if (S.julgados % Math.max(4, 20 - 2 * st('ouro')) === 0) { S.diam++; pop('+1 💎', 28.3, 5.6, 5); SOM.diamante(); }
}

// ---------- sentença improcedente, recurso do réu, cumprimento de sentença e tribunais ----------
// Desenho em "Sentença e recurso - Idle Advocacia.md". As decisões esperam num cartão (S.dec); com
// coordenador no fórum, sem resposta em REC.espera segundos, ele aplica a escolha padrão. Os processos
// nos tribunais ficam em S.trib (até a 3ª instância). Com o jogo fechado, vale a escolha padrão.
const TRIB = () => S.trib || (S.trib = []), DEC = () => S.dec || (S.dec = []);
const nomesRec = a => PAIS().recursos || REC_NOMES[a] || REC_NOMES[1];
const pctR = p => Math.round(p * 100) + '%';
const PADRAO = { imp: 'rec', neg2: 'rec', ape: 'cr', pag: 'cum' };
const SENT_PASSO = 3;
// 2.0: fim do recesso. Os processos que esperaram saem espalhados por até RECESSO_ESPALHA segundos,
// em vez de todos no mesmo quadro (chamado pelo js/expediente.js na virada do ano)
const RECESSO_ESPALHA = 20;
function espalharRecesso() {
  const esp = (lista, k) => { const n = lista.length; if (n < 2) return; const w = Math.min(RECESSO_ESPALHA, n * 0.25); lista.slice().sort((a, b) => a[k] - b[k]).forEach((l, i) => { l[k] += w * i / n; }); };
  esp(S.jul, 'rest'); esp(TRIB(), 'r');
}
const pausaRec = () => document.body.classList.contains('em-cena') || $('dlg').open || ($('menu') && !$('menu').hidden);
// 2.0: a fila de cartões tem limite (REC_FILA). Com ela cheia, o processo novo segue direto a
// escolha recomendada (a mesma do coordenador), com um aviso só de tempos em tempos.
const REC_FILA = 5;
let autoRecN = 0, autoRecG = 0, autoRecAviso = 0;
function decisaoDireta(d) {
  const [, g] = aplicarRec(d, PADRAO[d.k]);
  if (g > 0) ganhar(g, undefined, 0, 0, 'acordo');
  autoRecN++; autoRecG += g; cacheP = '';
}
function avisoAutoRec() {
  if (!autoRecN || Date.now() < autoRecAviso) return;
  aviso((S.forum.mgr ? 'O coordenador do fórum' : 'Com a fila cheia, o escritório') + ' seguiu a escolha recomendada em ' + autoRecN + (autoRecN === 1 ? ' processo' : ' processos') + (autoRecG > 0 ? ' (' + R(autoRecG) + ' em acordos)' : '') + '.', 3500);
  autoRecN = 0; autoRecG = 0; autoRecAviso = Date.now() + 6000;
}
function novaDecisao(k, v, a = Math.floor(Math.random() * Math.max(1, S.n)), g = 0) {
  const d = { k, v, a, g, t: 0 };
  if (DEC().length >= REC_FILA && !(k === 'imp' && !S.hist.improc1)) { decisaoDireta(d); return; }
  DEC().push(d);
  if (k !== 'neg2') { pop({ imp: 'Sentença improcedente!', ape: 'O réu recorreu!', pag: 'O réu não pagou!' }[k], 28.3, 4.6, 5, 'pop tap urg'); SOM.martelo(); }
  // a primeira improcedência vira cena, e esse primeiro recurso é sempre ganho
  if (k === 'imp' && marco('improc1')) {
    d.g = 1;
    const falas = [['marina', 'Julgo improcedente o pedido. As provas não convenceram este juízo.', 'forum'],
      ['otavio', 'Calma, {voce}. Sentença ruim não é o fim da linha: a gente recorre ao tribunal.'],
      ['otavio', 'O recurso tem custas e leva um tempo, mas quase sempre compensa: se o tribunal reverter, os honorários vêm maiores.'],
      ['otavio', 'Escolha no cartão: recorrer, fazer acordo ou não recorrer. Este primeiro eu acompanho de perto.']];
    if (window.HIST && HIST.cena) HIST.cena(falas); else mentorJanela('Sentença improcedente', '<p>Calma: sentença ruim não é o fim da linha. Dá para <b>recorrer ao tribunal</b>. O recurso tem custas e leva um tempo, mas quase sempre compensa: se o tribunal reverter, os honorários vêm maiores.</p><p>Escolha no cartão: recorrer, fazer acordo ou não recorrer.</p>', [['Entendi', 'ok']]);
  }
  cartao();
}
// aplica uma escolha; devolve [o que aconteceu, valor recebido na hora]
function aplicarRec(d, o) {
  const v = d.v, N = nomesRec(d.a), custas = f => { const c = Math.min(Math.max(0, S.cash), f * v); S.cash -= c; };
  const sobe = (k, s) => TRIB().push({ k, v, a: d.a, g: d.g || 0, r: s, t: s });
  if (o === 'rec' && d.k === 'neg2') { custas(REC.cus); sobe('i3', REC.t3); return [N.r3 + ' enviado ' + N.a3 + ' ' + N.t3, 0]; }
  if (o === 'rec') { custas(REC.cus); sobe('i2', REC.t2); return ['Recurso enviado ' + N.a2 + ' ' + N.t2, 0]; }
  if (o === 'cr') { custas(REC.cusCr); sobe('cr', REC.t2); return ['Contrarrazões enviadas ' + N.a2 + ' ' + N.t2, 0]; }
  if (o === 'cum') { sobe('cum', REC.tCum); return ['Cumprimento de sentença iniciado', 0]; }
  if (o === 'aco') return ['Acordo fechado', (REC.aco[d.k] || 0) * v];
  return ['Processo encerrado', 0];
}
function decidir(o, auto) {
  const d = DEC().shift(); if (!d) return;
  const [t, g] = aplicarRec(d, o);
  if (g > 0) { ganhar(g, COFRE.x, COFRE.y + 0.8, COFRE.z, 'acordo'); FX.moedas(28.3, 3.4, 4.6, g); }
  pop(t + '!', 28.3, 4.6, 5, 'pop tap');
  if (auto) aviso('O coordenador do fórum decidiu: ' + t.charAt(0).toLowerCase() + t.slice(1) + '.', 3500);
  cacheP = ''; cartao();
}
// resultado no tribunal: f = quanto recebe (sobre o lote), ok = ganhou o recurso, prox = nova decisão
function resolverRec(p) {
  const x = Math.random(), N = nomesRec(p.a);
  if (p.k === 'i2') return p.g || x < REC.p2 ? { f: REC.x2, ok: 1, m: N.t2 + ': recurso provido!' } : { f: 0, m: N.t2 + ': recurso negado', prox: 'neg2' };
  if (p.k === 'i3') return x < REC.p3 ? { f: REC.x3, ok: 1, sup: 1, m: N.t3 + ': recurso provido!' } : { f: 0, m: N.t3 + ': recurso negado' };
  if (p.k === 'cr') return x < REC.pCr ? { f: REC.xCr, ok: 1, m: N.t2 + ': sentença mantida!' } : { f: 0, m: N.t2 + ': sentença reformada' };
  return x < REC.pCum ? { f: REC.xCum, m: 'Cumprimento de sentença: pago!' } : { f: REC.xSemBens, m: 'Devedor sem bens: recebeu a metade' };
}
function contarRec(r) {
  if (!r.ok) return;
  S.cont.recG = (S.cont.recG || 0) + 1;
  if (r.sup) S.cont.sup3 = (S.cont.sup3 || 0) + 1;
}
function fimTrib(p) {
  const r = resolverRec(p);
  if (r.f > 0) creditar(r.f * p.v, r.m, 'pop tap urg', p.k === 'cum' ? 'cumprimento de sentença' : 'recurso no tribunal'); else { pop(r.m, 28.3, 4.6, 5, 'pop tap urg'); SOM.martelo(); }
  contarRec(r);
  if (r.ok && marco('rec1')) fala('Dr. Otávio: recurso provido! Viu? Quando dá para recorrer, quase sempre vale a pena.', 8000);
  if (r.sup && marco('sup1')) {
    if (window.HIST && HIST.cena) HIST.cena([['otavio', 'Vitória na 3ª instância, {voce}! Pouca gente chega lá. Os honorários vieram em dobro.']]);
    else fala('Dr. Otávio: vitória na 3ª instância! Pouca gente chega lá. Os honorários vieram em dobro.', 9000);
  }
  if (r.prox) novaDecisao(r.prox, p.v, p.a);
  cacheP = '';
}
// a cada quadro: tribunais andando e o coordenador decidindo sozinho
let recSeg = -1;
function rodarRec(dt) {
  const T = TRIB();
  if (T.length) { const vj = velJul(); let nt = 0; for (let k = T.length - 1; k >= 0; k--) { const p = T[k]; p.r -= dt * vj; if (p.r <= 0 && nt < SENT_PASSO) { nt++; T.splice(k, 1); fimTrib(p); } } }
  // jogo salvo antes da 2.0 com a fila enorme: o que passa do limite segue a escolha recomendada
  while (DEC().length > REC_FILA) decisaoDireta(DEC().pop());
  avisoAutoRec();
  const d = DEC()[0];
  if (!d) { if (!CARD.hidden) cartao(); return; }
  if (CARD.hidden) cartao();
  // 2.0: todos os cartões da fila contam o tempo juntos; o coordenador decide cada um aos 30 s
  // (antes só o primeiro contava, 1 a cada 30 s, e a fila crescia sem fim)
  if (!pausaRec()) DEC().forEach(x => { x.t += dt / VELOC; }); // tempo de verdade, para dar tempo de ler
  if (S.forum.mgr && d.t >= REC.espera) {
    decidir(PADRAO[d.k], true);
    while (DEC().length && DEC()[0].t >= REC.espera) { const x = DEC().shift(); decisaoDireta(x); }
    cartao(); return;
  }
  const s = S.forum.mgr ? Math.max(0, Math.ceil(REC.espera - d.t)) : -2;
  if (s !== recSeg) { recSeg = s; txt(CARD.querySelector('.rcs-a'), s >= 0 ? 'Sem resposta, o coordenador escolhe a 1ª opção em ' + s + ' s' : 'Esperando a sua decisão'); }
}
// com o jogo fechado: escolha padrão em tudo; devolve o que aconteceu nos tribunais
function recOffline(segs) {
  const o = { g: 0, n: 0, ok: 0 };
  DEC().splice(0).forEach(d => { const [, g] = aplicarRec(d, PADRAO[d.k]); o.g += g; });
  const T = TRIB(), vj = velJulBase(); T.forEach(p => { p.r -= segs * vj; });
  for (let n = 0; n < 1000; n++) {
    const i = T.findIndex(p => p.r <= 0); if (i < 0) break;
    const p = T.splice(i, 1)[0], r = resolverRec(p);
    o.n++; contarRec(r); if (r.ok) o.ok++;
    if (r.f > 0) { o.g += r.f * p.v; S.julgados++; }
    if (r.prox) { const c = Math.min(Math.max(0, S.cash), REC.cus * p.v); S.cash -= c; T.push({ k: 'i3', v: p.v, a: p.a, g: 0, r: REC.t3 + p.r, t: REC.t3 }); }
  }
  return o;
}
// o cartão de decisão (canto da tela, sem travar o jogo)
const CARD = document.createElement('section');
CARD.id = 'rcs'; CARD.hidden = true; CARD.setAttribute('aria-live', 'polite'); CARD.setAttribute('aria-label', 'Decisão do processo');
$('app').appendChild(CARD);
// 2.3: o X recolhe o cartão num botão pequeno, sem decidir nada; ele abre de novo com um toque ou com um processo novo
let cardRec = null;
CARD.addEventListener('click', e => {
  if (e.target.closest('.fx')) { cardRec = new Set(DEC()); return cartao(); }
  if (e.target.closest('.rcs-abre')) { cardRec = null; return cartao(); }
});
CARD.addEventListener('click', e => { const b = e.target.closest('button[data-o]'); if (b) { if (SOM.clique) SOM.clique(); decidir(b.dataset.o); } });
function cartao() {
  const d = DEC()[0]; CARD.hidden = !d; recSeg = -1; if (!d) { cardRec = null; return; }
  if (cardRec && DEC().some(x => !cardRec.has(x))) cardRec = null;
  CARD.classList.toggle('rec', !!cardRec);
  if (cardRec) { const q = DEC().length; CARD.innerHTML = `<button type="button" class="rcs-abre">${ICO.balanca} ${q === 1 ? '1 decisão esperando' : q + ' decisões esperando'}</button><small class="rcs-a" hidden></small>`; return; }
  const N = nomesRec(d.a), v = d.v, n = DEC().length;
  const c = {
    imp: ['Sentença improcedente', `O juiz negou o pedido. Recorrer ${N.a2} ${N.t2} (${N.r2}): ${pctR(REC.p2)} de chance de receber ${R(REC.x2 * v)}, em cerca de 1 minuto.`,
      [['rec', 'Recorrer', 'custas ' + R(REC.cus * v)], ['aco', 'Acordo', R(REC.aco.imp * v) + ' agora'], ['nao', 'Não recorrer', 'encerra']]],
    neg2: [N.t2 + ' negou o recurso', `Ainda dá para ir ${N.a3} ${N.t3} (${N.r3}, 3ª instância): ${pctR(REC.p3)} de chance de receber ${R(REC.x3 * v)}, em cerca de 3 minutos.`,
      [['rec', 'Recorrer ' + N.a3 + ' ' + N.t3, 'custas ' + R(REC.cus * v)], ['nao', 'Encerrar', 'sem custo']]],
    ape: ['O réu recorreu', `A sentença foi procedente, mas o réu levou o caso ${N.a2} ${N.t2} (${N.r2}). Contrarrazões: ${pctR(REC.pCr)} de chance de manter e receber ${R(REC.xCr * v)}.`,
      [['cr', 'Contrarrazões', 'custam ' + R(REC.cusCr * v)], ['aco', 'Acordo', R(REC.aco.ape * v) + ' agora']]],
    pag: ['O réu não pagou', `Cumprimento de sentença: recebe ${R(REC.xCum * v)}, com a multa e os honorários, em cerca de 30 segundos (pequeno risco de o devedor não ter bens).`,
      [['cum', 'Cumprimento de sentença', 'sem custo'], ['aco', 'Acordo com desconto', R(REC.aco.pag * v) + ' agora']]]
  }[d.k];
  CARD.innerHTML = `<button type="button" class="fx" aria-label="Recolher: decidir depois"></button><div class="rcs-t"><b>${c[0]}</b><span>${esc(SETORES[d.a].n)} · ${R(v)}${n > 1 ? ' · mais ' + (n - 1) + ' na fila' : ''}</span></div><p>${c[1]}</p>`
    + `<div class="rcs-b">${c[2].map((b, j) => `<button type="button" data-o="${b[0]}" class="${j ? 'hire' : 'up'}"><b>${b[1]}</b><small>${b[2]}</small></button>`).join('')}</div><small class="rcs-a"></small>`;
}
function pop(t, x, y, z, cls = 'pop') {
  if (POPS.length > 14) { const o = POPS.shift(); o.el.remove(); }
  const el = etq(cls); el.inn.innerHTML = ico(esc(t)); if (/\burg\b/.test(cls)) el.classList.add('urg');
  POPS.push({ el, x, y, z, t: 0 });
}

// ---------- festa na tela ----------
function faixa(titulo, sub) {
  const v = document.querySelector('.faixa'); if (v) v.remove();
  const f = document.createElement('div'); f.className = 'faixa'; f.setAttribute('role', 'status');
  f.innerHTML = '<div><b>' + ico(esc(titulo)) + '</b>' + (sub ? '<span>' + ico(esc(sub)) + '</span>' : '') + '</div>';
  $('app').appendChild(f); setTimeout(() => f.remove(), 2600);
}
function subiu(n, L) {
  const b = $('pU'); if (!b) return;
  const r = b.getBoundingClientRect(), v = document.createElement('div');
  v.className = 'voa'; v.textContent = (n > 1 ? '+' + n + ' níveis' : 'Nível ' + L) + '!';
  v.style.left = (r.left + r.width / 2) + 'px'; v.style.top = r.top + 'px';
  document.body.appendChild(v); setTimeout(() => v.remove(), 1100);
  const p = $('painel'); p.classList.remove('pula'); void p.offsetWidth; p.classList.add('pula');
}

// ---------- o mentor (Dr. Otávio): fala curta no balão de dicas e capítulos em janela ----------
const MENTOR = 'Dr. Otávio';
let falaTxt = '', falaAte = 0;
function fala(t, ms = 7000) { falaTxt = t; falaAte = Date.now() + ms; }
const sobrenome = () => { const p = (S.adv || '').trim().split(/\s+/); return p[p.length - 1] || ''; };
const voce = () => (S.trat || 'Dr.') + ' ' + (sobrenome() || 'colega');
function mentorJanela(titulo, html, btns, obrig) { janela(titulo, `<div class="mentorbox"><div class="mav">${ICO.mentor}<small>${MENTOR}</small></div><div class="mtx">${html}</div></div>`, btns, obrig); }
const CAPITULOS = [
  null,
  () => `<p>Primeiro andar! Quando abri o meu escritório, aluguei a sala de cima com o dinheiro contado. Este andar é do <b>Direito do Consumidor</b>: dá trabalho, mas cada peça vale bem mais que no Juizado.</p><p>O estagiário agora sobe de elevador para buscar as petições. Contrate logo um coordenador para este andar.</p>`,
  () => `<p><b>Trabalhista</b>: aqui você vai atender gente que trabalhou a vida inteira e só quer o que é seu. Seja firme e gentil.</p><p>Repare no elevador: se as petições começarem a se acumular nas mesas de apoio, melhore a Expedição.</p>`,
  () => `<p><b>Previdenciário</b>! Foi onde eu mais aprendi: aposentadoria, auxílio, benefício negado. Quando vier o Mutirão do INSS, este andar fatura cinco vezes mais.</p>`,
  () => `<p><b>Família e Sucessões</b> pede tato: divórcio, inventário, guarda dos filhos. Cada caso é uma história.</p><p>Com quatro áreas no prédio, você já pode pensar em abrir uma filial em outra cidade.</p>`,
  () => `<p><b>Empresarial</b>: agora os clientes são empresas. Contratos grandes, honorários grandes. O seu nome já é respeitado na cidade, ${esc(voce())}.</p>`,
  () => `<p><b>Tributário</b> é xadrez: quem conhece as regras ganha. Poucos escritórios chegam a este andar.</p>`,
  () => `<p><b>Tribunais Superiores</b>! Seus processos agora vão a Brasília. Advoguei quarenta anos e nunca tive um prédio assim. Tenho orgulho de você, ${esc(voce())}.</p>`
];
const CONSELHOS = [
  'Melhore primeiro o que está travando: petição parada na mesa de apoio pede Expedição; parada na Expedição pede Fórum.',
  'Coordenador bom faz o escritório trabalhar até com o jogo fechado.',
  'Cada promoção de carreira (Pleno, Sênior, Sócio…) multiplica o valor das peças daquela área.',
  'A recepção traz clientes e super clientes. Não se esqueça dela.',
  'Os eventos duram 5 minutos. Fique até o fim e ganhe diamantes.',
  'As missões do dia dão diamantes. Toque no troféu para ver.',
  'Quer subir um andar? A área de cima precisa da 4ª mesa, no nível 50.'
];
let proxConselho = 240, conselhoI = 0;
function marco(k) { if (S.hist[k]) return false; S.hist[k] = 1; return true; }

// ---------- ações do jogador ----------
let avisoTxt = '', avisoAte = 0;
const aviso = (t, ms = 2600) => { avisoTxt = t; avisoAte = Date.now() + ms; };
const qtd = (c0, r, L) => S.buy === 'max' ? maxN(c0, r, L, S.cash) : +S.buy;
function tocarSala(i) {
  if (i >= S.n) return selecionar({ k: 'abrir' });
  selecionar({ k: 'set', i });
  if (S.set[i].mgr) return;
  let algum = false;
  ADV[i].forEach(a => { algum = a.trabalhar() || algum; });
  if (algum) { S.taps++; if (S.tut === 0) S.tut = 1; const a = assento(i, 0); pop(i === 0 && !forumAberto() ? 'Peticionando!' : 'Peticionando!', a.x, a.y + 2.4, a.z, 'pop tap'); SOM.tecla(); }
  else if (i === 0 && !forumAberto() && ADV[0].some(a => a.st === 'forum')) aviso('Você está no fórum protocolando. Quando voltar, dá para peticionar de novo.');
  else aviso('Os advogados já estão trabalhando.');
}
function tocarProt() {
  selecionar({ k: 'prot' });
  if (!expAberta()) return;
  if (S.prot.mgr) return;
  if (proxSala(0) < 0) return aviso('Ainda não há petição pronta nas mesas de apoio.');
  EST.forEach(e => { if (e.st === 'casa') e.pedido = true; }); S.taps++;
}
function tocarForum() {
  selecionar({ k: 'forum' });
  if (!forumAberto()) return;
  if (S.forum.mgr) return;
  if (!COR.some(c => c.tem())) return aviso(expAberta() ? 'Não há processo na Expedição para levar ao fórum.' : 'Não há petição pronta na mesa de apoio do Juizado.');
  COR.forEach(e => { if (e.st === 'casa') e.pedido = true; }); S.taps++;
}
function alvoSel() {
  if (!sel) return null;
  if (sel.k === 'set') return { u: S.set[sel.i], c0: SETORES[sel.i].c, r: R_SET, hire: precoCoord(sel.i) };
  if (sel.k === 'prot' && expAberta()) return { u: S.prot, c0: PROT.c, r: R_LOG, hire: precoExp() };
  if (sel.k === 'forum' && forumAberto()) return { u: S.forum, c0: FORUM.c, r: R_LOG, hire: precoFor() };
  if (sel.k === 'recep') return { u: S.rec, c0: RECEP_C, r: R_LOG, hire: Infinity };
  return null;
}
// 2.0: recorde de níveis por área, da recepção e de andares, somando todas as filiais. Os diamantes
// de promoção, de cada 10 níveis, das novidades da recepção e de andar pronto só vêm acima dele.
// Jogo salvo antes da 2.0: o recorde começa no que o escritório tem agora (ninguém perde diamantes).
function recorde() {
  if (!S.recorde) S.recorde = { set: S.set.map(u => u.lvl), rec: S.rec.lvl, n: S.n };
  const r = S.recorde; if (!Array.isArray(r.set)) r.set = [];
  return r;
}
function melhorar() {
  const a = alvoSel(); if (!a) return;
  const n = qtd(a.c0, a.r, a.u.lvl), c = custoN(a.c0, a.r, a.u.lvl, n);
  if (S.cash < c) return;
  const L0 = a.u.lvl, rc = recorde();
  S.cash -= c; a.u.lvl += n; S.cont.niv += n;
  if (sel.k === 'recep') {
    // 2.0: a novidade aparece em toda filial, mas os diamantes só vêm acima do recorde
    let d = 0; const novas = RECEP_MARCOS.filter(m => L0 < m[0] && a.u.lvl >= m[0]);
    novas.forEach(m => { if (m[0] > rc.rec) d += m[2]; });
    rc.rec = Math.max(rc.rec, a.u.lvl);
    syncAgentes(true); syncRecepcao(true);
    if (novas.length) { S.diam += d; FX.confete(7.75, 3.5, 50); SOM.fanfarra(); faixa('Recepção nova!', novas[novas.length - 1][1]); pop(novas[novas.length - 1][1] + '!' + (d ? ' +' + d + ' 💎' : ''), 7.75, 3.4, 3.5, 'pop tap urg'); }
    capitulosRecep(L0, a.u.lvl);
  } else syncAgentes(true);
  if (sel.k === 'set') {
    // 2.0: promoção e +1 a cada 10 níveis só pagam acima do recorde da área (vale para todas as filiais)
    const i = sel.i, r0 = carreira(L0).i, r1 = carreira(a.u.lvl).i, base = Math.max(L0, rc.set[i] || 0);
    let d = Math.max(0, Math.floor(a.u.lvl / 10) - Math.floor(base / 10)) * DIAM_10NIV;
    for (let r = Math.max(r0, carreira(base).i) + 1; r <= r1; r++) d += PREMIO_CAR[r];
    rc.set[i] = Math.max(rc.set[i] || 0, a.u.lvl);
    const x = i ? 9 : 14.5, y = yA(i);
    if (d > 0 || r1 > r0) {
      S.diam += d;
      pop(r1 > r0 ? `Promoção a ${carreira(a.u.lvl).nome}!${d ? ' +' + d + ' 💎' : ''}` : `+${d} 💎`, x, y + 3.2, 4, 'pop tap urg');
      if (r1 > r0) { FX.confete(x, 3, 40, y); SOM.fanfarra(); faixa('Promoção!', SETORES[i].n + ': ' + carreira(a.u.lvl).nome); aviso(`Promoção! Os advogados de ${SETORES[i].n} agora são ${carreira(a.u.lvl).nome}.${d ? ' +' + d + ' diamantes.' : ''}`, 4000); }
    }
    const m0 = nAdv(L0), m1 = nAdv(a.u.lvl);
    if (m1 > m0) {
      faixa('Mesa nova!', SETORES[i].n + ': ' + m1 + ' advogados');
      if (marco('mesa2')) fala('Seu primeiro colega chegou e ganhou mesa própria. Cada advogado novo traz uma mesa nova: nos níveis 10, 25 e 50 de cada área.', 8000);
      if (m1 >= 4 && i === S.n - 1 && !cheio()) {
        if (!expAberta()) fala('A 4ª mesa chegou! Para construir o próximo andar falta a Expedição: leve a recepção ao nível ' + REC_EXP + '.', 9000);
        else if (marco('obra1')) fala('O andar está completo, com 4 mesas. Está na hora de subir: toque no telhado para começar a obra do próximo andar.', 9000);
      }
    }
  }
  brilhoSel(); SOM.nivel(); subiu(n, a.u.lvl);
}
// novidades da recepção contadas pelo mentor
function capitulosRecep(L0, L1) {
  const cruzou = x => L0 < x && L1 >= x;
  if (cruzou(REC_FORUM) && !window.HIST && marco('cor')) setTimeout(() => mentorJanela('Chegou o correspondente!', `<p>Agora você tem um <b>correspondente</b>. É ele quem leva as petições ao fórum: você só peticiona e deixa a petição na mesinha de apoio da sua sala.</p><p>Toque no fórum para mandá-lo, ou contrate um coordenador para o fórum e ele vai sozinho.</p>`, [['Entendi', 'ok']]), 600);
  if (cruzou(REC_BALCAO) && marco('rec1')) fala('A recepção ganhou balcão e recepcionista. Vão entrar mais clientes, e cada consulta rende honorários.', 8000);
  if (cruzou(REC_EXP) && !window.HIST && marco('exp')) setTimeout(() => mentorJanela('Expedição e estagiário!', `<p>O escritório ganhou <b>Expedição</b> e o primeiro <b>estagiário</b>. Ele recolhe as petições nas mesas de apoio (de elevador, quando houver andares) e deixa na Expedição para o correspondente.</p><p>Com isso dá para crescer: quando o Juizado tiver a <b>4ª mesa</b> (nível ${NIVEL_4MESA}), começa a obra do 1º andar.</p>`, [['Vamos crescer', 'ok']]), 600);
}
function brilhoSel() {
  if (!sel) return;
  if (sel.k === 'set') FX.brilho(sel.i ? 9 : 14.5, 3, 14, 2.2, null, yA(sel.i));
  else if (sel.k === 'prot') FX.brilho(2.25, 3.5, 14, 1.8);
  else if (sel.k === 'forum') FX.brilho(28.3, 5.4, 14, 2.6, null, 0.45);
  else if (sel.k === 'recep') FX.brilho(7.75, 3.5, 14, 2.2);
}
function contratar() {
  const a = alvoSel(); if (!a || a.u.mgr || !isFinite(a.hire) || S.cash < a.hire) return;
  S.cash -= a.hire; a.u.mgr = true; S.cont.coord++; syncCoord(); brilhoSel(); SOM.fanfarra(); faixa('Coordenador contratado!', 'Agora trabalha sozinho');
  if (marco('coord1')) fala('Bom coordenador vale ouro: senta na cadeira dele e faz a equipe trabalhar sozinha, até com o jogo fechado.', 8000);
}
function poderUm(u) { const now = Date.now(); S.cont.poder++; u.ab.u = now + PODER_MS * (S.auto.ia ? 2 : 1) * (1 + 0.2 * st('poder')); u.ab.c = now + RECARGA_MS * (S.auto.ia ? 0.5 : 1) * (1 - 0.06 * st('poder')); }
function poder() { const a = alvoSel(); if (!a || !a.u.mgr) return; if (Date.now() < a.u.ab.c) return; poderUm(a.u); SOM.nivel(); brilhoSel(); }
// botão "Todos os poderes": quem está em recarga (ou já ativo) fica como está; quem está pronto ativa
function coordsPoder() { const l = []; for (let i = 0; i < S.n; i++) l.push([S.set[i], 'set', i]); if (expAberta()) l.push([S.prot, 'prot']); if (forumAberto()) l.push([S.forum, 'forum']); return l.filter(c => c[0].mgr); }
const poderPronto = (u, now = Date.now()) => now >= u.ab.c && now >= u.ab.u;
function poderTodos() {
  const cs = coordsPoder(), prontos = cs.filter(c => poderPronto(c[0]));
  if (!prontos.length) return aviso(cs.length ? 'Nenhum poder pronto agora: todos estão em recarga ou já ativos.' : 'Contrate um coordenador para usar os poderes.', 3000);
  prontos.forEach(([u, k, i]) => {
    poderUm(u);
    if (k === 'set') FX.brilho(i ? 9 : 14.5, 3, 14, 2.2, null, yA(i)); else if (k === 'prot') FX.brilho(2.25, 3.5, 14, 1.8); else FX.brilho(28.3, 5.4, 14, 2.6, null, 0.45);
  });
  SOM.nivel(); cacheP = '';
  aviso(prontos.length === 1 ? '1 poder ativado: 2× mais rápido!' : prontos.length + ' poderes ativados: 2× mais rápido!', 3000);
}
const obraFrac = () => S.obra ? Math.max(0, Math.min(1, 1 - (S.obra.fim - Date.now()) / S.obra.total)) : 0;
function abrirAndar() {
  const d = SETORES[S.n]; if (!d || !podeObra() || S.cash < precoAndar(S.n)) return;
  S.cash -= precoAndar(S.n); S.cont.salas++;
  const ms = obraSeg(S.n, S.filial) * 1000;
  S.obra = { i: S.n, fim: Date.now() + ms, total: ms };
  obraAndar(S.n, 0); syncOperarios(); ajustar(); syncStars(); cacheP = ''; SOM.nivel();
  irPara(9, yA(S.n) + 1.5);
}
const custoObraD = () => S.obra ? Math.max(1, Math.ceil((S.obra.fim - Date.now()) / 60000)) : 1;
function acelerar() {
  if (!S.obra) return;
  S.obra.fim -= 1000; S.taps++;
  pop('−1s', 9, yA(S.obra.i) + 2.6, 6, 'pop tap');
}
// o andar fica pronto quando o tempo da obra acaba (também conta com o jogo fechado)
function checarObra(animar) {
  if (!S.obra || Date.now() < S.obra.fim) return;
  const i = S.obra.i, rc = recorde();
  // 2.0: o andar só dá diamantes na primeira vez (recorde de andares de todas as filiais)
  const pd = i + 1 > rc.n ? PREMIO_SALA : 0;
  S.obra = null; S.n = Math.max(S.n, i + 1); rc.n = Math.max(rc.n, S.n);
  if (S.auto.rob) S.set[i].mgr = true;
  S.diam += pd;
  tirarObra();
  OPER.forEach(o => o.remover()); OPER.length = 0;
  syncAgentes(animar);
  if (animar) {
    nascer(SALAS[i].g, 1.2, 'y');
    pop('Andar pronto!' + (pd ? ' +' + pd + ' 💎' : ''), 9, yA(i) + 3, 5, 'pop tap urg');
    FX.confete(9, 3.5, 70, yA(i)); FX.brilho(9, 3.5, 18, 3, null, yA(i)); SOM.fanfarra(); faixa(ANDAR_NOME(i) + ' pronto!', SETORES[i].n);
    irPara(9, yA(i) + 1.5);
    if (CAPITULOS[i] && !window.HIST && marco('cap' + i)) setTimeout(() => mentorJanela(ANDAR_NOME(i) + ': ' + SETORES[i].n, CAPITULOS[i](), [['Continuar', 'ok']]), 1500);
  }
  if (sel && sel.k === 'abrir') selecionar({ k: 'set', i });
}
// névoa sobre a Expedição (antes do nível 20 da recepção)
let NEV_EXP = null;
function syncNevoa() {
  if (!expAberta() && !NEV_EXP) NEV_EXP = nevoa(0.15, 0, 0.1, 4.3, 6.9, 3.0);
  if (expAberta() && NEV_EXP && !NEV_EXP.sumindo) NEV_EXP.sumindo = 0.0001;
}
let relogioNevoa = 0;
function animarNevoa(dt) {
  relogioNevoa += dt;
  const n = NEV_EXP; if (!n) return;
  let op = 0.88;
  if (n.sumindo) { n.sumindo += dt; op = Math.max(0, 0.6 * (1 - n.sumindo / 1.4)); if (n.sumindo > 1.4) { cena.remove(n.g); NEV_EXP = null; return; } }
  n.m.opacity = op;
  n.puffs.forEach(p => { p.position.y = p.userData.y0 + Math.sin(relogioNevoa * 0.7 + p.userData.f) * 0.12; });
}
// pedreiros trabalhando na obra do andar
const OPER = [];
function syncOperarios() {
  if (!S.obra || OPER.length) return;
  const y = yA(S.obra.i);
  [[5, 4.6, 6, 3], [12.5, 3.8, 11, 2.5], [15.5, 6.0, 16, 7]].forEach(([x, z, ox, oz], k) => {
    const p = new Pessoa({ camisa: 0xe07a2a, calca: 0x2f4f6f, pele: PELES[k + 1], cabelo: 0xf2c230, capacete: true, terno: false });
    p.g.position.set(x, y, z); p.g.rotation.y = Math.atan2(ox - x, oz - z);
    OPER.push(p);
  });
}

// ---------- painel de baixo ----------
let sel = null, cacheP = '';
let grande = false;
function selecionar(s) { if (!s || !sel || s.k !== sel.k || s.i !== sel.i) grande = false; sel = s; cacheP = ''; painel(); destacar(s); }
const NOMES_PODER = { set: 'Mutirão', prot: 'Força-tarefa', forum: 'Audiência expressa' };
function botoes(u, c0, r, hire, k) {
  const n = qtd(c0, r, u.lvl), c = custoN(c0, r, u.lvl, n), now = Date.now();
  let h = `<button class="up" id="pU" ${S.cash < c ? 'disabled' : ''}><small>Melhorar ${u.lvl} → ${u.lvl + n}</small><b>${R(c)}</b></button>`;
  if (!u.mgr) h += `<button class="hire" id="pH" ${S.cash < hire ? 'disabled' : ''}><small>Contratar coordenador (trabalha sozinho)</small><b>${R(hire)}</b></button>`;
  else {
    const on = now < u.ab.u, cd = now < u.ab.c;
    h += `<button class="power${on ? ' on' : ''}" id="pP" ${cd && !on ? 'disabled' : ''}><small>${NOMES_PODER[k]}: 2× mais rápido por 30s</small><b>${on ? 'Ativo · ' + Math.ceil((u.ab.u - now) / 1000) + 's' : cd ? 'Recarga ' + fmtT((u.ab.c - now) / 1000) : 'Usar agora'}</b></button>`;
  }
  return { h, n };
}
// parte ainda fechada (Expedição ou fórum antes da recepção liberar)
function fechado(k) {
  const P = k === 'prot', nv = P ? REC_EXP : REC_FORUM;
  return `<div class="ph"><div><h2>${P ? 'Expedição' : 'Fórum'}</h2><p class="sb">${P ? 'A Expedição chega com o 1º estagiário no nível ' + nv + ' da recepção. Ele vai buscar as petições nas mesas de apoio e trazer para cá.' : 'Por enquanto é você quem leva as petições ao fórum, a pé. No nível ' + nv + ' da recepção chega o 1º correspondente, e você passa só a peticionar.'}</p></div><button class="x" id="pX">Fechar</button></div>
    <p class="nt">A recepção está no nível <b>${S.rec.lvl}</b> de ${nv}.</p>
    <div class="bt"><button class="up" id="irRec"><small>O que falta</small><b>Melhorar a recepção</b></button></div>`;
}
function barrinha() {
  let nome, sub, u, c0, r, hire;
  if (sel.k === 'set') { const i = sel.i, L = S.set[i].lvl; u = S.set[i]; nome = SETORES[i].n; sub = `${ANDAR_NOME(i)} · nível ${L} · ${carreira(L).nome} · ${nAdv(L)} mesa${nAdv(L) > 1 ? 's' : ''} · ${R(valorEf(i, L))} a peça`; c0 = SETORES[i].c; r = R_SET; hire = precoCoord(i); }
  else if (sel.k === 'recep') { u = S.rec; nome = 'Recepção'; const pr = RECEP_MARCOS.find(m => m[0] > u.lvl); sub = `Nível ${u.lvl}` + (pr ? ` · ${pr[1]} no nível ${pr[0]}` : ` · consulta ${R(consulta(u.lvl))}`); c0 = RECEP_C; r = R_LOG; hire = Infinity; }
  else { const P = sel.k === 'prot'; u = P ? S.prot : S.forum; nome = P ? 'Expedição' : 'Fórum'; sub = `Nível ${u.lvl} · leva ${R((P ? capP : capF)(u.lvl))}` + (!P && S.jul.length ? ` · ${S.jul.length} em julgamento` : ''); c0 = (P ? PROT : FORUM).c; r = R_LOG; hire = P ? precoExp() : precoFor(); }
  const n = qtd(c0, r, u.lvl), c = custoN(c0, r, u.lvl, n), now = Date.now();
  let extra = '';
  if (sel.k === 'recep') { const pode = RECEP_ITENS.some(x => !itRec(x.k) && S.cash >= custoFixo(x.c)); extra = `<button class="hire${pode ? ' tem' : ''}" id="pMais"><small>Itens</small><b>${RECEP_ITENS.filter(x => itRec(x.k)).length}/${RECEP_ITENS.length}</b></button>`; }
  else if (!u.mgr) { if (S.cash >= hire) extra = `<button class="hire" id="pH"><small>Coordenador</small><b>${R(hire)}</b></button>`; }
  else { const on = now < u.ab.u, cd = now < u.ab.c; extra = `<button class="power${on ? ' on' : ''}" id="pP" ${cd && !on ? 'disabled' : ''}><small>${NOMES_PODER[sel.k]}</small><b>${on ? Math.ceil((u.ab.u - now) / 1000) + 's' : cd ? fmtT((u.ab.c - now) / 1000) : '2× agora'}</b></button>`; }
  return `<div class="mini"><div class="mi"><b>${nome}</b><span>${sub}</span></div><div class="mb"><button class="q" id="pQ" aria-label="Quantos níveis melhorar">${S.buy === 'max' ? 'MÁX' : '×' + S.buy}</button><button class="up" id="pU" ${S.cash < c ? 'disabled' : ''}><small>Melhorar${n > 1 ? ' +' + n : ''}</small><b>${R(c)}</b></button>${extra}<button class="x" id="pMais">Mais</button><button class="x" id="pX" aria-label="Fechar">✕</button></div></div>`;
}
const pbuy = () => '<div class="buy pbuy" role="group" aria-label="Quantos níveis melhorar">' + ['1', '10', '100', 'max'].map(b => `<button data-b="${b}" aria-pressed="${S.buy === b}">${b === 'max' ? 'MÁX' : '×' + b}</button>`).join('') + '</div>';
const estat = (rot, val, nota) => `<div><small>${rot}</small><b>${val}</b>${nota ? `<em>${nota}</em>` : ''}</div>`;
// o que falta para a obra do próximo andar
function requisitosObra() {
  const i = S.n, cima = S.set[S.n - 1], d = SETORES[i];
  return [
    [nAdv(cima.lvl) >= 4, `4ª mesa em ${SETORES[S.n - 1].n} (nível ${NIVEL_4MESA}; agora ${cima.lvl})`],
    [expAberta(), `Expedição aberta (recepção no nível ${REC_EXP}; agora ${S.rec.lvl})`],
    [S.cash >= precoAndar(i), `${R(precoAndar(i))} para a obra`]
  ];
}
function painel() {
  const el = $('painel');
  if (!sel) { if (!el.hidden) el.hidden = true; return; }
  let h = '';
  const fech = (sel.k === 'prot' && !expAberta()) || (sel.k === 'forum' && !forumAberto());
  const curto = /^(set|prot|forum|recep)$/.test(sel.k) && !grande && !fech;
  el.classList.toggle('compacto', curto);
  if (curto) h = barrinha();
  else if (fech) h = fechado(sel.k);
  else if (sel.k === 'set') {
    const i = sel.i, u = S.set[i], d = SETORES[i], L = u.lvl, c = carreira(L);
    const b = botoes(u, d.c, R_SET, precoCoord(i), 'set'), L2 = L + b.n, pa = proxAdv(L);
    h = `<div class="ph"><div><h2>${d.n}</h2><span class="badge r${c.i}">${c.nome}</span> <span class="lv">${ANDAR_NOME(i)} · nível ${L}</span></div><button class="x" id="pX">Fechar</button></div>
      <div class="st">${estat('Advogados e mesas', nAdv(L) + ' de 4', pa ? 'mesa nova no nível ' + pa : 'área completa')}${estat('Prazo por peça', seg(prazoEf(i, L)), '→ ' + seg(prazoEf(i, L2)))}${estat('Valor por peça', R(valorEf(i, L)), '→ ' + R(valorEf(i, L2)))}${estat('Produção', R(ritmoSetor(i)) + '/s', u.mgr ? 'automática' : 'só quando você toca')}</div>
      ${c.prox ? `<p class="nt">Promoção a <b>${c.prox[1]}</b> no nível ${c.prox[0]}: o valor de cada peça fica ${c.prox[2] / c.mult}× maior.</p>` : ''}
      ${i === 0 && !forumAberto() ? `<p class="nt">Por enquanto, ${esc(nomeAdv())} leva cada petição ao fórum, a pé. O correspondente chega no nível ${REC_FORUM} da recepção.</p>` : ''}
      <div class="bt">${u.mgr ? '' : '<button class="act" id="pT"><small>Mandar trabalhar</small><b>Peticionar</b></button>'}${b.h}</div>`;
  } else if (sel.k === 'prot' || sel.k === 'forum') {
    const P = sel.k === 'prot', u = P ? S.prot : S.forum, cfg = P ? PROT : FORUM, L = u.lvl;
    const b = botoes(u, cfg.c, R_LOG, P ? precoExp() : precoFor(), sel.k), L2 = L + b.n, cap = P ? capP : capF, pt = proxTrab(L);
    h = `<div class="ph"><div><h2>${P ? 'Expedição' : 'Fórum'}</h2><span class="lv">Nível ${L}</span><p class="sb">${P ? 'Os estagiários recolhem as petições nas mesas de apoio de cada andar (de elevador) e trazem para a Expedição.' : 'Os correspondentes levam os processos ao fórum. O juiz julga e, quando sai a sentença, os honorários caem no cofre. De vez em quando a sentença é improcedente, o réu recorre ou não paga: aí você decide no cartão, e o caso pode subir aos tribunais (até a 3ª instância).'}</p></div><button class="x" id="pX">Fechar</button></div>
      <div class="st">${estat(P ? 'Estagiários' : 'Correspondentes', nTrab(L), pt ? '+1 no nível ' + pt : '')}${estat('Leva por viagem', R(cap(L)), '→ ' + R(cap(L2)))}${estat('Velocidade', NF2.format(velEf(L)) + ' m/s', '→ ' + NF2.format(velEf(L2)) + ' m/s')}${estat('Ritmo máximo', R(P ? ritmoProt() : ritmoForum()) + '/s', u.mgr ? 'automático' : 'só quando você toca')}${P ? '' : estat('Prazo de julgamento', seg(JUL_SEG / velJulBase()), S.vip > Date.now() || S.superG ? 'acelerado' : 'Passe VIP e Super Gerente aceleram') + estat('Em julgamento', R(S.jul.reduce((a, l) => a + l.v, 0)), S.jul.length + (S.jul.length === 1 ? ' processo' : ' processos')) + (PAIS().linhaForum ? estat(...PAIS().linhaForum(S)) : '') + (S.trib && S.trib.length ? estat('Nos tribunais', R(S.trib.reduce((a, p) => a + p.v, 0)), S.trib.length + (S.trib.length === 1 ? ' processo' : ' processos') + ' em recurso') : '')}</div>
      <div class="bt">${u.mgr ? '' : `<button class="act" id="pT"><small>Mandar agora</small><b>${P ? 'Buscar petições' : 'Levar ao fórum'}</b></button>`}${b.h}${!P && S.jul.length ? `<button class="dia" id="dJ" ${S.diam < 2 ? 'disabled' : ''}><small>Sair todas as sentenças agora</small><b>2 diamantes</b></button>` : ''}${!P && S.trib && S.trib.length ? `<button class="dia" id="dR" ${S.diam < 2 ? 'disabled' : ''}><small>Julgar os recursos agora</small><b>2 diamantes</b></button>` : ''}</div>`;
  } else if (sel.k === 'abrir' && S.obra) {
    const d = SETORES[S.obra.i], falta = (S.obra.fim - Date.now()) / 1000, pr = 100 * obraFrac();
    h = `<div class="ph"><div><h2>Obra do ${ANDAR_NOME(S.obra.i)}: ${d.n}</h2><p class="sb">Os pedreiros estão levantando o andar novo. Cada toque na obra adianta 1 segundo.</p></div><button class="x" id="pX">Fechar</button></div>
      <div class="prog"><i style="width:${pr.toFixed(1)}%"></i></div><p class="nt">Falta <b>${relogio(falta)}</b> para o andar ficar pronto.</p>
      <div class="bt"><button class="act" id="pT"><small>Ajudar os pedreiros</small><b>Acelerar (−1s)</b></button><button class="dia" id="dO" ${!MODO_TESTE && S.diam < custoObraD() ? 'disabled' : ''}><small>${MODO_TESTE ? 'Grátis na versão de teste' : 'Pula todo o tempo que falta'}</small><b>Terminar agora · 💎 ${fmtD(custoObraD())}</b></button></div>`;
  } else if (sel.k === 'abrir') {
    const d = SETORES[S.n];
    if (d && cheio()) h = `<div class="ph"><div><h2>${ANDAR_NOME(S.n)}: ${d.n}</h2><p class="sb">Nesta cidade o prédio vai até o ${ANDAR_NOME(areasMax(S.filial) - 1)}. O ${ANDAR_NOME(S.n)} é liberado na filial ${cidadeDoAndar(S.n)}.</p></div><button class="x" id="pX">Fechar</button></div><div class="bt"><button class="up" id="fil"><small>Próximo passo</small><b>Ver filiais</b></button></div>`;
    else if (d) {
      const req = requisitosObra(), ok = podeObra() && S.cash >= precoAndar(S.n);
      h = `<div class="ph"><div><h2>${ANDAR_NOME(S.n)}: ${d.n}</h2><p class="sb">Cada andar novo é uma área do direito que rende bem mais que a de baixo. A primeira peça deste andar já vale ${R(d.b * PAIS().ganho)}. Depois de pagar, a obra leva ${fmtT(obraSeg(S.n, S.filial))}.</p></div><button class="x" id="pX">Fechar</button></div>
        <ul class="req">${req.map(([f, t]) => `<li class="${f ? 'ok' : ''}">${f ? '✓' : '🔒'} ${t}</li>`).join('')}</ul>
        <div class="bt"><button class="up" id="pA" ${ok ? '' : 'disabled'}><small>Começar a obra do andar</small><b>${R(precoAndar(S.n))}</b></button></div>`;
    } else h = `<div class="ph"><div><h2>Prédio completo</h2><p class="sb">Os 7 andares estão prontos. ${temCidade(S.filial + 1) ? 'Agora dá para abrir uma filial em outra cidade e crescer ainda mais.' : 'Agora é seguir viagem: o Passaporte mostra o próximo país. O escritório daqui fica guardado.'}</p></div><button class="x" id="pX">Fechar</button></div><div class="bt"><button class="up" id="${temCidade(S.filial + 1) ? 'fil' : 'vA_pass'}"><small>Próximo passo</small><b>${temCidade(S.filial + 1) ? 'Ver filiais' : 'Ver o Passaporte'}</b></button></div>`;
  } else if (sel.k === 'auto') {
    h = `<div class="ph"><div><h2>Automação do escritório</h2><p class="sb">Melhorias permanentes, pagas com honorários. Com elas, o escritório anda sozinho e o toque vira só um extra.</p></div><button class="x" id="pX">Fechar</button></div>
      <div class="loja">${AUTO.map(a => `<div class="item"><h3>${a.n}</h3><p>${a.d}</p>${S.auto[a.k] ? '<button class="hire" disabled>Já instalado</button>' : `<button class="up" id="a_${a.k}" ${S.cash < custoFixo(a.c) ? 'disabled' : ''}><small>Instalar</small><b>${R(custoFixo(a.c))}</b></button>`}</div>`).join('')}</div>`;
  } else if (sel.k === 'loja') {
    const vipAte = S.vip > Date.now() ? new Date(S.vip).toLocaleDateString('pt-BR') : '';
    h = `<div class="ph"><div><h2>Loja</h2><p class="sb">Você tem <b>💎 ${fmtD(S.diam)}</b>${MODO_TESTE ? ' (modo de teste)' : ''}. Diamantes contratam Super Gerentes, aceleram obras e julgamentos e trocam por honorários. <b>Versão de teste: nada é cobrado.</b> A compra com dinheiro real entra na versão Android, pela Google Play.</p></div><button class="x" id="pX">Fechar</button></div>
      <div class="loja">
       ${MODO_TESTE ? `<div class="item dt"><h3>Adicionar diamantes (teste)</h3><p>Grátis, só enquanto o jogo está em teste. Toque quantas vezes quiser.</p><div class="dtb">${DIAM_ADD.map(q => `<button class="dia" id="dT_${q}" aria-label="Adicionar ${fmtD(q)} diamantes de teste">💎 +${fmtD(q)}</button>`).join('')}</div></div>` : ''}
       <div class="item"><h3>Passe VIP · 30 dias</h3><p>Julgamentos 2× mais rápidos e ganho com o jogo fechado em dobro.</p><p class="preco">Preço sugerido: R$ 19,90 por mês</p><button class="act" id="lV">${vipAte ? 'Ativo até ' + vipAte + ' · renovar (teste)' : 'Ativar (teste, sem cobrança)'}</button></div>
       <div class="item"><h3>Super Gerente do Fórum</h3><p>Acompanha seus processos no fórum: todo julgamento fica 1,5× mais rápido, para sempre.</p><p class="preco">50 diamantes ou preço sugerido de R$ 9,90</p>${S.superG ? '<button class="hire" disabled>Já contratado</button>' : `<button class="up" id="lS" ${S.diam < 50 ? 'disabled' : ''}>Contratar por 50 diamantes</button>`}</div>
       <div class="item"><h3>Maleta de honorários</h3><p>Recebe na hora o que o escritório fatura em 2 horas.</p><p class="preco">${R(maleta())}</p><button class="dia" id="lH" ${S.diam < 10 ? 'disabled' : ''}>Trocar por 💎 10</button></div>
       <div class="item"><h3>Pacote de 100 diamantes</h3><p>${MODO_TESTE ? 'A compra de verdade continua desligada. No teste, use os botões grátis no alto da Loja.' : 'Diamantes terminam obras e julgamentos na hora e contratam o Super Gerente.'}</p><p class="preco">Preço sugerido: R$ 4,90</p><button class="hire" disabled>Só na versão Android</button></div>
      </div>`;
  } else if (sel.k === 'stars') {
    h = `<div class="ph"><div><h2>Super Gerentes</h2><p class="sb">Gerentes de elite, pagos com diamantes. Ficam na cobertura do prédio, melhoram uma parte do escritório para sempre e continuam com você nas filiais. Vão até o nível ${STAR_MAX}. Você tem <b>💎 ${fmtD(S.diam)}</b>.</p><p class="sb">${COMO_DIAM}</p></div><button class="x" id="pX">Fechar</button></div>
      <div class="loja">${STARS.map(s => { const n = st(s.k), c = custoStar(s, n); return `<div class="item"><h3>${s.nome}</h3><p class="cargo">★ ${s.cargo}${n ? ' · nível ' + n : ''}</p><p>${n ? 'Agora: ' + s.d(n) : s.d(1)}</p>${n && n < STAR_MAX ? `<p class="preco">Próximo: ${s.d(n + 1)}</p>` : ''}${n >= STAR_MAX ? '<button class="hire" disabled>Nível máximo</button>' : `<button class="${n ? 'up' : 'dia'}" id="s_${s.k}" ${S.diam < c ? 'disabled' : ''}><small>${n ? 'Subir para o nível ' + (n + 1) : 'Contratar'}</small><b>💎 ${fmt(c)}</b></button>`}</div>`; }).join('')}</div>`;
  } else if (sel.k === 'filial') {
    const g = repGanho(), pode = podeFilial(), falta = areasFilial(S.filial), depois = vezesFilial(S.rep + g, S.filial + 1);
    h = `<div class="ph"><div><h2>Filiais</h2><p class="sb">${temCidade(S.filial + 1) ? 'Abra uma filial em outra cidade: o prédio recomeça do térreo, as petições valem mais e cabem mais andares. Os preços também sobem.' : cidade(S.filial).replace('Filial ', '') + (PAIS().cidades && PAIS().cidades.length > 1 ? ' é a última cidade ' : ' é a única cidade ') + PAIS().de + '. Aqui se cresce construindo os andares. Depois, o caminho é o próximo país.'}</p></div><button class="x" id="pX">Fechar</button></div>${VIAGEM.abas('cid')}
      <div class="st">${estat('Você está em', cidade(S.filial).replace('Filial ', ''), VIAGEM.fora() ? PAIS().nome : S.filial ? 'filial nº ' + S.filial : 'sede')}${estat('Reputação', S.rep + ' ★', 'bônus de +' + Math.round((bonusRep(S.rep) - 1) * 100) + '%')}${estat('Bônus de agora', '×' + fmt(multG()), 'em tudo que fatura')}${temCidade(S.filial + 1) ? estat('Ao abrir a filial', '+' + g + ' ★', 'bônus vira ×' + fmt(depois)) : ''}</div>
      <p class="nt">${temCidade(S.filial + 1) ? `Você <b>mantém</b>: diamantes, Super Gerentes, Passe VIP e reputação. <b>Recomeça</b>: dinheiro, andares, níveis, coordenadores e automações. Cada estrela vem do que você faturou nesta cidade (${R(S.life)}).` : VIAGEM.adiante()}</p>
      <div class="bt">${!temCidade(S.filial + 1) ? `<button class="up" id="vA_pass"><small>${VIAGEM.pronto() ? 'O próximo país está aberto' : 'Veja o que falta para o próximo país'}</small><b>Ver o Passaporte</b></button>` : ''}<button class="up" id="fA" ${temCidade(S.filial + 1) ? '' : 'style="display:none"'} ${pode ? '' : 'disabled'}><small>${pode ? 'Abrir filial em' : S.n < falta ? `Precisa construir até o ${ANDAR_NOME(falta - 1)}` : 'Precisa faturar ' + R(1e6 * PAIS().ganho) + ' nesta cidade'}</small><b>${cidade(S.filial + 1).replace('Filial ', '')}</b></button></div>`;
  } else if (sel.k === 'pass') h = VIAGEM.painel();
  else if (sel.k === 'sede') h = GLOBAL.painel();
  else if (sel.k === 'recep') h = painelRecep();
  else if (sel.k === 'missoes') h = painelMissoes();
  else if (sel.k === 'hist' && window.HIST) h = HIST.painel();
  else if (sel.k === 'est' && window.ESTAC) h = ESTAC.painel();
  if (h && !curto && !fech && /^(set|prot|forum|recep)$/.test(sel.k)) h = h.replace('<div class="st">', pbuy() + '<div class="st">').replace('<button class="x" id="pX">Fechar</button>', '<span class="xs"><button class="x" id="pMenos">Menos</button><button class="x" id="pX">Fechar</button></span>');
  if (h !== cacheP) { el.innerHTML = ico(h); cacheP = h; }
  if (el.hidden) el.hidden = false;
}

// ---------- tutorial com o mentor ----------
const TUT_TOTAL = 7;
const irJuizado = () => irPara(12, 2.5), irRec = () => irPara(8, 2.5), irForum = () => irPara(22, 3);
function passoTut() {
  switch (S.tut) {
    case 0: return ['Toque na sua sala, no Juizado Cível: você começa a peticionar e o prazo aparece em cima da sua cabeça.', () => { irJuizado(); tocarSala(0); }, CHIPS[0]];
    case 1: return ['Petição pronta! Agora você mesmo leva ao fórum, a pé, do outro lado da rua.', irForum, CHIP_FOR];
    case 2: return ['O juiz está julgando a causa. Quando o prazo acabar, os honorários caem no cofre.', irForum, CHIP_FOR];
    case 3: return ['Toque na sua sala e em “Melhorar”: a petição sai mais rápido e vale mais.', () => { irJuizado(); selecionar({ k: 'set', i: 0 }); }, CHIPS[0]];
    case 4: return ['Agora melhore a recepção até o nível ' + REC_FORUM + ': chega o seu primeiro correspondente (nível ' + S.rec.lvl + ' de ' + REC_FORUM + ').', () => { irRec(); selecionar({ k: 'recep' }); }, CHIP_REC];
    case 5: return ['Junte ' + R(precoCoord(0)) + ' e contrate um coordenador para o Juizado: ele faz você peticionar sozinho.', () => { irJuizado(); selecionar({ k: 'set', i: 0 }); }, CHIPS[0]];
    case 6: return ['Por fim, contrate um coordenador para o fórum (' + R(precoFor()) + '): o correspondente passa a ir sozinho, até com o jogo fechado.', () => { irForum(); selecionar({ k: 'forum' }); }, CHIP_FOR];
  }
  return null;
}
function avancarTut() {
  if (S.tut === 1 && S.jul.length) S.tut = 2;
  if (S.tut === 3 && S.set[0].lvl >= 2) S.tut = 4;
  if (S.tut === 4 && forumAberto()) S.tut = 5;
  if (S.tut === 5 && S.set[0].mgr) S.tut = 6;
  if (S.tut === 6 && S.forum.mgr) {
    S.tut = 9;
    if (marco('tutOk')) { S.diam += 10; if (!window.HIST) mentorJanela('Muito bem!', `<p>O ${esc(S.nome || 'escritório')} já funciona sozinho, até com o jogo fechado. De presente, você ganhou <b>10 diamantes</b>.</p><p>${proximosPassos()}</p>`, [['Continuar', 'ok']]); }
  }
}
function proximosPassos() {
  const p = [];
  if (!expAberta()) p.push(`melhorar a recepção até a Expedição (nível ${REC_EXP})`);
  if (!cheio() && nAdv(S.set[S.n - 1].lvl) < 4) p.push(`chegar à 4ª mesa de ${SETORES[S.n - 1].n} (nível ${NIVEL_4MESA})`);
  if (!cheio()) p.push(`construir o ${ANDAR_NOME(S.n)}`);
  return p.length ? 'Próximos passos: ' + p.join(', ').replace(/, ([^,]*)$/, ' e $1') + '.' : temCidade(S.filial + 1) ? 'O prédio está completo: agora é crescer com as filiais.' : 'O prédio está completo: agora é seguir viagem pelo Passaporte.';
}
// abertura: o mentor se apresenta e o jogador escolhe os nomes
function abertura() {
  if (window.HIST) return HIST.abertura();
  const ex = ['Silva & Associados', 'Escritório Central', 'Advocacia Horizonte', 'Souza Advocacia'][Math.floor(Math.random() * 4)];
  mentorJanela('Bem-vindo, doutor(a)!', `<p>Olá! Eu sou o <b>Dr. Otávio</b>. Advoguei por quarenta anos nesta cidade e hoje estou aposentado. Vi seu nome na lista dos aprovados da OAB e vim ajudar você a começar.</p>
    <label class="campo">Nome do escritório<input id="nEsc" maxlength="28" autocomplete="off" value="${esc(S.nome || '')}" placeholder="Ex.: ${ex}"></label>
    <label class="campo">Seu nome<span class="nm"><select id="nTrat" aria-label="Tratamento"><option${S.trat !== 'Dra.' ? ' selected' : ''}>Dr.</option><option${S.trat === 'Dra.' ? ' selected' : ''}>Dra.</option></select><input id="nAdv" maxlength="24" autocomplete="off" value="${esc(S.adv || '')}" placeholder="Ex.: Ana Lima"></span></label>`,
  [['Abrir o escritório', 'ok', () => {
    const e = ($('nEsc').value || '').trim().slice(0, 28), a = ($('nAdv').value || '').trim().slice(0, 24);
    S.nome = e || ex; S.adv = a || 'Advogado'; S.trat = $('nTrat').value === 'Dra.' ? 'Dra.' : 'Dr.';
    aplicarNomes(); salvar();
    mentorJanela('Muito prazer, ' + nomeAdv() + '!', `<p>O <b>${esc(S.nome)}</b> começa pequeno: uma recepção e a sua sala, no Juizado Cível.</p><p>No começo é você quem faz tudo: peticiona e leva a petição ao fórum, a pé. Com a recepção melhorando, chegam o correspondente, a recepcionista e a Expedição, e o prédio ganha um andar a cada etapa.</p><p class="nt">Arraste para cima e para baixo para ver o prédio. Use dois dedos (ou os botões + e −) para aproximar.</p>`, [['Começar', 'ok', () => irJuizado()]]);
  }]], true);
  setTimeout(() => { const i = $('nEsc'); if (i && !CELULAR) i.focus(); }, 50);
}
function aplicarNomes() {
  txt($('nomeEsc'), S.nome || 'Idle Advocacia');
  document.title = (S.nome ? S.nome + ' · ' : '') + 'Idle Advocacia';
  placaNome(S.nome || 'Advocacia');
  // o advogado do térreo é o próprio jogador (Dr. ou Dra.)
  const a = ADV[0][0];
  if (a && a.p.estilo !== undefined && ((S.trat === 'Dra.') !== [1, 2, 5].includes(a.p.estilo))) { a.remover(); ADV[0][0] = new Advogado(0, 0, false); }
}

// ---------- dicas ----------
// 2.3: toda mensagem do balão tem X. Cada situação tem uma chave; fechada, só volta quando a situação acabar e
// acontecer de novo (com pelo menos DICA_PAUSA de sossego) ou depois de DICA_VOLTA. As outras continuam aparecendo.
const DICA_PAUSA = 120000, DICA_VOLTA = 600000, FECHADAS = {};
function vale(k, on) {
  const f = FECHADAS[k];
  if (!on) { if (f) f.fim = 1; return false; }
  if (!f) return true;
  const t = Date.now() - f.t;
  if (t < DICA_VOLTA && !(f.fim && t >= DICA_PAUSA)) return false;
  delete FECHADAS[k]; return true;
}
// os passos do tutorial (capítulos 1 a 4) não somem de vez: fechados, viram o botão pequeno "Ver o passo"
let passoFechado = '';
// depois do X, 5 s de tela livre antes da próxima dica (para ver que fechou e não fechar duas sem querer)
let dicaLivre = 0;
function fecharDica() {
  const k = $('tip')._k; if (!k) return;
  if (k === 'aviso') avisoAte = 0; else if (k === 'fala') falaAte = 0; else FECHADAS[k] = { t: Date.now(), fim: 0 };
  dicaLivre = Date.now() + 5000;
  hud();
}
function dica() {
  if (Date.now() < avisoAte) return [avisoTxt, null, false, 'aviso'];
  if (Date.now() < falaAte) return [falaTxt, null, true, 'fala'];
  const l = [], sit = (k, on, f) => { if (vale(k, on)) l.push([...f(), k]); };
  passoFechado = '';
  const pu = window.HIST ? HIST.passo(true) : S.tut < 9 ? (p => p && ['Passo ' + (S.tut + 1) + ' de ' + TUT_TOTAL + ' · ' + p[0], p[1], true, 't' + S.tut])(passoTut()) : null;
  if (pu) { if (vale(pu[3], true)) return pu; passoFechado = pu[3]; }
  // no tutorial (capítulos 1 a 4), o passo fechado fica à mão num botão pequeno, e nenhuma outra dica toma o lugar dele
  if (passoFechado) { const k = passoFechado; return ['Ver o passo', () => { delete FECHADAS[k]; hud(); }, true, 'ver']; }
  sit('forum', forumAberto() && !S.forum.mgr && COR.some(c => c.tem()) && COR.every(e => e.st === 'casa'), () => [expAberta() ? 'Os processos chegaram na Expedição. Toque no fórum para o correspondente protocolar.' : 'Petição pronta na mesa de apoio! Toque no fórum para o correspondente levar.', () => { irForum(); tocarForum(); }, false]);
  sit('exp', expAberta() && !S.prot.mgr && proxSala(0) >= 0 && EST.every(e => e.st === 'casa'), () => ['Petição pronta nas mesas de apoio! Toque na Expedição para o estagiário buscar.', () => { irPara(3, 2.5); tocarProt(); }, false]);
  sit('coordExp', expAberta() && S.prot.mgr === false && S.cash >= precoExp(), () => ['Contrate um coordenador para a Expedição: os estagiários passam a buscar sozinhos.', () => { irPara(3, 2.5); selecionar({ k: 'prot' }); }, false]);
  sit('obra' + (S.obra ? S.obra.i : ''), !!S.obra, () => ['O ' + ANDAR_NOME(S.obra.i) + ' está em obra (falta ' + relogio((S.obra.fim - Date.now()) / 1000) + '). Toque na obra para acelerar.', () => { irPara(9, yA(S.obra.i) + 1.5); selecionar({ k: 'abrir' }); }, false]);
  sit('abrir' + S.n, podeObra() && S.cash >= precoAndar(S.n), () => ['Dá para começar a obra do ' + ANDAR_NOME(S.n) + '!', () => { irPara(9, yA(S.n) + 1.5); selecionar({ k: 'abrir' }); }, false]);
  for (let i = 0; i < S.n; i++) sit('coord' + i, !S.set[i].mgr && S.cash >= precoCoord(i), () => ['Já dá para contratar um coordenador para ' + SETORES[i].n + '.', () => { irPara(i ? 9 : 12, yA(i) + 2); selecionar({ k: 'set', i }); }, false]);
  const salas = S.set.slice(0, S.n).reduce((a, u) => a + u.pile, 0);
  sit('gargExp', expAberta() && S.prot.mgr && salas > capP(S.prot.lvl) * nTrab(S.prot.lvl) * 3, () => ['Gargalo na Expedição: petições paradas nas mesas de apoio. Melhore a Expedição.', () => { irPara(3, 2.5); selecionar({ k: 'prot' }); }, false]);
  sit('gargFor', forumAberto() && S.forum.mgr && (expAberta() ? S.exp : S.set[0].pile) > capF(S.forum.lvl) * nTrab(S.forum.lvl) * 3, () => ['Gargalo no fórum: processos parados. Melhore o fórum.', () => { irForum(); selecionar({ k: 'forum' }); }, false]);
  const ph = window.HIST ? HIST.passo(false) : null, phOk = ph && vale(ph[3], true);
  if (Date.now() >= dicaLivre) { if (l.length) return l[0]; if (phOk) return ph; }
  return [''];
}

// ---------- eventos de tempo limitado ----------
const evDef = () => S.ev.k ? EVENTOS.find(e => e.k === S.ev.k) : null;
const nomeEv = e => e.k === 'inss' && S.ev.i !== 3 ? 'Mutirão: ' + SETORES[S.ev.i].n : e.n;
let auraN = -1;
const areaAura = i => i ? [9, yA(i), 3.2, 17, 6] : [14.5, 0, 3.2, 6.6, 6];
function auraEvento() {
  const e = evDef(); auraN = S.n;
  if (!e) return FX.evento(null);
  let a;
  if (e.k === 'conc') { a = []; for (let i = 0; i < S.n; i++) a.push(areaAura(i)); a.push([7.75, 0, 3.5, 6, 6]); }
  else if (e.k === 'inss') a = [areaAura(S.ev.i)];
  else if (e.k === 'plant') a = [[28.3, 0.45, 5.6, 10, 2.4]];
  else a = [[7.75, 0, 3.5, 6, 6], [PORTA_X, 0, 8.9, 4, 2.4]];
  FX.evento(e.cor3, a);
}
function comecarEvento(k) {
  const ops = EVENTOS.filter(e => e.k !== S.ev.ult && !(e.k === 'plant' && window.EXPD && EXPD.recesso())), e = k ? EVENTOS.find(x => x.k === k) : sorte(ops);
  S.ev.k = e.k; S.ev.rest = EV_SEG; S.ev.ult = e.k; evFechado = false;
  S.ev.i = e.k === 'inss' ? (S.n > 3 ? 3 : S.n - 1) : -1;
  auraEvento();
  const b = $('evb'); b.classList.remove('novo'); void b.offsetWidth; b.classList.add('novo');
  aviso(e.ic + ' Começou: ' + nomeEv(e) + '! ' + e.d + ' Por 5 minutos. Fique até o fim e ganhe ' + PREMIO_EV + ' 💎.', 7000);
  const [x, y, z] = e.k === 'inss' ? areaAura(S.ev.i) : e.k === 'plant' ? [28.3, 0.45, 5.6] : [7.75, 0, 3.5];
  pop(e.ic + ' ' + nomeEv(e) + '!', x, y + 3.4, z, 'pop tap urg');
  FX.brilho(x, z, 18, 2.6, e.cor3, y); SOM.fanfarra(); faixa(e.ic + ' ' + nomeEv(e), e.curto + ' por 5 minutos');
  if (e.k === 'inss' || e.k === 'plant') irPara(x, y + 2);
  cacheP = '';
}
function terminarEvento(conta) {
  const e = evDef(); if (!e) return;
  const nome = nomeEv(e); // 1.8: o nome antes de apagar S.ev.i (o Mutirão do INSS travava o jogo ao terminar)
  S.ev.k = null; S.ev.rest = 0; S.ev.i = -1;
  if (conta) { S.cont.ev++; S.diam += PREMIO_EV; FX.brilho(COFRE.x, COFRE.z, 14, 1.4); SOM.diamante(); aviso('Fim do evento ' + nome + ': você ganhou ' + PREMIO_EV + ' diamantes! O próximo começa em ' + fmtT(S.ev.prox) + '.', 5000); }
  auraEvento(); cacheP = '';
}
function rodarEvento(dt) {
  if (S.tut < 3) return;
  if (S.ev.k) {
    S.ev.rest -= dt;
    if (S.ev.k === 'cli') proxSuper = Math.min(proxSuper, 8);
    if (S.ev.rest <= 0) { S.ev.prox = EV_PAUSA; terminarEvento(true); }
  } else {
    S.ev.prox -= dt;
    if (S.ev.prox <= 0) comecarEvento();
  }
  if (S.ev.k && auraN !== S.n) auraEvento();
}

// ---------- missões diárias ----------
const hoje = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const redondo = x => { if (x < 10) return Math.max(1, Math.round(x)); const p = Math.pow(10, Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; };
const ritmoJogo = () => Math.max(1, Math.max(maleta() / 7200, ganhos.reduce((a, g) => a + g[1], 0) / 15 / VELOC) / PAIS().ganho); // 2.6: na medida do Brasil, como lifeTot
const valMis = k => k === 'sent' ? S.julgados : k === 'fat' ? (S.lifeTot || 0) : (S.cont[k] || 0);
const temCoord = () => S.prot.mgr || S.forum.mgr || S.set.some((u, i) => i < S.n && u.mgr);
const faltaCoord = () => (forumAberto() && !S.forum.mgr) || (expAberta() && !S.prot.mgr) || S.set.some((u, i) => i < S.n && !u.mgr);
const MIS = {
  pet: { t: n => `Faça ${fmtD(n)} petições`, a: [20, 60, 200], x: () => 1 + 0.5 * (S.n - 1) },
  niv: { t: n => `Melhore o escritório ${n} vezes`, s: 'Cada nível de área, recepção, Expedição ou fórum conta.', a: [10, 30, 80] },
  sent: { t: n => `Ganhe ${n} sentenças`, a: [5, 20, 50], x: () => 1 + 0.25 * (nTrab(S.forum.lvl) - 1) },
  poder: { t: n => n === 1 ? 'Use o poder de um coordenador' : `Use ${n} vezes o poder dos coordenadores`, s: 'O botão azul da barrinha.', a: [1, 3, 6], ok: temCoord },
  scli: { t: n => n === 1 ? 'Atenda 1 super cliente' : `Atenda ${n} super clientes`, s: 'Conta quando a petição do super cliente fica pronta.', a: [1, 2, 5] },
  coord: { t: () => 'Contrate um coordenador', a: [1, 1, 1], ok: faltaCoord },
  fat: { t: n => 'Fature ' + R(n * PAIS().ganho), a: [300, 900, 2400], x: ritmoJogo, ok: () => S.forum.mgr && (!expAberta() || S.prot.mgr) },
  sala: { t: () => 'Comece a obra de um andar novo', s: 'Conta quando a obra começa.', a: [1, 1, 1], ok: () => podeObra() && precoAndar(S.n) <= maleta() },
  ev: { t: () => 'Aproveite um evento até o fim', s: 'Fique no jogo até o relógio do evento acabar.', a: [1, 1, 1] },
  caso: MIS_CASO, // 2.7: casos especiais (js/casos.js)
  // 1.7: conta em S.cont.plant (js/expediente.js), quando o relógio passa das 8h depois de um plantão com o jogo aberto
  plant: { t: () => 'Atravesse um plantão', s: 'Fique no jogo das 18h às 8h do relógio do topo (cerca de 5 minutos).', a: [1, 1, 1] }
};
const TIERS = [['pet', 'niv', 'sent', 'coord', 'poder'], ['pet', 'niv', 'sent', 'scli', 'fat', 'ev', 'poder', 'plant', 'caso'], ['pet', 'sent', 'fat', 'sala', 'scli', 'niv', 'caso']];
function novasMissoes() {
  const usados = [], F = S.misF && S.misF.dia === hoje() ? S.misF : { lista: [] }; delete S.misF; // 3.2: as de hoje já pagas antes do recomeço
  const lista = TIERS.map((ops, t) => {
    if (F.lista[t]) { usados.push(F.lista[t].k); return F.lista[t]; }
    const k = sorte(ops.filter(k => !usados.includes(k) && (!MIS[k].ok || MIS[k].ok())));
    usados.push(k);
    const m = MIS[k];
    return { k, t, alvo: redondo(m.a[t] * (m.x ? m.x() : 1)), base: valMis(k), ok: 0, av: 0 };
  });
  S.mis = { dia: hoje(), lista, bonus: F.bonus || 0 };
}
const progMis = m => Math.max(0, Math.min(m.alvo, valMis(m.k) - m.base));
const misPronta = m => !m.ok && progMis(m) >= m.alvo;
const bonusPronto = () => S.mis && !S.mis.bonus && S.mis.lista.every(m => m.ok);
function receberMissao(j) {
  const m = S.mis && S.mis.lista[j]; if (!m || !misPronta(m)) return;
  m.ok = 1; S.diam += PREMIO_MIS[m.t]; S.cont.mis++; SOM.diamante();
  aviso('+' + PREMIO_MIS[m.t] + ' diamantes!'); cacheP = '';
}
function receberBonus() {
  if (!bonusPronto()) return;
  S.mis.bonus = 1; S.diam += BONUS_MIS; FX.confete(7.75, 3.5, 50); SOM.fanfarra();
  aviso('Bônus do dia: +' + BONUS_MIS + ' diamantes!'); cacheP = '';
}

// ---------- conquistas ----------
const valConq = g => VIAGEM.conq(g) !== undefined ? VIAGEM.conq(g) : g === 'pet' ? S.cont.pet : g === 'sent' ? S.julgados : g === 'fat' ? (S.lifeTot || 0) : g === 'salas' ? S.n
  : g === 'car' ? Math.max(...S.set.slice(0, S.n).map(u => u.lvl)) : g === 'star' ? STARS.filter(s => st(s.k)).length
  : g === 'ev' ? S.cont.ev : (S.cont[g] || 0);
function receberConq(k) {
  const c = CONQ.find(x => x.k === k); if (!c || S.conq[k] !== 1) return;
  S.conq[k] = 2; S.diam += c.pr; SOM.diamante(); aviso('+' + c.pr + ' diamantes!'); cacheP = '';
}
const premiosProntos = () => (S.mis ? S.mis.lista.filter(misPronta).length + (bonusPronto() ? 1 : 0) : 0) + CONQ.filter(c => S.conq[c.k] === 1).length;
function checarMetas(avisar) {
  ritmoC = maleta() / 7200;
  if (!S.mis || S.mis.dia !== hoje()) {
    let extra = 0;
    if (S.mis) { S.mis.lista.forEach(m => { if (misPronta(m)) { extra += PREMIO_MIS[m.t]; S.cont.mis++; } }); if (S.mis.lista.every(m => m.ok || misPronta(m)) && !S.mis.bonus) extra += BONUS_MIS; }
    if (extra) S.diam += extra;
    novasMissoes(); cacheP = '';
    if (avisar) aviso('🏆 Novas missões do dia!' + (extra ? ' Os ' + extra + ' diamantes que faltava receber já foram para a sua conta.' : ''), 5000);
  }
  S.mis.lista.forEach(m => { if (!m.av && misPronta(m)) { m.av = 1; if (avisar && S.tut >= 9) aviso('🏆 Missão cumprida: ' + MIS[m.k].t(m.alvo) + '. Toque em 🏆 para receber ' + PREMIO_MIS[m.t] + ' 💎.', 4500); } });
  CONQ.forEach(c => { if (!S.conq[c.k] && valConq(c.g) >= c.a) { S.conq[c.k] = 1; if (avisar && S.tut >= 9) { aviso('🏅 Conquista: ' + c.n + '! Toque em 🏆 para receber ' + c.pr + ' 💎.', 4500); FX.brilho(COFRE.x, COFRE.z, 10, 1.4); } } });
  VIAGEM.metas(avisar); // 2.6: missões do país
  const n = premiosProntos(), b = $('misN'); txt(b, String(n)); b.hidden = !n;
}

// ---------- painel de missões e conquistas ----------
const COMO_DIAM = `<b>Como ganhar diamantes:</b> promoções dos advogados (até ${PREMIO_CAR[7]} 💎) e +1 a cada 10 níveis de área, andar novo pronto (+${PREMIO_SALA}), novidades da recepção (5 a 60), estes só na primeira vez (nas filiais, só acima do seu recorde), evento até o fim (+${PREMIO_EV}), missões do dia (até ${PREMIO_MIS[0] + PREMIO_MIS[1] + PREMIO_MIS[2] + BONUS_MIS} por dia), conquistas, sentenças no fórum e a Loja.`;
let abaMis = 'dia';
const barra = (f, cor) => `<div class="prog"><i style="width:${(100 * Math.min(1, f)).toFixed(1)}%${cor ? ';background:' + cor : ''}"></i></div>`;
function caixaEvento() {
  const e = evDef();
  if (e) return `<div class="evbox" style="--evc:${e.cor};--evt:${e.tx}"><b>${e.ic} ${nomeEv(e)} · ${relogio(S.ev.rest)}</b><span>${e.d} Fique até o fim e ganhe ${PREMIO_EV} 💎.</span>${MODO_TESTE ? '<button class="hire" id="evT">Trocar de evento (teste)</button>' : ''}</div>`;
  const quando = S.tut < 3 ? 'Os eventos começam depois da primeira sentença.' : 'Próximo evento em <b>' + relogio(S.ev.prox) + '</b> de jogo.';
  return `<div class="evbox off"><b>Eventos</b><span>${quando} Eles se revezam: ${EVENTOS.map(x => x.ic + ' ' + x.n + ' (' + x.curto + ')').join(', ')}.</span>${MODO_TESTE ? '<button class="hire" id="evT">Começar um evento agora (teste)</button>' : ''}</div>`;
}
function painelMissoes() {
  const nc = CONQ.filter(c => S.conq[c.k]).length;
  let h = `<div class="ph"><div><h2>🏆 Missões e conquistas</h2></div><button class="x" id="pX">Fechar</button></div>${caixaEvento()}${CASOS.caixa()}
    <div class="abas" role="tablist"><button id="mA_dia" role="tab" aria-selected="${abaMis === 'dia'}">Missões de hoje</button><button id="mA_conq" role="tab" aria-selected="${abaMis === 'conq'}">Conquistas · ${nc}/${CONQ.length}</button></div>`;
  if (abaMis === 'dia') {
    const fim = new Date(); fim.setHours(24, 0, 0, 0);
    h += `<p class="nt">Novas missões em ${fmtT((fim - Date.now()) / 1000)} (à meia-noite).</p><div class="mlista">` + S.mis.lista.map((m, j) => {
      const p = progMis(m), d = MIS[m.k], pr = PREMIO_MIS[m.t];
      const val = m.k === 'fat' ? R(p * PAIS().ganho) + ' de ' + R(m.alvo * PAIS().ganho) : fmtD(p) + ' de ' + fmtD(m.alvo);
      const bt = m.ok ? '<button class="hire" disabled>Recebido ✓</button>' : `<button class="dia" id="mR_${j}" ${misPronta(m) ? '' : 'disabled'}><small>Receber</small><b>💎 ${pr}</b></button>`;
      return `<div class="mis${m.ok ? ' feita' : ''}"><div class="mt"><b>${d.t(m.alvo)}</b><span>${NIVEL_MIS[m.t]}${d.s ? ' · ' + d.s : ''}</span></div>${bt}${barra(p / m.alvo)}<small class="mv">${val}</small></div>`;
    }).join('') + '</div>';
    const feitas = S.mis.lista.filter(m => m.ok).length;
    h += `<div class="mis bonus${S.mis.bonus ? ' feita' : ''}"><div class="mt"><b>Bônus do dia</b><span>Receba as 3 missões (${feitas} de 3)</span></div>${S.mis.bonus ? '<button class="hire" disabled>Recebido ✓</button>' : `<button class="dia" id="mB" ${bonusPronto() ? '' : 'disabled'}><small>Receber</small><b>💎 ${BONUS_MIS}</b></button>`}</div>`;
    h += `<p class="nt">${COMO_DIAM}</p>`;
  } else {
    const prontas = CONQ.filter(c => S.conq[c.k] === 1).length;
    if (prontas > 1) h += `<div class="bt"><button class="dia" id="cTodas"><small>${prontas} conquistas esperando</small><b>Receber todas</b></button></div>`;
    h += '<div class="cqs">' + CONQ.map(c => {
      const e = S.conq[c.k] || 0, v = Math.min(c.a, valConq(c.g));
      const fim = e === 2 ? '<small class="ok">Recebida ✓</small>' : e === 1 ? `<button class="dia" id="cR_${c.k}"><small>Receber</small><b>💎 ${c.pr}</b></button>` : barra(v / c.a) + `<small>${c.g === 'fat' ? RS(v) : fmtD(v)} de ${c.g === 'fat' ? RS(c.a) : fmtD(c.a)} · 💎 ${c.pr}</small>`;
      return `<div class="cq${e ? ' tem' : ''}${e === 1 ? ' pronta' : ''}"><b>${e ? '🏅' : '🔒'} ${c.n}</b><span>${c.d}</span>${fim}</div>`;
    }).join('') + '</div>';
  }
  return h;
}

// ---------- etiquetas fixas ----------
const CHIPS = SETORES.map((d, i) => { const e = etq('chip', '', 'button'); e.inn.onclick = () => tocarSala(i); return e; });
// 2.2: botão "Abrir Nº andar", em cima do telhado. É a única etiqueta que não some com o zoom afastado (classe 'abre').
const CHIP_OBRA = etq('chip lock', '', 'button'); CHIP_OBRA.classList.add('abre');
CHIP_OBRA.inn.onclick = () => { if (S.obra) acelerar(); else if (abreAlto) irPara(9, yA(TOPO) + 0.5); selecionar({ k: 'abrir' }); };
const MED = { bw: 0, bh: 0, hud: 0, cx: Infinity, cy: 0, k: '' }; let abreAlto = false;
const medir = () => { MED.hud = $('hud').offsetHeight; const c = document.querySelector('.cams'), b = c.getBoundingClientRect(), solto = getComputedStyle(c).position === 'fixed'; MED.cx = solto ? b.left : Infinity; MED.cy = solto ? b.bottom : 0; };
medir(); new ResizeObserver(medir).observe($('hud')); new ResizeObserver(medir).observe(document.querySelector('.cams'));
// Fica sempre inteiro dentro da tela. Com o telhado fora da tela (câmera lá embaixo), só aparece,
// preso no alto, quando já dá para começar a obra; aí o toque também leva a câmera até o telhado.
function porAbrir(pronto) {
  const tela = (x, y, z) => { V.set(x, y, z).project(cam); return [(V.x + 1) / 2 * W, (1 - V.y) / 2 * H]; };
  const teto = yA(TOPO), [xe] = tela(0, teto, 7), [xd] = tela(18, teto, 7), yt = tela(9, teto, 7)[1], [x, y] = tela(9, teto + 1.6, 6);
  const dir = W - 76, alto = yt < MED.hud + 8;
  const vis = xd > 60 && xe < dir - 40 && yt < H + 20 && (!alto || pronto);
  abreAlto = vis && alto; FIXAS.ab = null;
  if (vis !== CHIP_OBRA._v) { CHIP_OBRA.style.display = vis ? '' : 'none'; CHIP_OBRA._v = vis; }
  if (!vis) return;
  const k = CHIP_OBRA.inn._h + W + 'x' + H + ETQ_K; if (k !== MED.k) { MED.k = k; MED.bw = CHIP_OBRA.inn.offsetWidth; MED.bh = CHIP_OBRA.inn.offsetHeight; }
  let min = 8, max = dir, topo = MED.hud + 6;
  // perto do alto da tela, desvia da pílula do evento (à esquerda) e da do impulso (no meio)
  const ev = $('evb');
  document.querySelectorAll('.hist-imp').forEach(im => { if (!im.hidden && im.offsetHeight) topo = Math.max(topo, im.offsetTop + im.offsetHeight + 6); }); // 2.8: a de baixo é a que conta
  if (!ev.hidden && y - MED.bh < MED.hud + ev.offsetHeight + 12) min = ev.offsetWidth + 16;
  // preso no alto, fica à direita da coluna das plaquinhas dos andares
  if (alto && etqA < 1) min = Math.max(min, ...PLACAS.map(p => p._v ? p._x + p._w + 8 : 0));
  // de longe, não encosta na plaquinha do Fórum
  if (etqA < 1) { const [fx, fy] = tela(28.3, 8.6, 4.6); if (Math.abs(fy - (y - MED.bh / 2)) < MED.bh && fx > x) max = Math.min(dir, fx - 6); }
  // 3.1: em pé, se não couber à direita da pílula do evento, vai para baixo dela (sem entrar nos botões da câmera)
  if (W / H < 0.9 && min + MED.bw > max) { min = 8; if (!ev.hidden) topo = Math.max(topo, ev.offsetTop + ev.offsetHeight + 6); }
  let py = Math.max(topo + MED.bh, y);
  // 2.8: desvia também do botão do caso especial (na mesma altura, vai para a direita dele; se não couber, para baixo)
  const cb = document.getElementById('casoB');
  if (cb && !cb.hidden && cb.offsetWidth) {
    const ct = cb.offsetTop - 6, cf = cb.offsetTop + cb.offsetHeight + 6, cd = cb.offsetLeft + cb.offsetWidth + 8;
    if (py > ct && py - MED.bh < cf && cd > min) { if (cd + MED.bw <= max) min = cd; else py = cf + MED.bh; }
  }
  const px = Math.max(min + MED.bw / 2, Math.min(max - MED.bw / 2, x));
  mover(CHIP_OBRA, px, py);
  FIXAS.ab = [px - MED.bw / 2 - 3, py - MED.bh - 3, px + MED.bw / 2 + 3, py + 3]; // 2.8: as outras etiquetas desviam dela
}
const CHIP_EXP = etq('chip', '', 'button'); CHIP_EXP.inn.onclick = () => selecionar({ k: 'prot' });
const CHIP_FOR = etq('chip', '', 'button'); CHIP_FOR.inn.onclick = () => selecionar({ k: 'forum' });
const CHIP_REC = etq('chip', '', 'button'); CHIP_REC.inn.onclick = () => selecionar({ k: 'recep' });
const CHIP_COB = etq('chip lock', '', 'button'); CHIP_COB.inn.onclick = () => selecionar({ k: 'stars' });
const JUL_LB = etq('tm jul', '<b></b><i><u></u></i>');
const TRIB_LB = etq('tm trib', '<b></b><i><u></u></i>');
const PL = SETORES.map(() => etq('pl'));
const PL_EXP = etq('pl');
// 2.0: plaquinha de cada andar (pedido do Dr. Jeferson): com o zoom afastado, as etiquetas completas somem e
// fica só uma plaquinha pequena na lateral do andar ("2º · Trabalhista"), sem receber toque. De perto, ela some.
const PLACAS = SETORES.map(() => etq('placa')), PLACA_FOR = etq('placa');
PLACAS.forEach(p => p.classList.add('placa')); PLACA_FOR.classList.add('placa');
// largura da etiqueta, medida só quando o texto, o tamanho ou a tela mudam
function larg(el) { const k = el.inn._t + '|' + ETQ_K + '|' + W + 'x' + H; if (el._k !== k) { const w = el.inn.offsetWidth; if (!w) return el._w || 0; el._k = k; el._w = w; } return el._w; }
// 2.8: caixas fixas da tela (caso especial, evento e impulsos). Etiqueta que cairia embaixo de uma delas sai do caminho.
const FIXAS = { n: 0, l: [], tip: null, ab: null };
function medirFixas() {
  if (FIXAS.n++ % (etqA > 0 ? 8 : 2)) return; const a = $('app').getBoundingClientRect();
  const caixa = e => { const r = e.getBoundingClientRect(); return [r.left - a.left - 3, r.top - a.top - 3, r.right - a.left + 3, r.bottom - a.top + 3]; };
  FIXAS.l = [document.getElementById('casoB'), $('evb'), ...document.querySelectorAll('.hist-imp')].filter(e => e && !e.hidden && e.offsetWidth)
    .map(caixa);
  const t = $('tip'); FIXAS.tip = t && !t.hidden && t.offsetWidth ? caixa(t) : null;
}
const tapada = (x0, y0, x1, y1) => FIXAS.l.find(c => x1 > c[0] && x0 < c[2] && y1 > c[1] && y0 < c[3]);
function livrar(el, aviso) { // aviso: some também embaixo da mensagem de baixo da tela (valor das pilhas)
  let some = false; const l = [aviso && FIXAS.tip, CHIP_OBRA._v && FIXAS.ab].filter(Boolean);
  if (el._v && (FIXAS.l.length || l.length) && !el._u) {
    const k = (aviso ? el.inn.textContent : el.inn._h) + '|' + ETQ_K; if (el._kt !== k && el.inn.offsetWidth) { el._kt = k; el._lw = el.inn.offsetWidth; el._lh = el.inn.offsetHeight; }
    const m = /translate\(([-\d.]+)px, ?([-\d.]+)px/.exec(el.style.transform); if (m && el._lw) { const x = +m[1], y = +m[2]; const x0 = x - el._lw / 2, x1 = x + el._lw / 2, y0 = y - el._lh; some = !!tapada(x0, y0, x1, y) || l.some(t => x1 > t[0] && x0 < t[2] && y > t[1] && y0 < t[3]); }
  }
  if (el._some !== some) { el._some = some; el.style.visibility = some ? 'hidden' : ''; }
}
// 2.3: do lado de fora do prédio, encostada na lateral esquerda do andar (antes ficava por cima do prédio);
// se não couber ali, fica presa na borda da tela (a 8 px)
function porPlaca(el, y) {
  V.set(17.5, y, 7.15).project(cam); const dir = V.x;            // lado direito do prédio
  V.set(0.35, y, 7.15).project(cam);                             // lado esquerdo, onde fica a plaquinha
  const xl = (V.x + 1) / 2 * W, w = larg(el), xp = Math.max(8, xl - w - 4); el._x = xp;
  let ys = (1 - V.y) / 2 * H, cx = false;                       // 2.8: desce até sair de baixo dos botões, sem trocar de andar
  for (let k = 0, c; k < 3 && (c = tapada(xp, ys - 10, xp + w, ys + 10)); k++) { ys = c[3] + 11; cx = true; }
  const vis = V.z < 1 && Math.abs(V.y) < 1.1 && dir > -0.9 && xl < W && !(cx && ys - (1 - V.y) / 2 * H > 0.5 * AND / escala());
  if (vis !== el._v) { el.style.display = vis ? '' : 'none'; el._v = vis; }
  if (vis) mover(el, xp, ys);
}
const nomePlaca = i => (i ? i + 'º · ' : 'Térreo · ') + SETORES[i].n;
function placas() {
  const ver = etqA < 1;
  for (let i = 0; i < 8; i++) {
    const p = PLACAS[i];
    if (ver && i < S.n) { txt(p.inn, nomePlaca(i)); porPlaca(p, yA(i) + AND * 0.62); } else por(p, 0, 0, 0, false);
  }
  if (ver) {
    txt(PLACA_FOR.inn, 'Fórum'); por(PLACA_FOR, 28.3, 8.6, 4.6);
    // perto da borda direita, não fica embaixo dos botões da câmera
    if (PLACA_FOR._v) { const x = (V.x + 1) / 2 * W, y = (1 - V.y) / 2 * H, m = MED.cx - larg(PLACA_FOR) - 4; if (x > m && x < W && y < MED.cy + 18) mover(PLACA_FOR, m, y); PLACA_FOR._px = Math.min(x, m); PLACA_FOR._py = y; larg(PLACA_FOR); }
  } else por(PLACA_FOR, 0, 0, 0, false);
}
function etiquetas() {
  medirFixas(); placas();
  const alvoTut = window.HIST ? chipDe(HIST.alvo()) : S.tut < 9 ? (passoTut() || [])[2] : null;
  [CHIP_EXP, CHIP_FOR, CHIP_REC, ...(window.ESTAC ? [ESTAC.chip] : [])].forEach(c => c.inn.classList.toggle('pulse', c === alvoTut));
  if (window.ESTAC) ESTAC.quadro();
  [...CHIPS, CHIP_EXP, CHIP_FOR, CHIP_REC, ...(window.ESTAC ? [ESTAC.chip] : [])].forEach(c => { const u = c.inn.classList.contains('pulse'); if (c._u !== u) { c._u = u; c.classList.toggle('urg', u); } });
  for (let i = 0; i < 8; i++) {
    const e = CHIPS[i], u = S.set[i];
    if (i < S.n) {
      const c = carreira(u.lvl), manual = !u.mgr && ADV[i].every(a => a.st === 'idle');
      htm(e.inn, `<b>${i === 0 ? esc(nomeAdv()) + ' · ' : ''}${SETORES[i].n}</b><span>Nível ${u.lvl} · ${c.nome} · ${nAdv(u.lvl)}/4 mesas${u.mgr ? ' · automático' : ''}</span>${S.superCli && S.superCli.i === i ? `<em class="sc">Super cliente ×${S.superCli.m}</em>` : evK('inss') && S.ev.i === i ? '<em class="evm">Mutirão 5×</em>' : manual ? '<em>Toque na sala</em>' : ''}`);
      e.inn.classList.toggle('pulse', e === alvoTut);
      por(e, i ? 9 : 14.5, yA(i) + 3.05, 6.9);
      const s = SALAS[i], d = deposito(i), pl = pilhaSala(i);
      if (u.pile > 0.0001) { pl.visible = true; pl.scale.y = 1 + Math.min(5, Math.log10(u.pile + 1)); pl.position.y = d.y + 0.83 + 0.05 * pl.scale.y; txt(PL[i].inn, R(u.pile)); por(PL[i], pl.position.x, d.y + 1.45, pl.position.z); }
      else { pl.visible = false; por(PL[i], 0, 0, 0, false); }
    } else { por(e, 0, 0, 0, false); por(PL[i], 0, 0, 0, false); }
  }
  // obra / próximo andar
  if (S.obra) por(CHIP_OBRA, 0, 0, 0, false); // obra em andamento: sem etiqueta (pedido de 21/12/2026); o tempo fica no balão de cima
  else if (S.n < 8) {
    const pode = podeObra(), din = pode && S.cash >= precoAndar(S.n);
    const nome = 'Abrir ' + ANDAR_NOME(S.n), preco = R(precoAndar(S.n)), lim = cheio();
    // 2.3: de longe, o texto é curto; o toque abre a janela com tudo o que falta
    if (lim) htm(CHIP_OBRA.inn, ETQ_K < 0.94 ? `<b>🔒 ${ANDAR_NOME(S.n)}</b>` : `<b>🔒 ${ANDAR_NOME(S.n)}</b><span>Liberado na filial ${cidadeDoAndar(S.n)}</span>`);
    else if (ETQ_K < 0.94) htm(CHIP_OBRA.inn, din ? `<b>${abreAlto ? '↑' : '+'} ${nome}</b><span>${preco}</span>` : pode ? `<b>+ ${ANDAR_NOME(S.n)}</b><span>faltam ${R(precoAndar(S.n) - S.cash)}</span>` : `<b>🔒 ${ANDAR_NOME(S.n)}</b>`);
    else htm(CHIP_OBRA.inn, din ? `<b>${abreAlto ? '↑' : '+'} ${nome}</b><span>Começar a obra por ${preco}</span>`
      : pode ? `<b>+ ${nome}</b><span>Custa ${preco} · faltam ${R(precoAndar(S.n) - S.cash)}</span>`
      : `<b>🔒 ${nome}</b><span>Falta: ${nAdv(S.set[S.n - 1].lvl) < 4 ? '4ª mesa em ' + SETORES[S.n - 1].n + ' (nível ' + NIVEL_4MESA + ')' : 'Expedição (recepção no nível ' + REC_EXP + ')'}</span>`);
    const cl = 'chip lock' + (din ? ' pode' : ''); if (CHIP_OBRA.inn.className !== cl) CHIP_OBRA.inn.className = cl;
    porAbrir(din);
  } else por(CHIP_OBRA, 0, 0, 0, false);
  htm(CHIP_EXP.inn, expAberta() ? `<b>Expedição</b><span>Nível ${S.prot.lvl}${S.prot.mgr ? ' · automático' : ''}</span>` : `<b>🔒 Expedição</b><span>Recepção nível ${REC_EXP}</span>`);
  CHIP_EXP.inn.classList.toggle('lock', !expAberta()); por(CHIP_EXP, 2.25, 3.05, 6.9);
  htm(CHIP_FOR.inn, `<b>Fórum</b><span>${forumAberto() ? 'Nível ' + S.forum.lvl + (S.forum.mgr ? ' · automático' : '') : 'Correspondente no nível ' + REC_FORUM + ' da recepção'}</span>${S.jul.length ? `<em>${S.jul.length} em julgamento</em>` : ''}${S.trib && S.trib.length ? `<em class="sc">${S.trib.length} nos tribunais</em>` : ''}`); por(CHIP_FOR, 28.3, 8.2, 4.6);
  if (S.jul.length) {
    const l = S.jul.reduce((a, b) => a.rest < b.rest ? a : b), vj = velJul();
    txt(JUL_LB.inn.firstChild, !vj ? 'Recesso · ' + S.jul.length + (S.jul.length === 1 ? ' processo esperando' : ' processos esperando') : 'Julgamento ' + relogio(l.rest / vj) + (vj > 1 ? ' · ' + NF1.format(vj) + '×' : vj < 1 ? ' · plantão' : ''));
    JUL_LB.inn.lastChild.firstChild.style.width = (100 * (1 - l.rest / l.total)).toFixed(0) + '%';
    por(JUL_LB, 28.3, 4.4, 5.6);
  } else por(JUL_LB, 0, 0, 0, false);
  if (S.trib && S.trib.length) {
    const p = S.trib.reduce((a, b) => a.r < b.r ? a : b), n = S.trib.length;
    txt(TRIB_LB.inn.firstChild, 'Tribunais ' + (velJul() ? relogio(p.r / velJul()) : 'em recesso') + ' · ' + n + (n === 1 ? ' processo' : ' processos'));
    TRIB_LB.inn.lastChild.firstChild.style.width = (100 * (1 - p.r / p.t)).toFixed(0) + '%';
    por(TRIB_LB, 28.3, 5.5, 5.6);
  } else por(TRIB_LB, 0, 0, 0, false);
  if (COORD.sg) por(COORD.sg.lb, 24.6, 2.6, 5.9);
  htm(CHIP_REC.inn, `<b>Recepção</b><span>Nível ${S.rec.lvl}</span>`); por(CHIP_REC, 7.75, 3.05, 6.9);
  { const n = STARS.filter(s => st(s.k)).length; htm(CHIP_COB.inn, n ? `<b>Cobertura dos Super Gerentes</b><span>${n} de ${STARS.length} contratados</span>` : '<b>Cobertura dos Super Gerentes</b><span>Contrate com diamantes</span>'); CHIP_COB.inn.className = n ? 'chip' : 'chip lock'; por(CHIP_COB, n ? 9 : 15.2, n ? yCob() + 3.0 : yA(TOPO) + 2.4, n ? 6.9 : 2, n || S.tut >= 9); }
  for (const k in STAR_P) { const o = STAR_P[k]; por(o.lb, o.x, yCob() + 2.15, o.z, CAM.d < 30); }
  if (S.exp > 0.0001) { PILHA_EXP.visible = true; PILHA_EXP.scale.y = 1 + Math.min(6, Math.log10(S.exp + 1)); PILHA_EXP.position.y = 0.82 + 0.05 * PILHA_EXP.scale.y; txt(PL_EXP.inn, R(S.exp)); por(PL_EXP, 2.3, 1.6, 2.6); }
  else { PILHA_EXP.visible = false; por(PL_EXP, 0, 0, 0, false); }
  for (let i = 0; i < S.n; i++) ADV[i].forEach(a => a.etiqueta());
  EST.forEach(e => e.etiqueta()); COR.forEach(e => e.etiqueta());
  // 2.4: a lista pode ter buraco (andar de cima com coordenador e o de baixo sem); antes isso congelava a tela
  const cs = [...[...COORD.set].map((c, i) => [c, S.set[i]]), [COORD.prot, S.prot], [COORD.forum, S.forum]];
  cs.forEach(([c, u]) => { if (!c) return; if (ativo(u)) { txt(c.lb.inn, '2× · ' + Math.ceil((u.ab.u - Date.now()) / 1000) + 's'); por(c.lb, c.x, c.y + 2.1, c.z); } else por(c.lb, 0, 0, 0, false); });
  POPS.forEach(o => por(o.el, o.x, o.y, o.z));
  // 2.3: de longe, a etiqueta do passo da história (piscando) fica embaixo do prédio, na calçada. Antes ficava na
  // frente do térreo, embolada com as plaquinhas dos andares (era a "Expedição · Nível 61" da tela do Dr. Jeferson)
  if (ETQ_K < 1) [[CHIP_EXP, 2.25], [CHIP_REC, 7.75], [CHIPS[0], 14.5], [CHIP_FOR, 28.3]].forEach(([c, x]) => { if (!c._u) return; por(c, x, 0, 7.2); c._px = (V.x + 1) / 2 * W;
    // 3.1: em pé, a do lado do prédio não fica cortada na borda da tela
    if (c._v && W / H < 0.9 && c._px > 0 && c._px < W) { const m = c.inn.offsetWidth / 2 + 6, nx = Math.max(m, Math.min(W - m, c._px)); if (nx !== c._px) { c._px = nx; mover(c, nx, (1 - V.y) / 2 * H); } }
    // 2.8: e sobe um pouco se a mensagem de baixo da tela for encostar nela
    const t = FIXAS.tip, y = (1 - V.y) / 2 * H, lw = c.inn.offsetWidth / 2 + 2, lh = c.inn.offsetHeight;
    if (t && c._v && c._px + lw > t[0] && c._px - lw < t[2] && y + lh + 4 > t[1] && y - lh < t[3]) mover(c, c._px, t[1] - lh - 5);
  });
  if (etqA > 0) [...CHIPS, CHIP_EXP, CHIP_FOR, CHIP_REC, CHIP_COB, ...(window.ESTAC ? [ESTAC.chip] : [])].forEach(e => livrar(e));
  [...PL, PL_EXP].forEach(e => livrar(e, true));
}

// ---------- câmera: o prédio de frente; arrastar sobe e desce, pinça aproxima ----------
const PITCH = 0.17;
const CAM = { tx: 9, ty: 4, d: 40, vy: 0, vx: 0 };
function posCam() {
  // sobre o estacionamento (à esquerda do prédio) a câmera inclina para mostrar as vagas de cima
  const pt = PITCH + 0.42 * Math.min(1, Math.max(0, (-6 - CAM.tx) / 14));
  cam.position.set(CAM.tx, CAM.ty + Math.sin(pt) * CAM.d, 3.5 + Math.cos(pt) * CAM.d);
  cam.lookAt(CAM.tx, CAM.ty, 3.5);
}
// a câmera não desce além da calçada (de longe, o térreo fica embaixo na tela)
// 3.1: em pé sobra altura: o prédio fica um pouco mais alto na tela, para a barrinha e a mensagem não cobrirem o térreo
const sobraPe = () => W / H < 0.9 ? Math.min(130, H * 0.16) * escala() : 0;
// e, sobre as vagas (à esquerda), a câmera pode descer mais: elas ficam na metade de cima, acima do painel
const vagasPe = tx => W / H < 0.9 ? 0.24 * H * escala() * Math.min(1, Math.max(0, (-6 - tx) / 14)) : 0;
const limY = (tx = CAM.tx) => { const hv = CAM.d * Math.tan(cam.fov * Math.PI / 360); return [Math.max(1.4, Math.min(hv - 6.5 - sobraPe(), yA(TOPO) + 2.5)) - vagasPe(tx), Math.max(yA(TOPO) + 2.5, 1.4)]; };
function limitar() { const [a, b] = limY(); CAM.tx = Math.max(window.ESTAC ? -48 : -8, Math.min(40, CAM.tx)); CAM.ty = Math.max(a, Math.min(b, CAM.ty)); CAM.d = Math.max(9, Math.min(120, CAM.d)); }
let irAlvo = null;
// no celular em pé o prédio já cabe na largura: só sobe e desce (o fórum e, desde a 3.1, as vagas deslizam para o lado)
const irPara = (x, y) => { if (W / H < 0.9 && x > -6 && x < 19) x = 8.2; if (W / H < 0.9 && x < -6) y = -99; const [a, b] = limY(x); irAlvo = { x, y: Math.max(a, Math.min(b, y)) }; };
const escala = () => 2 * CAM.d * Math.tan(cam.fov * Math.PI / 360) / H;
function pan(dx, dy) { irAlvo = null; const k = escala(); CAM.tx -= dx * k; CAM.ty += dy * k; limitar(); }
const zoom = f => { CAM.d *= f; limitar(); };
// enquadra o prédio inteiro na largura da tela (e o fórum, no computador)
function enquadrar(tudo) {
  const t = Math.tan(cam.fov * Math.PI / 360), asp = W / H;
  if (asp < 0.9) { CAM.d = 9.6 / (t * asp); CAM.tx = 8.2; }
  // 2.0: a visão normal fica mais perto (o escritório grande na tela, com o fórum ao lado);
  // o botão "Prédio" (tudo) continua mostrando o prédio inteiro, como antes
  else if (tudo) { const larg = asp > 1.15 ? 35 : 26; CAM.d = (larg / 2) / (t * asp); CAM.tx = asp > 1.15 ? 15 : 10; }
  else { const larg = asp > 1.15 ? 25.5 : 21; CAM.d = (larg / 2) / (t * asp); CAM.tx = asp > 1.15 ? 14.5 : 10.5; }
  // botão "Prédio": cabe também a altura inteira (do térreo ao telhado)
  // 2.2: conta a faixa do topo, para o telhado e o botão de abrir andar não ficarem atrás dela
  if (tudo) CAM.d = Math.max(CAM.d, (yA(TOPO) + 9) / (1 - Math.min(0.4, MED.hud / H) - (asp < 0.9 ? Math.min(130, H * 0.16) / H : 0)) / (2 * t));
  CAM.d = Math.min(CAM.d, 120);
  const hv = CAM.d * t; CAM.ty = Math.max(2, hv - (tudo ? 4.2 : 5.8) - sobraPe());
  irAlvo = null; limitar();
}
const PTR = new Map(); let arr = null, pinca = null;
cv.addEventListener('pointerdown', e => {
  cv.setPointerCapture(e.pointerId);
  PTR.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (PTR.size === 1) arr = { x: e.clientX, y: e.clientY, t: performance.now(), mov: 0 }; else if (arr) arr.mov = 99;
  pinca = null; CAM.vx = CAM.vy = 0;
});
cv.addEventListener('pointermove', e => {
  const p = PTR.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (PTR.size === 1 && arr) { arr.mov += Math.abs(dx) + Math.abs(dy); if (arr.mov > 6) { pan(dx, dy); const k = escala(); CAM.vx = -dx * k * 60; CAM.vy = dy * k * 60; } }
  else if (PTR.size === 2) { const [a, b] = [...PTR.values()], dist = Math.hypot(a.x - b.x, a.y - b.y); if (pinca) zoom(pinca / dist); pinca = dist; }
});
const solta = e => {
  if (!PTR.has(e.pointerId)) return;
  PTR.delete(e.pointerId);
  if (PTR.size < 2) pinca = null;
  if (PTR.size === 0) { if (arr && arr.mov < 8 && performance.now() - arr.t < 600) { CAM.vx = CAM.vy = 0; toque(e.clientX, e.clientY); } arr = null; }
};
cv.addEventListener('pointerup', solta);
cv.addEventListener('pointercancel', e => { PTR.delete(e.pointerId); arr = null; pinca = null; });
// rodinha: sobe e desce o prédio; com Ctrl (ou pinça no touchpad), aproxima
cv.addEventListener('wheel', e => {
  e.preventDefault();
  if (e.ctrlKey) return zoom(Math.exp(e.deltaY * 0.01));
  irAlvo = null; const k = escala();
  CAM.ty -= e.deltaY * k * 0.6; CAM.tx += e.deltaX * k * 0.6; limitar();
}, { passive: false });
const RAY = new THREE.Raycaster(), NDC = new THREE.Vector2();
function toque(x, y) {
  const r = cv.getBoundingClientRect();
  NDC.set((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
  RAY.setFromCamera(NDC, cam);
  const hit = RAY.intersectObjects(ALVOS, false)[0];
  if (!hit) return selecionar(null);
  const s = hit.object.userData.sel;
  if (s.k === 'set') tocarSala(s.i);
  else if (s.k === 'prot') tocarProt();
  else if (s.k === 'forum') tocarForum();
  else if (s.k === 'abrir') { if (S.obra) acelerar(); selecionar(s); }
  else selecionar(s);
}

// ---------- cliques nos botões ----------
function acao(e) {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'som') { SOM.alternar(); somBotao(); return; }
  if (!b.disabled && b.id !== 'pU') SOM.clique();
  if (b.dataset.b) { S.buy = b.dataset.b; document.querySelectorAll('.buy button').forEach(x => x.setAttribute('aria-pressed', x === b)); cacheP = ''; return; }
  const id = b.id;
  if (id === 'pX') return selecionar(null);
  if (id === 'loja') return selecionar({ k: 'loja' });
  if (id === 'auto') return selecionar({ k: 'auto' });
  if (id === 'stars') return selecionar({ k: 'stars' });
  if (id === 'irRec') { irRec(); return selecionar({ k: 'recep' }); }
  if (id === 'mis') { abaMis = 'dia'; return selecionar({ k: 'missoes' }); }
  if (id === 'histB') return selecionar({ k: 'hist' });
  if (id === 'podT') return poderTodos();
  if (id === 'velB') return VELO.tocar();
  if (VIAGEM.acao(id) || GLOBAL.acao(id)) { cacheP = ''; return; }
  if (window.ESTAC && ESTAC.acao(id)) { cacheP = ''; return; }
  if (/^h[RI]_/.test(id) && window.HIST && HIST.acao(id)) { cacheP = ''; return; }
  if (id === 'mA_dia' || id === 'mA_conq') { abaMis = id.slice(3); cacheP = ''; return painel(); }
  if (id.startsWith('mR_')) return receberMissao(+id.slice(3));
  if (id === 'mB') return receberBonus();
  if (id.startsWith('cR_')) return receberConq(id.slice(3));
  if (id === 'cTodas') { CONQ.forEach(c => { if (S.conq[c.k] === 1) receberConq(c.k); }); return; }
  if (CASOS.acao(id)) { cacheP = ''; return; }
  if (id === 'evT') { if (S.ev.k) terminarEvento(false); comecarEvento(); S.ev.prox = EV_PAUSA; return; }
  if (id === 'pMais') { grande = true; cacheP = ''; return painel(); }
  if (id === 'pMenos') { grande = false; cacheP = ''; return painel(); }
  if (id === 'pQ') { const o = ['1', '10', '100', 'max']; S.buy = o[(o.indexOf(S.buy) + 1) % 4]; document.querySelectorAll('.buy button').forEach(x => x.setAttribute('aria-pressed', x.dataset.b === S.buy)); cacheP = ''; return painel(); }
  if (id === 'fil') return selecionar({ k: 'filial' });
  if (id.startsWith('s_')) {
    const s = STARS.find(x => 's_' + x.k === id), n = st(s.k), c = custoStar(s, n);
    if (n < STAR_MAX && S.diam >= c) {
      const primeiro = !temStar();
      S.diam -= c; S.stars[s.k] = n + 1; ajustar(); syncStars();
      const [x, z] = STAR_POS[STARS.indexOf(s)]; FX.brilho(x, z, 12, 1.4, null, yCob());
      if (!n) irPara(9, yCob() + 1.5);
      SOM.fanfarra(); faixa(n ? s.nome + ': nível ' + (n + 1) : 'Bem-vindo, ' + s.nome + '!', '★ ' + s.cargo); cacheP = '';
      if (primeiro && !window.HIST && marco('cob')) fala('Que honra: um Super Gerente! Eles ficam na cobertura do prédio e acompanham você para sempre, até nas filiais.', 8000);
    }
    return;
  }
  // 3.3: diamantes de graça, só no modo de teste. S.diamTeste guarda o total, para separar no lançamento (não conta em missão, conquista nem recorde)
  if (id.startsWith('dT_')) {
    const q = MODO_TESTE && DIAM_ADD.find(x => 'dT_' + x === id); if (!q) return;
    S.diam += q; S.diamTeste = (S.diamTeste || 0) + q; salvar();
    SOM.diamante(); faixa('+' + fmtD(q) + ' 💎', 'Grátis no teste'); cacheP = ''; return; // faixa: o aviso() fica escondido com a Loja aberta
  }
  if (id === 'lH') { if (S.diam >= 10) { S.diam -= 10; ganhar(maleta(), COFRE.x, COFRE.y + 0.8, COFRE.z, 'maleta da Loja'); FX.moedas(7.75, 3, 5, maleta()); cacheP = ''; } return; }
  if (id === 'fA') { const g = repGanho(); if (!podeFilial()) return; return janela('Abrir filial em ' + nomeCidade(S.filial + 1) + '?', `<p>Você ganha <b>${g} estrelas de reputação</b> para o escritório todo. O dinheiro, os andares, os níveis, os coordenadores e as automações recomeçam do zero, e os processos em andamento ficam na cidade antiga. Diamantes, Super Gerentes e Passe VIP continuam.</p><p>Com as estrelas, cada petição da filial vai valer <b>${fmt(vezesFilial(S.rep + g, S.filial + 1))}×</b>. Em troca, salas, coordenadores e obras custam ${NF1.format(custoCid(S.filial + 1) / custoCid(S.filial))}× mais que na cidade anterior, e o prédio vai até o ${ANDAR_NOME(areasMax(S.filial + 1) - 1)}.</p><p>Promoções, níveis de 10 em 10, novidades da recepção e andares prontos só dão diamantes de novo quando passarem do seu recorde.</p>`, [['Agora não', 'no'], ['Abrir a filial', 'ok', abrirFilial]]); }
  if (id.startsWith('ri_')) { const x = RECEP_ITENS.find(y => 'ri_' + y.k === id); if (x && !itRec(x.k) && S.cash >= custoFixo(x.c)) { S.cash -= custoFixo(x.c); S.rec.itens[x.k] = 1; syncRecepcao(true); SOM.fanfarra(); aviso(x.n + ' instalado! ' + x.d, 4000); cacheP = ''; } return; }
  if (id.startsWith('a_')) { const a = AUTO.find(x => 'a_' + x.k === id); if (a && !S.auto[a.k] && S.cash >= custoFixo(a.c)) { S.cash -= custoFixo(a.c); S.auto[a.k] = true; SOM.fanfarra(); faixa('Automação instalada!', a.n); if (a.k === 'rob') for (let i = 0; i < S.n; i++) S.set[i].mgr = true; syncCoord(); cacheP = ''; } return; }
  if (id === 'dO') { const c = custoObraD(); if (S.obra && (MODO_TESTE || S.diam >= c)) { if (!MODO_TESTE) S.diam -= c; S.obra.fim = Date.now(); } return; } // 2.4: no modo de teste não desconta
  if (id === 'dR') { if (S.trib && S.trib.length && S.diam >= 2) { S.diam -= 2; S.trib.forEach(p => { p.r = 0; }); } return; }
  if (id === 'dJ') { if (S.jul.length && S.diam >= 2) { S.diam -= 2; S.jul.forEach(l => { l.rest = 0; }); } return; }
  if (id === 'tut') { S.tut = Math.min(S.tut, 3); if (S.tut >= 3 && S.set[0].lvl >= 2) S.tut = 4; selecionar(null); return mentorJanela('Como funciona', `<p>É assim que o dinheiro entra:</p><ol class="passos"><li><b>Peticionar:</b> toque na sala e o advogado trabalha até o prazo acabar.</li><li><b>Levar ao fórum:</b> no começo é você mesmo; depois, o correspondente.</li><li><b>Sentença:</b> o juiz julga e os honorários caem no cofre.</li><li><b>Crescer:</b> a recepção libera as contratações; cada advogado novo ganha uma mesa; a 4ª mesa libera a obra do próximo andar.</li></ol>`, [['Entendi', 'ok']]); }
  if (id === 'lV') { S.vip = Math.max(Date.now(), S.vip) + 30 * 864e5; cacheP = ''; return; }
  if (id === 'lS') { if (S.diam >= 50 && !S.superG) { S.diam -= 50; S.superG = true; syncCoord(); } return; }
  if (id === 'pU') return melhorar();
  if (id === 'pH') return contratar();
  if (id === 'pP') return poder();
  if (id === 'pA') return abrirAndar();
  if (id === 'pT') { if (sel.k === 'abrir') return acelerar(); if (sel.k === 'set') return tocarSala(sel.i); if (sel.k === 'prot') return tocarProt(); return tocarForum(); }
  if (id === 'cen') return enquadrar(true);
  if (id === 'zM') return zoom(0.8);
  if (id === 'zm') return zoom(1.25);
  if (id === 'reset') return janela('Recomeçar do zero?', '<p>Todo o progresso deste navegador será apagado (inclusive diamantes e Super Gerentes) e você volta para o escritório recém-aberto.</p>',
    [['Cancelar', 'no'], ['Apagar e recomeçar', 'ok', () => { limparTudo(); S = novo(); explica = 0; zerarContas(); salvar(); syncAgentes(); selecionar(null); aplicarNomes(); enquadrar(); abertura(); }]]);
}
document.addEventListener('pointerdown', e => { if (e.button === 0 && e.target.closest('#painel, #hud, #hud2')) acao(e); });
function somBotao() { const b = $('som'); if (!b) return; const on = SOM.ligado(); b.innerHTML = on ? ICO.somOn : ICO.somOff; b.setAttribute('aria-label', on ? 'Som ligado: tocar para desligar' : 'Som desligado: tocar para ligar'); b.setAttribute('aria-pressed', on); }
somBotao();
// 2.3: X do evento (o evento continua; os detalhes ficam no painel das missões) e X da dica (fecha sem fazer o "Ir")
let evFechado = false;
$('evI').addEventListener('click', () => { abaMis = 'dia'; selecionar({ k: 'missoes' }); });
$('evH').addEventListener('click', () => { abaMis = 'dia'; selecionar({ k: 'missoes' }); });
$('evX').addEventListener('click', () => { evFechado = true; $('evb').hidden = true; });
$('tipA').innerHTML = ICO.mentor; let rostoTip = '';
$('tipX').addEventListener('click', e => { e.stopPropagation(); fecharDica(); });
$('tip').addEventListener('click', () => { const f = $('tip')._fn; if (f) f(); });
$('tip').addEventListener('keydown', e => { if (e.target.id !== 'tipX' && (e.key === 'Enter' || e.key === ' ') && $('tip')._fn) { e.preventDefault(); $('tip')._fn(); } });
document.addEventListener('click', e => { if (e.detail === 0 && e.target.closest('#painel, #hud, #hud2')) acao(e); });

// ---------- filial: o prédio recomeça do térreo ----------
function abrirFilial() {
  const g = repGanho(); if (!podeFilial()) return;
  recorde();
  const fica = { recorde: S.recorde, diam: S.diam, vip: S.vip, superG: S.superG, stars: S.stars, rep: S.rep + g, filial: S.filial + 1, lifeTot: S.lifeTot, julgados: S.julgados, buy: S.buy, tut: 9, cont: S.cont, conq: S.conq, mis: S.mis, ev: S.ev, nome: S.nome, adv: S.adv, trat: S.trat, hist: S.hist, hist2: S.hist2, notas: S.notas, expd: S.expd, vel: S.vel };
  ['pais', 'mundos', 'pass', 'pago', 'jogava', 'diamTeste'].forEach(k => { if (S[k]) fica[k] = S[k]; }); // 2.6: os outros países continuam guardados
  limparTudo(); S = Object.assign(novo(), fica); S.cash = caixaIni() * multG(); S.fil1 = 1; explica = 0;
  zerarContas();
  salvar(); syncAgentes(); selecionar(null); aplicarNomes(); enquadrar();
  FX.confete(9, 3, 70); FX.confete(14.5, 3, 40);
  pop('Nova filial: ' + nomeCidade(S.filial) + '!', 9, 3.4, 5, 'pop tap urg'); SOM.fanfarra(); faixa('Nova filial!', nomeCidade(S.filial));
  if (PAIS().novaCidade) fala(PAIS().novaCidade, 9000);
  if (!window.HIST) setTimeout(() => mentorJanela('Uma filial em ' + cidade(S.filial).replace('Filial ', '') + '!', `<p>Quem diria! O prédio recomeça do térreo, e aqui as petições valem mais. Os Super Gerentes vieram com você.</p>`, [['Vamos lá', 'ok']]), 1200);
}
// ---------- 2.6: viajar para outro país (js/paises.js) ----------
// o escritório daqui fica guardado inteiro em S.mundos, parado, e o do outro país entra no lugar
function viajar(para) {
  if (!PAISES[para] || PAISES[para].breve || para === paisAgora() || S.volta) return;
  recorde();
  const v = VIAGEM.mudar(retrato(), para, novo);
  limparTudo(); S = carregar(v.s); explica = 0;
  CARROS.forEach(c => cena.remove(c.g)); CARROS.length = 0; proxCarro = 0.5; // 2.7: a rua começa com os carros de lá
  if (v.novo) S.cash = caixaIni() * multG();
  if (S.ev.k === 'inss') S.ev.i = Math.min(S.ev.i, S.n - 1);
  const P = VIAGEM.pass(); if (para !== 'br' && !P.vis[para]) P.vis[para] = Date.now();
  zerarContas(); VIAGEM.limparRegra();
  cardRec = null; cartao(); // 2.9: a caixa de decisão (recurso, acordo) é a de lá, com a moeda de lá
  const ob = S.obra && Date.now() >= S.obra.fim ? S.obra.i : 0; // 3.0: a obra que ficou pronta com o diretor
  salvar(); checarObra(false); syncAgentes(); selecionar(null); aplicarNomes(); enquadrar(); auraN = -1;
  FX.confete(9, 3, 70); SOM.fanfarra(); faixa(v.novo ? PAIS().nome + '!' : 'De volta ' + PAIS().de, nomeCidade(S.filial));
  if (!v.novo) GLOBAL.voltar(para, v.saiu, ob);
  if (v.novo && PAIS().chegada && window.HIST) HIST.cena(PAIS().chegada, () => fala(PAIS().regra.icone + ' ' + PAIS().regra.nome + ': ' + PAIS().regra.frase, 9000));
}
// 3.0: quanto um escritório fatura por segundo com os coordenadores (a mesma conta do jogo fechado), mesmo o de outro país
function ritmoDe(w) {
  const g = S, ev = semEv; S = w; semEv = true;
  try {
    let prod = 0; for (let i = 0; i < S.n; i++) if (S.set[i].mgr) prod += ritmoSetor(i);
    const v = Math.min(prod, expAberta() ? (S.prot.mgr ? ritmoProt() : 0) : Infinity, forumAberto() ? (S.forum.mgr ? ritmoForum() : 0) : Infinity);
    return v > 0 && isFinite(v) ? v : 0;
  } finally { S = g; semEv = ev; }
}
function maleta() {
  let prod = 0; for (let i = 0; i < S.n; i++) prod += ritmoSetor(i);
  return Math.max(100 * multG(), Math.min(prod, ritmoProt(), ritmoForum()) * 7200 * exprMedia());
}

// ---------- janela (diálogo) ----------
// 2.0: uma janela por vez. Se já houver uma aberta, a nova espera na fila e aparece quando ela fechar
// (antes, a nova passava por cima e a de baixo sumia). Janela obrigatória só fecha pelo botão:
// o Esc é barrado e, se o aparelho fechar mesmo assim (botão voltar), ela volta na hora.
const FILA_J = [];
function janela(titulo, html, btns, obrig) {
  const d = $('dlg');
  if (d.open) { FILA_J.push([titulo, html, btns, obrig]); return; }
  $('dT').textContent = titulo; $('dB').innerHTML = ico(html);
  d._obrig = !!obrig; d._botao = false;
  const z = $('dBtns'); z.innerHTML = '';
  btns.forEach(([t, c, fn]) => { const b = document.createElement('button'); b.textContent = t; b.className = c; b.onclick = () => { d._botao = true; d.close(); fn && fn(); }; z.appendChild(b); });
  d.showModal();
}
$('dlg').addEventListener('cancel', e => { if ($('dlg')._obrig) e.preventDefault(); });
$('dlg').addEventListener('close', () => {
  const d = $('dlg');
  if (d._obrig && !d._botao) { setTimeout(() => { if (!d.open) d.showModal(); }, 0); return; }
  setTimeout(() => { if (!d.open && FILA_J.length) janela(...FILA_J.shift()); }, 0);
});
$('dlg').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); const b = $('dBtns').querySelector('.ok'); if (b) b.click(); } });

// ---------- ganho com o jogo fechado ----------
function offline(segs) {
  if (segs < 10) return;
  semEv = true; try { offline2(segs); } finally { semEv = false; }
}
function offline2(segs) {
  const t = Math.min(segs, tetoOff());
  let prod = 0; for (let i = 0; i < S.n; i++) if (S.set[i].mgr) prod += ritmoSetor(i);
  const pr = expAberta() ? (S.prot.mgr ? ritmoProt() : 0) : Infinity;
  const fo = forumAberto() ? (S.forum.mgr ? ritmoForum() : 0) : Infinity;
  S.jul.forEach(l => { l.rest -= segs * velJulBase(); });
  const rt = recOffline(segs);
  const vip = S.vip > Date.now() ? 2 : 1;
  const v = Math.min(prod, pr, fo) * t * vip * (1 + 0.2 * st('plant')) * exprMedia();
  const vp = v > 0 && isFinite(v) ? v : 0, vt = vp + rt.g;
  if (!(vt > 0) || !isFinite(vt)) return;
  // 2.0: o valor fica guardado no jogo salvo (S.volta) até o jogador tocar em "Receber".
  // Se voltar de novo antes disso, os valores se somam numa janela só.
  const o = S.volta || (S.volta = { v: 0, s: 0, n: 0, ok: 0, g: 0, vip: 0, teto: 0 });
  o.v += vt; o.s += segs; o.n += rt.n; o.ok += rt.ok; o.g += rt.g; if (vip > 1) o.vip = 1; if (segs > tetoOff()) o.teto = tetoOff();
  salvar();
  mostrarVolta();
}
// a janela "Bem-vindo de volta" só aparece quando não há outra janela, cena ou o menu na frente
let voltaNaTela = false;
const telaLivre = () => !$('dlg').open && !document.body.classList.contains('em-cena') && !($('menu') && !$('menu').hidden) && !document.hidden;
function mostrarVolta() {
  const o = S.volta;
  if (!o || voltaNaTela || !jogando || !telaLivre()) return;
  voltaNaTela = true;
  janela('Bem-vindo de volta!', `<p>Você ficou fora ${fmtT(o.s)}${o.teto ? ' (contam no máximo ' + fmtT(o.teto) + ')' : ''}. Seus coordenadores mantiveram o escritório funcionando${o.vip ? ' (em dobro, pelo Passe VIP)' : ''}:</p><div class="big">${R(o.v)}</div>${o.n ? `<p>Nos tribunais, pela escolha padrão: ${o.ok} ${o.ok === 1 ? 'decisão' : 'decisões'} a favor em ${o.n} ${o.n === 1 ? 'processo' : 'processos'} (${R(o.g)} incluídos acima).</p>` : o.g > 0 ? `<p>Inclui ${R(o.g)} de acordos fechados pelo coordenador.</p>` : ''}`,
    [['Receber honorários', 'ok', () => { voltaNaTela = false; const v = S.volta ? S.volta.v : 0; delete S.volta; if (v > 0) ganhar(v, COFRE.x, COFRE.y + 0.8, COFRE.z, 'jogo fechado'); salvar(); }]], true);
}

// ---------- salvar e carregar ----------
function retrato() {
  const c = JSON.parse(JSON.stringify(S));
  // 2.0: "last" é o último momento em que o jogo andou de verdade. Com o app em segundo plano o
  // relógio do jogo para, mas o salvamento continua: antes ele gravava a hora atual e, se o
  // celular fechasse o app ali, aquele tempo nunca era pago.
  c.last = Math.min(Date.now(), vivo);
  c.exp += EST.reduce((a, e) => a + e.load, 0) + COR.reduce((a, e) => a + e.load, 0);
  // petição que o advogado leva a pé ao fórum: vira processo em julgamento
  ADV[0].forEach(a => { if (a.st === 'forum' && a.p.carga.visible) c.jul.push({ v: valorEf(0, S.set[0].lvl), rest: JUL_SEG, total: JUL_SEG }); });
  delete c.migrado;
  if (chave === SAVE) c.r32 = 1; // 3.2: este jogo já é de depois do recomeço
  return c;
}
function salvar() { try { localStorage.setItem(chave, JSON.stringify(retrato())); } catch (e) { } }
// 1.9: "já jogava" = recebeu ao menos uma sentença (ou abriu filial). Decisão do Dr. Jeferson.
// 3.2: "jogava" marca quem já jogava antes do recomeço (as sentenças dele voltaram a zero).
const jaJogou = s => !!s && (!!s.jogava || (s.julgados || 0) > 0 || (s.filial || 0) > 0);
// o jogo da 0.7 guardado no aparelho (a cópia fica para sempre depois da mudança para a 0.8)
function salvo07() { try { return JSON.parse(localStorage.getItem(COPIA_07) || localStorage.getItem(SAVE_07) || 'null'); } catch (e) { return null; } }
// ---------- 3.2: o recomeço único ----------
const lerJogo = k => { try { const s = JSON.parse(localStorage.getItem(k) || 'null'); return s && s.v === 3 ? s : null; } catch (e) { return null; } };
// os presentes das versões até a 3.2 que o jogador ainda não tinha recebido
const presentesAtrasados = notas => NOTAS.reduce((t, n) => t + (cmpVersao(n.v, notas) > 0 && cmpVersao(n.v, RECOMECO.v) <= 0 ? n.premio : 0), 0);
// o jogo salvo: o v4, se existir; senão, o v3 (até a 3.1), que recomeça uma vez. Sem v4 gravado, nada foi zerado.
function lerSalvo() {
  const s = lerJogo(SAVE); if (s) return s;
  const velho = lerJogo(SAVE_31); if (!velho) return null;
  if (!jaJogou(velho) && !jaJogou(salvo07())) return velho; // acabou de instalar (nem uma sentença): segue como está, sem aviso
  try { return recomecar(localStorage.getItem(SAVE_31), velho); }
  catch (e) { chave = SAVE_31; return velho; } // não deu para guardar a cópia ou o jogo novo: nada muda, e tenta de novo na próxima abertura
}
// guarda o jogo antigo inteiro, confere a cópia e só então grava o jogo novo, já com os diamantes (tudo de uma vez)
function recomecar(bruto, velho) {
  let k = COPIA_31, n = 1, c; while ((c = localStorage.getItem(k)) !== null && c !== bruto) k = COPIA_31 + '-' + (++n); // nunca grava por cima de uma cópia
  try {
    if (c === null) localStorage.setItem(k, bruto);
    if (localStorage.getItem(k) !== bruto) throw new Error('cópia');
    const t = JSON.stringify(doComeco(velho));
    localStorage.setItem(SAVE, t);
    if (localStorage.getItem(SAVE) !== t) throw new Error('jogo novo');
    return JSON.parse(t);
  } catch (e) { if (c === null) try { localStorage.removeItem(k); } catch (e2) { } throw e; }
}
// o que fica: diamantes, Super Gerentes, Passe VIP, conquistas, nomes, preferências e a memória dos prêmios que só valem na primeira vez
function doComeco(s) {
  const b = novo(), v = x => Math.max(0, Math.floor(+x || 0)), copia = x => JSON.parse(JSON.stringify(x));
  // missões do dia prontas e ainda não recebidas: pagas agora; as já pagas hoje não voltam hoje
  let extra = presentesAtrasados(typeof s.notas === 'string' ? s.notas : '0.8');
  const m = s.mis;
  if (m && Array.isArray(m.lista)) {
    const val = x => x.k === 'sent' ? s.julgados || 0 : x.k === 'fat' ? s.lifeTot || 0 : (s.cont && s.cont[x.k]) || 0;
    const pronta = m.lista.map(x => !x.ok && val(x) - x.base >= x.alvo), feita = m.lista.map((x, i) => !!x.ok || pronta[i]), todas = feita.length > 0 && feita.every(Boolean);
    m.lista.forEach((x, i) => { if (pronta[i]) extra += PREMIO_MIS[x.t]; });
    if (todas && !m.bonus) extra += BONUS_MIS;
    if (m.dia === hoje()) b.misF = { dia: m.dia, bonus: todas ? 1 : 0, lista: m.lista.map((x, i) => feita[i] ? Object.assign({}, x, { ok: 1, av: 1, base: -x.alvo }) : null) };
  }
  b.stars = copia(s.stars || {}); b.vip = s.vip || 0; b.superG = !!s.superG; b.conq = copia(s.conq || {});
  ['nome', 'adv', 'trat', 'buy'].forEach(k => { if (s[k]) b[k] = s[k]; });
  const r = s.recorde || {}, nv = (s.set || []).map(u => (u && u.lvl) || 1), rs = Array.isArray(r.set) ? r.set : [];
  b.recorde = { set: b.set.map((u, i) => Math.max(1, rs[i] || 0, s.recorde ? 0 : nv[i] || 0)), rec: r.rec || (s.rec && s.rec.lvl) || 1, n: r.n || s.n || 1 };
  if (s.hist && s.hist.tutOk) b.hist.tutOk = 1;
  const ps = s.pass || {};
  b.pago = Object.assign({ mis: copia(ps.mis || {}), ok: copia(ps.ok || {}) }, window.HIST ? HIST.pagos(s.hist2) : {});
  if (window.HIST) b.hist2 = HIST.novo();
  b.jogava = 1; b.notas = RECOMECO.v; b.r32 = 1;
  b.aviso32 = { diam: v(s.diam), extra };
  b.diam = v(s.diam) + extra + RECOMECO.diam;
  return b;
}
function carregar(d) {
  const s = d && d.v === 3 ? d : lerSalvo();
  const base = novo();
  if (s && s.v === 3) {
    s.set = base.set.map((b, i) => Object.assign(b, (s.set || [])[i] || {}));
    const auto = Object.assign(base.auto, s.auto || {});
    const r = Object.assign(base, s); r.auto = auto;
    r.stars = Object.assign({}, s.stars || {});
    r.cont = Object.assign(novo().cont, s.cont || {});
    r.conq = Object.assign({}, s.conq || {});
    r.ev = Object.assign(novo().ev, s.ev || {});
    r.mis = s.mis && Array.isArray(s.mis.lista) ? s.mis : null;
    r.rec = Object.assign(novo().rec, s.rec || {}); r.rec.itens = Object.assign({}, (s.rec && s.rec.itens) || {});
    r.est = Object.assign(novo().est, s.est || {}); r.est.itens = Object.assign({}, (s.est && s.est.itens) || {});
    r.hist = Object.assign({}, s.hist || {});
    r.vel = Object.assign(VELO.novo(), s.vel || {});
    // jogo salvo antes da 1.0 (sem o campo): ele já viu a 0.8
    r.notas = typeof s.notas === 'string' ? s.notas : '0.8';
    // 1.9: o presente das notas é só de quem já jogava (ao menos uma sentença, aqui ou no jogo da 0.7).
    // Quem acabou de instalar (ex.: APK antigo que abre a versão velha e logo recebe a nova) não ganha nada.
    if (cmpVersao(r.notas, VERSAO_JOGO) < 0 && !jaJogou(r) && !jaJogou(salvo07())) r.notas = VERSAO_JOGO;
    return r;
  }
  // jogo salvo da versão 0.7 ou anterior: guarda uma cópia e recomeça do zero (ficam diamantes e Super Gerentes)
  try {
    const raw = localStorage.getItem(SAVE_07);
    if (raw) {
      if (!localStorage.getItem(COPIA_07)) localStorage.setItem(COPIA_07, raw);
      const v = JSON.parse(raw);
      if (v && v.v === 2) {
        let diam = v.diam || 0; if (!v.semTeste && diam >= DIAM_TESTE) diam -= DIAM_TESTE;
        base.diam = Math.max(0, Math.floor(diam));
        base.stars = Object.assign({}, v.stars || {});
        base.vip = v.vip || 0; base.superG = !!v.superG;
        base.conq = Object.assign({}, v.conq || {});
        // 3.2: quem vem direto da 0.7 também ganha os 700 e os presentes que faltavam; o aviso é o do recomeço
        if (jaJogou(v)) { const extra = presentesAtrasados('0.7'); base.aviso32 = { diam: base.diam, extra }; base.diam += extra + RECOMECO.diam; base.jogava = 1; base.notas = RECOMECO.v; }
        else base.migrado = { diam: base.diam, stars: STARS.filter(x => base.stars[x.k]).length };
      }
    }
  } catch (e) { }
  return base;
}

// ---------- tela ----------
function tamanho() {
  const w0 = W, pe0 = W / H < 0.9;
  W = Math.max(1, cv.clientWidth); H = Math.max(1, cv.clientHeight);
  render.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
  // 3.1: virou a tela (a largura mudou junto; o teclado só muda a altura): enquadra o prédio de novo
  if (w0 > 1 && w0 !== W && pe0 !== (W / H < 0.9)) enquadrar();
}
function hud() {
  txt($('cash'), R(S.cash)); txt($('diam'), fmtD(S.diam)); txt($('cidade'), cidade(S.filial) + (VIAGEM.fora() ? ', ' + PAIS().nome : '') + (S.adv ? ' · ' + nomeAdv() : ''));
  const now = Date.now(); ganhos = ganhos.filter(g => now - g[0] < 15000);
  const deOnde = origem && now < origem.ate; $('rate').classList.toggle('de', !!deOnde);
  txt($('rate'), deOnde ? origem.t : 'faturando ' + R(ganhos.reduce((a, g) => a + g[1], 0) / 15) + '/s');
  const e = evDef(), eb = $('evb');
  if (e) { htm($('evI'), `${e.ic} <span class="evn">${nomeEv(e)}</span> <span>${e.curto}</span>`); txt($('evH'), relogio(S.ev.rest)); if (eb._c !== e.k) { eb._c = e.k; eb.style.setProperty('--evc', e.cor); eb.style.setProperty('--evt', e.tx); } }
  else evFechado = false;
  eb.hidden = !e || evFechado;
  const [t, fn, mentor, chaveD] = dica(), tp = $('tip'), pn = $('painel');
  // o X e o retrato ficam parados; só o texto muda (senão o toque no X se perdia quando o relógio do texto andava)
  htm($('tipT'), esc(t)); tp._k = chaveD; $('tipA').hidden = !(mentor && t);
  // 2.6: nos outros países, quem fala é o parceiro de lá (menos quando a fala é do próprio Dr. Otávio)
  const quem = PAIS().personagem && !/Dr\. Otávio/.test(t || '') ? PAIS().personagem : 'otavio';
  if (quem !== rostoTip) { rostoTip = quem; $('tipA').innerHTML = quem === 'otavio' ? ICO.mentor : HIST.PERS[quem].svg(); }
  $('tipX').hidden = chaveD === 'ver'; tp.classList.toggle('ver', chaveD === 'ver');
  tp.classList.toggle('mentor', !!(mentor && t));
  tp.hidden = !t || (W < 640 && !pn.hidden && !pn.classList.contains('compacto')); tp._fn = fn; tp.classList.toggle('acao', !!fn);
  // celular deitado: o painel grande fica do lado (a dica fica embaixo, à esquerda)
  const lado = !pn.hidden && !pn.classList.contains('compacto') && LADO.matches; tp.classList.toggle('lado', lado);
  const bb = (pn.hidden || lado ? (LADO.matches || W <= 640 ? 10 : 58) : pn.offsetHeight + 10) + 'px'; if (tp._b !== bb) { tp._b = bb; tp.style.setProperty('--tipb', bb); }
  lugarDica(tp, lado || !pn.hidden);
  // 2.9: a mensagem abriu, fechou ou mudou de tamanho: o valor das pilhas sai de baixo dela na mesma hora
  const kt = (tp.hidden ? '' : t) + '|' + bb + lado; if (kt !== FIXAS.k) { FIXAS.k = kt; FIXAS.n = 0; if (etqA > 0) { medirFixas(); FIXAS.n = 0; [...PL, PL_EXP].forEach(e => livrar(e, true)); } }
  // botão "Todos os poderes": some sem coordenador, fica apagado sem poder pronto, bolinha com quantos estão prontos
  const cs = coordsPoder(), np = cs.filter(c => poderPronto(c[0], now)).length, pb = $('podT'), pq = $('podN');
  if (pb) { if (pb.hidden !== !cs.length) pb.hidden = !cs.length; pb.classList.toggle('apagado', !np); txt(pq, String(np)); pq.hidden = !np; }
}

// 2.3: com a câmera longe, a dica não encosta no prédio nem nas plaquinhas: se o prédio estiver na parte de baixo
// da tela, ela fica estreita, no espaço livre à esquerda dele
let dicaChave = '', dicaAlt = 0, dicaFundo = 0, dicaLarg = '';
function lugarDica(tp, painelAberto) {
  if (tp.hidden) return;
  const k = $('tipT')._h + ETQ_K + W + 'x' + H + tp._b;
  let larga = '';
  if (ETQ_K < 1 && !painelAberto) {
    if (k !== dicaChave) { dicaChave = k; if (dicaLarg) { dicaLarg = ''; tp.classList.remove('estreita', 'baixa', 'direita'); tp.style.maxWidth = ''; } dicaFundo = parseFloat(getComputedStyle(tp).bottom); dicaAlt = tp.offsetHeight + dicaFundo; }
    const passo = [CHIP_EXP, CHIP_REC, CHIPS[0]].filter(c => c._u && c._v);
    V.set(0.35, 0, 7.2).project(cam); const xe = (V.x + 1) / 2 * W, chao = (1 - V.y) / 2 * H + (passo.length ? 38 : 8);
    if (xe > 0 && xe < W && chao > H - dicaAlt) {
      const livre = Math.floor(Math.min(xe, ...PLACAS.map(p => p._v ? p._x : W), ...passo.map(c => c._px - c.inn.offsetWidth / 2)) - 16);
      // sem espaço ao lado: desce para a beirada da tela; se ainda encostar, vai para o canto de baixo à direita
      const alt = dicaAlt - dicaFundo, F = PLACA_FOR;
      let ini = Math.max(8, ...PLACAS.map(p => p._v ? p._x + p._w : 0), ...passo.map(c => c._px + c.inn.offsetWidth / 2)) + 10;
      if (F._v && F._py > H - dicaAlt - 14 && F._px + F._w > ini) ini = F._px + F._w + 10;
      const dir = Math.floor(W - 8 - ini);
      if (livre < 150) larga = H - 8 - alt >= chao ? 'baixa' : dir >= 130 ? 'D' + Math.min(dir, 374) : livre >= 120 ? livre + 'px' : ''; else larga = Math.min(livre, 400) + 'px';
    }
  }
  if (larga !== dicaLarg) { dicaLarg = larga; const b = larga === 'baixa', d = larga[0] === 'D'; tp.classList.toggle('estreita', !!larga && !b && !d); tp.classList.toggle('baixa', b); tp.classList.toggle('direita', d); tp.style.maxWidth = b ? '' : d ? larga.slice(1) + 'px' : larga; }
}

const LADO = matchMedia('(max-height:500px) and (min-width:501px) and (orientation:landscape)');
// ---------- o relógio do jogo ----------
// VELOC: 1 ou 2 (js/velocidade.js). logica(dt) recebe o tempo do jogo; dt / VELOC é o tempo de verdade.
let VELOC = 1;
let ANDANDO = 0, SOMBRA_LONGE = null, tSombra = 0, solAnt = '';
let ultMeta = 0, antes = performance.now(), proxSuper = 45, proxCliente = 2, proxCarro = 1, ultPainel = 0, giroGuindaste = 0;
function logica(dt) {
  for (let i = 0; i < S.n; i++) { const f = ativo(S.set[i]) ? 2 : 1; ADV[i].forEach(a => a.upd(dt * f)); }
  const fp = ativo(S.prot) ? 2 : 1; EST.forEach(e => e.upd(dt * fp));
  const ff = ativo(S.forum) ? 2 : 1; COR.forEach(e => e.upd(dt * ff));
  COORD.set.forEach(c => c && c.p.pose('sentado', dt));
  if (COORD.prot) COORD.prot.p.pose('sentado', dt);
  if (COORD.forum) COORD.forum.p.pose('parado', dt);
  REC_P.forEach(p => p.pose('parado', dt));
  OPER.forEach(p => p.pose('martelar', dt));
  if (OPER.length && Math.random() < dt * 2.4) { const o = OPER[Math.floor(Math.random() * OPER.length)].g.position; FX.poeira(o.x, o.y + 0.4, o.z); }
  if (COORD.sg) COORD.sg.p.pose('parado', dt);
  for (const k in STAR_P) STAR_P[k].p.pose('parado', dt);
  // de longe, quem está parado vira estátua (bem mais leve); de perto, todos se mexem
  const lod = CAM.d > 24, longe = CAM.d > 40;
  const sentado = a => a.st === 'idle' || a.st === 'work' || a.st === 'walkV';
  ANDANDO = 0; for (let i = 0; i < S.n; i++) ADV[i].forEach(a => { if (!sentado(a)) ANDANDO++; a.p.estatua(lod && sentado(a)); a.p.sombra(!longe && !sentado(a)); a.p.meio(lod && !sentado(a)); });
  EST.forEach(e => { e.p.sombra(!longe && e.st !== 'casa'); e.p.meio(lod && e.st !== 'casa'); }); COR.forEach(e => { e.p.sombra(!longe && e.st !== 'casa'); e.p.meio(lod && e.st !== 'casa'); }); CLI.forEach(c => { c.p.sombra(!longe); c.p.meio(lod); });
  CARROS.forEach(c => { c.g.children[0].castShadow = !longe; });
  COORD.set.forEach(c => c && c.p.estatua(lod));
  [COORD.prot, COORD.forum, COORD.sg].forEach(c => c && c.p.estatua(lod));
  REC_P.forEach(p => p.estatua(lod));
  for (const k in STAR_P) STAR_P[k].p.estatua(lod);
  EST.forEach(e => e.p.estatua(lod && e.st === 'casa' && e.ag.livre()));
  COR.forEach(e => e.p.estatua(lod && e.st === 'casa' && e.ag.livre()));
  const vj = velJul();
  // 2.0: no máximo SENT_PASSO sentenças por passo; as outras saem nos passos seguintes (sem travadinha)
  let ns = 0;
  for (let k = S.jul.length - 1; k >= 0; k--) { const l = S.jul[k]; l.rest -= dt * vj; if (l.rest <= 0 && ns < SENT_PASSO) { ns++; S.jul.splice(k, 1); sentenca(l.v); } }
  rodarRec(dt);
  avancarTut();
  checarObra(true); animarNevoa(dt); animarNasc(dt);
  if (S.obra) { obraAndar(S.obra.i, obraFrac()); giroGuindaste += dt; if (OBRA.braco) OBRA.braco.rotation.y = Math.sin(giroGuindaste * 0.25) * 0.9; }
  // clientes chegando
  proxCliente -= dt;
  // 1.2: o cliente comum vem de carro e precisa de vaga no estacionamento (js/estacionamento.js)
  if (window.ESTAC) { if (proxCliente <= 0 && ESTAC.chegar()) proxCliente = intervaloCli(S.rec.lvl); ESTAC.tick(dt); }
  else if (proxCliente <= 0 && CLI.length < 2 + 2 * Math.max(1, nRecep(S.rec.lvl))) { CLI.push(new Cliente(false)); proxCliente = intervaloCli(S.rec.lvl); }
  proxSuper -= dt;
  if (proxSuper <= 0 && S.tut >= 3 && !S.superCli && !CLI.some(c => c.vip)) { CLI.push(new Cliente(true)); proxSuper = (90 + Math.random() * 120) / fatorSuper(S.rec.lvl); }
  for (let k = CLI.length - 1; k >= 0; k--) { CLI[k].upd(dt); if (CLI[k].fim) { CLI[k].remover(); CLI.splice(k, 1); } }
  // carros param na faixa quando tem alguém atravessando
  const naRua = a => naFaixa(a.ag.x, a.ag.z);
  const gente = COR.some(naRua) || ADV[0].some(naRua) || CLI.some(naRua);
  proxCarro -= dt;
  if (proxCarro <= 0 && CARROS.length < 5) { CARROS.push(new Carro()); proxCarro = 2.5 + Math.random() * 4; }
  for (let k = CARROS.length - 1; k >= 0; k--) if (!CARROS[k].upd(dt, gente)) { cena.remove(CARROS[k].g); CARROS.splice(k, 1); }
  rodarEvento(dt / VELOC); VIAGEM.tick(dt, dt / VELOC); if (PAIS().tick) PAIS().tick(dt); // 2.9: o que anda só nesse país
  // conselho do mentor de tempos em tempos
  if (S.tut >= 9) { proxConselho -= dt / VELOC; if (proxConselho <= 0) { proxConselho = 300; if (Date.now() > avisoAte && Date.now() > falaAte) fala('Dica do Dr. Otávio: ' + CONSELHOS[conselhoI++ % CONSELHOS.length], 9000); } }
  // portas de vidro da entrada abrem quando alguém chega perto
  const perto = a => Math.abs(a.ag.x - PORTA_X) < 1.3 && Math.abs(a.ag.z - 7.1) < 1.6 && a.ag.y < 0.5;
  FX.porta(CLI.some(perto) || COR.some(perto) || ADV[0].some(perto), dt);
  for (let k = POPS.length - 1; k >= 0; k--) { const o = POPS[k]; o.t += dt / VELOC; o.y += dt / VELOC * 0.7; o.el.style.opacity = Math.max(0, 1 - o.t / 1.6) * (o.el.classList.contains('urg') || etqA < 0 ? 1 : etqA); if (o.t > 1.6) { o.el.remove(); POPS.splice(k, 1); } }
}
function quadro(agora) {
  // 2.9: economia de bateria (ou menu e janela na frente): 30 quadros por segundo; o tempo pulado entra no próximo
  if (LEVE.pular(agora, antes, PTR.size || irAlvo || Math.abs(CAM.vx) + Math.abs(CAM.vy) > 0.05)) { requestAnimationFrame(quadro); return; }
  LEVE.medir(agora);
  let dt = Math.max(0, (agora - antes) / 1000); antes = agora; // 2.9: o tempo do jogo nunca anda para trás
  // 2.0: o tempo parado conta. Mais de 10 s: ganho com o jogo fechado (janela "Bem-vindo de volta").
  // De 1 a 10 s (antes descartado): o jogo anda esse tempo de verdade, em passos de 0,05 s.
  if (dt > 10) { offline(dt); dt = 0; }
  vivo = Date.now();
  VELOC = VELO.passo(dt, pausaRec());
  // 2.9: passos de 1/60 s com qualquer número de quadros por segundo: o escritório produz o mesmo em todo aparelho.
  // Pausa de mais de 1 s: passos de 0,05 s, como antes. Os bonecos só mexem o corpo no último passo.
  const tj = Math.min(dt, 10) * VELOC, np = tj <= 0 ? 0 : dt <= 1 ? Math.max(1, Math.round(tj * 60)) : Math.ceil(tj / 0.05);
  for (let k = 1; k <= np; k++) { LEVE.posar = k === np; logica(tj / np); }
  const fd = Math.min(dt, 0.1);
  if (irAlvo) { CAM.tx += (irAlvo.x - CAM.tx) * Math.min(1, dt * 3); CAM.ty += (irAlvo.y - CAM.ty) * Math.min(1, dt * 3); limitar(); if (Math.hypot(irAlvo.x - CAM.tx, irAlvo.y - CAM.ty) < 0.05) irAlvo = null; }
  else if (!PTR.size && (Math.abs(CAM.vx) + Math.abs(CAM.vy) > 0.05)) { CAM.tx += CAM.vx * fd; CAM.ty += CAM.vy * fd; CAM.vx *= Math.pow(0.04, fd); CAM.vy *= Math.pow(0.04, fd); limitar(); }
  posCam();
  solSegue(CAM.tx, CAM.ty - 2, CAM.d * 0.62);
  // de longe, a sombra é refeita só de vez em quando (ou quando a câmera anda): metade dos desenhos
  const longe = CAM.d > 40;
  if (longe !== SOMBRA_LONGE) { SOMBRA_LONGE = longe; render.shadowMap.autoUpdate = !longe; render.shadowMap.needsUpdate = true; }
  if (longe) { const k = sol.target.position.x + ',' + sol.target.position.y + ',' + sol.shadow.camera.right; tSombra -= fd; if (tSombra <= 0 || k !== solAnt) { solAnt = k; tSombra = 2; render.shadowMap.needsUpdate = true; } }
  // 2.5: o mapa segue a cidade do jogo salvo; 2.6: e o país (com fórum, bandeira e preços das placas)
  const mp = VIAGEM.mapa(); if (CENARIO.filial !== mp) { CENARIO.trocar(mp); VIAGEM.vestir(); if (window.ESTAC) ESTAC.precos(); render.shadowMap.needsUpdate = true; }
  FX.upd(fd, S.n, fd * VELOC); GLOBAL.telhado(fd);
  LEVE.ver(cam, !longe && QUAL.sombra > 0);
  render.render(cena, cam);
  if (LEVE.etiquetas(agora, CAM.tx + '|' + CAM.ty + '|' + CAM.d + '|' + W + 'x' + H + '|' + OV.childElementCount, etqA > 0 || POPS.length)) { etqZoom(); etiquetas(); hud(); VIAGEM.pilula(); }
  if (agora - ultPainel > 250) { ultPainel = agora; painel(); }
  if (agora - ultMeta > 1000) { ultMeta = agora; checarMetas(true); if (window.HIST) HIST.tick(); CASOS.tick(); GLOBAL.tick(); if (S.volta) mostrarVolta(); explicarFilial(); }
  requestAnimationFrame(quadro);
}

// notas de atualização: as versões que o jogador ainda não viu, juntas, com a soma dos prêmios
// 3.2: a nota do recomeço não paga por aqui; e, se o recomeço ficou para depois, as notas param na 3.1
const versaoNotas = () => chave === SAVE ? VERSAO_JOGO : '3.1';
function notasNovas() { return NOTAS.filter(n => !n.recomeco && cmpVersao(n.v, S.notas || '0') > 0 && cmpVersao(n.v, versaoNotas()) <= 0); }
function mostrarNotas(depois) {
  const lista = notasNovas();
  if (!lista.length) { if (S.notas !== versaoNotas()) { S.notas = versaoNotas(); salvar(); } return depois(); }
  const total = lista.reduce((a, n) => a + n.premio, 0);
  const html = lista.map(n => `<h3 class="sub">Versão ${n.v}: ${esc(n.titulo)}</h3><ul class="notas">${n.itens.map(i => '<li>' + esc(i) + '</li>').join('')}</ul>`).join('');
  janela(lista.length > 1 ? 'O que entrou nas versões ' + lista.slice(0, -1).map(n => n.v).join(', ') + ' e ' + lista[lista.length - 1].v : 'Novidades da versão ' + lista[0].v,
    `${html}<p class="nt">Presente pela atualização${lista.length > 1 ? ' (as versões que faltavam, somadas)' : ''}:</p><div class="big">${ICO.diam} ${fmtD(total)}</div>`,
    [['Receber ' + fmtD(total) + ' diamantes', 'ok', () => {
      S.diam += total; S.notas = versaoNotas(); salvar();
      SOM.diamante(); faixa('Presente da versão ' + VERSAO_JOGO, '+' + fmtD(total) + ' diamantes'); cacheP = '';
      setTimeout(depois, 350);
    }]], true);
}
// 3.2: o aviso do recomeço. Os diamantes já entraram junto com o recomeço: fechar pelo X, pelo botão ou recarregar dá no mesmo.
function avisoRecomeco(depois) {
  const a = S.aviso32; if (!a) return depois(false);
  const ns = STARS.filter(x => st(x.k)).length + (S.superG ? 1 : 0), tem = a.diam > 0 ? [`${fmtD(a.diam)} diamante${a.diam === 1 ? '' : 's'}`] : [];
  if (ns) tem.push(ns === 1 ? '1 Super Gerente' : ns + ' Super\u00a0Gerentes');
  if (S.vip > Date.now()) tem.push('o Passe VIP');
  tem.push('as conquistas já ganhas');
  janela('O jogo recomeçou!', `<button type="button" class="fx rcx" aria-label="Fechar"></button><p>Todos os escritórios voltaram ao começo, para todo mundo ter uma experiência melhor.</p><p>Continuam com você: <b>${tem.join(', ').replace(/, ([^,]*)$/, ' e $1')}</b>.</p><p class="nt">Presente para você:</p><div class="big">${ICO.diam} ${fmtD(RECOMECO.diam)}</div>${a.extra ? `<p class="nt">E mais ${fmtD(a.extra)} de prêmios que você ainda não tinha recebido.</p>` : ''}<p class="nt">Já está tudo na sua conta.</p>`,
    [['Começar', 'ok', () => {
      delete S.aviso32; salvar();
      SOM.diamante(); faixa('Presente do recomeço', '+' + fmtD(RECOMECO.diam + a.extra) + ' diamantes'); cacheP = '';
      setTimeout(() => depois(true), 350);
    }]], true);
  $('dB').querySelector('.rcx').onclick = () => $('dBtns').querySelector('.ok').click();
}
let offlineSeg = 0, jogando = false, vivo = Date.now();
// o que acontece ao tocar em Jogar no menu: notas novas, ganho com o jogo fechado, história do mentor
function aoJogar() {
  jogando = true;
  avisoRecomeco(recomecou => mostrarNotas(() => {
    if (window.HIST) HIST.ligar();
    if (S.migrado) {
      const m = S.migrado;
      mentorJanela('Novidade: o escritório virou um prédio!', `<p>Nesta versão o escritório começa pequeno, só com a recepção e a sua sala, e ganha um andar a cada etapa. Por isso o jogo recomeça do zero.</p><p>Você <b>manteve</b>: ${fmtD(m.diam)} diamantes${m.stars ? ', ' + m.stars + ' Super Gerente' + (m.stars > 1 ? 's' : '') : ''}${S.vip > Date.now() ? ', o Passe VIP' : ''} e as conquistas já ganhas. Uma cópia do jogo antigo ficou guardada no aparelho.</p>`, [['Conhecer o mentor', 'ok', abertura]], true);
      delete S.migrado; salvar();
    } else if (!S.nome || recomecou) { delete S.fora; abertura(); }
    else { const f = S.fora || 0; delete S.fora; offline(f); mostrarVolta(); }
  }));
}
function iniciar(d) {
  S = carregar(d && d.r32 ? d : null); // 3.2: retrato de versão anterior não passa por cima do recomeço
  document.querySelectorAll('.buy button').forEach(x => x.setAttribute('aria-pressed', x.dataset.b === S.buy));
  tamanho();
  new ResizeObserver(tamanho).observe(cv);
  checarObra(false);
  syncAgentes();
  aplicarNomes();
  enquadrar();
  checarMetas(false); auraN = -1;
  // as janelas (notas, ganho offline, mentor) esperam o jogador tocar em Jogar no menu
  offlineSeg = (Date.now() - (S.last || Date.now())) / 1000;
  // 2.0: o tempo fora fica guardado no save até o Jogar (se o app fechar no menu, não se perde)
  if (offlineSeg > 0 && S.nome) S.fora = (S.fora || 0) + offlineSeg;
  window.claude?.hot?.snapshot?.(() => retrato());
  setInterval(salvar, 5000);
  addEventListener('pagehide', salvar);
  document.addEventListener('visibilitychange', () => { if (document.hidden) salvar(); });
  $('carregando').remove();
  antes = performance.now();
  requestAnimationFrame(quadro);
}
// o menu (js/menu.js) usa estas funções
window.JOGO = { espalharRecesso: () => espalharRecesso(), jogar: aoJogar, salvar, somBotao, clicar: id => acao({ target: $(id) }) };
// o modo história (js/historia.js) usa estas
const chipDe = k => !k ? null : k.startsWith('sala') ? CHIPS[+k.slice(4)] : { forum: CHIP_FOR, recep: CHIP_REC, prot: CHIP_EXP, obra: CHIP_OBRA, stars: CHIP_COB, est: window.ESTAC && ESTAC.chip }[k] || null;
Object.assign(window.JOGO, {
  S: () => S, janela, nomeAdv, aplicarNomes, selecionar, tocarSala, fala, aviso, faixa, maleta, multG, cache: () => { cacheP = ''; },
  ganhar: (v, de) => { ganhar(v, COFRE.x, COFRE.y + 0.8, COFRE.z, de); FX.moedas(7.75, 3, 5, v); },
  confete: () => { FX.confete(9, 3, 60); FX.confete(14.5, 3, 30); },
  ir: (onde, i) => onde === 'juizado' ? irJuizado() : onde === 'rec' ? irRec() : onde === 'forum' ? irForum() : onde === 'exp' ? irPara(3, 2.5)
    : onde === 'est' ? (window.ESTAC && ESTAC.irEst()) : onde === 'rua' ? irPara(17, 2.5) : onde === 'predio' ? enquadrar(true) : onde === 'perto' ? enquadrar() : onde === 'cob' ? irPara(9, yCob() + 1.5) : onde === 'andar' ? (i ? irPara(9, yA(i) + 1.5) : irJuizado()) : null
});
VIAGEM.ligar({ S: () => S, selecionar, aviso, faixa, janela, pop, viajar, carros: () => CARROS }); // 2.6
GLOBAL.ligar({ S: () => S, selecionar, aviso, faixa, janela, ritmoDe, telaLivre, ganhar: (v, de) => { window.JOGO.ganhar(v, de); ganhos.pop(); } }); // 3.0: o relatório do diretor não entra na média do "faturando"
// para testes no navegador: abrir com ?dev
if (/[?&]dev/.test(location.search)) window.DEV = { CAM, irPara, S: () => S, FX, selecionar, ADV, faixa, pop, render, enquadrar, syncAgentes, salvar, EST, COR, fala, quadro, ritmoSetor, ritmoProt, ritmoForum, podeObra, viajar, offline, consulta, CLI, CARROS };
// o estacionamento (js/estacionamento.js) usa estas
if (window.ESTAC) ESTAC.ligar({
  S: () => S, selecionar, aviso, faixa, salvar, irPara, pop, nRecep: () => nRecep(S.rec.lvl),
  pedestre: de => { if (CLI.length >= 2 + 2 * Math.max(1, nRecep(S.rec.lvl))) return false; CLI.push(new Cliente(false, de)); return true; },
  consulta: () => { if (S.tut >= 3) ganhar(consulta(S.rec.lvl), 8.9, 2.2, 3.6, 'consulta de cliente'); }
});
window.claude?.hot?.ready ? window.claude.hot.ready(iniciar) : iniciar(window.claude?.hot?.data ?? null);
}
