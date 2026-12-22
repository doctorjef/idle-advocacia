// Idle Advocacia 2.7 — casos especiais: um caso com nome, provas, audiência e 3 escolhas do jogador.
// Valem no jogo todo (Brasil, Portugal, Estados Unidos e os próximos países). Aparecem principalmente durante as
// obras, para ocupar a espera. Nos Estados Unidos quem decide é um júri de 12 pessoas.
// Pessoas e histórias inventadas. O Direito aqui é brincadeira do jogo, não é informação jurídica.
//
// Regra de ouro: nenhuma escolha tira dinheiro nem progresso. A pior dá um prêmio menor, e recusar não custa nada.
// A escolha certa sai da leitura do caso, não da sorte. Números em CASO; histórias em CASOS_LISTA.
// Jogo salvo (campos novos e opcionais): S.caso (o caso em andamento), S.casoT (segundos de jogo desde o último),
// S.casoV (os últimos que já saíram) e S.cont.caso, S.cont.caso3, S.cont.juri9 e S.cont.juri12.
// Viagem: o caso é do país onde começou. js/paises.js guarda S.caso junto com o escritório (LOCAIS).
const CASO = {
  descanso: 720,      // segundos de jogo entre um caso e outro, com obra em andamento
  semObra: 1500,      // o mesmo, sem obra
  obraMin: 90,        // a obra precisa ter pelo menos isto pela frente
  provas: 40,         // espera até a audiência, depois de juntar a prova
  decide: 25,         // o juiz (ou o júri) decidindo
  // prêmio: quantos segundos do que o escritório fatura agora, pelo resultado
  premio: [[0, 45, 'Acordo simples'], [2, 90, 'Vitória parcial'], [4, 150, 'Vitória'], [6, 240, 'Vitória completa']]
};
// a = área (0 Juizado … 7 Tribunais Superiores); so = só nestes países; n = nome do cliente (por país, se mudar)
// prova, perg e fim: [o que o jogador escolhe, pontos (2 forte, 1 ajuda, 0 fraca), o que acontece]
const CASOS_LISTA = [
  { k: 'galo', a: 0, t: 'O galo das quatro da manhã', n: { br: 'Dona Áurea', pt: 'Dona Amélia', us: 'Sra. Miller', gb: 'Sra. Whitlock', fr: 'Madame Aubert' }, r: { fundo: '#7a4430', pele: '#d9a07a', cab: '#cfcac2', est: 'coque', roupa: '#5f7f4a', oculos: '#5a3a2a', ruga: 1 },
    f: 'O vizinho novo quer tirar da rua o galo Tenor, que canta às quatro da manhã. Ele se mudou há um mês; o galo mora ali há seis anos.',
    prova: [['Foto do Tenor no quintal, com a data de seis anos atrás', 2, 'A data não deixa dúvida: o galo chegou primeiro.'], ['Abaixo-assinado da rua a favor do galo', 1, 'Simpático, mas os vizinhos não respondem à pergunta principal.'], ['Vídeo do galo cantando bem alto', 0, 'O vídeo ajudou o outro lado: todo mundo tapou os ouvidos.']],
    perg: [['O senhor visitou a casa antes de se mudar?', 2, '“Visitei… às quatro da tarde.” Alguém riu no fundo da sala.'], ['O senhor não gosta de animais?', 1, '“Gosto. Dormindo.” Resposta justa.'], ['O senhor canta melhor do que ele?', 0, 'O vizinho cantou. Bem. Foi um erro perguntar.']],
    fim: [['O galo já morava aqui, e a dona aceita fechar o galinheiro à noite', 2, 'Quem chegou primeiro e ainda oferece solução convence.'], ['Cantar é da natureza do galo', 1, 'É verdade, mas não resolve o sono de ninguém.'], ['Quem se incomoda que use tampão de ouvido', 0, 'A frase não caiu bem.']] },
  { k: 'bolo', a: 0, t: 'O bolo que virou panqueca', n: { br: 'Lídia, confeiteira', pt: 'Lídia, pasteleira', us: 'Emily, confeiteira', gb: 'Lydia, confeiteira', fr: 'Lydie, confeiteira' }, r: { fundo: '#a8475f', pele: '#8a5a3c', sombra: '#77492f', cab: '#1a1210', est: 'coque', roupa: '#f2efe8', brinco: 1 },
    f: 'O bolo de casamento saiu inteiro da confeitaria e chegou achatado à festa. A transportadora diz que ele já saiu torto.',
    prova: [['Foto do bolo pronto, dentro do carro, com a hora', 2, 'Inteiro, reto e lindo às 15h02. A transportadora ficou quieta.'], ['Mensagem da noiva reclamando', 1, 'Mostra o estrago, mas não quem o causou.'], ['A receita do bolo', 0, 'Todo mundo ficou com fome. Só isso.']],
    perg: [['O que estava escrito na caixa?', 2, '“Frágil. Este lado para cima.” O motorista falou bem baixinho.'], ['O senhor já tinha levado bolos antes?', 1, '“Só sofás.” Interessante.'], ['O senhor comeu um pedaço?', 0, '“Comi. Estava ótimo.” E a conversa acabou aí.']],
    fim: [['O bolo saiu inteiro, com aviso na caixa, e chegou amassado: o que aconteceu no caminho é de quem levou', 2, 'Início, meio e fim. Ninguém achou furo.'], ['A minha cliente trabalhou três dias nesse bolo', 1, 'Comoveu, mas faltou ligar o estrago à viagem.'], ['Bolo achatado também é bolo', 0, 'O outro lado concordou depressa demais.']] },
  { k: 'geladeira', a: 1, t: 'A geladeira cantora', n: { br: 'Seu Osvaldo', pt: 'Sr. Osvaldo', us: 'Sr. Walter', gb: 'Sr. Barnaby', fr: 'Monsieur Octave' }, r: { fundo: '#2f4f72', pele: '#c98e66', sombra: '#b47c56', cab: '#8a8a8a', est: 'calvo', roupa: '#6a7a8a', bigode: '#8a8a8a', ruga: 1 },
    f: 'A geladeira nova assobia a mesma música toda madrugada. A loja diz que é “um recurso moderno” e não quer trocar.',
    prova: [['Laudo do técnico: há uma peça solta no motor', 2, 'Defeito com nome e lugar. O tal recurso moderno sumiu da conversa.'], ['Gravação da geladeira assobiando', 1, 'Prova o barulho, mas não que é defeito.'], ['Bilhete da vizinha pedindo outra música', 0, 'Divertido. E inútil.']],
    perg: [['Esse “recurso” está no manual do aparelho?', 2, 'O gerente folheou o manual inteiro. Duas vezes. Não estava.'], ['Outros clientes reclamaram?', 1, '“Um ou dois…” Ajudou um pouco.'], ['O senhor gosta da música?', 0, '“Até gosto.” Não era bem isso.']],
    fim: [['Se é defeito e não está no manual, a loja troca', 2, 'Curto e claro.'], ['O meu cliente não dorme há um mês', 1, 'Ficou a pena, faltou o motivo.'], ['Geladeira tem de ficar calada', 0, 'Alguém lembrou que toda geladeira faz algum barulho.']] },
  { k: 'pousada', a: 1, t: 'Vista para o muro', n: { br: 'Camila e Rui', pt: 'Marta e Rui', us: 'Kate e Ryan', gb: 'Amelia e Hugh', fr: 'Chloé e Rémi' }, r: { fundo: '#3a8fc4', pele: '#efc6a4', cab: '#8a5a2e', est: 'longo', roupa: '#f2b84a', brinco: 1 },
    f: 'O anúncio da pousada prometia “quarto com vista para o mar”. Da janela se vê um muro. A pousada diz que o mar fica “logo atrás”.',
    prova: [['O anúncio guardado, com a promessa por escrito', 2, 'Estava lá, em letras azuis: vista para o mar.'], ['Foto da janela: um muro', 1, 'Prova o muro. Faltava provar a promessa.'], ['As malas que nem foram abertas', 0, 'Belas malas.']],
    perg: [['Da janela do quarto, o senhor consegue ver o mar?', 2, '“Se subir no muro, sim.” Obrigado, sem mais perguntas.'], ['Quantos quartos têm vista para o mar?', 1, '“Um. O do dono.” Curioso.'], ['O muro é bonito, pelo menos?', 0, '“Lindo!” E lá se foram cinco minutos sobre o muro.']],
    fim: [['Prometeu mar e entregou muro: devolva a diferença', 2, 'Difícil discordar.'], ['Foi a lua de mel deles', 1, 'Tocante. Mas e a promessa?'], ['O mar deveria ter sido mais visível', 0, 'O mar não pôde comparecer para se defender.']] },
  { k: 'padeiro', a: 2, t: 'O padeiro da madrugada', n: { br: 'Seu Tião', pt: 'Sr. Sebastião', us: 'Sr. Carl', gb: 'Sr. Samuel', fr: 'Monsieur Bastien' }, r: { fundo: '#4a3a62', pele: '#7a4a2c', sombra: '#693d22', cab: '#cfcac2', est: 'bone', roupa: '#f2efe8', bigode: '#cfcac2', ruga: 1 },
    f: 'Por dois anos ele entrou às três da manhã, mas só recebeu a partir das seis. O dono diz que ele “chegava cedo porque gostava”.',
    prova: [['Caderno de entrada, com o visto do próprio dono', 2, 'Três da manhã, dia após dia, com a assinatura do dono ao lado.'], ['Um amigo que o via sair de casa', 1, 'O amigo viu sair, mas não viu trabalhar.'], ['O avental cheio de farinha', 0, 'Padeiro com farinha: nenhuma surpresa.']],
    perg: [['A que horas o primeiro pão ficava pronto?', 2, '“Às cinco.” E quem fez o pão, se ninguém trabalhava? Silêncio.'], ['O senhor pedia para ele chegar cedo?', 1, '“Pedir, pedir… não.” Meia resposta.'], ['O pão era bom?', 0, '“O melhor do bairro!” Todos concordam. E daí?']],
    fim: [['O pão das cinco prova o trabalho das três', 2, 'A frase que todo mundo levou para casa.'], ['Ele merece descansar', 1, 'Merece. E merece receber.'], ['Ninguém gosta tanto assim de acordar cedo', 0, 'Um jurado de coração madrugador se ofendeu. O resto riu.']] },
  { k: 'costureira', a: 3, t: 'As mãos da costureira', n: { br: 'Dona Neide', pt: 'Dona Natália', us: 'Sra. Helen', gb: 'Sra. Nora', fr: 'Madame Noémie' }, r: { fundo: '#1f5248', pele: '#b98258', sombra: '#a2704a', cab: '#4a3a2e', est: 'lenco', roupa: '#d9708a', ruga: 1 },
    f: 'Depois de um acidente na máquina, a mão direita perdeu força. O benefício foi negado porque “ela ainda consegue costurar”.',
    prova: [['Exame que mede a força das duas mãos', 2, 'Os números falam: a direita ficou com a metade da força da esquerda.'], ['Receita antiga de remédio para dor', 1, 'Mostra dor, mas não quanto a mão perdeu.'], ['Carta das amigas do clube de costura', 0, 'Carinhosa, e sem nada sobre a mão.']],
    perg: [['Ela costura no mesmo ritmo de antes?', 2, '“Não. Leva o dobro do tempo.” Era isso que faltava ouvir.'], ['A máquina era antiga?', 1, '“Era.” Explica o acidente, não a perda.'], ['Que cor ela prefere?', 0, '“Azul.” O perito anotou, confuso.']],
    fim: [['Ela ainda trabalha, mas com mais esforço: a perda existe e foi medida', 2, 'Trabalhar com dificuldade não é o mesmo que estar inteira.'], ['Ela costura desde menina', 1, 'Bonita história, faltou a perda.'], ['Costurar com uma mão só é fácil', 0, 'Essa frase era do outro lado!']] },
  { k: 'pipoca', a: 4, t: 'Com quem fica o Pipoca?', n: { br: 'Renata', pt: 'Renata', us: 'Rachel', gb: 'Rebecca', fr: 'Renée' }, r: { fundo: '#7a4430', pele: '#e8c2a0', cab: '#8a3a1e', est: 'rabo', roupa: '#2f9e8a', brinco: 1 },
    f: 'O casal se separou em paz e só briga por um motivo: o cachorro Pipoca. Ela cuida dele todos os dias; ele viaja três semanas por mês.',
    prova: [['Carteira de vacinação: ela em todas as consultas', 2, 'Cinco anos de vacinas, sempre com ela.'], ['Fotos dela com o Pipoca no parque', 1, 'Fofas. Ele também trouxe as dele.'], ['O brinquedo preferido do cachorro', 0, 'O Pipoca pegou a prova e não devolveu.']],
    perg: [['Quem fica com o Pipoca quando o senhor viaja?', 2, '“Ela.” Três semanas por mês.'], ['Qual é a ração dele?', 1, '“A do saco… azul?” Quase.'], ['O senhor late?', 0, 'Pergunta retirada. O Pipoca respondeu assim mesmo.']],
    fim: [['Ele mora com quem cuida todo dia, e o outro visita quando estiver na cidade', 2, 'Bom para os três. O Pipoca abanou o rabo.'], ['Ela ama o Pipoca', 1, 'Ele também ama. Faltou o dia a dia.'], ['Vamos perguntar ao Pipoca', 0, 'O Pipoca escolheu o sanduíche do escrivão.']] },
  { k: 'relogio', a: 4, t: 'O relógio do avô', n: { br: 'Tomás', pt: 'Tomás', us: 'Thomas', gb: 'Thomas', fr: 'Thomas' }, r: { fundo: '#5a4a2e', pele: '#e0ae88', cab: '#2e2016', est: 'curto', roupa: '#3d405b', barba: '#2e2016' },
    f: 'O avô deixou um relógio de bolso “para o neto que aprendeu a dar corda nele”. Dois netos dizem que são esse neto.',
    prova: [['Carta do avô: “hoje o Tomás aprendeu a dar corda”', 2, 'A letra do avô resolveu quase tudo.'], ['Foto do Tomás menino com o relógio', 1, 'Com o relógio na mão, sim. Dando corda, não se sabe.'], ['O preço do relógio na loja', 0, 'Ninguém está brigando por dinheiro. Pegou mal.']],
    perg: [['Para que lado se dá corda nele?', 2, 'O primo girou para o lado errado. O relógio reclamou: crec.'], ['Você visitava o seu avô?', 1, '“No Natal.” Já é alguma coisa.'], ['Que horas são?', 0, '“O relógio está parado.” Pois é.']],
    fim: [['O avô escreveu o nome e explicou o motivo', 2, 'Era só respeitar o que ele quis.'], ['O meu cliente era o neto mais próximo', 1, 'Talvez. O primo diz o mesmo.'], ['Podemos cortar o relógio ao meio', 0, 'Um silêncio horrorizado.']] },
  { k: 'molho', a: 5, t: 'O molho secreto', n: { br: 'Chef Benê', pt: 'Chef Bento', us: 'Chef Ben', gb: 'Chef Benedict', fr: 'Chef Benoît' }, r: { fundo: '#2c3a50', pele: '#a8724c', sombra: '#93613e', cab: '#1d1410', est: 'cacheado', roupa: '#f4f1ea', barba: '#1d1410' },
    f: 'O ex-sócio abriu um restaurante em frente e serve um molho igualzinho. Ele tinha assinado um compromisso de guardar a receita em segredo.',
    prova: [['O compromisso de segredo, assinado por ele', 2, 'Assinatura, data e a palavra “molho”. Está tudo ali.'], ['Um cliente que achou os dois molhos iguais', 1, 'Paladar não é assinatura, mas ajuda.'], ['Uma colher do molho para o juiz provar', 0, 'O juiz agradeceu e pediu pão.']],
    perg: [['Quando o senhor criou a sua receita?', 2, '“Na semana… em que saí da sociedade.” Que inspiração rápida.'], ['O seu molho leva manjericão?', 1, '“Leva, como todo mundo.” Nem sim, nem não.'], ['O senhor me passa a receita?', 0, '“É segredo.” Pois então!']],
    fim: [['Ele prometeu guardar o segredo e serviu o segredo no almoço', 2, 'Até o ex-sócio achou a frase boa.'], ['O meu cliente criou o molho primeiro', 1, 'Sim. E a promessa?'], ['O molho dele nem é tão bom', 0, 'Se são iguais, essa doeu nos dois.']] },
  { k: 'sombra', a: 6, t: 'O guarda-chuva que virou casa', n: { br: 'Seu Anselmo', pt: 'Sr. Anselmo', us: 'Sr. Arnold', gb: 'Sr. Ansel', fr: 'Monsieur Anselme' }, r: { fundo: '#5a4a1e', pele: '#f0c8a6', cab: '#cfcac2', est: 'calvo', roupa: '#c9a227', oculos: '#3a2a1e', ruga: 1 },
    f: 'Ele vende guarda-chuvas gigantes para feiras. O fisco cobrou imposto como se cada um fosse uma casa, porque “cabe uma família embaixo”.',
    prova: [['A ficha do produto: fecha, tem cabo e pesa três quilos', 2, 'Casa que fecha e vai no ombro? O fiscal coçou a cabeça.'], ['Notas de venda para feirantes', 1, 'Mostram para quem vende, não o que é.'], ['Uma família morando embaixo do guarda-chuva', 0, 'A família gostou tanto que atrapalhou a tese.']],
    perg: [['Esta casa tem porta?', 2, '“Não.” Janela? “Não.” Endereço? “…Não.”'], ['Quantos o senhor já fiscalizou?', 1, '“Este é o primeiro.” Hum.'], ['Está chovendo lá fora?', 0, '“Está.” O juiz pediu um emprestado.']],
    fim: [['Se abre, fecha e tem cabo, é guarda-chuva', 2, 'O tamanho não muda o que a coisa é.'], ['O imposto está muito alto', 1, 'Sempre está. Mas por quê?'], ['Então cobrem como hotel', 0, 'O fiscal começou a anotar. Socorro.']] },
  { k: 'praca', a: 7, t: 'A praça de todos', n: { br: 'Associação da Praça', pt: 'Associação do Largo', us: 'Amigos do Parque', gb: 'Vizinhos da Praça', fr: 'Amigos da Praça' }, r: { fundo: '#6a1c30', pele: '#c48a5c', cab: '#20181a', est: 'cacheado', roupa: '#4fae7a', brinco: 1 },
    f: 'Uma lei nova fechou com grade a praça mais antiga da cidade. O documento da doação do terreno diz: “para uso de todos, para sempre”.',
    prova: [['O documento da doação, de cem anos atrás', 2, '“De todos, para sempre.” Difícil ser mais claro.'], ['Fotos antigas da praça cheia', 1, 'Lindas. Mostram o costume, não a regra.'], ['Um pedaço da grade', 0, 'Pesado. E ninguém sabe onde pôr.']],
    perg: [['O que o doador pediu em troca do terreno?', 2, '“Que ficasse aberto.” O silêncio fez eco.'], ['Quantas pessoas usam a praça?', 1, '“Muitas.” Ficou vago.'], ['A grade é de que cor?', 0, '“Verde.” Pelo menos combina.']],
    fim: [['A cidade aceitou o presente com uma condição, e condição se cumpre', 2, 'Os ministros se entreolharam: é isso.'], ['As crianças precisam brincar', 1, 'Todos concordam. Faltou o documento.'], ['Vamos todos pular a grade', 0, 'A segurança do tribunal ficou de olho.']] },
  // ---- só no Brasil ----
  { k: 'quadrilha', a: 0, so: ['br'], t: 'O sanfoneiro que não veio', n: { br: 'Dona Socorro' }, r: { fundo: '#c4552a', pele: '#a8724c', sombra: '#93613e', cab: '#1d1410', est: 'lenco', roupa: '#e2574c', brinco: 1 },
    f: 'O sanfoneiro recebeu adiantado e não apareceu na festa junina. Ele diz que “o combinado era só se desse”.',
    prova: [['O recibo: “pago, para tocar dia 24, às 20h”', 2, 'Dia, hora e valor. Não tem “se desse” em lugar nenhum.'], ['O cartaz da festa com o nome dele', 1, 'Mostra que ele era esperado, não que aceitou.'], ['Um prato de canjica', 0, 'Sumiu antes de ser juntado.']],
    perg: [['O senhor devolveu o dinheiro?', 2, '“Ainda não.” Nem no dia, nem depois.'], ['Onde o senhor estava naquela noite?', 1, '“Em outra festa.” Tocando? “…Dançando.”'], ['O senhor toca uma agora?', 0, 'Ele tocou. A sala toda dançou. Foco!']],
    fim: [['Recebeu para tocar, não tocou e não devolveu', 2, 'Três fatos, um resultado.'], ['A festa ficou sem música', 1, 'Que tristeza. E o pagamento?'], ['A quadrilha dançou, em todos os sentidos', 0, 'Boa piada. Zero argumento.']] },
  { k: 'pamonha', a: 1, so: ['br'], t: 'O carro da pamonha', n: { br: 'Seu Valdir' }, r: { fundo: '#b08a3a', pele: '#c98e66', cab: '#3a2a1e', est: 'bone', roupa: '#4f7f3a', bigode: '#3a2a1e' },
    f: 'Ele comprou um alto-falante “que se ouve a três ruas”. Só se ouve da calçada. A loja diz que “depende do vento”.',
    prova: [['A caixa do produto: “alcance de três ruas”', 2, 'Impresso na caixa. O vento não assinou embaixo.'], ['Teste gravado na esquina', 1, 'Prova que ouve pouco, falta a promessa.'], ['Vinte pamonhas quentinhas', 0, 'Provas consumidas em quatro minutos.']],
    perg: [['O aviso sobre o vento está na caixa?', 2, '“Não.” Nem na nota. Nem no manual.'], ['O senhor testou antes de vender?', 1, '“Na loja, sim.” A loja tem uma rua só.'], ['O senhor gosta de pamonha?', 0, '“Doce ou salgada?” Começou outra audiência.']],
    fim: [['A caixa promete três ruas: entregue três ruas', 2, 'O que se anuncia, se cumpre.'], ['Ele perdeu clientes', 1, 'Perdeu. Por culpa de quê?'], ['Que venda pamonha mais perto', 0, 'O Seu Valdir olhou feio.']] },
  // ---- só em Portugal ----
  { k: 'pasteis', a: 0, so: ['pt'], t: 'A dúzia de onze', n: { pt: 'Dona Graça' }, r: { fundo: '#2c4a6e', pele: '#e8bc98', cab: '#8a8a8a', est: 'coque', roupa: '#d9a03a', oculos: '#3a2a1e', ruga: 1 },
    f: 'Toda semana ela encomenda doze pastéis de nata e chegam onze. A pastelaria diz que o décimo segundo “é a prova de qualidade”.',
    prova: [['Oito faturas, todas a cobrar doze', 2, 'Pagou doze, oito vezes. As contas estão feitas.'], ['Fotografia de uma caixa com onze', 1, 'Uma caixa só. Pode ter sido azar.'], ['Uma caixa vazia', 0, 'Vazia por culpa de quem? Melhor não perguntar.']],
    perg: [['Quem faz essa prova de qualidade?', 2, '“O meu cunhado.” Toda semana? “Ele é rigoroso.”'], ['O cliente é avisado?', 1, '“Está implícito.” Pouco convincente.'], ['Leva canela?', 0, 'Discutiu-se canela durante vinte minutos.']],
    fim: [['Quem paga doze recebe doze', 2, 'Uma conta que todos sabem fazer.'], ['A minha cliente é freguesa antiga', 1, 'E merece respeito. E um pastel.'], ['Onze também é um bom número', 0, 'Dona Graça tossiu de propósito.']] },
  { k: 'fado', a: 1, so: ['pt'], t: 'O fado das onze', n: { pt: 'Sr. Duarte' }, r: { fundo: '#3a2a3a', pele: '#e0ae88', cab: '#2e2016', est: 'penteado', roupa: '#1c1f24', gravata: '#7d1d35' },
    f: 'Comprou bilhetes para “noite de fado ao vivo”. Encontrou um rádio em cima da mesa. A casa diz que “o rádio estava ligado, logo, ao vivo”.',
    prova: [['O bilhete: “ao vivo, com fadista e guitarra”', 2, 'Nem fadista, nem guitarra. O bilhete é claro.'], ['Fotografia do rádio na mesa', 1, 'Um bonito rádio. Falta a promessa.'], ['O rádio, a tocar', 0, 'Metade da sala chorou de saudade.']],
    perg: [['Como se chama a fadista daquela noite?', 2, '“…Antena?” O caso estava quase resolvido.'], ['Houve outras noites com fadista?', 1, '“Já houve.” Não naquela.'], ['O volume estava bom?', 0, '“Excelente.” Pois.']],
    fim: [['Vivo é quem canta, não quem está ligado à tomada', 2, 'A sala aplaudiu.'], ['Foi uma noite triste', 1, 'O fado também é. Faltou o bilhete.'], ['Devia haver mais rádios', 0, 'Isso ajudou quem, ao certo?']] },
  // ---- só nos Estados Unidos ----
  { k: 'abobora', a: 0, so: ['us'], t: 'A abóbora campeã', n: { us: 'Sr. Dale' }, r: { fundo: '#c4702a', pele: '#e8b896', cab: '#b98a4b', est: 'bone', roupa: '#3a5a7a', barba: '#b98a4b' },
    f: 'A abóbora dele ganhou o concurso da feira, mas o prêmio foi para a segunda colocada. O organizador diz que a dele “era grande demais para ser verdade”.',
    prova: [['A folha da balança, assinada pelos três juízes da feira', 2, 'Três assinaturas e um peso recorde.'], ['Foto dele abraçando a abóbora', 1, 'Dá para ver que é grande. Quanto, não.'], ['Uma torta feita da abóbora', 0, 'O júri comeu a prova. Literalmente.']],
    perg: [['O regulamento tem tamanho máximo?', 2, '“Não.” Então grande demais não existe.'], ['O senhor pesou de novo?', 1, '“Não deu tempo.” Descuido, só isso.'], ['O senhor tem medo de abóbora?', 0, '“Um pouco.” Agora todos têm.']],
    fim: [['Não há limite no regulamento: ganhou a mais pesada', 2, 'Simples como uma balança.'], ['Ele cuidou dela o verão inteiro', 1, 'O júri sorriu. Mas e a regra?'], ['Quem não gosta de abóbora?', 0, 'Dois jurados levantaram a mão.']] },
  { k: 'limonada', a: 1, so: ['us'], t: 'A barraca de limonada', n: { us: 'Zoe, de 10 anos, e a mãe' }, r: { fundo: '#e0b030', pele: '#7a4a2c', sombra: '#693d22', cab: '#1a1210', est: 'rabo', roupa: '#ff8fa8' },
    f: 'A menina encomendou cem copos amarelos para a barraca de limonada. Vieram cem copos furados. A fábrica diz que “furo não estava na lista de defeitos”.',
    prova: [['Um copo, enchido na frente do júri', 2, 'Molhou a mesa, o escrivão e a tese da fábrica.'], ['O caderninho de contas da Zoe', 1, 'Caprichado. Mostra a perda, não o furo.'], ['O cartaz “limonada geladinha”', 0, 'Letra linda.']],
    perg: [['Para que serve um copo?', 2, '“Para segurar o… ah.” Sem mais perguntas.'], ['Vocês testam os copos?', 1, '“Um por mês.” Azar o de março.'], ['O senhor prefere com açúcar?', 0, '“Pouco.” Anotado, sabe-se lá por quê.']],
    fim: [['Copo que não segura nada não é copo', 2, 'A Zoe piscou para o júri. O júri piscou de volta.'], ['Ela só tem 10 anos', 1, 'Fofo. Mas o copo furaria com qualquer idade.'], ['Tomem no canudo', 0, 'O furo continua lá.']] },
  { k: 'papagaio', a: 2, so: ['us'], t: 'O papagaio do iate', n: { us: 'Sr. Marlon' }, r: { fundo: '#2a8a9a', pele: '#a8714a', sombra: '#93613e', cab: '#111111', est: 'curto', roupa: '#f4f1ea', bigode: '#111111' },
    f: 'Contratado para pilotar um iate, ele também cuidava do papagaio do dono, dia e noite, sem receber por isso. O dono diz que “papagaio não é trabalho”.',
    prova: [['A lista do dono: “papagaio: 6h, 12h, 18h e meia-noite”', 2, 'Horário, tarefa e a letra do dono. Parece trabalho.'], ['Arranhões nas mãos', 1, 'Confirma a convivência, não a ordem.'], ['O papagaio como testemunha', 0, 'Ele repetiu só o que o outro advogado dizia.']],
    perg: [['Quem cuidava do papagaio antes dele?', 2, '“Um funcionário… pago.” Muito obrigado.'], ['O papagaio dá trabalho?', 1, '“Bastante.” Já ajuda.'], ['Ele fala inglês?', 0, 'O papagaio respondeu. Não dá para repetir aqui.']],
    fim: [['Se antes era pago, agora também é', 2, 'O papagaio repetiu a frase. O júri adorou.'], ['Ele se apegou ao bicho', 1, 'Que bonito. E o salário?'], ['Que o papagaio pague', 0, 'Ele só tem sementes de girassol.']] },
  // ---- só na Inglaterra ----
  { k: 'bule', a: 0, so: ['gb'], t: 'O bule das seis horas', n: { gb: 'Sra. Pemberton' }, r: { fundo: '#2f4a3a', pele: '#f0cdb0', cab: '#cfcac2', est: 'coque', roupa: '#7a5a8a', oculos: '#4a3a2a', brinco: 1, ruga: 1 },
    f: 'Ela comprou um bule que “mantém o chá quente por seis horas”. Ele esfria em dez minutos. A loja diz que “quente é uma questão de opinião”.',
    prova: [['O termômetro, com as medidas de hora em hora', 2, 'Às quatro, quente. Às quatro e dez, morno. Número não tem opinião.'], ['A embalagem com a promessa', 1, 'A promessa está ali. Falta mostrar que não foi cumprida.'], ['Uma xícara de chá para o juiz', 0, 'O juiz tomou, fez uma careta e pediu leite.']],
    perg: [['O senhor tomaria este chá depois de seis horas?', 2, '“Jamais!” A resposta saiu antes de ele pensar.'], ['Quantos bules voltaram para a loja?', 1, '“Alguns.” Quantos são alguns?'], ['O leite vai antes ou depois do chá?', 0, 'A audiência parou por quarenta minutos. Ninguém cedeu.']],
    fim: [['Prometeu seis horas e entregou dez minutos', 2, 'Uma conta que cabe numa xícara.'], ['Ela esperou a semana inteira por esse chá', 1, 'A sala suspirou. Mas e o bule?'], ['Chá gelado também é gostoso', 0, 'Alguém deixou cair a colher.']] },
  { k: 'fila', a: 1, so: ['gb'], t: 'O lugar na fila', n: { gb: 'Sr. Cuthbert' }, r: { fundo: '#24344e', pele: '#a8714a', sombra: '#93613e', cab: '#3a2a1e', est: 'curto', roupa: '#b79a6a', bigode: '#3a2a1e' },
    f: 'Ele esperou nove horas na fila de uma loja. Na vez dele, o último casaco foi para quem “guardou lugar” com um chapéu no chão.',
    prova: [['O regulamento da loja: “um lugar por pessoa presente”', 2, 'Chapéu não é pessoa. Nem presente.'], ['A senhora que estava atrás dele', 1, 'Ela confirma as nove horas. Do chapéu, não lembra.'], ['O chapéu', 0, 'Serviu direitinho no escrivão.']],
    perg: [['O chapéu estava acompanhado de alguém?', 2, '“Não… estava sozinho.” Coitado do chapéu.'], ['A loja costuma organizar a fila?', 1, '“Aqui ninguém precisa mandar.” Até aquele dia.'], ['Que número de chapéu é esse?', 0, '“Cinquenta e oito.” Obrigado?']],
    fim: [['Quem estava na fila era ele, e a regra é da própria loja', 2, 'O tribunal inteiro concordou, em fila.'], ['Nove horas de pé, na chuva', 1, 'Que dedicação. Faltou a regra.'], ['Da próxima vez, leve dois chapéus', 0, 'O juiz anotou, preocupado.']] },
  { k: 'armadura', a: 2, so: ['gb'], t: 'O homem da armadura', n: { gb: 'Sr. Godfrey' }, r: { fundo: '#4a4a5a', pele: '#e8b894', cab: '#8a3a1e', est: 'cacheado', roupa: '#8a8f96', barba: '#8a3a1e' },
    f: 'No castelo, ele passa oito horas por dia dentro de uma armadura, assustando turistas. O dono só paga quando ele se mexe.',
    prova: [['A escala do castelo: “armadura, das 9h às 17h”', 2, 'O nome dele, o horário e a palavra armadura.'], ['Vídeo de um turista gritando', 1, 'Prova que ele assusta. Muito bem, por sinal.'], ['A armadura', 0, 'Entrou sozinha na sala. Metade do público saiu.']],
    perg: [['O que acontece se ele sair da armadura?', 2, '“Levo falta… quer dizer, ele leva.” Então é trabalho.'], ['Ficar parado cansa?', 1, '“Dizem que sim.” Quem diz? Ele.'], ['O castelo tem fantasma?', 0, '“Tem.” O fantasma não foi encontrado para depor.']],
    fim: [['Ele fica parado porque mandaram ficar parado, e isso é trabalho', 2, 'Clec, fez a armadura, de emoção.'], ['A armadura pesa trinta quilos', 1, 'Pesa mesmo. E o horário?'], ['Então que ele dance', 0, 'Ele tentou. Vieram buscar com um carrinho.']] },
  // ---- só na França ----
  { k: 'baguete', a: 0, so: ['fr'], t: 'O pão que encolheu', n: { fr: 'Madame Colette' }, r: { fundo: '#24487a', pele: '#efc6a4', cab: '#b8b4ac', est: 'curto', roupa: '#b8323a', gola: '#f2efe8', brinco: 1, ruga: 1 },
    f: 'A padaria anuncia pão de sessenta centímetros. O dela tem quarenta e cinco. O padeiro diz que “o pão encolhe de saudade do forno”.',
    prova: [['Dez pães medidos com a mesma régua', 2, 'Dez pães, dez vezes quarenta e cinco. A saudade é muito pontual.'], ['O cartaz com o desenho do pão', 1, 'Belo desenho. Agora falta o pão.'], ['Meio pão', 0, 'A outra metade foi vista com o oficial de justiça.']],
    perg: [['Quanto mede a sua forma?', 2, '“Quarenta e… cinco.” E nunca coube um de sessenta.'], ['O pão encolhe quanto?', 1, '“Um pouquinho.” Quinze centímetros?'], ['Vai bem com manteiga?', 0, 'A sala respondeu em coro que sim.']],
    fim: [['Numa forma de quarenta e cinco não sai um pão de sessenta', 2, 'Crocante. Digo, convincente.'], ['Ela compra ali há vinte anos', 1, 'Freguesa fiel. E o tamanho?'], ['Tamanho não é tudo', 0, 'O padeiro bateu palmas. Mau sinal.']] },
  { k: 'retrato', a: 1, so: ['fr'], t: 'O retrato do outro', n: { fr: 'Monsieur Lucien' }, r: { fundo: '#6a3a5a', pele: '#7a4a2c', sombra: '#693d22', cab: '#1a1210', est: 'calvo', roupa: '#24344e', gravata: '#d8ae4a', barba: '#1a1210' },
    f: 'Ele pagou por um retrato “fiel”. Recebeu o retrato de outro homem, com um cachorro. O pintor diz que “pintou a alma do cliente”.',
    prova: [['O recibo: “retrato do Monsieur Lucien, igual ao modelo”', 2, 'Igual ao modelo. Não fala em alma, nem em cachorro.'], ['O retrato', 1, 'Não se parece. O cachorro ficou ótimo.'], ['O pincel do pintor', 0, 'Manchou a toga de azul.']],
    perg: [['Quem é o homem do quadro?', 2, '“O meu vizinho.” E o cachorro? “Do vizinho.”'], ['O senhor pintou olhando para ele?', 1, '“De memória.” Memória de quem?'], ['O senhor pinta o meu retrato?', 0, 'Ficou parecido com o vizinho também.']],
    fim: [['Encomendou o próprio rosto e recebeu o do vizinho', 2, 'O vizinho, na plateia, concordou.'], ['Ele posou três horas sem se mexer', 1, 'Paciência admirável. E o resultado?'], ['Pelo menos o cachorro ficou bonito', 0, 'É verdade. E não ajuda.']] },
  { k: 'queijo', a: 2, so: ['fr'], t: 'O provador de queijo', n: { fr: 'Monsieur Gaspard' }, r: { fundo: '#b8792c', pele: '#e8bc98', cab: '#2a1a14', est: 'penteado', roupa: '#f0ece0', bigode: '#2a1a14' },
    f: 'Ele prova quarenta queijos por dia. O patrão cortou a hora do almoço porque “o senhor já almoça no serviço”.',
    prova: [['A ficha de trabalho: “provar e não engolir”', 2, 'Provar sem engolir não enche barriga. Nem a do juiz.'], ['A barriga roncando, gravada às 14h', 1, 'Comovente e bem audível. Falta a regra.'], ['Os quarenta queijos', 0, 'A sala foi esvaziada e arejada.']],
    perg: [['O senhor almoça?', 2, '“Claro, ao meio-dia.” Todo dia? “…Sim.” E ele?'], ['Prova-se queijo sentado?', 1, '“Em pé.” Nem cadeira tem.'], ['Qual é o melhor?', 0, 'Começou um debate nacional.']],
    fim: [['Provar é o trabalho dele, e almoço é o descanso do trabalho', 2, 'O patrão perdeu a fome.'], ['Ele adora queijo', 1, 'Adora. E também adora almoçar.'], ['Que troque por sobremesa', 0, 'Ninguém entendeu, mas todos ficaram com vontade.']] }
];

// 2.9: casos e nomes de clientes que vêm no arquivo do país (PAISES.xx.casos = { nomes: { galo: '...' }, lista: [...] })
Object.keys(PAISES).forEach(p => { const c = PAISES[p].casos; if (!c) return; CASOS_LISTA.forEach(q => { if (c.nomes[q.k]) q.n[p] = c.nomes[q.k]; }); CASOS_LISTA.push(...c.lista); });
const CASOS = (() => {
  const $ = id => document.getElementById(id), J = () => window.JOGO, S = () => J().S();
  const pais = () => paisAgora();                       // js/paises.js
  const caso = () => { const s = S(); return s.caso ? CASOS_LISTA.find(c => c.k === s.caso.k) : null; };
  const nomeCli = c => c.n[S().caso.p] || c.n.br || Object.values(c.n)[0];
  const ET = ['prova', 'perg', 'fim'];
  const pontos = () => { const s = S().caso, c = caso(); return s.esc.reduce((a, o, e) => a + c[ET[e]][o][1], 0); };
  const premioDe = p => CASO.premio.reduce((m, x) => (p >= x[0] ? x : m));
  const falta = () => Math.max(0, Math.ceil((S().caso.ate - Date.now()) / 1000));
  const tempoP = s => s < 60 ? s + ' segundos' : NF1.format(s / 60) + (s < 120 ? ' minuto' : ' minutos');
  const rs = () => J().maleta() / 7200;                    // o que o escritório fatura por segundo agora
  // votos do júri: sobem com os pontos (0 a 6 pontos dão de 4 a 12 votos)
  const VOTOS = [4, 5, 6, 8, 9, 11, 12];

  // ---------- quando um caso chega ----------
  function novo(k) {
    const s = S(), p = pais(), vistos = s.casoV || (s.casoV = []);
    let ops = CASOS_LISTA.filter(c => c.a < s.n && (!c.so || c.so.includes(p)) && (!c.dupla || GLOBAL.podeCaso(c, p)));
    if (!ops.length) return false;
    const frescos = ops.filter(c => !vistos.includes(c.k)); if (frescos.length) ops = frescos;
    // os casos típicos do país têm preferência
    const tip = ops.filter(c => c.so); if (tip.length && Math.random() < 0.5) ops = tip;
    // 3.0: casos internacionais (js/global.js); quando a história pede um, ele tem a vez
    const quer = GLOBAL.querCaso(), du = (quer ? CASOS_LISTA : ops).filter(c => c.dupla && GLOBAL.podeCaso(c, p)); if (du.length && (quer || Math.random() < 0.35)) ops = du;
    const c = k ? CASOS_LISTA.find(x => x.k === k) : ops[Math.floor(Math.random() * ops.length)];
    const emb = () => { const o = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[o[i], o[j]] = [o[j], o[i]]; } return o; };
    // et: 0 convite, 1 escolher a prova, 2 esperando a audiência, 3 pergunta, 4 frase final, 5 decidindo, 6 resultado
    s.caso = { k: c.k, p, et: 0, esc: [], ord: [emb(), emb(), emb()], ate: 0 }; if (c.dupla) s.caso.k2 = GLOBAL.outro(c, p);
    vistos.push(c.k); if (vistos.length > 8) vistos.shift();
    s.casoT = 0; mini = false; pular(); if (window.SOM) SOM.sino(); botao(); return true;
  }
  let ult = 0;
  function tick() {                                        // 1 vez por segundo (js/jogo.js), com a tela aberta
    const agora = Date.now(), dt = Math.min(5, ult ? (agora - ult) / 1000 : 0); ult = agora;
    const s = S(); if (!s || s.tut < 9 || (!s.caso && s.rec.lvl < REC_FORUM)) return botao(); // caso já aberto anda até o fim
    if (s.casoT === undefined) s.casoT = CASO.descanso;    // quem já joga: o primeiro caso vem na próxima obra
    if (!s.caso) {
      s.casoT += dt;
      const obra = s.obra && (s.obra.fim - agora) / 1000 > CASO.obraMin;
      if ((obra && s.casoT >= CASO.descanso) || s.casoT >= CASO.semObra || (s.casoT >= 120 && GLOBAL.querCaso())) novo();
    } else if (!caso()) delete s.caso;                     // história que não existe mais: descarta sem prejuízo
    else if (s.caso.et === 2 && agora >= s.caso.ate) { s.caso.et = 3; mini = false; pular(); if (window.SOM) SOM.sino(); if (aberta) desenhar(); }
    else if (s.caso.et === 5 && agora >= s.caso.ate) { julgar(); if (aberta) desenhar(); }
    else if (aberta && (s.caso.et === 2 || s.caso.et === 5)) { const e = $('casoRel'); if (e) e.textContent = relogio(falta()); }
    botao();
  }
  function julgar() {
    const s = S(), c = s.caso, pts = pontos(), pr = premioDe(pts);
    c.et = 6; c.pts = pts; c.seg = pr[1]; c.v = Math.max(1, rs() * pr[1]); c.rs = rs(); mini = false;
    if (c.p === 'us') c.votos = VOTOS[pts];
    pular(); if (window.SOM) SOM.martelo();
  }
  function receber() {
    const s = S(), c = s.caso, h = caso(); if (!c || c.et !== 6) return;
    delete s.caso; s.casoT = 0;
    s.cont.caso = (s.cont.caso || 0) + 1; s.cont['caso_' + c.p] = (s.cont['caso_' + c.p] || 0) + 1; // 2.8: também por país (missões)
    if (c.pts === 6) s.cont.caso3 = (s.cont.caso3 || 0) + 1; if (c.votos >= 9) s.cont.juri9 = (s.cont.juri9 || 0) + 1; if (c.votos === 12) s.cont.juri12 = (s.cont.juri12 || 0) + 1;
    if (c.k2) GLOBAL.receberCaso(c);
    J().ganhar(c.v, 'caso especial “' + h.t + '”'); if (c.pts === 6 && J().confete) J().confete();
    if (window.SOM) SOM.fanfarra(); J().faixa(premioDe(c.pts)[2] + '!', '+' + R(c.v) + ' · ' + h.t);
    J().cache(); J().salvar(); botao();
  }

  // ---------- o botão pequeno na tela ----------
  let mini = false;                                        // o X encolhe o botão; o caso continua guardado
  const B = document.createElement('div'); B.id = 'casoB'; B.hidden = true;
  B.innerHTML = '<button type="button" class="cb-a"><span class="cb-i"></span><span class="cb-t"><b></b><small></small></span></button><button type="button" class="fx" aria-label="Fechar"></button>';
  function pular() { B.classList.remove('novo'); void B.offsetWidth; B.classList.add('novo'); }
  function botao() {
    if (!B.isConnected) { const a = $('app'); if (!a) return; a.appendChild(B); B.querySelector('.cb-i').innerHTML = ICO.balanca; }
    const s = S(), c = s && s.caso, h = c && caso(), rc = $('rcs');
    const cartao = rc && !rc.hidden, cheio = cartao && !rc.classList.contains('rec');
    const some = !h || cheio;                              // com o cartão dos recursos aberto, espera a vez
    if (B.hidden !== some) B.hidden = some; if (some) return;
    const [t, u] = c.et === 0 ? [c.k2 ? 'Caso internacional' : 'Caso especial', h.t] : c.et === 1 ? ['Escolha a prova', h.t] : c.et === 2 ? ['Audiência em ' + relogio(falta()), h.t]
      : c.et === 5 ? [(c.p === 'us' ? 'Júri' : 'Juiz') + ' decidindo: ' + relogio(falta()), h.t] : c.et === 6 ? ['Saiu a decisão!', 'Toque para receber'] : ['Hora da audiência!', h.t];
    const a = B.querySelector('b'), b = B.querySelector('small'); if (a.textContent !== t) a.textContent = t; if (b.textContent !== u) b.textContent = u;
    B.classList.toggle('chama', c.et === 0 || c.et === 3 || c.et === 4 || c.et === 6); B.classList.toggle('mini', mini);
    B.querySelector('.cb-a').setAttribute('aria-label', t + ': ' + u);
    const top = cartao ? Math.round(rc.getBoundingClientRect().bottom - $('app').getBoundingClientRect().top + 6) + 'px' : ''; if (B.style.top !== top) B.style.top = top;
  }
  B.addEventListener('click', e => {
    if (e.target.closest('.fx')) { const s = S(); if (s.caso && s.caso.et === 0) recusar(); else { mini = true; botao(); } return; }
    if (e.target.closest('.cb-a')) { if (window.SOM) SOM.clique(); mini = false; abrir(); }
  });
  function recusar() { const s = S(); if (!s.caso || s.caso.et !== 0) return; delete s.caso; s.casoT = CASO.descanso / 2; botao(); J().cache(); }

  // ---------- a janela do caso ----------
  let aberta = false;
  const FORCA = [['fraca', 'Não ajudou'], ['meia', 'Ajudou um pouco'], ['forte', 'Muito bom!']];
  function rostinho(k, sim) {                              // jurado: 12 rostos simples e variados
    const p = ['#f1c9a5', '#a8714a', '#d9a57b', '#7a4a2c', '#e8b894', '#5a3620', '#f4d6bc', '#c48a5c', '#e3b48e', '#8a5a3c', '#efc6a4', '#b98258'][k], c = ['#2b1d14', '#111', '#8a3a1e', '#1a1210', '#d8b878', '#cfcac2', '#6b4423', '#111', '#8a8a8a', '#2b1d14', '#b98a4b', '#3a2a1e'][k], r = ['#5a7a9a', '#a8475f', '#4f7f5a', '#c9a227', '#6a4f8a', '#3a5a7a', '#c4702a', '#7a8a5a', '#2f6a7a', '#b0606a', '#5a5a6a', '#8a6a4a'][k];
    return `<svg class="jr${sim ? ' sim' : ''}" viewBox="0 0 24 28" aria-hidden="true"><path d="M2 28c0-7 4-9 10-9s10 2 10 9z" fill="${r}"/><circle cx="12" cy="11" r="6.6" fill="${p}"/><path d="${k % 3 === 0 ? 'M5 12C4 4 8 2.6 12 2.6S20 4 19 12c-1-4-3-5-7-5s-6 1-7 5z' : k % 3 === 1 ? 'M4.6 17C3 6 7 2.4 12 2.4S21 6 19.4 17c-.6-5-1.4-8-7.4-8.6C6 9 5.200 12 4.600 17z' : 'M5.400 9.500C6 4.500 9 3 12 3s6 1.500 6.600 6.500C16 7 8 7 5.400 9.500z'}" fill="${c}"/><circle cx="9.600" cy="11.600" r=".8" fill="#222"/><circle cx="14.400" cy="11.600" r=".8" fill="#222"/><path d="${sim ? 'M9.400 14.200c1.400 1.500 3.800 1.500 5.200 0' : 'M9.800 14.800h4.400'}" stroke="#8a3a2a" stroke-width=".9" fill="none" stroke-linecap="round"/></svg>`;
  }
  const placar = (pts, max, votos) => S().caso.p === 'us'
    ? `<div class="jri" role="img" aria-label="Júri de 12 pessoas">${Array.from({ length: 12 }, (_, k) => rostinho(k, k < (votos !== undefined ? votos : Math.round(12 * pts / Math.max(1, 6))))).join('')}</div>`
    : `<div class="fxa" role="img" aria-label="Força do seu caso"><i style="width:${Math.round(100 * pts / 6)}%"></i><span>Força do caso</span></div>`;
  function desenhar() {
    const s = S(), c = s.caso, h = caso(); if (!h) return fechar();
    const E = c.p === 'us', titulo = h.t; let corpo = '', btn = [];
    const cab = `<div class="cs-cab"><div class="cs-r">${HIST.rosto(h.r)}</div><div><b>${esc(nomeCli(h))}</b><small>${c.k2 ? 'Caso internacional: ' + PAISES[c.p].nome + ' e ' + PAISES[c.k2].nome : esc(SETORES[h.a].n)}</small></div><ol class="cs-et">${['Prova', 'Pergunta', 'Frase final'].map((x, k) => `<li class="${c.esc.length > k ? 'ok' : c.esc.length === k && c.et > 0 ? 'ag' : ''}">${x}</li>`).join('')}</ol></div>`;
    // o que aconteceu com a última escolha
    const ultima = () => { const e = c.esc.length - 1; if (e < 0) return ''; const o = h[ET[e]][c.esc[e]]; return `<p class="cs-re ${FORCA[o[1]][0]}"><b>${FORCA[o[1]][1]}</b> ${esc(o[2])}</p>`; };
    const ops = (e, rot) => `<p class="cs-q">${rot}</p><div class="cs-ops">${c.ord[e].map(i => `<button type="button" data-c="${i}">${esc(h[ET[e]][i][0])}</button>`).join('')}</div>`;
    if (c.et === 0) {
      corpo = cab + `<p>${esc(h.f)}</p><p class="nt">${E ? 'Quem decide é um júri de 12 pessoas.' : 'Quem decide é o juiz.'} Você faz 3 escolhas; quanto melhores, maior o prêmio: de ${R(rs() * CASO.premio[0][1])} a ${R(rs() * CASO.premio[3][1])}. Não dá para perder dinheiro.${c.k2 ? GLOBAL.nota(c.k2) : ''}</p>`;
      btn = [['Agora não', 'no', recusar], ['Aceitar o caso', 'ok', () => { c.et = 1; abrir(); }]];
    } else if (c.et === 1) { corpo = cab + `<p>${esc(h.f)}</p>` + ops(0, 'Qual prova você apresenta?'); btn = [['Decidir depois', 'no']]; }
    else if (c.et === 2) { corpo = cab + ultima() + placar(pontos(), 6) + `<p>A audiência começa em <b id="casoRel">${relogio(falta())}</b>. Pode voltar ao escritório: o botão do caso avisa quando chegar a hora.</p>`; btn = [['Voltar ao escritório', 'ok']]; }
    else if (c.et === 3) { corpo = cab + placar(pontos(), 6) + `<p class="cs-f">${esc(h.f)}</p>` + ops(1, 'O outro lado vai depor. O que você pergunta?'); btn = [['Decidir depois', 'no']]; }
    else if (c.et === 4) { corpo = cab + ultima() + placar(pontos(), 6) + ops(2, E ? 'Sua frase final para o júri:' : 'Sua frase final para o juiz:'); btn = [['Decidir depois', 'no']]; }
    else if (c.et === 5) { corpo = cab + ultima() + placar(pontos(), 6) + `<p>${E ? 'O júri se reuniu numa sala fechada' : 'O juiz foi pensar'}. A decisão sai em <b id="casoRel">${relogio(falta())}</b>.</p>`; btn = [['Voltar ao escritório', 'ok']]; }
    else {
      const pr = premioDe(c.pts), min = tempoP(c.seg);
      corpo = cab + placar(c.pts, 6, c.votos) + `<h3 class="cs-v">${pr[2]}!${c.votos ? ' ' + c.votos + ' de 12 votos' : ''}</h3><div class="big">${R(c.v)}</div><p class="nt">Prêmio do caso: ${min} do que o seu escritório fatura (${R(c.rs)} por segundo).${c.pts < 6 ? ' Com 3 escolhas certas, seriam ' + tempoP(CASO.premio[3][1]) + '.' : ' Três escolhas certas!'}</p>${c.k2 ? GLOBAL.notaFim(c) : ''}`;
      btn = [['Receber ' + R(c.v), 'ok', receber]];
    }
    return [titulo, `<div class="caso">${corpo}</div>`, btn];
  }
  function abrir() {
    const s = S(); if (!s.caso || !caso()) return; if (s.caso.et === 5 && Date.now() >= s.caso.ate) julgar();
    const d = $('dlg'); if (d.open) return;                // outra janela na frente: o botão continua na tela
    if (J().selecionar) J().selecionar(null);
    J().janela(...desenhar()); aberta = true;
  }
  // troca o conteúdo sem fechar a janela
  const desenharNaJanela = desenhar;
  desenhar = function () {
    const r = desenharNaJanela(); if (!r) return r;
    const d = $('dlg'); if (!aberta || !d.open || !d.querySelector('.caso')) return r;
    $('dT').textContent = r[0]; $('dB').innerHTML = r[1]; const z = $('dBtns'); z.innerHTML = '';
    r[2].forEach(([t, k, fn]) => { const b = document.createElement('button'); b.textContent = t; b.className = k; b.onclick = () => { d._botao = true; d.close(); fn && fn(); }; z.appendChild(b); });
    $('dB').scrollTop = 0; return r;
  };
  function fechar() { aberta = false; }
  function escolher(i) {
    const c = S().caso; if (!c) return; const e = c.et === 1 ? 0 : c.et === 3 ? 1 : c.et === 4 ? 2 : -1; if (e < 0 || c.esc.length !== e) return;
    c.esc.push(i); if (window.SOM) SOM.clique();
    if (e === 0) { c.et = 2; c.ate = Date.now() + CASO.provas * 1000; } else if (e === 1) c.et = 4; else { c.et = 5; c.ate = Date.now() + CASO.decide * 1000; }
    J().salvar(); desenhar(); botao();
  }
  const ligarJanela = () => {
    const d = $('dlg'); d.addEventListener('click', e => { const b = e.target.closest('.caso button[data-c]'); if (b) escolher(+b.dataset.c); });
    d.addEventListener('close', () => { if (!d.open) aberta = false; });
  };
  ligarJanela();

  // ---------- no painel de missões: em que pé está, e o botão de teste ----------
  function caixa() {
    const s = S(); if (s.tut < 9) return '';
    const c = s.caso && caso(), falta1 = Math.max(0, (s.obra ? CASO.descanso : CASO.semObra) - (s.casoT || 0));
    const t = c ? `<b>Caso especial: ${esc(c.t)}</b><span>${s.caso.et === 0 ? 'Um cliente está esperando a sua resposta.' : 'Em andamento.'}</span><button class="hire" id="caAbre">Abrir o caso</button>`
      : `<b>Casos especiais</b><span>Um caso com nome, provas e audiência, em que você faz as escolhas. ${s.obra ? 'O próximo chega em cerca de ' + relogio(falta1) + '.' : 'Aparecem mais durante as obras.'}</span>`;
    return `<div class="evbox off">${t}${MODO_TESTE && !c ? '<button class="hire" id="caT">Começar um caso agora (teste)</button>' : ''}</div>`;
  }
  function acao(id) {
    if (id === 'caT') { if (!S().caso) novo(); J().selecionar(null); abrir(); return true; }
    if (id === 'caAbre') { abrir(); return true; }
    return false;
  }

  // ---------- estilo ----------
  const css = document.createElement('style'); css.textContent = `
#casoB{position:absolute;left:10px;top:calc(var(--hudh,64px) + 52px);z-index:6;display:flex;align-items:center;gap:2px;max-width:min(300px,60%);background:var(--wall);color:var(--ink);border-radius:99px;padding:3px 6px 3px 4px;box-shadow:0 4px 14px #0005,inset 0 0 0 2px var(--gold)}
#casoB[hidden],body.em-cena #casoB{display:none}
#casoB .cb-a{display:flex;align-items:center;gap:8px;min-height:42px;padding:2px 6px 2px 4px;background:none;color:inherit;border:0;box-shadow:none;text-align:left;font:inherit;cursor:pointer;min-width:0}
#casoB .cb-i{display:grid;place-items:center;width:34px;height:34px;flex:none;border-radius:50%;background:#7d1d35;color:#f3c856}#casoB .cb-i .ic{width:20px;height:20px}
#casoB .cb-t{display:grid;line-height:1.15;min-width:0}#casoB b{font-weight:800;font-size:13.5px}#casoB small{font-size:12px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#casoB .fx{flex:none}
#casoB.mini .cb-t small,#casoB.mini .fx{display:none}#casoB.mini b{font-size:12px}
#casoB.novo{animation:rcsIn .35s ease-out}#casoB.chama .cb-i{animation:casoP 1.6s ease-in-out infinite}
@keyframes casoP{50%{box-shadow:0 0 0 6px #e9b53a55}}
.caso{display:grid;gap:9px}.caso p{margin:0}.caso .big{margin:0}
.cs-cab{display:grid;grid-template-columns:54px auto 1fr;gap:10px;align-items:center}.cs-r svg{width:54px;height:54px;display:block}.cs-cab b{display:block}.cs-cab small{color:var(--mut)}
.cs-et{display:flex;flex-wrap:wrap;gap:5px;justify-content:flex-end;list-style:none;margin:0;padding:0}.cs-et li{font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:99px;box-shadow:inset 0 0 0 1.5px var(--line);color:var(--mut)}.cs-et .ok{background:#2f7d55;color:#fff;box-shadow:none}.cs-et .ag{box-shadow:inset 0 0 0 2px var(--gold);color:var(--ink)}
.cs-q{font-weight:800}.cs-f{color:var(--mut);font-size:.92em}
.cs-ops{display:grid;gap:7px}.cs-ops button{min-height:46px;text-align:left;padding:8px 12px;font:inherit;font-weight:600;font-size:14.5px;line-height:1.25;border-radius:12px;border:0;background:light-dark(#fff,#2b3444);color:var(--ink);box-shadow:inset 0 0 0 2px var(--line),0 2px 5px #0002;cursor:pointer}
.cs-ops button:hover,.cs-ops button:focus-visible{box-shadow:inset 0 0 0 2px var(--gold),0 2px 5px #0002}.cs-ops button:active{transform:translateY(1px)}
.cs-re{padding:8px 11px;border-radius:11px;background:light-dark(#0000000d,#ffffff12)}.cs-re b{margin-right:4px}.cs-re.forte b{color:light-dark(#1f6b45,#7fe0ac)}.cs-re.meia b{color:light-dark(#8a5a00,#f3c856)}.cs-re.fraca b{color:light-dark(#a32e2e,#ff9c90)}
.fxa{position:relative;height:22px;border-radius:99px;overflow:hidden;background:light-dark(#00000014,#ffffff1c)}.fxa i{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#c9a227,#2f7d55);border-radius:99px;transition:width .5s}.fxa span{position:absolute;inset:0;display:grid;place-items:center;font-size:12px;font-weight:700}
.jri{display:grid;grid-template-columns:repeat(12,1fr);gap:3px}.jr{width:100%;max-height:44px;opacity:.38;filter:grayscale(.7);transition:.4s}.jr.sim{opacity:1;filter:none;transform:translateY(-2px)}
.cs-v{margin:0;font-size:19px}
@media (max-height:500px){#casoB{top:calc(var(--hudh,44px) + 40px);left:6px}#casoB .cb-a{min-height:36px}#casoB .cb-i{width:28px;height:28px}#casoB b{font-size:12.5px}#casoB small{font-size:11px}
 .caso{gap:6px}.cs-cab{grid-template-columns:38px auto 1fr;gap:8px}.cs-r svg{width:38px;height:38px}.cs-ops{gap:5px}.cs-ops button{min-height:38px;padding:3px 10px;font-size:13px}.caso p{font-size:13px;line-height:1.3}.cs-f{display:none}#dlg:has(.caso){max-width:min(640px,94vw);padding:10px 14px}#dlg:has(.caso) h2{font-size:17px;margin-bottom:4px}#dlg:has(.caso) .btns{margin-top:8px}.cs-cab b{line-height:1.15}.cs-re{padding:5px 9px}.jr{max-height:30px}.fxa{height:18px}}
@media (prefers-reduced-motion:reduce){#casoB,#casoB .cb-i{animation:none!important}}`;
  document.head.appendChild(css);

  return { tick, novo, abrir, receber, caixa, acao, recusar, julgar, premioDe, pontos };
})();
window.CASOS = CASOS;

// conquistas e missão dos casos especiais
CONQ.push(
  { k: 'cas1', g: 'caso', a: 1, pr: 10, n: 'Um caso com nome', d: 'Termine 1 caso especial.' },
  { k: 'cas2', g: 'caso', a: 15, pr: 30, n: 'Colecionador de histórias', d: 'Termine 15 casos especiais.' },
  { k: 'cas3', g: 'caso3', a: 5, pr: 40, n: 'Sem deixar dúvida', d: 'Consiga a vitória completa em 5 casos especiais.' }
);
const MIS_CASO = { t: n => n === 1 ? 'Termine 1 caso especial' : `Termine ${n} casos especiais`, s: 'Eles aparecem mais durante as obras. O botão do caso fica à esquerda da tela.', a: [1, 1, 2] };
