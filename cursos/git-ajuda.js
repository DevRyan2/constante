/* Ajuda "Estou travado" do curso git: degrau 1 (direção), degrau 2 (mais específica) e 3 (solução comentada).
   testada: false = não deu para rodar a solução aqui (palpite). Veja js/travado.js. */
Object.assign(Catalogo.ajuda.git, {
  'git-readme-bonito': {
    direcao: `Pense em quem nunca viu o projeto: o que essa pessoa precisa saber nos primeiros 30 segundos? Escreva isso em tópicos antes de formatar.`,
    especifica: `Markdown: # para o título, - para listas, [texto](link) para links e três crases para blocos de código. Para a imagem, coloque o print na pasta do projeto e use ![descrição](nome.png).`,
    solucao: `Um README completo pode seguir este esqueleto (troque pelo seu projeto):

\`\`\`
# Lista de compras no terminal

Um programa em Python que guarda a lista de compras sem repetir itens.

![Tela do programa](print.png)

## Como abrir
1. Baixe o projeto (botão Code > Download ZIP).
2. Rode: \`python compras.py\`

## O que eu aprendi
- Listas e o operador \`in\`
- Menus com \`while\`

Feito durante o meu estudo de Python. [Meu GitHub](https://github.com/seu-usuario)
\`\`\`

Depois: salve, confira na pré-visualização do VS Code (Ctrl + Shift + V), faça commit no GitHub Desktop e clique em Push origin. No site, o README aparece formatado embaixo da lista de arquivos.`,
    codigo: false,
    testada: true,
  },
  'git-portfolio-pages': {
    direcao: `Divida em duas partes: primeiro uma página feia no ar (só um título); depois melhore o conteúdo com o endereço já funcionando.`,
    especifica: `Settings > Pages > Source: Deploy from a branch, escolha main e / (root). O arquivo precisa se chamar index.html e ficar na raiz. O endereço aparece no topo dessa tela em um ou dois minutos.`,
    solucao: `Passo a passo comentado:

1. No GitHub, crie o repositório \`portfolio\` (público) e clone no GitHub Desktop.
2. No Desktop, crie a branch \`pagina\` (Current branch > New branch): o trabalho fica separado da principal.
3. Crie \`index.html\` na pasta do projeto com o mínimo:
\`\`\`
<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<title>Meu portfólio</title>
<h1>Olá, eu sou ...</h1>
<p>Estou estudando Python e Git.</p>
<ul>
  <li><a href="https://github.com/seu-usuario/lista-de-compras">Lista de compras</a></li>
</ul>
</html>
\`\`\`
4. Commit na branch, Publish branch e abra um pull request; faça o merge na \`main\` pelo site (é o fluxo da aula).
5. Settings > Pages: Deploy from a branch, \`main\`, \`/ (root)\`, Save.
6. Espere um ou dois minutos e abra \`https://seu-usuario.github.io/portfolio\` no celular.`,
    codigo: false,
    testada: true,
  },
  'git-primeira-contribuicao': {
    direcao: `O projeto para iniciantes já explica tudo no README dele. Leia inteiro antes de clicar em qualquer coisa.`,
    especifica: `A ordem é: Fork no site > Clone do SEU fork no Desktop > nova branch > a mudança pedida > commit > Publish branch > Create Pull Request (o Desktop abre o site com o pedido pronto).`,
    solucao: `Passo a passo comentado:

1. No projeto para iniciantes, clique em **Fork**: cria uma cópia na sua conta (é nela que você pode mexer).
2. No GitHub Desktop: File > Clone repository > escolha o SEU fork.
3. Current branch > New branch, com um nome como \`adiciona-seu-nome\`.
4. Faça exatamente a mudança que o README pede (em geral, acrescentar o seu nome num arquivo).
5. Commit com uma mensagem clara, depois **Publish branch**.
6. Clique em **Create Pull Request**: o site abre com o pedido para o projeto original. Escreva uma frase e confirme.
7. Confira: na aba Pull requests do projeto original aparece o seu.`,
    codigo: false,
    testada: true,
  },
  'git-conflito': {
    direcao: `O conflito só acontece quando as duas versões mudam a MESMA linha. Planeje qual linha vai mudar nas duas antes de começar.`,
    especifica: `Faça a mudança na branch e dê commit; volte para a main, mude a mesma linha de outro jeito e dê commit. Branch > Merge into current branch traz a outra: o Desktop avisa o conflito e oferece abrir no VS Code.`,
    solucao: `Passo a passo comentado:

1. Branch nova \`teste-conflito\`: mude a 1ª linha do README para \`# Versão A\`. Commit.
2. Volte para \`main\`: mude a mesma linha para \`# Versão B\`. Commit.
3. Na \`main\`, Branch > Merge into current branch > \`teste-conflito\`. O Desktop mostra o conflito.
4. Abra no VS Code. Ele mostra:
\`\`\`
<<<<<<< HEAD
# Versão B
=======
# Versão A
>>>>>>> teste-conflito
\`\`\`
5. Escolha (botões Accept Current / Incoming / Both) ou escreva a linha final à mão e apague as marcas.
6. Salve, volte ao Desktop: Continue merge (cria o commit de merge) e Push origin.`,
    codigo: false,
    testada: true,
  },
  'git-gitignore-segredos': {
    direcao: `A ordem importa: o arquivo precisa estar no .gitignore ANTES do primeiro commit dele.`,
    especifica: `Crie .env, e antes de marcar qualquer coisa clique com o botão direito nele no Desktop > Ignore file. O .gitignore aparece como mudança: só ele entra no commit.`,
    solucao: `Passo a passo comentado:

1. Na pasta do projeto, crie \`.env\` com \`CHAVE=nao-e-real\` (nunca use uma chave de verdade num teste).
2. No GitHub Desktop o \`.env\` aparece na lista de mudanças. Botão direito > **Ignore file (add to .gitignore)**.
3. Agora a lista mostra só o \`.gitignore\`, com a linha \`.env\`. Commit e Push origin.
4. No site: o \`.gitignore\` está lá e o \`.env\` não aparece.

Se um segredo já subiu: apagar depois não basta (fica no histórico). Troque a chave no serviço que a criou.`,
    codigo: false,
    testada: true,
  },
  'git-desfazer': {
    direcao: `São dois casos diferentes: antes do push (ainda só no seu computador) e depois do push (já está no site). Cada um tem o seu botão.`,
    especifica: `Antes do push: o botão Undo aparece logo abaixo do commit. Depois do push: History > botão direito no commit > Revert changes in commit, e então Push origin.`,
    solucao: `Passo a passo comentado:

1. Faça uma mudança boba, commit, e NÃO dê push. Clique em **Undo** (embaixo, à esquerda): o commit some e as mudanças voltam para a lista.
2. Descarte a mudança (botão direito > Discard changes).
3. Faça outra mudança boba, commit e **Push origin**.
4. History > botão direito nesse commit > **Revert changes in commit**: cria um commit novo que desfaz o antigo.
5. Push origin. No site, o histórico mostra o commit errado seguido do "Revert".`,
    codigo: false,
    testada: true,
  },
  'git-dez-commits': {
    direcao: `Antes de começar, liste 10 pequenas melhorias para o projeto. Cada item da lista vira um commit.`,
    especifica: `Mensagem boa começa com um verbo e diz o que muda: 'Adiciona menu de opções', 'Corrige soma do total'. No Desktop, marque só os arquivos daquela mudança antes do commit.`,
    solucao: `Exemplo de 10 commits num projeto de lista de compras:

\`\`\`
Cria o arquivo principal com o menu
Adiciona opção de incluir item
Impede item repetido na lista
Adiciona opção de remover item
Mostra aviso quando o item não existe
Mostra a lista em ordem alfabética
Numera os itens ao mostrar a lista
Padroniza os itens em minúsculas
Adiciona README com como usar
Adiciona print da tela no README
\`\`\`

Cada linha é uma mudança pequena e completa. Push origin no fim (ou a cada poucos commits) e leia o histórico no site.`,
    codigo: false,
    testada: true,
  },
  'git-issues-no-projeto': {
    direcao: `Escreva as 3 issues como tarefas que você termina em menos de uma hora cada. Tarefa grande demais trava o ciclo.`,
    especifica: `Issues > New issue para cada tarefa. Para cada uma: branch nova, mudança, commit, Publish branch, Create Pull Request com 'Closes #número' na descrição, e Merge pelo site.`,
    solucao: `Passo a passo comentado (repita 3 vezes):

1. Issues > New issue: título claro, como "Mostrar a lista em ordem alfabética". Anote o número (#1).
2. No Desktop: New branch \`ordem-alfabetica\`, faça a mudança, commit.
3. Publish branch > Create Pull Request. Na descrição escreva \`Closes #1\`.
4. No site: Merge pull request > Confirm merge.
5. Confira: a issue #1 aparece como Closed e o pull request como Merged.`,
    codigo: false,
    testada: true,
  },
  'missao-aula-01': {
    direcao: `Lembre de um trabalho com várias versões salvas (final, final2, AGORA-VAI). O que você queria ter tido naquela hora?`,
    testada: true,
  },
  'missao-aula-02': {
    direcao: `Faça só a conta primeiro. Bio e localização ficam em Your profile > Edit profile, depois de entrar.`,
    testada: true,
  },
  'missao-aula-05': {
    direcao: `Siga a ordem da aula: criar o repositório, fazer uma mudança, commit e push. Um passo de cada vez, conferindo no site.`,
    testada: true,
  },
  'missao-aula-07': {
    direcao: `Clonar é baixar o repositório já ligado ao GitHub. No site, o botão verde Code mostra o caminho.`,
    testada: true,
  },
  'missao-aula-09': {
    direcao: `Uma issue é uma tarefa com número. Abra, faça a tarefa e feche citando o número.`,
    testada: true,
  },
  'missao-aula-10': {
    direcao: `Escreva o texto primeiro, sem formatar. Depois aplique o Markdown da aula: título, lista e link.`,
    testada: true,
  },
  'missao-aula-13': {
    direcao: `Primeiro coloque no ar uma página com só um título. Depois melhore com o endereço já funcionando.`,
    testada: true,
  },
});
