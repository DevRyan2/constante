"""
IMPORTAR UMA PLAYLIST DO YOUTUBE PARA O FORMATO DOS CURSOS
---------------------------------------------------------------------
Mostra uma linha por vídeo, no formato que o arquivo do curso entende:

    título | id | duração

Como usar (no terminal, dentro da pasta do site):

    python ferramentas/importar-playlist.py "https://www.youtube.com/playlist?list=..."

No Windows, o resultado também vai para a área de transferência:
é só colar (Ctrl + V) dentro de lista: `...` no arquivo do curso.
Depois acrescente, se quiser, a importância e os tópicos:

    título | id | duração | alta | tópico 1, tópico 2

Não precisa instalar nada. Se o yt-dlp estiver instalado (pip install yt-dlp),
ele é usado, porque continua funcionando quando o YouTube muda a página.
Sem ele, a ferramenta lê a página da playlist e pega até 100 vídeos.
Este programa não guarda nada no seu computador e não manda nenhum dado seu.
"""
import json
import re
import subprocess
import sys
import urllib.request

LINK_PADRAO = 'https://www.youtube.com/playlist?list={}'


def duracao(segundos):
    """1826 -> '30:26'. 3723 -> '1:02:03'. Sem número -> 'PENDENTE'."""
    try:
        s = int(segundos)
    except (TypeError, ValueError):
        return 'PENDENTE'
    h, resto = divmod(s, 3600)
    m, s = divmod(resto, 60)
    return f'{h}:{m:02d}:{s:02d}' if h else f'{m}:{s:02d}'


def segundos_do_texto(texto):
    """'30:26' -> 1826."""
    if not texto or not re.fullmatch(r'\d+(:\d{1,2}){1,2}', texto):
        return None
    total = 0
    for parte in texto.split(':'):
        total = total * 60 + int(parte)
    return total


def com_yt_dlp(link):
    try:
        import yt_dlp
    except ImportError:
        return None
    with yt_dlp.YoutubeDL({'extract_flat': True, 'quiet': True, 'skip_download': True}) as ydl:
        info = ydl.extract_info(link, download=False)
    return [(v.get('title') or 'PENDENTE', v.get('id') or 'PENDENTE', v.get('duration')) for v in info.get('entries') or []]


def lendo_a_pagina(link):
    pedido = urllib.request.Request(link, headers={
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36',
        'Accept-Language': 'pt-BR,pt;q=0.9',
        'Cookie': 'SOCS=CAI; CONSENT=YES+1',   # pula a tela de cookies
    })
    with urllib.request.urlopen(pedido, timeout=30) as resposta:
        html = resposta.read().decode('utf-8', 'replace')
    achado = re.search(r'var ytInitialData = (\{.*?\});</script>', html, re.S)
    if not achado:
        raise SystemExit('Não consegui ler a página da playlist. Instale o yt-dlp (pip install yt-dlp) e rode de novo.')
    dados = json.loads(achado.group(1))
    videos, tem_mais = [], False

    def duracao_no_selo(no):
        """Procura o selo de duração ('30:26') em cima da miniatura."""
        if isinstance(no, dict):
            texto = no.get('thumbnailBadgeViewModel', {}).get('text')
            if segundos_do_texto(texto) is not None:
                return segundos_do_texto(texto)
            no = list(no.values())
        if isinstance(no, list):
            for valor in no:
                achado = duracao_no_selo(valor)
                if achado is not None:
                    return achado
        return None

    def andar(no):
        nonlocal tem_mais
        if isinstance(no, dict):
            # Formato novo da página (2025 em diante).
            if 'lockupViewModel' in no:
                r = no['lockupViewModel']
                if r.get('contentType', '').endswith('VIDEO'):
                    titulo = r.get('metadata', {}).get('lockupMetadataViewModel', {}).get('title', {}).get('content', '')
                    videos.append((titulo or 'PENDENTE', r.get('contentId') or 'PENDENTE', duracao_no_selo(r.get('contentImage'))))
                return
            # Formato antigo.
            if 'playlistVideoRenderer' in no:
                r = no['playlistVideoRenderer']
                titulo = r.get('title', {})
                titulo = titulo.get('simpleText') or ''.join(p.get('text', '') for p in titulo.get('runs', []))
                seg = r.get('lengthSeconds') or segundos_do_texto(r.get('lengthText', {}).get('simpleText'))
                videos.append((titulo or 'PENDENTE', r.get('videoId') or 'PENDENTE', seg))
                return
            if 'continuationItemRenderer' in no:
                tem_mais = True
            for valor in no.values():
                andar(valor)
        elif isinstance(no, list):
            for valor in no:
                andar(valor)

    andar(dados)
    if tem_mais:
        print('// Atenção: a playlist tem mais de 100 vídeos e só os primeiros vieram. Use o yt-dlp para pegar todos.', file=sys.stderr)
    return videos


def main():
    for saida in (sys.stdout, sys.stderr):
        if hasattr(saida, 'reconfigure'):
            saida.reconfigure(encoding='utf-8')
    link = sys.argv[1] if len(sys.argv) > 1 else input('Cole o link da playlist: ').strip()
    lista = re.search(r'[?&]list=([\w-]+)', link)
    if lista:
        link = LINK_PADRAO.format(lista.group(1))
    elif re.fullmatch(r'[\w-]{10,}', link):
        link = LINK_PADRAO.format(link)
    else:
        raise SystemExit('Esse não parece um link de playlist. Ele precisa ter "list=" no endereço.')

    videos = com_yt_dlp(link) or lendo_a_pagina(link)
    if not videos:
        raise SystemExit('Nenhum vídeo encontrado. A playlist é pública?')
    # Tira um final repetido em todos os títulos, como " - Curso de Git e GitHub".
    finais = {t.rsplit(' - ', 1)[1] for t, _, _ in videos if ' - ' in t}
    if len(videos) > 1 and len(finais) == 1 and all(' - ' in t for t, _, _ in videos):
        final = finais.pop()
        videos = [(t.rsplit(' - ', 1)[0], v, s) for t, v, s in videos]
        print(f'// Tirei o final repetido " - {final}" dos títulos.', file=sys.stderr)
    # "|" separa as partes da linha, então não pode aparecer no título.
    linhas = [f"{titulo.replace('|', '-').strip()} | {vid} | {duracao(seg)}" for titulo, vid, seg in videos]
    texto = '\n'.join(linhas)
    print(texto)
    print(f'\n// {len(linhas)} vídeos.', file=sys.stderr)
    if sys.platform == 'win32':
        try:
            subprocess.run(['clip'], input=texto.encode('utf-16'), check=True)
            print('// Copiado para a área de transferência: é só colar (Ctrl + V).', file=sys.stderr)
        except (OSError, subprocess.CalledProcessError):
            pass


if __name__ == '__main__':
    main()
