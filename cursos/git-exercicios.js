/* =====================================================================
   EXERCÍCIOS DE GIT E GITHUB (sem terminal; o terminal é a versão opcional)
   ---------------------------------------------------------------------
   Cada exercício tem:
     requer   -> etiquetas que precisam estar liberadas. "aula-05" é liberada
                 quando você marca a Aula 5 como assistida; as outras vêm dos
                 tópicos das linhas em git.js. Nunca deixe vazio.
     topicos  -> o assunto principal (o primeiro agrupa em "Praticar por assunto")
     conferir -> o que você deve ver no GitHub ao terminar
     passos   -> o passo a passo sem terminal (GitHub Desktop e navegador)
     terminal -> versão opcional e mais difícil, com comandos
     vitrine  -> true quando o resultado é um repositório que pode ir para a Vitrine de projetos
   Os botões do GitHub Desktop estão em inglês, como no programa.
   ===================================================================== */

const NOTA_GITHUB = 'Abra o repositório no navegador para conferir. Se algo não aparecer, clique em Fetch origin ou Push origin no GitHub Desktop e recarregue a página.';

Catalogo.exercicios.git.push(
  /* ---------- missões práticas dos vídeos ---------- */
  {
    id: 'missao-aula-01', nivel: 1, tipo: 'git', titulo: 'Missão da Aula 1: onde um VCS teria me salvado',
    topicos: ['versionamento', 'vcs'], requer: ['aula-01', 'versionamento', 'vcs'],
    enunciado: `Pense em uma vez em que você perdeu ou bagunçou versões de um trabalho (arquivos como \`trabalho-final-AGORA-VAI.docx\`, um \`.zip\` sobrescrito, uma mudança que não dava para desfazer).

Escreva, em poucas frases:
- o que aconteceu;
- como um sistema de controle de versões (VCS) teria resolvido.`,
    dica: `Pense nas vantagens da aula: histórico de cada mudança, voltar a uma versão antiga, trabalhar em uma ramificação sem estragar a principal.`,
    tituloConferir: 'Como saber que deu certo', notaConferir: 'Esta missão é de reflexão: ainda não há nada para ver no GitHub. Guarde o texto nas anotações da aula.',
    conferir: ['Você explica em poucas frases a diferença entre usar um VCS e salvar cópias em `.zip`.', 'A sua resposta cita pelo menos uma vantagem: histórico, voltar atrás ou ramificação.'],
    passos: `1. Abra a Aula 1 na lista de aulas e clique no título para abrir as anotações.
2. Escreva a situação e a solução no campo **Anotações**.
3. Leia em voz alta: se der para explicar para outra pessoa em 30 segundos, está pronto.`,
  },
  {
    id: 'missao-aula-02', nivel: 1, tipo: 'git', titulo: 'Missão da Aula 2: conta e perfil no GitHub',
    topicos: ['perfil', 'conta'], requer: ['aula-01', 'aula-02', 'conta', 'perfil'],
    enunciado: `Crie a sua conta no GitHub com um nome de usuário profissional, verifique o e-mail, preencha **bio** e **localização** e siga um perfil de referência.`,
    dica: `Prefira um nome de usuário que você usaria num currículo, como \`nome-sobrenome\`. Ele aparece em todos os seus links (\`github.com/seu-usuario\`).`,
    tituloConferir: 'O que você deve ver no GitHub', notaConferir: NOTA_GITHUB,
    conferir: ['Ao abrir `github.com/seu-usuario` aparecem o seu nome, a bio e a localização.', 'Em **Following** aparece o perfil que você seguiu.', 'O e-mail aparece como verificado em **Settings > Emails**.'],
    passos: `1. Entre em github.com e clique em **Sign up**.
2. Escolha o nome de usuário e confirme o e-mail pelo código que chega na caixa de entrada.
3. Clique na sua foto, no canto de cima, e em **Your profile** > **Edit profile**.
4. Preencha nome, bio e localização e clique em **Save**.
5. Abra um perfil de referência e clique em **Follow**.`,
  },
  {
    id: 'missao-aula-05', nivel: 2, tipo: 'git', titulo: 'Missão da Aula 5: o repositório ola-mundo', vitrine: true,
    topicos: ['github-desktop', 'commit', 'push', 'fetch', 'pull'], requer: ['aula-01', 'aula-02', 'aula-04', 'aula-05', 'github-desktop', 'commit', 'push', 'fetch', 'pull'],
    enunciado: `Crie o repositório \`ola-mundo\` com README, publique no GitHub, adicione um \`index.html\` pelo VS Code e envie (commit e push). Depois edite o README **no site** e traga essa mudança para o computador com fetch e pull.`,
    dica: `Mudança feita no site só chega ao seu computador quando você clica em **Fetch origin** e depois em **Pull origin**.`,
    tituloConferir: 'O que você deve ver no GitHub', notaConferir: NOTA_GITHUB,
    conferir: ['O repositório `ola-mundo` aparece no seu perfil, com `README.md` e `index.html`.', 'Em **Commits** aparecem o commit inicial, o do `index.html` e o da edição feita no site.', 'No seu computador, o README tem a frase que você escreveu no site.'],
    passos: `1. No GitHub Desktop: **File > New repository**. Nome \`ola-mundo\`, marque **Initialize this repository with a README** e escolha a licença **MIT**. Clique em **Create repository**.
2. Clique em **Publish repository** (deixe público, se quiser mostrar no portfólio).
3. **Repository > Open in Visual Studio Code**, crie \`index.html\` com um título \`<h1>Olá, mundo</h1>\` e salve.
4. De volta ao Desktop: escreva a mensagem "Adiciona a página inicial", clique em **Commit to main** e depois em **Push origin**.
5. No site do repositório, clique no lápis do README, escreva uma frase e clique em **Commit changes**.
6. No Desktop: **Fetch origin** e depois **Pull origin**. Abra o README no VS Code e veja a frase.`,
    terminal: `git clone https://github.com/SEU-USUARIO/ola-mundo.git
cd ola-mundo
# crie o index.html no VS Code e salve
git status
git add index.html
git commit -m "Adiciona a página inicial"
git push
# depois de editar o README no site:
git pull`,
  },
  {
    id: 'missao-aula-07', nivel: 1, tipo: 'git', titulo: 'Missão da Aula 7: clonar um repositório público',
    topicos: ['clone', 'pasta-git'], requer: ['aula-02', 'aula-05', 'aula-07', 'clone', 'pasta-git', 'itens-ocultos'],
    enunciado: `Clone um repositório público de estudo, mostre os itens ocultos para ver a pasta \`.git\` e abra o projeto no VS Code.`,
    dica: `No Explorador de Arquivos do Windows: aba **Exibir > Mostrar > Itens ocultos**. A pasta \`.git\` é onde o Git guarda todo o histórico. Não apague nem mexa nela.`,
    tituloConferir: 'Como saber que deu certo', notaConferir: 'Clonar não cria nada no seu perfil do GitHub: a prova está no seu computador e no GitHub Desktop.',
    conferir: ['A pasta do projeto aparece no lugar que você escolheu, com os arquivos e a pasta `.git`.', 'O repositório aparece na lista **Current repository** do GitHub Desktop.', 'Ao tentar dar push nesse repositório, o Desktop avisa que você não tem permissão (porque ele não é seu).'],
    passos: `1. Escolha um repositório público, por exemplo \`github.com/firstcontributions/first-contributions\`.
2. No GitHub Desktop: **File > Clone repository > URL**, cole o endereço e escolha a pasta. Clique em **Clone**.
3. No Explorador de Arquivos, abra a pasta e ligue **Exibir > Mostrar > Itens ocultos**. Veja a \`.git\`.
4. No Desktop: **Repository > Open in Visual Studio Code**.
5. Clique em **Fetch origin** para ver se há novidades no original.`,
    terminal: `git clone https://github.com/firstcontributions/first-contributions.git
cd first-contributions
dir -Force      # no PowerShell, mostra a pasta .git
git log --oneline -5
git fetch`,
  },
  {
    id: 'missao-aula-09', nivel: 1, tipo: 'git', titulo: 'Missão da Aula 9: uma issue do começo ao fim',
    topicos: ['issues', 'referencia'], requer: ['aula-02', 'aula-07', 'aula-09', 'issues', 'referencia'],
    enunciado: `Em um repositório seu (pode ser o \`ola-mundo\`), pesquise as issues, abra uma de teste, comente referenciando o número dela com \`#\` e feche.`,
    dica: `Toda issue ganha um número. Escrever \`#1\` num comentário vira um link para a issue 1.`,
    tituloConferir: 'O que você deve ver no GitHub', notaConferir: NOTA_GITHUB,
    conferir: ['Na aba **Issues** aparece a sua issue de teste, com o número dela.', 'O comentário mostra `#1` (ou o número dela) como link.', 'A issue aparece como **Closed**, em roxo.'],
    passos: `1. No site do repositório, abra a aba **Issues** e use a busca para ver se já existe algo parecido.
2. Clique em **New issue**, dê um título como "Testar issues" e clique em **Create**.
3. Escreva um comentário citando o número, por exemplo "Isto é um teste da #1", e clique em **Comment**.
4. Clique em **Close issue**.`,
  },
  {
    id: 'missao-aula-10', nivel: 2, tipo: 'git', titulo: 'Missão da Aula 10: README caprichado em Markdown', vitrine: true,
    topicos: ['markdown', 'readme-md'], requer: ['aula-05', 'aula-09', 'aula-10', 'markdown', 'readme-md', 'commit', 'push'],
    enunciado: `Edite o README de um repositório seu com:
- um título;
- uma frase com **negrito** e *itálico*;
- uma lista de tarefas (\`- [ ]\` e \`- [x]\`);
- um link;
- um bloco de código.

Depois faça commit e push.`,
    dica: `Use a pré-visualização do VS Code (**Ctrl + Shift + V**) para ver como vai ficar antes do commit.`,
    tituloConferir: 'O que você deve ver no GitHub', notaConferir: NOTA_GITHUB,
    conferir: ['Na página do repositório, o README aparece formatado: título grande, negrito, itálico, caixinhas da lista e link clicável.', 'O bloco de código aparece numa caixa cinza, e não com as crases à mostra.', 'Em **Commits** aparece o commit do README.'],
    passos: `1. No GitHub Desktop, abra o repositório e clique em **Repository > Open in Visual Studio Code**.
2. Abra o \`README.md\` e escreva cada elemento. Exemplo de lista de tarefas: \`- [x] Criar o repositório\`.
3. Confira com **Ctrl + Shift + V** e salve.
4. No Desktop: mensagem "Melhora o README", **Commit to main** e **Push origin**.`,
    terminal: `git add README.md
git commit -m "Melhora o README"
git push`,
  },
  {
    id: 'missao-aula-13', nivel: 2, tipo: 'git', titulo: 'Missão da Aula 13: seu site no GitHub Pages', vitrine: true,
    topicos: ['github-pages', 'branch', 'merge'], requer: ['aula-02', 'aula-05', 'aula-12', 'aula-13', 'github-pages', 'branch', 'merge'],
    enunciado: `Crie ou atualize um projeto simples (pode ser o \`ola-mundo\`) em uma **nova branch**, faça push e merge na principal, ative o GitHub Pages e abra o endereço \`github.io\`.`,
    dica: `O Pages publica a branch \`main\`: só o que já foi mesclado nela aparece no site. Depois de ativar, a primeira publicação pode levar alguns minutos.`,
    tituloConferir: 'O que você deve ver no GitHub', notaConferir: NOTA_GITHUB,
    conferir: ['O site abre em `https://seu-usuario.github.io/nome-do-repositorio/`, já com a mudança feita na branch.', 'Em **Settings > Pages** aparece "Your site is live at…".', 'Em **Commits** da `main` aparece o commit que veio da branch.'],
    passos: `1. No GitHub Desktop: **Branch > New branch**, nome \`melhora-pagina\`.
2. Mude o \`index.html\` no VS Code, faça **Commit to melhora-pagina** e **Publish branch**.
3. Volte para a \`main\` em **Current branch**, depois **Branch > Merge into current branch**, escolha \`melhora-pagina\` e **Push origin**.
4. No site: **Settings > Pages**, em *Branch* escolha \`main\` e \`/ (root)\` e clique em **Save**.
5. Espere alguns minutos e abra o endereço que aparece ali.
6. Apague a branch antiga: **Branch > Delete** no Desktop.`,
    terminal: `git switch -c melhora-pagina
# mude o index.html e salve
git add index.html
git commit -m "Melhora a página"
git push -u origin melhora-pagina
git switch main
git merge melhora-pagina
git push
git branch -d melhora-pagina`,
  },

  /* ---------- práticas extras (iniciante) ---------- */
  {
    id: 'tres-commits', nivel: 1, tipo: 'git', titulo: 'Um repositório com 3 commits', vitrine: true,
    topicos: ['commit', 'push', 'github-desktop'], requer: ['aula-01', 'aula-02', 'aula-04', 'aula-05', 'github-desktop', 'commit', 'push'],
    enunciado: `Crie um repositório novo chamado \`meus-commits\` e faça **3 commits**, cada um com uma mudança pequena e uma mensagem que explique o que mudou. Publique no GitHub.`,
    dica: `Uma boa mensagem diz o que a mudança faz: "Adiciona lista de filmes", e não "mudanças" ou "teste".`,
    tituloConferir: 'O que você deve ver no GitHub', notaConferir: NOTA_GITHUB,
    conferir: ['O repositório `meus-commits` aparece no seu perfil.', 'O contador de commits, acima da lista de arquivos, mostra 4 (o inicial e os seus 3).', 'Ao clicar nele, aparecem as 3 mensagens, cada uma explicando uma mudança.'],
    passos: `1. **File > New repository**, nome \`meus-commits\`, com README. **Create repository** e **Publish repository**.
2. No VS Code, crie \`filmes.md\` com um título. No Desktop: mensagem "Adiciona lista de filmes", **Commit to main**.
3. Adicione 3 filmes à lista. Commit: "Adiciona três filmes".
4. Escreva no README para que serve o repositório. Commit: "Explica o repositório no README".
5. Clique em **Push origin** uma vez: os 3 commits sobem juntos.`,
    terminal: `git add filmes.md
git commit -m "Adiciona lista de filmes"
git add filmes.md
git commit -m "Adiciona três filmes"
git add README.md
git commit -m "Explica o repositório no README"
git log --oneline
git push`,
  },
  {
    id: 'branch-e-merge', nivel: 2, tipo: 'git', titulo: 'Criar uma branch e fazer merge',
    topicos: ['branch', 'merge'], requer: ['aula-05', 'aula-12', 'branch', 'merge', 'github-desktop'],
    enunciado: `Em um repositório seu, crie a branch \`nova-secao\`, adicione uma seção ao README nela, publique a branch e depois junte (merge) na \`main\`. No fim, apague a branch.`,
    dica: `Enquanto você está na \`nova-secao\`, a \`main\` não muda. Só no merge a mudança passa para ela.`,
    tituloConferir: 'O que você deve ver no GitHub', notaConferir: NOTA_GITHUB,
    conferir: ['Antes do merge, o seletor de branches no site mostra **2 branches** (`main` e `nova-secao`).', 'Depois do merge e do push, o README da `main` tem a seção nova.', 'Em **Commits** da `main` aparece o commit feito na branch.', 'Depois de apagar, a página **Branches** mostra só a `main`.'],
    passos: `1. **Branch > New branch**, nome \`nova-secao\`, **Create branch**.
2. Adicione ao README um título \`## Próximos passos\` e salve. **Commit to nova-secao** e **Publish branch**.
3. No site, confira que existem 2 branches.
4. No Desktop, troque para a \`main\` em **Current branch**. **Branch > Merge into current branch**, escolha \`nova-secao\` e clique em **Create a merge commit**.
5. **Push origin**.
6. **Branch > Delete** para apagar a \`nova-secao\` (marque para apagar também no GitHub).`,
    terminal: `git switch -c nova-secao
git add README.md
git commit -m "Adiciona a seção Próximos passos"
git push -u origin nova-secao
git switch main
git merge nova-secao
git push
git branch -d nova-secao
git push origin --delete nova-secao`,
  },
  {
    id: 'conflito-de-proposito', nivel: 2, tipo: 'git', titulo: 'Resolver um conflito de propósito',
    topicos: ['merge', 'branch', 'vs-code'], requer: ['aula-05', 'aula-12', 'merge', 'branch', 'github-desktop', 'vs-code'],
    enunciado: `Provoque um conflito: mude **a mesma linha** do README em duas branches diferentes e tente juntar. Depois resolva o conflito no VS Code e termine o merge.`,
    dica: `O conflito aparece entre as marcas \`<<<<<<<\`, \`=======\` e \`>>>>>>>\`. Resolver é escolher o texto que fica e apagar as marcas. O VS Code tem os botões **Accept Current Change**, **Accept Incoming Change** e **Accept Both Changes**.`,
    tituloConferir: 'O que você deve ver no GitHub', notaConferir: NOTA_GITHUB,
    conferir: ['Em **Commits** da `main` aparece um commit "Merge branch \'teste-conflito\'".', 'O README no site mostra o texto que você escolheu, sem as marcas `<<<<<<<`, `=======` e `>>>>>>>`.'],
    passos: `1. **Branch > New branch**, nome \`teste-conflito\`. Mude a primeira linha do README para "Versão da branch". **Commit to teste-conflito**.
2. Troque para a \`main\`. Mude a mesma primeira linha para "Versão da main". **Commit to main**.
3. **Branch > Merge into current branch** e escolha \`teste-conflito\`. O Desktop avisa que há conflito.
4. Clique em **Open in Visual Studio Code**, escolha uma das opções acima do trecho marcado e salve.
5. Volte ao Desktop: o arquivo aparece como resolvido. Clique em **Continue merge** e depois em **Push origin**.`,
    terminal: `git switch -c teste-conflito
# mude a primeira linha do README
git commit -am "Muda o título na branch"
git switch main
# mude a mesma linha de outro jeito
git commit -am "Muda o título na main"
git merge teste-conflito      # aqui aparece o conflito
# resolva no VS Code, salve e então:
git add README.md
git commit --no-edit
git push`,
  },
  {
    id: 'fork-e-pull-request', nivel: 2, tipo: 'git', titulo: 'Fork e pull request', vitrine: true,
    topicos: ['pull-request', 'fork'], requer: ['aula-07', 'aula-09', 'fork', 'pull-request', 'clone'],
    enunciado: `Faça a sua primeira contribuição num projeto que existe para isso: o \`firstcontributions/first-contributions\`. Faça um fork, adicione o seu nome no arquivo de contribuidores e abra um pull request.`,
    dica: `Você não pode dar push no repositório dos outros (Aula 7). O fork cria uma cópia sua; o pull request pede para o dono juntar a sua mudança. O seu nome de usuário fica público nesse projeto.`,
    tituloConferir: 'O que você deve ver no GitHub', notaConferir: NOTA_GITHUB,
    conferir: ['No seu perfil aparece o repositório `first-contributions` com "forked from firstcontributions/first-contributions".', 'Na aba **Pull requests** do repositório original aparece o seu pull request, como **Open** ou, depois, **Merged**.'],
    passos: `1. Abra github.com/firstcontributions/first-contributions e clique em **Fork** > **Create fork**.
2. No GitHub Desktop: **File > Clone repository**, aba **GitHub.com**, escolha o **seu** fork. Se perguntar, escolha **To contribute to the parent project**.
3. **Branch > New branch**, nome \`adiciona-seu-nome\`.
4. No VS Code, abra \`Contributors.md\`, escreva o seu nome numa linha nova e salve.
5. **Commit to adiciona-seu-nome** e **Publish branch**.
6. **Branch > Create pull request**: o navegador abre. Clique em **Create pull request**.`,
    terminal: `git clone https://github.com/SEU-USUARIO/first-contributions.git
cd first-contributions
git switch -c adiciona-seu-nome
# edite Contributors.md e salve
git add Contributors.md
git commit -m "Adiciona SEU-NOME aos contribuidores"
git push -u origin adiciona-seu-nome
# depois abra o pull request pelo link que o push mostra`,
  },
  {
    id: 'gitignore', nivel: 1, tipo: 'git', titulo: 'Esconder um arquivo com .gitignore',
    // Nenhum vídeo preenchido fala de .gitignore. Fica ligado à Aula 5, onde o GitHub Desktop cria o repositório.
    topicos: ['repositorio-local', 'github-desktop'], requer: ['aula-05', 'github-desktop', 'repositorio-local', 'commit'],
    enunciado: `Crie no seu repositório um arquivo \`anotacoes-privadas.txt\` e faça o Git ignorar esse arquivo com um \`.gitignore\`. Ele fica no seu computador, mas nunca vai para o GitHub.`,
    dica: `Num repositório público, tudo que sobe fica visível. Senhas, chaves de API e anotações pessoais vão no \`.gitignore\` **antes** do primeiro commit: depois que subiram, continuam no histórico.`,
    tituloConferir: 'O que você deve ver no GitHub', notaConferir: NOTA_GITHUB,
    conferir: ['O arquivo `.gitignore` aparece na lista de arquivos, com a linha `anotacoes-privadas.txt`.', 'O arquivo `anotacoes-privadas.txt` **não** aparece no GitHub, mas continua na pasta do seu computador.'],
    passos: `1. No VS Code, crie \`anotacoes-privadas.txt\` com qualquer texto e salve.
2. No GitHub Desktop, o arquivo aparece em **Changes**. Clique nele com o botão direito e escolha **Ignore file (add to .gitignore)**.
3. Agora só o \`.gitignore\` aparece em **Changes**. Mensagem "Ignora anotações privadas", **Commit to main** e **Push origin**.`,
    terminal: `Add-Content .gitignore "anotacoes-privadas.txt"
git status          # o arquivo privado não aparece mais
git add .gitignore
git commit -m "Ignora anotações privadas"
git push`,
  },
  {
    id: 'desfazer-commit', nivel: 2, tipo: 'git', titulo: 'Desfazer um commit',
    // Ligado à Aula 5 (commit no GitHub Desktop). Nenhum vídeo preenchido fala de desfazer.
    topicos: ['commit', 'github-desktop'], requer: ['aula-05', 'github-desktop', 'commit', 'push'],
    enunciado: `Faça um commit de propósito errado e desfaça de dois jeitos:
- **antes do push**, com o botão **Undo**;
- **depois do push**, com **Revert changes in commit**, que cria um commit novo desfazendo o antigo.`,
    dica: `Commit que já foi para o GitHub não some: o certo é criar outro commit que desfaz (revert). Assim o histórico continua honesto.`,
    tituloConferir: 'O que você deve ver no GitHub', notaConferir: NOTA_GITHUB,
    conferir: ['Em **Commits** aparece o commit errado e, depois dele, um commit "Revert …".', 'O arquivo no site voltou a ser como era antes do commit errado.', 'O commit desfeito com **Undo** (antes do push) não aparece no GitHub.'],
    passos: `1. Mude uma linha do README, faça **Commit to main** e **não** dê push.
2. Logo abaixo do botão de commit aparece **Undo**. Clique: o commit some e a mudança volta para **Changes**. Descarte com o botão direito > **Discard changes**.
3. Agora faça outro commit errado e dê **Push origin**.
4. Aba **History**: clique com o botão direito nesse commit > **Revert changes in commit**.
5. **Push origin** para enviar o revert.`,
    terminal: `# antes do push: desfaz o último commit e mantém a mudança nos arquivos
git reset --soft HEAD~1
# depois do push: cria um commit que desfaz o último
git revert --no-edit HEAD
git push`,
  },
);

/* ---------- desafios da semana (mini-projetos de vários dias) ---------- */
Catalogo.desafios.git.push(
  {
    id: 'desafio-portfolio', nivel: 3, tipo: 'git', titulo: 'Repositório de portfólio no ar', vitrine: true,
    topicos: ['github-pages', 'markdown'], requer: ['aula-05', 'aula-10', 'aula-12', 'aula-13', 'github-pages', 'markdown', 'readme-md', 'branch', 'merge'],
    enunciado: `Monte um repositório que você teria orgulho de mostrar:
- um README em Markdown com título, o que o projeto faz, uma imagem ou print e como abrir;
- um \`.gitignore\` e uma licença;
- pelo menos 5 commits com mensagens claras;
- pelo menos uma mudança feita numa branch e mesclada;
- o site publicado no GitHub Pages, com o link no README.`,
    dica: `Pode ser uma página pessoal simples em HTML e CSS. O que conta é o capricho do README e do histórico.`,
    tituloConferir: 'O que você deve ver no GitHub', notaConferir: NOTA_GITHUB,
    conferir: ['O README aparece formatado e tem o link do site.', 'O endereço `github.io` abre o site.', 'O contador de commits mostra 5 ou mais, e há um commit de merge.', 'Aparecem os arquivos `.gitignore` e `LICENSE`.'],
    passos: `Junte o que você fez nas missões das Aulas 5, 10 e 13 e nos exercícios de branch e .gitignore, num repositório só.`,
  },
  {
    id: 'desafio-issues-e-prs', nivel: 3, tipo: 'git', titulo: 'Organizar um projeto com issues e pull requests',
    topicos: ['pull-request', 'issues'], requer: ['aula-09', 'aula-12', 'issues', 'pull-request', 'referencia', 'branch'],
    enunciado: `Use o fluxo de equipe no seu próprio repositório:
- abra 3 issues com tarefas pequenas (por exemplo, "Adicionar seção Sobre");
- para cada uma, crie uma branch, faça a mudança e abra um pull request da branch para a \`main\`;
- na descrição do pull request escreva \`Closes #1\` (com o número da issue);
- faça o merge do pull request pelo site.`,
    dica: `\`Closes #1\` fecha a issue sozinho quando o pull request é mesclado. Você pode abrir pull request entre branches do mesmo repositório, sem fork.`,
    tituloConferir: 'O que você deve ver no GitHub', notaConferir: NOTA_GITHUB,
    conferir: ['A aba **Issues** mostra as 3 issues como **Closed**.', 'A aba **Pull requests** mostra 3 pull requests como **Merged**, cada um ligado a uma issue.', 'O histórico da `main` tem os 3 merges.'],
    passos: `1. No site: **Issues > New issue**, três vezes.
2. No Desktop: **Branch > New branch** para a primeira tarefa, faça a mudança, **Commit** e **Publish branch**.
3. **Branch > Create pull request**. Na descrição, escreva \`Closes #1\` e clique em **Create pull request**.
4. No site, clique em **Merge pull request** e **Confirm merge**.
5. No Desktop, volte para a \`main\` e clique em **Pull origin**. Repita para as outras duas.`,
  },
);
