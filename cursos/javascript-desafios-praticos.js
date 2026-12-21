/* =====================================================================
   DESAFIOS PRÁTICOS DE JAVASCRIPT
   ---------------------------------------------------------------------
   Mini-projetos úteis ou divertidos, do mais fácil para o mais difícil.
   Cada um só aparece depois das aulas que ensinam tudo do "requer".
   Os campos são os de cursos/ia/desafios-praticos.js.
   Não mude um id depois de usar: o "Já fiz" é salvo por ele.
   ===================================================================== */

Catalogo.praticos.javascript.push(
  /* Módulo 1: Conhecendo o JavaScript */
  {
    id: 'js-pagina-que-conversa', titulo: 'A página que conversa', tempo: '15 min', nivel: 'Básico',
    porque: 'É a sua primeira página que faz alguma coisa, e não só mostra texto.',
    requer: ['primeiro-script', 'alert', 'confirm', 'prompt'],
    passos: ['Crie uma pasta para o projeto e, dentro dela, um arquivo index.html com um título.', 'No fim do body, coloque um script.', 'Faça a página dar boas-vindas, perguntar se a pessoa quer continuar e pedir o nome dela.', 'Mude a cor de fundo da página com CSS, para separar o que é CSS do que é JavaScript.'],
    dica: 'Se nada acontece, aperte F12 e olhe a aba Console: a mensagem em vermelho diz a linha do erro.',
    deuCerto: ['As três janelas aparecem na ordem certa.', 'O Console não tem nenhum erro.'],
    turbinada: 'Passe o código para um arquivo separado, script.js, e ligue os dois com a propriedade src.',
  },

  /* Módulo 2: Comandos básicos */
  {
    id: 'js-recibo-do-lanche', titulo: 'Recibo do lanche', tempo: '15 min', nivel: 'Básico',
    porque: 'Junta tudo do módulo em algo que você vê todo dia: um recibo.',
    requer: ['variaveis', 'conversao-de-dados', 'formatar-numeros', 'operadores'],
    passos: ['Pergunte o nome do lanche, o preço e a quantidade.', 'Calcule o total.', 'Mostre um recibo com o nome em maiúsculas, a quantidade e o total em reais.'],
    dica: 'Converta o preço e a quantidade em número antes da conta. O formato de dinheiro é só na hora de mostrar.',
    deuCerto: ['2 lanches de 12.5 mostram R$ 25,00.', 'O nome aparece em maiúsculas, mesmo se foi digitado em minúsculas.'],
    turbinada: 'Pergunte também com quanto a pessoa vai pagar e mostre o troco.',
  },
  {
    id: 'js-custo-da-viagem', titulo: 'Quanto custa a viagem?', tempo: '15 min', nivel: 'Básico',
    porque: 'Serve de verdade para dividir a gasolina com os amigos.',
    requer: ['conversao-de-dados', 'formatar-numeros', 'operadores', 'operador-ternario'],
    passos: ['Pergunte a distância em km, quantos km o carro faz por litro e o preço do litro.', 'Calcule quantos litros a viagem gasta e quanto custa.', 'Pergunte quantas pessoas vão dividir e mostre a parte de cada uma.', 'Use o ternário para escrever "pessoa" ou "pessoas".'],
    dica: 'Litros é a distância dividida pelo consumo. Anote um exemplo no papel antes de programar.',
    deuCerto: ['300 km, 10 km por litro e litro a 6 dão R$ 180,00.', 'Entre 4 pessoas, cada uma paga R$ 45,00.'],
    turbinada: 'Some o pedágio e mostre o custo de ida e volta.',
  },

  /* Módulo 3: Document Object Model */
  {
    id: 'js-lampada', titulo: 'A lâmpada', tempo: '15 min', nivel: 'Básico',
    porque: 'Ver a página mudar com um clique é o melhor jeito de entender o DOM.',
    requer: ['dom', 'selecionar-elementos', 'eventos'],
    passos: ['Faça uma caixa redonda com CSS: ela é a lâmpada.', 'Crie dois botões, Acender e Apagar.', 'Cada botão muda a cor da lâmpada, o fundo da página e o texto que diz se ela está acesa.'],
    dica: 'Uma função para cada botão. No JavaScript, background-color vira backgroundColor.',
    deuCerto: ['Acender deixa a lâmpada amarela, e o texto diz "Acesa".', 'Apagar volta tudo ao começo.'],
    turbinada: 'Faça a lâmpada acender também quando o mouse passa por cima dela.',
  },
  {
    id: 'js-cartao-ao-vivo', titulo: 'Cartão de visita ao vivo', tempo: '1 h', nivel: 'Básico',
    porque: 'É a ideia por trás de todo editor com pré-visualização.',
    requer: ['strings', 'dom', 'selecionar-elementos', 'eventos', 'formulario'],
    passos: ['Monte um formulário com nome, profissão e uma cor (input do tipo color).', 'Ao lado, desenhe o cartão com textos de exemplo.', 'Enquanto a pessoa digita, o cartão muda na hora.', 'A cor escolhida vira a cor de fundo do cartão.'],
    dica: 'O evento input acontece a cada tecla. Uma única função pode ler os três campos e redesenhar o cartão inteiro.',
    deuCerto: ['O cartão muda a cada letra, sem botão.', 'Trocar a cor muda o fundo do cartão.'],
    turbinada: 'Mostre também as iniciais do nome dentro de um círculo.',
  },

  /* Módulo 4: Condições */
  {
    id: 'js-semaforo', titulo: 'O semáforo', tempo: '15 min', nivel: 'Básico',
    porque: 'Cada clique precisa saber em que cor está para decidir a próxima: isso é condição.',
    requer: ['variaveis', 'dom', 'eventos', 'switch'],
    passos: ['Desenhe três círculos, um embaixo do outro.', 'Crie um botão Próxima cor.', 'Guarde a cor atual em uma variável.', 'A cada clique, passe de verde para amarelo, de amarelo para vermelho e de vermelho para verde. Só um círculo fica aceso.'],
    dica: 'O switch olha a cor atual e guarda a próxima. Depois dele, uma parte só acende o círculo certo.',
    deuCerto: ['A ordem é verde, amarelo, vermelho e verde de novo.', 'Nunca há dois círculos acesos.'],
    turbinada: 'Faça o semáforo mudar sozinho a cada 2 segundos. Pesquise setInterval.',
  },
  {
    id: 'js-simulador-de-ingresso', titulo: 'Bilheteria do cinema', tempo: '1 h', nivel: 'Médio',
    porque: 'Regras de preço existem em todo sistema de vendas.',
    requer: ['conversao-de-dados', 'formatar-numeros', 'operadores-logicos', 'eventos', 'formulario', 'condicoes-aninhadas'],
    passos: ['Faça um formulário com a idade, o dia da semana e se a pessoa estuda.', 'O ingresso custa 40. Quarta-feira custa 24 para todos.', 'Paga meia quem tem menos de 12 anos, 60 ou mais, ou quem estuda.', 'Mostre o preço e, em uma frase, o motivo dele.', 'Se a idade estiver vazia ou for absurda, mostre um aviso e não calcule.'],
    dica: 'Escreva primeiro uma tabela no papel com cinco pessoas diferentes e o preço de cada uma. Ela vira o seu teste.',
    deuCerto: ['30 anos, sábado, sem estudar: R$ 40,00.', '70 anos, quarta-feira: R$ 12,00.', 'Idade vazia mostra um aviso.'],
    turbinada: 'Deixe comprar vários ingressos e some o total.',
  },

  /* Módulo 5: Repetições */
  {
    id: 'js-tabuada-na-pagina', titulo: 'Tabuada na página', tempo: '15 min', nivel: 'Básico',
    porque: 'O laço escreve dez linhas na página, e você só escreveu uma.',
    requer: ['conversao-de-dados', 'dom', 'eventos', 'formulario', 'for'],
    passos: ['Coloque uma caixa de número e um botão.', 'Ao clicar, limpe o resultado antigo.', 'Com um for, crie as dez linhas da tabuada dentro da página.', 'Faça as linhas pares terem uma cor de fundo diferente.'],
    dica: 'document.createElement cria um elemento, e appendChild coloca ele na página. O resto da divisão por 2 diz se a linha é par.',
    deuCerto: ['7 mostra de 7 x 1 = 7 até 7 x 10 = 70.', 'Clicar duas vezes não repete a tabuada.'],
    turbinada: 'Deixe a pessoa escolher até onde a tabuada vai.',
  },
  {
    id: 'js-adivinhe-o-numero', titulo: 'Adivinhe o número', tempo: '1 h', nivel: 'Médio',
    porque: 'É um jogo completo, com sorteio, dicas e fim.',
    requer: ['conversao-de-dados', 'incremento', 'condicoes-aninhadas', 'do-while'],
    passos: ['Sorteie um número de 1 a 100.', 'Peça um palpite e repita até a pessoa acertar.', 'A cada erro, diga se o número secreto é maior ou menor.', 'No fim, mostre em quantas tentativas ela acertou.', 'Pergunte se ela quer jogar de novo.'],
    dica: 'Math.floor(Math.random() * 100) + 1 sorteia de 1 a 100. Enquanto testa, mostre o número secreto no Console.',
    deuCerto: ['As dicas de maior e menor estão certas.', 'A contagem inclui o palpite que acertou.', 'Jogar de novo sorteia outro número.'],
    turbinada: 'Guarde o recorde, que é o menor número de tentativas, enquanto a página estiver aberta.',
  },

  /* Módulo 6: Arrays e funções */
  {
    id: 'js-sorteador-de-nomes', titulo: 'Sorteador de nomes', tempo: '15 min', nivel: 'Básico',
    porque: 'Resolve quem lava a louça, quem começa o jogo e quem apresenta primeiro.',
    requer: ['eventos', 'formulario', 'condicoes', 'arrays', 'funcoes'],
    passos: ['Faça uma caixa de texto e um botão Adicionar, que guarda o nome em um array.', 'Mostre na página quantos nomes já entraram.', 'Crie um botão Sortear, que escolhe uma posição ao acaso e mostra o nome.', 'Se não houver nenhum nome, mostre um aviso.'],
    dica: 'A posição vai de 0 até length - 1. Math.floor(Math.random() * nomes.length) dá exatamente isso.',
    deuCerto: ['Sorteando várias vezes, aparecem nomes diferentes.', 'Nunca aparece undefined.'],
    turbinada: 'Tire da lista quem já foi sorteado, para ninguém sair duas vezes.',
  },
  {
    id: 'js-lista-de-tarefas', titulo: 'Lista de tarefas', tempo: '1 h', nivel: 'Médio',
    porque: 'É o projeto mais pedido para quem está começando, e cabe no seu portfólio.',
    requer: ['eventos', 'formulario', 'condicoes', 'for', 'arrays', 'funcoes', 'parametros'],
    passos: ['Guarde as tarefas em um array.', 'Escreva uma função que apaga a lista da página e desenha de novo a partir do array.', 'O botão Adicionar coloca no array e chama essa função.', 'Cada tarefa tem um botão Feita, que tira ela da lista.', 'Mostre quantas tarefas faltam.'],
    dica: 'Mude sempre o array primeiro e redesenhe depois. Assim a página nunca fica diferente dos dados. O splice tira um item pela posição.',
    deuCerto: ['Adicionar e concluir funcionam em qualquer ordem.', 'Uma tarefa vazia não entra.', 'O número do que falta está sempre certo.'],
    turbinada: 'Faça as tarefas continuarem lá depois de recarregar. Pesquise localStorage.',
  },
  {
    id: 'js-quiz', titulo: 'Quiz sobre o que você gosta', tempo: '1 fim de semana', nivel: 'Médio',
    porque: 'Um projeto para mostrar aos amigos, com o seu assunto preferido.',
    requer: ['eventos', 'condicoes', 'incremento', 'for', 'arrays', 'funcoes', 'parametros'],
    passos: ['Escolha um assunto e escreva cinco perguntas, com três opções cada uma.', 'Guarde as perguntas, as opções e a posição da resposta certa em arrays.', 'Mostre uma pergunta por vez, com um botão para cada opção.', 'Ao responder, diga se acertou e passe para a próxima.', 'No fim, mostre quantas a pessoa acertou e um botão para recomeçar.'],
    dica: 'Uma variável guarda o número da pergunta atual, e uma função mostrar() desenha a pergunta que está nela. Faça funcionar com duas perguntas antes de escrever as outras.',
    deuCerto: ['Para colocar uma pergunta nova, você só mexe nos arrays.', 'O resultado final bate com os acertos.', 'Recomeçar zera os pontos.'],
    turbinada: 'Publique no GitHub Pages e mande o link para alguém responder.',
  },
);

Catalogo.habilidades.javascript.push(
  { id: 'h-js-pagina', nome: 'Colocar um script para rodar em uma página', liga: ['js-pagina-que-conversa'] },
  { id: 'h-js-contas', nome: 'Receber dados, fazer contas e mostrar em reais', liga: ['js-recibo-do-lanche', 'js-custo-da-viagem'] },
  { id: 'h-js-dom', nome: 'Mudar uma página com cliques e digitação', liga: ['js-lampada', 'js-cartao-ao-vivo'] },
  { id: 'h-js-regras', nome: 'Transformar regras em condições', liga: ['js-semaforo', 'js-simulador-de-ingresso'] },
  { id: 'h-js-lacos', nome: 'Repetir tarefas com laços', liga: ['js-tabuada-na-pagina', 'js-adivinhe-o-numero'] },
  { id: 'h-js-listas', nome: 'Guardar e mostrar listas de dados', liga: ['js-sorteador-de-nomes', 'js-lista-de-tarefas'] },
  { id: 'h-js-app', nome: 'Fazer um pequeno app completo', liga: ['js-lista-de-tarefas', 'js-quiz'] },
);
