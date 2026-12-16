/* =====================================================================
   DESAFIOS DA SEMANA DE PYTHON
   ---------------------------------------------------------------------
   Para criar um exercício, copie um bloco e mude os campos:
     nivel    -> de 1 (aquecimento) a 5 (difícil)
     tipo     -> 'criar', 'corrigir' (achar o erro) ou 'prever' (ler código)
     topicos  -> assuntos principais (usados no sorteio)
     requer   -> tudo que precisa estar liberado pelos vídeos antes
     exemplos -> o primeiro aparece no enunciado, os outros no gabarito
   Todas as soluções abaixo foram executadas para gerar as saídas.
   ===================================================================== */
Catalogo.desafios.ia = [
  {
    id: 'gerador-de-prompts-profissional', nivel: 2, tipo: 'criar',
    titulo: `Gerador de prompts profissional`,
    topicos: ['print', 'input', 'variaveis'], requer: ['input', 'print', 'variaveis'],
    enunciado: `Monte um programa que entrevista a pessoa e devolve um prompt completo, pronto para copiar.
- Pergunte, nesta ordem: papel da IA, público, tarefa, formato da resposta e o que evitar.
- Mostre o prompt entre duas linhas de 30 sinais \`=\`.
- A tarefa precisa aparecer duas vezes: no meio e na última linha, como lembrete.

**Para ir além:** acrescente mais duas perguntas suas e faça o texto continuar natural.`,
    dica: `Escreva primeiro o prompt final no papel, com lacunas. Cada lacuna vira uma variável.`,
    exemplos: [
      { entrada: [`professor`, `iniciantes`, `explicar listas`, `tópicos curtos`, `palavras difíceis`], saida: `==============================
Você é professor e fala com iniciantes
Sua tarefa: explicar listas
Formato da resposta: tópicos curtos
Evite: palavras difíceis
Lembre: explicar listas
==============================` },
    ],
    solucao: `papel = input('Papel da IA: ')
publico = input('Público: ')
tarefa = input('Tarefa: ')
formato = input('Formato: ')
evitar = input('O que evitar: ')
linha = '=============================='
print(linha)
print('Você é', papel, 'e fala com', publico)
print('Sua tarefa:', tarefa)
print('Formato da resposta:', formato)
print('Evite:', evitar)
print('Lembre:', tarefa)
print(linha)`,
  },
  {
    id: 'calculadora-de-custo-de-ia', nivel: 3, tipo: 'criar',
    titulo: `Calculadora de custo de IA`,
    topicos: ['operadores', 'formatacao', 'tipos'], requer: ['formatacao', 'input', 'operadores', 'tipos'],
    enunciado: `Uma empresa quer saber quanto vai gastar com um assistente de IA.
- Leia: conversas por dia, tokens de entrada por conversa, tokens de saída por conversa, preço por milhão de entrada e preço por milhão de saída.
- Mostre o custo por conversa (5 casas), por dia, por mês de 30 dias e por ano de 365 dias (2 casas).
- Mostre quantos % do custo vêm da saída, com 1 casa.

**Para ir além:** leia também um orçamento mensal e mostre quantas conversas por dia cabem nele.`,
    dica: `Calcule primeiro o custo de **uma** conversa, separando entrada e saída. O resto é multiplicação.`,
    exemplos: [
      { entrada: [`200`, `1500`, `400`, `3`, `15`], saida: `Por conversa: R$ 0.01050
Por dia: R$ 2.10
Por mês: R$ 63.00
Por ano: R$ 766.50
Parte da saída: 57.1%` },
    ],
    solucao: `conversas = int(input('Conversas por dia: '))
entrada = int(input('Tokens de entrada: '))
saida = int(input('Tokens de saída: '))
preco_entrada = float(input('Preço por milhão (entrada): '))
preco_saida = float(input('Preço por milhão (saída): '))
custo_entrada = entrada / 1_000_000 * preco_entrada
custo_saida = saida / 1_000_000 * preco_saida
custo = custo_entrada + custo_saida
dia = custo * conversas
print(f'Por conversa: R$ {custo:.5f}')
print(f'Por dia: R$ {dia:.2f}')
print(f'Por mês: R$ {dia * 30:.2f}')
print(f'Por ano: R$ {dia * 365:.2f}')
print(f'Parte da saída: {custo_saida / custo * 100:.1f}%')`,
  },
  {
    id: 'raio-x-de-um-texto', nivel: 3, tipo: 'criar',
    titulo: `Raio X de um texto`,
    topicos: ['strings', 'formatacao'], requer: ['formatacao', 'input', 'operadores', 'strings'],
    enunciado: `Faça um analisador de textos para preparar dados de IA.
- Leia um parágrafo.
- Mostre: número de caracteres, de palavras e de frases (conte os pontos finais), e a média de letras por palavra com 2 casas, sem contar espaços.
- Mostre a primeira e a última palavra, e o texto limpo: sem espaços nas pontas e em minúsculas.

**Para ir além:** estime os tokens supondo 4 caracteres por token e calcule o custo.`,
    dica: `Para a média de letras por palavra, tire os espaços com \`replace\` e divida o tamanho pela quantidade de palavras.`,
    exemplos: [
      { entrada: [` Python é simples. Python é poderoso. Vamos praticar.`], saida: `Caracteres: 53
Palavras: 8
Frases: 3
Letras por palavra: 5.62
Primeira: Python
Última: praticar.
Limpo: python é simples. python é poderoso. vamos praticar.` },
    ],
    solucao: `texto = input('Texto: ')
palavras = texto.split()
letras = len(texto.replace(' ', ''))
print(f'Caracteres: {len(texto)}')
print(f'Palavras: {len(palavras)}')
print(f"Frases: {texto.count('.')}")
print(f'Letras por palavra: {letras / len(palavras):.2f}')
print(f'Primeira: {palavras[0]}')
print(f'Última: {palavras[-1]}')
print(f'Limpo: {texto.strip().lower()}')`,
  },
  {
    id: 'assistente-por-palavras-chave', nivel: 4, tipo: 'criar',
    titulo: `Assistente por palavras-chave`,
    topicos: ['elif', 'strings'], requer: ['condicoes', 'elif', 'formatacao', 'input', 'strings'],
    enunciado: `Antes dos LLMs, os chatbots eram assim. Crie um com regras.
- Leia o nome da pessoa e uma pergunta.
- Se a pergunta tiver \`oi\` ou \`olá\` como **palavra separada**, cumprimente pelo nome.
- Se tiver \`preço\`, responda \`O plano custa R$ 30 por mês\`.
- Se tiver \`horário\`, responda \`Atendemos das 9h às 18h\`.
- Se tiver \`humano\`, responda \`Vou chamar alguém, aguarde\`.
- Senão: \`Não entendi. Pode explicar de outro jeito?\`

**Para ir além:** deixe a resposta certa mesmo com pontuação colada, como em \`preço?\`.`,
    dica: `Para \`oi\` valer só como palavra inteira, procure na lista \`pergunta.split()\` e não no texto. Senão, \`depois\` também conta.`,
    exemplos: [
      { entrada: [`Ana`, `Olá tudo bem`], saida: `Olá, Ana! Como posso ajudar?` },
      { entrada: [`Rui`, `qual o preço hoje`], saida: `O plano custa R$ 30 por mês` },
      { entrada: [`Bia`, `depois eu vejo`], saida: `Não entendi. Pode explicar de outro jeito?` },
    ],
    solucao: `nome = input('Nome: ')
pergunta = input('Pergunta: ').lower()
palavras = pergunta.split()
if 'oi' in palavras or 'olá' in palavras:
    print(f'Olá, {nome}! Como posso ajudar?')
elif 'preço' in pergunta:
    print('O plano custa R$ 30 por mês')
elif 'horário' in pergunta:
    print('Atendemos das 9h às 18h')
elif 'humano' in pergunta:
    print('Vou chamar alguém, aguarde')
else:
    print('Não entendi. Pode explicar de outro jeito?')`,
  },
  {
    id: 'relatorio-de-um-classificador', nivel: 4, tipo: 'criar',
    titulo: `Relatório de um classificador`,
    topicos: ['for', 'condicoes', 'formatacao'], requer: ['condicoes', 'for', 'formatacao', 'input', 'operadores', 'tipos'],
    enunciado: `Avalie um filtro de spam como um profissional.
- Leia quantos e-mails foram testados. Para cada um, leia a resposta real e a previsão (\`spam\` ou \`ok\`).
- Conte os verdadeiros positivos (VP), falsos positivos (FP), falsos negativos (FN) e verdadeiros negativos (VN). O positivo é \`spam\`.
- Mostre acurácia = (VP + VN) / total, precisão = VP / (VP + FP) e recall = VP / (VP + FN), com 2 casas.
- Se um divisor for 0, mostre \`0.00\`.

**Para ir além:** mostre qual dos dois erros aconteceu mais: marcar e-mail bom como spam ou deixar spam passar.`,
    dica: `São quatro contadores. Deixe as divisões para depois do laço e proteja cada uma com um \`if\`.`,
    exemplos: [
      { entrada: [`5`, `spam`, `spam`, `ok`, `spam`, `spam`, `ok`, `ok`, `ok`, `spam`, `spam`], saida: `VP 2 | FP 1 | FN 1 | VN 1
Acurácia: 0.60
Precisão: 0.67
Recall: 0.67` },
      { entrada: [`2`, `ok`, `ok`, `ok`, `ok`], saida: `VP 0 | FP 0 | FN 0 | VN 2
Acurácia: 1.00
Precisão: 0.00
Recall: 0.00` },
    ],
    solucao: `n = int(input('E-mails: '))
vp = fp = fn = vn = 0
for i in range(n):
    real = input('Real: ')
    previsao = input('Previsão: ')
    if real == 'spam':
        if previsao == 'spam':
            vp += 1
        else:
            fn += 1
    else:
        if previsao == 'spam':
            fp += 1
        else:
            vn += 1
precisao = 0
recall = 0
if vp + fp > 0:
    precisao = vp / (vp + fp)
if vp + fn > 0:
    recall = vp / (vp + fn)
print(f'VP {vp} | FP {fp} | FN {fn} | VN {vn}')
print(f'Acurácia: {(vp + vn) / n:.2f}')
print(f'Precisão: {precisao:.2f}')
print(f'Recall: {recall:.2f}')`,
  },
  {
    id: 'simulador-de-treino', nivel: 4, tipo: 'criar',
    titulo: `Simulador de treino`,
    topicos: ['while', 'break', 'formatacao'], requer: ['break', 'condicoes', 'formatacao', 'input', 'operadores', 'tipos', 'while'],
    enunciado: `Simule o treino de um modelo com parada automática.
- Leia o erro inicial, a queda por época em % e o número máximo de épocas.
- A cada época, aplique a queda e mostre \`Época N: 0.0000\`.
- Pare quando o erro ficar abaixo de 0.1 (mostre \`Meta atingida\`) ou quando acabar o limite (mostre \`Limite de épocas\`).
- No fim, mostre de quanto % o erro caiu no total, com 1 casa.

**Para ir além:** mostre uma barra de \`#\` proporcional ao erro em cada época.`,
    dica: `Use \`while True\` com dois testes de saída. O \`break\` da meta vem antes do teste do limite.`,
    exemplos: [
      { entrada: [`1`, `60`, `10`], saida: `Época 1: 0.4000
Época 2: 0.1600
Época 3: 0.0640
Meta atingida
Queda total: 93.6%` },
      { entrada: [`1`, `10`, `3`], saida: `Época 1: 0.9000
Época 2: 0.8100
Época 3: 0.7290
Limite de épocas
Queda total: 27.1%` },
    ],
    solucao: `inicial = float(input('Erro inicial: '))
queda = float(input('Queda por época (%): '))
maximo = int(input('Máximo de épocas: '))
erro = inicial
epoca = 0
while True:
    epoca += 1
    erro = erro * (1 - queda / 100)
    print(f'Época {epoca}: {erro:.4f}')
    if erro < 0.1:
        print('Meta atingida')
        break
    if epoca == maximo:
        print('Limite de épocas')
        break
print(f'Queda total: {(inicial - erro) / inicial * 100:.1f}%')`,
  },
  {
    id: 'jogo-da-forca', nivel: 4, tipo: 'criar',
    titulo: `Jogo da forca`,
    topicos: ['listas', 'while', 'strings'], requer: ['break', 'condicoes', 'for', 'formatacao', 'input', 'listas', 'operadores', 'strings', 'while'],
    enunciado: `Crie a forca para uma palavra secreta, que é a primeira coisa lida.
- O jogador tem 5 erros. A cada rodada, mostre a palavra com \`_\` nas letras que faltam, separadas por espaço.
- Letra repetida mostra \`Já tentou\` e não gasta erro.
- Letra errada mostra \`Não tem. Restam N\`.
- No fim, mostre \`Ganhou!\` ou \`Perdeu! Era PALAVRA\`.

**Para ir além:** sorteie a palavra de uma lista e desenhe o boneco.`,
    dica: `Guarde as letras tentadas em uma lista. Para montar a palavra na tela, percorra o segredo e decida letra por letra.`,
    exemplos: [
      { entrada: [`ia`, `a`, `x`, `x`, `i`], saida: `_ _
_ a
Não tem. Restam 4
_ a
Já tentou
_ a
i a
Ganhou!` },
      { entrada: [`eu`, `a`, `b`, `c`, `d`, `f`], saida: `_ _
Não tem. Restam 4
_ _
Não tem. Restam 3
_ _
Não tem. Restam 2
_ _
Não tem. Restam 1
_ _
Não tem. Restam 0
_ _
Perdeu! Era EU` },
    ],
    solucao: `segredo = input('Palavra secreta: ').lower()
tentadas = []
restam = 5
while True:
    visiveis = []
    for letra in segredo:
        if letra in tentadas:
            visiveis.append(letra)
        else:
            visiveis.append('_')
    print(' '.join(visiveis))
    if '_' not in visiveis:
        print('Ganhou!')
        break
    if restam == 0:
        print(f'Perdeu! Era {segredo.upper()}')
        break
    chute = input('Letra: ').lower()
    if chute in tentadas:
        print('Já tentou')
    else:
        tentadas.append(chute)
        if chute not in segredo:
            restam -= 1
            print(f'Não tem. Restam {restam}')`,
  },
  {
    id: 'buscador-de-documentos', nivel: 5, tipo: 'criar',
    titulo: `Buscador de documentos`,
    topicos: ['listas', 'for', 'strings'], requer: ['condicoes', 'for', 'formatacao', 'input', 'listas', 'strings'],
    enunciado: `Construa o coração de um buscador, a mesma ideia que existe dentro do RAG.
- Use os 3 documentos: \`python é uma linguagem simples\`, \`o gato dorme no sofá\` e \`aprender python exige prática\`.
- Leia uma pergunta. A nota de cada documento é a quantidade de palavras da pergunta que aparecem nele.
- Mostre os documentos com nota maior que 0, do melhor para o pior, no formato \`[nota] texto\`. No empate, vale a ordem original.
- Se nenhum servir, mostre \`Nada encontrado\`.

**Para ir além:** ignore palavras muito comuns, como \`o\`, \`é\` e \`uma\`.`,
    dica: `Para ordenar sem perder o texto, procure primeiro os de nota mais alta: \`for nota in range(maior, 0, -1)\`.`,
    exemplos: [
      { entrada: [`como aprender python`], saida: `[2] aprender python exige prática
[1] python é uma linguagem simples` },
      { entrada: [`receita de bolo`], saida: `Nada encontrado` },
    ],
    solucao: `documentos = [
    'python é uma linguagem simples',
    'o gato dorme no sofá',
    'aprender python exige prática',
]
pergunta = input('Pergunta: ').lower().split()
notas = []
for texto in documentos:
    palavras = texto.split()
    nota = 0
    for palavra in pergunta:
        if palavra in palavras:
            nota += 1
    notas.append(nota)
if max(notas) == 0:
    print('Nada encontrado')
else:
    for nota in range(max(notas), 0, -1):
        for i in range(len(documentos)):
            if notas[i] == nota:
                print(f'[{nota}] {documentos[i]}')`,
  },
  {
    id: 'vizinho-mais-proximo-seu-primeiro-modelo', nivel: 5, tipo: 'criar',
    titulo: `Vizinho mais próximo (seu primeiro modelo)`,
    topicos: ['listas', 'tuplas', 'for'], requer: ['condicoes', 'for', 'formatacao', 'input', 'listas', 'modulos', 'operadores', 'tipos', 'tuplas'],
    enunciado: `Programe um classificador de verdade, sem biblioteca. Cada fruta tem peso e doçura.
\`\`\`
treino = [(150, 7, 'maçã'), (170, 8, 'maçã'), (120, 3, 'limão'), (100, 2, 'limão'), (130, 3, 'limão')]
\`\`\`
- Leia o peso e a doçura de uma fruta nova.
- Calcule a distância dela para **cada** fruta do treino: raiz de (diferença de peso)² + (diferença de doçura)².
- Mostre o tipo da fruta mais próxima e a distância com 2 casas.

**Para ir além:** use as 3 mais próximas e decida por votação. Isso se chama KNN.`,
    dica: `É o "menor valor" que você já conhece, guardando também o tipo da fruta que deu a menor distância.`,
    exemplos: [
      { entrada: [`160`, `9`], saida: `Parece ser: maçã
Distância: 10.05` },
      { entrada: [`110`, `2`], saida: `Parece ser: limão
Distância: 10.00` },
    ],
    solucao: `from math import sqrt
treino = [(150, 7, 'maçã'), (170, 8, 'maçã'), (120, 3, 'limão'), (100, 2, 'limão'), (130, 3, 'limão')]
peso = float(input('Peso: '))
docura = float(input('Doçura: '))
menor = -1
resposta = ''
for p, d, tipo in treino:
    distancia = sqrt((p - peso) ** 2 + (d - docura) ** 2)
    if menor < 0 or distancia < menor:
        menor = distancia
        resposta = tipo
print(f'Parece ser: {resposta}')
print(f'Distância: {menor:.2f}')`,
  },
  {
    id: 'tokenizador-caseiro', nivel: 5, tipo: 'criar',
    titulo: `Tokenizador caseiro`,
    topicos: ['funcoes', 'dicionarios', 'for'], requer: ['condicoes', 'dicionarios', 'for', 'funcoes', 'listas', 'strings', 'tuplas'],
    enunciado: `Crie as duas metades de um tokenizador.
- \`criar_vocabulario(frases)\` devolve um dicionário \`palavra: número\`, na ordem em que aparecem, começando em 1. O 0 fica para desconhecidas.
- \`codificar(texto, vocab)\` devolve a lista de números.
- \`decodificar(ids, vocab)\` volta para o texto, usando \`<?>\` no lugar do 0.

**Para ir além:** faça o vocabulário ter um tamanho máximo, guardando só as palavras mais frequentes.`,
    dica: `Para decodificar, crie o dicionário invertido: \`número: palavra\`.`,
    exemplos: [
      { codigo: `vocab = criar_vocabulario(['eu gosto de ia', 'eu gosto de python'])
print(vocab)
ids = codificar('eu amo python', vocab)
print(ids)
print(decodificar(ids, vocab))`, saida: `{'eu': 1, 'gosto': 2, 'de': 3, 'ia': 4, 'python': 5}
[1, 0, 5]
eu <?> python` },
    ],
    solucao: `def criar_vocabulario(frases):
    vocab = {}
    for frase in frases:
        for palavra in frase.lower().split():
            if palavra not in vocab:
                vocab[palavra] = len(vocab) + 1
    return vocab


def codificar(texto, vocab):
    ids = []
    for palavra in texto.lower().split():
        ids.append(vocab.get(palavra, 0))
    return ids


def decodificar(ids, vocab):
    inverso = {0: '<?>'}
    for palavra, numero in vocab.items():
        inverso[numero] = palavra
    palavras = []
    for i in ids:
        palavras.append(inverso[i])
    return ' '.join(palavras)`,
  },
  {
    id: 'agente-com-ferramentas', nivel: 5, tipo: 'criar',
    titulo: `Agente com ferramentas`,
    topicos: ['classes', 'heranca', 'polimorfismo'], requer: ['classes', 'condicoes', 'for', 'heranca', 'listas', 'polimorfismo', 'strings', 'tipos', 'tuplas'],
    enunciado: `Monte a estrutura de um agente de IA, sem IA.
- \`Ferramenta\` tem \`nome\` e o método \`executar(texto)\`.
- \`Somar\` recebe \`2 3\` e devolve \`5\` (inteiros). \`Maiusculas\` devolve o texto em maiúsculas.
- \`Agente(ferramentas)\` tem \`atender(pedido)\`: a primeira palavra é o nome da ferramenta e o resto é o texto. Se a ferramenta não existir, devolve \`Não sei fazer isso\`.
- O agente guarda em \`historico\` os nomes das ferramentas usadas com sucesso.

**Para ir além:** crie a ferramenta \`ajuda\`, que lista todas as outras.`,
    dica: `\`pedido.split(' ', 1)\` divide só no primeiro espaço. O agente percorre as ferramentas procurando o nome certo.`,
    exemplos: [
      { codigo: `agente = Agente([Somar(), Maiusculas()])
print(agente.atender('somar 2 3'))
print(agente.atender('maiusculas oi mundo'))
print(agente.atender('voar alto'))
print(agente.historico)`, saida: `5
OI MUNDO
Não sei fazer isso
['somar', 'maiusculas']` },
    ],
    solucao: `class Ferramenta:
    nome = ''

    def executar(self, texto):
        raise NotImplementedError


class Somar(Ferramenta):
    nome = 'somar'

    def executar(self, texto):
        total = 0
        for parte in texto.split():
            total += int(parte)
        return total


class Maiusculas(Ferramenta):
    nome = 'maiusculas'

    def executar(self, texto):
        return texto.upper()


class Agente:
    def __init__(self, ferramentas):
        self.ferramentas = ferramentas
        self.historico = []

    def atender(self, pedido):
        nome, texto = pedido.split(' ', 1)
        for ferramenta in self.ferramentas:
            if ferramenta.nome == nome:
                self.historico.append(nome)
                return ferramenta.executar(texto)
        return 'Não sei fazer isso'`,
  },
  {
    id: 'memoria-de-conversas-em-banco', nivel: 5, tipo: 'criar',
    titulo: `Memória de conversas em banco`,
    topicos: ['sqlite', 'classes', 'sql'], requer: ['classes', 'formatacao', 'modulos', 'sql', 'sqlite', 'strings', 'tuplas'],
    enunciado: `Faça um chat que não esquece, usando um banco na memória.
- A classe \`Memoria\` cria a tabela \`mensagens\` (\`conversa\`, \`papel\`, \`texto\`).
- \`guardar(conversa, papel, texto)\` salva usando \`?\` na consulta.
- \`ultimas(conversa, n)\` devolve as \`n\` mensagens mais recentes daquela conversa, **na ordem em que foram escritas**, como tuplas \`(papel, texto)\`.
- \`buscar(termo)\` devolve em quantas mensagens o termo aparece.

**Para ir além:** salve em um arquivo e confira se a conversa continua lá depois de fechar o programa.`,
    dica: `Pegue as últimas com \`ORDER BY rowid DESC LIMIT ?\` e inverta a lista. Para buscar, use \`LIKE\` com \`%\` em volta do termo.`,
    exemplos: [
      { codigo: `m = Memoria()
m.guardar('a', 'usuario', 'oi')
m.guardar('b', 'usuario', 'outra conversa')
m.guardar('a', 'robo', 'olá, vamos de python?')
m.guardar('a', 'usuario', 'quero python')
print(m.ultimas('a', 2))
print(m.buscar('python'))`, saida: `[('robo', 'olá, vamos de python?'), ('usuario', 'quero python')]
2` },
    ],
    solucao: `import sqlite3


class Memoria:
    def __init__(self):
        self.banco = sqlite3.connect(':memory:')
        self.banco.execute('CREATE TABLE mensagens (conversa TEXT, papel TEXT, texto TEXT)')

    def guardar(self, conversa, papel, texto):
        self.banco.execute('INSERT INTO mensagens VALUES (?, ?, ?)', (conversa, papel, texto))

    def ultimas(self, conversa, n):
        linhas = self.banco.execute(
            'SELECT papel, texto FROM mensagens WHERE conversa = ? ORDER BY rowid DESC LIMIT ?',
            (conversa, n),
        ).fetchall()
        return linhas[::-1]

    def buscar(self, termo):
        consulta = 'SELECT COUNT(*) FROM mensagens WHERE texto LIKE ?'
        return self.banco.execute(consulta, (f'%{termo}%',)).fetchone()[0]`,
  },
  {
    id: 'caderno-de-prompts', nivel: 4, tipo: 'criar',
    titulo: `Caderno de prompts`,
    topicos: ['arquivos', 'dicionarios', 'funcoes'], requer: ['arquivos', 'condicoes', 'dicionarios', 'excecoes', 'formatacao', 'funcoes', 'modulos'],
    enunciado: `Todo AI Engineer guarda os prompts que funcionam. Faça um caderno que fica salvo em \`prompts.json\`.
- Escreva \`carregar()\`, \`salvar(prompts)\`, \`adicionar(nome, texto)\`, \`usar(nome, **valores)\` e \`nomes()\`.
- O texto pode ter lacunas, como \`Resuma {texto} em {n} palavras\`. \`usar\` preenche as lacunas e devolve o prompt pronto.
- Se o nome não existir, \`usar\` devolve \`Prompt não encontrado\`. Se faltar um valor, devolve \`Faltou preencher: X\`.

**Para ir além:** faça um menu no terminal e guarde também quantas vezes cada prompt foi usado.`,
    dica: `\`texto.format(**valores)\` troca as lacunas. Quando falta uma, ele dá \`KeyError\`, e o nome que faltou está em \`erro.args[0]\`.`,
    exemplos: [
      { codigo: `adicionar('resumo', 'Resuma {texto} em {n} palavras')
adicionar('tradutor', 'Traduza para {idioma}: {texto}')
print(nomes())
print(usar('resumo', texto='a aula 04', n=10))
print(usar('tradutor', texto='bom dia'))
print(usar('poema'))`, saida: `['resumo', 'tradutor']
Resuma a aula 04 em 10 palavras
Faltou preencher: idioma
Prompt não encontrado` },
    ],
    solucao: `import json

ARQUIVO = 'prompts.json'


def carregar():
    try:
        with open(ARQUIVO, encoding='utf-8') as arquivo:
            return json.load(arquivo)
    except FileNotFoundError:
        return {}


def salvar(prompts):
    with open(ARQUIVO, 'w', encoding='utf-8') as arquivo:
        json.dump(prompts, arquivo, ensure_ascii=False, indent=2)


def adicionar(nome, texto):
    prompts = carregar()
    prompts[nome] = texto
    salvar(prompts)


def nomes():
    return sorted(carregar())


def usar(nome, **valores):
    prompts = carregar()
    if nome not in prompts:
        return 'Prompt não encontrado'
    try:
        return prompts[nome].format(**valores)
    except KeyError as erro:
        return f'Faltou preencher: {erro.args[0]}'`,
  },
];
