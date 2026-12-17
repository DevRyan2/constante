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
    # Lembrete: as novidades aparecem para quem já usa o site (js/novidades.js, uma entrada por versão).
    novidades = PASTA / 'js' / 'novidades.js'
    tem = novidades.exists() and re.search(rf'versao:\s*{novo_site}\b', ler(novidades))
    if tem:
        print(f'Novidades: a versão {novo_site} já tem texto em js/novidades.js.')
    else:
        print(f'Lembrete: se esta versão tem novidades para contar, escreva em js/novidades.js uma entrada com "versao: {novo_site}" (3 a 6 itens curtos). Sem entrada, a janela de novidades não aparece.')


if __name__ == '__main__':
    main()
