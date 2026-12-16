/* =====================================================================
   EXERCÍCIOS DE LLMs, RAG E AGENTES, NA ORDEM DAS FASES DO ROADMAP
   ---------------------------------------------------------------------
   A maior parte usa respostas simuladas: roda só com o Python, sem internet.
   Os de tipo "ia" usam modelos que rodam no seu computador. Nenhum gasta dinheiro.
   ===================================================================== */
Catalogo.exercicios.ia.push(
  {
    id: 'contar-tokens-por-alto', nivel: 2, tipo: 'criar',
    titulo: `Contar tokens por alto`,
    topicos: ['contexto', 'strings'], requer: ['contexto', 'strings', 'operadores', 'funcoes', 'condicoes'],
    enunciado: `Um modelo lê pedaços de palavra, os **tokens**. Em português, uma estimativa simples é 1 token para cada 4 caracteres.

Escreva \`tokens(texto)\`, que devolve a estimativa arredondada para cima, e \`cabe(texto, limite)\`, que diz \`cabe\` ou \`passou 3\`, com a quantidade que sobrou.`,
    dica: `Para arredondar para cima só com inteiros, use \`(n + 3) // 4\`.`,
    exemplos: [
      { codigo: `print(tokens('Olá, mundo'))
print(cabe('Olá, mundo', 5))
print(cabe('Explique o que é uma lista em Python', 6))`, saida: `3
cabe
passou 3` },
      { codigo: `print(tokens(''))
print(cabe('a' * 400, 100))
print(cabe('a' * 401, 100))`, saida: `0
cabe
passou 1` },
    ],
    solucao: `def tokens(texto):
    return (len(texto) + 3) // 4


def cabe(texto, limite):
    sobra = tokens(texto) - limite
    if sobra <= 0:
        return 'cabe'
    return f'passou {sobra}'`,
  },
  {
    id: 'a-proxima-palavra', nivel: 3, tipo: 'criar',
    titulo: `A próxima palavra`,
    topicos: ['contexto', 'dicionarios'], requer: ['contexto', 'dicionarios', 'funcoes', 'for', 'strings', 'condicoes'],
    enunciado: `Um LLM escreve uma palavra por vez, sempre escolhendo a continuação mais provável. Faça uma versão minúscula disso.
- \`treinar(texto)\` devolve um dicionário: para cada palavra, quantas vezes cada outra palavra veio logo depois.
- \`completar(modelo, palavra, n)\` continua a frase com até \`n\` palavras, sempre pegando a mais frequente. Se não houver continuação, para.`,
    dica: `\`zip(palavras, palavras[1:])\` junta cada palavra com a seguinte. Para achar a mais frequente: \`max(opcoes, key=opcoes.get)\`.`,
    exemplos: [
      { codigo: `modelo = treinar('o gato come peixe e o gato dorme e o gato come pouco')
print(modelo['gato'])
print(completar(modelo, 'o', 3))`, saida: `{'come': 2, 'dorme': 1}
o gato come peixe` },
      { codigo: `modelo = treinar('eu gosto de python e eu gosto de ia')
print(completar(modelo, 'eu', 3))
print(completar(modelo, 'ia', 5))
print(completar(modelo, 'java', 5))`, saida: `eu gosto de python
ia
java` },
    ],
    solucao: `def treinar(texto):
    palavras = texto.lower().split()
    modelo = {}
    for atual, seguinte in zip(palavras, palavras[1:]):
        contagem = modelo.setdefault(atual, {})
        contagem[seguinte] = contagem.get(seguinte, 0) + 1
    return modelo


def completar(modelo, palavra, n):
    frase = [palavra]
    for _ in range(n):
        opcoes = modelo.get(frase[-1])
        if not opcoes:
            break
        frase.append(max(opcoes, key=opcoes.get))
    return ' '.join(frase)`,
  },
  {
    id: 'temperatura-na-mao', nivel: 4, tipo: 'criar',
    titulo: `Temperatura na mão`,
    topicos: ['contexto', 'listas'], requer: ['contexto', 'listas', 'comprehensions', 'funcoes', 'modulos', 'operadores'],
    enunciado: `A **temperatura** controla o quanto o modelo arrisca. O modelo dá uma nota para cada palavra, e a conta abaixo transforma as notas em chances:
- divida cada nota pela temperatura;
- calcule \`exp\` de cada resultado;
- divida cada um pela soma de todos.

Escreva \`chances(notas, temperatura)\`, que devolve as porcentagens arredondadas para inteiros.`,
    dica: `Use \`math.exp\`. Guarde os valores em uma lista antes de somar, para não fazer a conta duas vezes.`,
    exemplos: [
      { codigo: `notas = [2.0, 1.0, 0.1]
print('normal ', chances(notas, 1))
print('baixa  ', chances(notas, 0.2))
print('alta   ', chances(notas, 5))`, saida: `normal  [66, 24, 10]
baixa   [99, 1, 0]
alta    [40, 33, 27]` },
      { codigo: `print(chances([1, 1], 0.5))
print(chances([3, 0], 1))`, saida: `[50, 50]
[95, 5]` },
    ],
    solucao: `import math


def chances(notas, temperatura):
    pesos = [math.exp(nota / temperatura) for nota in notas]
    total = sum(pesos)
    return [round(peso / total * 100) for peso in pesos]`,
  },
  {
    id: 'montar-a-chamada', nivel: 2, tipo: 'criar',
    titulo: `Montar a chamada`,
    topicos: ['llm', 'dicionarios'], requer: ['llm', 'dicionarios', 'listas', 'funcoes', 'condicoes'],
    enunciado: `Antes de falar com a IA, é preciso montar o pedido. Escreva \`montar(pergunta, sistema='', historico=None)\`, que devolve a lista de mensagens nesta ordem:
- a mensagem de sistema, só se ela existir;
- o histórico, se existir;
- a pergunta, com \`role\` igual a \`user\`.

Cada mensagem é um dicionário com \`role\` e \`content\`. Não altere a lista do histórico que você recebeu.`,
    dica: `Comece com uma lista vazia. Use \`+\` para juntar listas: ele cria uma lista nova, e o \`append\` mexeria na original.`,
    exemplos: [
      { codigo: `for m in montar('E em Python?', 'Responda em uma frase.', [{'role': 'user', 'content': 'O que é lista?'}, {'role': 'assistant', 'content': 'Uma sequência.'}]):
    print(m['role'], '->', m['content'])`, saida: `system -> Responda em uma frase.
user -> O que é lista?
assistant -> Uma sequência.
user -> E em Python?` },
      { codigo: `print(montar('Oi'))
antigas = [{'role': 'user', 'content': 'a'}]
montar('b', historico=antigas)
print(len(antigas))`, saida: `[{'role': 'user', 'content': 'Oi'}]
1` },
    ],
    solucao: `def montar(pergunta, sistema='', historico=None):
    mensagens = []
    if sistema:
        mensagens.append({'role': 'system', 'content': sistema})
    return mensagens + (historico or []) + [{'role': 'user', 'content': pergunta}]`,
  },
  {
    id: 'um-modelo-de-mentira', nivel: 3, tipo: 'criar',
    titulo: `Um modelo de mentira`,
    topicos: ['llm', 'funcoes'], requer: ['llm', 'funcoes', 'dicionarios', 'for', 'strings', 'condicoes'],
    enunciado: `Para testar um programa sem esperar a IA, use uma função que **finge** ser o modelo e devolve o mesmo formato da resposta de verdade.

Escreva \`perguntar_falso(mensagens)\`. Ela olha a última mensagem, em minúsculas:
- se tiver \`preço\`, a resposta é \`Custa R$ 10.\`;
- se tiver \`oi\`, a resposta é \`Olá!\`;
- se não, \`Não sei.\`

O retorno deve ser \`{'message': {'role': 'assistant', 'content': ...}, 'eval_count': ...}\`, com a quantidade de palavras da resposta em \`eval_count\`. É o mesmo formato do Ollama.`,
    dica: `Guarde as respostas em um dicionário e percorra com \`.items()\`. A última mensagem é \`mensagens[-1]['content']\`.`,
    exemplos: [
      { codigo: `dados = perguntar_falso([{'role': 'user', 'content': 'Qual o PREÇO do fone?'}])
print(dados['message']['content'])
print(dados['eval_count'])`, saida: `Custa R$ 10.
3` },
      { codigo: `for texto in ('Oi, tudo bem?', 'Que horas são?'):
    print(perguntar_falso([{'role': 'user', 'content': texto}])['message']['content'])`, saida: `Olá!
Não sei.` },
    ],
    solucao: `RESPOSTAS = {'preço': 'Custa R$ 10.', 'oi': 'Olá!'}


def perguntar_falso(mensagens):
    pergunta = mensagens[-1]['content'].lower()
    texto = 'Não sei.'
    for chave, resposta in RESPOSTAS.items():
        if chave in pergunta:
            texto = resposta
            break
    return {
        'message': {'role': 'assistant', 'content': texto},
        'eval_count': len(texto.split()),
    }`,
  },
  {
    id: 'esperar-e-tentar-outra-vez', nivel: 4, tipo: 'criar',
    titulo: `Esperar e tentar outra vez`,
    topicos: ['llm', 'excecoes'], requer: ['llm', 'excecoes', 'funcoes', 'for', 'operadores', 'formatacao'],
    enunciado: `APIs de IA falham de vez em quando: muita gente usando, internet instável. O certo é esperar um pouco e tentar outra vez, dobrando a espera.

Escreva \`com_tentativas(funcao, maximo, esperar)\`:
- chama \`funcao()\` e devolve o resultado se der certo;
- se der \`ConnectionError\`, chama \`esperar(1)\`, depois \`esperar(2)\`, \`esperar(4)\`...;
- se a última tentativa falhar, deixa o erro subir, sem esperar.

No programa de verdade, \`esperar\` seria \`time.sleep\`. Aqui é um \`print\`, para o teste ser rápido.`,
    dica: `O tempo de espera é \`2 ** tentativa\`. Dentro do \`except\`, um \`raise\` sozinho deixa o erro original subir.`,
    exemplos: [
      { codigo: `print(com_tentativas(api_instavel(2), 4, mostrar))`, saida: `esperando 1s
esperando 2s
resposta` },
      { codigo: `try:
    com_tentativas(api_instavel(9), 3, mostrar)
except ConnectionError as erro:
    print('desisti:', erro)`, saida: `esperando 1s
esperando 2s
desisti: servidor ocupado` },
    ],
    solucao: `def com_tentativas(funcao, maximo, esperar):
    for tentativa in range(maximo):
        try:
            return funcao()
        except ConnectionError:
            if tentativa == maximo - 1:
                raise
            esperar(2 ** tentativa)


# Finge uma API que falha algumas vezes antes de funcionar.
def api_instavel(falhas):
    restantes = [falhas]

    def chamar():
        if restantes[0] > 0:
            restantes[0] -= 1
            raise ConnectionError('servidor ocupado')
        return 'resposta'
    return chamar


def mostrar(segundos):
    print(f'esperando {segundos}s')`,
  },
  {
    id: 'prompt-com-exemplos', nivel: 3, tipo: 'criar',
    titulo: `Prompt com exemplos`,
    topicos: ['prompts', 'listas'], requer: ['prompts', 'listas', 'tuplas', 'for', 'funcoes', 'dicionarios'],
    enunciado: `Mostrar exemplos costuma funcionar melhor do que explicar. Essa técnica se chama **few-shot**: cada exemplo vira uma pergunta e uma resposta já prontas na conversa.

Escreva \`com_exemplos(instrucao, exemplos, texto)\`. \`exemplos\` é uma lista de tuplas \`(entrada, resposta)\`. Devolva a lista de mensagens: a instrução como \`system\`, cada exemplo como um par \`user\` e \`assistant\`, e o texto novo no fim.`,
    dica: `No \`for entrada, resposta in exemplos\`, acrescente duas mensagens por volta.`,
    exemplos: [
      { codigo: `pares = [('Chegou quebrado', 'negativo'), ('Adorei!', 'positivo')]
for m in com_exemplos('Classifique a avaliação.', pares, 'Demorou, mas valeu'):
    print(f"{m['role']:>9}: {m['content']}")`, saida: `   system: Classifique a avaliação.
     user: Chegou quebrado
assistant: negativo
     user: Adorei!
assistant: positivo
     user: Demorou, mas valeu` },
      { codigo: `print(len(com_exemplos('x', [], 'y')))`, saida: `2` },
    ],
    solucao: `def com_exemplos(instrucao, exemplos, texto):
    mensagens = [{'role': 'system', 'content': instrucao}]
    for entrada, resposta in exemplos:
        mensagens.append({'role': 'user', 'content': entrada})
        mensagens.append({'role': 'assistant', 'content': resposta})
    mensagens.append({'role': 'user', 'content': texto})
    return mensagens`,
  },
  {
    id: 'o-json-veio-com-conversa', nivel: 4, tipo: 'criar',
    titulo: `O JSON veio com conversa`,
    topicos: ['saida', 'strings'], requer: ['saida', 'strings', 'arquivos', 'excecoes', 'funcoes', 'condicoes'],
    enunciado: `Você pede só um JSON e o modelo responde *Claro! Aqui está:* antes dele. Escreva \`extrair(resposta)\`, que acha o objeto no meio do texto e devolve um dicionário. Se não houver JSON válido, devolva \`None\`.

Considere que o objeto vai da primeira \`{\` até a última \`}\`.`,
    dica: `\`find('{')\` acha a primeira e \`rfind('}')\` acha a última. O \`json.loads\` dá \`json.JSONDecodeError\` quando o texto não é válido.`,
    exemplos: [
      { codigo: `print(extrair('Claro! Aqui está: {"nome": "Ana", "idade": 30} Precisa de mais algo?'))
print(extrair('Desculpe, não consegui.'))`, saida: `{'nome': 'Ana', 'idade': 30}
None` },
      { codigo: `print(extrair('{"tags": ["ia", "python"], "extra": {"ok": true}}'))
print(extrair('{nome: Ana}'))
print(extrair('} ao contrário {'))`, saida: `{'tags': ['ia', 'python'], 'extra': {'ok': True}}
None
None` },
    ],
    solucao: `import json


def extrair(resposta):
    inicio, fim = resposta.find('{'), resposta.rfind('}')
    if inicio == -1 or fim < inicio:
        return None
    try:
        return json.loads(resposta[inicio:fim + 1])
    except json.JSONDecodeError:
        return None`,
  },
  {
    id: 'resposta-que-aparece-aos-poucos', nivel: 3, tipo: 'ia',
    titulo: `Resposta que aparece aos poucos`,
    topicos: ['llm', 'for'], requer: ['llm', 'ollama', 'http', 'arquivos', 'for', 'funcoes'],
    enunciado: `Os chats mostram o texto enquanto ele é escrito. Isso é **streaming**. No Ollama, com \`stream: True\`, a resposta vem em várias linhas, e cada linha é um JSON com um pedacinho do texto.

Escreva \`conversar(pergunta)\`, que mostra cada pedaço assim que ele chega e, no fim, devolve o texto completo. Use um modelo local, que não custa nada.`,
    dica: `O objeto que o \`urlopen\` devolve pode ser percorrido com \`for linha in resposta\`. Use \`print(pedaco, end='', flush=True)\`.`,
    conferir: [
      `O texto aparece aos poucos, e não de uma vez.`,
      `Sem o \`flush=True\`, o texto pode aparecer em blocos. Teste.`,
      `A primeira palavra demora mais: é o modelo sendo carregado na memória.`,
      `A quantidade de letras no fim bate com o texto mostrado.`,
    ],
    solucao: `import json
import urllib.request

URL = 'http://localhost:11434/api/chat'
MODELO = 'qwen3.5:9b-16k'   # troque por um nome que aparece em: ollama list


def conversar(pergunta):
    corpo = {
        'model': MODELO,
        'messages': [{'role': 'user', 'content': pergunta}],
        'stream': True,
        'think': False,
    }
    pedido = urllib.request.Request(
        URL, json.dumps(corpo).encode(), {'Content-Type': 'application/json'})
    partes = []
    with urllib.request.urlopen(pedido) as resposta:
        for linha in resposta:
            pedaco = json.loads(linha)['message']['content']
            print(pedaco, end='', flush=True)
            partes.append(pedaco)
    print()
    return ''.join(partes)


texto = conversar('Conte em 3 frases como nasceu a linguagem Python.')
print(f'({len(texto)} letras)')`,
  },
  {
    id: 'saida-estruturada-com-pydantic', nivel: 4, tipo: 'ia',
    titulo: `Saída estruturada com Pydantic`,
    topicos: ['saida', 'typehints'], requer: ['saida', 'ollama', 'llm', 'typehints', 'classes', 'venv', 'excecoes'],
    enunciado: `O Pydantic transforma uma classe em formato e ainda confere a resposta. É o jeito mais usado no mercado. Instale em um ambiente virtual:
\`\`\`
pip install pydantic
\`\`\`
Crie a classe \`Evento\` com \`titulo\`, \`data\` e \`pessoas\` (uma lista de textos). Mande o formato para o modelo e transforme a resposta em um objeto \`Evento\`. Use o \`ia.py\` do exercício *Primeira conversa com um LLM*, na mesma pasta.`,
    dica: `\`Evento.model_json_schema()\` gera o formato para o campo \`format\`. \`Evento.model_validate_json(texto)\` lê e confere a resposta.`,
    conferir: [
      `\`evento.pessoas\` é uma lista de verdade, e não um texto.`,
      `O editor sugere os campos quando você digita \`evento.\``,
      `Leia a data. O texto não diz o mês: se apareceu um, o modelo inventou. Formato certo não garante conteúdo certo.`,
      `Troque \`data: str\` por \`data: int\` e rode. O que acontece com a resposta?`,
      `Teste um texto sem nenhum evento. O modelo inventa um? Como você evitaria isso?`,
    ],
    solucao: `from ia import perguntar
from pydantic import BaseModel, ValidationError


class Evento(BaseModel):
    titulo: str
    data: str
    pessoas: list[str]


def extrair(texto):
    dados = perguntar([
        {'role': 'system', 'content': 'Extraia o evento do texto. Responda em português.'},
        {'role': 'user', 'content': texto},
    ], format=Evento.model_json_schema())
    return Evento.model_validate_json(dados['message']['content'])


try:
    evento = extrair('Reunião de projeto com a Bia e o Caio na sexta, dia 12, às 10h.')
    print(evento.titulo)
    print(evento.data)
    for pessoa in evento.pessoas:
        print('-', pessoa)
except ValidationError as erro:
    print('A resposta veio fora do formato:', erro)`,
  },
  {
    id: 'um-indice-de-anotacoes', nivel: 4, tipo: 'criar',
    titulo: `Um índice de anotações`,
    topicos: ['embeddings', 'cosseno'], requer: ['embeddings', 'vetores', 'cosseno', 'classes', 'listas', 'funcoes', 'modulos', 'comprehensions', 'tuplas'],
    enunciado: `Um banco vetorial guarda textos junto com os vetores deles. Faça um em miniatura, com a classe \`Indice\`:
- \`adicionar(texto, vetor)\` guarda o par;
- \`buscar(vetor, k=2)\` devolve os \`k\` textos mais parecidos, como tuplas \`(nota, texto)\`, da maior nota para a menor.

A nota é a similaridade de cosseno, com 2 casas. Aqui os vetores já vêm prontos. No próximo exercício, quem gera é um modelo no seu computador.`,
    dica: `Deixe cada vetor com tamanho 1 ao guardar. Assim, o cosseno vira só a soma das multiplicações. Para ordenar do maior para o menor: \`sorted(pares, reverse=True)\`.`,
    exemplos: [
      { codigo: `indice = Indice()
indice.adicionar('receita de bolo', [9, 1, 0])
indice.adicionar('laço for em Python', [0, 8, 2])
indice.adicionar('listas em Python', [3, 7, 1])
for nota, texto in indice.buscar([0, 10, 1]):
    print(nota, texto)`, saida: `0.99 laço for em Python
0.92 listas em Python` },
      { codigo: `indice = Indice()
indice.adicionar('curto', [1, 1])
indice.adicionar('longo', [100, 100])
print(indice.buscar([2, 2]))
print(indice.buscar([1, 0], k=1))`, saida: `[(1.0, 'longo'), (1.0, 'curto')]
[(0.71, 'longo')]` },
    ],
    solucao: `import math


def normalizar(vetor):
    tamanho = math.sqrt(sum(n * n for n in vetor))
    return [n / tamanho for n in vetor]


class Indice:
    def __init__(self):
        self.itens = []

    def adicionar(self, texto, vetor):
        self.itens.append((texto, normalizar(vetor)))

    def buscar(self, vetor, k=2):
        alvo = normalizar(vetor)
        pares = []
        for texto, guardado in self.itens:
            nota = sum(a * b for a, b in zip(alvo, guardado))
            pares.append((round(nota, 2), texto))
        return sorted(pares, reverse=True)[:k]`,
  },
  {
    id: 'embeddings-no-seu-computador', nivel: 4, tipo: 'ia',
    titulo: `Embeddings no seu computador`,
    topicos: ['embeddings', 'cosseno'], requer: ['embeddings', 'cosseno', 'venv', 'listas', 'for', 'formatacao'],
    enunciado: `Hora de gerar vetores de verdade, de graça e sem enviar nada para a internet. Em um ambiente virtual, instale:
\`\`\`
pip install sentence-transformers
\`\`\`
É um download grande, porque traz o PyTorch junto. Na primeira vez, o modelo também é baixado, com cerca de 460 MB.

Transforme 4 frases em vetores e mostre a nota de cada uma para a pergunta *como repetir um comando?*. Use o modelo \`paraphrase-multilingual-MiniLM-L12-v2\`, que entende português.`,
    dica: `\`modelo.encode(lista)\` devolve um vetor por frase, e \`modelo.similarity(a, b)\` faz a conta do cosseno.`,
    conferir: [
      `Cada vetor tem 384 números.`,
      `As frases sobre \`for\` e \`while\` ficam acima da frase do bolo.`,
      `Nenhuma delas tem a palavra *repetir*: a busca é pelo sentido.`,
      `Desligue a internet e rode de novo. Depois do primeiro download, continua funcionando.`,
    ],
    solucao: `from sentence_transformers import SentenceTransformer

modelo = SentenceTransformer('paraphrase-multilingual-MiniLM-L12-v2')

frases = [
    'O laço for executa o mesmo bloco várias vezes.',
    'Uma lista guarda vários valores em ordem.',
    'O bolo fica no forno por 40 minutos.',
    'O while continua enquanto a condição for verdadeira.',
]
vetores = modelo.encode(frases)
pergunta = modelo.encode(['como repetir um comando?'])

notas = modelo.similarity(pergunta, vetores)[0].tolist()
print('números em cada vetor:', len(vetores[0]))
for nota, frase in sorted(zip(notas, frases), reverse=True):
    print(f'{nota:.2f}  {frase}')`,
  },
  {
    id: 'primeira-colecao-no-chroma', nivel: 4, tipo: 'ia',
    titulo: `Primeira coleção no Chroma`,
    topicos: ['chroma', 'embeddings'], requer: ['chroma', 'embeddings', 'venv', 'listas', 'for', 'formatacao', 'dicionarios'],
    enunciado: `O Chroma guarda os textos, gera os embeddings sozinho e faz a busca. Tudo no seu computador:
\`\`\`
pip install chromadb sentence-transformers
\`\`\`
Crie uma coleção salva na pasta \`banco\`, guarde 4 anotações com a matéria em \`metadatas\` e busque *como repetir um comando?*. Depois, busque só dentro da matéria \`python\`.

O modelo padrão do Chroma foi treinado em inglês. Por isso, escolha o multilíngue na hora de criar a coleção.`,
    dica: `A busca é \`colecao.query(query_texts=[...], n_results=2)\`. Para filtrar, acrescente \`where={'materia': 'python'}\`. Com uma pergunta só, os resultados ficam na posição \`[0]\`.`,
    conferir: [
      `Aparece uma pasta \`banco\`. Rodando de novo, as anotações continuam lá, sem repetir.`,
      `Aqui o número é uma **distância**: quanto menor, mais parecido. É o contrário da nota do cosseno.`,
      `Com o filtro, a frase do bolo nunca aparece.`,
      `Crie outra coleção sem o \`embedding_function\`, com o modelo padrão, e compare as respostas em português.`,
    ],
    solucao: `import chromadb
from chromadb.utils import embedding_functions

gerador = embedding_functions.SentenceTransformerEmbeddingFunction(
    model_name='paraphrase-multilingual-MiniLM-L12-v2', normalize_embeddings=True)
banco = chromadb.PersistentClient(path='banco')
colecao = banco.get_or_create_collection('anotacoes', embedding_function=gerador)

# upsert: cria se não existe e atualiza se já existe
colecao.upsert(
    ids=['n1', 'n2', 'n3', 'n4'],
    documents=[
        'O laço for executa o mesmo bloco várias vezes.',
        'Uma lista guarda vários valores em ordem.',
        'O SELECT busca linhas em uma tabela.',
        'Repita a massa do bolo se ela não crescer.',
    ],
    metadatas=[{'materia': 'python'}, {'materia': 'python'}, {'materia': 'sql'}, {'materia': 'cozinha'}],
)

for filtro in (None, {'materia': 'python'}):
    achados = colecao.query(query_texts=['como repetir um comando?'], n_results=2, where=filtro)
    print('filtro:', filtro)
    for distancia, texto in zip(achados['distances'][0], achados['documents'][0]):
        print(f'  {distancia:.2f}  {texto}')`,
  },
  {
    id: 'nao-indexe-duas-vezes', nivel: 4, tipo: 'criar',
    titulo: `Não indexe duas vezes`,
    topicos: ['chroma', 'dicionarios'], requer: ['chroma', 'dicionarios', 'funcoes', 'for', 'modulos', 'strings', 'condicoes'],
    enunciado: `Gerar embeddings demora. Se um arquivo não mudou, não vale a pena refazer. Escreva \`sincronizar(indice, arquivos)\`:
- \`arquivos\` é um dicionário \`{nome: texto}\`;
- \`indice\` é um dicionário \`{nome: impressão digital}\`, que a função atualiza;
- devolva três listas em ordem alfabética: novos, mudados e apagados.

A impressão digital de um texto é \`hashlib.sha256(texto.encode()).hexdigest()\`. Se uma letra muda, ela muda inteira.`,
    dica: `Os apagados são os nomes que estão no índice e não estão nos arquivos. Monte essa lista antes de apagar do dicionário.`,
    exemplos: [
      { codigo: `indice = {}
print(sincronizar(indice, {'aula1.md': 'print', 'aula2.md': 'input'}))
print(sincronizar(indice, {'aula1.md': 'print', 'aula2.md': 'input e int', 'aula3.md': 'if'}))`, saida: `(['aula1.md', 'aula2.md'], [], [])
(['aula3.md'], ['aula2.md'], [])` },
      { codigo: `indice = {}
sincronizar(indice, {'a': '1', 'b': '2'})
print(sincronizar(indice, {'b': '2'}))
print(sincronizar(indice, {'b': '2'}))
print(list(indice))`, saida: `([], [], ['a'])
([], [], [])
['b']` },
    ],
    solucao: `import hashlib


def digital(texto):
    return hashlib.sha256(texto.encode()).hexdigest()


def sincronizar(indice, arquivos):
    novos, mudados = [], []
    for nome, texto in sorted(arquivos.items()):
        marca = digital(texto)
        if nome not in indice:
            novos.append(nome)
        elif indice[nome] != marca:
            mudados.append(nome)
        indice[nome] = marca
    apagados = sorted(nome for nome in indice if nome not in arquivos)
    for nome in apagados:
        del indice[nome]
    return novos, mudados, apagados`,
  },
  {
    id: 'montar-o-prompt-do-rag', nivel: 3, tipo: 'criar',
    titulo: `Montar o prompt do RAG`,
    topicos: ['rag', 'formatacao'], requer: ['rag', 'prompts', 'formatacao', 'for', 'funcoes', 'tuplas', 'listas'],
    enunciado: `RAG é buscar trechos e colar no prompt antes da pergunta. Escreva \`montar(pergunta, trechos)\`. Cada trecho é uma tupla \`(fonte, texto)\`. O resultado deve ser exatamente assim, com os trechos numerados:
\`\`\`
Responda usando só os trechos. Cite o número, como [1].
Se a resposta não estiver neles, diga: Não encontrei.

[1] manual.pdf: A garantia é de 1 ano.

Pergunta: Qual é a garantia?
\`\`\``,
    dica: `Monte uma lista de linhas e junte com \`'\\n'.join(linhas)\`. O \`enumerate(trechos, start=1)\` dá os números.`,
    exemplos: [
      { codigo: `print(montar('Qual é a garantia?', [('manual.pdf', 'A garantia é de 1 ano.'), ('site', 'Troca em 7 dias.')]))`, saida: `Responda usando só os trechos. Cite o número, como [1].
Se a resposta não estiver neles, diga: Não encontrei.

[1] manual.pdf: A garantia é de 1 ano.
[2] site: Troca em 7 dias.

Pergunta: Qual é a garantia?` },
    ],
    solucao: `def montar(pergunta, trechos):
    linhas = [
        'Responda usando só os trechos. Cite o número, como [1].',
        'Se a resposta não estiver neles, diga: Não encontrei.',
        '',
    ]
    for numero, (fonte, texto) in enumerate(trechos, start=1):
        linhas.append(f'[{numero}] {fonte}: {texto}')
    linhas += ['', f'Pergunta: {pergunta}']
    return '\\n'.join(linhas)`,
  },
  {
    id: 'rag-simulado-de-ponta-a-ponta', nivel: 5, tipo: 'criar',
    titulo: `RAG simulado de ponta a ponta`,
    topicos: ['rag', 'funcoes'], requer: ['rag', 'embeddings', 'vetores', 'funcoes', 'dicionarios', 'for', 'comprehensions', 'strings', 'condicoes', 'tuplas'],
    enunciado: `Monte um RAG inteiro sem internet e sem modelo, para entender cada peça. Aqui a busca é por palavras, e um modelo de mentira responde.
- \`buscar(pergunta, k)\` dá 1 ponto para cada palavra da pergunta que aparece no documento e devolve os \`k\` melhores nomes, sem os de nota 0. Ignore palavras com menos de 4 letras e a pontuação do fim.
- \`modelo_falso(trechos)\` devolve o texto do primeiro trecho, ou \`Não encontrei.\`
- \`responder(pergunta)\` junta tudo e devolve a resposta com a fonte entre colchetes.`,
    dica: `Faça uma função \`palavras(texto)\` que devolve um conjunto. A nota é o tamanho da interseção: \`len(palavras(a) & palavras(b))\`.`,
    exemplos: [
      { codigo: `print(buscar('Como peço a troca de um produto?'))
print(responder('Como peço a troca de um produto?'))
print(responder('Vocês vendem geladeira?'))`, saida: `['troca', 'garantia']
A troca do produto pode ser pedida em sete dias. [troca]
Não encontrei.` },
      { codigo: `print(responder('Quanto demora a entrega?'))
print(buscar('produto', k=1))`, saida: `A entrega demora cinco dias úteis. [entrega]
['garantia']` },
    ],
    solucao: `DOCUMENTOS = {
    'entrega': 'A entrega demora cinco dias úteis.',
    'garantia': 'Todo produto tem garantia de um ano contra defeitos.',
    'troca': 'A troca do produto pode ser pedida em sete dias.',
}


def palavras(texto):
    limpas = (p.strip('.,?!') for p in texto.lower().split())
    return {p for p in limpas if len(p) >= 4}


def buscar(pergunta, k=2):
    alvo = palavras(pergunta)
    notas = []
    for nome, texto in DOCUMENTOS.items():
        nota = len(alvo & palavras(texto))
        if nota:
            notas.append((-nota, nome))   # negativo: o sorted põe a maior nota primeiro
    return [nome for _, nome in sorted(notas)[:k]]


def modelo_falso(trechos):
    return trechos[0] if trechos else 'Não encontrei.'


def responder(pergunta):
    nomes = buscar(pergunta)
    resposta = modelo_falso([DOCUMENTOS[nome] for nome in nomes])
    return f'{resposta} [{nomes[0]}]' if nomes else resposta`,
  },
  {
    id: 'nota-minima-para-responder', nivel: 4, tipo: 'criar',
    titulo: `Nota mínima para responder`,
    topicos: ['rag', 'condicoes'], requer: ['rag', 'condicoes', 'for', 'funcoes', 'listas', 'tuplas', 'formatacao'],
    enunciado: `A busca sempre devolve alguma coisa, mesmo quando nada serve. Uma nota mínima evita que a IA responda com base em um texto errado.

Você tem perguntas de teste no formato \`(nota do melhor trecho, existe resposta?)\`. Escreva \`avaliar(testes, minimo)\`, que devolve \`(certas, inventou, calou)\`:
- **certas**: respondeu quando existia resposta, ou se calou quando não existia;
- **inventou**: respondeu sem existir resposta;
- **calou**: se calou quando existia.

Depois escreva \`melhor_minimo(testes, opcoes)\`, que devolve a opção com mais certas. No empate, fica a primeira que menos inventa.`,
    dica: `O programa responde quando \`nota >= minimo\`. Em \`melhor_minimo\`, use \`max\` com uma chave que é uma tupla: \`(certas, -inventou)\`.`,
    exemplos: [
      { codigo: `testes = [(0.9, True), (0.8, True), (0.55, True), (0.6, False), (0.4, False), (0.3, False)]
for minimo in (0.2, 0.5, 0.7):
    print(minimo, avaliar(testes, minimo))
print('melhor:', melhor_minimo(testes, [0.2, 0.5, 0.7]))`, saida: `0.2 (3, 3, 0)
0.5 (5, 1, 0)
0.7 (5, 0, 1)
melhor: 0.7` },
      { codigo: `testes = [(0.9, True), (0.1, False)]
print(melhor_minimo(testes, [0.0, 0.5, 1.0]))`, saida: `0.5` },
    ],
    solucao: `def avaliar(testes, minimo):
    certas = inventou = calou = 0
    for nota, existe in testes:
        respondeu = nota >= minimo
        if respondeu == existe:
            certas += 1
        elif respondeu:
            inventou += 1
        else:
            calou += 1
    return certas, inventou, calou


def melhor_minimo(testes, opcoes):
    def chave(minimo):
        certas, inventou, _ = avaliar(testes, minimo)
        return certas, -inventou
    return max(opcoes, key=chave)`,
  },
  {
    id: 'o-certo-veio-em-que-posicao', nivel: 4, tipo: 'criar',
    titulo: `O certo veio em que posição?`,
    topicos: ['evals', 'listas'], requer: ['evals', 'listas', 'tuplas', 'for', 'funcoes', 'condicoes', 'operadores', 'formatacao'],
    enunciado: `Não basta a busca achar o documento certo: ele precisa vir no topo. O **MRR** mede isso. Cada pergunta vale \`1 / posição\` do documento certo: 1 se veio em primeiro, 0,5 em segundo, 0 se não veio. A nota final é a média.

Escreva \`mrr(resultados)\`, que recebe uma lista de \`(lista devolvida, documento certo)\` e devolve a média com 2 casas.`,
    dica: `\`lista.index(certo)\` dá a posição contando do zero. Confira com \`in\` antes, porque o \`index\` dá erro quando não acha.`,
    exemplos: [
      { codigo: `antes = [(['a', 'b', 'c'], 'c'), (['b', 'a', 'c'], 'a'), (['c', 'b', 'a'], 'x')]
depois = [(['c', 'a', 'b'], 'c'), (['a', 'b', 'c'], 'a'), (['b', 'x', 'a'], 'x')]
print('antes ', mrr(antes))
print('depois', mrr(depois))`, saida: `antes  0.28
depois 0.83` },
      { codigo: `print(mrr([(['a'], 'a')]))
print(mrr([([], 'a')]))`, saida: `1.0
0.0` },
    ],
    solucao: `def mrr(resultados):
    total = 0
    for devolvidos, certo in resultados:
        if certo in devolvidos:
            total += 1 / (devolvidos.index(certo) + 1)
    return round(total / len(resultados), 2)`,
  },
  {
    id: 'rag-com-chroma', nivel: 5, tipo: 'ia',
    titulo: `RAG com Chroma e modelo local`,
    topicos: ['rag', 'chroma'], requer: ['rag', 'chroma', 'embeddings', 'ollama', 'llm', 'prompts', 'venv', 'funcoes', 'comprehensions', 'formatacao'],
    enunciado: `Junte as duas pontas: o Chroma busca e o Ollama responde. Nada sai do seu computador. Use a coleção \`anotacoes\` do exercício *Primeira coleção no Chroma* e o \`ia.py\` do exercício *Primeira conversa com um LLM*, na mesma pasta.

Escreva \`responder(pergunta)\`, que busca 3 trechos, descarta os distantes demais, monta o prompt com números e devolve a resposta e os trechos usados.`,
    dica: `Comece mostrando as distâncias de algumas perguntas boas e ruins. Com esses números você escolhe o limite.`,
    conferir: [
      `A primeira resposta cita o trecho do laço \`for\`.`,
      `Na segunda, nenhum trecho passa pelo limite, e o programa responde sem nem chamar a IA.`,
      `Mude o \`LIMITE\` para 1.2. Agora a IA recebe trechos sem relação com a pergunta. Ela admite que não achou ou responde Paris?`,
      `Acrescente uma anotação, sem mexer no resto do código, e pergunte sobre ela.`,
    ],
    solucao: `import chromadb
from chromadb.utils import embedding_functions
from ia import perguntar

LIMITE = 0.75   # nestas anotações, trecho bom fica abaixo de 0.6. Meça nas suas

gerador = embedding_functions.SentenceTransformerEmbeddingFunction(
    model_name='paraphrase-multilingual-MiniLM-L12-v2', normalize_embeddings=True)
colecao = chromadb.PersistentClient(path='banco').get_or_create_collection(
    'anotacoes', embedding_function=gerador)


def buscar(pergunta, k=3):
    achados = colecao.query(query_texts=[pergunta], n_results=k)
    pares = zip(achados['distances'][0], achados['documents'][0])
    return [texto for distancia, texto in pares if distancia <= LIMITE]


def responder(pergunta):
    trechos = buscar(pergunta)
    if not trechos:
        return 'Não encontrei nas anotações.', []
    contexto = '\\n'.join(f'[{n}] {texto}' for n, texto in enumerate(trechos, start=1))
    dados = perguntar([
        {'role': 'system', 'content': 'Responda em português, só com base nos trechos, e cite o número, como [1]. '
                                      'Se a resposta não estiver neles, diga que não encontrou.'},
        {'role': 'user', 'content': f'{contexto}\\n\\nPergunta: {pergunta}'},
    ])
    return dados['message']['content'], trechos


for pergunta in ('Como eu repito um bloco de código?', 'Qual é a capital da França?'):
    resposta, trechos = responder(pergunta)
    print(f'\\n> {pergunta}\\n{resposta}')
    for n, texto in enumerate(trechos, start=1):
        print(f'   [{n}] {texto}')`,
  },
  {
    id: 'descrever-uma-ferramenta', nivel: 3, tipo: 'criar',
    titulo: `Descrever uma ferramenta`,
    topicos: ['ferramentas', 'dicionarios'], requer: ['ferramentas', 'dicionarios', 'funcoes', 'listas'],
    enunciado: `O modelo só sabe que uma ferramenta existe pela descrição que você envia. Escreva \`descrever(nome, descricao, parametros)\`, que monta esse formato. \`parametros\` é um dicionário \`{nome: tipo}\`, e todos são obrigatórios:
\`\`\`
{'type': 'function', 'function': {'name': ..., 'description': ..., 'parameters': {
    'type': 'object', 'properties': {'cidade': {'type': 'string'}}, 'required': ['cidade']}}}
\`\`\``,
    dica: `Monte \`properties\` com um \`for\` em \`parametros.items()\`. Para os obrigatórios, \`list(parametros)\` já devolve as chaves.`,
    exemplos: [
      { codigo: `f = descrever('previsao', 'Previsão do tempo de uma cidade', {'cidade': 'string', 'dias': 'integer'})['function']
print(f['name'], '|', f['description'])
print(f['parameters']['properties'])
print(f['parameters']['required'])`, saida: `previsao | Previsão do tempo de uma cidade
{'cidade': {'type': 'string'}, 'dias': {'type': 'integer'}}
['cidade', 'dias']` },
      { codigo: `print(descrever('agora', 'Data e hora atuais', {}))`, saida: `{'type': 'function', 'function': {'name': 'agora', 'description': 'Data e hora atuais', 'parameters': {'type': 'object', 'properties': {}, 'required': []}}}` },
    ],
    solucao: `def descrever(nome, descricao, parametros):
    propriedades = {}
    for campo, tipo in parametros.items():
        propriedades[campo] = {'type': tipo}
    return {
        'type': 'function',
        'function': {
            'name': nome,
            'description': descricao,
            'parameters': {
                'type': 'object',
                'properties': propriedades,
                'required': list(parametros),
            },
        },
    }`,
  },
  {
    id: 'agente-simulado', nivel: 5, tipo: 'criar',
    titulo: `Agente simulado`,
    topicos: ['agentes', 'ferramentas'], requer: ['agentes', 'ferramentas', 'funcoes', 'dicionarios', 'for', 'condicoes', 'excecoes', 'formatacao'],
    enunciado: `Um agente é um laço: o modelo pede uma ferramenta, o seu código executa, e o resultado volta para o modelo, até ele dar a resposta final. Aqui o modelo é de mentira e segue um roteiro, para você montar o laço sem esperar a IA.

Escreva \`agente(modelo, ferramentas, limite)\`. \`modelo(observacoes)\` devolve \`{'usar': nome, 'com': valor}\` ou \`{'final': texto}\`.
- Guarde cada resultado em \`observacoes\` e mostre o passo, como \`1. somar([2, 3]) = 5\`.
- Se a ferramenta não existir, a observação é \`ferramenta desconhecida\`.
- Se chegar ao limite, devolva \`Parei no limite\`.`,
    dica: `\`for passo in range(1, limite + 1)\` conta os passos e já serve de freio. Devolva dentro do laço quando aparecer \`final\`.`,
    exemplos: [
      { codigo: `def modelo(observacoes):
    if len(observacoes) == 0:
        return {'usar': 'somar', 'com': [2, 3]}
    if len(observacoes) == 1:
        return {'usar': 'dobrar', 'com': observacoes[0]}
    return {'final': f'O resultado é {observacoes[-1]}'}


print(agente(modelo, FERRAMENTAS, 5))`, saida: `1. somar([2, 3]) = 5
2. dobrar(5) = 10
O resultado é 10` },
      { codigo: `def teimoso(observacoes):
    return {'usar': 'voar', 'com': 1}


print(agente(teimoso, FERRAMENTAS, 2))`, saida: `1. voar(1) = ferramenta desconhecida
2. voar(1) = ferramenta desconhecida
Parei no limite` },
    ],
    solucao: `def agente(modelo, ferramentas, limite):
    observacoes = []
    for passo in range(1, limite + 1):
        decisao = modelo(observacoes)
        if 'final' in decisao:
            return decisao['final']
        nome, valor = decisao['usar'], decisao['com']
        if nome in ferramentas:
            resultado = ferramentas[nome](valor)
        else:
            resultado = 'ferramenta desconhecida'
        print(f'{passo}. {nome}({valor}) = {resultado}')
        observacoes.append(resultado)
    return 'Parei no limite'


FERRAMENTAS = {'somar': sum, 'dobrar': lambda n: n * 2}`,
  },
  {
    id: 'confirmar-antes-de-agir', nivel: 4, tipo: 'criar',
    titulo: `Confirmar antes de agir`,
    topicos: ['seguranca', 'ferramentas'], requer: ['seguranca', 'ferramentas', 'funcoes', 'dicionarios', 'condicoes', 'formatacao'],
    enunciado: `Ler é seguro. Apagar, pagar e enviar, não. Escreva \`executar(nome, valor, confirmar)\`:
- ferramenta que não está em \`FERRAMENTAS\`: devolve \`BLOQUEADA: nome\`;
- ferramenta que está em \`PERIGOSAS\`: só roda se \`confirmar(nome, valor)\` devolver \`True\`. Se não, devolve \`CANCELADA: nome\`;
- as outras rodam direto.

No programa de verdade, \`confirmar\` usa \`input()\` e quem responde é uma pessoa, nunca o modelo.`,
    dica: `Teste primeiro se a ferramenta existe, depois se é perigosa. Assim, o caso comum fica por último e sem recuo extra.`,
    exemplos: [
      { codigo: `def ninguem(nome, valor):
    print(f'pediram para {nome} {valor}')
    return False


print(executar('ler', 'notas.txt', ninguem))
print(executar('apagar', 'notas.txt', ninguem))
print(executar('formatar_disco', 'C:', ninguem))`, saida: `conteúdo de notas.txt
pediram para apagar notas.txt
CANCELADA: apagar
BLOQUEADA: formatar_disco` },
      { codigo: `print(executar('apagar', 'velho.txt', lambda nome, valor: valor == 'velho.txt'))
print(executar('apagar', 'fotos', lambda nome, valor: valor == 'velho.txt'))`, saida: `velho.txt apagado
CANCELADA: apagar` },
    ],
    solucao: `FERRAMENTAS = {
    'ler': lambda arquivo: f'conteúdo de {arquivo}',
    'apagar': lambda arquivo: f'{arquivo} apagado',
}
PERIGOSAS = {'apagar'}


def executar(nome, valor, confirmar):
    if nome not in FERRAMENTAS:
        return f'BLOQUEADA: {nome}'
    if nome in PERIGOSAS and not confirmar(nome, valor):
        return f'CANCELADA: {nome}'
    return FERRAMENTAS[nome](valor)`,
  },
  {
    id: 'memoria-que-cabe', nivel: 4, tipo: 'criar',
    titulo: `Memória que cabe`,
    topicos: ['memoria', 'listas'], requer: ['memoria', 'contexto', 'listas', 'funcoes', 'for', 'condicoes', 'dicionarios', 'break'],
    enunciado: `Uma conversa longa não cabe no contexto do modelo. Escreva \`encolher(mensagens, limite)\`:
- a mensagem de sistema, que é a primeira, sempre fica;
- das outras, mantenha as mais recentes que couberem no limite de palavras, contando a de sistema;
- se alguma saiu, ponha depois da de sistema uma mensagem \`system\` com \`(mensagens antigas removidas: 3)\`. Ela não entra na conta.`,
    dica: `Percorra as mensagens de trás para a frente com \`reversed\` e pare na primeira que não couber. Depois, desvire a lista.`,
    exemplos: [
      { codigo: `conversa = [{'role': 'system', 'content': 'Seja breve.'}]
for texto in ('meu nome é Lia', 'oi Lia', 'gosto de jogos de tabuleiro', 'legal', 'qual é o meu nome?'):
    conversa.append({'role': 'user', 'content': texto})
for m in encolher(conversa, 9):
    print(m['content'])
print(len(encolher(conversa, 100)))`, saida: `Seja breve.
(mensagens antigas removidas: 3)
legal
qual é o meu nome?
6` },
      { codigo: `print([m['content'] for m in encolher([{'role': 'system', 'content': 'a b c'}, {'role': 'user', 'content': 'd e f'}], 4)])`, saida: `['a b c', '(mensagens antigas removidas: 1)']` },
    ],
    solucao: `def palavras(mensagem):
    return len(mensagem['content'].split())


def encolher(mensagens, limite):
    sistema, *resto = mensagens
    usado = palavras(sistema)
    ficam = []
    for mensagem in reversed(resto):
        if usado + palavras(mensagem) > limite:
            break
        usado += palavras(mensagem)
        ficam.append(mensagem)
    ficam.reverse()
    removidas = len(resto) - len(ficam)
    aviso = [{'role': 'system', 'content': f'(mensagens antigas removidas: {removidas})'}] if removidas else []
    return [sistema] + aviso + ficam`,
  },
  {
    id: 'mcp-por-dentro', nivel: 4, tipo: 'criar',
    titulo: `MCP por dentro`,
    topicos: ['mcp', 'arquivos'], requer: ['mcp', 'ferramentas', 'arquivos', 'dicionarios', 'funcoes', 'condicoes'],
    enunciado: `O MCP é um padrão para um programa oferecer ferramentas a qualquer IA. Por dentro, é troca de JSON. Escreva \`atender(linha)\`, que recebe um pedido em texto e devolve a resposta em texto:
- \`tools/list\` devolve \`{'tools': [...]}\`, com \`name\` e \`description\` de cada ferramenta;
- \`tools/call\` executa a ferramenta de \`params\` e devolve \`{'content': [{'type': 'text', 'text': ...}]}\`;
- outro método devolve \`error\` com código \`-32601\` e mensagem \`Method not found\`.

Toda resposta repete o \`jsonrpc\` e o \`id\` do pedido.

Um servidor de verdade tem mais passos e se faz com a biblioteca oficial. Aqui é só para ver o que passa no fio.`,
    dica: `Comece com \`resposta = {'jsonrpc': '2.0', 'id': pedido['id']}\` e acrescente \`result\` ou \`error\`. Use \`json.dumps(resposta, ensure_ascii=False)\`.`,
    exemplos: [
      { codigo: `print(atender('{"jsonrpc": "2.0", "id": 1, "method": "tools/list"}'))
print(atender('{"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {"name": "contar_palavras", "arguments": {"texto": "bom dia Lia"}}}'))`, saida: `{"jsonrpc": "2.0", "id": 1, "result": {"tools": [{"name": "contar_palavras", "description": "Conta as palavras de um texto"}, {"name": "gritar", "description": "Deixa o texto em maiúsculas"}]}}
{"jsonrpc": "2.0", "id": 2, "result": {"content": [{"type": "text", "text": "3"}]}}` },
      { codigo: `print(atender('{"jsonrpc": "2.0", "id": 3, "method": "dançar"}'))`, saida: `{"jsonrpc": "2.0", "id": 3, "error": {"code": -32601, "message": "Method not found"}}` },
    ],
    solucao: `import json

FERRAMENTAS = {
    'contar_palavras': ('Conta as palavras de um texto', lambda texto: len(texto.split())),
    'gritar': ('Deixa o texto em maiúsculas', lambda texto: texto.upper()),
}


def atender(linha):
    pedido = json.loads(linha)
    resposta = {'jsonrpc': '2.0', 'id': pedido['id']}
    if pedido['method'] == 'tools/list':
        lista = [{'name': nome, 'description': descricao} for nome, (descricao, _) in FERRAMENTAS.items()]
        resposta['result'] = {'tools': lista}
    elif pedido['method'] == 'tools/call':
        _, funcao = FERRAMENTAS[pedido['params']['name']]
        texto = str(funcao(**pedido['params']['arguments']))
        resposta['result'] = {'content': [{'type': 'text', 'text': texto}]}
    else:
        resposta['error'] = {'code': -32601, 'message': 'Method not found'}
    return json.dumps(resposta, ensure_ascii=False)`,
  },
  {
    id: 'cabe-no-meu-computador', nivel: 3, tipo: 'criar',
    titulo: `Cabe no meu computador?`,
    topicos: ['abertos', 'operadores'], requer: ['abertos', 'operadores', 'funcoes', 'condicoes', 'formatacao', 'for'],
    enunciado: `O nome de um modelo diz quantos bilhões de números ele tem: \`9b\` são 9 bilhões. A **quantização** diz quantos bits cada número ocupa. A memória necessária, em GB, é perto de:
\`bilhões * bits / 8 * 1.2\`
O 1.2 é uma folga de 20% para o contexto.

Escreva \`memoria(bilhoes, bits)\`, com 1 casa, e \`melhor(bilhoes, gb)\`, que testa 16, 8 e 4 bits e devolve o maior que cabe, ou \`não cabe\`.`,
    dica: `Um \`for bits in (16, 8, 4)\` com \`return\` dentro para no primeiro que couber.`,
    exemplos: [
      { codigo: `for bilhoes in (3, 9, 70):
    print(f'{bilhoes}b em 4 bits: {memoria(bilhoes, 4)} GB. Com 12 GB de memória: {melhor(bilhoes, 12)}')`, saida: `3b em 4 bits: 1.8 GB. Com 12 GB de memória: 16 bits
9b em 4 bits: 5.4 GB. Com 12 GB de memória: 8 bits
70b em 4 bits: 42.0 GB. Com 12 GB de memória: não cabe` },
      { codigo: `print(melhor(1, 8))
print(melhor(20, 12))
print(melhor(13, 8))`, saida: `16 bits
4 bits
4 bits` },
    ],
    solucao: `def memoria(bilhoes, bits):
    return round(bilhoes * bits / 8 * 1.2, 1)


def melhor(bilhoes, gb):
    for bits in (16, 8, 4):
        if memoria(bilhoes, bits) <= gb:
            return f'{bits} bits'
    return 'não cabe'`,
  },
  {
    id: 'dois-modelos-lado-a-lado', nivel: 4, tipo: 'ia',
    titulo: `Dois modelos lado a lado`,
    topicos: ['abertos', 'evals'], requer: ['abertos', 'evals', 'ollama', 'llm', 'for', 'tuplas', 'formatacao', 'modulos', 'strings'],
    enunciado: `Qual modelo é melhor para o **seu** uso? Só medindo. Escolha dois modelos que aparecem em \`ollama list\` e faça as mesmas 4 perguntas para os dois. Mostre quantas cada um acertou e o tempo que levou. Use o \`ia.py\` do exercício *Primeira conversa com um LLM*, na mesma pasta.

Só tem um modelo? Compare o mesmo modelo com duas instruções de sistema diferentes.`,
    dica: `O \`perguntar\` aceita \`model=nome\` nos extras e troca o modelo padrão. Meça com \`time.perf_counter()\` antes e depois.`,
    conferir: [
      `Os dois modelos respondem às mesmas perguntas.`,
      `A conversa de aquecimento não entra no tempo.`,
      `Leia as respostas marcadas com \`ERR\`. Às vezes o modelo acertou e o teste é que foi rígido demais.`,
      `Troque as perguntas por tarefas do seu dia a dia. O vencedor muda?`,
    ],
    solucao: `import time
from ia import perguntar

MODELOS = ['qwen3.5:9b-16k', 'gpt-oss:20b']   # troque pelos seus
TESTES = [
    ('Quanto é 17 vezes 6? Responda só o número.', '102'),
    ('Qual função do Python conta os itens de uma lista? Responda só o nome.', 'len'),
    ('Qual é a capital da Austrália? Responda só o nome.', 'berra'),
    ('Escreva a palavra roma ao contrário. Responda só a palavra.', 'amor'),
]

for modelo in MODELOS:
    perguntar([{'role': 'user', 'content': 'oi'}], model=modelo)   # carrega antes de medir
    certas, inicio = 0, time.perf_counter()
    for pergunta, esperado in TESTES:
        resposta = perguntar([{'role': 'user', 'content': pergunta}], model=modelo)['message']['content']
        acertou = esperado in resposta.lower()
        certas += acertou
        print(f"  {'ok ' if acertou else 'ERR'} {resposta.strip()[:60]}")
    segundos = time.perf_counter() - inicio
    print(f'{modelo}: {certas} de {len(TESTES)}, {segundos:.1f}s')`,
  },
  {
    id: 'registro-de-chamadas', nivel: 4, tipo: 'criar',
    titulo: `Registro de chamadas`,
    topicos: ['observabilidade', 'funcoes'], requer: ['observabilidade', 'funcoes', 'dicionarios', 'listas', 'excecoes', 'formatacao'],
    enunciado: `Quando a IA responde algo estranho, você precisa saber o que aconteceu. Escreva \`registrar(funcao, diario)\`, que devolve uma função nova. Ela faz o mesmo que a original e ainda guarda em \`diario\` um dicionário com \`pergunta\`, \`resposta\` e \`ok\`.

Se a original der erro, guarde o texto do erro em \`resposta\`, com \`ok\` igual a \`False\`, e deixe o erro subir.`,
    dica: `Uma função pode criar e devolver outra. Dentro do \`except\`, acrescente ao diário e termine com \`raise\`.`,
    exemplos: [
      { codigo: `diario = []
perguntar = registrar(ia, diario)
print(perguntar('bom dia'))
try:
    perguntar('')
except ValueError:
    print('deu erro, mas ficou no registro')
for linha in diario:
    print(linha)`, saida: `BOM DIA
deu erro, mas ficou no registro
{'pergunta': 'bom dia', 'resposta': 'BOM DIA', 'ok': True}
{'pergunta': '', 'resposta': 'pergunta vazia', 'ok': False}` },
    ],
    solucao: `def registrar(funcao, diario):
    def nova(pergunta):
        try:
            resposta = funcao(pergunta)
        except Exception as erro:
            diario.append({'pergunta': pergunta, 'resposta': str(erro), 'ok': False})
            raise
        diario.append({'pergunta': pergunta, 'resposta': resposta, 'ok': True})
        return resposta
    return nova


# Finge ser a IA.
def ia(pergunta):
    if not pergunta:
        raise ValueError('pergunta vazia')
    return pergunta.upper()`,
  },
  {
    id: 'testar-sem-chamar-a-ia', nivel: 4, tipo: 'criar',
    titulo: `Testar sem chamar a IA`,
    topicos: ['pytest', 'llm'], requer: ['pytest', 'llm', 'funcoes', 'strings', 'condicoes'],
    enunciado: `Um teste que chama a IA é lento e muda a cada vez. A saída é entregar a função que pergunta **como parâmetro**: no programa vai a de verdade, no teste vai uma de mentira.

Escreva \`resumir(texto, perguntar)\`:
- texto vazio devolve \`''\` sem chamar a IA;
- se a resposta passar de 50 letras, corte em 47 e ponha \`...\`;
- tire os espaços das pontas.

Depois escreva 3 testes com \`assert\`: um para cada regra.`,
    dica: `No teste do texto vazio, use uma função falsa que dá erro se for chamada. Se o teste passar, é porque ela não foi.`,
    exemplos: [
      { codigo: `for teste in (test_texto_vazio_nao_chama_a_ia, test_corta_resposta_longa, test_tira_espacos):
    teste()
    print('passou:', teste.__name__)
print(resumir('a aula de hoje', lambda prompt: prompt.upper()))`, saida: `passou: test_texto_vazio_nao_chama_a_ia
passou: test_corta_resposta_longa
passou: test_tira_espacos
RESUMA EM UMA FRASE: A AULA DE HOJE` },
    ],
    solucao: `def resumir(texto, perguntar):
    if not texto.strip():
        return ''
    resposta = perguntar(f'Resuma em uma frase: {texto}').strip()
    return resposta if len(resposta) <= 50 else resposta[:47] + '...'


def test_texto_vazio_nao_chama_a_ia():
    def proibida(prompt):
        raise AssertionError('não era para chamar')
    assert resumir('   ', proibida) == ''


def test_corta_resposta_longa():
    resultado = resumir('texto', lambda prompt: 'a' * 80)
    assert len(resultado) == 50
    assert resultado.endswith('...')


def test_tira_espacos():
    assert resumir('texto', lambda prompt: '  curto \\n') == 'curto'`,
  },
  {
    id: 'limite-de-gasto', nivel: 4, tipo: 'criar',
    titulo: `Limite de gasto`,
    topicos: ['latencia', 'tokens'], requer: ['latencia', 'tokens', 'classes', 'condicoes', 'excecoes', 'operadores', 'formatacao'],
    enunciado: `Um erro em um laço pode gastar o seu dinheiro em minutos. Crie a classe \`Carteira(limite)\`, com o limite em centavos:
- \`custo(entrada, saida)\` calcula os centavos: a entrada custa 1 centavo a cada 1000 tokens, e a saída, 4;
- \`gastar(entrada, saida)\` soma ao total. Se passar do limite, dá \`ValueError('limite de gasto atingido')\` **sem** somar;
- \`restante()\` devolve quanto falta, com 2 casas.`,
    dica: `Calcule o novo total em uma variável e só guarde em \`self.total\` depois de conferir o limite.`,
    exemplos: [
      { codigo: `carteira = Carteira(10)
carteira.gastar(2000, 1000)
print(carteira.restante())
try:
    carteira.gastar(1000, 5000)
except ValueError as erro:
    print(erro)
print(carteira.restante())`, saida: `4.0
limite de gasto atingido
4.0` },
      { codigo: `carteira = Carteira(5)
carteira.gastar(1000, 1000)
print(carteira.restante())`, saida: `0.0` },
    ],
    solucao: `class Carteira:
    def __init__(self, limite):
        self.limite = limite
        self.total = 0

    def custo(self, entrada, saida):
        return entrada / 1000 + saida / 1000 * 4

    def gastar(self, entrada, saida):
        novo = self.total + self.custo(entrada, saida)
        if novo > self.limite:
            raise ValueError('limite de gasto atingido')
        self.total = novo

    def restante(self):
        return round(self.limite - self.total, 2)`,
  },
);
