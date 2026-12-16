/* =====================================================================
   MODELOS DE EXERCÍCIO (templates com variações)
   ---------------------------------------------------------------------
   Cada modelo tem vários "cenários" (histórias diferentes) e uma função
   gerar(c, r) que devolve o exercício pronto:
     c -> o cenário sorteado
     r -> sorteador de números: r.int(1, 10), r.um(lista), r.varios(lista, n)
   Os números mudam a cada vez, então a resposta precisa ser calculada
   aqui dentro também (é o campo "saida" dos exemplos).
   ===================================================================== */
(() => {
  const linhas = (...partes) => partes.join('\n');
  const soma = lista => lista.reduce((a, b) => a + b, 0);
  const listaPy = lista => '[' + lista.map(x => typeof x === 'string' ? `'${x}'` : x).join(', ') + ']';

  Catalogo.modelos.ia = [

    /* ---------- print, input e variáveis ---------- */
    {
      id: 'm-ficha', nivel: 1, topicos: ['print', 'input', 'variaveis'], requer: ['print', 'input', 'variaveis'],
      cenarios: [
        { titulo: 'Ficha do livro', campos: ['Título', 'Autor', 'Nota'], vars: ['titulo', 'autor', 'nota'], a: ['Duna', 'Frank Herbert', '10'], b: ['Dom Casmurro', 'Machado de Assis', '9'] },
        { titulo: 'Ficha do filme', campos: ['Filme', 'Ano', 'Gênero'], vars: ['filme', 'ano', 'genero'], a: ['Matrix', '1999', 'ficção'], b: ['Cidade de Deus', '2002', 'drama'] },
        { titulo: 'Ficha do robô', campos: ['Robô', 'Função', 'Bateria'], vars: ['robo', 'funcao', 'bateria'], a: ['R7', 'limpar', '80%'], b: ['Bip', 'conversar', '35%'] },
        { titulo: 'Ficha do planeta', campos: ['Planeta', 'Cor', 'Luas'], vars: ['planeta', 'cor', 'luas'], a: ['Marte', 'vermelho', '2'], b: ['Netuno', 'azul', '14'] },
        { titulo: 'Ficha do projeto', campos: ['Projeto', 'Linguagem', 'Prazo'], vars: ['projeto', 'linguagem', 'prazo'], a: ['Chatbot', 'Python', '2 semanas'], b: ['Jogo', 'Python', '1 mês'] },
      ],
      gerar(c, r) {
        const marca = r.um(['*', '=', '#', '~', '+']), n = r.int(12, 22), borda = marca.repeat(n);
        const saida = v => linhas(borda, ...c.campos.map((k, i) => `${k}: ${v[i]}`), borda);
        return {
          titulo: c.titulo,
          enunciado: `Leia três informações, nesta ordem: ${c.campos.join(', ')}. Mostre a ficha com uma borda de ${n} sinais \`${marca}\` em cima e embaixo. Guarde a borda em uma variável para não escrever duas vezes.`,
          dica: "No `print`, separe o rótulo e a variável com vírgula. O Python coloca o espaço sozinho.",
          exemplos: [{ entrada: c.a, saida: saida(c.a) }, { entrada: c.b, saida: saida(c.b) }],
          solucao: linhas(...c.campos.map((k, i) => `${c.vars[i]} = input('${k}: ')`), `borda = '${borda}'`, 'print(borda)', ...c.campos.map((k, i) => `print('${k}:', ${c.vars[i]})`), 'print(borda)'),
        };
      },
    },
    {
      id: 'm-inverter', nivel: 2, topicos: ['input', 'variaveis', 'print'], requer: ['print', 'input', 'variaveis'],
      cenarios: [
        { titulo: 'Pilha de livros', coisa: 'livros', um: 'livro', frase: 'Você empilha livros, um em cima do outro. O último que entrou é o primeiro que sai.', itens: ['Python', 'Estatística', 'Redes', 'Álgebra', 'SQL'] },
        { titulo: 'Desfazer ações', coisa: 'ações', um: 'ação', frase: 'Um editor de texto desfaz as ações da mais nova para a mais antiga.', itens: ['digitar', 'colar', 'negrito', 'apagar', 'salvar'] },
        { titulo: 'Voltar páginas', coisa: 'páginas', um: 'página', frase: 'O botão Voltar do navegador mostra as páginas da mais recente para a primeira.', itens: ['início', 'cursos', 'python', 'contato', 'blog'] },
        { titulo: 'Caminho de volta', coisa: 'paradas', um: 'parada', frase: 'Na volta para casa, o ônibus passa pelas paradas na ordem contrária.', itens: ['praça', 'escola', 'mercado', 'parque', 'museu'] },
      ],
      gerar(c, r) {
        const a = r.varios(c.itens, 3), b = r.varios(c.itens, 3);
        const saida = v => linhas(`1: ${v[2]}`, `2: ${v[1]}`, `3: ${v[0]}`, `Final: ${v[0]}`);
        return {
          titulo: c.titulo,
          enunciado: `${c.frase} Leia três ${c.coisa} e mostre na ordem inversa, com números. Na quarta linha, escreva \`Final:\` e repita o que ficou por último.`,
          dica: 'Você só precisa de três variáveis. O que muda é a ordem em que elas aparecem nos `print`.',
          exemplos: [{ entrada: a, saida: saida(a) }, { entrada: b, saida: saida(b) }],
          solucao: linhas(`a = input('1ª ${c.um}: ')`, `b = input('2ª ${c.um}: ')`, `c = input('3ª ${c.um}: ')`, "print('1:', c)", "print('2:', b)", "print('3:', a)", "print('Final:', a)").replaceAll('ª livro', 'º livro'),
        };
      },
    },
    {
      id: 'm-mensagem', nivel: 2, topicos: ['input', 'print', 'variaveis'], requer: ['print', 'input', 'variaveis'],
      cenarios: [
        { titulo: 'Aviso de entrega', campos: ['cliente', 'produto', 'dia'], texto: ['Olá, {0}', 'Seu pedido de {1} chega {2}', 'Guarde {1} em lugar seguro'], a: ['Nina', 'fone', 'sexta'], b: ['Otto', 'teclado', 'amanhã'] },
        { titulo: 'Lembrete de estudo', campos: ['nome', 'assunto', 'horario'], texto: ['Ei, {0}', 'Hoje tem {1} às {2}', 'Revise {1} antes de dormir'], a: ['Iara', 'strings', '19h'], b: ['Tom', 'listas', '7h'] },
        { titulo: 'Convite da equipe', campos: ['pessoa', 'evento', 'lugar'], texto: ['Convite para {0}', 'Evento {1} em {2}', 'Confirme, {0}'], a: ['Gil', 'Semana de IA', 'Natal'], b: ['Lu', 'Python Dia', 'Manaus'] },
        { titulo: 'Resposta do suporte', campos: ['usuario', 'problema', 'prazo'], texto: ['Oi, {0}', 'Vamos resolver {1} em {2}', 'Assunto do chamado: {1}'], a: ['Rosa', 'login', '2 dias'], b: ['Ivo', 'pagamento', '1 hora'] },
      ],
      gerar(c) {
        const troca = v => c.texto.map(t => t.replace(/\{(\d)\}/g, (_, i) => v[i])).join('\n');
        // Transforma "Olá, {0}" em:  print('Olá,', cliente)
        const comando = t => 'print(' + t.split(/(\{\d\})/).map(p => p.trim()).filter(Boolean).map(p => p[0] === '{' ? c.campos[p[1]] : `'${p}'`).join(', ') + ')';
        return {
          titulo: c.titulo,
          enunciado: `Leia, nesta ordem: ${c.campos.map(x => '`' + x + '`').join(', ')}. Depois mostre a mensagem de 3 linhas, trocando só o que a pessoa digitou:\n\`\`\`\n${troca(c.campos.map(x => x.toUpperCase()))}\n\`\`\``,
          dica: 'Alterne textos entre aspas e variáveis, separando tudo com vírgula.',
          exemplos: [{ entrada: c.a, saida: troca(c.a) }, { entrada: c.b, saida: troca(c.b) }],
          solucao: linhas(...c.campos.map(x => `${x} = input('${x}: ')`), ...c.texto.map(comando)),
        };
      },
    },

    /* ---------- operadores ---------- */
    {
      id: 'm-conversor', nivel: 1, topicos: ['operadores', 'tipos'], requer: ['input', 'tipos', 'formatacao', 'operadores'],
      cenarios: [
        { titulo: 'Gigabytes em megabytes', de: 'GB', para: 'MB', fator: 1024 },
        { titulo: 'Milhas em quilômetros', de: 'milhas', para: 'km', fator: 1.609 },
        { titulo: 'Polegadas em centímetros', de: 'polegadas', para: 'cm', fator: 2.54 },
        { titulo: 'Horas em segundos', de: 'horas', para: 'segundos', fator: 3600 },
        { titulo: 'Quilos em libras', de: 'kg', para: 'libras', fator: 2.205 },
      ],
      gerar(c, r) {
        const a = r.int(2, 40), b = r.int(41, 300), volta = r.int(2, 9) * 1000;
        const saida = (x, y) => linhas(`${x} ${c.de} = ${(x * c.fator).fixo(2)} ${c.para}`, `${y} ${c.para} = ${(y / c.fator).fixo(2)} ${c.de}`);
        return {
          titulo: c.titulo,
          enunciado: `1 ${c.de} equivale a ${c.fator} ${c.para}. Leia **dois** números inteiros: o primeiro em ${c.de}, para converter em ${c.para}, e o segundo em ${c.para}, para fazer o caminho contrário. Use 2 casas decimais.`,
          dica: 'Um dos caminhos multiplica. O outro divide. Guarde o fator em uma variável.',
          exemplos: [{ entrada: [a, volta], saida: saida(a, volta) }, { entrada: [b, volta + 500], saida: saida(b, volta + 500) }],
          solucao: linhas(`fator = ${c.fator}`, `a = int(input('${c.de}: '))`, `b = int(input('${c.para}: '))`, `print(f'{a} ${c.de} = {a * fator:.2f} ${c.para}')`, `print(f'{b} ${c.para} = {b / fator:.2f} ${c.de}')`),
        };
      },
    },
    {
      id: 'm-rateio', nivel: 2, topicos: ['operadores'], requer: ['input', 'tipos', 'formatacao', 'operadores'],
      cenarios: [
        { titulo: 'Fotos em álbuns', coisas: 'fotos', grupo: 'álbuns', cabe: [12, 24, 36] },
        { titulo: 'Imagens em lotes de treino', coisas: 'imagens', grupo: 'lotes', cabe: [16, 32, 64] },
        { titulo: 'Alunos em grupos', coisas: 'alunos', grupo: 'grupos', cabe: [4, 5, 6] },
        { titulo: 'Ovos em caixas', coisas: 'ovos', grupo: 'caixas', cabe: [6, 12, 30] },
        { titulo: 'Textos em servidores', coisas: 'textos', grupo: 'servidores', cabe: [50, 80, 100] },
      ],
      gerar(c, r) {
        const n = r.um(c.cabe), a = n * r.int(3, 20) + r.int(1, n - 1), b = n * r.int(2, 9);
        const saida = x => linhas(`${c.grupo} cheios: ${Math.floor(x / n)}`, `Sobram: ${x % n}`, `Faltam para completar: ${(n - x % n) % n}`).replace('caixas cheios', 'caixas cheias');
        const rotulo = c.grupo === 'caixas' ? 'caixas cheias' : `${c.grupo} cheios`;
        return {
          titulo: c.titulo,
          enunciado: `Cabem ${n} ${c.coisas} em cada um dos ${c.grupo}. Leia a quantidade de ${c.coisas} e mostre a quantidade de ${rotulo}, quantas unidades sobram e quantas faltariam para completar mais um grupo. Se não sobrar nada, faltam 0. Não use \`if\`.`.replace('um dos caixas', 'uma das caixas'),
          dica: 'Use `//` e `%`. Na última conta, aplicar `%` de novo transforma o caso "falta um inteiro" em 0.',
          exemplos: [{ entrada: [a], saida: saida(a) }, { entrada: [b], saida: saida(b) }],
          solucao: linhas(`total = int(input('Quantidade: '))`, `sobra = total % ${n}`, `print(f'${rotulo}: {total // ${n}}')`, `print(f'Sobram: {sobra}')`, `print(f'Faltam para completar: {(${n} - sobra) % ${n}}')`),
        };
      },
    },
    {
      id: 'm-fixo-variavel', nivel: 2, topicos: ['operadores', 'formatacao'], requer: ['input', 'tipos', 'formatacao', 'operadores'],
      cenarios: [
        { titulo: 'Aluguel de GPU', fixo: 'taxa de ativação', un: 'hora' },
        { titulo: 'Corrida de aplicativo', fixo: 'tarifa inicial', un: 'km' },
        { titulo: 'Gráfica rápida', fixo: 'taxa de arte', un: 'página' },
        { titulo: 'Plano de API', fixo: 'mensalidade', un: 'mil chamadas' },
      ],
      gerar(c, r) {
        const fixo = r.int(5, 40), preco = r.int(1, 9) + r.um([0.25, 0.5, 0.75]), a = r.int(3, 20), b = r.int(30, 90);
        const saida = x => linhas(`Total: R$ ${(fixo + x * preco).fixo(2)}`, `Por ${c.un}: R$ ${((fixo + x * preco) / x).fixo(3)}`);
        return {
          titulo: c.titulo,
          enunciado: `A cobrança é uma ${c.fixo} de R$ ${fixo}.00 mais R$ ${preco.fixo(2)} por ${c.un}. Leia a quantidade (inteira) e mostre o total com 2 casas e quanto saiu de verdade por ${c.un}, já contando a parte fixa, com 3 casas. Compare: usar mais sai mais barato por unidade?`,
          dica: 'O segundo valor é o total dividido pela quantidade.',
          exemplos: [{ entrada: [a], saida: saida(a) }, { entrada: [b], saida: saida(b) }],
          solucao: linhas(`quantidade = int(input('Quantidade: '))`, `total = ${fixo} + quantidade * ${preco}`, `print(f'Total: R$ {total:.2f}')`, `print(f'Por ${c.un}: R$ {total / quantidade:.3f}')`),
        };
      },
    },
    {
      id: 'm-variacao', nivel: 3, topicos: ['operadores', 'formatacao'], requer: ['input', 'tipos', 'formatacao', 'operadores'],
      cenarios: [
        { titulo: 'Crescimento de usuários', o: 'usuários do aplicativo' }, { titulo: 'Tempo de resposta', o: 'milissegundos de resposta da API' },
        { titulo: 'Preço que mudou', o: 'preço do produto em reais' }, { titulo: 'Exemplos na base de dados', o: 'exemplos na base de treino' },
      ],
      gerar(c, r) {
        const a = r.int(2, 9) * 100, b = a + r.int(1, 9) * 30, d = a - r.int(1, 5) * 30;
        const saida = (x, y) => linhas(`Diferença: ${y - x}`, `Variação: ${y >= x ? '+' : ''}${((y - x) / x * 100).fixo(1)}%`);
        return {
          titulo: c.titulo,
          enunciado: `Leia o valor antigo e o valor novo de: ${c.o}. São dois inteiros. Mostre a diferença e a variação em porcentagem com 1 casa, **sempre com o sinal** (\`+\` ou \`-\`).`,
          dica: 'Variação = (novo - antigo) / **antigo** × 100. O formato `{x:+.1f}` mostra o sinal.',
          exemplos: [{ entrada: [a, b], saida: saida(a, b) }, { entrada: [a, d], saida: saida(a, d) }],
          solucao: linhas(`antigo = int(input('Valor antigo: '))`, `novo = int(input('Valor novo: '))`, `diferenca = novo - antigo`, `print(f'Diferença: {diferenca}')`, `print(f'Variação: {diferenca / antigo * 100:+.1f}%')`),
        };
      },
    },
    {
      id: 'm-arredondar-cima', nivel: 3, topicos: ['modulos', 'operadores'], requer: ['input', 'tipos', 'formatacao', 'operadores', 'modulos'],
      cenarios: [
        { titulo: 'Latas de tinta', coisa: 'm² de parede', emb: 'latas' }, { titulo: 'Ônibus da excursão', coisa: 'pessoas', emb: 'ônibus' },
        { titulo: 'Discos para o backup', coisa: 'GB de dados', emb: 'discos' }, { titulo: 'Servidores para o pico', coisa: 'acessos por segundo', emb: 'servidores' },
      ],
      gerar(c, r) {
        const cabe = r.um([18, 25, 45, 60, 120]), preco = r.int(20, 90), a = cabe * r.int(2, 8) + r.int(1, cabe - 1), b = cabe * r.int(2, 6);
        const saida = x => linhas(`Quantidade: ${Math.ceil(x / cabe)} ${c.emb}`, `Custo: R$ ${(Math.ceil(x / cabe) * preco).fixo(2)}`, `Uso: ${(x / (Math.ceil(x / cabe) * cabe) * 100).fixo(1)}%`);
        return {
          titulo: c.titulo,
          enunciado: `Cada unidade atende ${cabe} ${c.coisa} e custa R$ ${preco}.00. Não dá para comprar meia unidade. Leia a necessidade (inteiro) e mostre quantas unidades comprar, o custo e a porcentagem de uso do total comprado.`,
          dica: '`ceil`, do módulo `math`, arredonda para cima. Uso = necessidade ÷ capacidade comprada × 100.',
          exemplos: [{ entrada: [a], saida: saida(a) }, { entrada: [b], saida: saida(b) }],
          solucao: linhas('from math import ceil', `precisa = int(input('${c.coisa}: '))`, `unidades = ceil(precisa / ${cabe})`, `print(f'Quantidade: {unidades} ${c.emb}')`, `print(f'Custo: R$ {unidades * ${preco}:.2f}')`, `print(f'Uso: {precisa / (unidades * ${cabe}) * 100:.1f}%')`),
        };
      },
    },

    /* ---------- strings ---------- */
    {
      id: 'm-procurar', nivel: 2, topicos: ['strings'], requer: ['input', 'formatacao', 'strings'],
      cenarios: [
        { titulo: 'Procurando erros no log', alvo: 'erro', frases: ['Erro no banco: erro de conexão', 'tudo certo por aqui'] },
        { titulo: 'Menções à IA', alvo: 'ia', frases: ['IA é o assunto do dia', 'prefiro café'] },
        { titulo: 'Emoji de texto', alvo: ':)', frases: ['adorei :) muito bom :)', 'não gostei'] },
        { titulo: 'Palavra-chave do artigo', alvo: 'python', frases: ['Python é ótimo e python é simples', 'curso de java'] },
        { titulo: 'Hashtags no post', alvo: '#', frases: ['#ia #dados vamos juntos', 'sem marcas hoje'] },
      ],
      gerar(c) {
        const saida = f => { const t = f.toLowerCase(); return linhas(`Aparece: ${t.includes(c.alvo) ? 'True' : 'False'}`, `Vezes: ${t.split(c.alvo).length - 1}`, `Posição: ${t.indexOf(c.alvo)}`); };
        return {
          titulo: c.titulo,
          enunciado: `Leia uma frase e procure por \`${c.alvo}\`, sem diferenciar maiúsculas de minúsculas. Mostre se aparece (\`True\` ou \`False\`), quantas vezes e a posição da primeira vez. Se não aparecer, a posição é -1.`,
          dica: 'Passe tudo para minúsculas antes. Depois: `in`, `count` e `find`.',
          exemplos: c.frases.map(f => ({ entrada: [f], saida: saida(f) })),
          solucao: linhas("frase = input('Frase: ').lower()", `alvo = '${c.alvo}'`, "print(f'Aparece: {alvo in frase}')", "print(f'Vezes: {frase.count(alvo)}')", "print(f'Posição: {frase.find(alvo)}')"),
        };
      },
    },
    {
      id: 'm-campos', nivel: 3, topicos: ['strings'], requer: ['input', 'formatacao', 'strings'],
      cenarios: [
        { titulo: 'Linha de CSV', sep: ';', nomes: ['Nome', 'Cidade', 'Idade'], dados: [['ana', 'recife', '30'], ['LEO', 'Natal', '22']] },
        { titulo: 'Linha de log', sep: ' | ', nomes: ['Hora', 'Nível', 'Mensagem'], dados: [['10:42', 'erro', 'sem conexão'], ['08:15', 'info', 'modelo pronto']] },
        { titulo: 'Código de produto', sep: '-', nomes: ['Categoria', 'Cor', 'Número'], dados: [['tec', 'preto', '0042'], ['mou', 'branco', '0310']] },
        { titulo: 'Caminho de pasta', sep: '/', nomes: ['Disco', 'Pasta', 'Arquivo'], dados: [['dados', 'treino', 'fotos.zip'], ['home', 'modelos', 'v1.bin']] },
      ],
      gerar(c) {
        const saida = d => linhas(`${c.nomes[2]}: ${d[2]}`, `${c.nomes[0]}: ${d[0].toUpperCase()}`, `${c.nomes[1]}: ${d[1][0].toUpperCase() + d[1].slice(1).toLowerCase()}`);
        return {
          titulo: c.titulo,
          enunciado: `Leia um texto com três partes separadas por \`${c.sep}\`: ${c.nomes.join(', ')}. Mostre primeiro a **terceira** parte como está, depois a primeira em maiúsculas e por fim a segunda só com a inicial maiúscula.`,
          dica: `\`texto.split('${c.sep}')\` devolve as três partes. Pegue cada uma pela posição.`,
          exemplos: c.dados.map(d => ({ entrada: [d.join(c.sep)], saida: saida(d) })),
          solucao: linhas(`partes = input('Texto: ').split('${c.sep}')`, `print(f'${c.nomes[2]}: {partes[2]}')`, `print(f'${c.nomes[0]}: {partes[0].upper()}')`, `print(f'${c.nomes[1]}: {partes[1].capitalize()}')`),
        };
      },
    },
    {
      id: 'm-codigo', nivel: 3, topicos: ['strings'], requer: ['input', 'formatacao', 'strings'],
      cenarios: [
        { titulo: 'Gerador de usuário', rot: 'Usuário' }, { titulo: 'Gerador de cupom', rot: 'Cupom' },
        { titulo: 'Etiqueta de patrimônio', rot: 'Etiqueta' }, { titulo: 'Identificador de experimento', rot: 'Experimento' },
      ],
      gerar(c, r) {
        const n = r.int(2, 4), sep = r.um(['-', '_', '.']), num = r.int(1000, 9999), nomes = r.varios(['modelo visual', 'teclado mecânico', 'maria fernanda', 'dados brutos', 'rede neural', 'curso online'], 2);
        const ini = `${'as ' + n + ' primeiras letras da primeira palavra'}`;
        const saida = (t, x) => `${c.rot}: ${t.split(' ')[0].slice(0, n).toUpperCase()}${sep}${t.split(' ').at(-1).slice(-2)}${sep}${String(x).split('').reverse().join('')}`;
        return {
          titulo: c.titulo,
          enunciado: `Leia um texto de duas palavras e um número. Monte um código com: ${ini} em maiúsculas, \`${sep}\`, as 2 **últimas** letras da última palavra, \`${sep}\` e o número de trás para frente.`,
          dica: 'Você não precisa converter o número: fatiar funciona melhor com ele como texto. `[-2:]` pega os 2 últimos caracteres.',
          exemplos: [{ entrada: [nomes[0], num], saida: saida(nomes[0], num) }, { entrada: [nomes[1], 120], saida: saida(nomes[1], 120) }],
          solucao: linhas("palavras = input('Texto: ').split()", "numero = input('Número: ')", `inicio = palavras[0][:${n}].upper()`, 'fim = palavras[-1][-2:]', `print(f'${c.rot}: {inicio}${sep}{fim}${sep}{numero[::-1]}')`),
        };
      },
    },

    /* ---------- condições ---------- */
    {
      id: 'm-limite', nivel: 2, topicos: ['condicoes', 'operadores'], requer: ['input', 'tipos', 'formatacao', 'operadores', 'condicoes'],
      cenarios: [
        { titulo: 'Bagagem no aeroporto', o: 'peso da mala', un: 'kg', lim: [20, 23, 32] }, { titulo: 'Pacote de internet', o: 'consumo do mês', un: 'GB', lim: [50, 100, 200] },
        { titulo: 'Memória da placa de vídeo', o: 'tamanho do modelo', un: 'GB', lim: [8, 16, 24] }, { titulo: 'Tempo de uma tarefa', o: 'tempo gasto', un: 'min', lim: [30, 45, 60] },
      ],
      gerar(c, r) {
        const lim = r.um(c.lim), multa = r.int(3, 15), a = lim + r.int(2, 12), b = lim - r.int(1, 7);
        const saida = x => x > lim ? linhas(`Passou ${x - lim} ${c.un}`, `Multa: R$ ${((x - lim) * multa).fixo(2)}`) : `Dentro do limite, sobram ${lim - x} ${c.un}`;
        return {
          titulo: c.titulo,
          enunciado: `O limite é de ${lim} ${c.un} e cada ${c.un} a mais custa R$ ${multa}.00. Leia o ${c.o} (inteiro). Se passou, mostre quanto passou e a multa. Se não passou, mostre quanto ainda sobra.`,
          dica: 'Exatamente no limite ainda não é multa. Teste esse caso.',
          exemplos: [{ entrada: [a], saida: saida(a) }, { entrada: [b], saida: saida(b) }, { entrada: [lim], saida: saida(lim) }],
          solucao: linhas(`valor = int(input('${c.o}: '))`, `if valor > ${lim}:`, `    excesso = valor - ${lim}`, `    print(f'Passou {excesso} ${c.un}')`, `    print(f'Multa: R$ {excesso * ${multa}:.2f}')`, 'else:', `    print(f'Dentro do limite, sobram {${lim} - valor} ${c.un}')`),
        };
      },
    },
    {
      id: 'm-duas-regras', nivel: 3, topicos: ['condicoes'], requer: ['input', 'tipos', 'condicoes'],
      cenarios: [
        { titulo: 'Aprovação na disciplina', a: 'nota', b: 'frequência (%)', la: [6, 7], lb: [70, 75], sim: 'Aprovado', nao: 'Reprovado' },
        { titulo: 'Modelo pronto para uso?', a: 'acurácia (%)', b: 'respostas por segundo', la: [85, 90], lb: [10, 20], sim: 'Publicar', nao: 'Voltar para treino' },
        { titulo: 'Entrada no brinquedo', a: 'idade', b: 'altura (cm)', la: [10, 12], lb: [130, 140], sim: 'Pode entrar', nao: 'Não pode entrar' },
        { titulo: 'Bolsa de estudos', a: 'nota na prova', b: 'horas de projeto', la: [80, 85], lb: [20, 40], sim: 'Bolsa concedida', nao: 'Bolsa negada' },
      ],
      gerar(c, r) {
        const la = r.um(c.la), lb = r.um(c.lb);
        const saida = (x, y) => { const n = (x >= la) + (y >= lb); return linhas(n === 2 ? c.sim : c.nao, `Regras cumpridas: ${n} de 2`); };
        const casos = [[la, lb], [la + 1, lb - 5], [la - 2, lb - 1]];
        return {
          titulo: c.titulo,
          enunciado: `Leia dois inteiros: ${c.a} e ${c.b}. Só mostre \`${c.sim}\` se o primeiro for **${la} ou mais** e o segundo for **${lb} ou mais**. Caso contrário, mostre \`${c.nao}\`. Depois diga quantas das 2 regras foram cumpridas.`,
          dica: 'Use `and` na decisão. Para a contagem, some 1 em dois `if` separados.',
          exemplos: casos.map(([x, y]) => ({ entrada: [x, y], saida: saida(x, y) })),
          solucao: linhas(`a = int(input('${c.a}: '))`, `b = int(input('${c.b}: '))`, 'regras = 0', `if a >= ${la}:`, '    regras = regras + 1', `if b >= ${lb}:`, '    regras = regras + 1', `if a >= ${la} and b >= ${lb}:`, `    print('${c.sim}')`, 'else:', `    print('${c.nao}')`, "print('Regras cumpridas:', regras, 'de 2')"),
        };
      },
    },
    {
      id: 'm-faixas', nivel: 2, topicos: ['elif'], requer: ['input', 'tipos', 'condicoes', 'elif'],
      cenarios: [
        { titulo: 'Nível da bateria', o: 'bateria (%)', nomes: ['Crítica', 'Baixa', 'Boa', 'Cheia'], base: 15, passo: 30 },
        { titulo: 'Temperatura do processador', o: 'temperatura', nomes: ['Fria', 'Normal', 'Quente', 'Perigosa'], base: 35, passo: 20 },
        { titulo: 'Velocidade da resposta', o: 'tempo em ms', nomes: ['Instantânea', 'Rápida', 'Lenta', 'Muito lenta'], base: 100, passo: 400 },
        { titulo: 'Tamanho da base de dados', o: 'milhares de exemplos', nomes: ['Minúscula', 'Pequena', 'Média', 'Grande'], base: 5, passo: 45 },
      ],
      gerar(c, r) {
        const l1 = c.base + r.int(0, 5), l2 = l1 + c.passo, l3 = l2 + c.passo;
        const saida = x => c.nomes[x < l1 ? 0 : x < l2 ? 1 : x < l3 ? 2 : 3];
        return {
          titulo: c.titulo,
          enunciado: `Leia um inteiro: ${c.o}. Classifique assim:\n- abaixo de ${l1}: \`${c.nomes[0]}\`\n- de ${l1} até abaixo de ${l2}: \`${c.nomes[1]}\`\n- de ${l2} até abaixo de ${l3}: \`${c.nomes[2]}\`\n- ${l3} ou mais: \`${c.nomes[3]}\``,
          dica: 'Comece pela menor faixa com `<`. Cada `elif` já sabe que os testes de cima falharam.',
          exemplos: [l1, l1 - 1, l2 + 1, l3].map(x => ({ entrada: [x], saida: saida(x) })),
          solucao: linhas("valor = int(input('Valor: '))", `if valor < ${l1}:`, `    print('${c.nomes[0]}')`, `elif valor < ${l2}:`, `    print('${c.nomes[1]}')`, `elif valor < ${l3}:`, `    print('${c.nomes[2]}')`, 'else:', `    print('${c.nomes[3]}')`),
        };
      },
    },
    {
      id: 'm-progressivo', nivel: 4, topicos: ['elif', 'operadores'], requer: ['input', 'tipos', 'formatacao', 'operadores', 'condicoes', 'elif'],
      cenarios: [
        { titulo: 'Conta de água por faixa', un: 'm³' }, { titulo: 'Plano de IA por faixa', un: 'mil tokens' },
        { titulo: 'Impressão por faixa', un: 'páginas' }, { titulo: 'Armazenamento por faixa', un: 'GB' },
      ],
      gerar(c, r) {
        const l1 = r.um([10, 20, 50]), l2 = l1 * 3, p1 = r.int(5, 8), p2 = p1 - 2, p3 = p1 - 3;
        const conta = x => x <= l1 ? x * p1 : x <= l2 ? l1 * p1 + (x - l1) * p2 : l1 * p1 + (l2 - l1) * p2 + (x - l2) * p3;
        return {
          titulo: c.titulo,
          enunciado: `O preço muda por faixa, e **cada parte paga o preço da sua faixa**:\n- os primeiros ${l1} ${c.un}: R$ ${p1}.00 cada\n- o que passar de ${l1} até ${l2}: R$ ${p2}.00 cada\n- o que passar de ${l2}: R$ ${p3}.00 cada\n\nLeia o consumo (inteiro) e mostre o total com 2 casas.`,
          dica: `Quem gastou ${l1 + 1} paga ${l1} no primeiro preço e só 1 no segundo. Calcule as faixas cheias antes.`,
          exemplos: [l1 - 2, l1 + 5, l2 + 10].map(x => ({ entrada: [x], saida: `Total: R$ ${conta(x).fixo(2)}` })),
          solucao: linhas("consumo = int(input('Consumo: '))", `if consumo <= ${l1}:`, `    total = consumo * ${p1}`, `elif consumo <= ${l2}:`, `    total = ${l1} * ${p1} + (consumo - ${l1}) * ${p2}`, 'else:', `    total = ${l1} * ${p1} + ${l2 - l1} * ${p2} + (consumo - ${l2}) * ${p3}`, "print(f'Total: R$ {total:.2f}')"),
        };
      },
    },

    /* ---------- for ---------- */
    {
      id: 'm-multiplos', nivel: 2, topicos: ['for', 'condicoes'], requer: ['input', 'tipos', 'formatacao', 'operadores', 'condicoes', 'for'],
      cenarios: [
        { titulo: 'Soma dos múltiplos', regra: (i, k) => i % k === 0, texto: k => `são múltiplos de ${k}`, py: k => `i % ${k} == 0` },
        { titulo: 'Só os que não dividem', regra: (i, k) => i % k !== 0, texto: k => `**não** são múltiplos de ${k}`, py: k => `i % ${k} != 0` },
        { titulo: 'Números com final escolhido', regra: (i, k) => i % 10 === k, texto: k => `terminam em ${k}`, py: k => `i % 10 == ${k}` },
        { titulo: 'Ímpares múltiplos', regra: (i, k) => i % 2 === 1 && i % k === 0, texto: k => `são ímpares **e** múltiplos de ${k}`, py: k => `i % 2 == 1 and i % ${k} == 0` },
      ],
      gerar(c, r) {
        const k = r.um([3, 5, 7, 9]), a = r.int(20, 40), b = r.int(60, 200);
        const saida = n => { const v = []; for (let i = 1; i <= n; i++) if (c.regra(i, k)) v.push(i); return linhas(`Quantidade: ${v.length}`, `Soma: ${soma(v)}`); };
        return {
          titulo: c.titulo,
          enunciado: `Leia \`n\` e olhe os números de 1 até \`n\` (com o \`n\` incluído). Mostre quantos ${c.texto(k)} e a soma deles.`,
          dica: 'Você precisa de um contador e de um acumulador, os dois começando em 0 antes do laço.',
          exemplos: [{ entrada: [a], saida: saida(a) }, { entrada: [b], saida: saida(b) }],
          solucao: linhas("n = int(input('n: '))", 'quantidade = 0', 'soma = 0', 'for i in range(1, n + 1):', `    if ${c.py(k)}:`, '        quantidade += 1', '        soma += i', "print(f'Quantidade: {quantidade}')", "print(f'Soma: {soma}')"),
        };
      },
    },
    {
      id: 'm-leituras', nivel: 2, topicos: ['for', 'condicoes'], requer: ['input', 'tipos', 'formatacao', 'operadores', 'condicoes', 'for'],
      cenarios: [
        { titulo: 'Sensor de temperatura', o: 'temperatura', min: 15, max: 40, lim: 30 }, { titulo: 'Passos da semana', o: 'passos do dia', min: 2000, max: 12000, lim: 8000 },
        { titulo: 'Tempo das respostas', o: 'tempo em ms', min: 50, max: 900, lim: 500 }, { titulo: 'Vendas por dia', o: 'vendas do dia', min: 0, max: 60, lim: 25 },
        { titulo: 'Minutos de foco', o: 'minutos de foco', min: 0, max: 120, lim: 50 },
      ],
      gerar(c, r) {
        const n = r.int(4, 6), gera = () => Array.from({ length: n }, () => r.int(c.min, c.max));
        const saida = v => linhas(`Acima de ${c.lim}: ${v.filter(x => x > c.lim).length}`, `Menor: ${Math.min(...v)}`, `Média: ${(soma(v) / n).fixo(1)}`);
        const a = gera(), b = gera();
        return {
          titulo: c.titulo,
          enunciado: `Leia ${n} inteiros (${c.o}), **sem guardar em lista**. Mostre quantos ficaram acima de ${c.lim}, qual foi o menor e a média com 1 casa.`,
          dica: 'Para achar o menor, comece com o primeiro valor lido: `if i == 0 or valor < menor`.',
          exemplos: [{ entrada: a, saida: saida(a) }, { entrada: b, saida: saida(b) }],
          solucao: linhas('acima = 0', 'soma = 0', 'menor = 0', `for i in range(${n}):`, `    valor = int(input('${c.o}: '))`, '    soma += valor', `    if valor > ${c.lim}:`, '        acima += 1', '    if i == 0 or valor < menor:', '        menor = valor', `print(f'Acima de ${c.lim}: {acima}')`, "print(f'Menor: {menor}')", `print(f'Média: {soma / ${n}:.1f}')`),
        };
      },
    },
    {
      id: 'm-crescimento', nivel: 3, topicos: ['for', 'formatacao'], requer: ['input', 'tipos', 'formatacao', 'operadores', 'for'],
      cenarios: [
        { titulo: 'Usuários por mês', o: 'usuários', p: 'Mês' }, { titulo: 'Bactérias por hora', o: 'bactérias', p: 'Hora' },
        { titulo: 'Poupança por mês', o: 'reais', p: 'Mês' }, { titulo: 'Base de dados por semana', o: 'exemplos', p: 'Semana' },
      ],
      gerar(c, r) {
        const taxa = r.um([5, 10, 20, 25]), extra = r.int(1, 9) * 10, a = r.int(1, 9) * 100;
        const saida = (v, n) => { const l = []; let x = v; for (let i = 1; i <= n; i++) { x = x * (1 + taxa / 100) + extra; l.push(`${c.p} ${i}: ${x.fixo(1)}`); } return l.join('\n'); };
        return {
          titulo: c.titulo,
          enunciado: `Leia a quantidade inicial de ${c.o} e o número de períodos. A cada período a quantidade cresce ${taxa}% e **depois** recebe mais ${extra}. Mostre o valor ao fim de cada período com 1 casa.`,
          dica: `Crescer ${taxa}% é multiplicar por ${1 + taxa / 100}. A soma do extra vem depois.`,
          exemplos: [{ entrada: [a, 3], saida: saida(a, 3) }, { entrada: [a * 2, 4], saida: saida(a * 2, 4) }],
          solucao: linhas("valor = float(input('Quantidade inicial: '))", "n = int(input('Períodos: '))", 'for i in range(1, n + 1):', `    valor = valor * (1 + ${taxa} / 100) + ${extra}`, `    print(f'${c.p} {i}: {valor:.1f}')`),
        };
      },
    },
    {
      id: 'm-caracteres', nivel: 3, topicos: ['for', 'strings'], requer: ['input', 'formatacao', 'strings', 'condicoes', 'elif', 'for'],
      cenarios: [
        { titulo: 'Letras e dígitos', a: 'Letras', b: 'Dígitos', ta: 'letra.isalpha()', tb: 'letra.isnumeric()', fa: x => /\p{L}/u.test(x), fb: x => /\d/.test(x), ex: ['abc123!', 'Sala 42-B'] },
        { titulo: 'Maiúsculas e minúsculas', a: 'Maiúsculas', b: 'Minúsculas', ta: 'letra.isupper()', tb: 'letra.islower()', fa: x => /\p{Lu}/u.test(x), fb: x => /\p{Ll}/u.test(x), ex: ['Python E IA', 'GPT mini 4'] },
        { titulo: 'Espaços e pontuação', a: 'Espaços', b: 'Pontuação', ta: "letra == ' '", tb: "letra in '.,!?;:'", fa: x => x === ' ', fb: x => '.,!?;:'.includes(x), ex: ['Oi, tudo bem?', 'Calma. Respira. Vai!'] },
        { titulo: 'Vogais e dígitos', a: 'Vogais', b: 'Dígitos', ta: "letra in 'aeiouAEIOU'", tb: 'letra.isnumeric()', fa: x => 'aeiouAEIOU'.includes(x), fb: x => /\d/.test(x), ex: ['Aula 17', 'Modelo v2 de 2026'] },
      ],
      gerar(c) {
        const saida = t => { let a = 0, b = 0, o = 0; for (const x of t) c.fa(x) ? a++ : c.fb(x) ? b++ : o++; return linhas(`${c.a}: ${a}`, `${c.b}: ${b}`, `Outros: ${o}`); };
        return {
          titulo: c.titulo,
          enunciado: `Leia um texto e conte, caractere por caractere, quantos são de cada tipo: ${c.a.toLowerCase()}, ${c.b.toLowerCase()} e outros.`,
          dica: `Percorra com \`for letra in texto\`. Os testes podem ser \`${c.ta}\` e \`${c.tb}\`.`,
          exemplos: c.ex.map(t => ({ entrada: [t], saida: saida(t) })),
          solucao: linhas("texto = input('Texto: ')", 'a = 0', 'b = 0', 'outros = 0', 'for letra in texto:', `    if ${c.ta}:`, '        a += 1', `    elif ${c.tb}:`, '        b += 1', '    else:', '        outros += 1', `print(f'${c.a}: {a}')`, `print(f'${c.b}: {b}')`, "print(f'Outros: {outros}')"),
        };
      },
    },
    {
      id: 'm-desenho', nivel: 3, topicos: ['for', 'strings'], requer: ['input', 'tipos', 'operadores', 'strings', 'for'],
      cenarios: [
        { titulo: 'Triângulo de pé', linha: (i, n, s) => s.repeat(i), py: s => `'${s}' * i` },
        { titulo: 'Triângulo de cabeça para baixo', linha: (i, n, s) => s.repeat(n - i + 1), py: s => `'${s}' * (n - i + 1)` },
        { titulo: 'Triângulo encostado à direita', linha: (i, n, s) => ' '.repeat(n - i) + s.repeat(i), py: s => `' ' * (n - i) + '${s}' * i` },
        { titulo: 'Diagonal', linha: (i, n, s) => ' '.repeat(i - 1) + s, py: s => `' ' * (i - 1) + '${s}'` },
        { titulo: 'Setas que crescem', linha: (i, n, s) => s.repeat(i) + '>', py: s => `'${s}' * i + '>'` },
      ],
      gerar(c, r) {
        const s = r.um(['*', '#', '@', '=', 'o']);
        const saida = n => Array.from({ length: n }, (_, i) => c.linha(i + 1, n, s)).join('\n');
        return {
          titulo: c.titulo,
          enunciado: `Leia a altura e faça o desenho com \`${s}\`, usando um único \`for\`. Com altura 4 fica assim:\n\`\`\`\n${saida(4)}\n\`\`\``,
          dica: 'Escreva no papel quantos espaços e quantos sinais existem nas linhas 1, 2 e 3. Depois ache a conta que liga isso ao `i`.',
          exemplos: [3, 5].map(n => ({ entrada: [n], saida: saida(n) })),
          solucao: linhas("n = int(input('Altura: '))", 'for i in range(1, n + 1):', `    print(${c.py(s)})`),
        };
      },
    },

    /* ---------- while e break ---------- */
    {
      id: 'm-ate-meta', nivel: 3, topicos: ['while', 'operadores'], requer: ['input', 'tipos', 'formatacao', 'operadores', 'while'],
      cenarios: [
        { titulo: 'Guardando para o computador', o: 'reais guardados', p: 'meses' }, { titulo: 'Seguidores do projeto', o: 'seguidores', p: 'semanas' },
        { titulo: 'Horas de estudo acumuladas', o: 'horas', p: 'semanas' }, { titulo: 'Frases coletadas', o: 'frases', p: 'dias' },
      ],
      gerar(c, r) {
        const inicio = r.int(1, 9) * 10, ganho = r.int(2, 9) * 5, mais = r.int(1, 5);
        const conta = meta => { let x = inicio, g = ganho, n = 0; while (x < meta) { x += g; g += mais; n++; } return linhas(`Tempo: ${n} ${c.p}`, `Total: ${x} ${c.o}`); };
        return {
          titulo: c.titulo,
          enunciado: `Você começa com ${inicio} ${c.o}. No primeiro período ganha ${ganho}, e a cada período seguinte ganha **${mais} a mais** que no anterior. Leia a meta e mostre em quantos períodos você chega nela (ou passa) e o total nesse momento.`,
          dica: 'São três variáveis mudando dentro do laço: o total, o ganho e o contador. A ordem em que elas mudam importa.',
          exemplos: [inicio + 100, inicio + 450].map(m => ({ entrada: [m], saida: conta(m) })),
          solucao: linhas("meta = int(input('Meta: '))", `total = ${inicio}`, `ganho = ${ganho}`, 'tempo = 0', 'while total < meta:', '    total += ganho', `    ganho += ${mais}`, '    tempo += 1', `print(f'Tempo: {tempo} ${c.p}')`, `print(f'Total: {total} ${c.o}')`),
        };
      },
    },
    {
      id: 'm-validar', nivel: 2, topicos: ['while', 'condicoes'], requer: ['input', 'tipos', 'formatacao', 'condicoes', 'while'],
      cenarios: [
        { titulo: 'Idade válida', o: 'idade', min: 0, max: 120 }, { titulo: 'Porcentagem válida', o: 'porcentagem', min: 0, max: 100 },
        { titulo: 'Andar do prédio', o: 'andar', min: 1, max: 18 }, { titulo: 'Tamanho do lote', o: 'tamanho do lote', min: 8, max: 256 },
      ],
      gerar(c, r) {
        const ok = r.int(c.min, c.max), ruim = [c.max + r.int(1, 50), c.min - r.int(1, 9)];
        return {
          titulo: c.titulo,
          enunciado: `Peça um inteiro (${c.o}) entre ${c.min} e ${c.max}, com os dois incluídos. Enquanto for inválido, diga \`Muito alto\` ou \`Muito baixo\` e peça de novo. No fim, mostre o valor aceito e quantas tentativas foram feitas.`,
          dica: 'A primeira leitura fica antes do `while` e já conta como uma tentativa.',
          exemplos: [{ entrada: [...ruim, ok], saida: linhas('Muito alto', 'Muito baixo', `Aceito: ${ok}`, 'Tentativas: 3') }, { entrada: [c.max], saida: linhas(`Aceito: ${c.max}`, 'Tentativas: 1') }],
          solucao: linhas(`valor = int(input('${c.o}: '))`, 'tentativas = 1', `while valor < ${c.min} or valor > ${c.max}:`, `    if valor > ${c.max}:`, "        print('Muito alto')", '    else:', "        print('Muito baixo')", `    valor = int(input('${c.o}: '))`, '    tentativas += 1', "print(f'Aceito: {valor}')", "print(f'Tentativas: {tentativas}')"),
        };
      },
    },
    {
      id: 'm-ate-parar', nivel: 3, topicos: ['break', 'while', 'condicoes'], requer: ['input', 'tipos', 'formatacao', 'operadores', 'condicoes', 'while', 'break'],
      cenarios: [
        { titulo: 'Gastos do dia', o: 'gasto' }, { titulo: 'Duração dos vídeos', o: 'minutos do vídeo' },
        { titulo: 'Tamanho dos arquivos', o: 'tamanho em MB' }, { titulo: 'Tokens por pergunta', o: 'tokens' },
      ],
      gerar(c, r) {
        const fim = r.um([0, -1, 999]), a = Array.from({ length: r.int(3, 5) }, () => r.int(5, 200));
        const saida = v => v.length ? linhas(`Quantidade: ${v.length}`, `Maior: ${Math.max(...v)}`, `Média: ${(soma(v) / v.length).fixo(2)}`) : 'Nenhum valor';
        return {
          titulo: c.titulo,
          enunciado: `Leia vários inteiros (${c.o}) até a pessoa digitar \`${fim}\`, que só serve para parar e **não entra nas contas**. Mostre a quantidade, o maior e a média com 2 casas. Se nada foi digitado antes de parar, mostre \`Nenhum valor\`.`,
          dica: 'Faça o teste de parada logo depois de ler. E evite a divisão por zero no final.',
          exemplos: [{ entrada: [...a, fim], saida: saida(a) }, { entrada: [fim], saida: saida([]) }],
          solucao: linhas('quantidade = 0', 'soma = 0', 'maior = 0', 'while True:', `    valor = int(input('${c.o} (${fim} para parar): '))`, `    if valor == ${fim}:`, '        break', '    quantidade += 1', '    soma += valor', '    if valor > maior:', '        maior = valor', 'if quantidade == 0:', "    print('Nenhum valor')", 'else:', "    print(f'Quantidade: {quantidade}')", "    print(f'Maior: {maior}')", "    print(f'Média: {soma / quantidade:.2f}')"),
        };
      },
    },
    {
      id: 'm-capacidade', nivel: 3, topicos: ['break', 'while'], requer: ['input', 'tipos', 'formatacao', 'operadores', 'condicoes', 'while', 'break'],
      cenarios: [
        { titulo: 'Carga do elevador', o: 'peso da pessoa', un: 'kg', cap: 300, min: 50, max: 95 }, { titulo: 'Memória da GPU', o: 'memória do modelo', un: 'GB', cap: 24, min: 3, max: 9 },
        { titulo: 'Playlist do treino', o: 'minutos da música', un: 'min', cap: 20, min: 3, max: 7 }, { titulo: 'Mochila da viagem', o: 'peso do item', un: 'kg', cap: 12, min: 1, max: 5 },
      ],
      gerar(c, r) {
        const gera = () => { const v = []; let t = 0; while (t <= c.cap) { const x = r.int(c.min, c.max); v.push(x); t += x; } return v; };
        const saida = v => { const dentro = v.slice(0, -1); return linhas(`Não cabe: ${v.at(-1)} ${c.un}`, `Entraram: ${dentro.length}`, `Total: ${soma(dentro)} de ${c.cap} ${c.un}`); };
        const a = gera(), b = gera();
        return {
          titulo: c.titulo,
          enunciado: `A capacidade é de ${c.cap} ${c.un}. Vá lendo inteiros (${c.o}) e somando. Quando um item **não couber**, avise, não some e pare. Mostre quantos entraram e o total.`,
          dica: 'Teste `total + item > capacidade` antes de somar.',
          exemplos: [{ entrada: a, saida: saida(a) }, { entrada: b, saida: saida(b) }],
          solucao: linhas('total = 0', 'entraram = 0', 'while True:', `    item = int(input('${c.o}: '))`, `    if total + item > ${c.cap}:`, `        print(f'Não cabe: {item} ${c.un}')`, '        break', '    total += item', '    entraram += 1', "print(f'Entraram: {entraram}')", `print(f'Total: {total} de ${c.cap} ${c.un}')`),
        };
      },
    },

    /* ---------- tuplas e listas ---------- */
    {
      id: 'm-busca-tupla', nivel: 3, topicos: ['tuplas', 'for'], requer: ['input', 'formatacao', 'condicoes', 'for', 'tuplas', 'strings'],
      cenarios: [
        { titulo: 'Preço na cantina', chave: 'Produto', valor: 'Preço', itens: ['suco', 'pastel', 'bolo', 'café'] },
        { titulo: 'Tamanho dos modelos', chave: 'Modelo', valor: 'Tamanho', itens: ['mini', 'medio', 'grande', 'visual'] },
        { titulo: 'Sala de cada curso', chave: 'Curso', valor: 'Sala', itens: ['python', 'dados', 'redes', 'ia'] },
        { titulo: 'Estoque da loja', chave: 'Item', valor: 'Quantidade', itens: ['mouse', 'cabo', 'tela', 'fone'] },
      ],
      gerar(c, r) {
        const pares = c.itens.map(x => [x, r.int(2, 90)]), tupla = '(' + pares.map(([k, v]) => `('${k}', ${v})`).join(', ') + ')', alvo = r.um(pares);
        return {
          titulo: c.titulo,
          enunciado: `Copie esta tupla para o seu programa:\n\`\`\`\ntabela = ${tupla}\n\`\`\`\nLeia um nome, sem diferenciar maiúsculas, e mostre o valor dele. Se não existir, mostre \`Não encontrado\`.`,
          dica: "Comece com `achou = 'Não encontrado'` e troque o valor quando encontrar o par certo no laço.",
          exemplos: [{ entrada: [alvo[0].toUpperCase()], saida: `${c.valor}: ${alvo[1]}` }, { entrada: ['xyz'], saida: `${c.valor}: Não encontrado` }],
          solucao: linhas(`tabela = ${tupla}`, `procurado = input('${c.chave}: ').lower()`, "achou = 'Não encontrado'", 'for nome, valor in tabela:', '    if nome == procurado:', '        achou = valor', `print(f'${c.valor}: {achou}')`),
        };
      },
    },
    {
      id: 'm-posicao', nivel: 3, topicos: ['tuplas', 'listas'], requer: ['input', 'tipos', 'formatacao', 'operadores', 'for', 'tuplas', 'listas'],
      cenarios: [
        { titulo: 'Melhor mês de vendas', nomes: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun'], o: 'vendas do mês' },
        { titulo: 'Dia mais produtivo', nomes: ['seg', 'ter', 'qua', 'qui', 'sex'], o: 'minutos de estudo' },
        { titulo: 'Modelo mais rápido do teste', nomes: ['A1', 'B2', 'C3', 'D4'], o: 'respostas por minuto' },
        { titulo: 'Corredor da frente', nomes: ['Nina', 'Otto', 'Iara', 'Gil', 'Rui'], o: 'metros percorridos' },
      ],
      gerar(c, r) {
        const valores = () => { const s = new Set(); while (s.size < c.nomes.length) s.add(r.int(10, 99)); return [...s]; };
        const saida = v => { const M = Math.max(...v), m = Math.min(...v); return linhas(`Maior: ${c.nomes[v.indexOf(M)]} (${M})`, `Menor: ${c.nomes[v.indexOf(m)]} (${m})`, `Distância: ${M - m}`); };
        const a = valores(), b = valores(), nomes = '(' + c.nomes.map(x => `'${x}'`).join(', ') + ')';
        return {
          titulo: c.titulo,
          enunciado: `Guarde os nomes em uma tupla: \`${nomes}\`. Leia um inteiro (${c.o}) para cada nome e guarde em uma lista. Mostre o nome e o valor do maior e do menor, e a distância entre eles. Não há empates.`,
          dica: '`valores.index(max(valores))` dá a posição do maior. A mesma posição serve na tupla de nomes.',
          exemplos: [{ entrada: a, saida: saida(a) }, { entrada: b, saida: saida(b) }],
          solucao: linhas(`nomes = ${nomes}`, 'valores = []', 'for nome in nomes:', "    valores.append(int(input(f'{nome}: ')))", 'maior = max(valores)', 'menor = min(valores)', "print(f'Maior: {nomes[valores.index(maior)]} ({maior})')", "print(f'Menor: {nomes[valores.index(menor)]} ({menor})')", "print(f'Distância: {maior - menor}')"),
        };
      },
    },
    {
      id: 'm-separar', nivel: 2, topicos: ['listas', 'for', 'condicoes'], requer: ['input', 'tipos', 'formatacao', 'operadores', 'condicoes', 'for', 'listas', 'strings'],
      cenarios: [
        { titulo: 'Pares de um lado, ímpares do outro', a: 'Pares', b: 'Ímpares', f: x => x % 2 === 0, py: 'n % 2 == 0' },
        { titulo: 'Lucros e prejuízos', a: 'Lucros', b: 'Prejuízos', f: x => x >= 0, py: 'n >= 0', neg: true },
        { titulo: 'Passou no teste?', a: 'Passou', b: 'Não passou', f: x => x >= 60, py: 'n >= 60' },
        { titulo: 'Múltiplos de três', a: 'Múltiplos', b: 'Outros', f: x => x % 3 === 0, py: 'n % 3 == 0' },
      ],
      gerar(c, r) {
        const gera = () => Array.from({ length: r.int(5, 7) }, () => r.int(c.neg ? -50 : 1, 99)), a = gera(), b = gera();
        const saida = v => linhas(`${c.a}: ${listaPy(v.filter(c.f))}`, `${c.b}: ${listaPy(v.filter(x => !c.f(x)))}`, `Soma do primeiro grupo: ${soma(v.filter(c.f))}`);
        return {
          titulo: c.titulo,
          enunciado: `Leia vários inteiros em **uma linha só**, separados por espaço. Separe em duas listas: \`${c.a}\` e \`${c.b}\`${c.py === 'n >= 60' ? ' (passa quem tem 60 ou mais)' : c.neg ? ' (zero conta como lucro)' : ''}, mantendo a ordem. Mostre as duas e a soma da primeira.`,
          dica: '`input().split()` devolve textos. Converta cada um com `int` antes de testar.',
          exemplos: [{ entrada: [a.join(' ')], saida: saida(a) }, { entrada: [b.join(' ')], saida: saida(b) }],
          solucao: linhas('grupo1 = []', 'grupo2 = []', "for parte in input('Números: ').split():", '    n = int(parte)', `    if ${c.py}:`, '        grupo1.append(n)', '    else:', '        grupo2.append(n)', `print(f'${c.a}: {grupo1}')`, `print(f'${c.b}: {grupo2}')`, "print(f'Soma do primeiro grupo: {sum(grupo1)}')"),
        };
      },
    },
    {
      id: 'm-sem-repetir', nivel: 3, topicos: ['listas', 'strings', 'for'], requer: ['elif', 'input', 'formatacao', 'strings', 'condicoes', 'for', 'listas'],
      cenarios: [
        { titulo: 'Tags do artigo', itens: ['ia', 'python', 'dados', 'web', 'sql'] }, { titulo: 'Convidados da festa', itens: ['ana', 'leo', 'nina', 'rui', 'gil'] },
        { titulo: 'Ingredientes da receita', itens: ['ovo', 'leite', 'farinha', 'sal', 'cacau'] }, { titulo: 'Rótulos da base de dados', itens: ['gato', 'cão', 'ave', 'peixe', 'boi'] },
      ],
      gerar(c, r) {
        const gera = () => Array.from({ length: 8 }, () => { const x = r.um(c.itens); return r.int(0, 1) ? x : x.toUpperCase(); });
        const saida = v => { const u = [], rep = []; for (const x of v.map(y => y.toLowerCase())) { if (!u.includes(x)) u.push(x); else if (!rep.includes(x)) rep.push(x); } return linhas(`Únicos: ${listaPy(u)}`, `Repetidos: ${listaPy(rep)}`); };
        const a = gera(), b = r.varios(c.itens, 3);
        return {
          titulo: c.titulo,
          enunciado: 'Leia várias palavras em uma linha, separadas por vírgula. Passe para minúsculas e mostre a lista **sem repetição**, na ordem em que apareceram. Mostre também quais se repetiram, cada uma uma vez só.',
          dica: 'Use duas listas. Se a palavra já está na primeira, ela é candidata à segunda.',
          exemplos: [{ entrada: [a.join(',')], saida: saida(a) }, { entrada: [b.join(',')], saida: saida(b) }],
          solucao: linhas('unicos = []', 'repetidos = []', "for item in input('Itens: ').lower().split(','):", '    if item not in unicos:', '        unicos.append(item)', '    elif item not in repetidos:', '        repetidos.append(item)', "print(f'Únicos: {unicos}')", "print(f'Repetidos: {repetidos}')"),
        };
      },
    },
    {
      id: 'm-vizinhos', nivel: 4, topicos: ['listas', 'for'], requer: ['condicoes', 'input', 'tipos', 'formatacao', 'operadores', 'strings', 'for', 'listas'],
      cenarios: [
        { titulo: 'Saltos no preço', o: 'preços' }, { titulo: 'Mudança no erro do treino', o: 'erros por época' },
        { titulo: 'Variação da temperatura', o: 'temperaturas' }, { titulo: 'Ganho de seguidores', o: 'totais de seguidores' },
      ],
      gerar(c, r) {
        const gera = () => Array.from({ length: r.int(5, 7) }, () => r.int(10, 99)), a = gera(), b = gera();
        const saida = v => { const d = v.slice(1).map((x, i) => x - v[i]); return linhas(`Diferenças: ${listaPy(d)}`, `Maior subida: ${Math.max(...d)}`, `Vezes que caiu: ${d.filter(x => x < 0).length}`); };
        return {
          titulo: c.titulo,
          enunciado: `Leia uma sequência de inteiros (${c.o}) em uma linha, separados por espaço. Mostre a lista com a diferença de cada valor para o **anterior**, a maior dessas diferenças e quantas vezes o valor caiu.`,
          dica: 'Com 5 valores existem 4 diferenças. Comece o `range` em 1 e compare `v[i]` com `v[i - 1]`.',
          exemplos: [{ entrada: [a.join(' ')], saida: saida(a) }, { entrada: [b.join(' ')], saida: saida(b) }],
          solucao: linhas('v = []', "for parte in input('Valores: ').split():", '    v.append(int(parte))', 'diferencas = []', 'caiu = 0', 'for i in range(1, len(v)):', '    diferenca = v[i] - v[i - 1]', '    diferencas.append(diferenca)', '    if diferenca < 0:', '        caiu += 1', "print(f'Diferenças: {diferencas}')", "print(f'Maior subida: {max(diferencas)}')", "print(f'Vezes que caiu: {caiu}')"),
        };
      },
    },
    {
      id: 'm-acumulado', nivel: 3, topicos: ['listas', 'for'], requer: ['input', 'tipos', 'formatacao', 'strings', 'for', 'listas'],
      cenarios: [
        { titulo: 'Saldo depois de cada dia', o: 'movimentações do dia', neg: true }, { titulo: 'Horas de estudo somadas', o: 'horas por semana' },
        { titulo: 'Quilômetros da viagem', o: 'trechos em km' }, { titulo: 'Dados coletados no total', o: 'exemplos coletados por dia' },
      ],
      gerar(c, r) {
        const gera = () => Array.from({ length: r.int(4, 6) }, () => r.int(c.neg ? -30 : 1, 50)), a = gera(), b = gera();
        const saida = v => { let t = 0; const l = v.map(x => t += x); return linhas(`Acumulado: ${listaPy(l)}`, `Ponto mais alto: ${Math.max(...l)}`); };
        return {
          titulo: c.titulo,
          enunciado: `Leia inteiros em uma linha, separados por espaço (${c.o}). Mostre a lista do total **acumulado** depois de cada um e o ponto mais alto que o total atingiu.`,
          dica: 'A cada volta, some ao total e guarde o total atual em uma lista nova.',
          exemplos: [{ entrada: [a.join(' ')], saida: saida(a) }, { entrada: [b.join(' ')], saida: saida(b) }],
          solucao: linhas('total = 0', 'acumulado = []', "for parte in input('Valores: ').split():", '    total += int(parte)', '    acumulado.append(total)', "print(f'Acumulado: {acumulado}')", "print(f'Ponto mais alto: {max(acumulado)}')"),
        };
      },
    },
    {
      id: 'm-rotacao', nivel: 4, topicos: ['listas', 'operadores'], requer: ['input', 'tipos', 'operadores', 'strings', 'listas'],
      cenarios: [
        { titulo: 'Escala de plantão', itens: ['ana', 'leo', 'nina', 'rui', 'gil'] }, { titulo: 'Rodízio de tarefas', itens: ['limpar', 'cozinhar', 'comprar', 'lavar'] },
        { titulo: 'Playlist circular', itens: ['rock', 'samba', 'jazz', 'pop', 'forró'] }, { titulo: 'Fila de servidores', itens: ['s1', 's2', 's3', 's4', 's5', 's6'] },
      ],
      gerar(c, r) {
        const gira = k => { const n = c.itens.length, p = k % n; return listaPy([...c.itens.slice(p), ...c.itens.slice(0, p)]); };
        const k1 = r.int(1, c.itens.length - 1), k2 = c.itens.length + r.int(1, 3);
        return {
          titulo: c.titulo,
          enunciado: `Leia nomes em uma linha, separados por espaço, e um número \`k\`. Mostre a lista depois de girar \`k\` posições: os \`k\` primeiros vão para o fim, na mesma ordem. O \`k\` pode ser **maior** que a lista.`,
          dica: 'Girar 7 vezes uma lista de 5 é igual a girar 2. Qual operador dá isso? Depois junte duas fatias.',
          exemplos: [{ entrada: [c.itens.join(' '), k1], saida: gira(k1) }, { entrada: [c.itens.join(' '), k2], saida: gira(k2) }],
          solucao: linhas("lista = input('Itens: ').split()", "k = int(input('k: ')) % len(lista)", 'print(lista[k:] + lista[:k])'),
        };
      },
    },

    /* ---------- temas da Trilha IA e POO ---------- */
    {
      id: 'm-funcao-filtro', nivel: 3, topicos: ['funcoes', 'listas'], requer: ['operadores', 'condicoes', 'for', 'listas', 'funcoes'],
      cenarios: [
        { titulo: 'Função que filtra preços', nome: 'baratos' }, { titulo: 'Função que filtra notas', nome: 'abaixo_da_nota' },
        { titulo: 'Função que filtra tempos', nome: 'rapidos' }, { titulo: 'Função que filtra erros', nome: 'aceitaveis' },
      ],
      gerar(c, r) {
        const v = Array.from({ length: 6 }, () => r.int(5, 99)), padrao = r.int(3, 7) * 10, outro = padrao - 15, f = l => listaPy(v.filter(x => x <= l));
        return {
          titulo: c.titulo,
          enunciado: `Crie \`${c.nome}(valores, limite=${padrao})\` que devolve uma **lista nova** só com os valores menores ou iguais ao limite. A lista original não pode mudar.`,
          dica: 'Crie uma lista vazia dentro da função e use `return` depois do laço, não dentro dele.',
          exemplos: [{ codigo: `print(${c.nome}(${listaPy(v)}))`, saida: f(padrao) }, { codigo: `print(${c.nome}(${listaPy(v)}, ${outro}))`, saida: f(outro) }],
          solucao: linhas(`def ${c.nome}(valores, limite=${padrao}):`, '    resultado = []', '    for valor in valores:', '        if valor <= limite:', '            resultado.append(valor)', '    return resultado'),
        };
      },
    },
    {
      id: 'm-votacao', nivel: 3, topicos: ['dicionarios', 'for'], requer: ['tuplas', 'operadores', 'input', 'formatacao', 'strings', 'condicoes', 'for', 'dicionarios'],
      cenarios: [
        { titulo: 'Votação do nome do robô', itens: ['bip', 'zeca', 'luna'] }, { titulo: 'Linguagem preferida', itens: ['python', 'java', 'go'] },
        { titulo: 'Votação por maioria de modelos', itens: ['gato', 'cão', 'ave'] }, { titulo: 'Sabor do sorvete', itens: ['uva', 'coco', 'açaí'] },
      ],
      gerar(c, r) {
        const monta = () => { const [x, y, z] = r.varios(c.itens, 3); return r.varios([x, x, x, x, y, y, z], 7); };
        const saida = v => { const m = new Map(); v.forEach(x => m.set(x, (m.get(x) || 0) + 1)); const [g, n] = [...m].sort((a, b) => b[1] - a[1])[0]; return linhas(...[...m].map(([k, q]) => `${k}: ${q}`), `Vencedor: ${g} com ${(n / v.length * 100).fixo(1)}%`); };
        const a = monta(), b = monta();
        return {
          titulo: c.titulo,
          enunciado: 'Leia os votos em uma linha, separados por espaço. Conte com um dicionário e mostre cada opção com seus votos, na ordem em que apareceram. Depois mostre o vencedor e a porcentagem dele com 1 casa. Não há empate.',
          dica: '`votos.get(nome, 0) + 1` conta. `max(votos, key=votos.get)` dá a chave com o maior valor.',
          exemplos: [{ entrada: [a.join(' ')], saida: saida(a) }, { entrada: [b.join(' ')], saida: saida(b) }],
          solucao: linhas("lista = input('Votos: ').split()", 'votos = {}', 'for nome in lista:', '    votos[nome] = votos.get(nome, 0) + 1', 'for nome, quantidade in votos.items():', "    print(f'{nome}: {quantidade}')", 'vencedor = max(votos, key=votos.get)', "print(f'Vencedor: {vencedor} com {votos[vencedor] / len(lista) * 100:.1f}%')"),
        };
      },
    },
    {
      id: 'm-classe-estoque', nivel: 3, topicos: ['classes', 'condicoes'], requer: ['formatacao', 'operadores', 'condicoes', 'classes'],
      cenarios: [
        { titulo: 'Classe Bateria', classe: 'Bateria', tirar: 'usar', por: 'carregar', un: '%' }, { titulo: 'Classe Ingressos', classe: 'Ingressos', tirar: 'vender', por: 'devolver', un: ' lugares' },
        { titulo: 'Classe Memoria', classe: 'Memoria', tirar: 'alocar', por: 'liberar', un: ' MB' }, { titulo: 'Classe Tanque', classe: 'Tanque', tirar: 'gastar', por: 'encher', un: ' litros' },
      ],
      gerar(c, r) {
        const max = 100, a = r.int(30, 60), b = r.int(61, 90), d = r.int(5, 25); let x = max - a; const l = [`Restam ${x}${c.un}`, 'Não é possível', `Restam ${x = Math.min(max, x + d)}${c.un}`, `Restam ${max}${c.un}`];
        return {
          titulo: c.titulo,
          enunciado: `Crie a classe \`${c.classe}\`, que começa com o atributo \`nivel\` em ${max}, que também é o máximo. \`${c.tirar}(n)\` desconta, mas se não houver o bastante mostra \`Não é possível\` e não muda nada. \`${c.por}(n)\` soma, sem nunca passar de ${max}. Quando o nível muda, os dois mostram \`Restam N${c.un}\`.`,
          dica: '`min(100, valor)` impede que passe do máximo. Um método pode chamar outro com `self.`',
          exemplos: [{ codigo: linhas(`x = ${c.classe}()`, `x.${c.tirar}(${a})`, `x.${c.tirar}(${b + 10})`, `x.${c.por}(${d})`, `x.${c.por}(500)`), saida: l.join('\n') }],
          solucao: linhas(`class ${c.classe}:`, '    def __init__(self):', `        self.nivel = ${max}`, '', '    def mostrar(self):', `        print(f'Restam {self.nivel}${c.un}')`, '', `    def ${c.tirar}(self, n):`, '        if n > self.nivel:', "            print('Não é possível')", '        else:', '            self.nivel -= n', '            self.mostrar()', '', `    def ${c.por}(self, n):`, `        self.nivel = min(${max}, self.nivel + n)`, '        self.mostrar()'),
        };
      },
    },
  ];
})();
