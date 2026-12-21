/* =====================================================================
   JAVASCRIPT
   "Curso Grátis de JavaScript e ECMAScript para Iniciantes", do canal
   Curso em Vídeo, com o professor Gustavo Guanabara. São 33 vídeos, na
   ordem da playlist. Abre no mapa: os 6 módulos em trilha, como o Python
   (o campo roadmap, no fim do arquivo, só com os módulos).

   - Títulos, ordem, ids e durações vieram da playlist (19/12/2026).
   - "Aula 4" é a POSIÇÃO na playlist. O número do professor (#01) está no título.
   - Importância e tópicos foram escolhidos aqui, pela descrição de cada vídeo.
   - Não mude a ordem das linhas nem apague nenhuma: o progresso é salvo
     pela posição (Aula 1 = a01). Vídeo novo entra no fim.

   Exercícios: javascript-exercicios.js. Mini-projetos e habilidades:
   javascript-desafios-praticos.js. "Estou travado": javascript-ajuda.js.
   ===================================================================== */
registrarCurso({
  id: 'javascript',
  nome: 'JavaScript',
  sigla: 'JS',   // nome curto, na tag do curso (js/perfil-selos.js)
  descricao: 'A linguagem dos sites e dos apps web',
  icone: 'javascript',   // a logo da linguagem (js/interface.js), por decisão do Ryan
  simbolo: 'logo-js',   // a mesma logo nas tags e insígnias do perfil (js/perfil-selos.js)
  desenho: 'codigo-web',   // desenho das conquistas do curso (biblioteca em js/desenhos.js)
  linguagem: 'javascript',
  playlist: 'https://www.youtube.com/playlist?list=PLHz_AreHm4dlsK3Nr9GVvXCbpQyHQl1o1',
  textoExercicios: 'Liberados pelos vídeos que você já assistiu. Faça no VS Code e rode no navegador. O que sai em console.log aparece no Console (tecla F12). Depois compare com o gabarito.',
  cores: {
    // Amarelo do JavaScript só como destaque. Fundo e cartões: quase neutros, num tom âmbar (sem puxar para o verde).
    escuro: { fundo: '#16120C', fundo2: '#1C180F', cartao: '#262015', cartao2: '#332B1C', acento: '#F7DF1E', acentoTexto: '#F7DF1E', sobreAcento: '#1F1600', apoio: '#E08A3C' },
    // No claro, texto, linhas e gráficos usam um dourado escuro; o amarelo vivo fica só nos preenchimentos com texto escuro.
    claro:  { fundo: '#FBF8F1', fundo2: '#F4EEE1', cartao: '#FFFFFF', cartao2: '#FAF6ED', acento: '#F7DF1E', acentoTexto: '#7A5900', sobreAcento: '#1F1600', apoio: '#7A5900' },
  },

  modulos: [
    {
      id: 'conhecendo', nome: 'Conhecendo o JavaScript', icone: 'iniciar', descricao: 'O que ele faz, de onde veio e o seu primeiro script',
      secoes: [
        { nome: 'Conhecendo o JavaScript (Curso em Vídeo)', lista: `
          Curso de JavaScript - Teaser | 1-w1RfGIov4 | 1:11 | mínima
          Curso Grátis de JavaScript Moderno | BXqUH86F-kA | 3:18 | mínima
          Módulo A - Conhecendo o JavaScript | uzEhd3Lugik | 6:20 | mínima
          O que o JavaScript é capaz de fazer? - Curso JavaScript #01 | Ptbk2af68e8 | 28:50 | média | cliente e servidor, HTML CSS e JS
          JavaScript: como chegamos até aqui? - Curso JavaScript #02 | rUTKomc2gG8 | 24:47 | média | história do JavaScript, ECMAScript
          Dando os primeiros passos - Curso JavaScript #03 | FdePtO5JSd0 | 32:52 | alta | ferramentas, Node.js, VS Code
          Criando o seu primeiro script - Curso JavaScript #04 | OmmJBfcMJA8 | 24:15 | alta | primeiro script, alert, confirm, prompt
        ` },
      ],
    },
    {
      id: 'comandos', nome: 'Comandos básicos do JavaScript', icone: 'codigo', descricao: 'Variáveis, tipos, conversões e operadores',
      secoes: [
        { nome: 'Comandos básicos do JavaScript (Curso em Vídeo)', lista: `
          Módulo B - Comandos Básicos do JavaScript | FjT97HVT5g8 | 2:20 | mínima
          Variáveis e Tipos Primitivos - Curso JavaScript #05 | Vbabsye7mWo | 31:41 | alta | variáveis, tipos primitivos
          Tratamento de dados - Curso JavaScript #06 | OJgu_KCCUSY | 39:16 | alta | conversão de dados, strings, formatar números
          Operadores (Parte1) - Curso JavaScript #07 | hZG9ODUdxHo | 25:31 | alta | operadores, operadores aritméticos, incremento
          Operadores (Parte 2) - Curso JavaScript #08 | BP63NhITvao | 24:26 | alta | comparação, operadores lógicos, operador ternário
        ` },
      ],
    },
    {
      id: 'dom', nome: 'Document Object Model', icone: 'rede', descricao: 'Ler e mudar a página com JavaScript',
      secoes: [
        { nome: 'Document Object Model (Curso em Vídeo)', lista: `
          Módulo C - Entendendo o DOM | H80nCKs9c2k | 2:02 | mínima
          Introdução ao DOM - Curso JavaScript #09 | WWZX8RWLxIk | 28:05 | alta | DOM, selecionar elementos
          Eventos DOM - Curso JavaScript #10 | wWnBB-mZIvY | 28:54 | alta | eventos, formulário
        ` },
      ],
    },
    {
      id: 'condicoes', nome: 'Condições em JavaScript', icone: 'ramo', descricao: 'if, else, else if e switch',
      secoes: [
        { nome: 'Condições em JavaScript (Curso em Vídeo)', lista: `
          Módulo D - Condições em JavaScript | uPFasdmZHJc | 2:18 | mínima
          Condições (Parte 1) - Curso JavaScript #11 | cOdG4eACN2A | 27:30 | alta | condições, if e else
          Condições (Parte 2) - Curso JavaScript #12 | EEStcIe8rAM | 29:20 | alta | condições aninhadas, switch
          Exercícios JavaScript (Parte 1) - Curso JavaScript | b2K7eo5Jdj8 | 14:43 | média
          Exercícios JavaScript (Parte 2) - Curso JavaScript | UXSWgnbSHxs | 17:38 | média
          Exercícios JavaScript (Parte 3) - Curso JavaScript | f5es-PpaUI8 | 22:48 | média
        ` },
      ],
    },
    {
      id: 'repeticoes', nome: 'Repetições (laços)', icone: 'trocar', descricao: 'while, do while e for',
      secoes: [
        { nome: 'Repetições (laços) (Curso em Vídeo)', lista: `
          Módulo E - Repetições em JavaScript | 3emz6rpcJyA | 2:32 | mínima
          Repetições (Parte 1) - Curso JavaScript #13 | 5rZqYPKIwkY | 20:06 | alta | while, do while
          Repetições (Parte 2) - Curso JavaScript #14 | eX-lkN_Zahc | 19:57 | alta | for
          Exercícios JavaScript (Parte 4) - Curso JavaScript | 6tyHypeY4-8 | 10:57 | média
          Exercícios JavaScript (Parte 5) - Curso JavaScript | oMNbc_LFz8w | 18:56 | média
          Exercícios JavaScript (Parte 6) - Curso JavaScript | mfHAQ-4Rspw | 12:47 | média
        ` },
      ],
    },
    {
      id: 'avancando', nome: 'Avançando nos estudos em JavaScript', icone: 'faisca', descricao: 'Arrays, funções e os próximos passos',
      secoes: [
        { nome: 'Avançando nos estudos em JavaScript (Curso em Vídeo)', lista: `
          Módulo F - Avançando os estudos em JavaScript | 5m4UhZd-Les | 2:40 | mínima
          Variáveis Compostas - Curso JavaScript #15 | XdkW62tkAgU | 33:09 | alta | arrays
          Funções - Curso JavaScript #16 | mc3TKp2XzhI | 26:24 | alta | funções, parâmetros
          Exercícios JavaScript (Parte 7) - Curso JavaScript | vEOEZ03ZyiE | 16:44 | média
          Exercícios JavaScript (Parte 8) - Curso JavaScript | slLoLLCd-k0 | 15:43 | média
          Próximos Passos - Curso JavaScript #17 | roP93FA-NgU | 20:59 | média
        ` },
      ],
    },
  ],

  // Por número da aula. "antes" são as aulas que preparam para esta.
  detalhes: {
    4: {
      aprende: ['Explicar para que serve o JavaScript', 'Diferenciar cliente e servidor', 'Dizer o papel do HTML, do CSS e do JavaScript'],
      missao: 'Escolha um site que você usa todo dia e anote três coisas nele que parecem ser feitas com JavaScript.',
      deuCerto: 'Você explica, em uma frase para cada, o que o HTML, o CSS e o JavaScript fazem nesse site.',
    },
    5: {
      antes: [4],
      aprende: ['Contar de onde veio o JavaScript', 'Diferenciar Java de JavaScript', 'Explicar a relação entre JavaScript e ECMAScript'],
      missao: 'Escreva, com as suas palavras, a diferença entre Java, JavaScript e ECMAScript.',
      deuCerto: 'Uma pessoa que não programa entende a sua explicação.',
    },
    6: {
      antes: [4],
      aprende: ['Escolher e instalar o editor', 'Instalar o Node.js', 'Achar a documentação do JavaScript em português'],
      missao: 'Deixe o computador pronto: editor e Node.js instalados. A tela Preparar ambiente tem o passo a passo.',
      deuCerto: 'No terminal, `node --version` mostra um número de versão.',
    },
    7: {
      antes: [6],
      aprende: ['Separar HTML, CSS e JavaScript no mesmo projeto', 'Organizar a pasta do projeto no VS Code', 'Usar alert, confirm e prompt'],
      missao: 'Crie uma página com um script que mostra uma mensagem, faz uma pergunta de sim ou não e pede um nome.',
      deuCerto: 'As três janelas aparecem, uma depois da outra, quando você abre a página.',
    },
    9: {
      antes: [7],
      aprende: ['Declarar variáveis', 'Reconhecer os tipos primitivos', 'Entender o que é null'],
      missao: 'Crie uma variável para cada tipo: um número, um texto, um verdadeiro ou falso e um null. Confira cada uma com typeof.',
      deuCerto: 'Você acerta o tipo de cada uma antes de rodar. Uma delas surpreende quase todo mundo.',
    },
    10: {
      antes: [9],
      aprende: ['Guardar a resposta do prompt em uma variável', 'Converter texto em número e número em texto', 'Formatar um número como dinheiro'],
      missao: 'Peça um preço com o prompt e mostre o valor formatado em reais.',
      deuCerto: 'Quem digita 1234.5 vê R$ 1.234,50.',
    },
    11: {
      antes: [10],
      aprende: ['Fazer contas com os operadores aritméticos', 'Respeitar a ordem de precedência', 'Usar incremento antes e depois da variável'],
      missao: 'Escreva três contas que mudam de resultado quando você coloca parênteses.',
      deuCerto: 'Você prevê os seis resultados no papel e acerta ao rodar.',
    },
    12: {
      antes: [11],
      aprende: ['Comparar valores com os operadores relacionais', 'Diferenciar =, == e ===', 'Juntar condições com os operadores lógicos', 'Escolher um valor com o operador ternário'],
      missao: 'Use o ternário para guardar em uma variável se uma pessoa pode ou não votar, a partir da idade.',
      deuCerto: 'O resultado muda certo para 15, 16 e 30 anos.',
    },
    14: {
      antes: [7, 12],
      aprende: ['Explicar o que é a árvore DOM', 'Selecionar elementos por tag, id, name, classe e seletor', 'Ler e mudar um elemento da página'],
      missao: 'Pegue uma página sua e mude o texto e a cor de um parágrafo só com JavaScript.',
      deuCerto: 'O arquivo HTML continua com o texto antigo, mas a página mostra o novo.',
    },
    15: {
      antes: [14],
      aprende: ['Ligar uma função a um evento', 'Reagir ao mouse', 'Ler caixas de texto e fazer contas com elas'],
      missao: 'Crie uma página que soma dois números digitados em caixas, ao clicar em um botão.',
      deuCerto: '2 e 3 mostram 5, e não 23.',
    },
    17: {
      antes: [12],
      aprende: ['Usar if em uma condição simples', 'Usar if e else em uma condição composta', 'Rodar um script no VS Code com a extensão Node Exec'],
      missao: 'Escreva um programa que diz se um número é par ou ímpar.',
      deuCerto: 'Funciona para 4, 7 e 0.',
    },
    18: {
      antes: [15, 17],
      aprende: ['Encadear condições com else if', 'Escolher entre vários casos com switch', 'Mudar a cor de fundo e a imagem da página com JavaScript'],
      missao: 'Faça uma página que muda de cor conforme a hora do dia.',
      deuCerto: 'Trocando a hora no código, a cor e a mensagem mudam juntas.',
    },
    19: { antes: [15, 18] },
    20: { antes: [19] },
    21: { antes: [20] },
    23: {
      antes: [17],
      aprende: ['Repetir com while', 'Repetir com do while', 'Saber quando o laço para'],
      missao: 'Conte de 1 a 10 com while e depois com do while.',
      deuCerto: 'Os dois mostram os mesmos números, e você explica quando eles seriam diferentes.',
    },
    24: {
      antes: [23],
      aprende: ['Repetir com for', 'Usar uma variável de controle', 'Escolher entre while, do while e for'],
      missao: 'Refaça com for a contagem da aula anterior.',
      deuCerto: 'O resultado é o mesmo, com menos linhas.',
    },
    25: { antes: [15, 24] },
    26: { antes: [25] },
    27: { antes: [26] },
    29: {
      antes: [24],
      aprende: ['Criar um array', 'Acessar um valor pela posição', 'Percorrer um array com um laço'],
      missao: 'Guarde os nomes de cinco filmes em um array e mostre um por linha.',
      deuCerto: 'Ao colocar um sexto filme no array, ele aparece sem você mudar o laço.',
    },
    30: {
      antes: [29],
      aprende: ['Criar e chamar funções', 'Passar valores por parâmetro', 'Usar uma função como resposta a um evento'],
      missao: 'Escreva uma função que recebe um número e devolve se ele é par ou ímpar.',
      deuCerto: 'Você chama a mesma função com três números, sem repetir código.',
    },
    31: { antes: [30] },
    32: { antes: [31] },
    33: { antes: [30] },
  },

  // O mapa: os 6 módulos viram a trilha ligada por linhas, com as aulas de cada um dentro (o mesmo mapa do Python).
  // Sem itens de fora do curso (etapas vazias): nenhuma porcentagem, conquista ou marca salva muda por causa dele.
  roadmap: {
    descricao: 'Da primeira linha de JavaScript até páginas que respondem ao clique, um módulo depois do outro.',
    etapas: [],
  },

  // O próximo passo depois do curso. Fica fora dos 100%.
  faltaAprenderTexto: 'Para depois do curso: assuntos que aparecem em quase todo projeto com JavaScript. Ficam fora dos 100%. Estude por fora e marque aqui.',
  faltaAprender: [
    { id: 'f-js-erros', nome: 'Achar erros com o Console', porque: 'Ler a mensagem, ir até a linha e entender o que aconteceu. Economiza mais tempo do que qualquer outra coisa.', onde: 'MDN, o que deu errado?', link: 'https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Core/Scripting/What_went_wrong' },
    { id: 'f-js-arrow', nome: 'Arrow functions', porque: 'Uma forma curta de escrever funções, presente em quase todo código atual.', onde: 'MDN, arrow functions', link: 'https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Functions/Arrow_functions' },
    { id: 'f-js-map', nome: 'map e outros métodos de array', porque: 'Transformar e filtrar listas sem escrever o laço inteiro.', onde: 'MDN, Array.map', link: 'https://developer.mozilla.org/pt-BR/docs/Web/JavaScript/Reference/Global_Objects/Array/map' },
    { id: 'f-js-localstorage', nome: 'Guardar dados no navegador', porque: 'Para a sua lista de tarefas não sumir ao recarregar a página.', onde: 'MDN, localStorage', link: 'https://developer.mozilla.org/pt-BR/docs/Web/API/Window/localStorage' },
    { id: 'f-js-fetch', nome: 'Buscar dados com fetch', porque: 'É como uma página conversa com uma API, sem recarregar.', onde: 'MDN, usando Fetch', link: 'https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API/Using_Fetch' },
  ],
});
