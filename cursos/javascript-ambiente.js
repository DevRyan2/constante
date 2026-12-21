/* Preparar ambiente do curso de JavaScript. O item 'vscode' é comum a vários cursos (js/ambiente.js).
   Conferido nas páginas oficiais em 19/12/2026: a versão e o tamanho do Node.js, e os links. */
Catalogo.ambiente.javascript.push(
  'vscode',
  {
    id: 'node', nome: 'Node.js', para: 'Roda JavaScript fora do navegador. O curso usa para testar códigos sem abrir uma página.',
    versao: '26.15.1 LTS', tamanho: '36,8 MB (instalador de 64 bits)', tamanhoOk: true,
    link: 'https://nodejs.org/pt/download',
    passos: ['Na página, escolha a versão LTS para Windows e baixe o instalador (.msi).', 'Pode aceitar as opções padrão em todas as telas.', 'Feche e abra o VS Code depois de instalar.'],
    conferir: 'No PowerShell, digite `node --version`. Deve aparecer "v26" e mais números.',
    desinstalar: 'Configurações do Windows > Aplicativos > Aplicativos instalados > Node.js > Desinstalar.',
    naoTestado: 'as telas do instalador e o caminho para desinstalar.',
  },
  {
    id: 'node-exec', nome: 'Extensão Node Exec (VS Code)', para: 'Roda o arquivo aberto no VS Code com uma tecla. O curso apresenta na aula Condições (Parte 1).', opcional: true,
    tamanho: 'não informado',
    link: 'https://marketplace.visualstudio.com/items?itemName=miramac.vscode-exec-node',
    passos: ['No VS Code, abra Extensões (Ctrl + Shift + X) e procure por Node Exec.', 'Se não quiser instalar, abra o terminal do VS Code e use `node arquivo.js`.'],
    conferir: 'Com um arquivo .js aberto, a tecla F8 mostra o resultado no painel de saída.',
    desinstalar: 'Em Extensões, abra Node Exec e clique em Desinstalar.',
    naoTestado: 'a tecla e os nomes dos botões.',
  },
);
