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
// 3.3: botões "Adicionar diamantes (teste)" da Loja; só funcionam com o MODO_TESTE ligado (total em S.diamTeste)
const DIAM_ADD = [100, 1000, 10000];
// filiais (recomeço com bônus): ver RITMO, logo abaixo
const CIDADES = ['Seu primeiro escritório', 'Filial Curitiba', 'Filial Florianópolis', 'Filial Porto Alegre', 'Filial São Paulo', 'Filial Rio de Janeiro', 'Filial Belo Horizonte', 'Filial Brasília', 'Filial Salvador', 'Filial Recife', 'Filial Manaus', 'Filial Fortaleza', 'Filial Belém', 'Filial Goiânia', 'Filial São Luís', 'Filial Cuiabá'];
const cidade = f => PAIS().cidades[f] || 'Filial nº ' + f; // 2.6: do país em que o jogador está (js/paises.js)
// 2.3: ritmo das filiais, tudo num lugar só (decisão do Dr. Jeferson em 22/12/2026: "bem mais devagar").
// Antes: +10% por estrela sem freio, preços iguais aos da sede e 7 andares em qualquer cidade.
//   rep/pot: cada estrela rende cada vez menos (0,1 × estrelas elevado a 0,42: 50 estrelas dão +52%); dobra: cada cidade rende o dobro
//   preco: salas, recepção, Expedição, fórum, coordenadores e obras custam 6× mais a cada cidade
//   obra: a obra leva 3×, 5× e 7× o tempo da sede nas cidades 2, 3 e 4 (daí em diante fica em 7×)
//   areas: quantas áreas cabem em cada cidade (térreo + 4, 5, 6 e 7 andares)
const RITMO = { rep: 0.1, pot: 0.42, dobra: 2, preco: 6, obra: 2, areas: [5, 6, 7, 8] };
// 3.0: o escritório global, também num lugar só (js/global.js).
//   andar/pais: bônus mundial por andar construído em qualquer país, e a mais por país completo; cidadesBR: no Brasil contam as 4 primeiras
//   dirParte/dirTeto: o que o diretor guarda enquanto o jogador está em outro país (parte do faturamento, por no máximo tantos segundos)
//   obraTeto: nenhuma obra leva mais que isto (antes, os últimos andares levavam 14, 20 e até 28 horas)
const MUNDO = { andar: 0.01, pais: 0.05, cidadesBR: 4, dirParte: 0.5, dirTeto: 8 * 3600, obraTeto: 12 * 3600 };
let filialAgora = () => 0; // o js/jogo.js liga na cidade do jogo aberto
const bonusRep = rep => 1 + RITMO.rep * Math.pow(rep, RITMO.pot);
const precoCid = () => custoCid(filialAgora()); // 2.6: no Brasil, 6× por cidade; nos outros países, js/paises.js
const areasMax = f => daCidade(PAIS().areas || RITMO.areas, f);
const obraSeg = (i, f) => Math.min(MUNDO.obraTeto, OBRA_SEG[i] * (PAIS().obra ? daCidade(PAIS().obra, f) : 1 + RITMO.obra * Math.min(f, 3)));
const precoAndar = i => SETORES[i].u * precoCid();
// para abrir a próxima cidade: na sede, até o 3º andar (como na história); nas filiais, até o último andar liberado
const areasFilial = f => f === 0 && paisAgora() === 'br' ? 4 : areasMax(f);
// Super Gerentes: pagos com diamantes, ficam para sempre (passam para as filiais), nível 1 a 10
const STAR_MAX = 10;
const STARS = [
  { k: 'honor', nome: 'Dr. Augusto Leal', cargo: 'Sócio de Honorários', c: 500, cor: 0x161616, d: n => `Tudo o que o escritório fatura vale ${n + 1}×.` },
  { k: 'prazo', nome: 'Dra. Helena Prado', cargo: 'Mestra dos Prazos', c: 200, cor: 0x7d1d35, d: n => `Petições ${NF2.format(1 + 0.25 * n)}× mais rápidas, da mesa até a entrega: os advogados escrevem e andam mais rápido.` },
  { k: 'logi', nome: 'Dra. Bia Correia', cargo: 'Rainha da Logística', c: 300, cor: 0x2f5d9a, d: n => `Estagiários e correspondentes levam ${n + 1}× mais e andam ${10 * n}% mais rápido.` },
  { k: 'jul', nome: 'Dr. Ítalo Moura', cargo: 'Julgamento Expresso', c: 250, cor: 0x30363f, d: n => `Julgamentos ${NF1.format(1 + 0.5 * n)}× mais rápidos, e ${n < 10 ? 10 * n + '% das sentenças saem expressas e pagam' : 'toda sentença sai expressa e paga'} 3×.` },
  { k: 'capt', nome: 'Dra. Sofia Lins', cargo: 'Captadora de Clientes', c: 400, cor: 0x4a2f6b, d: n => `Super clientes ${NF1.format(1 + 0.5 * n)}× mais frequentes, valendo até ×${10 + 2 * n}. Cada um fecha um contrato e paga na hora ${15 + 10 * n} segundos do que o escritório fatura.` },
  { k: 'plant', nome: 'Dr. Renato Dias', cargo: 'Plantão 24 horas', c: 350, cor: 0x0f4a3a, d: n => `Com o jogo fechado: conta até ${Math.min(24, 2 * (n + 1))} h e rende ${NF1.format(1 + 0.2 * n)}×. No plantão (18h às 8h): +${3 * n}% de velocidade.` },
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
// 1.3 (estacionamento): salas, recepção, Expedição e fórum ficam 20% mais caros (PRECO_EXTRA)
const PRECO_EXTRA = 1.2;
const custoN = (c0, r, L, n) => precoCid() * PRECO_EXTRA * c0 * Math.pow(r, L - 1) * (Math.pow(r, n) - 1) / (r - 1);
const maxN = (c0, r, L, cash) => Math.max(1, Math.floor(Math.log(cash * (r - 1) / (precoCid() * PRECO_EXTRA * c0 * Math.pow(r, L - 1)) + 1) / Math.log(r)));
const precoCoord = i => (i === 0 ? 30 : SETORES[i].u * 0.5) * precoCid();
const precoExp = () => PROT.hire * precoCid(), precoFor = () => FORUM.hire * precoCid();
// tempo de obra de cada sala nova, em segundos (a 1ª já vem pronta)
// prazo de julgamento no fórum, em segundos (o Passe VIP e o Super Gerente encurtam)
const JUL_SEG = 15;
const OBRA_SEG = [0, 60, 300, 900, 1800, 3600, 7200, 14400];
// a obra do próximo andar aparece quando a área de cima tem a 4ª mesa (nível 50) e a Expedição já existe
const NIVEL_4MESA = 50;

// números em português (mil, mi, bi...)
const SUF = ['', '\u00a0mil', '\u00a0mi', '\u00a0bi', '\u00a0tri', '\u00a0quatri', '\u00a0quint', '\u00a0sext', '\u00a0sept', '\u00a0oct', '\u00a0non', '\u00a0dec'];
// 2.0: depois de "dec" (10^33) vêm os nomes em português até vigintilhão (10^63) e, daí em diante,
// as letras aa, ab, ac... (como nos jogos do gênero), até o maior número que o aparelho guarda (10^308)
SUF.push(...['undec', 'duodec', 'tredec', 'quatordec', 'quindec', 'sexdec', 'septendec', 'octodec', 'novendec', 'vigint'].map(n => '\u00a0' + n));
for (let i = 0; SUF.length < 103; i++) SUF.push('\u00a0' + String.fromCharCode(97 + Math.floor(i / 26)) + String.fromCharCode(97 + i % 26));
const NF1 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const NF2 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
function fmt(x) {
  if (!isFinite(x)) return '∞';
  if (x < 1000) return x < 10 ? NF1.format(x) : NF2.format(Math.floor(x));
  let i = 0;
  while (x >= 999.995 && i < SUF.length - 1) { x /= 1000; i++; } // 2.9: 999,995 e não 1000, para nunca sair “1.000 mi” no lugar de “1 bi”
  return NF2.format(x) + SUF[i];
}
const R = x => PAIS().moeda + '\u00a0' + fmt(x);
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
  { k: 'plant', n: 'Esforço Concentrado', ic: '⚖️', cor: '#7a4fc0', tx: '#fff', cor3: 0xb07dff, curto: 'julgamentos 3×', d: 'Mutirão de julgamentos: os juízes julgam 3× mais rápido.' }, // até a 1.6 se chamava "Plantão Judiciário" (a chave 'plant' fica, por causa do save)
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
  { k: 'mis1', g: 'mis', a: 10, pr: 20, n: 'Disciplina diária', d: 'Cumpra 10 missões diárias.' },
  // 1.3: estacionamento (lotes = maior número de lotes já aberto; cli = clientes atendidos)
  { k: 'est1', g: 'lotes', a: 2, pr: 10, n: 'Mais vagas', d: 'Abra o 2º lote do estacionamento.' },
  { k: 'est2', g: 'lotes', a: 6, pr: 50, n: 'Estacionamento completo', d: 'Abra os 6 lotes do estacionamento (30 vagas).' },
  { k: 'est3', g: 'cli', a: 1e3, pr: 25, n: 'Casa cheia', d: 'Atenda 1.000 clientes do estacionamento.' }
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

// ---------- versão e notas de atualização (versão 1.0) ----------
// Cada versão nova ganha uma nota aqui. Ela aparece UMA vez para o jogador, ao abrir a versão nova,
// com o prêmio em diamantes (pequena 50, média 100, grande 150 a 200). Quem pulou versões recebe
// as notas e os prêmios das que faltaram, juntos. Para lançar uma versão: subir VERSAO_JOGO e
// DATA_VERSAO e acrescentar a nota no FIM da lista (texto simples, sem emoji).
const VERSAO_JOGO = '3.3', DATA_VERSAO = '26/12/2026';
const NOTAS = [
  { v: '0.6', data: '21/12/2026', premio: 150, titulo: 'Eventos, missões e conquistas', itens: [
    'Eventos de 5 minutos começam sozinhos: Semana da Conciliação, Mutirão do INSS, Plantão Judiciário e Dia do Cliente.',
    'Missões do dia (fácil, média e difícil), com bônus por completar as três.',
    '26 conquistas que dão diamantes.',
    'A recepção cresce: níveis e itens que aumentam o faturamento.'] },
  { v: '0.7', data: '21/12/2026', premio: 100, titulo: 'Visual mais bonito, sons e música', itens: [
    'Bonecos novos, com rosto, penteados e terno.',
    'Luz, reflexos, portas de vidro que abrem sozinhas e abajures acesos à noite.',
    'Sons e música feitos no próprio jogo.'] },
  { v: '0.8', data: '21/12/2026', premio: 200, titulo: 'O prédio que sobe', itens: [
    'O escritório virou um prédio visto em corte: um andar para cada área do direito.',
    'Começo pequeno: você mesmo leva a petição ao fórum, a pé.',
    'Mesa nova a cada advogado, elevador de vidro e a cobertura dos Super Gerentes.',
    'O Dr. Otávio, advogado aposentado, conta a história; você escolhe o nome do escritório e o seu.'] },
  { v: '1.0', data: '21/12/2026', premio: 150, titulo: 'Menu iniciar e tela deitada', itens: [
    'Menu ao abrir o jogo: Jogar, Opções, Qualidade e Sobre. Para voltar a ele, use o botão de menu no topo.',
    'Três volumes separados: música, efeitos e cliques.',
    'Qualidade Baixa, Média ou Ultra, escolhida sozinha pelo aparelho (dá para trocar).',
    'O jogo agora é sempre deitado. Com o celular em pé, aparece o aviso para girar.',
    'Notas como esta a cada versão nova, com diamantes de presente.'] },
  // regra do Dr. Jeferson (21/12/2026): uma nota para cada mudança, cada uma com o prêmio que ele decidir (1.1 a 1.3: 150)
  { v: '1.1', data: '21/12/2026', premio: 150, titulo: 'Visual elegante, carrão e heliponto', itens: [
    'Bonecos novos em 3D, que andam, sentam à mesa e se mexem de verdade (qualidade Média e Ultra).',
    'Fórum clássico com colunas e cúpula, árvores, postes, bancos e prédios da cidade mais elegantes.',
    'O super cliente chega de carrão preto e para na porta do escritório.',
    'Com 5 áreas no prédio, aparece o heliponto no telhado e alguns super clientes chegam de helicóptero.'] },
  { v: '1.2', data: '21/12/2026', premio: 150, titulo: 'Modo história: A primeira sala', itens: [
    'Modo história com 35 capítulos: da aprovação na OAB até Lenda do Direito.',
    'Cada capítulo tem missões e dá 5 diamantes ao terminar.',
    'Cenas com o Dr. Otávio, a Dona Rosa, o rival Dr. Valter Pacheco e outros personagens, com escolhas que dão bônus diferentes.',
    'Escolha a sua vocação: ajudar as pessoas, fazer justiça ou ter o próprio negócio.',
    'Botão "História" no topo, com o capítulo atual e as missões.'] },
  { v: '1.3', data: '21/12/2026', premio: 150, titulo: 'O estacionamento', itens: [
    'Os clientes agora chegam de carro e estacionam ao lado do escritório: 30 vagas em 6 lotes.',
    'Sem vaga, o carro espera na fila; se demorar, o cliente vai embora bravo.',
    'Satisfação dos clientes: atendimento rápido e lotes abertos fazem as petições valerem até 2,4 vezes mais.',
    'Seis melhorias: faixas pintadas, som ambiente, cancela, outdoor, cobertura solar e manobrista.',
    'Salas, recepção, Expedição e fórum ficaram 20% mais caros: cuide do estacionamento!'] }
];
// compara versões: '0.10' > '0.9' > '0.8'
const cmpVersao = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let k = 0; k < Math.max(x.length, y.length); k++) { const d = (x[k] || 0) - (y[k] || 0); if (d) return d; } return 0; };

// ---------- sentença improcedente, recurso do réu, cumprimento de sentença e tribunais ----------
// Desenho aprovado em "Sentença e recurso - Idle Advocacia.md" (21/12/2026). Chances por lote julgado,
// depois do tutorial: 3% improcedente, 3% o réu recorre, 3% o réu não paga (o resto paga na hora).
// Valores sobre os honorários do lote. Tempos em segundos de julgamento (encurtam como o julgamento).
const REC = {
  ch: 0.03, espera: 30,                     // chance de cada caso; segundos até o coordenador decidir sozinho
  cus: 0.10, t2: 60, p2: 0.70, x2: 1.5,     // 2ª instância: custas, tempo, chance, quanto recebe
  t3: 180, p3: 0.50, x3: 2,                 // 3ª instância (mais 10% de custas)
  cusCr: 0.05, pCr: 0.80, xCr: 1.3,         // contrarrazões ao recurso do réu (tempo da 2ª instância)
  tCum: 30, pCum: 0.90, xCum: 1.2, xSemBens: 0.5, // cumprimento de sentença
  aco: { imp: 0.40, ape: 0.75, pag: 0.80 }  // acordo na hora
};
// recurso de cada área: 2ª instância (r2 ao tribunal t2) e 3ª (r3 ao t3); a2/a3 = "ao"/"à"
const REC_NOMES = [
  { r2: 'Recurso Inominado', t2: 'Turma Recursal', a2: 'à', r3: 'Recurso Extraordinário', t3: 'STF', a3: 'ao' },
  { r2: 'Apelação', t2: 'TJ', a2: 'ao', r3: 'Recurso Especial', t3: 'STJ', a3: 'ao' },
  { r2: 'Recurso Ordinário', t2: 'TRT', a2: 'ao', r3: 'Recurso de Revista', t3: 'TST', a3: 'ao' },
  { r2: 'Apelação', t2: 'TRF', a2: 'ao', r3: 'Recurso Especial', t3: 'STJ', a3: 'ao' },
  { r2: 'Apelação', t2: 'TJ', a2: 'ao', r3: 'Recurso Especial', t3: 'STJ', a3: 'ao' },
  { r2: 'Apelação', t2: 'TJ', a2: 'ao', r3: 'Recurso Especial', t3: 'STJ', a3: 'ao' },
  { r2: 'Apelação', t2: 'TRF', a2: 'ao', r3: 'Recurso Especial', t3: 'STJ', a3: 'ao' },
  { r2: 'Apelação', t2: 'TJ', a2: 'ao', r3: 'Recurso Especial', t3: 'STJ', a3: 'ao' }
];
CONQ.push(
  { k: 'rec1', g: 'recG', a: 1, pr: 10, n: 'Recurso provido', d: 'Ganhe 1 recurso no tribunal.' },
  { k: 'rec2', g: 'recG', a: 25, pr: 25, n: 'Mestre dos recursos', d: 'Ganhe 25 recursos no tribunal.' },
  { k: 'sup1', g: 'sup3', a: 1, pr: 25, n: 'Voz nos Tribunais Superiores', d: 'Ganhe 1 recurso na 3ª instância.' }
);
// nota da versão 1.4 (sentença e recurso): prêmio pequeno, pedido do Dr. Jeferson
NOTAS.push({ v: '1.4', data: '21/12/2026', premio: 15, titulo: 'Sentença improcedente e recursos', itens: [
  'Nem toda sentença sai procedente: de vez em quando o pedido é negado, o réu recorre ou não paga.',
  'Você decide no cartão: recorrer, fazer acordo, contrarrazões ou cumprimento de sentença.',
  'Recursos até a 3ª instância, com o nome certo de cada área (Turma Recursal, TJ, TRF, TRT, STJ, TST e STF). Recorrer demora, mas quase sempre compensa.',
  'Com coordenador no fórum, ele decide sozinho se você não responder em 30 segundos; com o jogo fechado, também.',
  'Três conquistas novas e o botão "Julgar os recursos agora" por 2 diamantes.'] });
// nota da versão 1.5 (botão "Todos os poderes"): prêmio de 10 diamantes, decidido pelo Dr. Jeferson
NOTAS.push({ v: '1.5', data: '21/12/2026', premio: 10, titulo: 'Todos os poderes de uma vez', itens: [
  'Botão novo no topo, com um raio: ativa de uma vez os poderes de todos os coordenadores (Mutirão, Força-tarefa e Audiência expressa).',
  'Quem está em recarga continua em recarga; só os poderes prontos são ativados.',
  'A bolinha no raio mostra quantos poderes estão prontos. Sem nenhum pronto, o botão fica apagado.'] });
// nota da versão 1.6 (mensagens somem com o zoom afastado): prêmio de 10 diamantes, decidido pelo Dr. Jeferson
NOTAS.push({ v: '1.6', data: '21/12/2026', premio: 10, titulo: 'Prédio limpo com o zoom afastado', itens: [
  'Ao afastar o zoom, os nomes das salas, níveis, dinheiro e prazos somem aos poucos; ao aproximar bem, eles voltam.',
  'Os avisos importantes continuam aparecendo de longe, só que menores: passo da história piscando, super cliente e andar pronto.',
  'A etiqueta da obra saiu da frente do prédio. Para ver o tempo ou acelerar, toque na obra.'] });
// 1.7 relógio do expediente e recesso (js/expediente.js): conquistas e nota (150 diamantes, decisão do Dr. Jeferson)
CONQ.push(
  { k: 'recesso1', g: 'recesso', a: 1, pr: 10, n: 'Primeiro recesso', d: 'Chegue ao recesso do Judiciário (dezembro do jogo).' },
  { k: 'plant10', g: 'plant', a: 10, pr: 20, n: 'Plantonista', d: 'Atravesse 10 plantões (18h às 8h) com o jogo aberto.' },
  { k: 'anos5', g: 'anos', a: 5, pr: 50, n: 'Veterano', d: 'Complete 5 anos de escritório.' }
);
NOTAS.push({ v: '1.7', data: '21/12/2026', premio: 150, titulo: 'Relógio do expediente e recesso', itens: [
  'Relógio no topo, ao lado do nome do escritório, seguindo o dia e a noite do jogo. Toque nele para ver o mês e quanto falta para o recesso.',
  'Expediente das 8h às 18h, com tudo normal. Das 18h às 8h é plantão: petições, clientes e julgamentos andam a 70%.',
  'O Dr. Renato Dias dá +3% no plantão por nível, e a Escala de plantão, nova na Automação, sobe a noite para 85%.',
  'Cada dia do jogo é um mês. Em dezembro vem o recesso do Judiciário: o fórum para e os processos esperam até janeiro.',
  'Com o jogo fechado, o relógio para; o ganho com o jogo fechado continua igual.',
  'O evento Plantão Judiciário agora se chama Esforço Concentrado. Três conquistas novas e a missão "Atravesse um plantão".'] });
// nota da versão 1.8 (topo do tablet e fim do Mutirão do INSS): prêmio de 10 diamantes, decidido pelo Dr. Jeferson
NOTAS.push({ v: '1.8', data: '21/12/2026', premio: 10, titulo: 'Topo do tablet e correção do Mutirão', itens: [
  'No tablet deitado, os botões do topo ficam só com o desenho, como no celular: o nome do escritório cabe inteiro e o dinheiro não encosta nos botões.',
  'Corrigido: o jogo parava quando o Mutirão do INSS terminava com o jogo aberto.'] });
// nota da versão 1.9 (presente das notas só para quem já jogava): prêmio de 10 diamantes, decidido pelo Dr. Jeferson
NOTAS.push({ v: '1.9', data: '21/12/2026', premio: 10, titulo: 'Presente das atualizações só para quem já jogava', itens: [
  'O presente de cada atualização agora vai só para quem já jogava antes dela: quem pulou várias versões recebe todas juntas, como antes.',
  'Quem acabou de instalar o jogo começa sem os presentes das versões antigas, mesmo que o aplicativo baixe a versão nova logo na primeira abertura.',
  'Conta como "já jogava" quem recebeu ao menos uma sentença.'] });
// nota da versão 2.0 (só acertos): prêmio de 20 diamantes, decidido pelo Dr. Jeferson
const PREMIO_20 = 20;
NOTAS.push({ v: '2.0', data: '22/12/2026', premio: PREMIO_20, titulo: 'Acertos', itens: [
  'A janela "Bem-vindo de volta" não some mais sem pagar: só fecha pelo botão Receber, espera a vez dela se outra janela estiver aberta e, se o aplicativo fechar antes, aparece de novo na próxima vez.',
  'O tempo com o aplicativo em segundo plano agora conta, mesmo que o celular feche o jogo. Pausas curtas, de 1 a 10 segundos, também deixaram de ser perdidas.',
  'Os cartões de recurso não se acumulam mais: o coordenador do fórum decide cada um aos 30 segundos e, com 5 cartões esperando, os próximos seguem a escolha recomendada.',
  'No fim do recesso, os processos parados saem aos poucos, sem travar o jogo.',
  'Números gigantes ganharam nome depois do "dec": undec, duodec... até vigint, e depois aa, ab, ac...',
  'Promoções, níveis de 10 em 10, novidades da recepção e andares prontos dão diamantes só na primeira vez: nas filiais, só acima do seu recorde. Ninguém perde os diamantes que já tem.',
  'A câmera começa mais perto do escritório, e a abertura do jogo novo ficou mais curta (cerca de 9 toques até a primeira petição).',
  'Com o zoom afastado, cada andar ganhou uma plaquinha com o número e o nome (ex.: "2º · Trabalhista"), e o fórum também. De perto, volta a etiqueta completa.'] });
// nota da versão 2.1 (botão de velocidade 1× / 2×): prêmio de 50 diamantes, decidido pelo Dr. Jeferson
NOTAS.push({ v: '2.1', data: '22/12/2026', premio: 50, titulo: 'Velocidade 2×', itens: [
  'Botão novo no canto direito, logo abaixo do topo: toque para o escritório andar em dobro.',
  'O 2× dura 5 minutos e recarrega em 20 minutos, até com o jogo fechado.',
  'Voltou para 1× antes do fim? O tempo que sobrou fica guardado.',
  'Com uma cena ou janela aberta, o tempo do 2× não gasta. Obras, eventos e poderes continuam no tempo normal.',
  'Corrigido: as setas dos carros na fila do estacionamento ficavam fora do carro.',
  'Com o estacionamento lotado, o cliente chega normal e só fica bravo na entrada, quando vê que não há vaga.'] });
// nota da versão 2.2 (tocar no prédio para abrir o andar novo): prêmio de 10 diamantes, decidido pelo Dr. Jeferson
NOTAS.push({ v: '2.2', data: '22/12/2026', premio: 10, titulo: 'Abrir andar novo ficou fácil', itens: [
  'Botão novo em cima do prédio: "Abrir 1º andar", "Abrir 2º andar"... com o preço ou com o que ainda falta. Ele aparece e funciona em qualquer distância da câmera.',
  'Tocar no telhado também abre a janela de construir o próximo andar.',
  'Quando já dá para começar a obra e o telhado está fora da tela, o botão fica no alto: um toque leva você até lá.',
  'Corrigido: tocar no alto do prédio abria a janela dos Super Gerentes.',
  'O botão "Prédio" agora mostra o prédio inteiro no celular, até o telhado.',
  'História, capítulo "Cliente especial": a missão de 80% de satisfação, que era quase impossível, virou "Atenda 100 clientes do estacionamento". Os clientes que você já atendeu contam.'] });
// nota da versão 2.3 (mensagens menores de longe, X para fechar e filial começando limpa): prêmio decidido pelo Dr. Jeferson
const PREMIO_23 = 10;
NOTAS.push({ v: '2.3', data: '22/12/2026', premio: PREMIO_23, titulo: 'Tela mais limpa e filiais com mais desafio', itens: [
  'Com a câmera longe, o botão "Abrir andar", as plaquinhas e as dicas ficam pequenos e não cobrem mais o prédio.',
  'As plaquinhas dos andares agora ficam do lado de fora do prédio.',
  'Todas as mensagens que ficam na tela têm um X para fechar. A dica fechada só volta bem mais tarde.',
  'No começo da história, o passo fechado vira o botão "Ver o passo".',
  'O X do cartão de decisões só guarda o cartão: ele vira o botão "decisões esperando", e um toque abre de novo.',
  'Corrigido: ao abrir uma filial, clientes da cidade antiga continuavam na tela e pagavam na cidade nova.',
  'Quando entra um valor alto, o topo mostra de onde ele veio: sentença, consulta, acordo, presente da história...',
  'Na primeira sentença de cada filial, o Dr. Otávio explica quanto a petição vale ali.',
  'Os andares agora são liberados por cidade: a sede vai até o 4º, a 2ª cidade até o 5º, a 3ª até o 6º e da 4ª em diante até o 7º. Quem já tem andares acima disso não perde nenhum.',
  'Da 2ª cidade em diante, a próxima filial só abre depois de construir todos os andares liberados.',
  'As filiais ficaram um desafio de verdade: os preços e o tempo das obras sobem a cada cidade, e o bônus das estrelas cresce mais devagar.'] });
// nota da versão 2.4 (terminar a obra na hora e aviso de versão nova durante o jogo): prêmio decidido pelo Dr. Jeferson
const PREMIO_24 = 10;
NOTAS.push({ v: '2.4', data: '22/12/2026', premio: PREMIO_24, titulo: 'Obra pronta na hora e aviso de versão nova', itens: [
  'Na janela da obra, o botão "Terminar agora" pula todo o tempo que falta. O preço em diamantes aparece no botão, mas na versão de teste é grátis.',
  'Saiu versão nova enquanto você joga? O jogo avisa na tela, sem você precisar procurar.',
  'Escolheu "Depois"? O aviso só volta quando sair outra versão.',
  'Corrigido: a tela congelava quando um andar de cima tinha coordenador e um de baixo não.'] });
// nota da versão 2.5 (um mapa para cada cidade, js/cenario.js): prêmio decidido pelo Dr. Jeferson
const PREMIO_25 = 10;
NOTAS.push({ v: '2.5', data: '22/12/2026', premio: PREMIO_25, titulo: 'Um mapa para cada cidade', itens: [
  'Cada cidade agora tem o seu próprio cenário em volta do escritório, de dia e à noite.',
  'A sede fica no interior: igreja, praça, casas baixas, ipês e plantações.',
  'Praia em Florianópolis, Rio de Janeiro, Salvador, Recife e Fortaleza. Prédios altos em Curitiba, São Paulo e Goiânia.',
  'Brasília tem o Palácio do Planalto, Manaus tem o teatro e a floresta, e Porto Alegre tem o pôr do sol no lago.',
  'Cinco filiais novas depois de Manaus: Fortaleza, Belém, Goiânia, São Luís e Cuiabá.',
  'Ao abrir uma filial, o mapa muda na hora. Quem já está em outra cidade vê o mapa dela ao abrir o jogo.'] });
// nota da versão 2.6 (outros países, js/paises.js e js/pais-pt.js): prêmio decidido pelo Dr. Jeferson
const PREMIO_26 = 10;
NOTAS.push({ v: '2.6', data: '22/12/2026', premio: PREMIO_26, titulo: 'Passaporte: Portugal', itens: [
  'O escritório agora viaja! Em Filiais, a aba Passaporte mostra o mapa-múndi e os países.',
  'Portugal é o primeiro: Lisboa, com a ponte vermelha e o castelo, e Porto, com o rio e a ponte de ferro.',
  'Lá tudo é em euro e vale 1 milhão de vezes mais que no seu primeiro escritório. Os preços também.',
  'O elétrico, um bonde amarelo, para no ponto a cada 3 minutos: por 45 segundos, tudo vale 2×.',
  'Conheça a Dra. Leonor Vasques, cumpra 6 missões em Portugal e ganhe 5 conquistas novas.',
  'Portugal abre com a 3ª filial no Brasil. O escritório do Brasil fica guardado, parado no tempo, e você volta quando quiser.',
  'Estados Unidos, Inglaterra, França, Japão e Emirados chegam nas próximas versões.'] });
// nota da versão 2.7 (js/pais-us.js e js/casos.js): 10 diamantes, como toda nota de versão
const PREMIO_27 = 10;
NOTAS.push({ v: '2.7', data: '22/12/2026', premio: PREMIO_27, titulo: 'Estados Unidos e casos especiais', itens: [
  'O escritório chega a Nova York e a Miami, com tribunal, carros e gente de lá.',
  'Lá tudo é em dólar e vale 1 bilhão de vezes mais que no seu primeiro escritório. Os preços também.',
  'O júri: parte das sentenças é votada por 12 pessoas. Cada voto a seu favor aumenta os honorários, até 3×.',
  'Casos especiais em todos os países: escolha a prova, a pergunta e a frase final. Aparecem mais durante as obras.',
  'Escolher mal só diminui o prêmio do caso: nunca tira dinheiro.',
  'Conheça a Naomi Brooks, cumpra 6 missões nos Estados Unidos e ganhe 9 conquistas novas.',
  'Os Estados Unidos abrem com o 3º andar do Porto pronto. O escritório de Portugal fica guardado, e você volta quando quiser.'] });
// nota da versão 2.8 (js/pais-gb.js e js/pais-fr.js): 10 diamantes, como toda nota de versão
const PREMIO_28 = 10;
NOTAS.push({ v: '2.8', data: '22/12/2026', premio: PREMIO_28, titulo: 'Inglaterra e França', itens: [
  'Londres: tudo em libra, valendo 1 trilhão de vezes o seu primeiro escritório. A cada 10 sentenças, uma vira precedente e paga 4×.',
  'Paris: tudo em euro, valendo 1 quatrilhão de vezes. A cada 4 minutos a torre cintila e, por 40 segundos, tudo rende 3×.',
  'A Inglaterra abre com o 3º andar de Miami. A França, com o 5º andar de Londres.',
  'Conheça o Nigel e a Élodie: 12 missões, 8 conquistas e 6 casos especiais novos.',
  'Três Super Gerentes melhoraram, sem custo para quem já tem. Helena: os advogados também andam mais rápido. Ítalo: parte das sentenças paga 3×. Sofia: cada super cliente paga uma entrada na hora.',
  'Os botões não ficam mais um em cima do outro, e viajar muito não deixa mais o jogo pesado.'
] });

const PREMIO_29 = 10;
NOTAS.push({ v: '2.9', data: '22/12/2026', premio: PREMIO_29, titulo: 'Japão, Emirados e jogo mais leve', itens: [
  'Tóquio: tudo em iene, valendo 1 quintilhão de vezes o seu primeiro escritório. A cada 10 sentenças procedentes passa o trem-bala, e a 10ª vale 5×.',
  'Dubai: tudo em dirham, valendo 1 sextilhão de vezes. Cada andar pronto faz o escritório inteiro render mais 10%, até com o jogo fechado.',
  'O Japão abre com o 4º andar de Paris. Os Emirados, com o 4º andar de Tóquio.',
  'Conheça o Dr. Haruto e a Dra. Layla: 12 missões, 8 conquistas e 6 casos especiais novos.',
  'O jogo ficou mais leve, com o mesmo desenho. Para gastar menos bateria, ligue a "Economia de bateria" no menu, em Opções.',
  'Corrigido: fora do Brasil, a Expedição e o fórum mostravam um valor pequeno demais em "Leva por viagem".',
  'Corrigido: ao viajar, a caixa de recurso ou acordo continuava com o processo e a moeda do país anterior.'
] });

// nota da versão 3.0 (js/global.js e js/historia2.js): 10 diamantes, como toda nota de versão
const PREMIO_30 = 10;
NOTAS.push({ v: '3.0', data: '22/12/2026', premio: PREMIO_30, titulo: 'O escritório global', itens: [
  'Tudo o que você constrói, em qualquer país, agora ajuda todos os seus escritórios. Veja em Filiais, na aba Sede mundial.',
  'Quando você viaja, a obra continua, e o parceiro do lugar guarda parte do faturamento para a sua volta.',
  'Doze casos internacionais: dois países trabalham juntos, e os dois recebem.',
  'História, parte 2: a mala do Dr. Otávio e a Carta dos Sete, em 18 capítulos pelos países.',
  'As obras mais longas agora levam no máximo 12 horas.',
  'Uma tela nova, "Ver os marcos", mostra todos os prédios que você já construiu.'
] });

// nota da versão 3.1 (js/posicao.js): 50 diamantes, decisão do Dr. Jeferson só para esta versão (o costume é 10)
const PREMIO_31 = 50;
NOTAS.push({ v: '3.1', data: '22/12/2026', premio: PREMIO_31, titulo: 'Deitada ou em pé: você escolhe', itens: [
  'Agora dá para jogar com a tela deitada ou em pé. O jogo pergunta uma vez, e você troca quando quiser no menu, em Opções.',
  'No aplicativo Android, para jogar em pé, instale o aplicativo 3.1 uma vez, por cima do atual, sem desinstalar.'
] });

// versão 3.2: recomeço único de todos os jogos, com 700 diamantes (decisão do Dr. Jeferson só para esta versão; o costume é 10).
// "recomeco: 1" = os 700 entram no próprio recomeço (recomecar, em js/jogo.js), nunca por esta nota.
const RECOMECO = { v: '3.2', diam: 700 };
NOTAS.push({ v: RECOMECO.v, data: '22/12/2026', premio: 0, recomeco: 1, titulo: 'Um novo começo para todos', itens: [
  'O jogo recomeçou para todos, uma única vez, para todo mundo ter uma experiência melhor.',
  'Continuam com você: os diamantes, os Super Gerentes com os níveis deles, o Passe VIP e as conquistas já ganhas.',
  'Voltam ao começo: o dinheiro, os andares, as cidades, os países, as missões e a história.',
  'Quem já jogava ganhou 700 diamantes de presente.',
  'Os prêmios que só valem na primeira vez, como promoções, andares prontos e capítulos, não se repetem para quem já tinha recebido.'
] });

// nota da versão 3.3 (Loja, em js/jogo.js): 10 diamantes, como de costume
NOTAS.push({ v: '3.3', data: '26/12/2026', premio: 10, titulo: 'Diamantes de graça no teste', itens: [
  'Na Loja, três botões novos somam 100, 1.000 ou 10.000 diamantes na hora, sem cobrar nada. Toque quantas vezes quiser.',
  'Para abrir a Loja, toque no contador de diamantes. Os botões existem só enquanto o jogo está em teste.'
] });
