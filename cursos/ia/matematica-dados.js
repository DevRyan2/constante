/* =====================================================================
   EXERCÍCIOS DE MATEMÁTICA, NUMPY E PANDAS
   ---------------------------------------------------------------------
   Os de matemática usam só o Python, para você ver a conta por dentro.
   ===================================================================== */
Catalogo.exercicios.ia.push(
  {
    id: 'somar-e-esticar-vetores', nivel: 2, tipo: 'criar',
    titulo: `Somar e esticar vetores`,
    topicos: ['vetores', 'comprehensions'], requer: ['vetores', 'comprehensions', 'funcoes', 'listas', 'operadores'],
    enunciado: `Um vetor é só uma lista de números. Escreva três funções:
- \`somar(a, b)\` soma posição com posição;
- \`esticar(v, n)\` multiplica todos por \`n\`;
- \`media(vetores)\` devolve a média, posição por posição, de uma lista de vetores.

Essa média é usada na prática: é um jeito simples de resumir vários textos em um embedding só.`,
    dica: `\`zip(a, b)\` junta as posições. Para a média, \`zip(*vetores)\` junta a primeira posição de todos, depois a segunda, e assim por diante.`,
    exemplos: [
      { codigo: `print(somar([1, 2], [10, 20]))
print(esticar([1, -2, 3], 2))
print(media([[0, 4], [2, 0], [4, 2]]))`, saida: `[11, 22]
[2, -4, 6]
[2.0, 2.0]` },
      { codigo: `print(media([[5, 5]]))
print(somar([], []))`, saida: `[5.0, 5.0]
[]` },
    ],
    solucao: `def somar(a, b):
    return [x + y for x, y in zip(a, b)]


def esticar(v, n):
    return [x * n for x in v]


def media(vetores):
    return [sum(posicao) / len(vetores) for posicao in zip(*vetores)]`,
  },
  {
    id: 'matriz-vezes-vetor', nivel: 3, tipo: 'criar',
    titulo: `Matriz vezes vetor`,
    topicos: ['vetores', 'listas'], requer: ['vetores', 'listas', 'comprehensions', 'funcoes', 'for'],
    enunciado: `Uma camada de rede neural é, quase toda, esta conta. Uma **matriz** é uma lista de linhas. Escreva \`multiplicar(matriz, vetor)\`: cada linha vezes o vetor dá um número do resultado.

Para uma linha: multiplique posição com posição e some tudo. Se o tamanho da linha for diferente do tamanho do vetor, dê \`ValueError('tamanhos diferentes')\`.`,
    dica: `Faça primeiro uma função para uma linha só. Depois, chame essa função para cada linha.`,
    exemplos: [
      { codigo: `pesos = [[1, 0, 2], [0, 3, 1]]
print(multiplicar(pesos, [5, 1, 2]))`, saida: `[9, 5]` },
      { codigo: `print(multiplicar([[2, 0], [0, 2]], [3, 4]))
try:
    multiplicar([[1, 2, 3]], [1, 2])
except ValueError as erro:
    print(erro)`, saida: `[6, 8]
tamanhos diferentes` },
    ],
    solucao: `def ponto(a, b):
    if len(a) != len(b):
        raise ValueError('tamanhos diferentes')
    return sum(x * y for x, y in zip(a, b))


def multiplicar(matriz, vetor):
    return [ponto(linha, vetor) for linha in matriz]`,
  },
  {
    id: 'distancia-ou-direcao', nivel: 3, tipo: 'criar',
    titulo: `Distância ou direção?`,
    topicos: ['cosseno', 'vetores'], requer: ['cosseno', 'vetores', 'funcoes', 'modulos', 'formatacao'],
    enunciado: `Há duas formas de comparar vetores. A **distância** olha o quanto eles estão longe. O **cosseno** olha se apontam para o mesmo lado, e ignora o tamanho.

Escreva \`distancia(a, b)\` e \`cosseno(a, b)\`, as duas com 2 casas. Depois compare um texto curto com um texto longo sobre o mesmo assunto, e veja por que a busca por sentido costuma usar o cosseno.`,
    dica: `Distância: raiz da soma de \`(x - y) ** 2\`. Cosseno: a soma de \`x * y\` dividida pelo tamanho de cada um. \`math.hypot(*a)\` já dá o tamanho.`,
    exemplos: [
      { codigo: `# [vezes que fala de python, vezes que fala de futebol]
curto, longo, outro = [2, 0], [40, 2], [0, 3]
print('curto e longo: distância', distancia(curto, longo), 'cosseno', cosseno(curto, longo))
print('curto e outro: distância', distancia(curto, outro), 'cosseno', cosseno(curto, outro))`, saida: `curto e longo: distância 38.05 cosseno 1.0
curto e outro: distância 3.61 cosseno 0.0` },
      { codigo: `print(cosseno([1, 2], [2, 4]), cosseno([1, 0], [-1, 0]))
print(distancia([1, 1], [1, 1]))`, saida: `1.0 -1.0
0.0` },
    ],
    solucao: `import math


def distancia(a, b):
    return round(math.sqrt(sum((x - y) ** 2 for x, y in zip(a, b))), 2)


def cosseno(a, b):
    produto = sum(x * y for x, y in zip(a, b))
    return round(produto / (math.hypot(*a) * math.hypot(*b)), 2)`,
  },
  {
    id: 'media-mediana-e-desvio', nivel: 3, tipo: 'criar',
    titulo: `Média, mediana e desvio`,
    topicos: ['estatistica', 'funcoes'], requer: ['estatistica', 'funcoes', 'listas', 'operadores', 'condicoes', 'modulos'],
    enunciado: `Sem usar bibliotecas de estatística, escreva:
- \`media(v)\`;
- \`mediana(v)\`, o valor do meio com a lista em ordem. Com quantidade par, é a média dos dois do meio;
- \`desvio(v)\`, o quanto os valores se afastam da média: a raiz da média dos quadrados das diferenças, com 2 casas.`,
    dica: `\`sorted(v)\` devolve uma cópia em ordem, sem mexer na original. A posição do meio é \`len(v) // 2\`.`,
    exemplos: [
      { codigo: `salarios = [2, 3, 3, 4, 48]
print('média', media(salarios))
print('mediana', mediana(salarios))
print('desvio', desvio(salarios))`, saida: `média 12.0
mediana 3
desvio 18.01` },
      { codigo: `print(mediana([4, 1, 3, 2]))
print(desvio([5, 5, 5]))
print(desvio([2, 4, 4, 4, 5, 5, 7, 9]))`, saida: `2.5
0.0
2.0` },
    ],
    solucao: `import math


def media(v):
    return sum(v) / len(v)


def mediana(v):
    ordem, meio = sorted(v), len(v) // 2
    if len(v) % 2:
        return ordem[meio]
    return (ordem[meio - 1] + ordem[meio]) / 2


def desvio(v):
    centro = media(v)
    return round(math.sqrt(media([(x - centro) ** 2 for x in v])), 2)`,
  },
  {
    id: 'valor-fora-da-curva', nivel: 3, tipo: 'criar',
    titulo: `Valor fora da curva`,
    topicos: ['estatistica', 'listas'], requer: ['estatistica', 'listas', 'comprehensions', 'funcoes', 'modulos', 'condicoes'],
    enunciado: `Antes de treinar ou medir qualquer coisa, procure valores estranhos. Uma regra simples: está fora da curva quem fica a mais de 2 desvios da média.

Escreva \`estranhos(valores)\`, que devolve esses valores na ordem em que aparecem. Agora pode usar \`statistics.mean\` e \`statistics.pstdev\`. Se todos forem iguais, devolva uma lista vazia.`,
    dica: `A distância até a média é \`abs(valor - media)\`. Com todos iguais, o desvio é zero e nenhuma distância é maior que zero: não precisa de um caso especial.`,
    exemplos: [
      { codigo: `tempos = [1.1, 0.9, 1.0, 1.2, 0.8, 1.0, 9.5, 1.1]
print(estranhos(tempos))`, saida: `[9.5]` },
      { codigo: `print(estranhos([7, 7, 7]))
print(estranhos([1, 2, 3, 4, 5]))`, saida: `[]
[]` },
    ],
    solucao: `import statistics


def estranhos(valores):
    media, desvio = statistics.mean(valores), statistics.pstdev(valores)
    return [valor for valor in valores if abs(valor - media) > 2 * desvio]`,
  },
  {
    id: 'o-que-a-media-esconde', nivel: 2, tipo: 'prever',
    titulo: `O que a média esconde`,
    topicos: ['estatistica', 'operadores'], requer: ['estatistica', 'operadores', 'listas', 'funcoes'],
    enunciado: `Leia o código e responda sem rodar: o que aparece na tela?
\`\`\`
import statistics

equipe_a = [5, 5, 5, 5]
equipe_b = [0, 10, 0, 10]
print(statistics.mean(equipe_a) == statistics.mean(equipe_b))
print(statistics.pstdev(equipe_a), statistics.pstdev(equipe_b))
\`\`\``,
    dica: `O desvio mede a distância até a média. Na equipe A, qual é a distância de cada nota?`,
    exemplos: [
      { saida: `True
0.0 5.0` },
    ],
    solucao: `import statistics

equipe_a = [5, 5, 5, 5]
equipe_b = [0, 10, 0, 10]
print(statistics.mean(equipe_a) == statistics.mean(equipe_b))
print(statistics.pstdev(equipe_a), statistics.pstdev(equipe_b))`,
  },
  {
    id: 'chance-de-pelo-menos-uma', nivel: 2, tipo: 'criar',
    titulo: `Chance de pelo menos uma`,
    topicos: ['probabilidade', 'operadores'], requer: ['probabilidade', 'operadores', 'funcoes', 'formatacao'],
    enunciado: `Uma IA acerta 90% das vezes em cada passo. Em uma tarefa de 5 passos, qual é a chance de acertar **todos**? E de errar pelo menos um?

Escreva \`todos_certos(chance, passos)\` e \`algum_erro(chance, passos)\`. As duas recebem a chance entre 0 e 1 e devolvem a porcentagem com 1 casa. É por isso que agentes com muitos passos falham tanto.`,
    dica: `A chance de tudo dar certo é a chance de um passo multiplicada por ela mesma, uma vez por passo. *Pelo menos um erro* é o contrário de *todos certos*.`,
    exemplos: [
      { codigo: `for passos in (1, 5, 20):
    print(f'{passos:>2} passos: {todos_certos(0.9, passos)}% sem erro, {algum_erro(0.9, passos)}% com erro')`, saida: ` 1 passos: 90.0% sem erro, 10.0% com erro
 5 passos: 59.0% sem erro, 41.0% com erro
20 passos: 12.2% sem erro, 87.8% com erro` },
      { codigo: `print(todos_certos(0.99, 10))
print(algum_erro(1, 50))`, saida: `90.4
0` },
    ],
    solucao: `def todos_certos(chance, passos):
    return round(chance ** passos * 100, 1)


def algum_erro(chance, passos):
    return round((1 - chance ** passos) * 100, 1)`,
  },
  {
    id: 'e-spam-ou-nao', nivel: 4, tipo: 'criar',
    titulo: `É spam ou não?`,
    topicos: ['probabilidade', 'dicionarios'], requer: ['probabilidade', 'dicionarios', 'funcoes', 'for', 'condicoes', 'strings'],
    enunciado: `Este é um classificador de verdade, o **Naive Bayes**, em versão curta. A ideia: palavras comuns em spam aumentam a chance de spam.
- \`contar(mensagens)\` devolve um dicionário \`{palavra: em quantas mensagens ela aparece}\`.
- \`nota(texto, contagem, total)\` multiplica, para cada palavra do texto, \`(contagem + 1) / (total + 2)\`. O \`+ 1\` evita que uma palavra nunca vista zere tudo.
- \`classificar(texto)\` compara as duas notas e devolve \`spam\` ou \`normal\`.`,
    dica: `Use \`set(mensagem.lower().split())\`, para não contar duas vezes a mesma palavra na mesma mensagem. Para palavra que não existe: \`contagem.get(palavra, 0)\`.`,
    exemplos: [
      { codigo: `print(contar(SPAM)['dinheiro'])
print(classificar('Ganhe dinheiro'))
print(classificar('mande o convite da reunião'))`, saida: `2
spam
normal` },
      { codigo: `print(classificar('agora'))
print(nota('dinheiro', contar(SPAM), 3))`, saida: `spam
0.6` },
    ],
    solucao: `SPAM = ['ganhe dinheiro agora', 'dinheiro fácil agora', 'clique e ganhe prêmio']
NORMAL = ['reunião agora às dez', 'mande o relatório', 'vamos almoçar hoje']


def contar(mensagens):
    contagem = {}
    for mensagem in mensagens:
        for palavra in set(mensagem.lower().split()):
            contagem[palavra] = contagem.get(palavra, 0) + 1
    return contagem


def nota(texto, contagem, total):
    resultado = 1
    for palavra in texto.lower().split():
        resultado *= (contagem.get(palavra, 0) + 1) / (total + 2)
    return resultado


def classificar(texto):
    spam = nota(texto, contar(SPAM), len(SPAM))
    normal = nota(texto, contar(NORMAL), len(NORMAL))
    return 'spam' if spam > normal else 'normal'`,
  },
  {
    id: 'a-sorte-some-com-mais-testes', nivel: 3, tipo: 'criar',
    titulo: `A sorte some com mais testes`,
    topicos: ['probabilidade', 'modulos'], requer: ['probabilidade', 'modulos', 'funcoes', 'for', 'operadores', 'formatacao'],
    enunciado: `Com poucos testes, um modelo ruim pode parecer bom por sorte. Simule isso: um modelo que acerta 70% das vezes, medido com 10, 100 e 10000 perguntas.

Escreva \`medir(perguntas, sorteio)\`, que devolve a porcentagem de acertos. Cada pergunta é um acerto quando \`sorteio.random() < 0.7\`. Use \`random.Random(1)\`, para o resultado ser igual sempre.`,
    dica: `\`sum(condição for _ in range(n))\` conta quantas vezes a condição foi verdadeira, porque \`True\` vale 1.`,
    exemplos: [
      { codigo: `sorteio = random.Random(1)
for quantidade in (10, 100, 10000):
    print(quantidade, [medir(quantidade, sorteio) for _ in range(4)])`, saida: `10 [70.0, 50.0, 90.0, 90.0]
100 [69.0, 67.0, 72.0, 68.0]
10000 [70.2, 70.0, 69.5, 70.4]` },
    ],
    solucao: `import random


def medir(perguntas, sorteio):
    acertos = sum(sorteio.random() < 0.7 for _ in range(perguntas))
    return round(acertos / perguntas * 100, 1)`,
  },
  {
    id: 'numpy-sem-for', nivel: 3, tipo: 'criar',
    titulo: `NumPy sem for`,
    topicos: ['numpy', 'operadores'], requer: ['numpy', 'venv', 'operadores', 'listas'],
    enunciado: `O NumPy faz a conta na lista inteira de uma vez, sem \`for\`. Em um ambiente virtual, rode \`pip install numpy\`.

Com as notas \`[7.0, 4.5, 9.0, 6.0]\`:
- some 1 ponto a todas, sem passar de 10;
- mostre quantas ficaram com 7 ou mais;
- mostre só as que passaram.

Use \`.tolist()\` para mostrar como lista comum do Python.`,
    dica: `\`np.minimum(notas + 1, 10)\` limita em 10. Uma comparação como \`notas >= 7\` devolve um \`True\` ou \`False\` por posição, e dá para usar isso dentro dos colchetes.`,
    exemplos: [
      { saida: `[8.0, 5.5, 10.0, 7.0]
3
[8.0, 10.0, 7.0]` },
    ],
    solucao: `import numpy as np

notas = np.array([7.0, 4.5, 9.0, 6.0])
novas = np.minimum(notas + 1, 10)
passou = novas >= 7

print(novas.tolist())
print(int(passou.sum()))
print(novas[passou].tolist())`,
  },
  {
    id: 'busca-vetorial-com-numpy', nivel: 4, tipo: 'criar',
    titulo: `Busca vetorial com NumPy`,
    topicos: ['numpy', 'cosseno'], requer: ['numpy', 'cosseno', 'venv', 'funcoes', 'listas', 'tuplas'],
    enunciado: `Com milhares de textos, o \`for\` fica lento. Faça a busca inteira com uma multiplicação de matriz.

Escreva \`buscar(pergunta, base, k)\`. \`base\` é uma matriz com um texto por linha. Devolva os números das \`k\` linhas com maior cosseno, da maior para a menor.`,
    dica: `Divida cada linha pelo tamanho dela: \`np.linalg.norm(base, axis=1, keepdims=True)\`. Depois, \`base @ pergunta\` dá todas as notas de uma vez. O \`np.argsort\` ordena do menor para o maior.`,
    exemplos: [
      { codigo: `base = np.array([[9.0, 1.0], [1.0, 8.0], [5.0, 5.0]])
print(buscar(np.array([0.0, 3.0]), base, 2))
print(buscar(np.array([1.0, 0.0]), base, 3))`, saida: `[1, 2]
[0, 2, 1]` },
    ],
    solucao: `import numpy as np


def buscar(pergunta, base, k):
    base = base / np.linalg.norm(base, axis=1, keepdims=True)
    pergunta = pergunta / np.linalg.norm(pergunta)
    notas = base @ pergunta
    return np.argsort(-notas)[:k].tolist()`,
  },
  {
    id: 'primeira-tabela-com-pandas', nivel: 2, tipo: 'criar',
    titulo: `Primeira tabela com Pandas`,
    topicos: ['pandas', 'dicionarios'], requer: ['pandas', 'venv', 'dicionarios', 'listas'],
    enunciado: `Uma tabela no Pandas se chama **DataFrame**. Rode \`pip install pandas\` em um ambiente virtual e crie a tabela:
\`\`\`
dados = pd.DataFrame({
    'produto': ['fone', 'mouse', 'fone', 'teclado', 'mouse'],
    'cidade': ['Recife', 'Recife', 'Natal', 'Natal', 'Recife'],
    'valor': [150, 80, 140, 200, 90],
})
\`\`\`
Mostre quantas linhas ela tem, a lista de colunas, a soma dos valores e o maior valor. Antes, rode \`print(dados)\` e veja como ela aparece.`,
    dica: `\`len(dados)\` conta as linhas e \`dados['valor']\` pega uma coluna. O \`int(...)\` deixa o número no formato comum do Python.`,
    exemplos: [
      { saida: `5
['produto', 'cidade', 'valor']
660
200` },
    ],
    solucao: `import pandas as pd

dados = pd.DataFrame({
    'produto': ['fone', 'mouse', 'fone', 'teclado', 'mouse'],
    'cidade': ['Recife', 'Recife', 'Natal', 'Natal', 'Recife'],
    'valor': [150, 80, 140, 200, 90],
})

print(len(dados))
print(list(dados.columns))
print(int(dados['valor'].sum()))
print(int(dados['valor'].max()))`,
  },
  {
    id: 'filtrar-linhas-com-pandas', nivel: 3, tipo: 'criar',
    titulo: `Filtrar linhas`,
    topicos: ['pandas', 'condicoes'], requer: ['pandas', 'venv', 'condicoes', 'operadores', 'listas'],
    enunciado: `Com a mesma tabela de vendas:
\`\`\`
dados = pd.DataFrame({
    'produto': ['fone', 'mouse', 'fone', 'teclado', 'mouse'],
    'cidade': ['Recife', 'Recife', 'Natal', 'Natal', 'Recife'],
    'valor': [150, 80, 140, 200, 90],
})
\`\`\`
- mostre os produtos vendidos em Recife por mais de 80;
- crie a coluna \`com_taxa\`, com 10% a mais no valor;
- mostre o produto da venda mais cara.`,
    dica: `Cada condição vai entre parênteses, e o \`&\` junta as duas: \`dados[(...) & (...)]\`. O \`idxmax()\` dá a linha do maior valor, e \`dados.loc[linha, 'produto']\` pega a célula.`,
    exemplos: [
      { saida: `['fone', 'mouse']
[165.0, 88.0, 154.0, 220.0, 99.0]
teclado` },
    ],
    solucao: `import pandas as pd

dados = pd.DataFrame({
    'produto': ['fone', 'mouse', 'fone', 'teclado', 'mouse'],
    'cidade': ['Recife', 'Recife', 'Natal', 'Natal', 'Recife'],
    'valor': [150, 80, 140, 200, 90],
})

caras = dados[(dados['cidade'] == 'Recife') & (dados['valor'] > 80)]
print(caras['produto'].tolist())

dados['com_taxa'] = (dados['valor'] * 1.1).round(2)
print(dados['com_taxa'].tolist())

print(dados.loc[dados['valor'].idxmax(), 'produto'])`,
  },
  {
    id: 'o-filtro-que-da-erro', nivel: 3, tipo: 'corrigir',
    titulo: `O filtro que dá erro`,
    topicos: ['pandas', 'operadores'], requer: ['pandas', 'venv', 'operadores', 'condicoes'],
    enunciado: `Este código para com a mensagem *The truth value of a Series is ambiguous*. Descubra o motivo e corrija:
\`\`\`
import pandas as pd

notas = pd.DataFrame({'nome': ['Ana', 'Beto', 'Caio'], 'nota': [9, 4, 7]})
medias = notas[notas['nota'] >= 5 and notas['nota'] < 9]
print(medias['nome'].tolist())
\`\`\``,
    dica: `O \`and\` quer um único verdadeiro ou falso, e aqui há um por linha. O \`&\` compara linha com linha, mas precisa de parênteses em volta de cada condição.`,
    exemplos: [
      { saida: `['Caio']` },
    ],
    solucao: `import pandas as pd

notas = pd.DataFrame({'nome': ['Ana', 'Beto', 'Caio'], 'nota': [9, 4, 7]})
medias = notas[(notas['nota'] >= 5) & (notas['nota'] < 9)]
print(medias['nome'].tolist())`,
  },
  {
    id: 'limpar-dados-baguncados', nivel: 4, tipo: 'criar',
    titulo: `Limpar dados bagunçados`,
    topicos: ['limpeza', 'pandas'], requer: ['limpeza', 'pandas', 'venv', 'funcoes', 'strings'],
    enunciado: `Dado de verdade vem sujo. Escreva \`limpar(tabela)\`, que devolve uma tabela nova:
- tira espaços e deixa \`nome\` em minúsculas;
- transforma \`idade\` em número. O que não for número vira vazio;
- remove quem ficou sem idade;
- remove nomes repetidos, mantendo o primeiro.

A tabela original não pode mudar.`,
    dica: `Comece com \`tabela.copy()\`. \`pd.to_numeric(coluna, errors='coerce')\` troca o que não é número por vazio. Depois vêm \`dropna(subset=[...])\` e \`drop_duplicates(subset=[...])\`.`,
    exemplos: [
      { saida: `['ana', 'caio']
[31, 25]
5` },
    ],
    solucao: `import pandas as pd


def limpar(tabela):
    nova = tabela.copy()
    nova['nome'] = nova['nome'].str.strip().str.lower()
    nova['idade'] = pd.to_numeric(nova['idade'], errors='coerce')
    nova = nova.dropna(subset=['idade'])
    nova = nova.drop_duplicates(subset=['nome'])
    nova['idade'] = nova['idade'].astype(int)
    return nova


suja = pd.DataFrame({
    'nome': [' Ana', 'ana ', 'Beto', 'CAIO', 'Duda'],
    'idade': ['31', '31', 'não sei', '25', None],
})
limpa = limpar(suja)
print(limpa['nome'].tolist())
print(limpa['idade'].tolist())
print(len(suja))`,
  },
  {
    id: 'ler-um-csv-brasileiro', nivel: 3, tipo: 'criar',
    titulo: `Ler um CSV brasileiro`,
    topicos: ['limpeza', 'arquivos'], requer: ['limpeza', 'pandas', 'venv', 'arquivos'],
    enunciado: `Planilhas em português costumam separar as colunas com \`;\` e os centavos com vírgula. Crie o arquivo e leia com o Pandas, para os preços virarem números:
\`\`\`
with open('precos.csv', 'w', encoding='utf-8') as arquivo:
    arquivo.write('item;preco\\ncafé;12,50\\nleite;5,90\\npão;1.000,00\\n')
\`\`\`
Mostre a lista de itens e a soma dos preços.`,
    dica: `O \`pd.read_csv\` aceita \`sep=';'\`, \`decimal=','\` e \`thousands='.'\`.`,
    exemplos: [
      { saida: `['café', 'leite', 'pão']
1018.4` },
    ],
    solucao: `import pandas as pd

with open('precos.csv', 'w', encoding='utf-8') as arquivo:
    arquivo.write('item;preco\\ncafé;12,50\\nleite;5,90\\npão;1.000,00\\n')

tabela = pd.read_csv('precos.csv', sep=';', decimal=',', thousands='.')
print(tabela['item'].tolist())
print(round(float(tabela['preco'].sum()), 2))`,
  },
  {
    id: 'agrupar-e-resumir', nivel: 4, tipo: 'criar',
    titulo: `Agrupar e resumir`,
    topicos: ['agrupar', 'pandas'], requer: ['agrupar', 'pandas', 'venv', 'dicionarios', 'for', 'formatacao'],
    enunciado: `*Quanto cada cidade vendeu?* Para responder, junte as linhas iguais e faça uma conta em cada grupo. Com a tabela:
\`\`\`
dados = pd.DataFrame({
    'produto': ['fone', 'mouse', 'fone', 'teclado', 'mouse'],
    'cidade': ['Recife', 'Recife', 'Natal', 'Natal', 'Recife'],
    'valor': [150, 80, 140, 200, 90],
})
\`\`\`
- mostre o total de cada cidade como um dicionário;
- mostre o ticket médio de cada produto, do maior para o menor, com 1 casa.`,
    dica: `\`dados.groupby('cidade')['valor'].sum()\` faz a primeira parte, e \`.to_dict()\` transforma em dicionário. Para ordenar: \`.sort_values(ascending=False)\`.`,
    exemplos: [
      { saida: `{'Natal': 340, 'Recife': 320}
teclado: 200.0
fone: 145.0
mouse: 85.0` },
    ],
    solucao: `import pandas as pd

dados = pd.DataFrame({
    'produto': ['fone', 'mouse', 'fone', 'teclado', 'mouse'],
    'cidade': ['Recife', 'Recife', 'Natal', 'Natal', 'Recife'],
    'valor': [150, 80, 140, 200, 90],
})

por_cidade = dados.groupby('cidade')['valor'].sum()
print(por_cidade.to_dict())

medias = dados.groupby('produto')['valor'].mean().sort_values(ascending=False)
for produto, media in medias.items():
    print(f'{produto}: {media:.1f}')`,
  },
  {
    id: 'notas-de-dois-modelos-em-tabela', nivel: 4, tipo: 'criar',
    titulo: `Notas de dois modelos em tabela`,
    topicos: ['agrupar', 'evals'], requer: ['agrupar', 'pandas', 'venv', 'evals', 'for', 'formatacao'],
    enunciado: `Você testou dois modelos e guardou um registro por pergunta:
\`\`\`
testes = pd.DataFrame({
    'modelo': ['A', 'A', 'A', 'A', 'B', 'B', 'B', 'B'],
    'tipo': ['conta', 'conta', 'texto', 'texto', 'conta', 'conta', 'texto', 'texto'],
    'certo': [1, 0, 1, 1, 1, 1, 0, 1],
})
\`\`\`
Mostre a porcentagem de acerto de cada modelo e, depois, a de cada modelo em cada tipo de pergunta. Na média, os dois empatam. E por tipo?`,
    dica: `A média de uma coluna de 0 e 1 já é a proporção de acertos. O \`groupby\` aceita uma lista de colunas, e aí cada chave é uma tupla.`,
    exemplos: [
      { saida: `A: 75%
B: 75%
A em conta: 50%
A em texto: 100%
B em conta: 100%
B em texto: 50%` },
    ],
    solucao: `import pandas as pd

testes = pd.DataFrame({
    'modelo': ['A', 'A', 'A', 'A', 'B', 'B', 'B', 'B'],
    'tipo': ['conta', 'conta', 'texto', 'texto', 'conta', 'conta', 'texto', 'texto'],
    'certo': [1, 0, 1, 1, 1, 1, 0, 1],
})
for modelo, acerto in testes.groupby('modelo')['certo'].mean().items():
    print(f'{modelo}: {acerto * 100:.0f}%')

for (modelo, tipo), acerto in testes.groupby(['modelo', 'tipo'])['certo'].mean().items():
    print(f'{modelo} em {tipo}: {acerto * 100:.0f}%')`,
  },
);
