"""
GERAR AS COLEÇÕES SLANG E PHRASAL VERBS DO CURSO DE INGLÊS
---------------------------------------------------------------------
Lê as fontes particulares (fora do GitHub) e escreve os arquivos PÚBLICOS em cursos/ingles/deck/:
    slang.json      os 720 cartões de slang, em colunas (um arquivo só)
    phrasal.json    os 360 cartões de phrasal verbs, em colunas (um arquivo só)
    colecoes.json   o índice pequeno: contagens por coleção, por nível (vocabulário e phrasal) e por Tier (slang),
                    o arquivo e o resumo (hash) de cada coleção e os IDs de conteúdo vulgar ou ofensivo.
                    A tela "O que estudar" abre só com ele, sem baixar os decks.

Fontes: notas-privadas/deck-fonte/deck-slang-fonte.json e deck-phrasal-fonte.json.
O vocabulário (a1.json ... b2.json e indice.json) NÃO é tocado: as contagens dele vêm do indice.json já publicado.

Como usar (no terminal, dentro da pasta do site):
    python ferramentas/gerar-colecoes.py
    python ferramentas/gerar-colecoes.py --conferir        só confere as fontes, sem escrever nada
    python ferramentas/gerar-colecoes.py --destino pasta   escreve em outra pasta (para testar)

Regras (as mesmas do vocabulário, em ferramentas/gerar-deck.py):
- Só entram os campos de CAMPOS_*. Texto seguro: só <b>, <i> e <br> sobrevivem.
- O ID nunca muda: é por ele que o progresso de cada pessoa é guardado.
- Cada coleção tem versão própria, que sobe quando o conteúdo dela muda. Cartões que saem entram em "removidos".
- A nota do SL0154 (que cita um prêmio de dicionário) não é publicada.
- No fim, confere que nenhum arquivo público cita a pasta particular, o .apkg ou um campo que não é público.
Não precisa instalar nada.
"""
import hashlib
import importlib.util
import json
import pathlib
import re
import sys

PASTA = pathlib.Path(__file__).resolve().parent.parent
FONTES = PASTA / 'notas-privadas' / 'deck-fonte'
DESTINO = PASTA / 'cursos' / 'ingles' / 'deck'

# Reaproveita o texto seguro do gerador do vocabulário.
sys.dont_write_bytecode = True   # importar o gerar-deck.py não deixa __pycache__ na pasta do site
_spec = importlib.util.spec_from_file_location('gerar_deck', PASTA / 'ferramentas' / 'gerar-deck.py')
_deck = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(_deck)
texto_seguro, compacto = _deck.texto_seguro, _deck.compacto

NIVEIS = ['A1', 'A2', 'B1', 'B2']
TIERS = ['S', 'A', 'B', 'C']
# A ordem aqui é a ordem das colunas nos arquivos públicos. Só acrescente no FIM.
CAMPOS_SLANG = ['ID', 'Rank', 'Expression', 'Meaning', 'Portuguese', 'Example', 'Example_Translation', 'Register', 'Tier',
                'Context', 'Region', 'Origin', 'Status', 'Notes', 'Production', 'Categories']
CAMPOS_PHRASAL = ['ID', 'Rank', 'Phrasal_Verb', 'Meaning_PTBR', 'Definition_EN', 'Example_EN', 'Example_PTBR', 'CEFR',
                  'Separable', 'Transitive', 'Register']
REGISTROS_SLANG = ['informal', 'very informal', 'vulgar', 'offensive']
STATUS_SLANG = ['established', 'current', 'trend-dependent']
SEM_NOTA = {'SL0154'}   # a nota cita um prêmio de dicionário: fica fora da publicação
PROIBIDO = re.compile(r'notas-privadas|deck-fonte|\.apkg|apkg|Word of the Year', re.I)
LIMITE = 400
ID_SLANG, ID_PHRASAL = re.compile(r'^SL\d{4}$'), re.compile(r'^PV\d{4}$')


def limpar_cartao(c, campos, erros):
    novo = {}
    for k in campos:
        v = c.get(k, '')
        if k == 'Rank':
            if not isinstance(v, int) or v < 1: erros.append(f'{c.get("ID")}: Rank inválido ({v!r})')
            novo[k] = v if isinstance(v, int) else 0
        elif k == 'Production':
            novo[k] = 1 if v is True else 0
        elif k == 'Categories':
            lista = v if isinstance(v, list) else []
            novo[k] = ', '.join(texto_seguro(x) for x in lista if texto_seguro(x))
        else:
            t = texto_seguro(v)
            if len(t) > LIMITE: erros.append(f'{c.get("ID")}: {k} passou de {LIMITE} caracteres')
            novo[k] = t
    return novo


def conferir(nome, cartoes, campos, padrao_id, termo, grupo, grupos, total):
    erros, vistos, ranks, limpos = [], set(), set(), []
    for c in cartoes:
        if not isinstance(c, dict): erros.append(f'{nome}: item que não é objeto'); continue
        novo = limpar_cartao(c, campos, erros)
        cid = novo['ID']
        if not padrao_id.match(cid): erros.append(f'{nome}: ID fora do padrão ({cid!r})')
        if cid in vistos: erros.append(f'{cid}: ID repetido')
        vistos.add(cid)
        if novo['Rank'] in ranks: erros.append(f'{cid}: Rank repetido')
        ranks.add(novo['Rank'])
        if not novo[termo]: erros.append(f'{cid}: sem {termo}')
        if novo[grupo] not in grupos: erros.append(f'{cid}: {grupo} "{novo[grupo]}" fora de {", ".join(grupos)}')
        if cid in SEM_NOTA: novo['Notes'] = ''
        limpos.append(novo)
    if sorted(ranks) != list(range(1, len(limpos) + 1)): erros.append(f'{nome}: Rank não vai de 1 a {len(limpos)} sem buracos')
    if total is not None and total != len(limpos): erros.append(f'{nome}: "total" diz {total}, mas há {len(limpos)} cartões')
    limpos.sort(key=lambda c: (c['Rank'], c['ID']))
    return limpos, erros


def linha(c, campos):
    valores = [c[k] for k in campos]
    while valores and valores[-1] in ('', None, 0) and len(valores) > 3: valores.pop()
    return valores


def main():
    for saida in (sys.stdout, sys.stderr):
        if hasattr(saida, 'reconfigure'): saida.reconfigure(encoding='utf-8')
    args = sys.argv[1:]
    destino = pathlib.Path(args[args.index('--destino') + 1]) if '--destino' in args else DESTINO
    fontes = {}
    for nome in ('slang', 'phrasal'):
        caminho = FONTES / f'deck-{nome}-fonte.json'
        if not caminho.exists(): raise SystemExit(f'Não achei a fonte {caminho.name} em notas-privadas/deck-fonte/.')
        fontes[nome] = json.loads(caminho.read_text(encoding='utf-8'))
    slang, e1 = conferir('slang', fontes['slang'].get('cartoes', []), CAMPOS_SLANG, ID_SLANG, 'Expression', 'Tier', TIERS, fontes['slang'].get('total'))
    phrasal, e2 = conferir('phrasal', fontes['phrasal'].get('cartoes', []), CAMPOS_PHRASAL, ID_PHRASAL, 'Phrasal_Verb', 'CEFR', NIVEIS, fontes['phrasal'].get('total'))
    erros = e1 + e2
    for c in slang:
        if c['Register'] not in REGISTROS_SLANG: erros.append(f'{c["ID"]}: Register "{c["Register"]}" desconhecido')
        if c['Status'] not in STATUS_SLANG: erros.append(f'{c["ID"]}: Status "{c["Status"]}" desconhecido')
    if erros:
        for e in erros[:40]: print('ERRO:', e)
        raise SystemExit(f'{len(erros)} erro(s) nas fontes. Nada foi escrito.')
    vulgares = [c['ID'] for c in slang if c['Register'] in ('vulgar', 'offensive')]
    print(f'Fontes ok: slang {len(slang)} cartões ({sum(c["Production"] for c in slang)} com produção, {len(vulgares)} vulgares ou ofensivos); '
          f'phrasal {len(phrasal)} cartões ({len({c["Phrasal_Verb"].lower() for c in phrasal})} verbos).')
    if '--conferir' in args: return

    vocab = json.loads((destino / 'indice.json').read_text(encoding='utf-8')) if (destino / 'indice.json').exists() else json.loads((DESTINO / 'indice.json').read_text(encoding='utf-8'))
    velho = {}
    if (destino / 'colecoes.json').exists(): velho = json.loads((destino / 'colecoes.json').read_text(encoding='utf-8'))
    velhas = {c['id']: c for c in velho.get('colecoes', [])}
    destino.mkdir(parents=True, exist_ok=True)
    colecoes = [{'id': 'vocab', 'nome': 'Vocabulário', 'cartoes': vocab['total'], 'producao': vocab.get('producao', 0),
                 'niveis': {n['id']: n['cartoes'] for n in vocab['niveis']}, 'versao': vocab['versao']}]
    for nome, lista, campos, grupo, grupos in (('slang', slang, CAMPOS_SLANG, 'Tier', TIERS), ('phrasal', phrasal, CAMPOS_PHRASAL, 'CEFR', NIVEIS)):
        corpo = compacto({'colecao': nome, 'campos': campos, 'cartoes': [linha(c, campos) for c in lista]})
        resumo = hashlib.sha256(corpo.encode('utf-8')).hexdigest()[:12]
        antes = velhas.get(nome, {})
        ids_velhos = set()
        if (destino / f'{nome}.json').exists():
            ids_velhos = {r[0] for r in json.loads((destino / f'{nome}.json').read_text(encoding='utf-8'))['cartoes']}
        ids = {c['ID'] for c in lista}
        removidos = sorted((set(antes.get('removidos', [])) | (ids_velhos - ids)) - ids)
        (destino / f'{nome}.json').write_text(corpo, encoding='utf-8')
        versao = antes.get('versao', 0) + (1 if resumo != antes.get('hash') else 0)
        info = {'id': nome, 'nome': 'Slang' if nome == 'slang' else 'Phrasal verbs', 'arquivo': f'{nome}.json', 'hash': resumo, 'versao': max(versao, 1),
                'bytes': len(corpo.encode('utf-8')), 'cartoes': len(lista), 'producao': sum(c.get('Production', 0) for c in lista),
                ('tiers' if nome == 'slang' else 'niveis'): {g: sum(1 for c in lista if c[grupo] == g) for g in grupos}, 'removidos': removidos}
        if nome == 'slang':
            info['vulgares'] = vulgares
            info['vulgaresPorTier'] = {g: sum(1 for c in lista if c[grupo] == g and c['ID'] in vulgares) for g in grupos}
        colecoes.append(info)
    indice = {'formato': 1, 'colecoes': colecoes}
    (destino / 'colecoes.json').write_text(compacto(indice), encoding='utf-8')

    # Conferência final: nenhum arquivo público cita a pasta particular, o .apkg ou campos que não são públicos.
    permitidos = set(CAMPOS_SLANG) | set(CAMPOS_PHRASAL)
    problemas = []
    for arq in ('slang.json', 'phrasal.json', 'colecoes.json'):
        texto = (destino / arq).read_text(encoding='utf-8')
        if PROIBIDO.search(texto): problemas.append(f'{arq}: cita algo particular ({PROIBIDO.search(texto).group(0)})')
        dados = json.loads(texto)
        if 'campos' in dados and set(dados['campos']) - permitidos: problemas.append(f'{arq}: campo não público {set(dados["campos"]) - permitidos}')
    if problemas:
        for p in problemas: print('ERRO:', p)
        raise SystemExit('Arquivos públicos com problema: confira antes de publicar.')
    print('Escrito: ' + ', '.join(f'{c["id"]} {c["cartoes"]} cartões ({c.get("bytes", 0) / 1024:.0f} KB, versão {c["versao"]})' for c in colecoes[1:])
          + f'; colecoes.json {(destino / "colecoes.json").stat().st_size} bytes. Conferência: nada particular nos arquivos públicos.')


if __name__ == '__main__':
    main()
