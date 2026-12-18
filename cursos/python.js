/* =====================================================================
   PYTHON: curso para quem só quer a linguagem
   ---------------------------------------------------------------------
   Este curso NÃO tem vídeos nem exercícios próprios. Ele LÊ os do curso
   Engenharia de IA (campo "fonte"), sem copiar. Corrigiu um título, uma
   duração ou um exercício lá? Aqui muda junto.

   O que é só daqui: o progresso, os módulos, o mapa e os textos.

   O id é 'py', e não 'python': 'python' era o id antigo do curso de IA, e
   os links e backups antigos ainda usam esse nome.

   modulos > secoes > de -> o nome de uma seção de vídeos do curso da fonte.
                            Vídeo novo que entrar lá aparece aqui sozinho.
   semFalarDe -> exercício com uma destas palavras não entra neste curso.
   manter     -> ids que entram mesmo assim (a palavra aparece em outro sentido).
   chefoes    -> módulo daqui: { de: módulo da fonte, e os textos que mudam }.
   Quem monta tudo é js/reuso.js.
   ===================================================================== */
registrarCurso({
  id: 'py',
  fonte: 'ia',
  nome: 'Python',
  descricao: 'Do zero ao básico sólido',
  objetivo: 'programar em Python',
  icone: 'python',
  desenho: 'python',
  linguagem: 'python',
  // Sem "cores": usa as do curso da fonte (azul e amarelo).

  // Sem "peso": cada módulo vale pela soma dos seus vídeos.
  modulos: [
    {
      id: 'fundamentos', nome: 'Fundamentos', icone: 'iniciar',
      descricao: 'A primeira linha de código, contas, textos e decisões',
      secoes: [
        { de: 'Primeiros Passos e Tipos de Dados' },
        { de: 'Operadores Aritméticos e Módulos' },
        { de: 'Manipulação de Strings', nota: 'Textos: cortar, juntar e procurar' },
        { de: 'Estruturas Condicionais', nota: 'if / elif / else' },
      ],
    },
    {
      id: 'estruturas', nome: 'Repetição e coleções', icone: 'trocar',
      descricao: 'Repetir tarefas e guardar vários valores juntos',
      secoes: [
        { de: 'Estruturas de Repetição', nota: 'for e while' },
        { de: 'Estruturas Compostas', nota: 'Tuplas e listas' },
        { de: 'Dicionários', nota: 'Cada informação com o seu nome' },
      ],
    },
    {
      id: 'funcoes', nome: 'Funções, módulos e erros', icone: 'ferramenta',
      descricao: 'Dividir o programa em partes e lidar com o que dá errado',
      secoes: [
        { de: 'Funções', nota: 'Escrever uma vez e usar muitas' },
        { de: 'Módulos, Pacotes e Erros' },
      ],
    },
    {
      id: 'objetos', nome: 'Orientação a objetos', icone: 'codigo',
      descricao: 'Classes, herança, encapsulamento e polimorfismo',
      secoes: [
        { de: 'Classes, Objetos e Atributos' },
        { de: 'Herança e Abstração' },
        { de: 'Encapsulamento e Segurança' },
        { de: 'Polimorfismo e Regex' },
      ],
    },
  ],

  semFalarDe: [
    /(?<!\p{L})IAs?(?!\p{L})/u,   // só em maiúsculas: "ia" também é verbo
    /LLM|prompt|chat ?bot|embedding|tokens?(?!\p{L})|tokeniz|Ollama|SQL|banco de dados|pandas|numpy|PyTorch|cosseno|dataset/iu,
    /(?<!\p{L})(agentes?|RAG|APIs?|GPT|GPU|modelos?|épocas?|treinar um|classificador|base de dados|matriz de confusão)(?!\p{L})/iu,
    /acur[áa]cia|redes? neura|neur[ôo]ni|lotes? de treino|erro do treino/iu,
  ],
  manter: ['o-que-aparece-na-tela', 'extensao-do-arquivo', 'a-palavra-mais-comprida'],

  chefoes: {
    objetos: {
      de: 'python',
      resumo: 'Um sistema de terminal para emprestar livros, revistas e jogos entre vizinhos. Ele junta quase tudo do curso: do menu com repetição até classes, herança e arquivos.',
    },
  },

  ambiente: ['python', 'vscode', 'venv'],

  roadmap: {
    descricao: 'Da primeira linha de código até programas seus, organizados em classes.',
    nomeLacunas: 'Para estudar junto com os vídeos',
    rota: [
      { modulo: 'fundamentos' }, { modulo: 'fundamentos', fases: [1] },
      { modulo: 'estruturas' }, { modulo: 'estruturas', fases: [2] },
      { modulo: 'funcoes' }, { modulo: 'funcoes', fases: [3] },
      { modulo: 'objetos' }, { modulo: 'objetos', fases: [4] },
    ],
    // projeto: um desafio prático que já existe. itens com o mesmo id do outro curso dão XP uma vez só.
    etapas: [
      {
        fase: 1, modulo: 'fundamentos', nome: 'Começar bem', quando: 'Junto com as primeiras aulas',
        meta: 'Um programa que arruma nomes digitados de qualquer jeito.', projeto: 'formatador-de-nomes',
        itens: [
          { id: 't-terminal', nome: 'Terminal básico', porque: 'É por ele que você roda os seus programas.', onde: 'Microsoft Learn, PowerShell 101', link: 'https://learn.microsoft.com/pt-br/powershell/scripting/learn/ps101/01-getting-started', libera: ['terminal'] },
          { id: 't-git', nome: 'Git e GitHub', porque: 'Guarda o histórico do seu código e mostra os seus projetos.', onde: 'Curso em Vídeo, Git e GitHub', link: 'https://www.cursoemvideo.com/curso/curso-de-git-e-github/', libera: ['git'], curso: 'git', opcional: true },
        ],
      },
      {
        fase: 2, modulo: 'estruturas', nome: 'Repetir e organizar', quando: 'Junto com as listas e os dicionários',
        meta: 'Um jogo da forca no terminal.', projeto: 'jogo-da-forca',
        itens: [
          { id: 't-listas2', nome: 'Comprehensions e sets', porque: 'Transformar e filtrar uma lista em uma linha só.', onde: 'Tutorial oficial do Python, cap. 5', link: 'https://docs.python.org/pt-br/3/tutorial/datastructures.html', libera: ['comprehensions'] },
        ],
      },
      {
        fase: 3, modulo: 'funcoes', nome: 'Programas de verdade', quando: 'Junto com funções e módulos',
        meta: 'Uma lista de tarefas que continua salva depois de fechar.', projeto: 'tarefas-que-ficam-salvas',
        itens: [
          { id: 't-arquivos', nome: 'Arquivos e JSON', porque: 'Para o programa lembrar dos dados depois de fechar.', onde: 'Tutorial oficial do Python, cap. 7', link: 'https://docs.python.org/pt-br/3/tutorial/inputoutput.html', libera: ['arquivos'] },
          { id: 't-venv', nome: 'Ambientes virtuais e pip', porque: 'Cada projeto com as suas bibliotecas, sem um quebrar o outro.', onde: 'Tutorial oficial do Python, cap. 12', link: 'https://docs.python.org/pt-br/3/tutorial/venv.html', libera: ['venv'] },
        ],
      },
      {
        fase: 4, modulo: 'objetos', nome: 'Código que dura', quando: 'Junto com a orientação a objetos',
        meta: 'Um bichinho virtual feito com classes.', projeto: 'bichinho-virtual',
        itens: [
          { id: 't-tipos', nome: 'Type hints', porque: 'Diz que tipo de valor cada função recebe e devolve.', onde: 'Documentação do Python, typing', link: 'https://docs.python.org/pt-br/3/library/typing.html', libera: ['typehints'] },
          { id: 't-pytest', nome: 'Testes com pytest', porque: 'Permite mudar o código sem medo de quebrar.', onde: 'pytest, primeiros passos (em inglês)', link: 'https://docs.pytest.org/en/stable/getting-started.html', libera: ['pytest'] },
        ],
      },
    ],
  },
});
