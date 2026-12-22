// Idle Advocacia 2.6 — Portugal: Lisboa e Porto. É o MODELO para os próximos países (explicação em js/paises.js).
// Tudo o que é de Portugal está neste arquivo: números, textos, carros, roupas, tribunal, personagem e os 2 mapas.
// Monumentos simplificados e sem nome escrito; nada de marcas nem de pessoas reais.

// ---------- 1. os dados ----------
PAISES.pt = {
  nome: 'Portugal', para: 'Portugal', de: 'em Portugal', em: 'em Portugal', lon: -8.5, lat: 39.5,
  bandeira: '<rect width="30" height="20" fill="#c4303a"/><rect width="12" height="20" fill="#1f7a3f"/><circle cx="12" cy="10" r="4.4" fill="#f2c230"/><rect x="10" y="7.6" width="4" height="4.8" rx="1.6" fill="#f6f6f6" stroke="#c4303a" stroke-width="1"/>',
  resumo: 'Lisboa e Porto · euro (€)', moeda: '€',
  ganho: 1e6, vezes: '1 milhão de vezes',
  // uma casa por cidade: Lisboa, Porto (medido por simulação; ver o Resumo)
  valor: [1, 2], precos: [4, 20], obra: [3, 5], areas: [6, 8], caixa: 100,
  cidades: ['Lisboa', 'Porto'], mapas: ['lisboa', 'porto'],
  precisa: { pais: 'br', filial: 3, texto: 'Abra a 3ª filial no Brasil (Porto Alegre)' },
  regra: { nome: 'O elétrico', icone: '🚋', curto: 'Elétrico no ponto: tudo 2×', cada: 180, dura: 45, mult: 2,
    frase: 'a cada 3 minutos o bonde amarelo para no ponto e, por 45 segundos, tudo o que o escritório fatura vale 2×.',
    veiculo: { z: 15, para: -14, geo: () => geoEletrico() } },
  recursos: { r2: 'Apelação', t2: 'Relação', a2: 'à', r3: 'Recurso de Revista', t3: 'Supremo', a3: 'ao' },
  missaoDe: 'Missão em Portugal',
  missoes: [
    { t: 'Ganhe a primeira sentença em Portugal', p: s => [s.life > 0 ? 1 : 0, 1], alvo: { k: 'forum' } },
    { t: 'Leve a recepção de Lisboa ao nível 20', p: s => [s.filial ? 20 : s.rec.lvl, 20], alvo: { k: 'recep' } },
    { t: 'Aproveite 3 paradas do elétrico', p: s => [s.cont.regra_pt || 0, 3] },
    { t: 'Construa o 5º andar em Lisboa', p: s => [s.filial ? 5 : s.n - 1, 5], alvo: { k: 'abrir' } },
    { t: 'Abra o escritório do Porto', p: s => [s.filial, 1], alvo: { k: 'filial' } },
    { t: 'Construa o 7º andar no Porto', p: s => [s.filial ? s.n - 1 : 0, 7], alvo: { k: 'abrir' } }
  ],
  // quem recebe o jogador, e a cena curta de chegada
  personagem: 'leonor',
  chegada: [
    ['leonor', '{voce}? Bem-vindo a Lisboa! Sou a Leonor Vasques, advogada cá da terra. O Dr. Otávio escreveu-me a pedir que o ajudasse.', 'rua'],
    ['eu', 'Muito prazer! O escritório do Brasil ficou bem guardado. Por onde começo?'],
    ['leonor', 'Pelo princípio: uma sala, uma recepção e o Tribunal ali ao lado. Aqui paga-se em euros: cada petição vale muito mais, e os preços também. O Dr. Otávio mandou um dinheirinho para o começo.', 'forum'],
    ['leonor', 'E repare no elétrico amarelo: quando ele para no ponto, a rua enche-se de gente e tudo rende a dobrar.', 'rua'],
    ['leonor', 'O tribunal de recurso, por cá, chama-se Relação. De resto, a pressa dos clientes é igual! Vamos a isso?', 'perto']
  ],
  novaCidade: 'O Porto! Rio, pontes e gente que trabalha a sério. Aqui o prédio vai até ao 7º andar.',
  // roupas de quem passa: malhas, coletes, cachecóis e boinas (pintados no boneco, sem peça a mais)
  looks: [
    { camisa: 0xf0e8d8, calca: 0x3a4660, colete: 0x24405e }, { camisa: 0x24405e, calca: 0x6b5b45, cachecol: 0xc9a227 },
    { camisa: 0xe8e2d4, calca: 0x4a4a4a, colete: 0x6b4a34, boina: 0x5a5148 }, { camisa: 0x6a1c30, calca: 0x2a2f38, cachecol: 0xe8dcc0 },
    { camisa: 0x5f6b4a, calca: 0x3b3b3b }, { camisa: 0xd8dfe6, calca: 0x24476b, colete: 0x7a2434 },
    { camisa: 0x23262b, calca: 0x4a4a4a, cachecol: 0x9a3040, boina: 0x23262b }, { camisa: 0xb98a5a, calca: 0x2a3a5a }, { camisa: 0x8fb0c8, calca: 0xd8cdb6 }
  ],
  carros: { cores: [0xf2efe6, 0x8fb8c8, 0xc4413a, 0xe0b04a, 0x4f6f5a, 0x2c3f5e, 0xb8bcc0, 0xd98a5a], geo: cor => geoCarroPt(cor) },
  forum: { placa: 'TRIBUNAL DA COMARCA', y: 4.18, z: 5.42, fundo: '#f3ecdc', letra: '#24405e', desenho: (B, BJ) => tribunalPt(B, BJ) },
  mastro: B => { B.cil(0.05, 0.05, 7, 0xcfcfcf, 34.4, 3.5, 6.6, 8); B.cx(0.52, 0.85, 0.02, 0x1f7a3f, 34.71, 6.4, 6.6); B.cx(0.78, 0.85, 0.02, 0xc4303a, 35.36, 6.4, 6.6); B.cil(0.2, 0.2, 0.03, 0xf2c230, 34.97, 6.4, 6.6, 14, Math.PI / 2); B.cx(0.16, 0.2, 0.05, 0xf6f6f6, 34.97, 6.4, 6.6); }
};
HIST.PERS.leonor = { n: 'Dra. Leonor Vasques', c: 'sua parceira em Portugal', svg: () => HIST.rosto({ fundo: '#1f6a52', pele: '#ecc4a2', sombra: '#d9ad8a', cab: '#3a2018', est: 'rabo', roupa: '#24405e', gola: '#f6e7c8', oculos: '#6a1c30', brinco: 1, sob: '#3a2018' }) };
CONQ.push(
  { k: 'via1', g: 'paises', a: 1, pr: 25, n: 'Carimbo no passaporte', d: 'Abra um escritório em outro país.' },
  { k: 'pt1', g: 'pt_regra', a: 10, pr: 20, n: 'Passageiro frequente', d: 'Aproveite 10 paradas do elétrico em Portugal.' },
  { k: 'pt2', g: 'pt_andar0', a: 5, pr: 30, n: 'Vista para o rio', d: 'Construa o 5º andar em Lisboa.' },
  { k: 'pt3', g: 'pt_filial', a: 1, pr: 40, n: 'De Lisboa ao Porto', d: 'Abra o escritório do Porto.' },
  { k: 'pt4', g: 'pt_andar1', a: 7, pr: 60, n: 'Portugal completo', d: 'Construa os 7 andares no Porto.' }
);

// ---------- 2. carros: pequeno de duas portas, táxi preto de teto verde e triciclo de passeio ----------
const GEO_PT = {};
let qualPt = 0;
function geoCarroPt(cor) {
  const t = qualPt++ % 7, tipo = t === 2 ? 'taxi' : t === 5 ? 'tuk' : 'hatch', k = tipo === 'hatch' ? tipo + cor : tipo;
  if (GEO_PT[k]) return GEO_PT[k];
  const B = Bloco(), roda = (x, z, r = 0.3) => { B.cil(r, r, 0.2, 0x1a1a1a, x, r, z, 14, Math.PI / 2); B.cil(r * 0.5, r * 0.5, 0.22, 0xb8bcc0, x, r, z, 10, Math.PI / 2); };
  if (tipo === 'tuk') {
    const c = 0xe0b04a, c2 = 0xf2efe6;
    B.cx(2.5, 0.42, 1.3, c, 0, 0.55, 0); B.cx(0.7, 0.62, 1.1, c, 1.0, 0.92, 0); B.cx(0.05, 0.62, 1.0, 0x9fc0d0, 0.98, 1.45, 0, 0, 0, 0.2);
    B.cx(1.5, 0.3, 1.1, 0x7a2434, -0.4, 0.92, 0); B.cx(0.2, 0.6, 1.1, 0x7a2434, -1.1, 1.15, 0);
    [[-1.15, -0.58], [-1.15, 0.58], [0.7, -0.52], [0.7, 0.52]].forEach(([x, z]) => B.cil(0.03, 0.03, 1.15, 0x3a3f46, x, 1.35, z, 5));
    B.cx(2.3, 0.1, 1.4, c2, -0.2, 1.95, 0); B.cx(2.34, 0.16, 0.04, 0xc4413a, -0.2, 1.86, 0.7); B.cx(2.34, 0.16, 0.04, 0xc4413a, -0.2, 1.86, -0.7);
    roda(1.05, 0, 0.27); roda(-0.8, 0.58, 0.27); roda(-0.8, -0.58, 0.27); B.cil(0.1, 0.1, 0.06, 0xfff3c4, 1.36, 0.95, 0, 10, 0, Math.PI / 2);
    B.cx(0.05, 0.12, 0.2, 0xb02020, -1.26, 0.6, 0.5); B.cx(0.05, 0.12, 0.2, 0xb02020, -1.26, 0.6, -0.5);
  } else {
    const tx = tipo === 'taxi', c = tx ? 0x1c1f22 : cor, t2 = tx ? 0x3aa07a : cor, com = tx ? 4.0 : 3.4, esc = new THREE.Color(c).offsetHSL(0, 0, -0.07).getHex();
    B.cx(com, 0.5, 1.56, c, 0, 0.58, 0); B.cx(com - 0.1, 0.16, 1.52, esc, 0, 0.3, 0); B.cx(com * 0.52, 0.12, 1.5, c, com * 0.2, 0.86, 0);
    const cb = com * 0.58, cx = tx ? -0.15 : -0.35;
    B.cx(cb, 0.5, 1.36, 0x2c3a46, cx, 1.12, 0); B.cx(cb * 0.86, 0.1, 1.38, t2, cx, 1.41, 0);
    [-0.5, 0, 0.44].forEach(a => [-0.69, 0.69].forEach(z => B.cx(0.09, 0.52, 0.03, t2, cx + a * cb * 0.92, 1.13, z)));
    B.cx(0.34, 0.5, 1.3, c, cx + cb / 2 + 0.02, 1.0, 0, 0, 0, 0.6); B.cx(0.14, 0.52, 1.36, c, cx - cb / 2, 1.1, 0, 0, 0, tx ? -0.3 : -0.1);
    if (tx) B.cx(0.34, 0.16, 0.5, 0xf6f3e2, cx, 1.54, 0);
    [-1, 1].forEach(a => { roda(a * com * 0.31, 0.72); roda(a * com * 0.31, -0.72); B.cil(0.13, 0.13, 0.05, 0xfff3c4, com / 2 + 0.01, 0.66, a * 0.54, 12, 0, Math.PI / 2); B.cx(0.05, 0.16, 0.2, 0xb02020, -com / 2, 0.68, a * 0.62); });
    B.cx(0.08, 0.12, 1.5, 0xc8ccd0, com / 2, 0.42, 0); B.cx(0.08, 0.12, 1.5, 0xc8ccd0, -com / 2, 0.42, 0);
  }
  return (GEO_PT[k] = B.geo());
}
// o elétrico: bonde antigo, amarelo e branco, com lanternim e faróis redondos
function geoEletrico() {
  const B = Bloco(), AM = 0xf0b323, BR = 0xf6f0dc, MA = 0x5a3a22, VI = 0x35505e;
  B.cx(6.8, 0.3, 1.5, 0x2a2e34, 0, 0.42, 0); B.cx(8.4, 0.95, 2.1, AM, 0, 1.02, 0); B.cx(8.44, 0.1, 2.14, BR, 0, 0.62, 0); B.cx(8.44, 0.08, 2.14, MA, 0, 1.5, 0);
  B.cx(8.1, 1.0, 1.96, VI, 0, 2.02, 0);
  for (let k = 0; k <= 8; k++) [-1.0, 1.0].forEach(z => B.cx(0.14, 1.0, 0.1, BR, -4.0 + k, 2.02, z));
  [-1, 1].forEach(l => { [-0.98, -0.34, 0.34, 0.98].forEach(z => B.cx(0.1, 1.0, 0.1, BR, l * 4.08, 2.02, z)); B.cil(0.2, 0.2, 0.08, 0xfff3c4, l * 4.24, 1.12, 0, 14, 0, Math.PI / 2); B.cil(0.25, 0.25, 0.05, 0xc9a15a, l * 4.21, 1.12, 0, 14, 0, Math.PI / 2); B.cx(0.3, 0.12, 1.7, 0x2a2e34, l * 4.3, 0.45, 0); B.cx(0.08, 0.3, 1.0, 0x23262b, l * 4.1, 2.7, 0); B.cx(0.09, 0.14, 0.74, 0xffe9a8, l * 4.13, 2.7, 0); });
  B.cx(8.7, 0.12, 2.3, BR, 0, 2.6, 0); B.cx(7.0, 0.32, 1.3, BR, 0, 2.8, 0); for (let k = 0; k < 7; k++) B.cx(0.7, 0.16, 1.34, VI, -3 + k, 2.8, 0); B.cx(7.3, 0.1, 1.5, MA, 0, 3.0, 0);
  B.cil(0.04, 0.04, 1.5, 0x3a3f46, -0.5, 3.45, 0, 5, 0, 0.7); B.cx(0.1, 0.06, 1.3, 0x3a3f46, -1.0, 4.0, 0);
  [-1.9, 1.9].forEach(x => [-0.7, 0.7].forEach(z => B.cil(0.36, 0.36, 0.12, 0x3a3f46, x, 0.36, z, 14, Math.PI / 2)));
  return B.geo();
}

// ---------- 3. o tribunal: parede amarela, cantos de pedra, arcada, painéis de azulejo e telhado de barro ----------
// mesmas medidas do Fórum do Brasil onde se anda: escada em z 7,4..5,9, piso a 0,45 m e porta em z 2,26
function tribunalPt(B, BJ) {
  const AM = 0xf0cf86, PE = 0xf1ebdd, PE2 = 0xdfd7c5, AZ = 0x3f6fae, TE = 0xb25a38, X = 28.3;
  B.cx(11.6, 0.45, 10.4, PE2, X, 0.22, 0.8); for (let k = 0; k < 3; k++) B.cx(10.4 - k * 0.3, 0.16, 0.5, PE, X, 0.08 + k * 0.16, 6.95 - k * 0.42);
  [22.95, 33.65].forEach(x => { B.cx(0.7, 0.75, 1.8, PE2, x, 0.38, 6.4); B.cil(0.05, 0.05, 0.6, 0x23262b, x, 1.05, 6.4, 8); BJ.cx(0.24, 0.32, 0.24, 0, x, 1.45, 6.4); B.cone(0.22, 0.16, 0x23262b, x, 1.69, 6.4, 4); });
  // corpo de dois pisos, com cantos de pedra
  B.cx(10.6, 6.1, 6.8, AM, X, 3.5, -1.2); B.cx(10.8, 0.6, 7.0, PE2, X, 0.75, -1.2);
  [23.1, 33.5].forEach(x => { for (let k = 0; k < 10; k++) B.cx(k % 2 ? 0.7 : 0.5, 0.56, k % 2 ? 0.5 : 0.7, PE, x, 0.95 + k * 0.6, 2.05); });
  // arcada da frente: cinco arcos (o do meio, mais largo, é a passagem)
  const s = new THREE.Shape(); s.moveTo(-5.6, 0); s.lineTo(5.6, 0); s.lineTo(5.6, 4.1); s.lineTo(-5.6, 4.1); s.closePath();
  [[-4.35, 0.72], [-2.35, 0.72], [0, 1.15], [2.35, 0.72], [4.35, 0.72]].forEach(([x, r]) => { const h = new THREE.Path(), y = 3.2 - r; h.moveTo(x - r, 0.02); h.lineTo(x - r, y); h.absarc(x, y, r, Math.PI, 0, true); h.lineTo(x + r, 0.02); h.closePath(); s.holes.push(h); });
  B.peca(new THREE.ExtrudeGeometry(s, { depth: 0.55, bevelEnabled: false, curveSegments: 10 }), PE, X, 0.45, 4.8);
  B.cx(11.4, 0.2, 3.5, PE2, X, 4.65, 3.75); B.cx(11.6, 0.12, 3.7, PE, X, 4.8, 3.75);
  [23.0, 33.6].forEach(x => B.cx(0.5, 3.9, 3.0, AM, x, 2.4, 3.6));
  // varanda por cima da arcada
  for (let x = -5.5; x <= 5.51; x += 0.5) B.cx(0.1, 0.62, 0.1, PE, X + x, 5.17, 5.4); B.cx(11.3, 0.12, 0.22, PE, X, 5.52, 5.4);
  // porta e painéis de azulejo no fundo da arcada
  B.cx(2.3, 3.3, 0.12, PE, X, 2.1, 2.22); B.cx(1.9, 2.8, 0.1, 0x2f5a46, X, 1.85, 2.28); B.cx(0.04, 2.8, 0.12, 0xc9a15a, X, 1.85, 2.3); [-0.45, 0.45].forEach(a => [2.5, 1.2].forEach(y => B.cx(0.66, 0.95, 0.02, 0x274c3b, X + a, y, 2.34)));
  [-4.35, -2.35, 2.35, 4.35].forEach(a => { BJ.cx(0.95, 1.5, 0.05, 0, X + a, 2.75, 2.24); B.cx(1.2, 0.14, 0.2, PE, X + a, 3.58, 2.28); B.cx(1.3, 0.95, 0.06, 0xe9f0f6, X + a, 1.4, 2.22); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) B.cx(0.15, 0.15, 0.02, AZ, X + a - 0.48 + i * 0.24, 1.12 + j * 0.27, 2.26, 0, 0, Math.PI / 4); });
  // piso de cima: sete janelas de sacada com frontão
  for (let k = -3; k <= 3; k++) { const x = X + k * 1.42; B.cx(1.02, 1.75, 0.08, PE, x, 5.62, 2.22); BJ.cx(0.76, 1.5, 0.05, 0, x, 5.6, 2.27); B.cx(0.05, 1.5, 0.03, PE, x, 5.6, 2.31); B.cx(1.14, 0.1, 0.2, PE2, x, 6.5, 2.27); }
  [-3.6, -1.2, 1.2].forEach(z => [2.4, 5.5].forEach(y => { B.cx(0.08, 1.75, 1.1, PE, 22.98, y, z); BJ.cx(0.05, 1.5, 0.82, 0, 22.93, y, z); }));
  // cornija e telhado de quatro águas
  B.cx(11, 0.26, 7.2, PE2, X, 6.6, -1.2); B.cx(11.4, 0.12, 7.6, PE, X, 6.76, -1.2);
  const t = new THREE.CylinderGeometry(0.62, 1, 1, 4, 1); t.rotateY(Math.PI / 4); B.peca(t, TE, X, 7.5, -1.2, 0, 0, 0, 8.0, 1.4, 5.3);
  for (let k = -5; k <= 5; k++) B.cx(0.07, 0.05, 1.9, 0x9a4a2c, X + k * 0.9 * 0.94, 7.55, 1.55, 0.86);
  // frontão com a balança e a torre do relógio
  B.cx(3.2, 0.9, 0.5, AM, X, 7.2, 2.3); const f = new THREE.Shape(); f.moveTo(-1.9, 0); f.lineTo(1.9, 0); f.lineTo(0, 1.0); f.closePath(); B.peca(new THREE.ExtrudeGeometry(f, { depth: 0.6, bevelEnabled: false }), PE, X, 7.62, 2.05);
  B.cx(0.05, 0.62, 0.05, 0xc9a15a, X, 7.2, 2.58); B.cx(0.8, 0.04, 0.05, 0xc9a15a, X, 7.46, 2.58); [-0.38, 0.38].forEach(a => B.cx(0.26, 0.03, 0.06, 0xc9a15a, X + a, 7.2, 2.58));
  B.cx(1.9, 2.4, 1.9, AM, X, 9.0, -1.2); [-0.9, 0.9].forEach(a => [-0.9, 0.9].forEach(c => B.cx(0.26, 2.4, 0.26, PE, X + a, 9.0, -1.2 + c))); B.cx(2.3, 0.18, 2.3, PE2, X, 10.25, -1.2);
  B.cil(0.62, 0.62, 0.08, PE, X, 9.35, -0.22, 22, Math.PI / 2); BJ.cil(0.52, 0.52, 0.1, 0, X, 9.35, -0.2, 22, Math.PI / 2); B.cx(0.05, 0.4, 0.03, 0x23262b, X, 9.5, -0.13); B.cx(0.28, 0.05, 0.03, 0x23262b, X + 0.12, 9.35, -0.13);
  B.peca(new THREE.ConeGeometry(1.6, 1.3, 4), TE, X, 10.98, -1.2, 0, Math.PI / 4, 0); B.cx(0.05, 0.7, 0.05, 0x3a3f46, X, 11.9, -1.2); B.cx(0.4, 0.05, 0.05, 0x3a3f46, X, 11.9, -1.2);
}

// ---------- 4. os mapas ----------
// peças que as duas cidades usam
const pecasPt = T => {
  const { faixa, casa, sr, um, luzes } = T, CORES = [0xf4d58a, 0xf2efe6, 0xe9a88a, 0xbcd4dc, 0xf0b9a4, 0xd9e2c8, 0xf6e3b8, 0xe2c0c8];
  return {
    CORES,
    // trilhos do elétrico na avenida e o ponto dele, na calçada do outro lado
    trilhos() {
      const B = T.b.B; [14.35, 15.65].forEach(z => B.cx(200, 0.02, 0.09, 0x9aa0a6, 10, 0.004, z));
      const S = T.b.S; S.cil(0.05, 0.05, 2.5, 0x3a3f46, -11, 1.25, 17.6, 6); S.cx(0.7, 0.55, 0.06, 0xf0b323, -11, 2.45, 17.6); S.cx(0.44, 0.1, 0.08, 0x3a3f46, -11, 2.45, 17.6); S.cx(2.4, 0.1, 0.5, 0x7a5c3c, -14, 0.48, 18.2); [-15, -13].forEach(x => S.cx(0.1, 0.48, 0.4, 0x3a3f46, x, 0.24, 18.2));
    },
    ponto: (x, z) => z > 16 && Math.abs(x + 14) < 8, // sem árvore na frente do ponto do elétrico
    // calçada de pedra branca com ondas escuras
    calcada(z0, z1, x0, x1) {
      faixa(x0, x1, z0, z1, 0xefe9da, 0.02); const m = (z0 + z1) / 2, l = z1 - z0;
      [[-0.2, 0.5], [0.27, 0.36]].forEach(([d, e]) => { const s = new THREE.Shape(), y = (x, q) => d * l + Math.sin(x * 0.9) * l * 0.13 + q * e / 2, n = 2.2 / Math.PI; for (let x = x0; x <= x1; x += n) s.lineTo(x, y(x, 1)); for (let x = x1; x >= x0; x -= n) s.lineTo(x, y(x, -1)); const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); T.b.B.peca(g, 0x59606a, 0, 0.035, m); });
    },
    // altura de um morro liso no ponto (x, z), para apoiar as casas
    altura: (cx, cz, rx, rz, h, pot = 1) => (x, z) => { const q = 1 - Math.pow((x - cx) / rx, 2) - Math.pow((z - cz) / rz, 2); return q > 0 ? h * Math.pow(q, pot / 2) : 0; },
    // casas encostadas subindo a encosta, em degraus
    encosta(alt, linhas, cores, o = {}) {
      linhas.forEach(([z, x0, x1], k) => { for (let x = x0; x < x1;) { const w = sr(4.6, 6.4), y = Math.max(0, alt(x + w / 2, z) - 0.6), a = Math.round(sr(o.a0 || 2, o.a1 || 3.4)); if (!(o.pula && o.pula(x, z))) casa(x + w / 2, z, w, 5.5, a, um(cores), um([0xb25a38, 0xa85030, 0xbd6a44]), { y, ht: 1.5, semPorta: k > 0 }); x += w + (sr(0, 1) < 0.16 ? 2.2 : 0.05); } });
    },
    luz: (x, y, z) => luzes.push(x, y, z)
  };
};

// Lisboa: a praça amarela com o arco, o castelo na colina, a ponte vermelha, a torre no rio e os jacarandás
CENARIO.registrar('lisboa', T => ({
  ceu: 0x9fd6f8, forca: 0.6, neblina: [150, 480],
  f() {
    const { terreno, ruaFundo, avenida, calcadas, faixa, agua, arv, morro, corMorro, casa, igreja, veleiro, anda, casco, poste, postes, sr, um, qtd, mata, telhado } = T, b = T.b, B = b.B, P = pecasPt(T), PI = Math.PI;
    terreno('grama', 0xeef0cc); ruaFundo(-24); avenida(-26.5, 6, 0xe6dfcd); P.trilhos();
    calcadas((S, x, z, s, t) => P.ponto(x, z) || arv(S, x, z, s, t ? 0x8f74c4 : 0x5c7f42)); // jacarandás floridos e plátanos
    P.calcada(-34.4, -31.2, -130, 138);
    // o rio largo, com cais de pedra
    faixa(-300, 310, -58.5, -34.4, 0xe4dac4, 0.0); B.cx(620, 0.7, 0.8, 0xd2c8b0, 5, 0.2, -58.6); agua(-59, -330, 0x7cc4d4, 0x2f7fae);
    // colina da esquerda: casario em degraus e o castelo no alto
    const cx = -112, cz = -66, rx = 62, rz = 37, h = 25, alt = P.altura(cx, cz, rx, rz, h, 1.35);
    morro(cx, cz, rx, rz, h, corMorro(0xb9b487, 0x7f9a58, h), { rug: 0.01, pot: 1.35 });
    P.encosta(alt, [[-36, -146, -56], [-42.5, -152, -55], [-49, -152, -56], [-55.5, -150, -58], [-62, -92, -57]], P.CORES);
    mata(B, -74, -53, -60, -34, 12, [0x5d7a44, 0x44603a], 1.1, 1.9, (x, z) => alt(x, z) - 0.4);
    const by = h - 1.6, M = 0xd8c6a0, M2 = 0xc4b189;
    B.cx(34, 7, 1.4, M, -112, by + 3, -58); B.cx(34, 7, 1.4, M, -112, by + 3, -74); [-129, -95].forEach(x => B.cx(1.4, 7, 17, M, x, by + 3, -66));
    for (let x = -128; x <= -96; x += 1.9) B.cx(1, 1, 1.5, M, x, by + 7, -58);
    [[-129, -58], [-95, -58], [-112, -58], [-129, -74], [-95, -74], [-104, -70]].forEach(([x, z], k) => { const a = k === 5 ? 13 : 10; B.cx(4.6, a, 4.6, M2, x, by + a / 2, z); [-1.8, 0, 1.8].forEach(q => { B.cx(1, 1, 0.8, M2, x + q, by + a + 0.5, z + 1.9); B.cx(0.8, 1, 1, M2, x + 1.9, by + a + 0.5, z + q); B.cx(0.8, 1, 1, M2, x - 1.9, by + a + 0.5, z + q); }); });
    mata(B, -140, -84, -62, -50, 26, [0x4f6b3c, 0x5d7a44, 0x44603a], 1.4, 2.4, (x, z) => alt(x, z) - 0.6); P.luz(-112, by + 9, -57); P.luz(-129, by + 11, -57); P.luz(-95, by + 11, -57);
    // a praça amarela à beira do rio: arcadas dos dois lados e o arco grande ao fundo da rua
    const AM = 0xf2c75a, BR = 0xf6f0e0, px = 82;
    faixa(px - 34, px + 34, -57.5, -35, 0xe9e2d2, 0.03);
    const arcada = (x, z, n, ry) => B.em(x, 0, z, ry, () => { const c = n * 3.1; B.cx(c, 4.6, 5.5, AM, 0, 6.1, 0); B.cx(c, 3.8, 3.6, 0xd8ab48, 0, 1.9, -0.9); B.cx(c + 0.4, 0.4, 6, BR, 0, 3.9, 0); B.cx(c + 0.5, 0.35, 6.1, BR, 0, 8.5, 0); telhado(B, 0, 8.6, 0, c + 0.4, 1.8, 6, 0xb25a38); for (let k = 0; k <= n; k++) B.cx(0.55, 3.8, 0.7, BR, -c / 2 + k * 3.1, 1.9, 2.4); for (let k = 0; k < n; k++) { const q = -c / 2 + (k + 0.5) * 3.1; B.cx(1.5, 2.3, 0.08, BR, q, 6.2, 2.76); b.J.em(x, 0, z, ry, () => b.J.cx(1.05, 1.9, 0.1, 0, q, 6.2, 2.78)); } });
    arcada(px - 24, -55, 9, 0); arcada(px + 24, -55, 9, 0); arcada(px - 37.5, -45.5, 5, PI / 2); arcada(px + 37.5, -45.5, 5, -PI / 2);
    // arco: dois pés, abóbada, ático e estátuas
    const s = new THREE.Shape(); s.moveTo(-6.5, 0); s.lineTo(6.5, 0); s.lineTo(6.5, 13); s.lineTo(-6.5, 13); s.closePath(); const v = new THREE.Path(); v.moveTo(-2.7, 0.02); v.lineTo(-2.7, 6.4); v.absarc(0, 6.4, 2.7, PI, 0, true); v.lineTo(2.7, 0.02); v.closePath(); s.holes.push(v);
    B.peca(new THREE.ExtrudeGeometry(s, { depth: 5, bevelEnabled: false, curveSegments: 12 }), BR, px, 0, -57.5);
    [-5.4, -3.7, 3.7, 5.4].forEach(a => { B.cil(0.42, 0.5, 9.4, 0xffffff, px + a, 4.9, -52, 10); B.cx(1.2, 0.5, 1.2, 0xe4dcc8, px + a, 9.8, -52); }); B.cx(14, 0.7, 6, 0xe4dcc8, px, 10.6, -55); B.cx(14, 0.5, 6, 0xffffff, px, 13.2, -55); B.cx(6, 1.6, 4, BR, px, 14.2, -55);
    [-1.6, 0, 1.6].forEach((a, k) => { B.cil(0.4, 0.6, k === 1 ? 3 : 2, 0xe8e0cc, px + a, k === 1 ? 16.5 : 16, -54, 8); B.esf(0.42, 0xe8e0cc, px + a, k === 1 ? 18.3 : 17.3, -54); }); P.luz(px, 5, -51);
    // no centro, uma estátua a cavalo sobre pedestal
    B.cx(4, 0.6, 4, 0xffffff, px, 0.3, -44); B.cx(2.4, 3.2, 2.6, 0xf2ece0, px, 2.1, -44); B.cx(2.2, 1.1, 0.9, 0x5f8a7a, px, 4.9, -44); [-0.8, 0.8].forEach(a => B.cx(0.28, 1.1, 0.7, 0x5f8a7a, px + a, 4.0, -44)); B.cx(0.5, 1.3, 0.5, 0x5f8a7a, px + 1.1, 5.6, -44, 0, 0, -0.5); B.cx(0.55, 1.3, 0.5, 0x6f9a88, px - 0.1, 6.0, -44); B.esf(0.3, 0x6f9a88, px - 0.1, 6.9, -44);
    // igreja de cúpula branca, atrás do escritório, e quarteirões baixos dos dois lados
    B.cx(15, 9, 12, 0xf6f1e6, -34, 4.5, -49); [-1, 1].forEach(l => { B.cx(4, 15, 4, 0xf6f1e6, -34 + l * 7.4, 7.5, -43.5); B.cx(4.5, 0.4, 4.5, 0xe0d8c6, -34 + l * 7.4, 13, -43.5); B.esf(2, 0xffffff, -34 + l * 7.4, 15.2, -43.5, 1, 1.1, 1); B.cil(0.4, 0.4, 1.4, 0xf6f1e6, -34 + l * 7.4, 17.8, -43.5, 8); b.J.cx(1, 2.2, 4.1, 0, -34 + l * 7.4, 11, -43.5); });
    B.cil(5, 5.2, 4.4, 0xf6f1e6, -34, 11, -49, 20); for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2; b.J.cx(0.8, 2.4, 0.8, 0, -34 + Math.cos(a) * 4.8, 11, -49 + Math.sin(a) * 4.8, 0, -a, 0); } B.cil(5.5, 5.5, 0.4, 0xe0d8c6, -34, 13.3, -49, 20); B.esf(5, 0xffffff, -34, 13.4, -49, 1, 1.05, 1, 2); B.cil(0.9, 0.9, 2, 0xf6f1e6, -34, 19.4, -49, 10); B.esf(0.9, 0xffffff, -34, 20.5, -49); B.cx(3, 5, 0.3, 0x5a3a24, -34, 2.5, -42.9); telhado(B, -34, 9, -43.2, 8, 2.4, 0.8, 0xf6f1e6, true); P.luz(-34, 7, -42);
    const fila = (x0, x1, z, n) => { for (let x = x0; x < x1;) { const w = sr(5.6, 7.4); casa(x + w / 2, z, w, 8, Math.round(sr(n, n + 1.6)), um(P.CORES), 0xb25a38, { ht: 1.7 }); x += w + 0.05; } };
    fila(-128, -58, -14, 2.4); fila(38, 118, -14, 2.4);
    // ponte vermelha pendurada em duas torres
    const pz = -150, tb = 13, t1 = -34, t2 = 46, FE = 0xc4452f, FE2 = 0xa83a28;
    B.cx(232, 1.2, 5, FE2, 6, tb, pz); for (let x = -108; x < 121; x += 4) { B.cx(0.35, 1.8, 0.35, FE, x, tb - 1.2, pz + 2.4, 0, 0, 0.7); B.cx(0.35, 1.8, 0.35, FE, x + 2, tb - 1.2, pz + 2.4, 0, 0, -0.7); } B.cx(232, 0.35, 0.35, FE, 6, tb - 2.1, pz + 2.4);
    [t1, t2].forEach(x => { [-2.2, 2.2].forEach(d => [-1.4, 1.4].forEach(a => B.cx(0.9, 40, 0.9, FE, x + a, 20, pz + d))); for (let y = 4; y < 40; y += 6) { [-2.2, 2.2].forEach(d => { B.cx(0.4, 7, 0.4, FE, x, y + 3, pz + d, 0, 0, 0.45); B.cx(0.4, 7, 0.4, FE, x, y + 3, pz + d, 0, 0, -0.45); }); B.cx(3.6, 0.7, 5.2, FE, x, y, pz); } B.cx(4.4, 1.2, 6, FE, x, 40, pz); B.cx(8, 3, 9, 0xd8d0c0, x, 0.8, pz); P.luz(x, 41.5, pz + 3); });
    const cabo = (xa, ya, xc, yc, bar) => { const n = 14; for (let k = 0; k < n; k++) { const y = q => ya + (yc - ya) * q - bar * 4 * q * (1 - q), f = k / n, g = (k + 1) / n, x1 = xa + (xc - xa) * f, x2 = xa + (xc - xa) * g, y1 = y(f), y2 = y(g); [-2.2, 2.2].forEach(d => B.cx(Math.hypot(x2 - x1, y2 - y1) + 0.1, 0.55, 0.4, FE, (x1 + x2) / 2, (y1 + y2) / 2, pz + d, 0, 0, Math.atan2(y2 - y1, x2 - x1))); if (y2 > tb + 1) B.cx(0.14, y2 - tb, 0.14, FE, x2, (y2 + tb) / 2, pz + 2.2); } };
    cabo(t1, 40, t2, 40, 23); cabo(-108, tb, t1, 40, 5); cabo(t2, 40, 120, tb, 5); for (let x = -100; x < 116; x += 12) P.luz(x, tb + 1.4, pz + 3);
    // a torre branca dentro do rio, perto do cais
    const tx = 6, tz = -84; B.cx(17, 3.4, 13, 0xf0e8d6, tx, 1.2, tz); for (let k = 0; k < 7; k++) B.cx(1.3, 0.9, 0.7, 0xffffff, tx - 7.6 + k * 2.5, 3.3, tz + 6.2); [[-8.2, 6.2], [8.2, 6.2]].forEach(([a, c]) => { B.cil(0.9, 0.7, 2.2, 0xf6f0e2, tx + a, 3.6, tz + c, 10); B.esf(0.95, 0xffffff, tx + a, 4.8, tz + c, 1, 0.8, 1); });
    B.cx(7, 14, 7, 0xf4ecda, tx - 1, 9, tz - 2.6); B.cx(8.4, 0.6, 8.4, 0xffffff, tx - 1, 11.5, tz - 2.6); B.cx(8, 1.4, 8, 0xf4ecda, tx - 1, 16.2, tz - 2.6); [-3.6, 3.6].forEach(a => [-3.6, 3.6].forEach(c => { B.cil(0.8, 0.6, 2.4, 0xf6f0e2, tx - 1 + a, 16.8, tz - 2.6 + c, 10); B.esf(0.85, 0xffffff, tx - 1 + a, 18.1, tz - 2.6 + c, 1, 0.8, 1); })); B.cx(5, 3, 5, 0xf4ecda, tx - 1, 18, tz - 2.6); [-2, 0, 2].forEach(a => b.J.cx(1, 2.2, 0.1, 0, tx - 1 + a, 8.5, tz + 0.95)); P.luz(tx - 1, 13, tz + 2);
    // outra margem, barcos e postes
    [[-150, -225, 90, 20, 12], [-20, -235, 110, 22, 15], [130, -228, 100, 22, 13], [230, -190, 60, 30, 18]].forEach(([x, z, a, c, q]) => morro(x, z, a, c, q, corMorro(0x8f9a68, 0x6f8a50, q)));
    for (let k = 0; k < qtd(40); k++) { const x = sr(-160, 170); B.cx(sr(4, 7), sr(2.5, 5), 5, um(P.CORES), x, 1.6, -206 + sr(-2, 2)); }
    [[-70, -96, 1.2, 0.3], [-46, -118, 1.4, 2.9], [34, -112, 1.3, 0.2], [66, -90, 1.1, 2.7], [104, -104, 1.3, 0.5]].forEach(([x, z, q, r], k) => veleiro(B, x, z, q, r, k % 2 ? 0x2f5a7a : 0xffffff));
    anda(M => { casco(M, 15, 4, 2, 0xf4a63a); M.cx(11, 0.5, 4.1, 0xffffff, -0.6, 1.5, 0); M.cx(9, 1.9, 3.2, 0xf6f4ee, -0.8, 2.7, 0); M.cx(8.6, 0.8, 3.26, 0x2f4656, -0.8, 2.9, 0); M.cx(9.4, 0.2, 3.6, 0xffffff, -0.8, 3.8, 0); M.cx(1.6, 1.4, 1.8, 0xf4a63a, -1.6, 4.5, 0); }, null, -170, 190, 5, 0, -74, 0.1);
    for (let x = -26; x < 44; x += 9) if (Math.abs(x - 20.7) > 4) arv(B, x, -40 + sr(-1, 1), 1.25, x % 2 ? 0x8f74c4 : 0x9a80cc); postes(-30.6);
  }
}));

// Porto: o rio no meio, as casas coloridas na outra margem, a ponte de ferro em arco, a torre alta e os barcos de barris
CENARIO.registrar('porto', T => ({
  ceu: 0xb6d6ea, forca: 0.55, tarde: 0xffb070, neblina: [140, 460],
  f() {
    const { terreno, ruaFundo, avenida, calcadas, faixa, agua, arv, morro, corMorro, casa, anda, casco, postes, sr, um, mata, telhado } = T, b = T.b, B = b.B, P = pecasPt(T), PI = Math.PI;
    terreno('grama', 0xe2ecc8); ruaFundo(-24); avenida(-26.5, 6, 0xd6d0c4); P.trilhos();
    calcadas((S, x, z, s, t) => { if (P.ponto(x, z)) return; arv(S, x, z, s, t ? 0x4c7040 : 0x64824a); if (t) [[-0.9, 2.6, 0.6], [0.8, 2.9, 0.8], [0.1, 2.3, 1.1]].forEach(([a, y, c]) => S.esf(0.2 * s, 0xd8486a, x + a * s, y * s, z + c * s, 1, 1, 1, 0)); }); // plátanos e cameleiras em flor
    P.calcada(-34.4, -31.2, -130, 138);
    faixa(-300, 310, -60, -34.4, 0xcfc5b2, 0.0); B.cx(620, 0.9, 1, 0xb8ae9c, 5, 0.2, -60.2); agua(-60.5, -330, 0x6fa3a8, 0x3f7488);
    // deste lado: armazéns compridos de telhado de barro e barris no cais
    const armazem = (x, z, n) => { for (let k = 0; k < n; k++) { const q = x + k * 9.2; casa(q, z, 9, 12, 1, k % 2 ? 0xf4efe2 : 0xeee4cf, 0xb05a3a, { deZ: true, ht: 2.8, porta: 0x6a2434 }); B.cil(0.7, 0.7, 0.12, 0xf4efe2, q, 4.4, z + 6.3, 14, PI / 2); } };
    armazem(-126, -46, 7); armazem(42, -46, 4);
    const barril = (M, x, y, z) => { M.cil(0.52, 0.52, 1.3, 0x7a4e2c, x, y, z, 10, PI / 2); M.cil(0.56, 0.56, 0.12, 0x3a3f46, x, y, z - 0.35, 10, PI / 2); M.cil(0.56, 0.56, 0.12, 0x3a3f46, x, y, z + 0.35, 10, PI / 2); };
    [[-54, -52], [-42, -54], [-30, -53], [34, -54], [82, -53]].forEach(([x, z]) => { for (let k = 0; k < 4; k++) barril(B, x + k * 1.12, 0.55, z); for (let k = 0; k < 3; k++) barril(B, x + 0.56 + k * 1.12, 1.5, z); for (let k = 0; k < 2; k++) barril(B, x + 1.12 + k * 1.12, 2.45, z); });
    // a outra margem: cais, casas altas e estreitas coloridas e a cidade subindo o morro
    const cx = -46, cz = -156, rx = 118, rz = 45, h = 36, alt = P.altura(cx, cz, rx, rz, h, 1.5), RIB = [0xe8b23a, 0xc4553a, 0x4f7fb0, 0xf2efe6, 0xd98a5a, 0x6f9a7a, 0xf0d27a, 0xb84a4a, 0x8fb0c8, 0xe9a8a0];
    morro(cx, cz, rx, rz, h, corMorro(0x9a9474, 0x6f8a54, h), { rug: 0.01, pot: 1.5 }); B.cx(150, 1.8, 12, 0xb8ae9c, -52, 0.5, -107);
    const fachada = (x, y, z, w, a, cor) => { const hh = a * 2.9; (sr(0, 1) < 0.22 ? b.Z : b.C).cx(w, hh, 6, cor, x, y + hh / 2, z, 0, 0, 0, [Math.max(1, Math.round(w / 2.6)), a]); telhado(B, x, y + hh, z, w + 0.4, 1.4, 6.6, um([0xb25a38, 0xa85030])); if (sr(0, 1) < 0.5) for (let k = 1; k < a; k++) B.cx(w * 0.8, 0.5, 0.5, 0x3a3f46, x, y + k * 2.9 + 0.3, z + 3.15); };
    for (let x = -124; x < 16;) { const w = sr(3.4, 5); fachada(x + w / 2, 1.2, -108, w, Math.round(sr(3.6, 5.4)), um(RIB)); x += w + 0.04; }
    [[-115.5, -122, 24], [-123, -126, 24], [-130.5, -124, 20], [-138, -114, 12], [-146, -100, 2]].forEach(([z, x0, x1]) => { for (let x = x0; x < x1;) { const w = sr(3.8, 5.6); fachada(x + w / 2, Math.max(0.4, alt(x + w / 2, z) - 1.4), z, w, Math.round(sr(2.6, 4)), um(P.CORES.concat(RIB))); x += w + (sr(0, 1) < 0.14 ? 2.4 : 0.04); } });
    for (let x = -120; x < 14; x += 11) P.luz(x, 3.4, -103); for (let k = 0; k < 5; k++) { const x = -112 + k * 26; B.cx(2.6, 0.1, 2.6, um([0xf2efe6, 0xc4553a]), x, 3.6, -103, 0.08); B.cil(0.05, 0.05, 2.4, 0x8a8f96, x, 2.4, -103, 5); }
    // torre alta de pedra no alto do morro e a sé de duas torres
    const ty = alt(-70, -146) - 1, G1 = 0xd8cfbc, G2 = 0xb8ae98; B.cx(7.5, 16, 7.5, G1, -70, ty + 8, -146); B.cx(8.6, 0.8, 8.6, G2, -70, ty + 16, -146); B.cx(6, 10, 6, G1, -70, ty + 21, -146); B.cx(7, 0.7, 7, G2, -70, ty + 26, -146); B.cil(2.2, 2.8, 6, G1, -70, ty + 29, -146, 8); B.cil(2.6, 2.6, 0.5, G2, -70, ty + 32, -146, 8); B.esf(2, G1, -70, ty + 32.4, -146, 1, 1.3, 1); B.cx(0.25, 3, 0.25, 0x4a4a4a, -70, ty + 36, -146); B.cx(1.3, 0.25, 0.25, 0x4a4a4a, -70, ty + 36.4, -146);
    [[-73.2, 14], [-66.8, 14], [-73.2, 24.6], [-66.8, 24.6]].forEach(([x, y]) => { B.cil(0.4, 0.5, 2.2, G2, x, ty + y + 3, -142.8, 6); }); [6, 12, 21].forEach(y => b.J.cx(1.8, 3.6, 0.2, 0, -70, ty + y, y > 16 ? -142.95 : -142.2)); P.luz(-70, ty + 27, -141);
    const sy = alt(-18, -140) - 1; B.cx(12, 11, 16, 0xcfc4ae, -18, sy + 5.5, -146); telhado(B, -18, sy + 11, -146, 12.6, 3, 16.6, 0xb05a3a, true); [-1, 1].forEach(l => { B.cx(5, 18, 5, 0xc4b89f, -18 + l * 7, sy + 9, -138.5); B.cx(5.6, 0.6, 5.6, 0xa89c84, -18 + l * 7, sy + 18, -138.5); B.esf(1.8, 0xe4dcca, -18 + l * 7, sy + 18.8, -138.5, 1, 1, 1); b.J.cx(1.3, 2.6, 5.1, 0, -18 + l * 7, sy + 14.5, -138.5); }); B.cil(1.9, 1.9, 0.3, 0xa89c84, -18, sy + 8, -137.9, 16, PI / 2); b.J.cil(1.5, 1.5, 0.4, 0, -18, sy + 8, -137.8, 16, PI / 2);
    // o penhasco da direita com o mosteiro redondo
    morro(142, -112, 36, 38, 30, corMorro(0x7f8a58, 0x6f8a50, 30, 0.35, 0x9a8f80), { rug: 0.1, s: 2 });
    B.cil(8, 8, 9, 0xf2ecdc, 138, 33, -112, 22); B.cil(8.6, 8.6, 0.6, 0xd8cfbc, 138, 37.6, -112, 22); B.esf(7.4, 0xc9bfa8, 138, 37.6, -112, 1, 0.62, 1, 2); B.cil(1, 1, 2, 0xf2ecdc, 138, 43, -112, 10); B.cx(20, 6, 8, 0xf2ecdc, 154, 31, -112); telhado(B, 154, 34, -112, 20.6, 2, 8.6, 0xb05a3a); [-5, 0, 5].forEach(a => b.J.cx(1.3, 2.6, 0.2, 0, 138 + a, 33, -104 - Math.abs(a) * 0.28)); P.luz(138, 38, -102);
    // a ponte de ferro: dois tabuleiros e um arco enorme
    const x0 = 22, x1 = 118, pz = -104, yb = 5, yt = 30, xm = (x0 + x1) / 2, vao = (x1 - x0) / 2 - 6, FE = 0x5f6f7a, FE2 = 0x4a5863;
    B.cx(x1 - x0 + 30, 1, 5, FE2, xm + 2, yt, pz); B.cx(x1 - x0 + 2, 0.8, 5, FE2, xm, yb, pz); for (let x = x0 - 10; x < x1 + 16; x += 3) B.cx(0.16, 1.2, 0.16, FE, x, yt + 1, pz + 2.4); B.cx(x1 - x0 + 30, 0.16, 0.16, FE, xm + 2, yt + 1.6, pz + 2.4);
    const arco = (q, k) => { const g = q * 2 - 1; return [xm + g * vao, 1.5 + (k ? 24.5 : 27.6) * (1 - g * g) - (k ? 0 : 0) * g * g]; }, NN = 22;
    for (let i = 0; i < NN; i++) [-2.1, 2.1].forEach(d => {
      const A = arco(i / NN, 0), C = arco((i + 1) / NN, 0), D = arco(i / NN, 1), E = arco((i + 1) / NN, 1), liga = (p, q, e) => B.cx(Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.1, e, e, FE, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, pz + d, 0, 0, Math.atan2(q[1] - p[1], q[0] - p[0]));
      liga(A, C, 0.75); liga(D, E, 0.6); liga(i % 2 ? A : D, i % 2 ? E : C, 0.3);
      if (i % 2 === 0 && A[1] < yt - 1) B.cx(0.45, yt - A[1], 0.45, FE, A[0], (yt + A[1]) / 2, pz + d); if (i % 2 && D[1] > yb + 1) B.cx(0.2, D[1] - yb, 0.2, FE, D[0], (D[1] + yb) / 2, pz + d);
    });
    [[x0 - 2, 30], [x1 + 1, 30]].forEach(([x, y]) => { B.cx(5, y, 7, 0xb8ae9c, x, y / 2, pz); B.cx(6, 0.8, 8, 0xcfc6b4, x, y, pz); }); for (let x = x0; x < x1; x += 10) { P.luz(x, yt + 2.2, pz + 2.6); P.luz(x + 5, yb + 1.6, pz + 2.6); }
    // barcos de barris, de vela quadrada, e a lancha que passa
    const rabelo = (M, x, z, s, ry) => M.em(x, 0, z, ry, () => { casco(M, 11 * s, 2.6 * s, 1 * s, 0x6a4a30); M.cx(1.2 * s, 1.6 * s, 0.4 * s, 0x6a4a30, -5.2 * s, 1.2 * s, 0, 0, 0, 0.5); M.cil(0.09 * s, 0.12 * s, 8 * s, 0x5a4028, 0.4 * s, 4.2 * s, 0, 6); M.cil(0.07 * s, 0.07 * s, 5 * s, 0x5a4028, 0.4 * s, 7.4 * s, 0, 5, PI / 2); M.cx(0.1 * s, 4.4 * s, 4.6 * s, 0xf6efdc, 0.6 * s, 5.1 * s, 0); M.cx(0.12 * s, 1.1 * s, 4.62 * s, 0xb8483a, 0.62 * s, 4.6 * s, 0); for (let k = 0; k < 4; k++) barril(M, (-3.6 + k * 0.9) * s, 1.4 * s, 0); });
    [[-66, -70, 1.1, 0.5], [-44, -80, 1.2, 0.35], [-14, -72, 1.1, 0.6], [44, -76, 1.2, 2.7], [78, -70, 1.1, 0.4], [6, -90, 1.2, 0.3]].forEach(([x, z, s, r]) => rabelo(B, x, z, s, r));
    anda(M => rabelo(M, 0, 0, 1.15, 0), null, -170, 112, 3, 0, -87, 0.08);
    // quarteirões baixos dos dois lados do escritório
    const fila = (xa, xb, z) => { for (let x = xa; x < xb;) { const w = sr(4.8, 6.4); casa(x + w / 2, z, w, 8, Math.round(sr(2.5, 4)), um(P.CORES.concat(RIB)), 0xb25a38, { ht: 1.6 }); x += w + 0.05; } }; fila(-128, -58, -14); fila(38, 118, -14);
    [[180, -190, 70, 30, 30], [80, -240, 90, 24, 24], [-190, -170, 60, 40, 34]].forEach(([x, z, a, c, q]) => morro(x, z, a, c, q, corMorro(0x6f8a58, 0x5f7f4a, q)));
    mata(B, 118, 160, -90, -76, 14, [0x4f6b3c, 0x5d7a44], 1.6, 2.8); for (let x = -22; x < 34; x += 9) if (Math.abs(x - 20.7) > 4) arv(B, x, -41 + sr(-1, 1), 1.25, 0x5c7f42); postes(-30.6);
  }
}));
