/* =====================================================================
   GIT E GITHUB
   Curso sem roadmap: abre em "Hoje". Os exercícios estão em git-exercicios.js.
   Não mude o id: o item "Git e GitHub" do mapa de IA aponta para ele.

   COMO COMPLETAR UM VÍDEO
   Os 13 já têm id e duração. As aulas 3, 4, 6, 8, 11 e 12 ainda têm importância
   provisória (o "?") e tópicos PENDENTE. Para completar, mude a linha do vídeo em "lista":
       título | id do YouTube | duração | importância | tópicos
   - id: o que vem depois de watch?v= no link (11 letras e números).
   - duração: 30:26 ou 30m26s.
   - importância: alta, média ou mínima. Tire o "?" quando ela deixar de ser provisória.
   - tópicos: separados por vírgula. Eles desbloqueiam os exercícios.
   Não mude a ordem das linhas nem apague nenhuma: o progresso é salvo pela posição (Aula 1 = a01).
   O "O que você vai aprender" e a "Missão prática" ficam em "detalhes", pelo número da aula.
   ===================================================================== */
registrarCurso({
  id: 'git',
  nome: 'Git e GitHub',
  sigla: 'Git',   // nome curto, na tag do curso (js/perfil-selos.js)
  descricao: 'Versionar projetos e montar portfólio, sem terminal',
  icone: 'ramo',
  desenho: 'ramo',   // desenho das conquistas do curso (biblioteca em js/desenhos.js)
  playlist: 'https://www.youtube.com/playlist?list=PLHz_AreHm4dm7ZULPAmadvNhH6vk9oNZA',
  textoExercicios: 'Práticas no GitHub, liberadas pelos vídeos que você já assistiu. Faça no GitHub Desktop e no navegador, e confira o que deve aparecer no GitHub.',
  cores: {
    escuro: { fundo: '#170D0A', fundo2: '#1F120D', cartao: '#2A1912', cartao2: '#38231A', acento: '#FF7A52', acentoTexto: '#FF9472', sobreAcento: '#2A0D04', apoio: '#E9B25C' },
    claro:  { fundo: '#FBF5F2', fundo2: '#F4E8E2', cartao: '#FFFFFF', cartao2: '#F8EEE9', acento: '#FF7A52', acentoTexto: '#A83A14', sobreAcento: '#2A0D04', apoio: '#9A4A1E' },
  },

  modulos: [
    {
      id: 'git', nome: 'Git e GitHub', icone: 'ramo',
      descricao: 'Curso em Vídeo: grátis, prático e sem usar comandos no terminal',
      secoes: [
        { nome: 'Curso de Git e GitHub (Curso em Vídeo)', lista: `
          O que é Git? O que é versionamento? | xEKo29OWILE | 30m26s | alta | versionamento, VCS, controle distribuído, repositório local, repositório remoto, commit, push, merge, branch, Git, GitHub
          O que é GitHub? Pra que ele serve? | hcZ0qtwvN1w | 37m40s | alta | GitHub, repositório remoto, conta, perfil, público vs privado, fork, issues, GitHub Pages, GitLab, Bitbucket
          A Evolução do Git e GitHub | CJtrNuTTs4Q | 43:27 | mínima? | PENDENTE
          Instalações e configurações importantes | gMh6lrXibWY | 33:37 | alta? | PENDENTE
          Criando o primeiro Repositório | 5BYm7UdCrX0 | 34m22s | alta | repositório local, repositório remoto, GitHub Desktop, VS Code, commit, push, fetch, pull, README, licença MIT
          Instalando GitHub Desktop no Linux | CSyEYiG8sFI | 43:38 | mínima? | PENDENTE
          Clonando um Repositório | OlArEishhQg | 27m35s | alta | clone, repositório remoto, repositório local, GitHub Desktop, fetch, pasta .git, itens ocultos, VS Code, permissão, fork
          Versionando seus projetos antigos | 065NQCDSMb0 | 27:16 | alta? | PENDENTE
          Você sabe usar Issues? | mUZOySyVcuQ | 40m48s | média | issues, pull request, fork, branch, menção, referência #, pin, lock, saved replies, colaboração open source
          Guia da Linguagem Markdown | LntSB-gl-ZI | 51m32s | alta | Markdown, README.md, formatação, listas, tabelas, blocos de código, emojis, commit, push, pull
          Seu GitHub muito mais seguro | bsI6P_IM_hg | 32:25 | média? | PENDENTE
          Git Branches de forma fácil e com exemplo | xAOBQtSVI_k | 49:37 | alta? | PENDENTE
          Hospedagem Grátis no GitHub Pages | 2Y0HXnYpn9E | 35m55s | alta | GitHub Pages, github.io, hospedagem gratuita, site estático, branch, merge, push, Settings, exclusão de branch
        ` },
      ],
    },
  ],

  // Por número da aula. antes -> pré-requisitos (nos pendentes, a aula anterior da playlist).
  detalhes: {
    1: {
      antes: [],
      resumo: 'Versionamento e VCS, os problemas de guardar versões em .zip, VCS centralizado e distribuído, exemplos históricos, vantagens e a diferença inicial entre Git (no seu computador) e GitHub (na internet).',
      aprende: ['Explicar o que é versionamento e um VCS', 'Ver os problemas de controlar versões na mão', 'Diferenciar VCS centralizado e distribuído', 'Reconhecer o papel do Git local e do repositório remoto'],
      missao: 'Escreva uma situação real em que você perdeu ou bagunçou versões de um trabalho, e como um VCS teria resolvido.',
      deuCerto: 'Você explica em poucas frases a diferença entre usar um VCS e salvar cópias em .zip.',
    },
    2: {
      antes: [1],
      resumo: 'O GitHub como repositório remoto e rede de desenvolvedores, comparação com GitLab e Bitbucket, repositórios públicos e privados, GitHub Pages, issues, forks e a criação da conta e do perfil.',
      aprende: ['Diferenciar Git e GitHub', 'Criar a conta com um nome de usuário profissional', 'Configurar o perfil', 'Entender repositório público e privado'],
      missao: 'Crie a conta, verifique o e-mail, preencha bio e localização e siga um perfil de referência.',
      deuCerto: 'Ao abrir o seu perfil aparecem nome, bio e atividade.',
    },
    3: { antes: [2] },
    4: { antes: [3] },
    5: {
      antes: [1, 2, 4],
      resumo: 'Cria o primeiro repositório no computador e publica no GitHub com o GitHub Desktop, com README e licença MIT. Faz commit e push de mudanças feitas no VS Code, e usa fetch e pull.',
      aprende: ['Criar um repositório local e publicar no GitHub', 'Abrir no VS Code e editar README.md e index.html', 'Fazer commit e push', 'Trazer mudanças com fetch e pull'],
      missao: 'Crie o repositório ola-mundo, publique, adicione um index.html pelo VS Code, faça commit e push, edite o README no site e traga a mudança com fetch e pull.',
      deuCerto: 'O repositório aparece no seu perfil com os arquivos, e a edição feita no site aparece também nos arquivos do seu computador.',
    },
    6: { antes: [5] },
    7: {
      antes: [2, 5],
      resumo: 'Clonar repositórios públicos com o GitHub Desktop, Fetch origin, a pasta oculta .git, abrir no VS Code, e por que não dá para dar push no repositório de outra pessoa sem fork.',
      aprende: ['Clonar um repositório público', 'Usar Fetch origin', 'Conferir a pasta .git', 'Entender a permissão de push'],
      missao: 'Clone um repositório público de estudo, mostre os itens ocultos para ver a pasta .git e abra no VS Code.',
      deuCerto: 'A pasta aparece no lugar que você escolheu e no GitHub Desktop, com a .git e os arquivos.',
    },
    8: { antes: [7] },
    9: {
      antes: [2, 7],
      resumo: 'Issues para dúvidas, bugs e participação em projetos: buscar antes de abrir, criar, responder, reagir, mencionar, referenciar (#número), fixar, fechar e bloquear, e respostas salvas.',
      aprende: ['Pesquisar antes de abrir uma issue', 'Criar, responder, referenciar, fixar, fechar e bloquear issues', 'Diferenciar issue de pull request', 'Criar respostas salvas'],
      missao: 'No seu repositório, pesquise as issues, abra uma de teste, comente referenciando o número com # e feche.',
      deuCerto: 'A issue aparece com o link para o número e muda para Closed.',
    },
    10: {
      antes: [5, 9],
      resumo: 'Markdown em README.md, issues e pull requests: títulos, negrito, itálico, tachado, listas, checklists, imagens, links, tabelas, blocos de código, emojis e citações. No fim, um PDF entra no repositório com commit e push.',
      aprende: ['Formatar textos em Markdown com a pré-visualização', 'Criar títulos, listas, links, imagens e tabelas', 'Escrever código na linha e em bloco', 'Fazer commit e push da documentação'],
      missao: 'Edite o README de um repositório seu com título, negrito e itálico, lista de tarefas, link e bloco de código, e faça commit e push.',
      deuCerto: 'Na visualização do README no GitHub os elementos aparecem formatados, e não como símbolos soltos.',
    },
    11: { antes: [10] },
    12: { antes: [11] },
    13: {
      antes: [2, 5, 12],
      resumo: 'Publicar um site estático (HTML, CSS e JS) no GitHub Pages: criar uma branch, fazer merge na principal, ativar o Pages em Settings, excluir branches antigas, limites do serviço e tempo de atualização.',
      aprende: ['Criar branch, fazer push e merge no GitHub Desktop', 'Excluir branches já mescladas', 'Ativar o GitHub Pages e gerar o endereço github.io', 'Saber o que funciona e o que não funciona no Pages'],
      missao: 'Crie ou atualize um projeto simples em uma nova branch, faça push e merge na principal, ative o Pages e abra o endereço github.io.',
      deuCerto: 'O site abre no endereço github.io, já com as alterações mescladas.',
    },
  },

  // O curso ensina sem terminal. Estes assuntos ficam de fora dos vídeos e dos 100%.
  faltaAprenderTexto: 'O curso ensina sem terminal. Estes assuntos não estão nos vídeos e ficam fora dos 100%: estude por fora e marque aqui.',
  faltaAprender: [
    // Ligado ao mapa de Engenharia de IA: marcar aqui ou lá é a mesma marca, e conta uma vez só.
    { id: 'f-terminal', nome: 'Terminal básico (PowerShell)', porque: 'Abrir o terminal, andar entre pastas e rodar comandos. É a base para usar Git sem o GitHub Desktop.', onde: 'Microsoft Learn, PowerShell 101', link: 'https://learn.microsoft.com/pt-br/powershell/scripting/learn/ps101/01-getting-started', liga: { curso: 'ia', item: 't-terminal' } },
    { id: 'f-git-terminal', nome: 'Comandos básicos de Git no terminal', porque: 'git init, status, add, commit, log, push e pull: o mesmo que o GitHub Desktop faz, só que digitado.', onde: 'Pro Git, cap. 2 (em português)', link: 'https://git-scm.com/book/pt-br/v2/Fundamentos-do-Git-Obtendo-um-Reposit%C3%B3rio-Git' },
    { id: 'f-fluxo-pr', nome: 'Fluxo de branches e pull request', porque: 'Uma branch para cada mudança, um pull request para revisar e só depois o merge na principal. É assim que equipes trabalham.', onde: 'GitHub Docs, GitHub flow', link: 'https://docs.github.com/pt/get-started/using-github/github-flow' },
  ],
});
