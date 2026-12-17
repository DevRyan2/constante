"""
SUBIR A VERSÃO DO SITE
---------------------------------------------------------------------
Faz três coisas de uma vez, sempre juntas:
  1. troca todos os ?v=N do index.html por ?v=N+1 (o navegador busca os arquivos novos);
  2. troca o cache do service worker (sw.js) de constante-vK para constante-vK+1 (o modo sem internet troca de arquivos);
  3. grava em js/versao.js a versão, o cache e a data e hora de agora (aparece em Ajustes > Sobre este site).

Como usar (no terminal, dentro da pasta do site):
    python ferramentas/subir-versao.py              sobe a versão
    python ferramentas/subir-versao.py --ver        só mostra a versão atual, sem mudar nada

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


def atual():
    versoes = set(re.findall(r'\?v=(\d+)', ler(INDEX)))
    if len(versoes) != 1:
        raise SystemExit(f'O index.html tem versões diferentes misturadas: {sorted(versoes)}. Deixe todas iguais antes.')
    cache = re.search(r"const CAIXA = 'constante-v(\d+)'", ler(SW))
    if not cache:
        raise SystemExit('Não achei "const CAIXA = \'constante-vN\'" no sw.js.')
    return int(versoes.pop()), int(cache.group(1))


def main():
    for saida in (sys.stdout, sys.stderr):
        if hasattr(saida, 'reconfigure'):
            saida.reconfigure(encoding='utf-8')
    site, cache = atual()
    if '--ver' in sys.argv:
        print(f'Versão atual: ?v={site}, cache constante-v{cache}.')
        print((ler(VERSAO) if VERSAO.exists() else 'js/versao.js ainda não existe.').strip())
        return
    novo_site, novo_cache = site + 1, cache + 1
    agora = datetime.datetime.now().astimezone().isoformat(timespec='seconds')
    gravar(INDEX, re.sub(r'\?v=\d+', f'?v={novo_site}', ler(INDEX)))
    gravar(SW, re.sub(r"const CAIXA = 'constante-v\d+'", f"const CAIXA = 'constante-v{novo_cache}'", ler(SW)))
    gravar(VERSAO, (
        '/* Versão do site. Este arquivo é escrito pela ferramenta ferramentas/subir-versao.py: não edite à mão.\n'
        '   data -> quando a versão foi preparada neste computador (não quando foi enviada ao GitHub). */\n'
        f"const VERSAO = {{ site: {novo_site}, cache: 'constante-v{novo_cache}', data: '{agora}' }};\n"
    ))
    print(f'Pronto: ?v={site} -> ?v={novo_site}, cache constante-v{cache} -> constante-v{novo_cache}, data {agora}.')
    carimbar_novidades(novo_site)


# Novidades por DIA (js/novidades.js). As novidades escritas no dia de hoje SEM "versao"
# são as desta atualização: ganham "versao: N". Se o dia de hoje não existe, ele é criado
# (vazio) e a ferramenta avisa. O dia é o de Brasília (UTC-3: o Brasil não tem mais horário de verão).
def carimbar_novidades(novo_site):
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
    novo_bloco, quantas = re.subn(r'^(\s*)\{ titulo:', rf'\1{{ versao: {novo_site}, titulo:', bloco, flags=re.M)
    if quantas:
        gravar(arquivo, texto[:inicio] + novo_bloco + texto[fim:])
        print(f'Novidades: {quantas} novidade(s) de hoje ({hoje}) entraram nesta atualização (versao {novo_site}).')
    else:
        print(f'AVISO: nenhuma novidade nova para hoje ({hoje}) nesta atualização. Para contar o que mudou, escreva no dia de hoje')
        print("  em js/novidades.js uma linha { titulo: '...', texto: '...', ir: '#/tela' }, (sem \"versao\") antes de rodar esta ferramenta.")


if __name__ == '__main__':
    main()
