/* =====================================================================
   DESAFIOS PRÁTICOS DE GIT E GITHUB (mesmo formato de cursos/ia/desafios-praticos.js)
   Liberados pelo assunto: "aula-05" quer dizer que precisa da Aula 5 assistida.
   Todos terminam com algo que dá para ver no GitHub e guardar na Vitrine.
   ===================================================================== */

Catalogo.praticos.git.push(
  {
    id: 'git-readme-bonito', titulo: 'Um README de dar orgulho', tempo: '1 h', nivel: 'Básico',
    porque: 'O README é a vitrine do projeto: é a primeira coisa que alguém vê no seu GitHub.',
    requer: ['aula-10', 'markdown', 'readme-md'],
    passos: ['Escolha um repositório seu.', 'Escreva no README: título, uma frase do que o projeto faz, um print ou imagem, como abrir e o que você aprendeu.', 'Use pelo menos uma lista, um link e um bloco de código.', 'Faça commit e push.'],
    dica: 'Use a pré-visualização do VS Code (Ctrl + Shift + V) antes do commit.',
    deuCerto: ['No GitHub, o README aparece formatado, com a imagem.', 'Uma pessoa que nunca viu o projeto entende em 30 segundos o que ele faz.'],
    turbinada: 'Acrescente selos (badges) e uma seção "Próximos passos".',
  },
  {
    id: 'git-portfolio-pages', titulo: 'Seu portfólio no GitHub Pages', tempo: '1 fim de semana', nivel: 'Médio',
    porque: 'Um endereço seu na internet, grátis, para mandar em qualquer conversa de emprego.',
    requer: ['aula-13', 'github-pages', 'branch', 'merge'],
    passos: ['Crie um repositório para o portfólio.', 'Faça uma página simples: quem você é, o que está estudando e os seus projetos (com links).', 'Trabalhe numa branch e faça merge na principal.', 'Ative o GitHub Pages e abra o endereço.'],
    dica: 'Comece com um index.html simples. Bonito vem depois; no ar vem primeiro.',
    deuCerto: ['O endereço seu-usuario.github.io/portfolio abre no celular.', 'Os links dos projetos funcionam.'],
    turbinada: 'Use o nome especial seu-usuario.github.io no repositório, para o site ficar no endereço principal.',
  },
  {
    id: 'git-primeira-contribuicao', titulo: 'Primeira contribuição com fork e pull request', tempo: '1 h', nivel: 'Médio',
    porque: 'É assim que se contribui com projetos de outras pessoas, inclusive os famosos.',
    requer: ['aula-07', 'aula-09', 'fork', 'pull-request'],
    passos: ['Faça fork de um projeto feito para iniciantes (por exemplo, firstcontributions/first-contributions).', 'Clone o seu fork no GitHub Desktop e crie uma branch.', 'Faça a mudança que o projeto pede e publique a branch.', 'Abra o pull request.'],
    dica: 'Leia o README do projeto antes: ele diz exatamente o que mudar.',
    deuCerto: ['No seu perfil aparece o fork.', 'Na aba Pull requests do projeto original aparece o seu.'],
    turbinada: 'Responda com educação se alguém comentar no seu pull request.',
  },
  {
    id: 'git-conflito', titulo: 'Provocar e resolver um conflito', tempo: '15 min', nivel: 'Médio',
    porque: 'Conflito assusta só até a primeira vez que você resolve.',
    requer: ['aula-12', 'branch', 'merge', 'vs-code'],
    passos: ['Crie uma branch e mude a primeira linha do README.', 'Volte para a principal e mude a mesma linha de outro jeito.', 'Tente juntar as duas: o conflito aparece.', 'Resolva no VS Code, termine o merge e faça push.'],
    dica: 'O VS Code mostra botões em cima do trecho em conflito para escolher qual versão fica.',
    deuCerto: ['Aparece um commit de merge no histórico.', 'O README no GitHub não tem mais as marcas <<<<<<< e >>>>>>>.'],
    turbinada: 'Faça o mesmo conflito pelo terminal (git merge) e resolva lá.',
  },
  {
    id: 'git-gitignore-segredos', titulo: 'Proteger segredos com .gitignore', tempo: '15 min', nivel: 'Básico',
    porque: 'Senha ou chave de API publicada por engano pode ser usada por outra pessoa.',
    requer: ['aula-05', 'github-desktop', 'repositorio-local'],
    passos: ['Crie um arquivo .env falso com CHAVE=nao-e-real.', 'Coloque .env no .gitignore antes de qualquer commit.', 'Faça commit e push só do .gitignore.', 'Confira no site que o .env não subiu.'],
    dica: 'No GitHub Desktop, clique com o botão direito no arquivo e escolha "Ignore file".',
    deuCerto: ['O .gitignore aparece no GitHub com a linha .env.', 'O arquivo .env NÃO aparece no GitHub.'],
    turbinada: 'Crie um .env.exemplo, sem valores de verdade, para mostrar quais variáveis o projeto usa.',
  },
  {
    id: 'git-desfazer', titulo: 'Desfazer sem medo', tempo: '15 min', nivel: 'Básico',
    porque: 'Saber voltar atrás deixa você livre para experimentar.',
    requer: ['aula-05', 'commit', 'github-desktop'],
    passos: ['Faça um commit errado e desfaça com Undo, antes do push.', 'Faça outro commit errado, dê push e desfaça com Revert.', 'Confira o histórico no site.'],
    dica: 'Commit que já subiu não some: o Revert cria um commit novo que desfaz o antigo.',
    deuCerto: ['O primeiro commit errado não aparece no GitHub.', 'O segundo aparece seguido de um commit "Revert".'],
    turbinada: 'Volte um único arquivo para como estava 3 commits atrás.',
  },
  {
    id: 'git-dez-commits', titulo: '10 commits bem contados', tempo: '1 h', nivel: 'Básico',
    porque: 'Um histórico organizado conta a história do projeto e impressiona quem lê.',
    requer: ['aula-05', 'commit', 'push'],
    passos: ['Escolha um projeto pequeno (pode ser um dos desafios de Python).', 'Faça 10 commits, cada um com uma mudança pequena e completa.', 'Escreva mensagens que dizem o que a mudança faz ("Adiciona menu de opções").', 'Dê push e leia o histórico no site.'],
    dica: 'Se a mensagem precisa de "e", talvez sejam dois commits.',
    deuCerto: ['O histórico no GitHub mostra 10 commits com mensagens claras.', 'Nenhuma mensagem é "teste", "mudanças" ou "ajustes".'],
    turbinada: 'Use sempre o mesmo padrão de mensagem, no imperativo e com até 50 letras.',
  },
  {
    id: 'git-issues-no-projeto', titulo: 'Organizar o projeto com issues', tempo: '1 h', nivel: 'Médio',
    porque: 'Issues viram a sua lista de tarefas pública, como nas empresas.',
    requer: ['aula-09', 'issues', 'pull-request', 'referencia'],
    passos: ['Abra 3 issues no seu projeto, cada uma com uma tarefa pequena.', 'Para cada uma, crie uma branch, faça a mudança e abra um pull request com "Closes #número".', 'Faça o merge pelo site.'],
    dica: '"Closes #1" na descrição do pull request fecha a issue 1 sozinha no merge.',
    deuCerto: ['As 3 issues aparecem como Closed.', 'Cada pull request aparece como Merged, ligado à sua issue.'],
    turbinada: 'Use etiquetas (labels) como "melhoria" e "bug" nas issues.',
  },
);

Catalogo.habilidades.git.push(
  { id: 'versionar', nome: 'Versionar um projeto com commits organizados', liga: ['git-dez-commits', 'git-desfazer'] },
  { id: 'documentar', nome: 'Documentar um projeto com um bom README', liga: ['git-readme-bonito'] },
  { id: 'publicar-site', nome: 'Publicar um site no GitHub Pages', liga: ['git-portfolio-pages'] },
  { id: 'colaborar', nome: 'Colaborar com fork, issues e pull request', liga: ['git-primeira-contribuicao', 'git-issues-no-projeto'] },
  { id: 'resolver-conflitos', nome: 'Resolver conflitos de merge', liga: ['git-conflito'] },
  { id: 'proteger-segredos', nome: 'Proteger segredos com .gitignore', liga: ['git-gitignore-segredos'] },
);
