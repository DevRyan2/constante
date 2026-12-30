/* =====================================================================
   CHEFÃO DO MÓDULO: o desafio final, opcional, de cada módulo com vídeos
   ---------------------------------------------------------------------
   Abre quando todos os vídeos do módulo estão assistidos (js/chefao.js).
   Nunca bloqueia o próximo módulo nem conta na prática obrigatória.

   Para um módulo novo: acrescente  Catalogo.chefoes.<curso>.<modulo> = { ... }
     id          -> nunca mude depois de publicado (é o id da conquista: 'chefao-' + id)
     conquista   -> o nome da conquista lendária. desenho -> um nome de DESENHOS (js/desenhos.js)
     junta       -> os assuntos do módulo que ele mistura
     aquecimento -> ids de desafios práticos que já existem e treinam uma parte
     partes      -> o enunciado, em passos grandes
     criterios   -> "critérios de pronto": você confere e marca um por um
     dicas       -> 2 níveis: um empurrãozinho e um caminho mais detalhado
     salvoEm     -> só se o chefão mudou de módulo: a chave 'curso|modulo' em que ele era salvo antes
     registrar   -> sugestão de texto para a página Projetos
   Cursos sem vídeos ("Em breve") não têm chefão.
   ===================================================================== */

Catalogo.chefoes.ia = {
  // Junta o Python inteiro e a Orientação a objetos: fica no módulo "poo", o último dos dois.
  // Continua salvo com a chave de antes ("salvoEm"), para nada do que você já fez se perder.
  poo: {
    id: 'ia-python', salvoEm: 'ia|python', titulo: 'A biblioteca da vizinhança', tempo: '1 ou 2 fins de semana',
    conquista: 'Domou a Serpente', desenho: 'chefao-python',
    resumo: 'Um sistema de terminal para emprestar livros, revistas e jogos entre vizinhos. Ele junta quase tudo de Python até aqui: do menu com repetição até classes, herança e arquivos.',
    junta: ['menu e repetição', 'listas e dicionários', 'funções e módulos', 'tratamento de erros', 'arquivos', 'classes, herança e polimorfismo', 'encapsulamento'],
    aquecimento: ['agenda-de-contatos', 'tarefas-que-ficam-salvas', 'validador-de-cadastro'],
    partes: [
      'Crie uma classe Item com título, dono e se está emprestado. Dela nascem Livro, Revista e Jogo.',
      'Cada tipo tem um prazo diferente: Livro 14 dias, Revista 7 e Jogo 3. O mesmo método, prazo(), responde diferente em cada classe.',
      'Crie uma classe Biblioteca que guarda os itens e sabe cadastrar, buscar por parte do título, emprestar e devolver.',
      'Faça um menu que se repete até a pessoa escolher sair: cadastrar, listar, buscar, emprestar, devolver e sair.',
      'Guarde tudo em um arquivo ao sair e leia de volta ao abrir.',
      'Separe em pelo menos dois arquivos .py: um com as classes e outro com o menu.',
    ],
    criterios: [
      'O menu abre, se repete e só termina quando eu escolho sair.',
      'Cadastrei pelo menos um livro, uma revista e um jogo.',
      'O mesmo método prazo() responde 14, 7 e 3 conforme o tipo.',
      'Buscar por parte do título funciona com letra maiúscula ou minúscula.',
      'Emprestar um item que já está emprestado mostra um aviso e não muda nada.',
      'Digitar uma letra onde o programa pede número não derruba o programa.',
      'Fechei, abri de novo e os dados continuavam lá.',
      'O código está em pelo menos dois arquivos, e eu consigo explicar cada classe em uma frase.',
    ],
    dicas: [
      'Comece sem arquivo e sem menu: crie as classes e teste com 3 itens escritos no próprio código. Só depois acrescente o menu e, por último, o salvamento.',
      'Um caminho: Item guarda os dados e tem um método prazo(). Livro, Revista e Jogo herdam de Item e só trocam o prazo(). A Biblioteca tem uma lista de itens. Para salvar, escreva uma linha por item, com os campos separados por ponto e vírgula e o tipo na frente; para ler, use split(";") e crie o objeto da classe certa. O int(input()) fica dentro de try/except ValueError, num while que só sai com um número válido.',
    ],
    registrar: 'Sistema de empréstimo de livros, revistas e jogos no terminal, com classes, herança e dados salvos em arquivo.',
  },
  banco: {
    id: 'ia-banco', titulo: 'O estoque da lojinha', tempo: '1 fim de semana',
    conquista: 'Guardou Tudo', desenho: 'chefao-banco',
    resumo: 'Um controle de estoque com banco de dados de verdade: produtos, entradas e saídas. É o CRUD completo, com relatório, e com o cuidado de quem protege os dados.',
    junta: ['tabelas e SQL', 'SQLite com Python', 'CRUD completo', 'datas', 'consultas seguras', 'ORM'],
    aquecimento: ['agenda-no-sqlite', 'gastos-em-csv', 'validador-de-cadastro'],
    partes: [
      'Crie um banco SQLite com duas tabelas: produtos (id, nome, preço, quantidade) e movimentos (id, produto, tipo, quantidade, data).',
      'Faça o CRUD de produtos: cadastrar, listar, alterar e excluir. Excluir sempre pede confirmação.',
      'Registre entradas e saídas. Cada uma muda a quantidade do produto e grava uma linha em movimentos, com a data.',
      'Não deixe sair mais do que existe no estoque.',
      'Faça um relatório: produtos com 5 unidades ou menos, e o valor total do estoque (preço vezes quantidade).',
      'Em um arquivo separado, refaça só a listagem de produtos com o Peewee e compare o resultado.',
    ],
    criterios: [
      'As duas tabelas são criadas sozinhas na primeira vez que o programa abre.',
      'Cadastrar, listar, alterar e excluir funcionam, e excluir pede confirmação.',
      'Toda entrada ou saída aparece em movimentos, com a data.',
      'Tentar tirar mais do que há no estoque mostra um aviso e não muda nada.',
      'Todas as consultas com algo digitado usam "?" no lugar do valor, nunca texto colado no SQL.',
      'O relatório mostra os produtos acabando e o valor total, e eu conferi a conta com uma calculadora.',
      'A listagem com o Peewee mostra os mesmos produtos que a feita com SQL.',
      'Fechei, abri de novo e os dados continuavam lá.',
    ],
    dicas: [
      'Faça uma função por ação (cadastrar, listar, movimentar…) e teste cada uma antes de criar o menu. CREATE TABLE IF NOT EXISTS evita erro na segunda vez que o programa abre.',
      'Um caminho: na saída, leia a quantidade com SELECT quantidade FROM produtos WHERE id = ?. Se der, faça o UPDATE do produto e o INSERT em movimentos, e só então chame commit() uma vez, para os dois valerem juntos; se algo falhar no meio, use rollback(). O total sai de SELECT SUM(preco * quantidade) FROM produtos. No Peewee, crie uma classe Produto(Model) com os mesmos campos e aponte para a tabela que já existe em class Meta: database = banco e table_name = "produtos".',
    ],
    registrar: 'Controle de estoque com Python e SQLite: CRUD, entradas e saídas com data e relatório do que está acabando.',
  },
};

Catalogo.chefoes.git = {
  git: {
    id: 'git-git', titulo: 'Do zero ao ar, como em uma equipe', tempo: '1 fim de semana',
    conquista: 'Senhor dos Ramos', desenho: 'chefao-git',
    resumo: 'Um projeto pequeno, publicado do começo ao fim do jeito que as equipes trabalham: tarefas em issues, uma branch para cada mudança, pull request, README caprichado e o site no ar.',
    junta: ['repositório, commit e push', 'README em Markdown', 'issues', 'branches e merge', 'pull request', 'GitHub Pages'],
    aquecimento: ['git-readme-bonito', 'git-conflito', 'git-gitignore-segredos'],
    partes: [
      'Crie um repositório público com uma página simples (index.html) sobre algo de que você gosta.',
      'Abra 3 issues com o que falta fazer. Exemplo: "Criar a página", "Melhorar o visual" e "Escrever o README".',
      'Resolva cada issue em uma branch própria, com commits pequenos e mensagens que contam o que mudou.',
      'Para cada branch, abra um pull request no GitHub e escreva "Closes #1" (com o número da issue) na descrição. Leia o que mudou e só então faça o merge.',
      'Escreva um README com título, o que é, uma imagem, o link do site e o que você aprendeu.',
      'Ative o GitHub Pages, abra o endereço no celular e coloque o link no README.',
    ],
    criterios: [
      'O repositório é público e tem pelo menos 8 commits com mensagens claras.',
      'Abri 3 issues, e as 3 foram fechadas por pull requests.',
      'Cada mudança foi feita em uma branch própria, e as branches já mescladas foram apagadas.',
      'O README aparece formatado no GitHub, com imagem e o link do site.',
      'O site abre no endereço github.io, também no celular.',
      'Não há senha, chave nem dado pessoal em nenhum arquivo.',
      'Uma pessoa que nunca viu o projeto entende o que ele é só pelo README.',
    ],
    dicas: [
      'Comece pelas issues: elas viram a sua lista de tarefas. Uma branch por vez, do começo ao merge, antes de abrir a próxima.',
      'Um caminho no GitHub Desktop: Current branch > New branch, com um nome como visual-da-pagina. Faça os commits, use Publish branch e depois Create pull request, que abre o site do GitHub. Na descrição, escreva "Closes #2": a issue se fecha sozinha quando o pull request entra na branch principal. Depois do merge, volte para a principal, clique em Fetch origin e em Pull origin antes de criar a próxima branch. O Pages fica em Settings > Pages, escolhendo a branch principal.',
    ],
    registrar: 'Site publicado no GitHub Pages com issues, branches, pull requests e README completo.',
  },
};

Catalogo.chefoes.javascript = {
  avancando: {
    id: 'javascript-avancando', titulo: 'O seu primeiro app de verdade', tempo: '1 ou 2 fins de semana',
    conquista: 'Mestre da Página', desenho: 'chefao-javascript',
    resumo: 'Um controle de gastos que roda no navegador: você registra cada gasto, vê a lista, os totais por categoria e quanto ainda sobra do mês. Ele junta quase tudo do curso.',
    junta: ['variáveis e conversões', 'formatação em reais', 'DOM e eventos', 'condições', 'laços', 'arrays', 'funções com parâmetros'],
    aquecimento: ['js-simulador-de-ingresso', 'js-tabuada-na-pagina', 'js-lista-de-tarefas'],
    partes: [
      'Faça a página com um campo para o dinheiro do mês e um formulário com descrição, valor e categoria (por exemplo: comida, transporte, casa e lazer).',
      'Guarde os gastos em arrays. O botão Adicionar confere os campos antes de guardar.',
      'Mostre a lista na página, com o valor em reais e um botão para apagar cada gasto.',
      'Escreva uma função que soma os gastos de uma categoria e mostre o total de cada uma.',
      'Mostre quanto já foi gasto e quanto sobra. A cor e o texto mudam quando sobra pouco e quando passa do limite.',
      'Crie um filtro para ver só uma categoria.',
    ],
    criterios: [
      'Adicionar, apagar e filtrar funcionam em qualquer ordem, e os totais continuam certos.',
      'Descrição vazia, valor zero, negativo ou vazio não entram, e a página explica o motivo.',
      'Todos os valores aparecem em reais, com vírgula e duas casas.',
      'A soma das categorias bate com o total geral. Conferi com uma calculadora.',
      'O aviso muda quando sobra pouco e quando o limite é passado.',
      'Nenhuma conta está repetida no código: cada uma é uma função.',
      'O Console não mostra nenhum erro durante o uso.',
    ],
    dicas: [
      'Mude sempre os arrays primeiro e chame uma única função que redesenha tudo: lista, totais e aviso. Assim a página nunca discorda dos dados.',
      'Um caminho: três arrays que andam juntos (descricoes, valores e categorias). Adicionar faz push nos três. Apagar faz splice(posicao, 1) nos três. Uma função total(categoria) percorre os arrays e soma só o que combina; sem categoria, soma tudo. A função mostrar() limpa a lista, desenha os itens do filtro escolhido e escreve os totais. Dinheiro vira texto só na hora de mostrar, com toLocaleString.',
    ],
    registrar: 'Controle de gastos em JavaScript puro: formulário com validação, lista, filtro por categoria e totais em reais.',
  },
};
