"""
SUBIR A VERSÃO DO SITE
---------------------------------------------------------------------
Como usar (no terminal, dentro da pasta do site):
    python ferramentas/subir-versao.py              atualização normal:  2.0 -> 2.1, build + 1
    python ferramentas/subir-versao.py --grande     mudança grande:      2.7 -> 3.0, build + 1
    python ferramentas/subir-versao.py --ver        só mostra a versão atual, sem mudar nada

São dois números:
  - a VERSÃO, "MAIOR.MENOR" (2.0, 2.1 ... 2.10, 3.0), é a que a pessoa vê em Ajustes. MENOR não é decimal: depois do 2.9 vem o 2.10;
  - o BUILD (148, 149, 150...) é o contador interno. Só cresce, nunca recomeça, nem com --grande. É por ele que o
    site sabe que há versão nova, que o navegador busca os arquivos de novo e que o cache sem internet troca.

Cada vez que roda, faz tudo junto:
  1. troca todos os ?v=BUILD do index.html (o navegador busca os arquivos novos);
  2. troca o cache do service worker (sw.js) para constante-vBUILD (o modo sem internet troca de arquivos);
  3. grava em js/versao.js o build (site), a versão (numero), o cache e a data e hora de agora;
  4. carimba com o build as novidades de hoje ainda sem "versao" (js/novidades.js).

Não precisa instalar nada. A data gravada é a de quando você rodou isto,
não a de quando os arquivos foram enviados ao GitHub.
"""
import datetime
import pathlib
import re
import sys

PASTA = pathlib.Path(__file__).resolve().parent.parent
INDEX, SW, VERSAO = PASTA / 'index.html', PASTA / 'sw.js', PASTA / 'js' / 'versao.js'


def ler(caminho):
    return caminho.read_text(encoding='utf-8')


def gravar(caminho, texto):
    # newline='' mantém o fim de linha como já está no arquivo.
    with open(caminho, 'w', encoding='utf-8', newline='') as arquivo:
        arquivo.write(texto)


# '2.7' -> '2.8'; com grande, '3.0'. Sem número gravado (até o build 147 só havia o contador): começa em 2.0.
def proximo_numero(numero, grande=False):
    if not numero:
        return '2.0'
    maior, menor = map(int, numero.split('.'))
    return f'{maior + 1}.0' if grande else f'{maior}.{menor + 1}'


# Devolve (build, versão, número do cache).
def atual():
    versoes = set(re.findall(r'\?v=(\d+)', ler(INDEX)))
    if len(versoes) != 1:
        raise SystemExit(f'O index.html tem versões diferentes misturadas: {sorted(versoes)}. Deixe todas iguais antes.')
    cache = re.search(r"const CAIXA = 'constante-v(\d+)'", ler(SW))
    if not cache:
        raise SystemExit('Não achei "const CAIXA = \'constante-vN\'" no sw.js.')
    texto = ler(VERSAO) if VERSAO.exists() else ''
    numero = re.search(r"numero: '(\d+\.\d+)'", texto)
    if 'numero:' in texto and not numero:
        raise SystemExit('Não entendi o "numero" do js/versao.js. Ele precisa ser como \'2.0\'.')
    return int(versoes.pop()), numero.group(1) if numero else '', int(cache.group(1))


def main():
    for saida in (sys.stdout, sys.stderr):
        if hasattr(saida, 'reconfigure'):
            saida.reconfigure(encoding='utf-8')
    opcoes = sys.argv[1:]
    estranhas = [x for x in opcoes if x not in ('--grande', '--ver')]
    if estranhas:
        raise SystemExit(f'Não conheço {" ".join(estranhas)}. Use sem nada, com --grande ou com --ver. Nada mudou.')
    build, numero, cache = atual()
    if '--ver' in opcoes:
        print(f'Versão atual: {numero or "(sem número)"}, build {build}, cache constante-v{cache}.')
        print((ler(VERSAO) if VERSAO.exists() else 'js/versao.js ainda não existe.').strip())
        return
    novo_build = max(build, cache) + 1   # nunca repete nem volta
    novo_numero = proximo_numero(numero, '--grande' in opcoes)
    agora = datetime.datetime.now().astimezone().isoformat(timespec='seconds')
    gravar(INDEX, re.sub(r'\?v=\d+', f'?v={novo_build}', ler(INDEX)))
    gravar(SW, re.sub(r"const CAIXA = 'constante-v\d+'", f"const CAIXA = 'constante-v{novo_build}'", ler(SW)))
    gravar(VERSAO, (
        '/* Versão do site. Este arquivo é escrito pela ferramenta ferramentas/subir-versao.py: não edite à mão.\n'
        '   site   -> o build: contador interno, só cresce. É ele que diz se há versão nova.\n'
        "   numero -> a versão que a pessoa vê, 'MAIOR.MENOR'.\n"
        '   data   -> quando a versão foi preparada neste computador (não quando foi enviada ao GitHub). */\n'
        f"const VERSAO = {{ site: {novo_build}, numero: '{novo_numero}', cache: 'constante-v{novo_build}', data: '{agora}' }};\n"
    ))
    print(f'Pronto: versão {numero or build} -> {novo_numero}, build {build} -> {novo_build}, cache constante-v{cache} -> constante-v{novo_build}, data {agora}.')
    carimbar_novidades(novo_build)


# Novidades por DIA (js/novidades.js). As novidades escritas no dia de hoje SEM "versao"
# são as desta atualização: ganham "versao: BUILD" (o contador, não o 2.x). Se o dia de hoje não existe, ele é criado
# (vazio) e a ferramenta avisa. O dia é o de Brasília (UTC-3: o Brasil não tem mais horário de verão).
def carimbar_novidades(build):
    arquivo = PASTA / 'js' / 'novidades.js'
    if not arquivo.exists():
        return
    texto = ler(arquivo)
    hoje = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d')
    marca = f"dia: '{hoje}'"
    if marca not in texto:
        novo_dia = f"  {{\n    dia: '{hoje}', itens: [\n    ],\n  }},\n"
        texto = texto.replace('const NOVIDADES = [\n', 'const NOVIDADES = [\n' + novo_dia, 1)
        gravar(arquivo, texto)
        print(f'AVISO: não há novidade escrita para hoje ({hoje}). Criei o dia vazio em js/novidades.js: escreva lá')
        print("  { titulo: '...', texto: 'Uma frase: o que é e o que você ganha.', ir: '#/tela' },")
        print('  e rode de novo, se quiser que a janela de Novidades conte o que mudou.')
        return
    inicio = texto.index(marca)
    fim = texto.find("dia: '", inicio + len(marca))
    fim = len(texto) if fim < 0 else fim
    bloco = texto[inicio:fim]
    novo_bloco, quantas = re.subn(r'^(\s*)\{ titulo:', rf'\1{{ versao: {build}, titulo:', bloco, flags=re.M)
    if quantas:
        gravar(arquivo, texto[:inicio] + novo_bloco + texto[fim:])
        print(f'Novidades: {quantas} novidade(s) de hoje ({hoje}) entraram nesta atualização (build {build}).')
    else:
        print(f'AVISO: nenhuma novidade nova para hoje ({hoje}) nesta atualização. Para contar o que mudou, escreva no dia de hoje')
        print("  em js/novidades.js uma linha { titulo: '...', texto: '...', ir: '#/tela' }, (sem \"versao\") antes de rodar esta ferramenta.")


if __name__ == '__main__':
    main()
