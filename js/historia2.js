// Idle Advocacia 3.0 — modo história, PARTE 2: "O mundo é a cidade grande". 18 capítulos contados pelos países.
// A carta da capital (fim da parte 1) era o convite para correr o mundo. Personagens e nomes inventados.
//
// Corre AO LADO da parte 1: fora do Brasil anda a parte 2; no Brasil anda a parte 1 e, quando ela termina, a parte 2.
// Assim quem está no meio da parte 1 não perde nem pula nada. O motor é o de js/historia.js; aqui ficam só os textos.
// Estado no jogo salvo (novo e opcional): S.hist2.p2 = { cap, ini, ok, fj, feitos }. As escolhas ficam em S.hist2.esc (chaves m_…).
//
// Cada capítulo: pais (onde acontece; sem ele, em qualquer lugar), m (missões), ini e fim (cenas), quando (espera isto para abrir)
// e linha (a linha da Carta dos Sete que ele revela). Quem fala: p_pt, p_us, p_gb… é o parceiro do país, seja quem for
// (PAISES.xx.personagem).
{
  const P = HIST.PERS, W = k => VIAGEM.mundo(k), temP = k => PAISES[k] && !PAISES[k].breve;
  ORDEM_PAISES.slice(1).forEach(k => Object.defineProperty(P, 'p_' + k, { get: () => P[PAISES[k].personagem] || P.otavio }));
  P.iris = { n: 'Dra. Íris Falcão', c: 'dona da Falcão Mundial', svg: () => HIST.rosto({ fundo: '#1f3a3a', pele: '#e3b48e', cab: '#2a1a1e', est: 'penteado', roupa: '#1c1f24', gola: '#c9a227', brinco: 1, oculos: '#c9a227', cora: false }) };
  P.zulmira = { n: 'Dona Zulmira', c: 'avó da Naomi', svg: () => HIST.rosto({ fundo: '#6a4f8a', pele: '#7a4a2c', sombra: '#693d22', cab: '#dcd8d0', est: 'coque', roupa: '#d9a93a', gola: '#f6f1e4', oculos: '#5a3a2a', brinco: 1, ruga: 1, sob: '#9a958c' }) };

  // ---------- missões que valem de qualquer lugar (olham o escritório do país, mesmo com o jogador longe) ----------
  const f = (q, t, cam) => ({ q, t, cam }), r = (q, t) => [q, t], o = t => ({ q: 'otavio', t }), eu = t => ({ q: 'eu', t });
  const escolha = (k, t, op) => ({ esc: 'm_' + k, q: 'eu', t, op });
  const lugar = (k, c = 0) => PAISES[k].cidades ? PAISES[k].cidades[c] : PAISES[k].nome;
  const sent = k => ({ pais: k, t: () => 'Ganhe a primeira sentença ' + PAISES[k].em, p: () => [(W(k) || {}).life > 0 ? 1 : 0, 1], alvo: 'forum', um: 1 });
  const andar = (k, c, n) => ({ pais: k, t: () => 'Construa o ' + n + 'º andar em ' + lugar(k, c), p: () => { const w = W(k); return [!w ? 0 : (w.filial || 0) > c ? n : (w.filial || 0) === c ? Math.min(n, w.n - 1) : 0, n]; }, alvo: 'obra' });
  const cidadeN = (k, c) => ({ pais: k, t: () => 'Abra o escritório em ' + lugar(k, c), p: () => [Math.min(c, (W(k) || {}).filial || 0), c], alvo: 'fil', um: 1 });
  const conta = (k, chave, n, t) => ({ pais: k, t, p: s => [Math.min(n, s.cont[chave] || 0), n], alvo: 'forum' });
  const mundial = n => ({ t: 'Chegue a +' + n + '% de bônus mundial', p: s => [Math.min(n, s.cont.mundo || 0), n], alvo: 'sede' });
  const inter = n => ({ t: n === 1 ? 'Termine 1 caso internacional' : 'Termine ' + n + ' casos internacionais', p: s => [Math.min(n, s.cont.casoInt || 0), n], alvo: 'sede', inter: 1 });

  HIST.CAPS2.push(
    { t: 'A mala do Dr. Otávio', pais: 'pt', quando: () => (W('pt') || {}).life > 0,
      m: [sent('pt'), andar('pt', 0, 1)],
      ini: [
        f('otavio', '{voce}, aqui é o Otávio, por telefone. Que saudade de Lisboa… e olhe que eu nunca fui.', 'perto'),
        eu('Nunca foi? Mas o senhor fala daí como quem conhece cada rua!'),
        o('Conheço por cartas. Tenho uma mala pronta há mais de cinquenta anos, embaixo da cama. Qualquer dia eu conto.'),
        r('p_pt', 'Uma mala pronta há cinquenta anos? Isso tem história. Ponha o primeiro andar de pé, que ele acaba por contar.')
      ],
      fim: [
        f('p_pt', 'Primeiro andar! Ligue ao seu mentor, que eu também quero ouvir.', 'andar1'),
        o('Está bem. Éramos sete amigos num congresso de estudantes, um de cada país. Prometemos abrir, juntos, um escritório no mundo inteiro.'),
        o('Eu fiquei: meu pai adoeceu, vieram os clientes, veio a vida. A mala continuou pronta.'),
        eu('Então a viagem que eu estou fazendo…'), o('…é a que eu não fiz. Vá devagar e olhe tudo por mim.')
      ] },
    { t: 'Sete amigos numa foto', pais: 'pt',
      m: [andar('pt', 0, 3), conta('pt', 'regra_pt', 3, 'Aproveite 3 paradas do elétrico')],
      ini: [
        f('p_pt', 'Encontrei uma fotografia entre os livros do meu professor, o Anselmo: sete jovens numa escadaria. O terceiro tem a cara do Dr. Otávio!', 'perto'),
        o('Sou eu, com mais cabelo! O do chapéu é o Anselmo. Naquele dia nós escrevemos a Carta dos Sete: uma linha de cada um.'),
        o('Rasgamos a folha em sete tiras, e cada um levou a sua. A carta só estaria pronta quando nos juntássemos de novo.')
      ],
      fim: [
        f('p_pt', 'O professor Anselmo já partiu, mas guardava tudo. Vou procurar a tira dele.', 'rec'),
        escolha('foto', 'O que você faz com a fotografia?', [
          { t: 'Mando uma cópia ao Dr. Otávio, numa moldura.', b: 'diam', r: [r('otavio', 'Chegou hoje. A Dona Rosa disse que eu era bonito. “Era”, ela disse.')] },
          { t: 'Penduro na recepção de Lisboa.', b: 'din', r: [r('p_pt', 'Os clientes perguntam quem são. Eu digo: os fundadores.')] },
          { t: 'Levo comigo e vou atrás dos outros.', b: 'imp', r: [r('otavio', 'Então leve um casaco. Um deles morava em lugar frio.')] }
        ])
      ] },
    { t: 'A oferta de Íris Falcão', pais: 'pt',
      m: [cidadeN('pt', 1)],
      ini: [
        f('iris', '{Doutor}? Íris Falcão, da Falcão Mundial. Temos oitenta escritórios. Vim comprar o oitenta e um: o seu.', 'rua'),
        eu('O {esc} não está à venda.'),
        f('iris', 'Ainda não. Pense no Porto: se eu chegar primeiro, você vai precisar de mim.', 'rua'),
        r('p_pt', 'Então chegamos nós primeiro. Vamos ao Porto!')
      ],
      fim: [
        f('p_pt', 'O Porto é nosso. E ela ficou sem a sala com vista para o rio.', 'perto'),
        f('iris', 'Rápid{o}. Eu gosto. Diga o seu preço.', 'rua'),
        escolha('iris', 'O que você responde à Dra. Íris?', [
          { t: '“O meu escritório tem nome de gente, não número.”', b: 'diam', r: [r('iris', 'Que frase bonita. Vou mandar imprimir. Sem ironia.')] },
          { t: '“E se eu comprasse o seu?”', b: 'imp', r: [r('iris', 'Ha! Há anos ninguém me fazia rir numa segunda-feira.')] },
          { t: '“Hoje não. Aceita um pastel de nata?”', b: 'din', r: [r('iris', 'Aceito o pastel. O resto, voltamos a conversar.')] }
        ])
      ] },
    { t: 'A tira do professor Anselmo', pais: 'pt', linha: 'pt',
      m: [andar('pt', 1, 3)],
      ini: [
        f('p_pt', 'Descobri! O professor deixou a tira dentro de um livro, e o livro está numa livraria do Porto. Só não me lembro de qual.', 'rua'),
        o('O Anselmo escondia tudo em livros. Uma vez perdeu o almoço assim.')
      ],
      fim: [
        f('p_pt', 'Achei, na página cem: “Que a palavra dada valha tanto quanto a escrita.”', 'andar3'),
        o('É a letra dele. A minha tira está na mala; um dia eu leio para você.'),
        o('Procure agora a Zulmira, a única de nós que era de Minas. Casou e foi morar em Nova York.'),
        r('p_pt', 'Vá descansad{o}: eu cuido da casa por aqui. E mande notícias!')
      ] },
    { t: 'A neta da Zulmira', pais: 'us', quando: () => (W('us') || {}).life > 0,
      m: [sent('us'), conta('us', 'regra_us', 3, 'Receba 3 sentenças decididas pelo júri')],
      ini: [
        f('p_us', 'Espere aí. Você disse “Zulmira, de Minas, que foi para Nova York”?', 'perto'),
        eu('Disse. Você conhece?'),
        r('p_us', 'Todo domingo, às onze, com pão de queijo. É a minha avó.'),
        o('A neta da Zulmira! O mundo é do tamanho de uma praça.')
      ],
      fim: [
        f('zulmira', 'Alô? É do escritório do Otávio? Aquele sem-vergonha ficou de me escrever em 1971!', 'perto'),
        o('Escrevi! Só esqueci de pôr no correio. A carta está aqui na mala.'),
        r('zulmira', 'Cinquenta e cinco anos com a carta na mala. Continua igualzinho.'),
        r('p_us', 'Vovó quer conhecer você. Mas antes ela quer ver o prédio crescer, da janela dela.')
      ] },
    { t: 'Doze cadeiras', pais: 'us',
      m: [andar('us', 0, 3), conta('us', 'regra_us', 12, 'Receba 12 sentenças decididas pelo júri')],
      ini: [
        f('p_us', 'O júri são doze cadeiras. Minha avó limpou aquela sala por vinte anos, antes de eu nascer.', 'forum'),
        r('p_us', 'Ela ouvia os advogados e, em casa, repetia para a minha mãe com palavras simples. Foi assim que eu quis ser advogada.')
      ],
      fim: [
        f('zulmira', 'Eu conheço essas doze cadeiras uma por uma. A terceira range.', 'forum'),
        escolha('juri', 'O que você pergunta à Dona Zulmira?', [
          { t: '“Qual foi o melhor advogado que a senhora ouviu?”', b: 'diam', r: [r('zulmira', 'O que falou menos. E a minha neta, claro.')] },
          { t: '“Como se convence quem nunca leu uma lei?”', b: 'imp', r: [r('zulmira', 'Olhando no olho e falando como se fala na cozinha.')] },
          { t: '“A senhora aceita trabalhar conosco?”', b: 'din', r: [r('zulmira', 'De conselheira? Aceito. Com pão de queijo na sexta.')] }
        ])
      ] },
    { t: 'Os dois lados do mar',
      m: [inter(1)],
      ini: [
        r('p_us', 'Tem um caso aqui com um pé em cada país. Um escritório só não resolve.'),
        o('Foi para isso que nós sete inventamos a Rede! Os dois lados trabalham, os dois recebem.'),
        r('p_us', 'Quando o botão do caso aparecer, procure o aviso “Caso internacional”.')
      ],
      fim: [
        r('p_pt', 'Resolvido de cá e de lá! E nem foi preciso apanhar o avião.'),
        f('iris', 'Ouvi falar do seu caso. Os meus oitenta escritórios nem se conhecem pelo nome.', 'rua'),
        eu('Os nossos almoçam juntos pelo telefone, toda sexta.')
      ] },
    { t: 'Praia não é descanso', pais: 'us', linha: 'us',
      m: [cidadeN('us', 1), andar('us', 1, 2)],
      ini: [
        f('zulmira', 'A minha tira ficou com a minha irmã, em Miami. Ela não atende o telefone: diz que é hora da praia.', 'perto'),
        r('p_us', 'Então abrimos em Miami. Alguém tem de atender por ela.'),
        r('davi', '{voce}! É o Davi! Posso ir também? Já comprei o chapéu. Só para o caso de você deixar.')
      ],
      fim: [
        f('davi', 'Cheguei! Procurei a tira na areia o dia inteiro. Estava na geladeira, presa com um ímã.', 'rua'),
        r('zulmira', '“Que a pessoa mais simples da sala entenda o que dizemos.” Escrevi isso aos vinte e dois anos.'),
        escolha('davi', 'O Davi se queimou no sol. O que você faz?', [
          { t: 'Dou a ele uma mesa em Miami, longe da janela.', b: 'din', r: [r('davi', 'Dr. Davi, Miami. Vou mandar uma foto para a Marta!')] },
          { t: 'Mando de volta com um pote de creme.', b: 'diam', r: [r('marta', 'Chegou aqui vermelho e feliz. Já está protocolando.')] },
          { t: 'Digo que prazo não tira férias.', b: 'imp', r: [r('davi', 'É sagrado! Eu lembro! Já estou de sapato!')] }
        ])
      ] },
    { t: 'Quem cuida da casa', linha: 'br',
      m: [{ t: 'Volte a um país e receba o relatório de quem cuidou dele', p: s => [Math.min(1, s.cont.dir || 0), 1], alvo: 'pass', um: 1 }, mundial(25)],
      ini: [
        r('marta', 'Aqui é a Marta, do Brasil. A obra não parou, os clientes não pararam, e o café também não. Quem sumiu foi você.'),
        r('bruno', 'Tradução: ela está com saudade.'),
        r('marta', 'Eu não disse isso. Está no relatório, na página três.')
      ],
      fim: [
        r('marta', 'Bem-vind{o}. O relatório está na mesa. O café está quente. É só isso.'),
        o('{voce}, chegou a hora de abrir a mala. A minha tira diz: “Que ninguém fique sem ser ouvido.”'),
        o('Escrevi pensando em gente como a Dona Rosa, muito antes de conhecer a Dona Rosa.'),
        r('rosa', 'Eu ouvi meu nome! O senhor está chorando, doutor?'), o('É a poeira da mala.')
      ] },
    { t: 'Pontualidade', pais: 'gb', quando: () => (W('gb') || {}).life > 0,
      m: [sent('gb'), andar('gb', 0, 2)],
      ini: [
        f('p_gb', 'Você procura a Edith? Todos os advogados de Londres procuraram a Edith um dia. Ela chegava sempre cinco minutos antes.', 'perto'),
        o('Antes de quê?'), r('p_gb', 'De tudo.'),
        f('iris', 'Londres já é minha, {voce}. Tenho três andares na melhor rua.', 'rua'), eu('Então vou precisar de quatro.')
      ],
      fim: [
        f('p_gb', 'Segundo andar no prazo. A Edith teria gostado. Teria dito “quase cedo”, que nela era um elogio.', 'andar2'),
        r('p_gb', 'Ela deixou a biblioteca inteira para quem “não tivesse pressa”. Ninguém nunca foi buscar.')
      ] },
    { t: 'A estante da Edith', pais: 'gb', linha: 'gb',
      m: [andar('gb', 0, 4)],
      ini: [
        f('p_gb', 'São nove mil livros, e a tira está em um deles. Precisamos de um andar para a estante.', 'obra'),
        o('Procure o livro mais gasto. A Edith relia sempre o mesmo.')
      ],
      fim: [
        f('p_gb', 'O mais gasto era um livro de receitas de bolo. E, na página do bolo de cenoura: “Que a pressa nunca passe na frente do cuidado.”', 'andar4'),
        escolha('edith', 'O que você faz com os nove mil livros?', [
          { t: 'Abro a biblioteca para os estudantes do bairro.', b: 'diam', r: [r('p_gb', 'Veio gente no primeiro dia. E chegaram cinco minutos antes.')] },
          { t: 'Leio um por semana.', b: 'imp', r: [r('otavio', 'Nesse ritmo você termina em cento e setenta anos. Eu espero.')] },
          { t: 'Faço primeiro o bolo de cenoura.', b: 'din', r: [r('rosa', 'Mande a receita! A minha é melhor, mas mande.')] }
        ]),
        f('iris', 'Eu estudei nesta biblioteca, sabia? Eu era a única que chegava atrasada.', 'rua')
      ] },
    { t: 'A carta que ninguém abriu', pais: 'fr', quando: () => (W('fr') || {}).life > 0,
      m: [sent('fr'), andar('fr', 0, 2)],
      ini: [
        f('p_fr', 'O Lucien escrevia para o Dr. Otávio todos os anos. As cartas voltavam: “endereço incompleto”.', 'perto'),
        o('Eu mudei de rua em 1990…'), r('p_fr', 'São trinta e quatro cartas fechadas. Quer que eu mande?'), o('Mande uma de cada vez. Quero que durem.')
      ],
      fim: [
        f('p_fr', 'Mandei a primeira. O que dizia?', 'andar2'),
        o('“Meu amigo, hoje perdi uma causa e ganhei um cliente. Conto na próxima.” Ele sabia terminar uma carta.')
      ] },
    { t: 'Dito de um jeito bonito', pais: 'fr', linha: 'fr',
      m: [andar('fr', 0, 4), inter(3)],
      ini: [
        f('p_fr', 'O Lucien dizia que uma petição feia pode até estar certa, mas ninguém tem vontade de concordar com ela.', 'perto'),
        r('marta', 'Aqui é a Marta. Concordo com esse senhor.')
      ],
      fim: [
        o('Abri a última carta. A tira estava nela: “Que o justo seja dito de um jeito claro e bonito.”'),
        escolha('lucien', 'O que você escreve de volta à família do Lucien?', [
          { t: '“Ele nunca esteve com o endereço incompleto.”', b: 'diam', r: [r('p_fr', 'A filha dele leu em voz alta. Três vezes.')] },
          { t: '“Conto o resto na próxima.”', b: 'imp', r: [r('otavio', 'Ele ia gostar dessa. Ia mesmo.')] },
          { t: '“Venham conhecer o escritório.”', b: 'din', r: [r('p_fr', 'Vieram todos. E trouxeram o jantar.')] }
        ]),
        f('iris', 'Nos meus escritórios ninguém escreve carta. Só relatório. Estou começando a achar isso triste.', 'rua')
      ] },
    { t: 'O trem das sete e dois', pais: 'jp', quando: () => (W('jp') || {}).life > 0,
      m: [sent('jp'), andar('jp', 0, 2)],
      ini: [
        f('p_jp', 'O Isamu tem setenta e oito anos e pega o trem das sete e dois todas as manhãs. Se quiser falar com ele, é no trem.', 'perto'),
        eu('E no trem se conversa?'), r('p_jp', 'Em voz baixa. Às vezes, nem isso.')
      ],
      fim: [
        f('p_jp', 'Vocês viajaram lado a lado por quarenta minutos. O que ele disse?', 'rua'),
        eu('Nada. Mas, quando desceu, me deu um guarda-chuva.'), r('p_jp', 'Não estava chovendo.'),
        eu('Começou dez minutos depois.')
      ] },
    { t: 'O que não foi dito', pais: 'jp', linha: 'jp',
      m: [andar('jp', 0, 4)],
      ini: [
        f('p_jp', 'O Isamu aceitou vir ao escritório quando houver um andar silencioso. O quarto serve.', 'obra'),
        o('Ele sempre foi assim. No congresso, falou uma vez só. Foi a melhor frase da semana.')
      ],
      fim: [
        f('p_jp', 'Ele veio, sentou-se, olhou a janela e deixou isto na mesa: “Que o silêncio de quem nos procura também seja ouvido.”', 'andar4'),
        escolha('isamu', 'Como você agradece ao Sr. Isamu?', [
          { t: 'Devolvo o guarda-chuva, seco e dobrado.', b: 'diam', r: [r('p_jp', 'Ele sorriu. Trabalho com ele há doze anos e foi a segunda vez.')] },
          { t: 'Fico um minuto em silêncio com ele.', b: 'imp', r: [r('p_jp', 'Foi a conversa mais longa que ele teve este mês.')] },
          { t: 'Ligo para o Dr. Otávio e passo o telefone.', b: 'din', r: [r('otavio', 'Ficamos dez minutos calados. Foi ótimo.')] }
        ])
      ] },
    { t: 'A última proposta', linha: null,
      m: [mundial(45), inter(5)],
      ini: [
        f('iris', '{voce}, vou ser sincera. Eu procurava a Carta dos Sete antes de você nascer para a advocacia.', 'rua'),
        eu('Por quê?'), r('iris', 'O sétimo amigo, o Nadim, foi meu professor. Ele me contou a história, e eu quis construir a Rede sozinha.'),
        r('iris', 'Fiz oitenta escritórios. Rede, nenhuma. Mostre como é que se faz.')
      ],
      fim: [
        f('iris', 'Entendi. Você não abre escritórios: você deixa gente cuidando.', 'rua'),
        escolha('iris2', 'O que você propõe à Dra. Íris?', [
          { t: '“Venha para a Rede. Com nome, sem número.”', b: 'diam', r: [r('iris', 'Escritório da Íris. Gostei. Só da Íris.')] },
          { t: '“Me leve até o Nadim.”', b: 'imp', r: [r('iris', 'Arrume a mala. Faz calor por lá.')] },
          { t: '“Primeiro, aquele pastel que ficou me devendo.”', b: 'din', r: [r('iris', 'Trouxe uma dúzia. Eu também sei esperar.')] }
        ]),
        f('pacheco', 'Íris Falcão foi minha estagiária, sabia? A única que me chamou de antiquado. E estava certa.', 'rua')
      ] },
    { t: 'Porta aberta', pais: 'ae', quando: () => (W('ae') || {}).life > 0,
      m: [sent('ae'), andar('ae', 0, 3)],
      ini: [
        f('p_ae', 'O professor Nadim nunca trancou a porta do escritório. Em quarenta anos, entrou de tudo: cliente, vizinho e um falcão.', 'perto'),
        r('iris', 'O falcão era meu. Longa história.'),
        r('p_ae', 'Ele quer ver a porta do seu escritório antes de falar da carta.')
      ],
      fim: [
        f('p_ae', 'Ele passou aqui hoje cedo. A porta estava aberta, e serviram água antes de perguntar o nome.', 'rec'),
        r('p_ae', 'Ele disse: “É aqui.” E pediu para chamar os outros.')
      ] },
    { t: 'A Carta dos Sete', pais: 'ae', linha: 'ae', premio: 20,
      m: [andar('ae', 0, 5)],
      ini: [
        o('{voce}? Estou no aeroporto. Com a mala. A Dona Rosa veio para garantir que eu entro no avião.'),
        r('rosa', 'Trouxe bolo de fubá para sete. E para o piloto.'),
        f('p_ae', 'Então precisamos de um andar para receber todo mundo. Vamos subir!', 'obra')
      ],
      fim: [
        f('otavio', 'Cheguei. Cinquenta e cinco anos depois, mas cheguei.', 'predio'),
        r('zulmira', 'Atrasado como sempre, Otávio. Me dê um abraço.'),
        f('p_ae', 'O professor Nadim trouxe a última tira: “Que quem chega de longe encontre a porta aberta.”', 'cob'),
        { card: 'carta7' },
        r('p_pt', 'O professor Anselmo diria que ficou bem escrita.'), r('pacheco', 'Vim só ver. Entrou um cisco no meu olho. Nos dois.'),
        escolha('lema', 'A Rede está completa. Qual vai ser o lema dela?', [
          { t: 'Ninguém fica sem ser ouvido.', b: 'diam', r: [r('rosa', 'Nem quando é só uma geladeira!')] },
          { t: 'Um escritório é gente cuidando de gente.', b: 'din', r: [r('marta', 'Vou mandar fazer a placa. Conferi a grafia três vezes.')] },
          { t: 'A porta está sempre aberta.', b: 'imp', r: [r('davi', 'Vou anotar na mão, para não esquecer!')] }
        ]),
        o('Eu trouxe a mala para lhe dar, {voce}. Está vazia: cabe tudo o que ainda falta.'),
        { card: 'fimParte2' }
      ] }
  );

  // ---------- a Carta dos Sete, na aba Sede mundial ----------
  const LINHAS = { br: 'Que ninguém fique sem ser ouvido.', pt: 'Que a palavra dada valha tanto quanto a escrita.', us: 'Que a pessoa mais simples da sala entenda o que dizemos.', gb: 'Que a pressa nunca passe na frente do cuidado.', fr: 'Que o justo seja dito de um jeito claro e bonito.', jp: 'Que o silêncio de quem nos procura também seja ouvido.', ae: 'Que quem chega de longe encontre a porta aberta.' };
  const feitos = () => (HIST.estado().p2 || {}).feitos || {};
  const achada = k => HIST.CAPS2.some((c, i) => c.linha === k && feitos()[i + 1]);
  const lista = todas => `<ul class="gl-c">${ORDEM_PAISES.map(k => { const a = todas || achada(k); return `<li class="${a ? '' : 'falta'}">${VIAGEM.bandeira(PAISES[k])}<span>${a ? '“' + LINHAS[k] + '”' : temP(k) ? 'ainda não encontrada' : 'em breve'}</span></li>`; }).join('')}</ul>`;
  HIST.carta = () => Object.keys(feitos()).length ? `<h3 class="sub">A Carta dos Sete · ${ORDEM_PAISES.filter(achada).length} de 7</h3>${lista()}` : '';
  HIST.cartao7 = () => lista(true);
  const LEMAS = ['Ninguém fica sem ser ouvido.', 'Um escritório é gente cuidando de gente.', 'A porta está sempre aberta.'];
  HIST.lema = () => { const e = HIST.estado().esc || {}; return e.m_lema === undefined ? '' : LEMAS[e.m_lema]; };
  // o capítulo de agora pede um caso internacional? (js/casos.js dá a vez a ele)
  HIST.querCaso = () => { const c = HIST.cap2(); return !!c && c.c.m.some((m, j) => m.inter && !c.e.ok[j]); };
}
