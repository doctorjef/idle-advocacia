// Idle Advocacia — dados, fórmulas e utilidades
// Tudo que é número de balanceamento fica aqui, para ajustar sem mexer no resto.

// Versão 0.8: cada área do direito é um andar do prédio (o Juizado fica no térreo, ao lado da recepção).
// piso = madeira do chão, tapete, parede = cor da parede do fundo, cad = couro da cadeira do coordenador
const SETORES = [
  { n: 'Juizado Cível',         u: 0,    b: 5,     c: 5,     cy: 3,  piso: 0xc9a27a, tapete: 0x7a3040, parede: 0xe9e4da, cad: 0x6b2a36 },
  { n: 'Direito do Consumidor', u: 2e3,  b: 25,    c: 50,    cy: 4,  piso: 0xb89470, tapete: 0x2f4f72, parede: 0xe3e7ea, cad: 0x24405e },
  { n: 'Trabalhista',           u: 5e4,  b: 600,   c: 1.5e3, cy: 5,  piso: 0xc7a684, tapete: 0x5a4a72, parede: 0xe8e2ea, cad: 0x4a3a62 },
  { n: 'Previdenciário',        u: 1e6,  b: 2e4,   c: 5e4,   cy: 6,  piso: 0xa98767, tapete: 0x2f6a5e, parede: 0xe2ebe6, cad: 0x1f5248 },
  { n: 'Família e Sucessões',   u: 4e7,  b: 8e5,   c: 2e6,   cy: 7,  piso: 0xbf9a76, tapete: 0x8a5038, parede: 0xefe6dc, cad: 0x7a4430 },
  { n: 'Empresarial',           u: 2e9,  b: 4e7,   c: 1e8,   cy: 8,  piso: 0x8f7257, tapete: 0x2c3a50, parede: 0xdfe2e6, cad: 0x1c1f24 },
  { n: 'Tributário',            u: 1e11, b: 2e9,   c: 5e9,   cy: 9,  piso: 0xb39274, tapete: 0x6a5e2e, parede: 0xeae6d6, cad: 0x5a4a1e },
  { n: 'Tribunais Superiores',  u: 6e12, b: 1.2e11,c: 3e11,  cy: 10, piso: 0x7e6248, tapete: 0x6a1c30, parede: 0xe6e0d6, cad: 0x3a0f1a }
];
const ANDAR_NOME = i => i === 0 ? 'Térreo' : i + 'º andar';
const R_SET = 1.12, R_LOG = 1.14;
// [nível, cargo, multiplicador do valor da peça]
const CARREIRA = [[0, 'Júnior', 1], [25, 'Pleno', 2], [50, 'Sênior', 4], [100, 'Sócio', 12], [200, 'Sócio-diretor', 30], [300, 'Sócio-fundador', 80], [400, 'Jurista renomado', 200], [500, 'Lenda do Direito', 600]];
const TERNOS = [0x8b97a5, 0x2f5d9a, 0x30363f, 0x7d1d35, 0x161616, 0x4a2f6b, 0x0f4a3a, 0xc9a227];
// MODO DE TESTE: mostra os botões de teste (ex.: começar um evento agora). Desligar (false) antes de lançar o jogo.
// Desde 21/12/2026 o jogo começa com 0 diamantes, mesmo em teste. DIAM_TESTE serve só para tirar, uma vez,
// os 9.999.999 diamantes de teste dos jogos salvos antes disso.
const MODO_TESTE = true, DIAM_TESTE = 9999999;
// filiais (recomeço com bônus): cada cidade nova dobra tudo; cada estrela de reputação dá +10%
const CIDADES = ['Seu primeiro escritório', 'Filial Curitiba', 'Filial Florianópolis', 'Filial Porto Alegre', 'Filial São Paulo', 'Filial Rio de Janeiro', 'Filial Belo Horizonte', 'Filial Brasília', 'Filial Salvador', 'Filial Recife', 'Filial Manaus'];
const cidade = f => CIDADES[f] || 'Filial nº ' + f;
// Super Gerentes: pagos com diamantes, ficam para sempre (passam para as filiais), nível 1 a 10
const STAR_MAX = 10;
const STARS = [
  { k: 'honor', nome: 'Dr. Augusto Leal', cargo: 'Sócio de Honorários', c: 500, cor: 0x161616, d: n => `Tudo o que o escritório fatura vale ${n + 1}×.` },
  { k: 'prazo', nome: 'Dra. Helena Prado', cargo: 'Mestra dos Prazos', c: 200, cor: 0x7d1d35, d: n => `Petições ${NF2.format(1 + 0.25 * n)}× mais rápidas.` },
  { k: 'logi', nome: 'Dra. Bia Correia', cargo: 'Rainha da Logística', c: 300, cor: 0x2f5d9a, d: n => `Estagiários e correspondentes levam ${n + 1}× mais e andam ${10 * n}% mais rápido.` },
  { k: 'jul', nome: 'Dr. Ítalo Moura', cargo: 'Julgamento Expresso', c: 250, cor: 0x30363f, d: n => `Julgamentos ${NF1.format(1 + 0.5 * n)}× mais rápidos.` },
  { k: 'capt', nome: 'Dra. Sofia Lins', cargo: 'Captadora de Clientes', c: 400, cor: 0x4a2f6b, d: n => `Super clientes ${NF1.format(1 + 0.5 * n)}× mais frequentes, valendo até ×${10 + 2 * n}.` },
  { k: 'plant', nome: 'Dr. Renato Dias', cargo: 'Plantão 24 horas', c: 350, cor: 0x0f4a3a, d: n => `Com o jogo fechado: conta até ${Math.min(24, 2 * (n + 1))} h e rende ${NF1.format(1 + 0.2 * n)}×.` },
  { k: 'ouro', nome: 'Dra. Vera Brilhante', cargo: 'Caçadora de Diamantes', c: 600, cor: 0x2a8fb8, d: n => `1 diamante a cada ${Math.max(4, 20 - 2 * n)} sentenças.` },
  { k: 'poder', nome: 'Dr. Caio Ramos', cargo: 'Estrategista', c: 300, cor: 0x8a5a3a, d: n => `Poderes dos coordenadores duram ${NF1.format(1 + 0.2 * n)}× e recarregam ${6 * n}% mais rápido.` }
];
// preço de cada nível (igual para os 8): 350, 450, 500 e depois +50 por nível (850 no nível 10)
const custoStar = (s, n) => n === 0 ? 350 : n === 1 ? 450 : 500 + 50 * (n - 2);
const PROT = { c: 10, cap: 15, hire: 50 };
const FORUM = { c: 15, cap: 20, hire: 90 };
const PODER_MS = 30000, RECARGA_MS = 180000, TETO_OFF = 2 * 3600;
const VEL_ADV = 2.4, VEL_PE = 2.2, VEL_ELEV = 4.5; // andar no escritório, ir a pé ao fórum, elevador (m/s)
const PELES = [0xf1c9a5, 0xd9a57b, 0xa8714a, 0x7a4a2c, 0xe8b894];
const CABELOS = [0x2b1d14, 0x111111, 0x6b4423, 0xb98a4b, 0x555555];

const carreira = L => {
  let k = 0;
  for (let j = 0; j < CARREIRA.length; j++) if (L >= CARREIRA[j][0]) k = j;
  const c = CARREIRA[k];
  return { i: k, nome: c[1], mult: c[2], prox: CARREIRA[k + 1] };
};
const nAdv = L => 1 + (L >= 10) + (L >= 25) + (L >= 50);
const proxAdv = L => [10, 25, 50].find(x => x > L);
const valorPeca = (i, L) => SETORES[i].b * L * carreira(L).mult;
const prazo = (i, L) => SETORES[i].cy * Math.max(0.35, Math.pow(0.985, L - 1));
const nTrab = L => 1 + (L >= 10) + (L >= 30) + (L >= 60) + (L >= 100);
const proxTrab = L => [10, 30, 60, 100].find(x => x > L);
const capProt = L => PROT.cap * L * Math.pow(1.09, L - 1);
const capForum = L => FORUM.cap * L * Math.pow(1.09, L - 1);
const velTrab = L => 2.4 * (1 + Math.min(L, 100) * 0.01);
const custoN = (c0, r, L, n) => c0 * Math.pow(r, L - 1) * (Math.pow(r, n) - 1) / (r - 1);
const maxN = (c0, r, L, cash) => Math.max(1, Math.floor(Math.log(cash * (r - 1) / (c0 * Math.pow(r, L - 1)) + 1) / Math.log(r)));
const precoCoord = i => i === 0 ? 30 : SETORES[i].u * 0.5;
// tempo de obra de cada sala nova, em segundos (a 1ª já vem pronta)
// prazo de julgamento no fórum, em segundos (o Passe VIP e o Super Gerente encurtam)
const JUL_SEG = 15;
const OBRA_SEG = [0, 60, 300, 900, 1800, 3600, 7200, 14400];
// a obra do próximo andar aparece quando a área de cima tem a 4ª mesa (nível 50) e a Expedição já existe
const NIVEL_4MESA = 50;

// números em português (mil, mi, bi...)
const SUF = ['', '\u00a0mil', '\u00a0mi', '\u00a0bi', '\u00a0tri', '\u00a0quatri', '\u00a0quint', '\u00a0sext', '\u00a0sept', '\u00a0oct', '\u00a0non', '\u00a0dec'];
const NF1 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const NF2 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
function fmt(x) {
  if (!isFinite(x)) return '∞';
  if (x < 1000) return x < 10 ? NF1.format(x) : NF2.format(Math.floor(x));
  let i = 0;
  while (x >= 1000 && i < SUF.length - 1) { x /= 1000; i++; }
  return NF2.format(x) + SUF[i];
}
const R = x => 'R$\u00a0' + fmt(x);
const seg = s => NF2.format(s) + 's';
const seg1 = s => NF1.format(s) + 's';
const relogio = s => { s = Math.max(0, Math.ceil(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
const fmtT = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} h ${m} min` : m ? `${m} min` : `${s} s`; };

// geometrias e materiais reaproveitados (deixa o jogo leve no celular)
const GEO = {}, MATS = {};
const geo = (k, f) => GEO[k] || (GEO[k] = f());
const mat = c => MATS[c] || (MATS[c] = new THREE.MeshLambertMaterial({ color: new THREE.Color(c).convertSRGBToLinear() }));
const comprimento = pts => { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z); return s; };

// ---------- eventos de tempo limitado (começam sozinhos durante o jogo) ----------
// 1 evento de 5 minutos a cada 20 minutos de jogo (o tempo com o jogo fechado não conta)
const EV_SEG = 300, EV_PAUSA = 900, EV_PRIMEIRO = 180;
const EVENTOS = [
  { k: 'conc', n: 'Semana da Conciliação', ic: '🤝', cor: '#2f9e6a', tx: '#fff', cor3: 0x4fe09a, curto: 'tudo 2×', d: 'Tudo o que o escritório fatura vale 2×.' },
  { k: 'inss', n: 'Mutirão do INSS', ic: '📑', cor: '#2f78c0', tx: '#fff', cor3: 0x5ab8ff, curto: 'sala 5×', d: 'A sala Previdenciária fatura 5×. Antes de ela abrir, o mutirão vale para a sua sala mais nova.' },
  { k: 'plant', n: 'Plantão Judiciário', ic: '⚖️', cor: '#7a4fc0', tx: '#fff', cor3: 0xb07dff, curto: 'julgamentos 3×', d: 'Os juízes julgam 3× mais rápido.' },
  { k: 'cli', n: 'Dia do Cliente', ic: '🛎️', cor: '#e9a020', tx: '#3a2a00', cor3: 0xffc040, curto: 'super clientes', d: 'Super clientes chegam a toda hora.' }
];
// ---------- missões diárias: 1 fácil, 1 média e 1 difícil, novas à meia-noite ----------
const PREMIO_MIS = [5, 10, 20], BONUS_MIS = 15, NIVEL_MIS = ['Fácil', 'Média', 'Difícil'];
// ---------- conquistas (cada uma só se ganha uma vez) ----------
// g = o que conta: pet (petições), sent (sentenças), fat (faturamento total), salas, car (nível de uma sala),
// star (Super Gerentes), fil (filiais), ev (eventos), mis (missões cumpridas)
const CONQ = [
  { k: 'pet1', g: 'pet', a: 10, pr: 5, n: 'Primeira pilha', d: 'Faça 10 petições.' },
  { k: 'pet2', g: 'pet', a: 100, pr: 10, n: 'Peticionador', d: 'Faça 100 petições.' },
  { k: 'pet3', g: 'pet', a: 1e3, pr: 25, n: 'Máquina de petições', d: 'Faça 1.000 petições.' },
  { k: 'pet4', g: 'pet', a: 1e4, pr: 50, n: 'Lenda do protocolo', d: 'Faça 10.000 petições.' },
  { k: 'sen1', g: 'sent', a: 10, pr: 5, n: 'Primeiras vitórias', d: 'Ganhe 10 sentenças.' },
  { k: 'sen2', g: 'sent', a: 100, pr: 10, n: 'Causa ganha', d: 'Ganhe 100 sentenças.' },
  { k: 'sen3', g: 'sent', a: 1e3, pr: 25, n: 'Jurisprudência própria', d: 'Ganhe 1.000 sentenças.' },
  { k: 'sen4', g: 'sent', a: 1e4, pr: 60, n: 'Fábrica de precedentes', d: 'Ganhe 10.000 sentenças.' },
  { k: 'fat1', g: 'fat', a: 1e3, pr: 5, n: 'Primeiro mil', d: 'Fature R$ 1 mil no total.' },
  { k: 'fat2', g: 'fat', a: 1e6, pr: 10, n: 'Milionário', d: 'Fature R$ 1 milhão no total.' },
  { k: 'fat3', g: 'fat', a: 1e9, pr: 25, n: 'Bilionário', d: 'Fature R$ 1 bilhão no total.' },
  { k: 'fat4', g: 'fat', a: 1e12, pr: 50, n: 'Trilionário', d: 'Fature R$ 1 trilhão no total.' },
  { k: 'fat5', g: 'fat', a: 1e15, pr: 100, n: 'Quatrilionário', d: 'Fature R$ 1 quatrilhão no total.' },
  { k: 'sal1', g: 'salas', a: 2, pr: 5, n: 'Primeiro andar', d: 'Construa o 1º andar do prédio.' },
  { k: 'sal2', g: 'salas', a: 4, pr: 15, n: 'Prédio crescendo', d: 'Tenha 4 áreas do direito (até o 3º andar).' },
  { k: 'sal3', g: 'salas', a: 8, pr: 50, n: 'Arranha-céu', d: 'Construa os 7 andares: as 8 áreas do direito.' },
  { k: 'car1', g: 'car', a: 25, pr: 5, n: 'Advogado pleno', d: 'Leve uma sala ao nível 25 (Pleno).' },
  { k: 'car2', g: 'car', a: 100, pr: 20, n: 'Sócio da casa', d: 'Leve uma sala ao nível 100 (Sócio).' },
  { k: 'car3', g: 'car', a: 500, pr: 100, n: 'Lenda do Direito', d: 'Leve uma sala ao nível 500.' },
  { k: 'sta1', g: 'star', a: 1, pr: 10, n: 'Primeiro Super Gerente', d: 'Contrate 1 Super Gerente.' },
  { k: 'sta2', g: 'star', a: 8, pr: 60, n: 'Time dos sonhos', d: 'Contrate os 8 Super Gerentes.' },
  { k: 'fil1', g: 'fil', a: 1, pr: 25, n: 'Primeira filial', d: 'Abra 1 filial.' },
  { k: 'fil2', g: 'fil', a: 3, pr: 60, n: 'Rede de escritórios', d: 'Abra 3 filiais.' },
  { k: 'evt1', g: 'ev', a: 1, pr: 5, n: 'Primeiro evento', d: 'Aproveite 1 evento até o fim.' },
  { k: 'evt2', g: 'ev', a: 10, pr: 25, n: 'Figurinha carimbada', d: 'Aproveite 10 eventos até o fim.' },
  { k: 'mis1', g: 'mis', a: 10, pr: 20, n: 'Disciplina diária', d: 'Cumpra 10 missões diárias.' }
];
// ---------- outros ganhos de diamantes ----------
// promoção de carreira numa área (Pleno, Sênior, Sócio…), +1 a cada 10 níveis de área, andar novo pronto e evento até o fim
const PREMIO_CAR = [0, 5, 10, 20, 30, 50, 75, 100], DIAM_10NIV = 1, PREMIO_SALA = 10, PREMIO_EV = 20;
// ---------- recepção: níveis (com novidades que aparecem no 3D) e itens comprados com honorários ----------
// Versão 0.8: o escritório começa só com a recepção e a sala do advogado. Os níveis da recepção liberam as contratações.
const RECEP_C = 8;
const REC_FORUM = 5, REC_BALCAO = 10, REC_EXP = 20;
// [nível, novidade, diamantes de prêmio]
const RECEP_MARCOS = [[5, '1º correspondente', 5], [10, 'Balcão e 1ª recepcionista', 10], [20, 'Expedição e 1º estagiário', 15], [25, 'Sala de espera', 15], [50, '2ª recepcionista', 25], [100, '3ª recepcionista', 40], [200, 'Balcão de mármore', 60]];
const RECEP_ITENS = [
  { k: 'cafe', n: 'Máquina de café', d: 'Clientes mais felizes: cada consulta rende 50% a mais.', c: 2e3 },
  { k: 'totem', n: 'Totem de senhas', d: 'Atendimento organizado: chegam 30% mais clientes.', c: 1.5e4 },
  { k: 'tv', n: 'TV com propaganda', d: 'Super clientes chegam 50% mais vezes.', c: 1e5 },
  { k: 'aqua', n: 'Aquário', d: 'Ambiente de luxo: cada consulta rende 2×.', c: 8e5 },
  { k: 'letr', n: 'Letreiro luminoso', d: 'O escritório aparece de longe: super clientes valem até ×5 a mais.', c: 6e6 },
  { k: 'out', n: 'Painel na avenida', d: 'Propaganda na rua: super clientes chegam 2× mais vezes.', c: 5e7 },
  { k: 'torre', n: 'Fachada de granito', d: 'O prédio ganha fachada de granito e vidro espelhado: tudo o que o escritório fatura vale 1,5×.', c: 1e9 }
];
