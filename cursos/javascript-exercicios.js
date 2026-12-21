/* =====================================================================
   EXERCÍCIOS DE JAVASCRIPT
   ---------------------------------------------------------------------
   Mesmo formato do banco de Python (cursos/ia/exercicios.js):
     nivel    -> de 1 (aquecimento) a 5 (difícil)
     tipo     -> 'criar', 'corrigir' (achar o erro) ou 'prever' (ler código)
     topicos  -> o primeiro é o assunto em "Praticar por assunto"
     requer   -> tudo que os vídeos precisam ter liberado antes
     exemplos -> o primeiro aparece no enunciado, os outros nos testes
     conferir -> para páginas, que não têm uma saída em texto: o que olhar
   Não mude um id depois de usar: "Fiz este exercício" é salvo por ele.
   Todas as soluções foram rodadas (no Node.js ou no navegador).
   ===================================================================== */
{
  // Uma página completa, para as soluções que mexem no HTML.
  const pagina = (corpo, script) => `<!DOCTYPE html>
<html lang="pt-br">
<head>
  <meta charset="UTF-8">
  <title>Exercício</title>
</head>
<body>
${corpo}
  <script>
${script}
  </script>
</body>
</html>`;
  const NA_PAGINA = { tituloConferir: 'Confira no navegador', notaConferir: 'Salve como exercicio.html e abra com dois cliques.' };

  Catalogo.exercicios.javascript.push(
    /* ---------- primeiro script (Aula 7) ---------- */
    {
      id: 'js-tres-janelas', nivel: 1, tipo: 'criar', titulo: 'Três janelas',
      topicos: ['primeiro-script'], requer: ['primeiro-script'],
      enunciado: 'Crie uma página que, ao abrir, mostra um aviso de boas-vindas, depois faz uma pergunta de sim ou não e por fim pede o nome da pessoa.',
      dica: 'São três comandos diferentes, um por linha: `alert` avisa, `confirm` pergunta e `prompt` pede um texto.',
      ...NA_PAGINA,
      conferir: ['A primeira janela só tem o botão OK.', 'A segunda tem OK e Cancelar.', 'A terceira tem um campo para escrever.'],
      solucao: pagina('  <h1>Minha página</h1>', `    window.alert('Boas-vindas!')
    window.confirm('Você está gostando de JavaScript?')
    window.prompt('Qual é o seu nome?')`),
    },
    {
      id: 'js-aviso-quebrado', nivel: 1, tipo: 'corrigir', titulo: 'O aviso que não aparece',
      topicos: ['primeiro-script'], requer: ['primeiro-script'],
      enunciado: `O script deveria mostrar dois avisos, mas tem **2 erros**. Corrija.
\`\`\`
window.Alert('Olá!')
window.alert(Até logo!)
\`\`\``,
      dica: 'O JavaScript diferencia maiúsculas de minúsculas. E todo texto precisa de aspas.',
      exemplos: [{ saida: 'Olá!\nAté logo!' }],
      solucao: `window.alert('Olá!')
window.alert('Até logo!')`,
    },
    {
      id: 'js-comentario-esconde', nivel: 1, tipo: 'prever', titulo: 'Quais avisos aparecem?',
      topicos: ['primeiro-script'], requer: ['primeiro-script'],
      enunciado: `Sem rodar, escreva quais avisos aparecem e em que ordem.
\`\`\`
alert('um')
// alert('dois')
alert('três')
/* alert('quatro')
alert('cinco') */
alert('seis')
\`\`\``,
      dica: 'O que está depois de `//`, ou entre `/*` e `*/`, é comentário: o navegador pula.',
      exemplos: [{ saida: 'um\ntrês\nseis' }],
    },

    /* ---------- variáveis e tipos (Aula 9) ---------- */
    {
      id: 'js-ficha-do-jogador', nivel: 1, tipo: 'criar', titulo: 'Ficha do jogador',
      topicos: ['variaveis'], requer: ['primeiro-script', 'variaveis'],
      enunciado: 'Guarde em três variáveis o nome `Lia`, o nível `7` e o time `Azul`. Mostre uma informação por linha com `console.log`, no formato do exemplo.',
      dica: 'Dentro do `console.log`, separe o texto e a variável com vírgula: `console.log(\'Nome:\', nome)`.',
      exemplos: [{ saida: 'Nome: Lia\nNível: 7\nTime: Azul' }],
      solucao: `let nome = 'Lia'
let nivel = 7
let time = 'Azul'
console.log('Nome:', nome)
console.log('Nível:', nivel)
console.log('Time:', time)`,
    },
    {
      id: 'js-troca-de-copos', nivel: 2, tipo: 'criar', titulo: 'Troca de copos',
      topicos: ['variaveis'], requer: ['primeiro-script', 'variaveis'],
      enunciado: 'A variável `copoA` guarda `suco` e `copoB` guarda `água`. Troque o conteúdo **entre as variáveis** e só então mostre as duas. Não vale só inverter a ordem na hora de mostrar.',
      dica: 'Com dois copos cheios, você precisa de um terceiro copo vazio.',
      exemplos: [{ saida: 'copoA: água\ncopoB: suco' }],
      solucao: `let copoA = 'suco'
let copoB = 'água'
let vazio = copoA
copoA = copoB
copoB = vazio
console.log('copoA:', copoA)
console.log('copoB:', copoB)`,
    },
    {
      id: 'js-nomes-de-variavel', nivel: 2, tipo: 'corrigir', titulo: 'Nomes que não podem',
      topicos: ['variaveis'], requer: ['primeiro-script', 'variaveis'],
      enunciado: `Dois nomes de variável aqui não são aceitos pelo JavaScript. Troque os nomes e faça o programa mostrar o resultado.
\`\`\`
let 1nota = 8
let nota final = 9
console.log(1nota)
console.log(nota final)
\`\`\``,
      dica: 'Um nome não pode começar com número nem ter espaço.',
      exemplos: [{ saida: '8\n9' }],
      solucao: `let nota1 = 8
let notaFinal = 9
console.log(nota1)
console.log(notaFinal)`,
    },
    {
      id: 'js-que-tipo-e', nivel: 2, tipo: 'prever', titulo: 'Que tipo é este?',
      topicos: ['tipos-primitivos'], requer: ['primeiro-script', 'variaveis', 'tipos-primitivos'],
      enunciado: `Escreva no papel o que cada linha mostra. Depois confira.
\`\`\`
console.log(typeof 5)
console.log(typeof '5')
console.log(typeof true)
let vazio
console.log(typeof vazio)
console.log(typeof null)
\`\`\``,
      dica: 'As aspas mudam tudo. E a última é uma pegadinha antiga da linguagem.',
      explicacao: 'O `typeof null` mostra `object` por causa de um erro da primeira versão do JavaScript. Ele nunca foi corrigido, para não quebrar sites antigos.',
      exemplos: [{ saida: 'number\nstring\nboolean\nundefined\nobject' }],
    },

    /* ---------- conversão de dados (Aula 10) ---------- */
    {
      id: 'js-soma-que-cola', nivel: 2, tipo: 'corrigir', titulo: 'A soma que cola',
      topicos: ['conversao-de-dados'], requer: ['variaveis', 'conversao-de-dados'],
      enunciado: `Quem digita 2 e 3 vê 23. Conserte para mostrar a soma de verdade.
\`\`\`
let a = window.prompt('Primeiro número:')
let b = window.prompt('Segundo número:')
window.alert('A soma é ' + (a + b))
\`\`\``,
      dica: 'O `prompt` sempre devolve texto, e somar textos é juntar um no outro. Converta cada resposta em número.',
      exemplos: [{ entrada: ['2', '3'], saida: 'A soma é 5' }, { entrada: ['10', '0.5'], saida: 'A soma é 10.5' }],
      solucao: `let a = Number(window.prompt('Primeiro número:'))
let b = Number(window.prompt('Segundo número:'))
window.alert('A soma é ' + (a + b))`,
    },
    {
      id: 'js-preco-em-reais', nivel: 2, tipo: 'criar', titulo: 'Preço em reais',
      topicos: ['conversao-de-dados', 'formatar-numeros'], requer: ['variaveis', 'conversao-de-dados', 'formatar-numeros'],
      enunciado: 'Peça um preço com o `prompt` e mostre o valor como dinheiro brasileiro, com `R$`, ponto no milhar e vírgula nos centavos.',
      dica: 'Todo número tem o método `toLocaleString`. Ele recebe o idioma `\'pt-BR\'` e as opções `style` e `currency`.',
      exemplos: [{ entrada: ['1234.5'], saida: 'R$ 1.234,50' }, { entrada: ['7'], saida: 'R$ 7,00' }],
      solucao: `let preco = Number(window.prompt('Preço:'))
window.alert(preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }))`,
    },
    {
      id: 'js-raio-x-do-nome', nivel: 2, tipo: 'criar', titulo: 'Raio-x do nome',
      topicos: ['strings'], requer: ['variaveis', 'strings'],
      enunciado: 'Peça um nome e mostre três linhas com `console.log`: o nome em maiúsculas, o nome em minúsculas e quantas letras ele tem.',
      dica: 'Um texto tem `toUpperCase()`, `toLowerCase()` e `length`. Só os dois primeiros levam parênteses.',
      exemplos: [{ entrada: ['Marina'], saida: 'MARINA\nmarina\n6 letras' }, { entrada: ['Téo'], saida: 'TÉO\ntéo\n3 letras' }],
      solucao: `let nome = window.prompt('Seu nome:')
console.log(nome.toUpperCase())
console.log(nome.toLowerCase())
console.log(nome.length + ' letras')`,
    },

    /* ---------- operadores (Aula 11) ---------- */
    {
      id: 'js-media-de-duas-notas', nivel: 2, tipo: 'criar', titulo: 'Média de duas notas',
      topicos: ['operadores'], requer: ['conversao-de-dados', 'operadores'],
      enunciado: 'Peça duas notas e mostre a média.',
      dica: 'A divisão vem antes da soma. Use parênteses para somar primeiro.',
      exemplos: [{ entrada: ['8', '7'], saida: 'Média: 7.5' }, { entrada: ['10', '4'], saida: 'Média: 7' }],
      solucao: `let n1 = Number(window.prompt('Primeira nota:'))
let n2 = Number(window.prompt('Segunda nota:'))
let media = (n1 + n2) / 2
window.alert('Média: ' + media)`,
    },
    {
      id: 'js-minutos-em-horas', nivel: 3, tipo: 'criar', titulo: 'Minutos em horas',
      topicos: ['operadores'], requer: ['conversao-de-dados', 'operadores'],
      enunciado: 'Peça uma quantidade de minutos e mostre quantas horas e quantos minutos são.',
      dica: 'O resto da divisão por 60 são os minutos que sobram. Tirando esses minutos, o que fica divide certinho por 60.',
      exemplos: [{ entrada: ['135'], saida: '2 h e 15 min' }, { entrada: ['59'], saida: '0 h e 59 min' }, { entrada: ['120'], saida: '2 h e 0 min' }],
      solucao: `let total = Number(window.prompt('Minutos:'))
let minutos = total % 60
let horas = (total - minutos) / 60
window.alert(horas + ' h e ' + minutos + ' min')`,
    },
    {
      id: 'js-ordem-das-contas', nivel: 2, tipo: 'prever', titulo: 'A ordem das contas',
      topicos: ['operadores'], requer: ['primeiro-script', 'operadores'],
      enunciado: `Faça cada conta no papel, na ordem que o JavaScript usa.
\`\`\`
console.log(5 + 3 / 2)
console.log((5 + 3) / 2)
console.log(17 % 5)
console.log(2 ** 3 * 2)
\`\`\``,
      dica: 'Parênteses primeiro, depois potência, depois `*`, `/` e `%`, e por último `+` e `-`.',
      exemplos: [{ saida: '6.5\n4\n2\n16' }],
    },
    {
      id: 'js-antes-ou-depois', nivel: 3, tipo: 'prever', titulo: 'Antes ou depois?',
      topicos: ['incremento'], requer: ['variaveis', 'operadores', 'incremento'],
      enunciado: `O lugar do \`++\` muda o que aparece. O que cada linha mostra?
\`\`\`
let n = 5
console.log(n++)
console.log(n)
console.log(++n)
n += 10
console.log(n)
\`\`\``,
      dica: '`n++` usa o valor e depois soma. `++n` soma e depois usa.',
      exemplos: [{ saida: '5\n6\n7\n17' }],
    },

    /* ---------- comparação, lógica e ternário (Aula 12) ---------- */
    {
      id: 'js-igual-ou-identico', nivel: 2, tipo: 'prever', titulo: 'Igual ou idêntico?',
      topicos: ['comparacao'], requer: ['tipos-primitivos', 'comparacao'],
      enunciado: `Diga se cada linha mostra \`true\` ou \`false\`.
\`\`\`
console.log(5 == '5')
console.log(5 === '5')
console.log(5 !== '5')
console.log(5 >= 5)
\`\`\``,
      dica: 'Dois iguais comparam só o valor. Três iguais comparam o valor e o tipo.',
      exemplos: [{ saida: 'true\nfalse\ntrue\ntrue' }],
    },
    {
      id: 'js-ingresso-meia', nivel: 3, tipo: 'criar', titulo: 'Meia-entrada',
      topicos: ['operadores-logicos', 'operador-ternario'], requer: ['conversao-de-dados', 'comparacao', 'operadores-logicos', 'operador-ternario'],
      enunciado: 'Peça a idade e pergunte se a pessoa estuda (ela responde `sim` ou `não`). Paga meia quem tem menos de 12 anos, quem tem 60 ou mais, ou quem estuda. Mostre `Meia` ou `Inteira` usando o operador ternário.',
      dica: 'São três condições, e basta uma ser verdadeira: junte com `||`. O ternário tem a forma `teste ? valorSim : valorNão`.',
      exemplos: [{ entrada: ['30', 'não'], saida: 'Inteira' }, { entrada: ['30', 'sim'], saida: 'Meia' }, { entrada: ['60', 'não'], saida: 'Meia' }, { entrada: ['12', 'não'], saida: 'Inteira' }],
      solucao: `let idade = Number(window.prompt('Idade:'))
let estuda = window.prompt('Estuda? (sim ou não)')
let ingresso = idade < 12 || idade >= 60 || estuda === 'sim' ? 'Meia' : 'Inteira'
window.alert(ingresso)`,
    },
    {
      id: 'js-e-ou-nao', nivel: 3, tipo: 'prever', titulo: 'E, ou, não',
      topicos: ['operadores-logicos'], requer: ['variaveis', 'comparacao', 'operadores-logicos'],
      enunciado: `Resolva um pedaço de cada vez e escreva \`true\` ou \`false\`.
\`\`\`
let sol = true
let frio = false
console.log(sol && frio)
console.log(sol || frio)
console.log(!frio)
console.log(sol && !frio)
console.log(!(sol || frio))
\`\`\``,
      dica: '`&&` pede os dois verdadeiros. `||` aceita um só. `!` inverte, e os parênteses vêm primeiro.',
      exemplos: [{ saida: 'false\ntrue\ntrue\ntrue\nfalse' }],
    },

    /* ---------- DOM (Aula 14) ---------- */
    {
      id: 'js-trocar-o-titulo', nivel: 2, tipo: 'criar', titulo: 'Trocar o título',
      topicos: ['dom'], requer: ['primeiro-script', 'dom', 'selecionar-elementos'],
      enunciado: 'Faça uma página com um `h1` escrito "Título antigo". Só com JavaScript, troque o texto para "Título novo" e a cor para azul.',
      dica: 'Dê um `id` ao título. Depois de selecionar, o texto fica em `innerText` e a cor em `style.color`.',
      ...NA_PAGINA,
      conferir: ['A página mostra "Título novo", em azul.', 'No arquivo HTML, o título continua escrito "Título antigo".'],
      solucao: pagina('  <h1 id="titulo">Título antigo</h1>', `    let titulo = document.getElementById('titulo')
    titulo.innerText = 'Título novo'
    titulo.style.color = 'blue'`),
    },
    {
      id: 'js-item-do-meio', nivel: 3, tipo: 'criar', titulo: 'O item do meio',
      topicos: ['dom'], requer: ['variaveis', 'dom', 'selecionar-elementos'],
      enunciado: 'Faça uma lista com três itens, sem colocar `id` em nenhum. Com JavaScript, deixe só o segundo em negrito e escreva, em um parágrafo, quantos itens a lista tem.',
      dica: '`getElementsByTagName` devolve todos os elementos daquela tag. A contagem das posições começa no 0, e `length` diz quantos são.',
      ...NA_PAGINA,
      conferir: ['Só o segundo item está em negrito.', 'O parágrafo mostra "A lista tem 3 itens".', 'Se você colocar um quarto item no HTML, o número muda sozinho.'],
      solucao: pagina(`  <ul>
    <li>Arroz</li>
    <li>Feijão</li>
    <li>Salada</li>
  </ul>
  <p id="total"></p>`, `    let itens = document.getElementsByTagName('li')
    itens[1].style.fontWeight = 'bold'
    document.getElementById('total').innerText = 'A lista tem ' + itens.length + ' itens'`),
    },
    {
      id: 'js-elemento-nao-encontrado', nivel: 3, tipo: 'corrigir', titulo: 'O elemento que não existe',
      topicos: ['dom'], requer: ['primeiro-script', 'dom', 'selecionar-elementos'],
      enunciado: `A página deveria mostrar "Funcionou!", mas o Console diz que algo deu errado. São **2 erros**: um na escrita e outro no lugar do script.
\`\`\`
<body>
  <script>
    document.getElementByID('aviso').innerText = 'Funcionou!'
  </script>
  <p id="aviso">Esperando...</p>
</body>
\`\`\``,
      dica: 'Olhe bem as maiúsculas do comando. E lembre que o navegador lê a página de cima para baixo: quando o script roda, o parágrafo já existe?',
      ...NA_PAGINA,
      conferir: ['A página mostra "Funcionou!".', 'O Console (F12) não tem nenhum erro em vermelho.'],
      solucao: pagina('  <p id="aviso">Esperando...</p>', `    document.getElementById('aviso').innerText = 'Funcionou!'`),
    },

    /* ---------- eventos (Aula 15) ---------- */
    {
      id: 'js-contador-de-cliques', nivel: 2, tipo: 'criar', titulo: 'Contador de cliques',
      topicos: ['eventos'], requer: ['variaveis', 'incremento', 'dom', 'eventos'],
      enunciado: 'Faça uma página com um botão e um número que começa em 0. Cada clique soma 1.',
      dica: 'Crie a variável do contador **fora** da função. Se ela nascer dentro, volta a zero a cada clique.',
      ...NA_PAGINA,
      conferir: ['Começa em 0.', 'Três cliques mostram 3.'],
      solucao: pagina(`  <p id="numero">0</p>
  <button id="botao">Somar 1</button>`, `    let cliques = 0
    let numero = document.getElementById('numero')
    document.getElementById('botao').addEventListener('click', somar)
    function somar() {
      cliques++
      numero.innerText = cliques
    }`),
    },
    {
      id: 'js-caixa-que-reage', nivel: 2, tipo: 'criar', titulo: 'A caixa que reage',
      topicos: ['eventos'], requer: ['dom', 'eventos'],
      enunciado: 'Faça uma caixa escrito "Passe o mouse". Quando o mouse entra, o texto vira "Entrou!" e o fundo fica verde. Quando sai, tudo volta ao normal.',
      dica: 'São dois eventos, `mouseenter` e `mouseout`, e uma função para cada um.',
      ...NA_PAGINA,
      conferir: ['Com o mouse em cima, a caixa fica verde e diz "Entrou!".', 'Com o mouse fora, ela volta a dizer "Passe o mouse".'],
      solucao: pagina('  <div id="caixa" style="width: 200px; padding: 40px; background: lightgray">Passe o mouse</div>', `    let caixa = document.getElementById('caixa')
    caixa.addEventListener('mouseenter', entrar)
    caixa.addEventListener('mouseout', sair)
    function entrar() {
      caixa.innerText = 'Entrou!'
      caixa.style.background = 'lightgreen'
    }
    function sair() {
      caixa.innerText = 'Passe o mouse'
      caixa.style.background = 'lightgray'
    }`),
    },
    {
      id: 'js-dobro-na-pagina', nivel: 3, tipo: 'criar', titulo: 'O dobro, na página',
      topicos: ['eventos', 'formulario'], requer: ['conversao-de-dados', 'operadores', 'dom', 'eventos', 'formulario'],
      enunciado: 'Faça uma página com uma caixa de número, um botão e um espaço para o resultado. Ao clicar, mostre o dobro do número digitado.',
      dica: 'O que a pessoa digitou está em `value`, e chega como texto. Leia **dentro** da função, na hora do clique.',
      ...NA_PAGINA,
      conferir: ['Digitando 8, aparece "O dobro é 16".', 'Trocando para 2.5 e clicando de novo, aparece "O dobro é 5".'],
      solucao: pagina(`  <input type="number" id="numero">
  <button id="botao">Calcular</button>
  <p id="resposta"></p>`, `    document.getElementById('botao').addEventListener('click', calcular)
    function calcular() {
      let n = Number(document.getElementById('numero').value)
      document.getElementById('resposta').innerText = 'O dobro é ' + n * 2
    }`),
    },

    /* ---------- condições (Aula 17) ---------- */
    {
      id: 'js-maior-ou-menor-de-idade', nivel: 1, tipo: 'criar', titulo: 'Maior ou menor de idade',
      topicos: ['condicoes'], requer: ['conversao-de-dados', 'comparacao', 'condicoes'],
      enunciado: 'Peça a idade e mostre `Maior de idade` ou `Menor de idade`.',
      dica: 'Quem tem exatamente 18 anos já é maior. Qual operador inclui o 18?',
      exemplos: [{ entrada: ['18'], saida: 'Maior de idade' }, { entrada: ['17'], saida: 'Menor de idade' }],
      solucao: `let idade = Number(window.prompt('Idade:'))
if (idade >= 18) {
  window.alert('Maior de idade')
} else {
  window.alert('Menor de idade')
}`,
    },
    {
      id: 'js-frete-gratis', nivel: 2, tipo: 'criar', titulo: 'Frete grátis',
      topicos: ['condicoes'], requer: ['conversao-de-dados', 'operadores', 'comparacao', 'condicoes'],
      enunciado: 'Uma loja cobra 15 de frete, mas ele é grátis em compras a partir de 100. Peça o valor da compra e mostre o total a pagar.',
      dica: 'Comece com `total` igual à compra. O `if` só precisa decidir se soma o frete.',
      exemplos: [{ entrada: ['80'], saida: 'Total: 95' }, { entrada: ['100'], saida: 'Total: 100' }, { entrada: ['250'], saida: 'Total: 250' }],
      solucao: `let compra = Number(window.prompt('Valor da compra:'))
let total = compra
if (compra < 100) {
  total = total + 15
}
window.alert('Total: ' + total)`,
    },
    {
      id: 'js-senha-sempre-certa', nivel: 2, tipo: 'corrigir', titulo: 'A senha que aceita tudo',
      topicos: ['condicoes'], requer: ['variaveis', 'comparacao', 'condicoes'],
      enunciado: `Qualquer senha abre a porta. Ache o erro: é um só.
\`\`\`
let senha = window.prompt('Senha:')
if (senha = 'girassol') {
  window.alert('Pode entrar')
} else {
  window.alert('Senha errada')
}
\`\`\``,
      dica: 'Um sinal de igual **guarda** um valor. Para comparar, são três.',
      exemplos: [{ entrada: ['margarida'], saida: 'Senha errada' }, { entrada: ['girassol'], saida: 'Pode entrar' }],
      solucao: `let senha = window.prompt('Senha:')
if (senha === 'girassol') {
  window.alert('Pode entrar')
} else {
  window.alert('Senha errada')
}`,
    },

    /* ---------- condições aninhadas e switch (Aula 18) ---------- */
    {
      id: 'js-saudacao-pela-hora', nivel: 2, tipo: 'criar', titulo: 'Saudação pela hora',
      topicos: ['condicoes-aninhadas'], requer: ['conversao-de-dados', 'comparacao', 'condicoes', 'condicoes-aninhadas'],
      enunciado: 'Peça a hora, de 0 a 23. Antes das 6, mostre `Boa madrugada`. Antes das 12, `Bom dia`. Antes das 18, `Boa tarde`. Depois disso, `Boa noite`.',
      dica: 'Na ordem certa, cada `else if` só precisa de um teste: quem chegou até ele já não é menor que o anterior.',
      exemplos: [{ entrada: ['9'], saida: 'Bom dia' }, { entrada: ['5'], saida: 'Boa madrugada' }, { entrada: ['12'], saida: 'Boa tarde' }, { entrada: ['18'], saida: 'Boa noite' }],
      solucao: `let hora = Number(window.prompt('Hora:'))
if (hora < 6) {
  window.alert('Boa madrugada')
} else if (hora < 12) {
  window.alert('Bom dia')
} else if (hora < 18) {
  window.alert('Boa tarde')
} else {
  window.alert('Boa noite')
}`,
    },
    {
      id: 'js-ordem-dos-testes', nivel: 3, tipo: 'corrigir', titulo: 'Todo mundo tirou C',
      topicos: ['condicoes-aninhadas'], requer: ['conversao-de-dados', 'comparacao', 'condicoes', 'condicoes-aninhadas'],
      enunciado: `A partir de 9 é A, a partir de 7 é B, a partir de 5 é C e o resto é D. Mas quem tira 10 recebe C. Nenhum comando está escrito errado. O que há de errado?
\`\`\`
let nota = Number(window.prompt('Nota:'))
if (nota >= 5) {
  window.alert('C')
} else if (nota >= 7) {
  window.alert('B')
} else if (nota >= 9) {
  window.alert('A')
} else {
  window.alert('D')
}
\`\`\``,
      dica: 'O JavaScript para no primeiro teste verdadeiro. Qual teste o 10 encontra primeiro?',
      exemplos: [{ entrada: ['10'], saida: 'A' }, { entrada: ['7'], saida: 'B' }, { entrada: ['5'], saida: 'C' }, { entrada: ['4.9'], saida: 'D' }],
      solucao: `let nota = Number(window.prompt('Nota:'))
if (nota >= 9) {
  window.alert('A')
} else if (nota >= 7) {
  window.alert('B')
} else if (nota >= 5) {
  window.alert('C')
} else {
  window.alert('D')
}`,
    },
    {
      id: 'js-dia-da-semana', nivel: 2, tipo: 'criar', titulo: 'Dia da semana',
      topicos: ['switch'], requer: ['conversao-de-dados', 'switch'],
      enunciado: 'Peça um número de 0 a 6 e mostre o dia da semana. O 0 é domingo, como no JavaScript. Para qualquer outro número, mostre `Dia inválido`. Use `switch`.',
      dica: 'Um `case` para cada número, com `break` no fim de cada um. O `default` cuida do resto.',
      exemplos: [{ entrada: ['0'], saida: 'Domingo' }, { entrada: ['3'], saida: 'Quarta' }, { entrada: ['9'], saida: 'Dia inválido' }],
      solucao: `let dia = Number(window.prompt('Número do dia:'))
switch (dia) {
  case 0:
    window.alert('Domingo')
    break
  case 1:
    window.alert('Segunda')
    break
  case 2:
    window.alert('Terça')
    break
  case 3:
    window.alert('Quarta')
    break
  case 4:
    window.alert('Quinta')
    break
  case 5:
    window.alert('Sexta')
    break
  case 6:
    window.alert('Sábado')
    break
  default:
    window.alert('Dia inválido')
}`,
    },
    {
      id: 'js-switch-sem-break', nivel: 3, tipo: 'prever', titulo: 'Faltou o break',
      topicos: ['switch'], requer: ['variaveis', 'switch'],
      enunciado: `Um \`break\` foi esquecido. O que aparece?
\`\`\`
let cor = 'verde'
switch (cor) {
  case 'vermelho':
    console.log('Pare')
    break
  case 'verde':
    console.log('Siga')
  case 'amarelo':
    console.log('Atenção')
    break
  default:
    console.log('Cor desconhecida')
}
\`\`\``,
      dica: 'Sem `break`, o JavaScript continua no caso de baixo, mesmo que ele não combine.',
      exemplos: [{ saida: 'Siga\nAtenção' }],
    },

    /* ---------- while (Aula 23) ---------- */
    {
      id: 'js-contagem-regressiva', nivel: 1, tipo: 'criar', titulo: 'Contagem regressiva',
      topicos: ['while'], requer: ['variaveis', 'incremento', 'comparacao', 'while'],
      enunciado: 'Com `while`, conte de 5 até 1, um número por linha, e termine com `Fogo!`.',
      dica: 'O contador começa em 5 e diminui 1 a cada volta. O `Fogo!` fica depois do laço, fora das chaves.',
      exemplos: [{ saida: '5\n4\n3\n2\n1\nFogo!' }],
      solucao: `let n = 5
while (n >= 1) {
  console.log(n)
  n--
}
console.log('Fogo!')`,
    },
    {
      id: 'js-laco-sem-fim', nivel: 2, tipo: 'corrigir', titulo: 'O laço que nunca acaba',
      topicos: ['while'], requer: ['variaveis', 'incremento', 'comparacao', 'while'],
      enunciado: `**Não rode este código do jeito que está:** ele trava a aba. Descubra por quê e conserte para mostrar 1, 2 e 3.
\`\`\`
let n = 1
while (n <= 3) {
  console.log(n)
}
\`\`\``,
      dica: 'O que precisa mudar a cada volta para a condição deixar de ser verdadeira?',
      exemplos: [{ saida: '1\n2\n3' }],
      solucao: `let n = 1
while (n <= 3) {
  console.log(n)
  n++
}`,
    },
    {
      id: 'js-pedir-ate-acertar', nivel: 3, tipo: 'criar', titulo: 'Pedir até acertar',
      topicos: ['do-while'], requer: ['variaveis', 'incremento', 'comparacao', 'do-while'],
      enunciado: 'A palavra secreta é `lua`. Peça a palavra e repita o pedido até a pessoa acertar. No fim, mostre em quantas tentativas ela conseguiu.',
      dica: 'A pergunta precisa acontecer pelo menos uma vez: é o caso do `do while`. Crie a variável da resposta antes do `do`.',
      exemplos: [{ entrada: ['sol', 'mar', 'lua'], saida: 'Acertou em 3 tentativa(s)' }, { entrada: ['lua'], saida: 'Acertou em 1 tentativa(s)' }],
      solucao: `let resposta
let tentativas = 0
do {
  resposta = window.prompt('Qual é a palavra?')
  tentativas++
} while (resposta !== 'lua')
window.alert('Acertou em ' + tentativas + ' tentativa(s)')`,
    },

    /* ---------- for (Aula 24) ---------- */
    {
      id: 'js-tabuada', nivel: 2, tipo: 'criar', titulo: 'Tabuada',
      topicos: ['for'], requer: ['conversao-de-dados', 'operadores', 'comparacao', 'for'],
      enunciado: 'Peça um número e mostre a tabuada dele, de 1 a 10, uma conta por linha no Console.',
      dica: 'O número digitado não muda. Quem vai de 1 a 10 é a variável de controle do `for`.',
      exemplos: [{ entrada: ['7'], saida: '7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35\n7 x 6 = 42\n7 x 7 = 49\n7 x 8 = 56\n7 x 9 = 63\n7 x 10 = 70' }],
      solucao: `let n = Number(window.prompt('Número:'))
for (let i = 1; i <= 10; i++) {
  console.log(n + ' x ' + i + ' = ' + n * i)
}`,
    },
    {
      id: 'js-cofrinho', nivel: 3, tipo: 'criar', titulo: 'O cofrinho',
      topicos: ['for'], requer: ['conversao-de-dados', 'operadores', 'comparacao', 'for'],
      enunciado: 'Você guarda 1 moeda no primeiro dia, 2 no segundo, 3 no terceiro, e assim por diante. Peça o número de dias e mostre quantas moedas há no cofrinho.',
      dica: 'Crie um total igual a 0 antes do laço. A cada volta, some o número do dia.',
      exemplos: [{ entrada: ['4'], saida: 'Total: 10' }, { entrada: ['1'], saida: 'Total: 1' }, { entrada: ['30'], saida: 'Total: 465' }],
      solucao: `let dias = Number(window.prompt('Dias:'))
let total = 0
for (let dia = 1; dia <= dias; dia++) {
  total += dia
}
window.alert('Total: ' + total)`,
    },
    {
      id: 'js-pulos-do-for', nivel: 2, tipo: 'prever', titulo: 'De três em três',
      topicos: ['for'], requer: ['operadores', 'comparacao', 'for'],
      enunciado: `Quais números aparecem? E qual é o último?
\`\`\`
for (let i = 10; i > 0; i -= 3) {
  console.log(i)
}
console.log('fim')
\`\`\``,
      dica: 'O teste acontece antes de cada volta. Quando `i` chega a um valor que não é maior que 0, o laço para sem mostrar.',
      exemplos: [{ saida: '10\n7\n4\n1\nfim' }],
    },

    /* ---------- arrays (Aula 29) ---------- */
    {
      id: 'js-lista-de-compras', nivel: 2, tipo: 'criar', titulo: 'Lista de compras',
      topicos: ['arrays'], requer: ['variaveis', 'for', 'arrays'],
      enunciado: 'Comece com o array `[\'pão\', \'leite\']`. Acrescente `café` no fim e mostre a lista numerada, a partir do 1.',
      dica: '`push` coloca no fim. A posição começa no 0, então o número mostrado é a posição mais 1.',
      exemplos: [{ saida: '1. pão\n2. leite\n3. café' }],
      solucao: `let compras = ['pão', 'leite']
compras.push('café')
for (let i = 0; i < compras.length; i++) {
  console.log((i + 1) + '. ' + compras[i])
}`,
    },
    {
      id: 'js-dia-mais-quente', nivel: 3, tipo: 'criar', titulo: 'O dia mais quente',
      topicos: ['arrays'], requer: ['comparacao', 'condicoes', 'for', 'arrays'],
      enunciado: 'As temperaturas da semana estão em `[24, 31, 28, 35, 22, 30, 27]`. Percorra o array e mostre a maior temperatura e a posição dela. Não use funções prontas.',
      dica: 'Guarde a posição da maior, começando pela 0. A cada volta, pergunte se a atual é maior que a guardada.',
      exemplos: [{ saida: 'Maior: 35, na posição 3' }],
      solucao: `let temperaturas = [24, 31, 28, 35, 22, 30, 27]
let maior = 0
for (let i = 1; i < temperaturas.length; i++) {
  if (temperaturas[i] > temperaturas[maior]) {
    maior = i
  }
}
console.log('Maior: ' + temperaturas[maior] + ', na posição ' + maior)`,
    },
    {
      id: 'js-um-passo-a-mais', nivel: 2, tipo: 'corrigir', titulo: 'Um passo a mais',
      topicos: ['arrays'], requer: ['comparacao', 'for', 'arrays'],
      enunciado: `Depois dos três nomes aparece um \`undefined\`. Conserte.
\`\`\`
let nomes = ['Ana', 'Beto', 'Caio']
for (let i = 0; i <= nomes.length; i++) {
  console.log(nomes[i])
}
\`\`\``,
      dica: 'Com 3 nomes, qual é a última posição? O `i` chega a que número?',
      exemplos: [{ saida: 'Ana\nBeto\nCaio' }],
      solucao: `let nomes = ['Ana', 'Beto', 'Caio']
for (let i = 0; i < nomes.length; i++) {
  console.log(nomes[i])
}`,
    },
    {
      id: 'js-posicoes-do-array', nivel: 2, tipo: 'prever', titulo: 'Posições do array',
      topicos: ['arrays'], requer: ['variaveis', 'arrays'],
      enunciado: `O que cada linha mostra?
\`\`\`
let frutas = ['uva', 'pera', 'kiwi']
console.log(frutas[1])
console.log(frutas.length)
console.log(frutas[3])
console.log(frutas.indexOf('kiwi'))
console.log(frutas.indexOf('manga'))
\`\`\``,
      dica: 'A primeira posição é 0. `indexOf` devolve a posição, ou -1 quando não acha.',
      exemplos: [{ saida: 'pera\n3\nundefined\n2\n-1' }],
    },

    /* ---------- funções (Aula 30) ---------- */
    {
      id: 'js-funcao-par', nivel: 2, tipo: 'criar', titulo: 'A função parOuImpar',
      topicos: ['funcoes'], requer: ['operadores', 'comparacao', 'condicoes', 'funcoes', 'parametros'],
      enunciado: 'Escreva a função `parOuImpar(n)`, que **devolve** o texto `par` ou `ímpar`.',
      dica: 'Devolver é com `return`, não com `console.log`. O resto da divisão por 2 responde a pergunta.',
      exemplos: [{ codigo: 'console.log(parOuImpar(4))\nconsole.log(parOuImpar(7))', saida: 'par\nímpar' }, { codigo: 'console.log(parOuImpar(0))', saida: 'par' }],
      solucao: `function parOuImpar(n) {
  if (n % 2 === 0) {
    return 'par'
  } else {
    return 'ímpar'
  }
}`,
    },
    {
      id: 'js-funcao-media', nivel: 3, tipo: 'criar', titulo: 'A média de qualquer lista',
      topicos: ['funcoes', 'arrays'], requer: ['operadores', 'for', 'arrays', 'funcoes', 'parametros'],
      enunciado: 'Escreva a função `media(numeros)`, que recebe um array e devolve a média. Ela precisa funcionar com qualquer quantidade de números.',
      dica: 'Some tudo com um laço e divida por `numeros.length`. O `return` fica depois do laço.',
      exemplos: [{ codigo: 'console.log(media([6, 8, 10]))', saida: '8' }, { codigo: 'console.log(media([5]))\nconsole.log(media([1, 2, 3, 4]))', saida: '5\n2.5' }],
      solucao: `function media(numeros) {
  let soma = 0
  for (let i = 0; i < numeros.length; i++) {
    soma += numeros[i]
  }
  return soma / numeros.length
}`,
    },
    {
      id: 'js-funcao-sem-return', nivel: 2, tipo: 'corrigir', titulo: 'A função que não responde',
      topicos: ['funcoes'], requer: ['operadores', 'funcoes', 'parametros'],
      enunciado: `A conta está certa, mas aparece \`undefined\`. O que falta?
\`\`\`
function triplo(n) {
  let resultado = n * 3
}
console.log(triplo(4))
\`\`\``,
      dica: 'A função calcula e guarda o resultado para ela mesma. Como entregar esse valor para quem chamou?',
      exemplos: [{ saida: '12' }],
      solucao: `function triplo(n) {
  let resultado = n * 3
  return resultado
}
console.log(triplo(4))`,
    },
    {
      id: 'js-contar-vogais', nivel: 4, tipo: 'criar', titulo: 'Contar vogais',
      topicos: ['funcoes'], requer: ['strings', 'operadores-logicos', 'condicoes', 'for', 'funcoes', 'parametros'],
      enunciado: 'Escreva a função `contarVogais(texto)`, que devolve quantas vogais há no texto. Maiúsculas e minúsculas contam. Não precisa tratar acentos.',
      dica: 'Um texto também tem `length` e posições, como um array. Passe tudo para minúsculas antes de comparar.',
      exemplos: [{ codigo: 'console.log(contarVogais(\'JavaScript\'))', saida: '3' }, { codigo: 'console.log(contarVogais(\'AEIOU\'))\nconsole.log(contarVogais(\'xyz\'))', saida: '5\n0' }],
      solucao: `function contarVogais(texto) {
  let minusculo = texto.toLowerCase()
  let total = 0
  for (let i = 0; i < minusculo.length; i++) {
    let letra = minusculo[i]
    if (letra === 'a' || letra === 'e' || letra === 'i' || letra === 'o' || letra === 'u') {
      total++
    }
  }
  return total
}`,
    },
  );

  /* ---------- desafios da semana: um mini-projeto para fazer em vários dias ---------- */
  Catalogo.desafios.javascript.push(
    {
      id: 'js-semana-conversor', nivel: 3, tipo: 'criar', titulo: 'Conversor de temperatura',
      topicos: ['eventos', 'operadores'], requer: ['conversao-de-dados', 'operadores', 'dom', 'eventos', 'formulario'],
      enunciado: 'Uma página com duas caixas: Celsius e Fahrenheit. Mudou uma, a outra se atualiza sozinha, sem botão.',
      dica: 'O evento `input` acontece a cada tecla. A conta é `F = C * 9 / 5 + 32`, e a volta é `C = (F - 32) * 5 / 9`.',
      ...NA_PAGINA,
      conferir: ['Digitar 0 em Celsius mostra 32 em Fahrenheit.', 'Digitar 212 em Fahrenheit mostra 100 em Celsius.', 'Não há botão: a conta acontece enquanto você digita.'],
      solucao: pagina(`  <label>Celsius <input type="number" id="celsius"></label>
  <label>Fahrenheit <input type="number" id="fahrenheit"></label>`, `    let celsius = document.getElementById('celsius')
    let fahrenheit = document.getElementById('fahrenheit')
    celsius.addEventListener('input', paraFahrenheit)
    fahrenheit.addEventListener('input', paraCelsius)
    function paraFahrenheit() {
      fahrenheit.value = Number(celsius.value) * 9 / 5 + 32
    }
    function paraCelsius() {
      celsius.value = (Number(fahrenheit.value) - 32) * 5 / 9
    }`),
    },
    {
      id: 'js-semana-pedra-papel-tesoura', nivel: 3, tipo: 'criar', titulo: 'Pedra, papel e tesoura',
      topicos: ['condicoes-aninhadas', 'eventos'], requer: ['operadores-logicos', 'incremento', 'dom', 'eventos', 'condicoes-aninhadas'],
      enunciado: 'Uma página com três botões. Você escolhe, o computador sorteia, e a página mostra o que ele escolheu, quem ganhou e o placar.',
      dica: '`Math.floor(Math.random() * 3)` sorteia 0, 1 ou 2. Teste primeiro o empate; depois, as três situações em que você ganha. O que sobra é derrota.',
      ...NA_PAGINA,
      conferir: ['Os três resultados acontecem: vitória, derrota e empate.', 'O placar soma certo e não zera a cada rodada.', 'Pedra ganha de tesoura, tesoura ganha de papel e papel ganha de pedra.'],
      solucao: pagina(`  <button id="pedra">Pedra</button>
  <button id="papel">Papel</button>
  <button id="tesoura">Tesoura</button>
  <p id="resultado">Escolha uma opção.</p>
  <p id="placar">Você 0 x 0 Computador</p>`, `    let voce = 0
    let computador = 0
    document.getElementById('pedra').addEventListener('click', function () { jogar('pedra') })
    document.getElementById('papel').addEventListener('click', function () { jogar('papel') })
    document.getElementById('tesoura').addEventListener('click', function () { jogar('tesoura') })
    function jogar(minha) {
      let sorteio = Math.floor(Math.random() * 3)
      let dele = sorteio === 0 ? 'pedra' : sorteio === 1 ? 'papel' : 'tesoura'
      let texto
      if (minha === dele) {
        texto = 'Empate'
      } else if ((minha === 'pedra' && dele === 'tesoura') || (minha === 'tesoura' && dele === 'papel') || (minha === 'papel' && dele === 'pedra')) {
        texto = 'Você ganhou'
        voce++
      } else {
        texto = 'O computador ganhou'
        computador++
      }
      document.getElementById('resultado').innerText = 'O computador escolheu ' + dele + '. ' + texto + '!'
      document.getElementById('placar').innerText = 'Você ' + voce + ' x ' + computador + ' Computador'
    }`),
    },
    {
      id: 'js-semana-escada', nivel: 3, tipo: 'criar', titulo: 'A escada de estrelas',
      topicos: ['for', 'eventos'], requer: ['conversao-de-dados', 'condicoes', 'for', 'dom', 'eventos', 'formulario'],
      enunciado: 'Uma página que pede a altura e desenha uma escada de estrelas com JavaScript. Com 3, a primeira linha tem uma estrela, a segunda tem duas e a terceira, três. Aceite só de 1 a 20.',
      dica: 'Monte uma linha por vez, com um laço dentro do outro. No `innerHTML`, a quebra de linha é `<br>`.',
      ...NA_PAGINA,
      conferir: ['Altura 3 mostra uma, duas e três estrelas.', 'Desenhar de novo apaga a escada anterior.', 'Com 0 ou 50, aparece um aviso no lugar da escada.'],
      solucao: pagina(`  <input type="number" id="altura" min="1" max="20">
  <button id="desenhar">Desenhar</button>
  <div id="escada"></div>`, `    document.getElementById('desenhar').addEventListener('click', desenhar)
    function desenhar() {
      let altura = Number(document.getElementById('altura').value)
      let escada = document.getElementById('escada')
      escada.innerHTML = ''
      if (altura < 1 || altura > 20) {
        escada.innerText = 'Escolha um número de 1 a 20.'
      } else {
        for (let linha = 1; linha <= altura; linha++) {
          for (let coluna = 1; coluna <= linha; coluna++) {
            escada.innerHTML += '*'
          }
          escada.innerHTML += '<br>'
        }
      }
    }`),
    },
    {
      id: 'js-semana-boletim', nivel: 4, tipo: 'criar', titulo: 'Boletim da turma',
      topicos: ['arrays', 'funcoes'], requer: ['conversao-de-dados', 'condicoes', 'for', 'arrays', 'funcoes', 'parametros', 'dom', 'eventos', 'formulario'],
      enunciado: 'Uma página onde você coloca o nome e a nota de cada pessoa. A lista aparece na tela, com a média da turma e o nome de quem tirou a maior nota.',
      dica: 'Use dois arrays que andam juntos: a posição 2 de `nomes` combina com a posição 2 de `notas`. Faça uma função para a média e outra para a maior nota.',
      ...NA_PAGINA,
      conferir: ['Com notas 6 e 10, a média mostra 8.', 'Nome vazio ou nota fora de 0 a 10 não entra na lista.', 'Depois de adicionar, as caixas ficam vazias.'],
      solucao: pagina(`  <input type="text" id="nome" placeholder="Nome">
  <input type="number" id="nota" placeholder="Nota">
  <button id="adicionar">Adicionar</button>
  <ul id="lista"></ul>
  <p id="resumo"></p>`, `    let nomes = []
    let notas = []
    let campoNome = document.getElementById('nome')
    let campoNota = document.getElementById('nota')
    document.getElementById('adicionar').addEventListener('click', adicionar)

    function media(numeros) {
      let soma = 0
      for (let i = 0; i < numeros.length; i++) {
        soma += numeros[i]
      }
      return soma / numeros.length
    }
    function posicaoDaMaior(numeros) {
      let maior = 0
      for (let i = 1; i < numeros.length; i++) {
        if (numeros[i] > numeros[maior]) {
          maior = i
        }
      }
      return maior
    }
    function adicionar() {
      let nota = Number(campoNota.value)
      if (campoNome.value === '' || campoNota.value === '' || nota < 0 || nota > 10) {
        window.alert('Confira o nome e a nota (de 0 a 10).')
      } else {
        nomes.push(campoNome.value)
        notas.push(nota)
        campoNome.value = ''
        campoNota.value = ''
        mostrar()
      }
    }
    function mostrar() {
      let lista = document.getElementById('lista')
      lista.innerHTML = ''
      for (let i = 0; i < nomes.length; i++) {
        let item = document.createElement('li')
        item.innerText = nomes[i] + ': ' + notas[i]
        lista.appendChild(item)
      }
      document.getElementById('resumo').innerText = 'Média: ' + media(notas) + '. Maior nota: ' + nomes[posicaoDaMaior(notas)]
    }`),
    },
  );
}
