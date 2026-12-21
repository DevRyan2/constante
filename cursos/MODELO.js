/* =====================================================================
   MODELO DE CURSO NOVO (o padrão de todos os cursos)
   ---------------------------------------------------------------------
   Copie este arquivo, dê outro nome e escreva esse nome em cursos/lista.js.
   Este arquivo aqui não é carregado pelo site.
   Para um curso com o conteúdo de outro (como o Python), veja cursos/LEIA-ME.md.
   O exemplo abaixo funciona do jeito que está: é só trocar os dados.

   O essencial é a "lista": uma linha por vídeo, na ordem da playlist.
       título | id do YouTube | duração | importância | tópicos
   Para gerar as 3 primeiras partes de uma playlist inteira, rode no terminal:
       python ferramentas/importar-playlist.py "LINK DA PLAYLIST"
   e cole o resultado dentro da lista. O resto (capa, link, pesos somando
   100%, telas, checklist, foguinho, Pomodoro, revisões) o site faz sozinho.
   ===================================================================== */
registrarCurso({
  id: 'fastapi',             // só letras minúsculas, números e hífen. Não mude depois de usar.
  nome: 'FastAPI',
  descricao: 'APIs em Python',
  // (Com a nuvem ligada, o dono pode ajustar duração, link, importância e peso pela tela: vale por cima deste arquivo.)
  icone: 'codigo',           // o ícone do curso (cartão, menu, listas). Nomes disponíveis: veja ICONES em js/interface.js.
                             // Se faltar ou o nome não existir, aparece o ícone genérico 'livro', nunca um espaço vazio.
  linguagem: 'python',       // cores do código nos exercícios: 'python' ou 'javascript'
  playlist: '',              // link da playlist. Vídeo sem id abre ela no lugar do vídeo.

  // As cores do curso inteiro. Pode apagar "claro" ou qualquer linha: o site usa a cor padrão.
  cores: {
    escuro: { fundo: '#08130F', fundo2: '#0C1B16', cartao: '#10261F', cartao2: '#18362C', acento: '#4FD6A8', acentoTexto: '#6BE0B8', sobreAcento: '#04241A', apoio: '#4C8DD6' },
    claro:  { fundo: '#F2F8F6', fundo2: '#E3F0EB', cartao: '#FFFFFF', cartao2: '#E9F4F0', acento: '#4FD6A8', acentoTexto: '#0B6B4D', sobreAcento: '#04241A', apoio: '#1F6F9A' },
  },

  // Módulos: um só, se o curso não for dividido. Com vários, cada um pode ter "peso" (a soma vira 100%).
  //   secoes -> blocos de vídeos. Cada um com "lista" (texto, como abaixo).
  //   Um módulo sem secoes conta pelos itens do roadmap.
  //   { nome: 'JavaScript', usar: 'javascript' } mostra os vídeos de outro curso, e assistir em um conta nos dois.
  // Na lista:
  //   id          -> o que vem depois de watch?v= no link. PENDENTE = capa com o número da aula.
  //   duração     -> 10:00 ou 10m00s. PENDENTE = "duração a confirmar".
  //   importância -> alta, média ou mínima. O peso sai daqui. Com "?" no fim, o peso fica marcado como provisório.
  //   tópicos     -> separados por vírgula. Eles desbloqueiam os exercícios. Toda aula também ensina "aula-01", "aula-02"...
  //   O progresso é salvo pela posição: depois de usar, não mude a ordem nem apague linhas. Vídeos novos vão no fim.
  modulos: [
    {
      id: 'base', nome: 'Começando', icone: 'iniciar', descricao: 'Da instalação à primeira rota',
      secoes: [
        { nome: 'Primeira rota', lista: `
          O que é uma API | PENDENTE | 10:00 | média | rotas
          Minha primeira rota | PENDENTE | PENDENTE | mínima?
        ` },
      ],
    },
  ],

  /* ----- Daqui para baixo tudo é opcional. Apague o que não for usar. ----- */

  // Por número da aula: o que aparece na janela do vídeo.
  detalhes: {
    1: {
      antes: [],   // pré-requisitos, pelo número da aula
      resumo: 'Do que o vídeo trata, em uma ou duas frases.',
      aprende: ['Explicar o que é uma API'],
      missao: 'Escreva com as suas palavras o que é uma rota.',
      deuCerto: 'Você explica a ideia em uma frase.',
    },
  },

  // Assuntos que o curso não ensina nos vídeos. Ficam fora dos 100%.
  // liga: { curso, item } usa a mesma marca de um item do roadmap de outro curso, sem contar duas vezes.
  // faltaAprender: [{ id: 'f-deploy', nome: 'Publicar a API', porque: 'Para ter um link no portfólio.', onde: 'Documentação', link: 'https://fastapi.tiangolo.com/pt/deployment/' }],

  // Exercícios. "requer" nunca pode ficar vazio: use os tópicos da lista e "aula-01" para pedir a aula.
  // Bancos grandes ficam melhor num arquivo à parte, como cursos/git-exercicios.js.
  exercicios: [
    {
      id: 'montar-resposta', nivel: 1, tipo: 'criar', titulo: 'Montar a resposta',
      topicos: ['rotas'], requer: ['aula-01', 'rotas'],
      enunciado: 'Escreva a função `saude()`, que devolve o dicionário `{\'ok\': True}`.',
      dica: 'Uma rota é só uma função que devolve um dicionário.',
      solucao: "def saude():\n    return {'ok': True}",
      exemplos: [{ codigo: 'print(saude())', saida: "{'ok': True}" }],
    },
  ],

  // desafios: [ mesmo formato dos exercícios, aparece um por semana ],

  // Sem roadmap, o curso abre em "Hoje". Com roadmap, abre no mapa. Veja cursos/ia/roadmap.js.
  // Só a trilha dos módulos, com as aulas dentro (como o JavaScript): roadmap: { descricao: '...', etapas: [] }.
  // Link direto para um módulo do mapa: #/<id>/roadmap/<id do módulo>.
});

/* =====================================================================
   DESAFIOS PRÁTICOS E HABILIDADES (opcional, num arquivo à parte)
   ---------------------------------------------------------------------
   Crie cursos/fastapi-desafios-praticos.js e escreva o nome em
   cursos/lista.js, depois do arquivo do curso. Modelo pronto:
   cursos/javascript-desafios-praticos.js. Formato:

   Catalogo.praticos.fastapi.push({
     id: 'api-de-tarefas', titulo: 'API de tarefas',
     tempo: '1 h',                  // '15 min', '1 h' ou '1 fim de semana'
     nivel: 'Básico',               // 'Básico', 'Médio' ou 'Difícil'
     porque: 'Por que é legal ou útil, em uma frase.',
     requer: ['rotas', 'aula-02'],  // tópicos das aulas: o desafio só aparece depois delas
     passos: ['Passo 1, sem dar o código pronto', 'Passo 2'],
     dica: 'Uma dica que não entrega a resposta.',
     deuCerto: 'Deu certo quando… (o que você vê na tela).',
     turbinada: 'Uma versão mais difícil, opcional.',
     // automacao: true,            // automatiza algo do computador (conquista Automatizador)
     // palpite: true,              // tempo ou nível ainda é um chute
   });
   Catalogo.habilidades.fastapi.push({ id: 'h-api', nome: 'Criar uma API simples', liga: ['api-de-tarefas'] });

   A prática obrigatória (5 vídeos -> 1 exercício, 12 vídeos -> 1 desafio)
   vale sozinha para todo curso. Cada pessoa muda os números em
   Ajustes > Prática obrigatória. Não precisa mexer em código.
   ===================================================================== */

/* =====================================================================
   ESTOU TRAVADO E PREPARAR AMBIENTE (opcional, arquivos à parte)
   ---------------------------------------------------------------------
   Escreva os nomes dos arquivos em cursos/lista.js, depois do curso.

   cursos/fastapi-ajuda.js -> as 3 dicas de cada desafio ou exercício, pelo id:
   Object.assign(Catalogo.ajuda.fastapi, {
     'api-de-tarefas': {
       direcao: 'Dica de direção, sem entregar.',
       especifica: 'Dica mais específica.',
       solucao: `codigo comentado`,   // ou texto com passos (use codigo: false)
       codigo: true,
       testada: true,                 // false = não rodou; a tela avisa que é palpite
     },
   });
   Sem isto, o site usa a "dica" e a "solucao" do exercício e uma dica
   de direção pelo assunto (DICAS_POR_TEMA em js/travado.js).

   cursos/fastapi-ambiente.js -> o checklist "Preparar ambiente":
   Catalogo.ambiente.fastapi.push(
     'python', 'vscode', 'venv', 'bibliotecas',   // itens prontos (veja AMBIENTE_COMUM em js/ambiente.js)
     {                                           // ou um item próprio:
       id: 'uvicorn', nome: 'Uvicorn', para: 'Roda a sua API no computador.',
       versao: '', tamanho: 'palpite: poucos MB', link: 'https://www.uvicorn.org/',
       passos: ['Com o .venv ativo: `python -m pip install uvicorn`'],
       conferir: '`uvicorn --version` mostra a versão.',
       desinstalar: '`python -m pip uninstall uvicorn`',
       naoTestado: 'o que você não conferiu na página oficial.',
       // opcional: true, aviso: 'Um aviso importante, em destaque.'
     },
   );
   Use só links oficiais. Marque como palpite o que não conferiu.
   ===================================================================== */
