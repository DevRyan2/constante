"""
GERAR O DECK DE INGLÊS DO SITE
---------------------------------------------------------------------
Lê a fonte do deck (fora do GitHub) e escreve os arquivos PÚBLICOS em cursos/ingles/deck/:
    indice.json   versão do deck, contagem por nível, campos e cartões que saíram
    a1.json, a2.json, b1.json, b2.json   um arquivo por nível, em JSON compacto

Como usar (no terminal, dentro da pasta do site):
    python ferramentas/gerar-deck.py
    python ferramentas/gerar-deck.py --fonte outro-arquivo.json
    python ferramentas/gerar-deck.py --conferir     só confere a fonte, sem escrever nada
    python ferramentas/gerar-deck.py --destino pasta  escreve em outra pasta (para testar uma versão nova)

Regras:
- Só entram os campos de CAMPOS_PUBLICOS. Fonte, links de fonte, controle de qualidade e o resto
  nunca saem da fonte. Generate_Production só decide quais cartões têm a versão de produção.
- Texto seguro: códigos como &#x27; viram o caractere; de HTML só ficam <b>, <i> e <br>.
- O ID de cada cartão nunca muda: é por ele que o progresso de cada pessoa é guardado.
- Versão do deck: começa em 1 e sobe sozinha quando o conteúdo muda. Cartões que saem do deck
  entram em "removidos" (o site esconde, sem apagar o histórico de ninguém).
Não precisa instalar nada.
"""
import hashlib
import html
import json
import pathlib
import re
import sys

PASTA = pathlib.Path(__file__).resolve().parent.parent
FONTE = PASTA / 'notas-privadas' / 'deck-fonte' / 'deck-ingles-fonte.json'
DESTINO = PASTA / 'cursos' / 'ingles' / 'deck'
NIVEIS = ['A1', 'A2', 'B1', 'B2']

# A ordem aqui é a ordem das colunas nos arquivos públicos. Só acrescente no FIM.
CAMPOS_PUBLICOS = [
    'ID', 'Master_Study_Order', 'Word', 'CEFR', 'Frequency_Rank', 'Part_of_Speech', 'IPA',
    'Meaning_PTBR', 'Simple_Definition_EN', 'Example_EN', 'Example_PTBR', 'Cloze_Sentence', 'Cloze_Answer',
    'Collocations', 'Common_Patterns', 'Inflections', 'Irregular_Forms', 'Word_Family', 'Synonyms', 'Antonyms',
    'Common_Mistake', 'Usage_Note',
]
OBRIGATORIOS = ['ID', 'Master_Study_Order', 'Word', 'CEFR', 'Part_of_Speech', 'Meaning_PTBR']
NUMEROS = {'Master_Study_Order', 'Frequency_Rank'}
LIMITE = 700   # caracteres por campo: acima disso é erro na fonte
ID_OK = re.compile(r'^[A-Za-z0-9_-]{1,40}$')
TAG = re.compile(r'<\s*(/?)\s*([a-zA-Z0-9]+)[^>]*>')


def texto_seguro(valor):
    """Decodifica &#x27; e parecidos, tira caracteres de controle e deixa só <b>, <i> e <br>."""
    t = html.unescape(str(valor or ''))
    t = re.sub(r'[\x00-\x08\x0b-\x1f\x7f]', ' ', t)

    def tag(m):
        fecha, nome = m.group(1), m.group(2).lower()
        if nome == 'strong': nome = 'b'
        if nome == 'em': nome = 'i'
        if nome == 'br': return '<br>'
        return f'<{fecha}{nome}>' if nome in ('b', 'i') else ''
    t = TAG.sub(tag, t)
    return re.sub(r'[ \t]+', ' ', t).strip()


def ler_fonte(caminho):
    dados = json.loads(caminho.read_text(encoding='utf-8'))
    if not isinstance(dados, dict) or not isinstance(dados.get('cartoes'), list):
        raise SystemExit('A fonte precisa ser um objeto com a lista "cartoes".')
    return dados


def conferir(cartoes):
    erros, avisos, vistos = [], [], set()
    limpos = []
    for i, c in enumerate(cartoes, 1):
        if not isinstance(c, dict):
            erros.append(f'item {i}: não é um objeto'); continue
        falta = [k for k in OBRIGATORIOS if not str(c.get(k, '')).strip()]
        if falta:
            erros.append(f'item {i} ({c.get("ID")}): falta {", ".join(falta)}'); continue
        cid = str(c['ID']).strip()
        if not ID_OK.match(cid): erros.append(f'{cid}: ID com caracteres não permitidos')
        if cid in vistos: erros.append(f'{cid}: ID repetido')
        vistos.add(cid)
        if c['CEFR'] not in NIVEIS: erros.append(f'{cid}: nível "{c["CEFR"]}" fora de A1, A2, B1, B2')
        novo = {}
        for k in CAMPOS_PUBLICOS:
            if k in NUMEROS:
                v = str(c.get(k, '')).strip()
                if v and not v.isdigit(): erros.append(f'{cid}: {k} não é um número inteiro ("{v}")')
                novo[k] = int(v) if v.isdigit() else None
                continue
            v = texto_seguro(c.get(k, ''))
            if len(v) > LIMITE: erros.append(f'{cid}: {k} passou de {LIMITE} caracteres')
            novo[k] = v
        # Produção só para quem foi marcado E tem frase com lacuna e resposta.
        quer = str(c.get('Generate_Production', '')).strip() == '1'
        tem = bool(novo['Cloze_Sentence'] and novo['Cloze_Answer'])
        if quer and not tem: avisos.append(f'{cid}: marcado para produção, mas sem frase ou resposta (fica só reconhecimento)')
        if tem and not quer: avisos.append(f'{cid}: tem frase com lacuna, mas não foi marcado para produção (fica só reconhecimento)')
        if not (quer and tem): novo['Cloze_Sentence'] = novo['Cloze_Answer'] = ''
        elif '_' not in novo['Cloze_Sentence']: avisos.append(f'{cid}: frase de produção sem lacuna "_"')
        limpos.append(novo)
    return limpos, erros, avisos


def linha(c):
    """Um cartão vira uma lista na ordem de CAMPOS_PUBLICOS, sem os vazios do fim."""
    valores = [c[k] for k in CAMPOS_PUBLICOS]
    while valores and valores[-1] in ('', None): valores.pop()
    return valores


def compacto(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':'))


def main():
    for saida in (sys.stdout, sys.stderr):
        if hasattr(saida, 'reconfigure'): saida.reconfigure(encoding='utf-8')
    args = sys.argv[1:]
    fonte = pathlib.Path(args[args.index('--fonte') + 1]) if '--fonte' in args else FONTE
    global DESTINO
    if '--destino' in args: DESTINO = pathlib.Path(args[args.index('--destino') + 1])   # outra pasta (testes)
    if not fonte.exists():
        raise SystemExit(f'Não achei a fonte do deck em {fonte}.')
    dados = ler_fonte(fonte)
    cartoes, erros, avisos = conferir(dados['cartoes'])
    for a in avisos[:20]: print('aviso:', a)
    if len(avisos) > 20: print(f'... e mais {len(avisos) - 20} avisos')
    if erros:
        for e in erros[:40]: print('ERRO:', e)
        raise SystemExit(f'{len(erros)} erro(s) na fonte. Nada foi escrito.')
    cartoes.sort(key=lambda c: (c['Master_Study_Order'], c['ID']))
    print(f'Fonte ok: {len(cartoes)} cartões, {len({c["Word"].lower() for c in cartoes})} palavras, '
          f'{sum(1 for c in cartoes if c["Cloze_Answer"])} com produção.')
    if '--conferir' in args: return

    # Versão: compara com o que já está publicado.
    indice_velho = {}
    arquivo_indice = DESTINO / 'indice.json'
    if arquivo_indice.exists():
        indice_velho = json.loads(arquivo_indice.read_text(encoding='utf-8'))
    ids_velhos = set()
    for n in indice_velho.get('niveis', []):
        caminho = DESTINO / n['arquivo']
        if caminho.exists():
            ids_velhos |= {r[0] for r in json.loads(caminho.read_text(encoding='utf-8'))['cartoes']}
    ids_novos = {c['ID'] for c in cartoes}
    removidos = sorted((set(indice_velho.get('removidos', [])) | (ids_velhos - ids_novos)) - ids_novos)

    DESTINO.mkdir(parents=True, exist_ok=True)
    niveis, conteudo = [], []
    for nivel in NIVEIS:
        lista = [c for c in cartoes if c['CEFR'] == nivel]
        corpo = compacto({'nivel': nivel, 'campos': CAMPOS_PUBLICOS, 'cartoes': [linha(c) for c in lista]})
        resumo = hashlib.sha256(corpo.encode('utf-8')).hexdigest()[:12]
        conteudo.append(resumo)
        arquivo = f'{nivel.lower()}.json'
        (DESTINO / arquivo).write_text(corpo, encoding='utf-8')
        ordens = [c['Master_Study_Order'] for c in lista]
        niveis.append({'id': nivel, 'arquivo': arquivo, 'hash': resumo, 'cartoes': len(lista),
                       'producao': sum(1 for c in lista if c['Cloze_Answer']), 'primeira': min(ordens, default=0),
                       'ultima': max(ordens, default=0), 'bytes': len(corpo.encode('utf-8'))})
    assinatura = hashlib.sha256('|'.join(conteudo + removidos).encode()).hexdigest()[:12]
    versao = indice_velho.get('versao', 0)
    if assinatura != indice_velho.get('assinatura'): versao += 1
    indice = {
        'versao': max(versao, 1), 'assinatura': assinatura, 'deck': 'English A1-B2', 'total': len(cartoes),
        'palavras': len({c['Word'].lower() for c in cartoes}), 'producao': sum(1 for c in cartoes if c['Cloze_Answer']),
        'campos': CAMPOS_PUBLICOS, 'niveis': niveis, 'removidos': removidos,
        'licenca': {'nome': 'CC BY-SA 4.0', 'link': 'https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br'},
    }
    arquivo_indice.write_text(compacto(indice), encoding='utf-8')
    total = sum(n['bytes'] for n in niveis)
    novos = len(ids_novos - ids_velhos) if ids_velhos else len(ids_novos)
    print(f'Deck versão {indice["versao"]}: {total / 1024:.0f} KB em {len(niveis)} arquivos de nível '
          f'({", ".join(f"{n["id"]} {n["cartoes"]}" for n in niveis)}). Novos: {novos}. Removidos: {len(removidos)}.')


if __name__ == '__main__':
    main()
