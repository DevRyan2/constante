/* =====================================================================
   MODELO DE CURSO NOVO
   ---------------------------------------------------------------------
   Copie este arquivo, dê outro nome e escreva esse nome em cursos/lista.js.
   Este arquivo aqui não é carregado pelo site.
   O exemplo abaixo funciona do jeito que está: é só trocar os dados.
   ===================================================================== */
registrarCurso({
  id: 'fastapi',             // só letras minúsculas, números e hífen. Não mude depois de usar.
  nome: 'FastAPI',
  descricao: 'APIs em Python',
  icone: 'codigo',           // nomes disponíveis: veja ICONES em js/interface.js
  linguagem: 'python',       // cores do código nos exercícios: 'python' ou 'javascript'

  // As cores do curso inteiro. Pode apagar "claro" ou qualquer linha: o site usa a cor padrão.
  cores: {
    escuro: { fundo: '#08130F', fundo2: '#0C1B16', cartao: '#10261F', cartao2: '#18362C', acento: '#4FD6A8', acentoTexto: '#6BE0B8', sobreAcento: '#04241A', apoio: '#4C8DD6' },
    claro:  { fundo: '#F2F8F6', fundo2: '#E3F0EB', cartao: '#FFFFFF', cartao2: '#E9F4F0', acento: '#4FD6A8', acentoTexto: '#0B6B4D', sobreAcento: '#04241A', apoio: '#1F6F9A' },
  },

  // Cada vídeo: [id, título, importância, duração, código do YouTube, tópicos que ele ensina]
  //   id          -> começa com "a" para aula e com "e" para exercício
  //   importância -> 'alto', 'medio' ou 'minimo'. O peso sai daqui e a soma já dá 100%.
  //   código      -> o que vem depois de watch?v= no link. Pode deixar ''.
  // Módulos:
  //   id, icone e descricao -> aparecem no mapa
  //   peso   -> quanto o módulo vale. Se a soma não der 100, o site faz a proporção.
  //             Sem nenhum peso, cada módulo vale pela importância dos seus vídeos.
  //   secoes -> deixe de fora se ainda não há vídeos: quem conta são os itens do roadmap.
  //   usar   -> { nome: 'JavaScript', usar: 'javascript' } mostra os vídeos de outro curso.
  //             Assistir em um conta nos dois.
  modulos: [
    {
      id: 'base', nome: 'Começando', icone: 'iniciar', peso: 70, descricao: 'Da instalação à primeira rota',
      secoes: [
        { nome: 'Primeira rota', videos: [
          ['a01', 'Aula #01 - O que é uma API', 'medio', '10:00', '', ['rotas']],
          ['e001', '#001 Minha primeira rota', 'minimo', '5:00', ''],
        ]},
      ],
    },
    { id: 'publicar', nome: 'Publicar', icone: 'bandeira', peso: 30, descricao: 'Ainda sem vídeos: contam os tópicos' },
  ],

  /* ----- Daqui para baixo tudo é opcional. Apague o que não for usar. ----- */

  // Nome bonito de cada tópico.
  nomesTopicos: { rotas: 'rotas' },

  exercicios: [
    {
      id: 'montar-resposta', nivel: 1, tipo: 'criar', titulo: 'Montar a resposta',
      topicos: ['rotas'], requer: ['rotas'],
      enunciado: 'Escreva a função `saude()`, que devolve o dicionário `{\'ok\': True}`.',
      dica: 'Uma rota é só uma função que devolve um dicionário.',
      solucao: "def saude():\n    return {'ok': True}",
      exemplos: [{ codigo: 'print(saude())', saida: "{'ok': True}" }],
    },
  ],

  // desafios: [ mesmo formato dos exercícios, aparece um por semana ],

  // Sem roadmap, o curso abre em "Hoje". Com roadmap, abre no mapa.
  roadmap: () => ({
    descricao: 'O caminho deste curso, na ordem de estudo.',
    // rota: [{ modulo: 'base' }, { modulo: 'publicar' }],   // só se a ordem de estudo não for a dos módulos
    etapas: [
      {
        nome: 'Base', modulo: 'base', quando: 'Junto com os vídeos', meta: 'Uma rota sua funcionando.',
        itens: [{ id: 'doc', nome: 'Tutorial oficial', porque: 'É a referência do FastAPI.', onde: 'Documentação', link: 'https://fastapi.tiangolo.com/pt/tutorial/' }],
      },
      {
        nome: 'No ar', modulo: 'publicar', quando: 'Depois dos vídeos', meta: 'Uma API publicada.',
        itens: [
          // peso compara com os outros itens do módulo. opcional: true deixa fora de todas as porcentagens.
          { id: 'publicar-api', nome: 'Publicar a API', porque: 'Vira um link para o portfólio.', onde: 'Documentação', link: 'https://fastapi.tiangolo.com/pt/deployment/', peso: 3 },
        ],
      },
    ],
  }),
});
