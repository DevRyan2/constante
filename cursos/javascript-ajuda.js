/* Ajuda "Estou travado" do curso de JavaScript (js/travado.js).
   Desafios práticos: degrau 1 (direção), 2 (mais específica) e 3 (solução comentada).
   Exercícios e desafios da semana: só a direção. A dica e a solução já estão no exercício.
   Todas as soluções foram rodadas no navegador. */
{
  const pagina = (titulo, estilo, corpo, script) => `<!DOCTYPE html>
<html lang="pt-br">
<head>
  <meta charset="UTF-8">
  <title>${titulo}</title>${estilo ? `
  <style>
${estilo}
  </style>` : ''}
</head>
<body>
${corpo}
  <script>
${script}
  </script>
</body>
</html>`;
  const pronta = { codigo: true, testada: true };

  Object.assign(Catalogo.ajuda.javascript, {
    /* ---------- desafios práticos ---------- */
    'js-pagina-que-conversa': {
      direcao: 'Faça uma janela de cada vez. Salve e recarregue a página depois de cada linha nova.',
      especifica: 'O script vai no fim do body. São três linhas: alert, confirm e prompt, nessa ordem.',
      solucao: pagina('Conversa', '    body { background: lightblue; }', '  <h1>A página que conversa</h1>', `    // alert só avisa, confirm pergunta sim ou não, prompt pede um texto
    window.alert('Boas-vindas à minha página!')
    window.confirm('Quer continuar?')
    window.prompt('Qual é o seu nome?')`), ...pronta,
    },
    'js-recibo-do-lanche': {
      direcao: 'Separe em três partes: perguntar, calcular e mostrar. Faça uma parte funcionar antes de ir para a outra.',
      especifica: 'Use Number() no preço e na quantidade. O total é um vezes o outro. Para mostrar, toLocaleString com style currency e currency BRL.',
      solucao: `// 1. Perguntar (o prompt devolve texto: os números precisam de Number)
let lanche = window.prompt('Lanche:')
let preco = Number(window.prompt('Preço:'))
let quantidade = Number(window.prompt('Quantidade:'))

// 2. Calcular
let total = preco * quantidade

// 3. Mostrar (o \\n quebra a linha)
let dinheiro = total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
window.alert(lanche.toUpperCase() + '\\nQuantidade: ' + quantidade + '\\nTotal: ' + dinheiro)`, ...pronta,
    },
    'js-custo-da-viagem': {
      direcao: 'Faça a conta no papel com 300 km, 10 km por litro e litro a 6. Cada conta do papel é uma linha do programa.',
      especifica: 'litros = distância / consumo. custo = litros * preço. parte = custo / pessoas. Formate só na hora de mostrar.',
      solucao: `let distancia = Number(window.prompt('Distância em km:'))
let consumo = Number(window.prompt('Quantos km por litro?'))
let preco = Number(window.prompt('Preço do litro:'))
let pessoas = Number(window.prompt('Quantas pessoas vão dividir?'))

let litros = distancia / consumo
let custo = litros * preco
let parte = custo / pessoas

// As mesmas opções servem para os dois valores
let reais = { style: 'currency', currency: 'BRL' }
let palavra = pessoas === 1 ? 'pessoa' : 'pessoas'
window.alert('A viagem custa ' + custo.toLocaleString('pt-BR', reais) + '\\n' + pessoas + ' ' + palavra + ', ' + parte.toLocaleString('pt-BR', reais) + ' para cada')`, ...pronta,
    },
    'js-lampada': {
      direcao: 'Comece só com a lâmpada e o botão Acender. O botão Apagar é uma cópia com outros valores.',
      especifica: 'Selecione a lâmpada e o texto uma vez, no começo. Cada função muda style.backgroundColor da lâmpada, o fundo de document.body e o innerText.',
      solucao: pagina('Lâmpada', '    #lampada { width: 120px; height: 120px; border-radius: 50%; background-color: gray; }', `  <div id="lampada"></div>
  <p id="estado">Apagada</p>
  <button id="acender">Acender</button>
  <button id="apagar">Apagar</button>`, `    let lampada = document.getElementById('lampada')
    let estado = document.getElementById('estado')
    document.getElementById('acender').addEventListener('click', acender)
    document.getElementById('apagar').addEventListener('click', apagar)

    function acender() {
      lampada.style.backgroundColor = 'yellow'
      document.body.style.backgroundColor = 'lightyellow'
      estado.innerText = 'Acesa'
    }
    function apagar() {
      lampada.style.backgroundColor = 'gray'
      document.body.style.backgroundColor = 'white'
      estado.innerText = 'Apagada'
    }`), ...pronta,
    },
    'js-cartao-ao-vivo': {
      direcao: 'Faça primeiro só o nome aparecer no cartão enquanto você digita. Os outros campos seguem o mesmo caminho.',
      especifica: 'Ligue o evento input dos três campos à mesma função. Ela lê o value de cada um e escreve no cartão.',
      solucao: pagina('Cartão ao vivo', '    #cartao { width: 260px; padding: 24px; background-color: #ffe08a; }', `  <label>Nome <input type="text" id="nome"></label>
  <label>Profissão <input type="text" id="profissao"></label>
  <label>Cor <input type="color" id="cor" value="#ffe08a"></label>
  <div id="cartao">
    <h2 id="cartao-nome">Seu nome</h2>
    <p id="cartao-profissao">Sua profissão</p>
  </div>`, `    let nome = document.getElementById('nome')
    let profissao = document.getElementById('profissao')
    let cor = document.getElementById('cor')
    nome.addEventListener('input', desenhar)
    profissao.addEventListener('input', desenhar)
    cor.addEventListener('input', desenhar)

    // Uma função só redesenha o cartão inteiro
    function desenhar() {
      document.getElementById('cartao-nome').innerText = nome.value
      document.getElementById('cartao-profissao').innerText = profissao.value
      document.getElementById('cartao').style.backgroundColor = cor.value
    }`), ...pronta,
    },
    'js-semaforo': {
      direcao: 'Esqueça os círculos no começo. Faça um texto mudar de verde para amarelo e vermelho a cada clique.',
      especifica: 'No switch, case "verde" guarda "amarelo", e assim por diante. Depois, apague os três círculos e acenda só o da cor atual.',
      solucao: pagina('Semáforo', '    .luz { width: 80px; height: 80px; border-radius: 50%; margin: 8px; background-color: lightgray; }', `  <div class="luz" id="vermelho"></div>
  <div class="luz" id="amarelo"></div>
  <div class="luz" id="verde"></div>
  <button id="proxima">Próxima cor</button>`, `    let cor = 'verde'
    document.getElementById('proxima').addEventListener('click', trocar)
    acender()

    function trocar() {
      switch (cor) {
        case 'verde':
          cor = 'amarelo'
          break
        case 'amarelo':
          cor = 'vermelho'
          break
        default:
          cor = 'verde'
      }
      acender()
    }
    function acender() {
      // Primeiro apaga as três
      document.getElementById('vermelho').style.backgroundColor = 'lightgray'
      document.getElementById('amarelo').style.backgroundColor = 'lightgray'
      document.getElementById('verde').style.backgroundColor = 'lightgray'
      // Depois acende só a atual. O CSS conhece as cores em inglês.
      let ingles = cor === 'verde' ? 'green' : cor === 'amarelo' ? 'gold' : 'red'
      document.getElementById(cor).style.backgroundColor = ingles
    }`), ...pronta,
    },
    'js-simulador-de-ingresso': {
      direcao: 'São duas perguntas separadas: qual é o preço do dia? E a pessoa paga meia? Responda uma de cada vez no código.',
      especifica: 'Comece com preco = 40. Se for quarta, vira 24. Depois, se a pessoa tem direito à meia, divida por 2. Confira a idade antes de tudo.',
      solucao: pagina('Bilheteria', '', `  <label>Idade <input type="number" id="idade"></label>
  <label>Dia <select id="dia">
    <option>Segunda</option><option>Terça</option><option>Quarta</option><option>Quinta</option>
    <option>Sexta</option><option>Sábado</option><option>Domingo</option>
  </select></label>
  <label><input type="checkbox" id="estuda"> Estuda</label>
  <button id="calcular">Calcular</button>
  <p id="resposta"></p>`, `    document.getElementById('calcular').addEventListener('click', calcular)
    function calcular() {
      let campoIdade = document.getElementById('idade')
      let resposta = document.getElementById('resposta')
      let idade = Number(campoIdade.value)
      if (campoIdade.value === '' || idade < 0 || idade > 120) {
        resposta.innerText = 'Confira a idade.'
      } else {
        // 1. O preço do dia
        let preco = 40
        let motivo = 'Preço normal'
        if (document.getElementById('dia').value === 'Quarta') {
          preco = 24
          motivo = 'Promoção de quarta'
        }
        // 2. A meia-entrada
        if (idade < 12) {
          preco = preco / 2
          motivo += ', meia para menores de 12'
        } else if (idade >= 60) {
          preco = preco / 2
          motivo += ', meia para 60 anos ou mais'
        } else if (document.getElementById('estuda').checked) {
          preco = preco / 2
          motivo += ', meia para estudante'
        }
        resposta.innerText = preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) + ' (' + motivo + ')'
      }
    }`), ...pronta,
    },
    'js-tabuada-na-pagina': {
      direcao: 'Faça o clique escrever uma linha só, com a conta vezes 1. Depois coloque essa linha dentro do laço.',
      especifica: 'Antes do for, deixe o innerHTML da lista vazio. Em cada volta, crie um li, coloque o texto e use appendChild.',
      solucao: pagina('Tabuada', '', `  <input type="number" id="numero">
  <button id="gerar">Gerar</button>
  <ul id="lista"></ul>`, `    document.getElementById('gerar').addEventListener('click', gerar)
    function gerar() {
      let n = Number(document.getElementById('numero').value)
      let lista = document.getElementById('lista')
      lista.innerHTML = ''   // apaga a tabuada anterior
      for (let i = 1; i <= 10; i++) {
        let linha = document.createElement('li')
        linha.innerText = n + ' x ' + i + ' = ' + n * i
        if (i % 2 === 0) {
          linha.style.backgroundColor = 'lightgray'
        }
        lista.appendChild(linha)
      }
    }`), ...pronta,
    },
    'js-adivinhe-o-numero': {
      direcao: 'Comece com um número fixo, sem sorteio, e faça um palpite só. Depois coloque a repetição. O sorteio fica para o fim.',
      especifica: 'São dois do while, um dentro do outro: o de dentro repete o palpite, e o de fora repete o jogo. Sorteie no começo do de fora.',
      solucao: `let denovo
do {
  // Um jogo: sorteia e zera as tentativas
  let secreto = Math.floor(Math.random() * 100) + 1
  let tentativas = 0
  let palpite
  do {
    palpite = Number(window.prompt('Seu palpite, de 1 a 100:'))
    tentativas++
    if (palpite < secreto) {
      window.alert('O número é maior')
    } else if (palpite > secreto) {
      window.alert('O número é menor')
    }
  } while (palpite !== secreto)
  window.alert('Acertou em ' + tentativas + ' tentativa(s)')
  denovo = window.confirm('Jogar de novo?')
} while (denovo)`, ...pronta,
    },
    'js-sorteador-de-nomes': {
      direcao: 'Faça o Adicionar primeiro e confira o array com console.log. Só depois pense no sorteio.',
      especifica: 'Sorteie uma posição, não um nome: Math.floor(Math.random() * nomes.length). Antes, confira se nomes.length é maior que 0.',
      solucao: pagina('Sorteador', '', `  <input type="text" id="nome">
  <button id="adicionar">Adicionar</button>
  <button id="sortear">Sortear</button>
  <p id="total">0 nomes</p>
  <p id="sorteado"></p>`, `    let nomes = []
    let campo = document.getElementById('nome')
    document.getElementById('adicionar').addEventListener('click', adicionar)
    document.getElementById('sortear').addEventListener('click', sortear)

    function adicionar() {
      if (campo.value !== '') {
        nomes.push(campo.value)
        campo.value = ''
        document.getElementById('total').innerText = nomes.length + ' nomes'
      }
    }
    function sortear() {
      let sorteado = document.getElementById('sorteado')
      if (nomes.length === 0) {
        sorteado.innerText = 'Coloque pelo menos um nome.'
      } else {
        let posicao = Math.floor(Math.random() * nomes.length)
        sorteado.innerText = nomes[posicao]
      }
    }`), ...pronta,
    },
    'js-lista-de-tarefas': {
      direcao: 'O array é a verdade, e a página é só o desenho dele. Escreva primeiro a função que desenha, com duas tarefas fixas no array.',
      especifica: 'A função mostrar() limpa a lista e cria um li para cada tarefa. O botão Feita chama tarefas.splice(i, 1) e depois mostrar().',
      solucao: pagina('Tarefas', '', `  <input type="text" id="campo">
  <button id="adicionar">Adicionar</button>
  <p id="faltam"></p>
  <ul id="lista"></ul>`, `    let tarefas = []
    let campo = document.getElementById('campo')
    document.getElementById('adicionar').addEventListener('click', adicionar)
    mostrar()

    function adicionar() {
      if (campo.value !== '') {
        tarefas.push(campo.value)
        campo.value = ''
        mostrar()
      }
    }
    function concluir(posicao) {
      tarefas.splice(posicao, 1)   // tira 1 item dessa posição
      mostrar()
    }
    // Apaga tudo e desenha de novo a partir do array
    function mostrar() {
      let lista = document.getElementById('lista')
      lista.innerHTML = ''
      for (let i = 0; i < tarefas.length; i++) {
        let item = document.createElement('li')
        item.innerText = tarefas[i] + ' '
        let botao = document.createElement('button')
        botao.innerText = 'Feita'
        botao.addEventListener('click', function () { concluir(i) })
        item.appendChild(botao)
        lista.appendChild(item)
      }
      document.getElementById('faltam').innerText = 'Faltam: ' + tarefas.length
    }`), ...pronta,
    },
    'js-quiz': {
      direcao: 'Faça a primeira pergunta aparecer na página, com os três botões. Depois, o acerto ou erro. Só então, a passagem para a próxima.',
      especifica: 'Três arrays que andam juntos: perguntas, opcoes (cada item é outro array) e certas. Duas variáveis: atual e pontos.',
      solucao: pagina('Quiz', '', `  <h2 id="pergunta"></h2>
  <div id="opcoes"></div>
  <p id="aviso"></p>`, `    // Para uma pergunta nova, só mexa aqui
    let perguntas = ['Qual planeta é conhecido como planeta vermelho?', 'Quantas patas tem uma aranha?']
    let opcoes = [['Vênus', 'Marte', 'Júpiter'], ['Seis', 'Oito', 'Dez']]
    let certas = [1, 1]   // a posição da opção certa, começando no 0

    let atual = 0
    let pontos = 0
    mostrar()

    function mostrar() {
      let caixa = document.getElementById('opcoes')
      caixa.innerHTML = ''
      if (atual < perguntas.length) {
        document.getElementById('pergunta').innerText = perguntas[atual]
        for (let i = 0; i < opcoes[atual].length; i++) {
          criarBotao(caixa, opcoes[atual][i], function () { responder(i) })
        }
      } else {
        document.getElementById('pergunta').innerText = 'Você acertou ' + pontos + ' de ' + perguntas.length
        criarBotao(caixa, 'Recomeçar', recomecar)
      }
    }
    function criarBotao(caixa, texto, acao) {
      let botao = document.createElement('button')
      botao.innerText = texto
      botao.addEventListener('click', acao)
      caixa.appendChild(botao)
    }
    function responder(escolha) {
      let aviso = document.getElementById('aviso')
      if (escolha === certas[atual]) {
        pontos++
        aviso.innerText = 'Certo!'
      } else {
        aviso.innerText = 'A resposta era: ' + opcoes[atual][certas[atual]]
      }
      atual++
      mostrar()
    }
    function recomecar() {
      atual = 0
      pontos = 0
      document.getElementById('aviso').innerText = ''
      mostrar()
    }`), ...pronta,
    },

    /* ---------- exercícios: o primeiro empurrão ---------- */
    'js-tres-janelas': { direcao: 'Escreva em português as três coisas que a página faz, na ordem. Cada uma é uma linha do script.' },
    'js-aviso-quebrado': { direcao: 'Compare as duas linhas com uma que funciona. O Console (F12) mostra em qual linha o navegador parou.' },
    'js-comentario-esconde': { direcao: 'Risque primeiro tudo o que é comentário. Depois leia só o que sobrou.' },
    'js-ficha-do-jogador': { direcao: 'Dê um nome para cada informação. Primeiro crie as variáveis, depois mostre uma por uma.' },
    'js-troca-de-copos': { direcao: 'Faça a troca de verdade com dois copos. O que você precisou usar além deles?' },
    'js-nomes-de-variavel': { direcao: 'O programa está certo, só os nomes não. Releia as regras de nome de variável da aula.' },
    'js-que-tipo-e': { direcao: 'Pergunte de cada valor: é número, texto, verdadeiro ou falso, ou nada?' },
    'js-soma-que-cola': { direcao: 'Mostre typeof a no Console. O tipo explica o que está acontecendo.' },
    'js-preco-em-reais': { direcao: 'Primeiro receba o preço e confira se virou número. Só depois cuide da aparência.' },
    'js-raio-x-do-nome': { direcao: 'Resolva uma linha por vez. Só uma das três pede uma contagem.' },
    'js-media-de-duas-notas': { direcao: 'Faça a conta no papel com 8 e 7. Qual operação você fez primeiro?' },
    'js-minutos-em-horas': { direcao: 'Resolva 135 minutos no papel. Quantas horas cheias cabem, e quanto sobra?' },
    'js-ordem-das-contas': { direcao: 'Circule, em cada linha, a conta que acontece primeiro.' },
    'js-antes-ou-depois': { direcao: 'Faça uma tabela com duas colunas: o valor de n e o que apareceu. Preencha linha por linha.' },
    'js-igual-ou-identico': { direcao: 'Conte os sinais de igual e olhe as aspas de cada lado.' },
    'js-ingresso-meia': { direcao: 'Liste no papel quem paga meia. Cada linha da lista é uma condição.' },
    'js-e-ou-nao': { direcao: 'Troque cada variável por true ou false e resolva de dentro dos parênteses para fora.' },
    'js-trocar-o-titulo': { direcao: 'São dois momentos: encontrar o título na página e depois mudar alguma coisa nele.' },
    'js-item-do-meio': { direcao: 'Sem id, você vai pegar os três itens juntos. Como dizer qual deles você quer?' },
    'js-elemento-nao-encontrado': { direcao: 'Abra o Console e leia a mensagem. Conserte um erro, rode de novo e veja se ela muda.' },
    'js-contador-de-cliques': { direcao: 'Faça o clique mostrar um aviso qualquer. Funcionou? Troque o aviso pela soma.' },
    'js-caixa-que-reage': { direcao: 'Comece só com a entrada do mouse. A saída é a mesma ideia com outros valores.' },
    'js-dobro-na-pagina': { direcao: 'Primeiro faça o clique mostrar o que foi digitado, sem conta nenhuma. Depois coloque a conta.' },
    'js-maior-ou-menor-de-idade': { direcao: 'Só existem dois caminhos. Escreva a pergunta que separa um do outro.' },
    'js-frete-gratis': { direcao: 'Uma compra de 80 e uma de 100 seguem caminhos diferentes. O que muda entre elas?' },
    'js-senha-sempre-certa': { direcao: 'Mostre a variável senha depois do if. Ela ainda é o que você digitou?' },
    'js-saudacao-pela-hora': { direcao: 'Desenhe uma linha de 0 a 23 e marque onde cada saudação começa.' },
    'js-ordem-dos-testes': { direcao: 'Siga o programa com o dedo, usando a nota 10, e pare no primeiro teste verdadeiro.' },
    'js-dia-da-semana': { direcao: 'Faça só o domingo e o caso inválido. Com os dois funcionando, complete os outros dias.' },
    'js-switch-sem-break': { direcao: 'Ache o caso que combina com a cor e continue lendo para baixo até achar um break.' },
    'js-contagem-regressiva': { direcao: 'Responda: onde começa, quando para e o que muda a cada volta?' },
    'js-laco-sem-fim': { direcao: 'Faça três voltas no papel, anotando o valor de n em cada uma.' },
    'js-pedir-ate-acertar': { direcao: 'O que se repete é a pergunta. Quando ela deve parar de se repetir?' },
    'js-tabuada': { direcao: 'Escreva no papel as três primeiras linhas. O que muda de uma para a outra?' },
    'js-cofrinho': { direcao: 'Faça 4 dias no papel, anotando o total depois de cada um. Esse total é uma variável.' },
    'js-pulos-do-for': { direcao: 'Faça uma linha para cada volta, com o valor de i e o resultado do teste.' },
    'js-lista-de-compras': { direcao: 'Faça sem o laço, mostrando só o primeiro item. Depois troque a posição pela variável do laço.' },
    'js-dia-mais-quente': { direcao: 'Leia a lista em voz alta, lembrando só da maior até agora. O que você fez na cabeça é o laço.' },
    'js-um-passo-a-mais': { direcao: 'Escreva as posições embaixo de cada nome e compare com os valores de i.' },
    'js-posicoes-do-array': { direcao: 'Desenhe o array e escreva o número da posição embaixo de cada fruta.' },
    'js-funcao-par': { direcao: 'Diga em uma frase o que a função recebe e o que ela devolve. Teste com 4 antes de testar com 7.' },
    'js-funcao-media': { direcao: 'Você já sabe somar com um laço. A função só embrulha essa conta e devolve o resultado.' },
    'js-funcao-sem-return': { direcao: 'Acompanhe o caminho do número 4: ele entra, vira outro valor e depois vai para onde?' },
    'js-contar-vogais': { direcao: 'Comece contando só a letra a. Funcionando, aumente a condição.' },
    'js-semana-conversor': { direcao: 'Faça um sentido só, de Celsius para Fahrenheit. O outro é a mesma ideia ao contrário.' },
    'js-semana-pedra-papel-tesoura': { direcao: 'Primeiro faça o computador sortear e mostrar a escolha. Depois decida quem ganhou. O placar fica por último.' },
    'js-semana-escada': { direcao: 'Faça uma linha com 5 estrelas. Depois, repita as linhas e troque o 5 pelo número da linha.' },
    'js-semana-boletim': { direcao: 'Divida em três partes: guardar, mostrar a lista e calcular o resumo. Termine uma antes de começar a outra.' },
  });
}
