/* Ajuda "Estou travado" do curso ia: degrau 1 (direção), degrau 2 (mais específica) e 3 (solução comentada).
   testada: false = não deu para rodar a solução aqui (palpite). Veja js/travado.js. */
Object.assign(Catalogo.ajuda.ia, {
  'dividir-conta': {
    direcao: `Separe em três partes: pegar os números, fazer a conta e mostrar. Uma coisa de cada vez, rodando a cada passo.`,
    especifica: `input() devolve texto: use float() no valor e no serviço. O total com serviço é total × (1 + serviço / 100); depois divida pelo número de pessoas. Para duas casas, use :.2f dentro do f-string.`,
    solucao: `# 1. Pergunta os dados e converte para número (input sempre devolve texto)
total = float(input('Valor da conta: '))
pessoas = int(input('Quantas pessoas? '))
servico = float(input('Serviço (%): '))

# 2. Aplica o serviço: 10% vira total x 1.10
com_servico = total * (1 + servico / 100)

# 3. Divide entre as pessoas
cada = com_servico / pessoas

# 4. :.2f mostra duas casas decimais, como dinheiro
print(f'Total com serviço: R$ {com_servico:.2f}')
print(f'Cada pessoa paga: R$ {cada:.2f}')
`,
    codigo: true,
    testada: true,
  },
  'conversor-do-dia-a-dia': {
    direcao: `Antes do código, faça uma conversão na calculadora e anote a conta. O programa só repete essa conta com o número digitado.`,
    especifica: `Leia o número com float(input(...)). Para km em milhas, divida por 1.609344; para °C em °F, multiplique por 9, divida por 5 e some 32. Mostre com :.2f.`,
    solucao: `n = float(input('Digite um número: '))

# Cada conversão é só uma conta. O nome da unidade vai ao lado do resultado.
print(f'{n} km = {n / 1.609344:.2f} milhas')
print(f'{n} °C = {n * 9 / 5 + 32:.0f} °F')
print(f'{n} xícaras = {n * 240:.0f} ml')
`,
    codigo: true,
    testada: true,
  },
  'meta-de-economia': {
    direcao: `Faça a conta no papel com os números do exemplo (1000, 200, 150). Quais contas você fez? Essas são as linhas do programa.`,
    especifica: `Falta = preço − guardado. Meses = falta // por mês (divisão inteira). Se falta % por mês não for zero, sobrou um pedaço: some mais 1 mês.`,
    solucao: `preco = float(input('Preço do que você quer: '))
guardado = float(input('Quanto já tem guardado: '))
por_mes = float(input('Quanto guarda por mês: '))

falta = preco - guardado
meses = int(falta // por_mes)     # meses inteiros
if falta % por_mes != 0:          # sobrou um pedaço? mais um mês
    meses += 1

print(f'Faltam R$ {falta:.2f}. Guardando R$ {por_mes:.2f} por mês, você chega lá em {meses} meses.')
`,
    codigo: true,
    testada: true,
  },
  'quem-lava-a-louca': {
    direcao: `Pense em dois passos: juntar os nomes num lugar só e pedir para o Python escolher um. Qual módulo da aula sorteia coisas?`,
    especifica: `Guarde os nomes numa lista, por exemplo [n1, n2, n3, n4]. Depois de import random, random.choice(lista) devolve um item dela.`,
    solucao: `import random   # o módulo que sorteia

n1 = input('Nome 1: ')
n2 = input('Nome 2: ')
n3 = input('Nome 3: ')
n4 = input('Nome 4: ')

# choice escolhe um item da lista, cada vez um diferente
sorteado = random.choice([n1, n2, n3, n4])
print(f'Hoje quem lava a louça é... {sorteado}! Boa sorte!')
`,
    codigo: true,
    testada: true,
  },
  'formatador-de-nomes': {
    direcao: `Resolva uma exigência por vez: primeiro só os espaços, rode; depois as maiúsculas, rode; por último iniciais e contagem.`,
    especifica: `strip() tira espaços das pontas e title() põe a primeira letra de cada palavra em maiúscula. split() separa as palavras; a primeira letra de cada uma é palavra[0]. Para contar sem espaços: len(nome.replace(' ', '')).`,
    solucao: `nome = input('Nome completo: ').strip()   # tira os espaços das pontas
bonito = nome.title()                     # Ana Lima

# Iniciais: a primeira letra de cada palavra, com ponto
iniciais = ''
for palavra in bonito.split():
    iniciais += palavra[0] + '.'

letras = len(nome.replace(' ', ''))       # conta sem os espaços

print(bonito)
print('Iniciais:', iniciais)
print('Letras:', letras)
`,
    codigo: true,
    testada: true,
  },
  'contador-de-palavras': {
    direcao: `Uma pergunta por vez: quantas palavras? quantos caracteres? cabe em 280? Cada resposta é uma linha de código.`,
    especifica: `texto.split() devolve a lista de palavras: len() dela é o número de palavras. len(texto) conta os caracteres. A primeira palavra é palavras[0] e a última, palavras[-1].`,
    solucao: `texto = input('Cole um texto: ')
palavras = texto.split()   # separa pelos espaços

print('Palavras:', len(palavras))
print('Caracteres:', len(texto))

if len(texto) <= 280:
    print('Cabe no limite de 280.')
else:
    print(f'Passou {len(texto) - 280} caracteres do limite.')

print('Primeira palavra:', palavras[0])
print('Última palavra:', palavras[-1])   # -1 = a última
`,
    codigo: true,
    testada: true,
  },
  'adivinhe-o-numero': {
    direcao: `O jogo repete a mesma coisa até acertar. Escreva primeiro uma rodada só (um palpite e a resposta), depois coloque dentro de um laço.`,
    especifica: `Sorteie com random.randint(1, 100). Use while palpite != secreto, comece palpite com 0 e some 1 num contador a cada volta. Dentro, if/elif para dizer maior ou menor.`,
    solucao: `import random

secreto = random.randint(1, 100)   # de 1 a 100, incluindo os dois
tentativas = 0
palpite = 0                        # começa diferente do secreto para entrar no laço

while palpite != secreto:
    palpite = int(input('Seu palpite (1 a 100): '))
    tentativas += 1
    if palpite < secreto:
        print('É maior!')
    elif palpite > secreto:
        print('É menor!')

print(f'Acertou em {tentativas} tentativas!')
`,
    codigo: true,
    testada: true,
  },
  'pedra-papel-tesoura': {
    direcao: `Faça uma rodada funcionar primeiro, sem placar e sem repetir. Depois coloque a rodada num laço e só então conte os pontos.`,
    especifica: `Um dicionário de quem vence quem ajuda: {'pedra': 'tesoura', 'tesoura': 'papel', 'papel': 'pedra'}. Se vence[eu] == computador, você ganhou. Teste o empate primeiro.`,
    solucao: `import random

opcoes = ['pedra', 'papel', 'tesoura']
vence = {'pedra': 'tesoura', 'tesoura': 'papel', 'papel': 'pedra'}   # chave vence o valor
voce = pc = 0

while True:
    eu = input('pedra, papel ou tesoura? ').strip().lower()
    if eu not in opcoes:
        print('Opção inválida.')
        continue                      # volta para o começo do laço
    comp = random.choice(opcoes)
    print(f'Você: {eu} | Computador: {comp}')
    if eu == comp:
        print('Empate!')
    elif vence[eu] == comp:
        print('Você venceu!')
        voce += 1
    else:
        print('O computador venceu!')
        pc += 1
    print(f'Placar: você {voce} x {pc} computador')
    if input('Jogar de novo? (s/n) ').lower() != 's':
        break
`,
    codigo: true,
    testada: true,
  },
  'gerador-de-senhas': {
    direcao: `Pense na senha como uma palavra que cresce: começa vazia e ganha um caractere sorteado por vez, até ter o tamanho pedido.`,
    especifica: `import string dá string.ascii_letters, string.digits e string.punctuation: some os três para ter o alfabeto. Num for de tamanho voltas, faça senha += secrets.choice(alfabeto).`,
    solucao: `import secrets   # sorteio próprio para senhas (mais seguro que random)
import string

tamanho = int(input('Tamanho da senha (mínimo 12): '))
if tamanho < 12:
    tamanho = 12
    print('Usando 12, o mínimo.')

alfabeto = string.ascii_letters + string.digits + string.punctuation

senha = ''
for _ in range(tamanho):           # _ = não preciso do número da volta
    senha += secrets.choice(alfabeto)

print('Sua senha:', senha)         # só na tela: não salve em arquivo
`,
    codigo: true,
    testada: true,
  },
  'treino-de-tabuada': {
    direcao: `Escreva uma pergunta só: sortear dois números, perguntar e conferir. Quando funcionar, repita 10 vezes com um for.`,
    especifica: `for i in range(1, 11) dá as 10 voltas. Dentro, sorteie a e b com random.randint(2, 9), compare int(input(...)) com a * b e some 1 em pontos quando acertar.`,
    solucao: `import random

pontos = 0
for i in range(1, 11):                       # 10 perguntas
    a = random.randint(2, 9)
    b = random.randint(2, 9)
    resposta = int(input(f'{i}) {a} x {b} = '))
    if resposta == a * b:
        print('Certo!')
        pontos += 1
    else:
        print(f'Quase: era {a * b}.')

print(f'Nota: {pontos} de 10')
if pontos >= 7:
    print('Mandou bem!')
else:
    print('Mais um treino e fica automático.')
`,
    codigo: true,
    testada: true,
  },
  'lista-de-compras': {
    direcao: `O programa é um menu que repete até a pessoa sair. Faça o menu e a opção Sair primeiro; depois uma opção de cada vez.`,
    especifica: `while True com break na opção Sair. Antes de append, confira if item in itens. Para mostrar: for n, item in enumerate(sorted(itens), start=1).`,
    solucao: `itens = []

while True:
    print('\\n1) Adicionar  2) Remover  3) Ver a lista  4) Sair')
    op = input('Escolha: ')
    if op == '1':
        item = input('Item: ').strip().lower()
        if item in itens:                 # já existe? não repete
            print('Já está na lista.')
        else:
            itens.append(item)
    elif op == '2':
        item = input('Item para remover: ').strip().lower()
        if item in itens:
            itens.remove(item)
        else:
            print('Esse item não está na lista.')
    elif op == '3':
        for n, item in enumerate(sorted(itens), start=1):   # ordem alfabética, numerada
            print(f'{n}. {item}')
    elif op == '4':
        break
`,
    codigo: true,
    testada: true,
  },
  'jogo-da-forca-pratico': {
    direcao: `Comece só mostrando a palavra com _ para as letras ainda não tentadas. Com isso funcionando, o resto é pedir letras num laço.`,
    especifica: `Guarde as letras tentadas numa lista. Para mostrar: percorra a palavra e junte a letra se ela estiver em tentadas, senão '_'. O jogo acaba quando não sobrar '_' ou as vidas chegarem a 0.`,
    solucao: `import random

palavra = random.choice(['python', 'teclado', 'janela', 'abacaxi'])
tentadas = []
vidas = 6

while vidas > 0:
    mostra = ''
    for letra in palavra:                 # revela só as letras já tentadas
        mostra += letra if letra in tentadas else '_'
    print(' '.join(mostra), f'  vidas: {vidas}')
    if '_' not in mostra:
        print('Você venceu!')
        break
    chute = input('Letra: ').strip().lower()
    if chute in tentadas:
        print('Já tentou essa.')          # repetida não tira vida
        continue
    tentadas.append(chute)
    if chute not in palavra:
        vidas -= 1
else:                                     # o else do while só roda se o laço acabar sem break
    print('Acabaram as vidas. A palavra era', palavra)
`,
    codigo: true,
    testada: true,
  },
  'quiz-com-pontuacao': {
    direcao: `Guarde as perguntas e respostas juntas num lugar só. Depois, um laço passa por elas uma a uma.`,
    especifica: `Use um dicionário {pergunta: resposta}. for pergunta, certa in perguntas.items() percorre os pares. Compare resposta.strip().lower() com a resposta certa (escrita já em minúsculas).`,
    solucao: `perguntas = {
    'Que linguagem estamos estudando?': 'python',
    'Quanto é 7 x 8?': '56',
    'Qual é a capital do Brasil?': 'brasília',
    'Quantos dias tem uma semana?': '7',
    'Que função mostra texto na tela?': 'print',
}

pontos = 0
for pergunta, certa in perguntas.items():
    resposta = input(pergunta + ' ').strip().lower()   # ignora espaços e maiúsculas
    if resposta == certa:
        print('Certo!')
        pontos += 1
    else:
        print(f'A resposta era: {certa}')

print(f'Pontuação: {pontos} de {len(perguntas)}')
`,
    codigo: true,
    testada: true,
  },
  'agenda-de-contatos': {
    direcao: `Escreva e teste uma função por vez: primeiro adicionar e listar; buscar vem depois. O menu só chama as funções.`,
    especifica: `Guarde a chave em minúsculas (contatos[nome.lower()]) e o nome bonito junto do telefone. Para buscar, use contatos.get(busca.lower()), que devolve None quando não acha.`,
    solucao: `contatos = {}   # chave em minúsculas -> (nome como foi digitado, telefone)

def adicionar():
    nome = input('Nome: ').strip()
    telefone = input('Telefone: ').strip()
    contatos[nome.lower()] = (nome, telefone)

def buscar():
    achado = contatos.get(input('Buscar: ').strip().lower())   # None se não existir
    if achado:
        print(f'{achado[0]}: {achado[1]}')
    else:
        print('Não encontrado.')

def listar():
    for chave in sorted(contatos):          # ordem alfabética
        nome, telefone = contatos[chave]
        print(f'{nome}: {telefone}')

while True:
    op = input('1) Adicionar 2) Buscar 3) Listar 4) Sair: ')
    if op == '1':
        adicionar()
    elif op == '2':
        buscar()
    elif op == '3':
        listar()
    elif op == '4':
        break
`,
    codigo: true,
    testada: true,
  },
  'controle-de-gastos': {
    direcao: `Primeiro só leia os gastos até a pessoa apertar Enter. Depois pense: onde guardar o total de cada categoria?`,
    especifica: `Um dicionário categoria -> total. gastos[cat] = gastos.get(cat, 0) + valor soma sem erro na primeira vez. A porcentagem é valor / total * 100, e max(gastos, key=gastos.get) dá a maior categoria.`,
    solucao: `gastos = {}   # categoria -> total gasto

while True:
    cat = input('Categoria (Enter para terminar): ').strip().lower()
    if not cat:
        break
    valor = float(input('Valor: '))
    gastos[cat] = gastos.get(cat, 0) + valor    # get(cat, 0): começa do zero

if gastos:
    total = sum(gastos.values())
    print(f'Total: R$ {total:.2f}')
    for cat, v in gastos.items():
        print(f'{cat}: R$ {v:.2f} ({v / total * 100:.1f}%)')
    print('Onde você mais gastou:', max(gastos, key=gastos.get))
else:
    print('Nenhum gasto digitado.')
`,
    codigo: true,
    testada: true,
  },
  'gastos-em-csv': {
    direcao: `Duas partes separadas: gravar uma linha no arquivo e ler o arquivo inteiro. Faça a gravação, abra o CSV e veja a linha lá antes de ler.`,
    especifica: `Abra com open('gastos.csv', 'a', newline='', encoding='utf-8') e use csv.writer(f).writerow([...]). Para ler, csv.reader(f) dá cada linha como lista: some o float(valor) por categoria.`,
    solucao: `import csv
from datetime import date

ARQUIVO = 'gastos.csv'
hoje = date.today().isoformat()          # 2026-12-17

cat = input('Categoria: ').strip().lower()
valor = float(input('Valor: '))

# 'a' acrescenta no fim, sem apagar o que já existe
with open(ARQUIVO, 'a', newline='', encoding='utf-8') as f:
    csv.writer(f).writerow([hoje, cat, valor])

# Lê tudo de novo e soma só o mês atual (os 7 primeiros caracteres: 2026-12)
totais = {}
with open(ARQUIVO, newline='', encoding='utf-8') as f:
    for dia, categoria, v in csv.reader(f):
        if dia[:7] == hoje[:7]:
            totais[categoria] = totais.get(categoria, 0) + float(v)

print('Resumo do mês:')
for c, v in totais.items():
    print(f'  {c}: R$ {v:.2f}')
`,
    codigo: true,
    testada: true,
  },
  'tarefas-que-ficam-salvas': {
    direcao: `Pense no programa como: carregar ao abrir, mexer na lista e salvar depois de cada mudança.`,
    especifica: `Cada tarefa pode ser um dicionário {'texto': ..., 'feita': False}. json.dump grava a lista inteira e json.load lê de volta. Antes de ler, confira se o arquivo existe (os.path.exists).`,
    solucao: `import json
import os

ARQ = 'tarefas.json'
tarefas = []
if os.path.exists(ARQ):                    # na primeira vez o arquivo ainda não existe
    with open(ARQ, encoding='utf-8') as f:
        tarefas = json.load(f)

def salvar():
    with open(ARQ, 'w', encoding='utf-8') as f:
        json.dump(tarefas, f, ensure_ascii=False)   # ensure_ascii=False: guarda acentos legíveis

while True:
    for i, t in enumerate(tarefas, start=1):
        marca = 'x' if t['feita'] else ' '
        print(f'{i}. [{marca}] {t["texto"]}')
    op = input('a) adicionar  c) concluir  s) sair: ').lower()
    if op == 'a':
        tarefas.append({'texto': input('Tarefa: '), 'feita': False})
        salvar()
    elif op == 'c':
        tarefas[int(input('Número: ')) - 1]['feita'] = True
        salvar()
    elif op == 's':
        break
`,
    codigo: true,
    testada: true,
  },
  'diario-no-terminal': {
    direcao: `Faça só a parte de escrever: perguntar e acrescentar uma linha no arquivo. Abra o arquivo no editor para ver. Depois faça a leitura.`,
    especifica: `date.today().strftime('%d/%m/%Y') dá a data. Abra com 'a' para acrescentar. Para as últimas 5, leia com readlines() e pegue linhas[-5:]. Se o arquivo não existir, trate FileNotFoundError.`,
    solucao: `from datetime import date

ARQ = 'diario.txt'
op = input('1) Escrever  2) Ler as últimas 5: ')

if op == '1':
    texto = input('O que você aprendeu hoje? ')
    with open(ARQ, 'a', encoding='utf-8') as f:
        f.write(f"{date.today().strftime('%d/%m/%Y')} - {texto}\\n")
else:
    try:
        with open(ARQ, encoding='utf-8') as f:
            linhas = f.readlines()
        for linha in linhas[-5:]:          # as 5 últimas
            print(linha.strip())
    except FileNotFoundError:
        print('O diário ainda está vazio.')
`,
    codigo: true,
    testada: true,
  },
  'organizador-de-downloads': {
    direcao: `Comece SEM mover nada: só liste os arquivos da pasta de teste e escreva para onde cada um iria. Mover é o último passo.`,
    especifica: `Path(pasta).iterdir() lista o que tem dentro; arquivo.suffix dá a extensão. Um dicionário {'.jpg': 'imagens', ...} decide a pasta. destino.mkdir(exist_ok=True) cria sem reclamar e shutil.move move.`,
    solucao: `from pathlib import Path
import shutil

pasta = Path(input('Pasta de TESTE: ').strip())
TIPOS = {'.jpg': 'imagens', '.png': 'imagens', '.pdf': 'documentos', '.docx': 'documentos',
         '.mp4': 'videos', '.mp3': 'musicas', '.zip': 'compactados'}
de_verdade = input('Mover de verdade? (s/n) ').lower() == 's'   # 'n' só mostra o que faria

resumo = {}
for arq in pasta.iterdir():
    if not arq.is_file():                  # pula as pastas (inclusive as que o programa criou)
        continue
    destino = pasta / TIPOS.get(arq.suffix.lower(), 'outros')
    resumo[destino.name] = resumo.get(destino.name, 0) + 1
    if de_verdade:
        destino.mkdir(exist_ok=True)       # exist_ok: não reclama se a pasta já existe
        shutil.move(str(arq), str(destino / arq.name))
    else:
        print(f'{arq.name} -> {destino.name}/')

for nome, n in resumo.items():
    print(f'{nome}: {n} arquivo(s)')
`,
    codigo: true,
    testada: true,
  },
  'renomear-em-lote': {
    direcao: `Primeiro só mostre o nome antigo e o nome novo de cada arquivo, sem renomear. Quando a lista estiver certa, troque o print pelo rename.`,
    especifica: `Ordene os arquivos com sorted(...) e numere com enumerate(..., start=1). O nome novo é f'{base}-{n:02}{arq.suffix}': :02 põe o zero na frente e suffix mantém a extensão.`,
    solucao: `from pathlib import Path

pasta = Path(input('Pasta de TESTE: ').strip())
base = input('Nome base: ').strip()

arquivos = sorted(a for a in pasta.iterdir() if a.is_file())   # ordem fixa
for n, arq in enumerate(arquivos, start=1):
    novo = pasta / f'{base}-{n:02}{arq.suffix}'   # viagem-01.jpg
    if novo.exists():
        print(f'{novo.name} já existe, pulei.')    # nunca sobrescreve
        continue
    print(f'{arq.name} -> {novo.name}')
    arq.rename(novo)
`,
    codigo: true,
    testada: true,
  },
  'achar-duplicados': {
    direcao: `A ideia: dois arquivos iguais têm o mesmo 'resumo' do conteúdo. Agrupe os arquivos pelo resumo e veja os grupos com mais de um.`,
    especifica: `hashlib.sha256(arq.read_bytes()).hexdigest() dá o resumo. Use um dicionário resumo -> lista de arquivos (setdefault ajuda). Mostre só as listas com len > 1. Não apague nada.`,
    solucao: `from pathlib import Path
import hashlib

pasta = Path(input('Pasta de TESTE: ').strip())
grupos = {}   # resumo do conteúdo -> arquivos com esse conteúdo

for arq in pasta.rglob('*'):               # rglob: inclui as subpastas
    if arq.is_file():
        resumo = hashlib.sha256(arq.read_bytes()).hexdigest()
        grupos.setdefault(resumo, []).append(arq)

achou = False
for lista in grupos.values():
    if len(lista) > 1:                     # mesmo conteúdo em mais de um arquivo
        achou = True
        print('Iguais:')
        for a in lista:
            print('  ', a)
if not achou:
    print('Nenhum arquivo repetido.')
`,
    codigo: true,
    testada: true,
  },
  'backup-de-uma-pasta': {
    direcao: `Três passos: montar o nome da pasta de destino com a data, copiar e avisar. Faça o nome primeiro e mostre na tela.`,
    especifica: `Path(destino) / f'backup-{date.today().isoformat()}' monta o caminho. shutil.copytree(origem, destino) copia tudo. Coloque dentro de try/except FileNotFoundError para a pasta errada.`,
    solucao: `from pathlib import Path
from datetime import date
import shutil

origem = Path(input('Pasta de origem: ').strip())
destino = Path(input('Pasta de destino: ').strip()) / f'backup-{date.today().isoformat()}'

try:
    shutil.copytree(origem, destino)        # copia a pasta inteira
    print('Backup pronto em', destino)
except FileNotFoundError:
    print('Não achei a pasta de origem. Confira o caminho.')
except FileExistsError:
    print('Já existe um backup de hoje nesse destino.')
`,
    codigo: true,
    testada: true,
  },
  'lembrete-de-estudo': {
    direcao: `Uma contagem regressiva: um laço que diminui de 1 em 1 e espera um minuto em cada volta.`,
    especifica: `for falta in range(minutos, 0, -1) conta para trás. time.sleep(60) espera 60 segundos. Para testar rápido, troque 60 por 1 e depois volte.`,
    solucao: `import time

minutos = int(input('Quantos minutos de estudo? '))

for falta in range(minutos, 0, -1):    # 3, 2, 1
    print(f'Faltam {falta} minuto(s)...')
    time.sleep(60)                      # espera 1 minuto (troque por 1 para testar)

print('=' * 30)
print('   HORA DA PAUSA!')
print('=' * 30)
`,
    codigo: true,
    testada: true,
  },
  'validador-de-cadastro': {
    direcao: `Escreva em português o formato de cada dado (ex.: CEP = 5 números, hífen, 3 números). Depois traduza cada frase para uma expressão regular.`,
    especifica: `re.fullmatch(padrão, texto) só aceita se o texto inteiro seguir o padrão. CEP: r'\\d{5}-\\d{3}'. E-mail simples: algo, @, algo, ponto, algo. Cada validação vira uma função que devolve True ou False.`,
    solucao: `import re

def email_ok(t):
    return re.fullmatch(r'[^@\\s]+@[^@\\s]+\\.[^@\\s]+', t) is not None   # algo@algo.algo

def cep_ok(t):
    return re.fullmatch(r'\\d{5}-\\d{3}', t) is not None                # 00000-000

def celular_ok(t):
    return re.fullmatch(r'\\(?\\d{2}\\)?\\s?9\\d{4}-?\\d{4}', t) is not None  # (11) 91234-5678

for nome, valida in [('E-mail', email_ok), ('CEP', cep_ok), ('Celular', celular_ok)]:
    valor = input(f'{nome}: ').strip()
    print(f'{nome}:', 'certo' if valida(valor) else 'errado')
`,
    codigo: true,
    testada: true,
  },
  'bichinho-virtual': {
    direcao: `Comece pela classe com nome, fome e energia e um método só (comer). Crie um bichinho, chame comer e mostre os valores.`,
    especifica: `Guarde self._fome e self._energia. Um método _limitar(valor) com max(0, min(10, valor)) mantém tudo entre 0 e 10; use em todo método que muda um valor. __str__ deixa o print bonito.`,
    solucao: `class Bichinho:
    def __init__(self, nome):
        self.nome = nome
        self._fome = 5        # _ na frente: "mude só pelos métodos"
        self._energia = 5

    def _limitar(self, valor):
        return max(0, min(10, valor))   # sempre entre 0 e 10

    def comer(self):
        self._fome = self._limitar(self._fome - 3)

    def brincar(self):
        self._fome = self._limitar(self._fome + 2)
        self._energia = self._limitar(self._energia - 3)

    def dormir(self):
        self._energia = self._limitar(self._energia + 5)

    def __str__(self):
        return f'{self.nome}: fome {self._fome}/10, energia {self._energia}/10'

pet = Bichinho(input('Nome do bichinho: '))
acoes = {'1': pet.comer, '2': pet.brincar, '3': pet.dormir}
while True:
    print(pet)
    op = input('1) comer 2) brincar 3) dormir 4) sair: ')
    if op == '4':
        break
    if op in acoes:
        acoes[op]()
`,
    codigo: true,
    testada: true,
  },
  'rpg-de-texto': {
    direcao: `Faça só o mapa e o andar entre as salas. Sem itens, sem vida. Quando andar funcionar, acrescente uma coisa por vez.`,
    especifica: `salas = {'entrada': {'texto': ..., 'saidas': {'norte': 'salão'}}}. A sala atual é só um nome; andar = atual = salas[atual]['saidas'][direção]. Confira se a direção existe antes.`,
    solucao: `class Jogador:
    def __init__(self):
        self.vida = 3          # a vida fica para a versão turbinada (armadilhas)
        self.mochila = []

salas = {
    'entrada': {'texto': 'Um corredor escuro. Saídas: norte.', 'saidas': {'norte': 'salão'}},
    'salão': {'texto': 'Um salão enorme. Saídas: sul, leste, oeste.',
              'saidas': {'sul': 'entrada', 'leste': 'cozinha', 'oeste': 'porão'}},
    'cozinha': {'texto': 'Uma cozinha velha. Saídas: oeste.', 'saidas': {'oeste': 'salão'}, 'item': 'chave'},
    'porão': {'texto': 'Uma porta trancada ao norte. Saídas: leste, norte.', 'saidas': {'leste': 'salão', 'norte': 'tesouro'}},
    'tesouro': {'texto': 'Você achou o tesouro!', 'saidas': {}},
}

jogador, atual = Jogador(), 'entrada'
while True:
    sala = salas[atual]
    print('\\n' + sala['texto'])
    if atual == 'tesouro':
        print('Vitória!')
        break
    if sala.get('item') and sala['item'] not in jogador.mochila:
        jogador.mochila.append(sala['item'])
        print('Você pegou:', sala['item'])
    ir = input('Para onde? ').strip().lower()
    if ir not in sala['saidas']:
        print('Não dá para ir por aí.')
        continue
    if sala['saidas'][ir] == 'tesouro' and 'chave' not in jogador.mochila:
        print('A porta está trancada. Falta algo...')
        continue
    atual = sala['saidas'][ir]
`,
    codigo: true,
    testada: true,
  },
  'agenda-no-sqlite': {
    direcao: `Faça primeiro só criar a tabela e cadastrar um contato. Feche, abra de novo e liste: se ele continua lá, o resto é repetir o padrão.`,
    especifica: `sqlite3.connect('agenda.db') abre ou cria o arquivo. Use '?' no lugar de cada valor (INSERT ... VALUES (?, ?, ?)) e passe uma tupla. Depois de INSERT, UPDATE ou DELETE, chame con.commit().`,
    solucao: `import sqlite3

con = sqlite3.connect('agenda.db')   # cria o arquivo se não existir
con.execute('CREATE TABLE IF NOT EXISTS contatos (id INTEGER PRIMARY KEY, nome TEXT, telefone TEXT, email TEXT)')

def listar():
    for linha in con.execute('SELECT id, nome, telefone, email FROM contatos ORDER BY nome'):
        print(*linha)

while True:
    op = input('1) cadastrar 2) listar 3) alterar telefone 4) apagar 5) sair: ')
    if op == '1':
        dados = (input('Nome: '), input('Telefone: '), input('E-mail: '))
        con.execute('INSERT INTO contatos (nome, telefone, email) VALUES (?, ?, ?)', dados)   # ? evita SQL injection
        con.commit()                      # sem commit, nada é gravado
    elif op == '2':
        listar()
    elif op == '3':
        telefone, id_ = input('Novo telefone: '), input('Id: ')
        con.execute('UPDATE contatos SET telefone = ? WHERE id = ?', (telefone, id_))
        con.commit()
    elif op == '4':
        con.execute('DELETE FROM contatos WHERE id = ?', (input('Id: '),))
        con.commit()
    elif op == '5':
        break
con.close()
`,
    codigo: true,
    testada: true,
  },
  'consultar-api-publica': {
    direcao: `Abra o endereço da API no navegador com um CEP conhecido. O que aparece é o JSON que o programa vai receber: escolha os campos olhando ali.`,
    especifica: `urllib.request.urlopen(endereço) busca a página e json.load(resposta) vira dicionário. Na ViaCEP, CEP inexistente volta com 'erro'. Coloque a busca dentro de try/except urllib.error.URLError para a falta de internet.`,
    solucao: `import json
import urllib.request
import urllib.error

cep = input('CEP: ').replace('-', '').strip()
if len(cep) != 8 or not cep.isdigit():
    print('O CEP precisa ter 8 números.')
else:
    try:
        with urllib.request.urlopen(f'https://viacep.com.br/ws/{cep}/json/', timeout=10) as r:
            dados = json.load(r)          # o JSON vira um dicionário
        if dados.get('erro'):
            print('CEP não encontrado.')
        else:
            print(f"{dados['logradouro']}, {dados['bairro']} - {dados['localidade']}/{dados['uf']}")
    except urllib.error.URLError:
        print('Sem internet ou o site não respondeu. Tente de novo.')
`,
    codigo: true,
    testada: true,
  },
  'resumo-de-planilha': {
    direcao: `Primeiro só leia e mostre as 5 primeiras linhas. Olhe os nomes das colunas: eles são o que você vai usar no resto.`,
    especifica: `pd.read_csv(arquivo) lê; df.head() mostra o começo. df.groupby('categoria')['valor'].sum() faz o resumo; .sort_values(ascending=False) põe o maior em cima.`,
    solucao: `import pandas as pd

# O CSV do desafio de gastos não tem cabeçalho: names dá nome às colunas
df = pd.read_csv('gastos.csv', names=['data', 'categoria', 'valor'])
print(df.head())

resumo = df.groupby('categoria')['valor'].sum().sort_values(ascending=False)
print(resumo)

print('Total da planilha:', df['valor'].sum(), '| total do resumo:', resumo.sum())   # os dois batem
print('Maior grupo:', resumo.index[0], '| menor:', resumo.index[-1])
`,
    codigo: true,
    testada: false,
  },
  'limpar-planilha': {
    direcao: `Um problema por vez, e conte antes e depois de cada passo. Se o número mudou como você esperava, o passo funcionou.`,
    especifica: `df.drop_duplicates() tira linhas repetidas; df.isna().sum() conta vazios por coluna; dropna ou fillna resolvem os vazios. Padronize textos com .str.strip().str.title() antes de procurar repetidas.`,
    solucao: `import pandas as pd

df = pd.read_csv('bagunca.csv')
print('Linhas no começo:', len(df))

df['nome'] = df['nome'].str.strip().str.title()   # padroniza antes de comparar

antes = len(df)
df = df.drop_duplicates()
print('Repetidas removidas:', antes - len(df))

print('Vazios por coluna:')
print(df.isna().sum())

antes = len(df)
df = df.dropna(subset=['nome'])                   # sem nome não serve
print('Sem nome removidas:', antes - len(df))
df = df.fillna({'cidade': 'não informada'})       # vazio em cidade: preenche

df.to_csv('limpo.csv', index=False)
print('Linhas no fim:', len(df))
`,
    codigo: true,
    testada: false,
  },
  'buscar-texto-em-pdfs': {
    direcao: `Comece com um PDF só e mostre o texto da primeira página. Depois passe por todas as páginas e, por último, por todos os arquivos.`,
    especifica: `Com o ambiente virtual ativo, python -m pip install pypdf. PdfReader(arquivo).pages dá as páginas e pagina.extract_text() o texto (pode vir vazio). enumerate(..., start=1) dá o número da página.`,
    solucao: `# Antes: python -m venv .venv, ative o ambiente e rode: python -m pip install pypdf
from pathlib import Path
from pypdf import PdfReader

pasta = Path(input('Pasta com PDFs: ').strip())
palavra = input('Palavra: ').strip().lower()

for arq in pasta.glob('*.pdf'):
    leitor = PdfReader(arq)
    tem_texto = False
    for n, pagina in enumerate(leitor.pages, start=1):
        texto = (pagina.extract_text() or '').lower()   # página sem texto vira texto vazio
        if texto.strip():
            tem_texto = True
        if palavra in texto:
            print(f'{arq.name}, página {n}')
    if not tem_texto:
        print(f'{arq.name}: sem texto (talvez seja imagem escaneada)')
`,
    codigo: true,
    testada: false,
  },
  'chat-que-devolve-json': {
    direcao: `Teste o prompt primeiro conversando com o modelo, sem código. Quando ele responder só o JSON, aí sim leve o prompt para o programa.`,
    especifica: `No Ollama, envie para http://localhost:11434/api/generate um JSON com model, prompt, stream: false e format: 'json'. A resposta vem no campo 'response'. Leia com json.loads dentro de try/except json.JSONDecodeError.`,
    solucao: `import json
import urllib.request

PROMPT = """Transforme a frase em JSON com os campos valor (número), categoria e quando.
Responda SÓ com o JSON. Exemplo: {"valor": 12.5, "categoria": "transporte", "quando": "hoje"}
Frase: """

frase = input('Frase do gasto: ')
pedido = json.dumps({'model': 'llama3.2', 'prompt': PROMPT + frase, 'stream': False, 'format': 'json'}).encode()
req = urllib.request.Request('http://localhost:11434/api/generate', data=pedido,
                             headers={'Content-Type': 'application/json'})
with urllib.request.urlopen(req, timeout=120) as r:
    texto = json.load(r)['response']     # o que o modelo escreveu

try:
    dados = json.loads(texto)
    print('Valor:', dados.get('valor'), '| Categoria:', dados.get('categoria'), '| Quando:', dados.get('quando'))
except json.JSONDecodeError:
    print('O modelo não devolveu um JSON válido. Tente de novo ou melhore o exemplo do prompt.')
`,
    codigo: true,
    testada: false,
  },
  'resumidor-local': {
    direcao: `Primeiro leia o arquivo e mostre o começo dele na tela. Depois mande para o modelo um texto pequeno e veja a resposta. Salvar é o último passo.`,
    especifica: `Path(arquivo).read_text(encoding='utf-8') lê o texto. Peça no prompt '3 tópicos curtos começando com - '. Envie para http://localhost:11434/api/generate com stream: false e salve o campo 'response' com write_text.`,
    solucao: `import json
import urllib.request
from pathlib import Path

arq = Path(input('Arquivo de texto: ').strip())
texto = arq.read_text(encoding='utf-8')

prompt = 'Resuma o texto abaixo em 3 tópicos curtos, em português, cada um começando com "- ".\\n\\n' + texto
pedido = json.dumps({'model': 'llama3.2', 'prompt': prompt, 'stream': False}).encode()
req = urllib.request.Request('http://localhost:11434/api/generate', data=pedido,
                             headers={'Content-Type': 'application/json'})
with urllib.request.urlopen(req, timeout=300) as r:
    resumo = json.load(r)['response']

print(resumo)
saida = arq.with_name(arq.stem + '-resumo.txt')   # notas.txt -> notas-resumo.txt
saida.write_text(resumo, encoding='utf-8')
print('Salvo em', saida)
`,
    codigo: true,
    testada: false,
  },
});
