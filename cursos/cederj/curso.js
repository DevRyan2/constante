/* =====================================================================
   CURSO: VESTIBULAR CEDERJ (a ficha, sempre carregada; é pequena)
   ---------------------------------------------------------------------
   É um TIPO de curso diferente ("plano"): um dia de estudo por data, com
   tarefas em ordem. Por isso fica FORA de Catalogo.cursos, como o Inglês,
   e nenhuma conta de vídeo dos outros cursos enxerga ele.

   O conteúdo fica nos .json desta pasta e só carrega quando o curso abre:
     roadmap.json     24 semanas, 7 dias cada, com as tarefas do dia
     aulas.json       as mini-aulas       exercicios.json  as questões
     testes.json      os testes           videos.json      os vídeos
     provas.json      as 9 provas anteriores: gabarito, matéria, assunto e links. Sem enunciado (fica no PDF oficial)
     cards.json       os cards de revisão  redacao.json     as 4 partes, a lista de conferir e os temas
   "arquivos" guarda um resumo (hash) de cada um. Mudou um .json? Troque o
   resumo por outro texto qualquer: é ele que faz o navegador buscar de novo.

   Os ids (semana, dia, tarefa, aula, questão, vídeo, card, conquista e data) são usados no
   progresso de quem estuda. NUNCA mude, reaproveite ou troque a ordem deles.

   Telas: js/telas-cederj.js, js/cederj-provas.js, js/cederj-cards.js e js/cederj-redacao.js. Progresso: js/cederj-dados.js.
   ===================================================================== */

const CursoCederj = {
  id: 'cederj', tipo: 'plano', vestibular: true, nome: 'Vestibular Cederj', sigla: 'Cederj', doCurso: 'do Cederj', icone: 'capelo', simbolo: 'capelo',
  descricao: '24 semanas até a prova',
  modulos: [], videos: [], porId: {}, nomesTopicos: {},   // vazios de propósito: as contas de vídeo não valem aqui (porId recebe os vídeos ao carregar)
  cores: {   // violeta: nenhum outro curso usa
    escuro: { fundo: '#100C1C', fundo2: '#161126', cartao: '#1F1933', cartao2: '#2A2244', acento: '#A98BFF', acentoTexto: '#BFA8FF', sobreAcento: '#160B33', apoio: '#F2B45C' },
    claro:  { fundo: '#F6F4FC', fundo2: '#EBE6F7', cartao: '#FFFFFF', cartao2: '#F2EEFB', acento: '#A98BFF', acentoTexto: '#5B35B5', sobreAcento: '#160B33', apoio: '#8A5A00' },
  },

  // O plano de fábrica. Quem estuda pode mudar as duas datas em Ajustes do curso.
  inicio: '2026-12-28', dataProva: '2027-06-13', dataProvaEstimada: true,
  semanas: 24, dias: 168,
  repetirAulaSeAcertoMenorQue: 0.7,
  cardsNovosPorDia: 8,
  fases: [
    { numero: 1, titulo: 'Base do zero', semanas: [1, 6], icone: 'livro' },
    { numero: 2, titulo: 'O que cai na prova', semanas: [7, 18], icone: 'alvo' },
    { numero: 3, titulo: 'Reta final', semanas: [19, 24], icone: 'bandeira' },
  ],
  materias: {
    matematica: 'Matemática', fisica: 'Física', portugues: 'Português', geografia: 'Geografia', historia: 'História', biologia: 'Biologia',
    quimica: 'Química', ingles: 'Inglês', redacao: 'Redação', revisao: 'Revisão', simulado: 'Simulado', prova: 'Prova',
  },
  pasta: 'cursos/cederj/',
  arquivos: { roadmap: '834bb772b9', aulas: 'c3b24e32c8', exercicios: 'c04c859d45', testes: 'a5a1d82eee', videos: '4a27f56157', provas: 'ec9a5fe60f', cards: '87905ae3fe', redacao: 'f1f8dff55e' },

  // Os cadernos de prova que já vêm no site: provas/2023.1.pdf... O valor é um resumo do arquivo (trocou o PDF? troque o resumo).
  // Para retirar as cópias do site: apague a pasta provas/ e deixe provasNoSite: {}. A tela volta sozinha ao link oficial e ao "Carregar PDF".
  provasNoSite: { '2023.1': 'b65ec0de01', '2023.2': 'b4e141c573', '2024.1': '40ed3fa912', '2024.2': 'b0249021ed', '2025.1': '806868fe90', '2025.2': 'b38e4fee4a', '2026.1': '3c58af645a', '2026.2': 'd602e15622', '2027.1': 'a3f8a1239f' },
  fonteDasProvas: 'https://cecierj.edu.br/consorcio-cederj/vestibular/vestibulares-anteriores/',

  // As regras do vestibular: a conta fica em js/cederj-correcao.js.
  // materiasEspecificas: as que valem 2,5 por questão. Todas as outras são gerais e valem 1.
  // minimoParaRedacao: a redação só é corrigida com MAIS de 31 pontos na objetiva (a metade de 63 é 31,5; o edital escreve "superior a 31 pontos").
  regras: {
    questoes: 45, duracaoMin: 180, maxObjetiva: 63, pesoGeral: 1, pesoEspecifica: 2.5, materiasEspecificas: ['matematica', 'fisica'], fatorRedacao: 0.37, maxTotal: 100,
    anuladaContaParaTodos: true, eliminaSeZerar: ['portugues', 'matematica', 'fisica', 'redacao'], minimoParaRedacao: 31, redacaoMinLinhas: 20, redacaoMaxLinhas: 25,
  },
  // A nota de corte ESTIMADA dos simulados. É uma aproximação para estudar, NÃO é dado oficial: a nota de corte de verdade muda a cada vestibular.
  // A conta: corte = 45 + 9 × ln(candidatosPorVaga), entre 45 e 85, mais a margemDificuldade. Com 2.33 e 5, dá 57,6.
  // Para ajustar, mude aqui e recarregue o site. Não há tela para isto.
  corte: {
    candidatosPorVaga: 2.33,   // quantas pessoas disputam cada vaga (no 2027.1, a média geral do vestibular foi 3.19)
    margemDificuldade: 5,      // pontos a mais, de propósito: a estimativa fica um pouco mais dura que a prova
    notaCorteManual: null,     // sabe a nota de corte de um ano? Escreva aqui (ex.: 52.4). Ela troca a conta, e a margem continua somada
  },
  criteriosRedacao: [
    { id: 'forma', nome: 'Aspectos formais', max: 30, ajuda: 'Ortografia, acento, vírgula e concordância.' },
    { id: 'texto', nome: 'Aspectos textuais', max: 30, ajuda: 'Parágrafos ligados, sem repetir, com conectivos.' },
    { id: 'discurso', nome: 'Aspectos discursivos', max: 40, ajuda: 'Respondeu ao tema, com opinião clara e argumentos.' },
  ],

  // As conquistas do curso. nivel: 0 fácil (bronze), 1 médio (prata), 2 difícil (roxo). Não dão XP e nunca somem depois de ganhas.
  // regra: medida, >= ou >, e o número. As medidas ficam em RegrasCederj (js/cederj-dados.js); os desenhos, em js/desenhos.js.
  conquistas: [
    { id: 'primeiro-dia', nome: 'Primeiro passo', texto: 'Concluir o primeiro dia', nivel: 0, regra: 'dias>=1', desenho: 'cederj-passo' },
    { id: 'semana-1', nome: 'Uma semana de pé', texto: 'Concluir a semana 1', nivel: 0, regra: 'semanas>=1', desenho: 'cederj-semana' },
    { id: 'sem-medo-fracao', nome: 'Sem medo de fração', texto: 'Acertar 8 de 10 em Frações', nivel: 0, regra: 'aula:m02>=0.8', desenho: 'cederj-fracao' },
    { id: 'base-pronta', nome: 'Base pronta', texto: 'Passar no Teste 1', nivel: 1, regra: 'teste1>=7', desenho: 'cederj-base' },
    { id: '20-linhas', nome: '20 linhas', texto: 'Escrever a primeira redação com 20 linhas', nivel: 1, regra: 'redacaoLinhas>=20', desenho: 'cederj-linhas' },
    { id: 'log-domado', nome: 'Log domado', texto: 'Acertar 8 de 10 em Logaritmo', nivel: 1, regra: 'aula:m10>=0.8', desenho: 'cederj-log' },
    { id: 'primeira-prova', nome: 'Prova inteira', texto: 'Terminar o primeiro simulado', nivel: 1, regra: 'simulados>=1', desenho: 'cederj-prova' },
    { id: 'metade', nome: 'Metade do caminho', texto: 'Concluir a semana 12', nivel: 1, regra: 'semanas>=12', desenho: 'cederj-metade' },
    { id: '31-pontos', nome: 'Passou dos 31', texto: 'Fazer mais de 31 na objetiva', nivel: 2, regra: 'objetiva>31', desenho: 'cederj-acima' },
    { id: 'meta-60', nome: 'Meta 60', texto: 'Fazer 60 no total, com redação', nivel: 2, regra: 'total>=60', desenho: 'cederj-pico' },
    { id: '24-semanas', nome: 'Até o fim', texto: 'Concluir as 24 semanas', nivel: 2, regra: 'semanas>=24', desenho: 'cederj-fim' },
  ],
  // Lembretes que ficam em "Ver mais", na tela Hoje. estimada: a data oficial ainda não saiu. A da prova segue os Ajustes do curso.
  datas: [
    { id: 'pvs', texto: 'Ver se abriu a inscrição do pré-vestibular gratuito do Cecierj', quando: 'agora', ate: '2027-03-04', estimada: true, url: 'https://www.cecierj.edu.br/pre-vestibular-social/estude-no-pvs/' },
    { id: 'cadunico', texto: 'Conferir se o CadÚnico está atualizado', quando: 'janeiro de 2027', ate: '2027-01-31', estimada: false },
    { id: 'isencao', texto: 'Pedir isenção da taxa', quando: 'fim de março a começo de abril', ate: '2027-04-04', estimada: true },
    { id: 'inscricao', texto: 'Fazer a inscrição, mesmo com a isenção aprovada', quando: 'abril a meados de maio', ate: '2027-05-16', estimada: true },
    { id: 'prova', texto: 'Prova', quando: 'meados de junho', ate: '2027-06-13', estimada: true },
  ],
};
const ehCursoPlano = curso => curso?.tipo === 'plano';
