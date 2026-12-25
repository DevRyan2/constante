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
   "arquivos" guarda um resumo (hash) de cada um. Mudou um .json? Troque o
   resumo por outro texto qualquer: é ele que faz o navegador buscar de novo.

   Os ids (semana, dia, tarefa, aula, questão e vídeo) são usados no
   progresso de quem estuda. NUNCA mude, reaproveite ou troque a ordem deles.

   Telas: js/telas-cederj.js. Progresso: js/cederj-dados.js.
   ===================================================================== */

const CursoCederj = {
  id: 'cederj', tipo: 'plano', nome: 'Vestibular Cederj', sigla: 'Cederj', icone: 'capelo', simbolo: 'capelo',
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
  arquivos: { roadmap: 'fe2c7a749d', aulas: '9828e9ac66', exercicios: '205bedbb83', testes: 'a5a1d82eee', videos: '501ac890ec' },
};
const ehCursoPlano = curso => curso?.tipo === 'plano';
