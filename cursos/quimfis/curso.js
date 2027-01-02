/* =====================================================================
   CURSO: QUÍMICA E FÍSICA: BASE (a ficha, sempre carregada; é pequena)
   ---------------------------------------------------------------------
   É do mesmo TIPO do Vestibular Cederj ("plano"): um dia de estudo por data, com tarefas em ordem. As telas são as mesmas
   (js/telas-cederj.js). O que é só do vestibular (provas, nota, redação, data da prova) não aparece, porque aqui não há "vestibular: true".

   O conteúdo fica nos .json desta pasta e só carrega quando o curso abre:
     roadmap.json  6 semanas, 7 dias cada    aulas.json   as 12 mini-aulas       exercicios.json  as questões
     testes.json   os testes curtos e o final videos.json  os vídeos              cards.json       os cartões de revisão
   "arquivos" guarda um resumo (hash) de cada um. Mudou um .json? Troque o resumo por outro texto qualquer.

   Os ids são usados no progresso de quem estuda. NUNCA mude, reaproveite ou troque a ordem deles.
   Não há data de início: quem estuda escolhe ao abrir o curso.
   Registro, desenhos das aulas e gaveta: js/quimfis.js. Treino infinito: js/quimfis-gerador.js.
   ===================================================================== */

const CursoQuimFis = {
  id: 'quimfis', tipo: 'plano', nome: 'Química e Física: base', sigla: 'QuimFis', curto: 'Química e Física', doCurso: 'de Química e Física', icone: 'frasco', simbolo: 'frasco',
  descricao: 'Do zero às ligações químicas, em 6 semanas',
  boasVindas: 'São 6 semanas, com 30 a 45 minutos por dia. Começa do básico, e cada aula prepara a próxima.',
  comoEstudar: [
    'Leia a mini-aula com calma. Depois, veja o vídeo.',
    'Faça os exercícios no papel. Errar faz parte: a explicação aparece na hora, e o erro vai para o Caderno.',
    'O treino infinito cria questões novas. Use quanto quiser.',
    'Os cartões ficam por último. Eles só aparecem depois que você conclui a aula.',
    'No 7º dia da semana há um teste curto e a revisão dos cartões de tudo o que já foi estudado.',
    'Perdeu um dia? Continue de onde parou.',
  ],
  modulos: [], videos: [], porId: {}, nomesTopicos: {},   // vazios de propósito: as contas de vídeo não valem aqui (porId recebe os vídeos ao carregar)
  cores: {   // azul-petróleo: nenhum outro curso usa
    escuro: { fundo: '#06131B', fundo2: '#0A1C27', cartao: '#0F2633', cartao2: '#163443', acento: '#43BCE6', acentoTexto: '#7FD3F3', sobreAcento: '#03202C', apoio: '#F2B07A' },
    claro:  { fundo: '#F1F7FA', fundo2: '#E2EEF4', cartao: '#FFFFFF', cartao2: '#E9F3F8', acento: '#43BCE6', acentoTexto: '#0A5A7A', sobreAcento: '#03202C', apoio: '#9A4A10' },
  },
  semanas: 6, dias: 42,
  repetirAulaSeAcertoMenorQue: 0.7,
  cardsNovosPorDia: 8,
  niveis: ['Aquecimento', 'Normal', 'Desafio'],
  contasNoPapel: ['medidas'],   // as matérias em que a questão lembra de fazer as contas no papel
  fases: [
    { numero: 1, titulo: 'Base: medidas', semanas: [1, 2], icone: 'livro' },
    { numero: 2, titulo: 'Átomo e tabela periódica', semanas: [3, 4], icone: 'tabela' },
    { numero: 3, titulo: 'Ligações e revisão', semanas: [5, 6], icone: 'bandeira' },
  ],
  materias: { medidas: 'Medidas e unidades', atomo: 'Átomo e elétrons', tabela: 'Propriedades periódicas', ligacoes: 'Ligações químicas', revisao: 'Revisão' },
  pasta: 'cursos/quimfis/',
  arquivos: { roadmap: '8cf08aed25', aulas: 'c3e55d4ab1', exercicios: '48d789d5eb', testes: '22742e2505', videos: '75890e90f8', cards: '6a3d5a0946' },
  // As conquistas do curso. Não dão XP e nunca somem depois de ganhas. As medidas ficam em RegrasCederj (js/cederj-dados.js).
  conquistas: [
    { id: 'primeiro-dia', nome: 'Primeira reação', texto: 'Concluir o primeiro dia', nivel: 0, regra: 'dias>=1', desenho: 'quimfis-passo' },
    { id: 'semana-1', nome: 'Base medida', texto: 'Concluir a semana 1', nivel: 0, regra: 'semanas>=1', desenho: 'quimfis-semana' },
    { id: 'prefixos', nome: 'Do quilo ao micro', texto: 'Acertar 8 de 10 em Prefixos', nivel: 0, regra: 'aula:k03>=0.8', desenho: 'quimfis-prefixo' },
    { id: 'pauling', nome: 'Na diagonal', texto: 'Acertar 8 de 10 em Distribuição eletrônica', nivel: 1, regra: 'aula:k07>=0.8', desenho: 'quimfis-diagonal' },
    { id: 'ligacoes', nome: 'Boa ligação', texto: 'Acertar 8 de 10 em Ligações químicas', nivel: 1, regra: 'aula:k12>=0.8', desenho: 'quimfis-ligacao' },
    { id: 'teste-final', nome: 'Prova dos nove', texto: 'Fazer o teste final', nivel: 1, regra: 'teste:final>=1', desenho: 'quimfis-teste' },
    { id: 'quatro-semanas', nome: 'Base completa', texto: 'Concluir as 6 semanas', nivel: 2, regra: 'semanas>=6', desenho: 'quimfis-fim' },
  ],
};
