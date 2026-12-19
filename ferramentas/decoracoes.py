#!/usr/bin/env python3
"""Desenha as decorações de avatar (decoracoes/<familia>.svg).

Tudo aqui é desenho original, feito com formas simples (círculos, arcos,
triângulos e curvas). Rode de novo depois de mudar um desenho:

    python3 ferramentas/decoracoes.py

Regras do desenho (veja também o começo de js/decoracoes.js):
- viewBox 0 0 240 240; a foto fica no centro (120,120) com raio 64.
- <g id="atras"> vai atrás da foto; <g id="frente"> vai na frente e só encosta
  na borda de fora da foto (nunca cobre o rosto).
- A luz vem do alto à esquerda: os degradês url(#L), url(#A) e url(#M) já
  são assim, e os reflexos (classe luz) ficam no alto à esquerda das peças.
- Var(--...) não vale em atributo: use as classes f1..f4, s1..s4, k (contorno
  por baixo do preenchimento), kt (traço da cor do contorno), luz e sombra.
- Um elemento que se mexe (m-...) não pode ter o atributo transform: o
  movimento do CSS o substituiria. Ponha o transform num grupo de dentro.
"""
import math
import pathlib

PASTA = pathlib.Path(__file__).resolve().parent.parent / 'decoracoes'
C = 120          # centro
R = 64           # raio da foto


def n(x):
    """Número curto (1 casa decimal, sem zeros sobrando)."""
    s = f'{x:.1f}'
    s = s.rstrip('0').rstrip('.') if '.' in s else s
    return '0' if s in ('-0', '') else s


def pt(r, ang):
    """Ponto no raio r, no ângulo em graus (0 = no alto, sentido do relógio)."""
    a = math.radians(ang)
    return C + r * math.sin(a), C - r * math.cos(a)


def P(*pts):
    return ' '.join(f'{n(x)} {n(y)}' for x, y in pts)


def anel(r1, r2, cls='', fill='url(#L)'):
    """Anel (coroa circular) entre os raios r1 < r2."""
    return (f'<path class="{cls}" fill="{fill}" fill-rule="evenodd" d="M{n(C - r2)} {C}a{n(r2)} {n(r2)} 0 1 0 {n(2 * r2)} 0a{n(r2)} {n(r2)} 0 1 0 {n(-2 * r2)} 0z'
            f'M{n(C - r1)} {C}a{n(r1)} {n(r1)} 0 1 0 {n(2 * r1)} 0a{n(r1)} {n(r1)} 0 1 0 {n(-2 * r1)} 0z"/>')


def roda(qtd, peca, desde=0, ate=360):
    """Repete uma peça desenhada no alto (ângulo 0) em volta do centro."""
    passo = (ate - desde) / (qtd if ate - desde == 360 else max(1, qtd - 1))
    return ''.join(f'<g transform="rotate({n(desde + passo * i)} {C} {C})">{peca(i) if callable(peca) else peca}</g>' for i in range(qtd))


def estrela4(x, y, r, cls='f4', extra=''):
    """Brilho de 4 pontas."""
    q = r * .28
    return f'<path class="{cls}" {extra} d="M{n(x)} {n(y - r)}L{n(x + q)} {n(y - q)}L{n(x + r)} {n(y)}L{n(x + q)} {n(y + q)}L{n(x)} {n(y + r)}L{n(x - q)} {n(y + q)}L{n(x - r)} {n(y)}L{n(x - q)} {n(y - q)}z"/>'


def brilhos(lista, a='a2'):
    """Faíscas que acendem e apagam devagar (partículas)."""
    return ''.join(f'<g class="p m-pisca {a}" style="--d:{n(i * .7)}s">{estrela4(x, y, r)}</g>' for i, (x, y, r) in enumerate(lista))


def svg(atras, frente):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">'
            f'<g id="atras">{atras}</g><g id="frente">{frente}</g></svg>\n')


FAMILIAS = {}


def familia(f):
    FAMILIAS[f.__name__] = f
    return f


# ---------------------------------------------------------------- gato
@familia
def gato():
    def orelha(lado):
        a, b, ponta = (-52, -16, -36) if lado < 0 else (16, 52, 36)
        p1, p2, tp = pt(R - 4, a), pt(R - 4, b), pt(114, ponta)
        i1, i2, ti = pt(R + 2, a + 9 * (1 if lado < 0 else 1)), pt(R + 2, b - 9), pt(100, ponta)
        cx, cy = pt(R + 6, ponta)
        corpo = f'<path class="k" fill="url(#L)" d="M{P(p1)}Q{P(pt(100, ponta - 14 * (1 if lado < 0 else 1)))} {P(tp)}Q{P(pt(100, ponta + 14))} {P(p2)}z"/>'
        dentro = f'<path class="f3" d="M{P(i1)}Q{P(pt(92, ponta - 8))} {P(ti)}Q{P(pt(92, ponta + 8))} {P(i2)}z"/>'
        luz = f'<path class="luz d1" d="M{P(pt(R + 8, ponta - 14))}Q{P(pt(96, ponta - 13))} {P(pt(108, ponta - 3))}Q{P(pt(94, ponta - 9))} {P(pt(R + 10, ponta - 10))}z"/>'
        return f'<g class="m-orelha a2" style="transform-origin:{n(cx)}px {n(cy)}px;--d:{1.3 if lado > 0 else 0}s">{corpo}{dentro}{luz}</g>'
    cauda = ('<g class="m-balanca a1" style="transform-origin:168px 176px">'
             '<path class="kt" fill="none" stroke-width="17" stroke-linecap="round" d="M160 180C196 192 222 168 214 136C209 116 190 114 186 128"/>'
             '<path fill="none" stroke="url(#L)" stroke-width="12" stroke-linecap="round" d="M160 180C196 192 222 168 214 136C209 116 190 114 186 128"/>'
             '<path fill="none" class="s4 d2" stroke-width="3" stroke-linecap="round" opacity=".55" d="M174 186C200 190 216 170 212 146"/></g>')
    fundo = '<circle class="d2" cx="120" cy="120" r="96" fill="url(#G)" opacity=".55"/>'
    atras = fundo + cauda + orelha(-1) + orelha(1)

    def pata(ang):
        x, y = pt(R + 3, ang)
        dedos = ''.join(f'<circle class="f4" cx="{n(x + dx)}" cy="{n(y + dy)}" r="2.6"/>' for dx, dy in ((-7, -4), (0, -7), (7, -4)))
        return f'<g class="d1"><ellipse class="k" fill="url(#L)" cx="{n(x)}" cy="{n(y)}" rx="13" ry="10"/>{dedos}<ellipse class="f4" cx="{n(x)}" cy="{n(y + 3)}" rx="5" ry="3.6"/></g>'
    bigodes = ''.join(
        f'<path class="d1 s2" fill="none" stroke-width="2.2" stroke-linecap="round" d="M{n(C + lado * 70)} {n(C + dy)}q{n(lado * 12)} {n(dy * .3 - 2)} {n(lado * 24)} {n(dy * .9)}"/>'
        for lado in (-1, 1) for dy in (-6, 2, 10))
    sino = ('<g class="d3"><path class="k" fill="url(#A)" d="M110 186a10 10 0 0 1 20 0v4h-20z"/><circle class="f2" cx="120" cy="191" r="2.4"/>'
            '<path class="luz" d="M113 183a7 7 0 0 1 6-4v4z"/></g>')
    frente = (anel(R + 1, R + 8, 'k') + anel(R + 2.2, R + 3.4, 'luz', '#fff').replace('class="luz"', 'class="luz d1"')
              + pata(-140) + pata(140) + bigodes + sino
              + brilhos([(196, 58, 7), (44, 74, 5), (204, 96, 4)], 'a3'))
    return svg(atras, frente)


# ---------------------------------------------------------------- auréola
@familia
def aureola():
    raios = ('<g class="d2"><g class="m-gira a3" style="--t:80s">'
             + roda(12, lambda i: f'<path fill="url(#G)" opacity="{".95" if i % 2 else ".6"}" d="M112 {50 if i % 2 else 40}L120 -4L128 {50 if i % 2 else 40}z"/>') + '</g></g>')
    brilho = '<g class="d1 m-pulsa a2"><ellipse cx="120" cy="44" rx="74" ry="38" fill="url(#G)"/></g>'
    atras = brilho + raios
    halo = ('<g class="m-flutua a1">'
            '<ellipse class="kt" cx="120" cy="34" rx="42" ry="11" fill="none" stroke-width="10"/>'
            '<ellipse cx="120" cy="34" rx="42" ry="11" fill="none" stroke="url(#M)" stroke-width="6.5"/>'
            '<path class="luz" d="M86 30q12-8 30-9q-16 3-26 11z"/>'
            '</g>')
    contas = '<g class="d3">' + roda(8, lambda i: f'<circle class="k" fill="url(#A)" cx="120" cy="{n(C - R - 4.5)}" r="3.4"/>', 22.5) + '</g>'
    frente = (anel(R + .5, R + 5.5, 'k', 'url(#M)') + contas + halo
              + brilhos([(70, 26, 6), (172, 24, 5), (186, 54, 4)], 'a2'))
    return svg(atras, frente)


# ---------------------------------------------------------------- ajudantes de desenho
def g(conteudo, cls='', estilo='', tr=''):
    a = f' class="{cls}"' if cls else ''
    a += f' style="{estilo}"' if estilo else ''
    a += f' transform="{tr}"' if tr else ''
    return f'<g{a}>{conteudo}</g>'


def espelho(conteudo):
    """O mesmo desenho do outro lado (espelhado em x = 120)."""
    return g(conteudo, tr='matrix(-1 0 0 1 240 0)')


def girar(ang, conteudo):
    return g(conteudo, tr=f'rotate({n(ang)} {C} {C})')


def mexe(classe, conteudo, origem=None, d=None, t=None):
    e = []
    if origem:
        e.append(f'transform-origin:{n(origem[0])}px {n(origem[1])}px')
    if d is not None:
        e.append(f'--d:{n(d)}s')
    if t is not None:
        e.append(f'--t:{n(t)}s')
    return g(conteudo, classe, ';'.join(e))


def elipse(cx, cy, rx, ry, ang=0, cls='', fill=''):
    tr = f' transform="rotate({n(ang)} {n(cx)} {n(cy)})"' if ang else ''
    f = f' fill="{fill}"' if fill else ''
    return f'<ellipse class="{cls}"{f} cx="{n(cx)}" cy="{n(cy)}" rx="{n(rx)}" ry="{n(ry)}"{tr}/>'


def circ(cx, cy, r, cls='', fill='', extra=''):
    f = f' fill="{fill}"' if fill else ''
    return f'<circle class="{cls}"{f} cx="{n(cx)}" cy="{n(cy)}" r="{n(r)}"{extra}/>'


def caminho(d, cls='', fill='', extra=''):
    f = f' fill="{fill}"' if fill else ''
    return f'<path class="{cls}"{f} d="{d}"{extra}/>'


def traco(d, largura, cor='url(#L)', contorno=True, cls='', extra=' stroke-linecap="round" stroke-linejoin="round"'):
    """Uma linha grossa colorida, com o contorno escuro por baixo."""
    k = f'<path class="kt {cls}" fill="none" stroke-width="{n(largura + 4)}" d="{d}"{extra}/>' if contorno else ''
    c = f'stroke="{cor}"' if cor.startswith('url') else f'class="{cor} {cls}"'
    return k + f'<path {c} fill="none" stroke-width="{n(largura)}" d="{d}"{extra}/>'


def estrela5(x, y, r, cls='k', fill='url(#A)', ang=0):
    pts = []
    for i in range(10):
        rr = r if i % 2 == 0 else r * .45
        a = math.radians(ang + i * 36)
        pts.append((x + rr * math.sin(a), y - rr * math.cos(a)))
    return f'<path class="{cls}" fill="{fill}" d="M{P(*pts)}z"/>'


def aro(cls='k', fill='url(#L)', r1=R + .5, r2=R + 7):
    return anel(r1, r2, cls, fill)


def chama(x, y, h, w, ang=0, cls='k', fill='url(#A)', dentro='f4'):
    """Uma chama larga com a base redonda em (x, y) e a ponta curva, apontando para o ângulo ang (0 = para cima)."""
    b = y - h * .12
    d = (f'M{n(x - w / 2)} {n(b)}C{n(x - w / 2)} {n(y - h * .55)} {n(x - w * .02)} {n(y - h * .62)} {n(x + w * .12)} {n(y - h)}'
         f'C{n(x + w * .46)} {n(y - h * .66)} {n(x + w / 2)} {n(y - h * .42)} {n(x + w / 2)} {n(b)}A{n(w / 2)} {n(w * .42)} 0 0 1 {n(x - w / 2)} {n(b)}z')
    wi, hi = w * .52, h * .55
    bi = y - hi * .1
    di = (f'M{n(x - wi / 2)} {n(bi)}C{n(x - wi / 2)} {n(y - hi * .55)} {n(x)} {n(y - hi * .6)} {n(x + wi * .1)} {n(y - hi)}'
          f'C{n(x + wi * .45)} {n(y - hi * .62)} {n(x + wi / 2)} {n(y - hi * .4)} {n(x + wi / 2)} {n(bi)}A{n(wi / 2)} {n(wi * .42)} 0 0 1 {n(x - wi / 2)} {n(bi)}z')
    corpo = caminho(d, cls, fill) + (caminho(di, dentro) if dentro else '')
    return g(corpo, tr=f'rotate({n(ang)} {n(x)} {n(y)})') if ang else corpo


def gota(x, y, r, cls='k', fill='url(#A)'):
    return caminho(f'M{n(x)} {n(y - r * 2.2)}C{n(x + r * .5)} {n(y - r)} {n(x + r)} {n(y - r * .4)} {n(x + r)} {n(y)}a{n(r)} {n(r)} 0 0 1 {n(-2 * r)} 0c0-{n(r * .6)} {n(r * .5)}-{n(r * 1.2)} {n(r)}-{n(r * 2.2)}z', cls, fill)


def bolha(x, y, r, cls='p'):
    return g(circ(x, y, r, 'k', 'url(#G)') + circ(x, y, r, 's4', 'none', ' stroke-width="1.6"') + elipse(x - r * .35, y - r * .4, r * .32, r * .2, -35, 'luz'), cls)


def folha(x, y, comp, larg, ang, cls='k', fill='url(#L)', nervura=True):
    d = f'M{n(x)} {n(y)}Q{n(x + larg)} {n(y - comp * .5)} {n(x)} {n(y - comp)}Q{n(x - larg)} {n(y - comp * .5)} {n(x)} {n(y)}z'
    ner = f'<path class="s2" fill="none" stroke-width="1.2" opacity=".6" d="M{n(x)} {n(y - 2)}L{n(x)} {n(y - comp + 3)}"/>' if nervura else ''
    return g(caminho(d, cls, fill) + ner, tr=f'rotate({n(ang)} {n(x)} {n(y)})')


def flor(x, y, r, pet='f1', miolo='f3', qtd=5, ang=0, miolo_cor=''):
    pe = ''.join(elipse(x, y - r * .55, r * .38, r * .55, ang + i * 360 / qtd, 'k ' + pet) .replace(f'rotate({n(ang + i * 360 / qtd)} {n(x)} {n(y - r * .55)})', f'rotate({n(ang + i * 360 / qtd)} {n(x)} {n(y)})') for i in range(qtd))
    return pe + circ(x, y, r * .32, 'k ' + miolo, miolo_cor) + circ(x - r * .1, y - r * .12, r * .12, 'luz')


def forma_nuvem(x, y, s=1, cls='k', fill='url(#L)'):
    d = (f'M{n(x - 30 * s)} {n(y + 10 * s)}a{n(12 * s)} {n(12 * s)} 0 0 1 {n(4 * s)}-{n(20 * s)}a{n(16 * s)} {n(16 * s)} 0 0 1 {n(26 * s)}-{n(10 * s)}'
         f'a{n(15 * s)} {n(15 * s)} 0 0 1 {n(26 * s)} {n(8 * s)}a{n(11 * s)} {n(11 * s)} 0 0 1 {n(4 * s)} {n(22 * s)}z')
    return caminho(d, cls, fill)


def raio(x, y, s=1, cls='k', fill='url(#A)'):
    return caminho(f'M{n(x + 4 * s)} {n(y)}L{n(x - 9 * s)} {n(y + 20 * s)}L{n(x - 1 * s)} {n(y + 20 * s)}L{n(x - 6 * s)} {n(y + 36 * s)}L{n(x + 10 * s)} {n(y + 13 * s)}L{n(x + 2 * s)} {n(y + 13 * s)}L{n(x + 9 * s)} {n(y)}z', cls, fill)


def engrenagem(x, y, r, dentes=10, cls='k', fill='url(#M)'):
    pts = []
    for i in range(dentes * 4):
        a = math.radians(i * 360 / (dentes * 4))
        rr = r if (i % 4) in (1, 2) else r * .8
        pts.append((x + rr * math.sin(a), y - rr * math.cos(a)))
    return f'<path class="{cls}" fill="{fill}" fill-rule="evenodd" d="M{P(*pts)}zM{n(x - r * .36)} {n(y)}a{n(r * .36)} {n(r * .36)} 0 1 0 {n(r * .72)} 0a{n(r * .36)} {n(r * .36)} 0 1 0 {n(-r * .72)} 0z"/>'


def pena_asa(px, py, comp, ang, larg=9, cls='k', fill='url(#L)'):
    """Uma pena saindo do ponto (px, py) na direção ang (0 = para a direita, negativo = para cima)."""
    a = math.radians(ang)
    cx, cy = px + (comp / 2) * math.cos(a), py + (comp / 2) * math.sin(a)
    return elipse(cx, cy, comp / 2, larg, ang, cls, fill)


def asa_penas(px=168, py=118, escala=1.0):
    """Asa de penas do lado direito (espelhe para a esquerda)."""
    fora = ''.join(pena_asa(px, py, (62 - 5 * i) * escala, -58 + 17 * i, 10 * escala) for i in range(6))
    meio = ''.join(pena_asa(px, py, (40 - 3 * i) * escala, -50 + 18 * i, 8 * escala, 'k', 'url(#A)') for i in range(5))
    luz = ''.join(pena_asa(px + 4, py - 2, (26 - 2 * i) * escala, -46 + 20 * i, 3 * escala, 'luz d1', '') for i in range(3))
    return fora + meio + luz


# ---------------------------------------------------------------- coelho
@familia
def coelho():
    def orelha(lado):
        corpo = caminho('M107 64C98 34 104 4 120 2C136 4 142 34 133 64z', 'k', 'url(#L)')
        dentro = caminho('M113 60C107 36 111 14 120 12C129 14 133 36 127 60z', 'f3')
        luz = caminho('M110 50C106 34 109 16 116 10C112 22 111 36 114 50z', 'luz')
        dobra = ''
        return girar(22 * lado, mexe('m-orelha a1', corpo + dentro + luz + dobra, (120, 62), 1.4 if lado > 0 else 0))
    atras = '<circle class="d2" cx="120" cy="120" r="94" fill="url(#G)" opacity=".5"/>' + orelha(-1) + orelha(1)
    laco = g(caminho('M172 62C160 50 150 60 156 70C160 76 168 70 172 62z', 'k f3') + caminho('M172 62C178 46 192 50 190 62C188 70 178 68 172 62z', 'k f3')
             + caminho('M170 64l-8 16 6-2 4 5z', 'k f3') + circ(172, 62, 5, 'k f4'), 'd1')
    flores = g(flor(58, 160, 13, 'f4', 'f3') + flor(70, 180, 9, 'f4', 'f3', 5, 20), 'd2')
    frente = aro() + aro('luz d1', '#fff', R + 2, R + 3.2) + laco + flores + brilhos([(200, 160, 5), (40, 110, 4)], 'a1')
    return svg(atras, frente)


# ---------------------------------------------------------------- raposa
@familia
def raposa():
    def orelha(lado):
        corpo = caminho('M102 66L114 0L140 64z', 'k', 'url(#L)')
        ponta = caminho('M110 22L114 0L121 21z', 'f2')
        dentro = caminho('M110 62L116 20L130 62z', 'f4')
        luz = caminho('M106 58L113 16L110 42z', 'luz')
        return girar(28 * lado, mexe('m-orelha a1', corpo + dentro + ponta + luz, (120, 62), 2 if lado > 0 else 0))
    cauda = mexe('m-balanca a1', caminho('M158 178C196 200 236 176 228 130C224 106 206 92 196 102C208 120 204 150 170 160z', 'k', 'url(#L)')
                 + caminho('M222 112C218 98 204 94 196 102C204 106 212 108 222 112z', 'f4') + caminho('M206 116C216 132 214 158 196 172C208 156 210 134 204 118z', 'luz'), (166, 168))
    atras = cauda + orelha(-1) + orelha(1)
    tufo = caminho('M182 104C194 102 202 108 200 114C206 116 206 124 198 126C202 132 194 138 184 132z', 'k d1 f4')
    tufos = espelho(tufo)
    frente = aro() + tufos + brilhos([(204, 60, 5)], 'a1')
    return svg(atras, frente)


# ---------------------------------------------------------------- morcego
@familia
def morcego():
    asa = ('M178 96C198 78 222 62 236 66C232 82 236 96 232 110C222 104 214 110 212 122C204 114 194 120 192 132C188 126 182 128 180 136z')
    ossos = ''.join(f'<path class="s2" fill="none" stroke-width="2" stroke-linecap="round" d="M182 100L{x} {y}"/>' for x, y in ((232, 70), (230, 106), (210, 118), (192, 128)))
    um = mexe('m-asa-e a1', caminho(asa, 'k', 'url(#L)') + ossos + caminho('M186 92C200 80 218 70 230 68C214 76 200 86 190 98z', 'luz d1'), (180, 110))
    atras = '<circle class="d2" cx="120" cy="120" r="94" fill="url(#G)" opacity=".45"/>' + um + espelho(um)
    orelhas = ''.join(girar(a, caminho('M110 60L116 36L126 58z', 'k', 'url(#L)')) for a in (-22, 22))
    sonar = g(''.join(f'<path class="s3 m-pulsa a2" style="--d:{i * .6}s" fill="none" stroke-width="3" stroke-linecap="round" d="M{120 - r} {50 - r * .3}Q120 {50 - r * 1.1} {120 + r} {50 - r * .3}"/>' for i, r in enumerate((14, 24, 34))), 'd2')
    frente = aro() + orelhas + sonar + brilhos([(30, 150, 5), (212, 168, 4)], 'a2')
    return svg(atras, frente)


# ---------------------------------------------------------------- asas (de anjo)
@familia
def asas():
    um = mexe('m-asa-e a1', asa_penas(), (170, 120))
    atras = '<g class="d2 m-pulsa a2"><circle cx="120" cy="104" r="100" fill="url(#G)" opacity=".7"/></g>' + um + espelho(um)
    pena = g(caminho('M120 52C114 40 116 22 126 12C130 26 128 40 120 52z', 'k', 'url(#A)') + '<path class="s2" fill="none" stroke-width="1.4" d="M121 50L125 16"/>', 'd1')
    contas = g(roda(12, lambda i: circ(120, C - R - 3.5, 2.6, 'k', 'url(#A)'), 15), 'd3')
    frente = aro('k', 'url(#M)') + contas + pena + brilhos([(40, 40, 7), (200, 34, 6), (220, 190, 5), (24, 196, 4)], 'a2')
    return svg(atras, frente)


# ---------------------------------------------------------------- borboleta
@familia
def borboleta():
    cima = caminho('M176 112C186 70 214 44 232 52C242 70 228 102 180 122z', 'k', 'url(#L)')
    baixo = caminho('M180 126C214 126 232 146 222 170C210 186 188 170 178 138z', 'k', 'url(#A)')
    pintas = circ(214, 70, 7, 'f4') + circ(200, 92, 4.5, 'f4') + circ(210, 156, 5, 'f4 d1') + circ(222, 60, 3, 'f3 d1')
    veias = '<path class="s2" fill="none" stroke-width="1.5" opacity=".7" d="M180 118C196 96 212 76 226 60M182 128C198 140 210 152 216 166"/>'
    luz = caminho('M184 104C192 78 210 58 226 56C210 66 196 84 188 108z', 'luz')
    um = mexe('m-asa-e a1', cima + baixo + pintas + veias + luz, (178, 120))
    atras = um + espelho(um)
    pequena = g(mexe('m-flutua a2', g(caminho('M0 0C-6-12-16-12-14-2C-12 4-4 4 0 0z', 'k', 'url(#L)') + caminho('M0 0C6-12 16-12 14-2C12 4 4 4 0 0z', 'k', 'url(#L)')
                                       + caminho('M0 0C-4 8-12 10-12 4z', 'k', 'url(#A)') + caminho('M0 0C4 8 12 10 12 4z', 'k', 'url(#A)'), tr='translate(56 186) rotate(-20)'), d=1), 'd1')
    frente = aro() + pequena + g(brilhos([(36, 60, 5), (206, 196, 5), (120, 26, 4)], 'a2'), 'd2')
    return svg(atras, frente)


# ---------------------------------------------------------------- fênix
@familia
def fenix():
    def asa():
        fora = ''.join(chama(176, 124, 78 - 8 * i, 26 - 2 * i, 28 + 15 * i, 'k', 'url(#L)', '') for i in range(5))
        dentro = ''.join(chama(174, 122, 50 - 6 * i, 18 - i, 36 + 15 * i, 'k', 'url(#A)', 'f4') for i in range(4))
        return mexe('m-asa-e a1', fora + dentro, (174, 122))
    cauda = g(''.join(chama(120 + dx, 176, 44 - abs(dx) / 2, 22, 180 + dx * 1.1, 'k', 'url(#L)', 'f4') for dx in (-20, 0, 20)), 'd1')
    atras = '<g class="d2 m-pulsa a2"><circle cx="120" cy="112" r="102" fill="url(#G)" opacity=".75"/></g>' + asa() + espelho(asa()) + cauda
    topete = ''.join(chama(120 + dx, 60, h, 20, dx * 1.6, 'k', 'url(#A)', 'f4') for dx, h in ((-14, 30), (0, 44), (14, 30)))
    brasas = g(''.join(mexe('m-flutua a3', circ(x, y, r, 'f4'), d=i * .8, t=2.6) for i, (x, y, r) in enumerate(((40, 70, 3), (200, 60, 2.6), (60, 30, 2.2), (184, 24, 3), (24, 120, 2)))), 'd3 p')
    frente = aro('k', 'url(#A)') + mexe('m-chama a1', topete) + brasas
    return svg(atras, frente)


# ---------------------------------------------------------------- dragão
@familia
def dragao():
    chifre = caminho('M104 62C92 40 90 16 104 2C102 22 108 40 118 58z', 'k', 'url(#M)') + '<path class="s2" fill="none" stroke-width="1.6" opacity=".6" d="M100 44l8-3M97 32l8-2M98 20l7-1"/>'
    chifres = chifre + espelho(chifre)
    espinhos = g(roda(14, lambda i: caminho(f'M114 {n(C - R - 6)}L120 {n(C - R - 18 - (i % 2) * 5)}L126 {n(C - R - 6)}z', 'k', 'url(#A)'), 100, 330), 'd1')
    asinha = g(mexe('m-asa-e a2', caminho('M178 104C196 84 222 78 232 86C224 92 226 102 220 108C214 104 206 108 204 116C198 112 190 116 186 122z', 'k', 'url(#L)'), (180, 112)), 'd2')
    atras = '<g class="d3 m-pulsa a3"><circle cx="120" cy="120" r="100" fill="url(#G)" opacity=".7"/></g>' + espinhos + asinha + espelho(asinha) + chifres
    escamas = roda(24, lambda i: caminho(f'M113 {n(C - R - 1)}q7 9 14 0', 's2', 'none', ' stroke-width="1.6" opacity=".7"'))
    cabeca = g(caminho('M172 58C186 42 210 44 214 60C220 64 218 74 210 76C200 80 190 76 182 82C178 74 172 68 172 58z', 'k', 'url(#L)')
               + circ(203, 61, 3, 'f4') + caminho('M180 50C178 36 186 26 196 22C190 32 190 42 192 48z', 'k', 'url(#M)'))
    rabo = caminho('M58 70C46 60 38 50 40 36L52 52L46 38L60 60z', 'k', 'url(#A)')
    frente = aro('k', 'url(#L)', R + .5, R + 9) + escamas + cabeca + rabo + brilhos([(30, 120, 6), (220, 150, 5), (120, 226, 5)], 'a3')
    return svg(atras, frente)


# ---------------------------------------------------------------- coroa
@familia
def coroa():
    base = 'M78 60L84 18L101 42L120 8L139 42L156 18L162 60Q120 50 78 60z'
    corpo = caminho(base, 'k', 'url(#M)') + caminho('M80 58Q120 48 160 58L160 66Q120 56 80 66z', 'k', 'url(#L)')
    pontas = ''.join(circ(x, y, 4.2, 'k', 'url(#A)') for x, y in ((84, 16), (120, 6), (156, 16)))
    joias = g(circ(120, 38, 7, 'k', 'url(#A)') + circ(100, 50, 4.5, 'k f3') + circ(140, 50, 4.5, 'k f3') + circ(117, 35, 2.2, 'luz'), 'd1')
    luz = caminho('M88 54L91 30L100 44z', 'luz')
    pedras = g(roda(10, lambda i: circ(120, C - R - 3.5, 3, 'k', 'url(#A)'), 54, 306), 'd2')
    frente = aro('k', 'url(#M)') + pedras + mexe('m-balanca a3', corpo + pontas + joias + luz, (120, 62), t=4) + brilhos([(60, 26, 6), (186, 30, 6), (206, 70, 4)], 'a2')
    atras = '<g class="d3 m-pulsa a3"><ellipse cx="120" cy="40" rx="80" ry="46" fill="url(#G)"/></g>'
    return svg(atras, frente)


# ---------------------------------------------------------------- louros (ramo em volta)
@familia
def louros():
    def ramo():
        haste = traco('M116 192C76 186 52 150 56 112C58 86 70 66 88 52', 4, 's2', False)
        folhas = ''.join(folha(*pt(R + 8, a), 20, 7, a + 30) + folha(*pt(R + 11, a + 8), 17, 6, a + 75) for a in range(-160, -40, 18))
        bagas = g(''.join(circ(*pt(R + 20, a), 3.2, 'k f3') for a in (-150, -110, -70)), 'd1')
        return haste + folhas + bagas
    fita = g(mexe('m-balanca a2', caminho('M120 190L104 214L112 216L120 200L128 216L136 214z', 'k', 'url(#A)') + circ(120, 190, 6, 'k', 'url(#A)'), (120, 190)), 'd2')
    frente = ramo() + espelho(ramo()) + fita + brilhos([(120, 36, 6), (40, 70, 4), (204, 64, 4)], 'a2')
    atras = '<g class="d2"><circle cx="120" cy="120" r="96" fill="url(#G)" opacity=".45"/></g>'
    return svg(atras, frente)


# ---------------------------------------------------------------- flores (coroa de flores)
@familia
def flores():
    folhas = ''.join(folha(*pt(R + 6, a), 22, 8, a + 70 * (1 if a > 0 else -1), 'k f2', '') for a in (-80, -52, -24, 4, 32, 60, 88))
    fl = ''.join(flor(*pt(R + 8, a), r, 'f3' if i % 2 else 'f4', '', 5, a, '#FFD34D') for i, (a, r) in enumerate(((-66, 15), (-38, 13), (-8, 17), (22, 13), (52, 15), (78, 11))))
    botoes = g(''.join(circ(*pt(R + 14, a), 4, 'k f3') for a in (-90, -52, 8, 38, 96)), 'd1')
    petalas = g(''.join(mexe('m-cai a2', elipse(x, y, 5, 3, 30, 'k f3'), d=i * 1.6, t=6) for i, (x, y) in enumerate(((30, 120), (206, 110), (46, 170), (192, 176)))), 'd2 p')
    borboleta = g(mexe('m-flutua a2', caminho('M200 170c-8-12-18-8-14 2zM200 170c8-12 18-8 14 2zM200 170c-4 8-12 8-10 2zM200 170c4 8 12 8 10 2z', 'k', 'url(#A)'), d=.6), 'd2')
    frente = aro('k', 'url(#L)', R + .5, R + 5) + folhas + fl + botoes + petalas + borboleta
    return svg('', frente)


# ---------------------------------------------------------------- festa (bandeirinhas, confete, serpentinas)
@familia
def festa():
    corda = '<path class="kt" fill="none" stroke-width="3.5" d="M44 72Q120 30 196 72"/><path class="s2" fill="none" stroke-width="2" d="M44 72Q120 30 196 72"/>'
    bandeiras = ''
    for i in range(7):
        t = (i + .5) / 7
        x = (1 - t) ** 2 * 44 + 2 * (1 - t) * t * 120 + t * t * 196
        y = (1 - t) ** 2 * 72 + 2 * (1 - t) * t * 30 + t * t * 72
        cor = ('f1', 'f3', 'f4')[i % 3]
        bandeiras += caminho(f'M{n(x - 8)} {n(y - 1)}L{n(x + 8)} {n(y - 1)}L{n(x)} {n(y + 15)}z', 'k ' + cor)
    confete = ''.join(f'<rect class="k {("f1", "f3", "f4", "f2")[i % 4]}" x="{n(x)}" y="{n(y)}" width="7" height="4" transform="rotate({a} {n(x + 3.5)} {n(y + 2)})"/>'
                      for i, (x, y, a) in enumerate(((26, 110, 30), (210, 112, -20), (36, 150, 60), (200, 150, 15), (60, 196, -40), (172, 198, 50), (22, 76, -10), (214, 80, 40))))
    serp = traco('M206 176c10 6 18-4 10-10s-14 4-4 12 18 2 16-8', 3, 's3', False) + traco('M30 178c-10 6-18-4-10-10s14 4 4 12-18 2-16-8', 3, 's1', False)
    frente = aro('k', 'url(#L)', R + .5, R + 5) + corda + bandeiras + confete + serp
    return svg('', frente)


# ---------------------------------------------------------------- chamas
@familia
def chamas():
    """Fogo atrás da foto: as chamas sobem pelos lados e por cima (a base fica escondida atrás da foto)."""
    def anel_de_fogo(h0, w0, cls, fill, dentro, a_mexe, passo):
        r = ''
        for i, a in enumerate(range(-150, 151, passo)):
            x, y = pt(R - 6, a)
            lado = abs(a) / 180
            h = h0 * (.55 + .65 * (1 - abs(lado - .45)))   # maiores nos lados de cima
            r += mexe(f'm-chama {a_mexe}', chama(x, y, h, w0, a * .28, cls, fill, dentro), d=i * .23)
        return r
    atras = ('<circle class="d1" cx="120" cy="112" r="96" fill="url(#G)" opacity=".7"/>'
             + g(anel_de_fogo(66, 34, 'k', 'url(#L)', '', 'a2', 30), 'd2')
             + anel_de_fogo(48, 26, 'k', 'url(#A)', 'f4', 'a1', 20))
    brasas = g(''.join(mexe('m-flutua a1', circ(x, y, r, 'f4'), d=i * .7, t=2.4) for i, (x, y, r) in enumerate(((36, 60, 3), (206, 52, 2.6), (24, 130, 2.4), (220, 120, 3), (120, 18, 2.6)))), 'd1 p')
    frente = aro('k', 'url(#A)') + brasas
    return svg(atras, frente)


# ---------------------------------------------------------------- gelo
@familia
def gelo():
    def floco(x, y, r, cls='s4'):
        bracos = ''.join(f'<path class="{cls}" fill="none" stroke-width="2.2" stroke-linecap="round" transform="rotate({a} {n(x)} {n(y)})" d="M{n(x)} {n(y)}V{n(y - r)}M{n(x - r * .3)} {n(y - r * .7)}L{n(x)} {n(y - r * .45)}L{n(x + r * .3)} {n(y - r * .7)}"/>' for a in range(0, 360, 60))
        return bracos
    def cristal(x, y, h, w, ang):
        d = f'M{n(x - w / 2)} {n(y)}L{n(x - w / 2)} {n(y - h * .7)}L{n(x)} {n(y - h)}L{n(x + w / 2)} {n(y - h * .7)}L{n(x + w / 2)} {n(y)}z'
        luz = f'M{n(x - w / 2 + 2)} {n(y - 2)}L{n(x - w / 2 + 2)} {n(y - h * .68)}L{n(x - 1)} {n(y - h * .92)}z'
        return g(caminho(d, 'k', 'url(#L)') + caminho(luz, 'luz'), tr=f'rotate({n(ang)} {n(x)} {n(y)})')
    topo = ''.join(cristal(*pt(R + 2, a), h, w, a) for a, h, w in ((-34, 26, 12), (-16, 38, 15), (0, 50, 18), (16, 38, 15), (34, 26, 12)))
    lados = g(''.join(cristal(*pt(R + 2, a), h, w, a) for a, h, w in ((-100, 30, 13), (100, 30, 13), (-124, 20, 10), (124, 20, 10))), 'd2')
    flocos = ''.join(mexe('m-cai a1', floco(x, y, r), d=i * 1.7, t=7) for i, (x, y, r) in enumerate(((36, 70, 9), (206, 92, 8), (28, 160, 7), (210, 176, 9))))
    brilho = g(mexe('m-pulsa a2', '<circle cx="120" cy="120" r="96" fill="url(#G)"/>'), 'd1')
    frente = aro('k', 'url(#M)') + topo + lados + g(flocos, 'p') + brilhos([(120, 20, 6), (64, 44, 4), (176, 44, 4)], 'a2')
    return svg(brilho, frente)


# ---------------------------------------------------------------- nuvem (chuva, raios, tempestade)
@familia
def nuvem():
    nuvens = mexe('m-flutua a1', forma_nuvem(66, 50, 1.1) + caminho('M42 46a10 10 0 0 1 14-10', 'luz'), d=0, t=4) + mexe('m-flutua a1', forma_nuvem(178, 44, .95), d=1.2, t=4.4)
    nuvem3 = g(mexe('m-flutua a3', forma_nuvem(120, 22, .8, 'k', 'url(#L)'), d=.5), 'd3')
    chuva = ''.join(mexe('m-cai a1', gota(x, y, 3.2), d=i * .9, t=3) for i, (x, y) in enumerate(((30, 110), (46, 134), (52, 96), (190, 102), (208, 126), (188, 84))))
    raios = g(mexe('m-pisca a2', raio(48, 70, 1.1), d=0, t=1.8) + mexe('m-pisca a2', raio(196, 64, 1), d=1.1, t=2.1), 'd2')
    atras = '<g class="d3 m-pulsa a3"><ellipse cx="120" cy="60" rx="110" ry="60" fill="url(#G)"/></g>' + raios
    frente = aro('k', 'url(#L)') + chuva + nuvem3 + nuvens
    return svg(atras, frente)


# ---------------------------------------------------------------- lua
@familia
def lua():
    lua_ = caminho('M74 14A44 44 0 1 0 104 90A36 36 0 1 1 74 14z', 'k', 'url(#L)') + caminho('M62 26A36 36 0 0 0 50 66A40 40 0 0 1 66 24z', 'luz') + circ(58, 58, 4, 'sombra') + circ(72, 76, 3, 'sombra')
    estrelas = ''.join(mexe('m-pisca a1', estrela5(x, y, r), d=i * .8, t=2.2) for i, (x, y, r) in enumerate(((172, 34, 8), (204, 70, 6), (150, 14, 5))))
    fases = g(''.join(circ(x, 200, 6, 'k', 'url(#L)') + (circ(x + dx, 200, 6, 'sombra') if dx else '') for x, dx in ((90, 6), (106, 3), (120, 0), (134, -3), (150, -6))), 'd1')
    coroa = g('<circle cx="120" cy="120" r="104" fill="url(#G)"/>' + mexe('m-gira a3', roda(16, lambda i: caminho(f'M113 {n(C - R)}L120 {n(C - R - 30 - (i % 2) * 12)}L127 {n(C - R)}z', '', 'url(#G)')), t=90), 'd3')
    atras = '<g class="d2 m-pulsa a2"><circle cx="70" cy="56" r="62" fill="url(#G)"/></g>' + coroa + mexe('m-flutua a2', g(lua_, tr='translate(-6 -8)'), t=5)
    frente = aro('k', 'url(#L)') + estrelas + fases
    return svg(atras, frente)


# ---------------------------------------------------------------- sol
@familia
def sol():
    raios_ = roda(16, lambda i: caminho(f'M112 {n(C - R + 4)}L120 {n(C - R - 22 - (i % 2 == 0) * 12)}L128 {n(C - R + 4)}z', 'k', 'url(#A)'))
    atras = '<g class="d2 m-pulsa a2"><circle cx="120" cy="120" r="108" fill="url(#G)"/></g>' + mexe('m-gira a1', raios_, t=70)
    fora = g(mexe('m-gira a3', roda(24, lambda i: circ(120, C - R - 40, 2.6 if i % 2 else 3.6, 'f4')), t=50), 'd3 p')
    dentro = g(roda(32, lambda i: caminho(f'M118 {n(C - R - 7)}L120 {n(C - R - 12)}L122 {n(C - R - 7)}z', 'f4')), 'd1')
    frente = aro('k', 'url(#M)', R + .5, R + 8) + dentro + fora
    return svg(atras, frente)


# ---------------------------------------------------------------- estrelas
@familia
def estrelas():
    lista = ((66, 44, 11), (120, 26, 8), (176, 42, 12), (204, 96, 7), (36, 100, 8), (44, 168, 6), (198, 166, 7))
    linhas = g('<path class="s4" fill="none" stroke-width="1.6" stroke-dasharray="3 4" opacity=".8" d="M66 44L120 26L176 42L204 96M66 44L36 100L44 168M204 96L198 166"/>', 'd1')
    est = ''.join(mexe('m-pisca a2' if i % 2 else 'm-pulsa a2', estrela5(x, y, r, 'k', 'url(#A)', i * 9), d=i * .5) for i, (x, y, r) in enumerate(lista))
    cadente = g(mexe('m-flutua a2', traco('M188 22L218 8', 3, 's4', False, '', ' stroke-linecap="round" opacity=".7"') + traco('M184 30L210 18', 2, 's4', False, '', ' stroke-linecap="round" opacity=".45"') + estrela5(222, 6, 7)), 'd2')
    atras = '<g class="d2"><circle cx="120" cy="120" r="100" fill="url(#G)" opacity=".5"/></g>' + linhas
    frente = aro('k', 'url(#L)') + est + cadente + brilhos([(90, 40, 4), (150, 46, 4)], 'a2')
    return svg(atras, frente)


# ---------------------------------------------------------------- planeta (órbitas)
@familia
def planeta():
    orbita = '<ellipse class="kt" cx="120" cy="152" rx="110" ry="36" fill="none" stroke-width="7"/><ellipse class="s1" cx="120" cy="152" rx="110" ry="36" fill="none" stroke-width="4"/>'
    tras = g(orbita, tr='rotate(-12 120 152)')
    galaxia = g(mexe('m-gira a3', '<ellipse cx="120" cy="120" rx="112" ry="70" fill="url(#G)" transform="rotate(30 120 120)"/>' + '<ellipse cx="120" cy="120" rx="104" ry="44" fill="url(#G)" transform="rotate(-40 120 120)"/>', t=60), 'd3')
    estrelas_ = g(''.join(circ(x, y, r, 'f4') for x, y, r in ((22, 40, 2), (210, 30, 2.4), (30, 210, 1.8), (224, 200, 2), (120, 8, 1.6))), 'd2')
    atras = galaxia + estrelas_ + tras
    # metade de baixo da órbita passa na frente da foto (fora do rosto: só a borda de baixo)
    frente_orbita = g(f'<path class="kt" fill="none" stroke-width="7" d="M10 152A110 36 0 0 0 230 152"/><path class="s1" fill="none" stroke-width="4" d="M10 152A110 36 0 0 0 230 152"/>', tr='rotate(-12 120 152)')
    planeta_ = g(circ(0, 0, 14, 'k', 'url(#A)') + elipse(0, 0, 22, 5, -18, 's4', 'none').replace('/>', ' stroke-width="2.5"/>') + circ(-5, -5, 4, 'luz'), tr='translate(214 98)')
    lua_ = g(circ(30, 168, 7, 'k', 'url(#L)') + circ(28, 166, 2.4, 'luz'), 'd1')
    frente = aro('k', 'url(#L)', R + .5, R + 5) + g(frente_orbita, 'p-fixo') + mexe('m-flutua a1', planeta_, t=4) + lua_ + brilhos([(60, 22, 5), (180, 214, 4)], 'a2')
    return svg(atras, frente)


# ---------------------------------------------------------------- água (ondas e bolhas)
@familia
def agua():
    ondas = caminho('M44 176C58 168 68 182 82 176S106 170 120 180 146 182 158 176 184 168 196 176C192 200 160 222 120 222S50 200 44 176z', 'k', 'url(#L)')
    espuma = '<path class="s4" fill="none" stroke-width="3" stroke-linecap="round" d="M48 178C60 170 70 184 82 178S106 172 120 182 146 184 158 178 182 170 192 178"/>'
    bolhas_ = ''.join(mexe('m-flutua a1', bolha(x, y, r, ''), d=i * .7, t=3 + i * .3) for i, (x, y, r) in enumerate(((30, 120, 8), (44, 86, 5.5), (210, 110, 9), (196, 74, 6), (60, 56, 4))))
    peixe = g(mexe('m-balanca a1', caminho('M206 140c8-8 20-8 26 0-6 8-18 8-26 0zM206 140l-8-7v14z', 'k', 'url(#A)') + circ(224, 139, 1.6, 'f2'), (214, 140)), 'd1')
    frente = aro('k', 'url(#L)', R + .5, R + 5) + ondas + espuma + bolhas_ + peixe
    return svg('', frente)


# ---------------------------------------------------------------- fones
@familia
def fones():
    arco = traco('M44 124C40 64 74 28 120 28S200 64 196 124', 9, 'url(#M)')
    concha = (f'<rect class="k" fill="url(#L)" x="34" y="104" width="24" height="44" rx="11"/><rect class="k" fill="url(#A)" x="50" y="110" width="12" height="32" rx="6"/>'
              '<rect class="luz" x="38" y="108" width="6" height="22" rx="3"/>')
    notas = g(mexe('m-flutua a1', caminho('M196 70v-22l14-4v20', 'kt', 'none', ' stroke-width="5"') + caminho('M196 70v-22l14-4v20', 's4', 'none', ' stroke-width="2.6"') + circ(192, 70, 5, 'k', 'url(#A)') + circ(206, 64, 5, 'k', 'url(#A)'), d=.5)
              + mexe('m-flutua a1', caminho('M30 66v-18', 'kt', 'none', ' stroke-width="5"') + caminho('M30 66v-18', 's4', 'none', ' stroke-width="2.6"') + circ(26, 66, 5, 'k', 'url(#A)'), d=1.4), 'd1 p')
    frente = aro('k', 'url(#L)', R + .5, R + 5) + arco + concha + espelho(concha) + notas
    return svg('', frente)


# ---------------------------------------------------------------- pixels
@familia
def pixels():
    q = 8
    blocos = ''
    for i in range(36):
        x, y = pt(R + 7, i * 10)
        if i % 3 != 2:
            blocos += f'<rect class="k {("f1", "f3")[i % 2]}" x="{n(round(x / 4) * 4 - q / 2)}" y="{n(round(y / 4) * 4 - q / 2)}" width="{q}" height="{q}"/>'
    coracao = ''.join(f'<rect class="k f3" x="{170 + c * 6}" y="{22 + l * 6}" width="6" height="6"/>' for l, linha in enumerate(('01100110', '11111111', '11111111', '01111110', '00111100', '00011000')) for c, v in enumerate(linha) if v == '1')
    estrelinha = g(''.join(f'<rect class="f4" x="{x}" y="{y}" width="5" height="5"/>' for x, y in ((40, 40), (35, 45), (45, 45), (40, 50), (40, 45))), 'p')
    extra = g(''.join(f'<rect class="k {("f1", "f3")[i % 2]}" x="{x}" y="{y}" width="8" height="8"/>' for i, (x, y) in enumerate(((24, 140), (24, 148), (32, 148), (206, 176), (214, 176), (214, 168)))), 'd1')
    vivos = g(''.join(mexe('m-pisca a2', f'<rect class="f4" x="{x}" y="{y}" width="6" height="6"/>', d=i * .6) for i, (x, y) in enumerate(((60, 20), (200, 120), (30, 196), (120, 222)))), 'd2 p')
    frente = blocos + g(coracao, '', '', 'translate(0 0)') + estrelinha + extra + vivos
    return svg('', frente)


# ---------------------------------------------------------------- máquina (engrenagens e circuito)
@familia
def maquina():
    g1 = mexe('m-gira a1', engrenagem(54, 58, 34, 12), (54, 58), t=16)
    g2 = mexe('m-gira a1', engrenagem(192, 184, 26, 10, 'k', 'url(#L)'), (192, 184), t=12)
    atras = g1 + g2
    trilhas = ('<path class="kt" fill="none" stroke-width="5" d="M184 92H210V60H226M188 132H222M60 180H30V204M58 148H20"/>'
               '<path class="s3" fill="none" stroke-width="2.6" d="M184 92H210V60H226M188 132H222M60 180H30V204M58 148H20"/>')
    nos = ''.join(circ(x, y, 4.5, 'k', 'url(#A)') for x, y in ((226, 60), (222, 132), (30, 204), (20, 148)))
    luzes = g(''.join(mexe('m-pulsa a1', circ(x, y, 3, 'f4'), d=i * .6) for i, (x, y) in enumerate(((226, 60), (222, 132), (30, 204), (20, 148)))), 'd1')
    frente = aro('k', 'url(#M)') + g(trilhas + nos, '') + luzes + g(roda(24, lambda i: f'<rect class="f2" x="118" y="{n(C - R - 5)}" width="4" height="3"/>'), 'd1')
    return svg(atras, frente)


# ---------------------------------------------------------------- capelo (formatura)
@familia
def capelo():
    tampa = caminho('M60 34L124 12L190 34L124 56z', 'k', 'url(#L)') + caminho('M64 34L124 14L130 16L72 36z', 'luz')
    base = caminho('M92 44L92 58Q124 66 156 58L156 44L124 56z', 'k', 'url(#L)')
    borla = mexe('m-balanca a1', '<path class="kt" fill="none" stroke-width="4.5" d="M124 34L176 38L178 74"/><path class="s3" fill="none" stroke-width="2.4" d="M124 34L176 38L178 74"/>'
                 + caminho('M172 72h12l-2 16h-8z', 'k', 'url(#A)') + circ(124, 34, 4, 'k', 'url(#A)'), (176, 38))
    diploma = g(g(f'<rect class="k f4" x="-26" y="-8" width="52" height="16" rx="3"/>' + elipse(-26, 0, 4, 8, 0, 'k f4') + elipse(-26, 0, 1.6, 3.4, 0, 'sombra')
                  + '<rect class="k" fill="url(#A)" x="-4" y="-9.5" width="8" height="19"/>' + '<rect class="luz" x="-22" y="-6" width="40" height="3" rx="1.5"/>', tr='translate(46 178) rotate(-28)'), 'd1')
    ramo = g(''.join(folha(*pt(R + 9, a), 16, 6, a + 60, 'k f3', '') for a in range(100, 170, 16)), 'd2')
    atras = '<g class="d3 m-pulsa a3"><ellipse cx="124" cy="42" rx="90" ry="50" fill="url(#G)"/></g>'
    frente = aro('k', 'url(#M)') + ramo + diploma + base + tampa + borla + brilhos([(40, 30, 6), (210, 90, 5), (200, 170, 4)], 'a3')
    return svg(atras, frente)


# ---------------------------------------------------------------- cristal (gemas)
@familia
def cristal():
    def gema(x, y, w, h, ang=0):
        d = f'M{n(x - w / 2)} {n(y - h * .25)}L{n(x - w * .25)} {n(y - h / 2)}L{n(x + w * .25)} {n(y - h / 2)}L{n(x + w / 2)} {n(y - h * .25)}L{n(x)} {n(y + h / 2)}z'
        facetas = (f'<path class="s4" fill="none" stroke-width="1.2" opacity=".8" d="M{n(x - w / 2)} {n(y - h * .25)}H{n(x + w / 2)}M{n(x - w * .25)} {n(y - h / 2)}L{n(x - w * .12)} {n(y - h * .25)}L{n(x)} {n(y + h / 2)}L{n(x + w * .12)} {n(y - h * .25)}L{n(x + w * .25)} {n(y - h / 2)}"/>')
        luz = caminho(f'M{n(x - w * .4)} {n(y - h * .28)}L{n(x - w * .22)} {n(y - h * .45)}L{n(x - w * .1)} {n(y - h * .28)}z', 'luz')
        return g(caminho(d, 'k', 'url(#L)') + facetas + luz, tr=f'rotate({n(ang)} {n(x)} {n(y)})' if ang else '')
    tiara = traco('M64 70Q120 36 176 70', 5, 'url(#M)')
    pedras = gema(120, 32, 34, 34) + gema(*pt(R + 14, -34), 20, 22, -34) + gema(*pt(R + 14, 34), 20, 22, 34) + gema(*pt(R + 12, -62), 14, 16, -62) + gema(*pt(R + 12, 62), 14, 16, 62)
    feixes = g(mexe('m-pulsa a3', ''.join(caminho(f'M120 40L{n(x - 10)} {n(y)}L{n(x + 10)} {n(y)}z', '', 'url(#G)') for x, y in ((40, -6), (84, -20), (156, -20), (200, -6)))), 'd2')
    contas = g(roda(14, lambda i: gema(120, C - R - 5, 7, 8), 80, 280), 'd1')
    atras = '<g class="d3 m-pulsa a3"><circle cx="120" cy="110" r="104" fill="url(#G)"/></g>' + feixes
    frente = aro('k', 'url(#M)') + contas + tiara + pedras + brilhos([(80, 20, 6), (166, 16, 7), (210, 120, 5), (30, 120, 5), (120, 224, 5)], 'a3')
    return svg(atras, frente)


# ---------------------------------------------------------------- EXCLUSIVAS (js/exclusivos.js): as mais elaboradas
def familia_nome(nome):
    def registrar(f):
        FAMILIAS[nome] = f
        return f
    return registrar


@familia_nome('dono-coroa')
def dono_coroa():
    """Coroa do dono (Lendária): coroa grande com pedras, asas, ramos, feixes de luz e fita."""
    feixes = mexe('m-gira a3', roda(12, lambda i: f'<path fill="url(#G)" opacity="{".9" if i % 2 else ".55"}" d="M110 {58 if i % 2 else 46}L120 -6L130 {58 if i % 2 else 46}z"/>'), t=90)
    asa = mexe('m-asa-e a1', asa_penas(172, 116, 1.05), (172, 118))
    def ramo():
        return ''.join(folha(*pt(R + 9, a), 19, 7, a + 30, 'k', 'url(#M)') for a in range(-150, -70, 16))
    atras = '<circle cx="120" cy="104" r="108" fill="url(#G)" opacity=".8"/>' + g(feixes) + asa + espelho(asa) + ramo() + espelho(ramo())
    pedras_aro = ''.join(roda(16, lambda i: circ(120, C - R - 3.5, 3.4, 'k', 'url(#A)') if i % 2 else circ(120, C - R - 3.5, 2.4, 'k f4'), 11.25))
    base = 'M70 64L76 14L96 40L108 4L120 30L132 4L144 40L164 14L170 64Q120 52 70 64z'
    coroa = (caminho(base, 'k', 'url(#M)') + caminho('M72 62Q120 50 168 62L168 72Q120 60 72 72z', 'k f3')
             + ''.join(circ(x, y, 5, 'k', 'url(#A)') for x, y in ((76, 12), (108, 2), (132, 2), (164, 12)))
             + estrela5(120, 20, 10, 'k', 'url(#A)')
             + caminho('M112 46l8-12 8 12-8 10z', 'k f3') + circ(96, 52, 4, 'k f3') + circ(144, 52, 4, 'k f3')
             + ''.join(circ(x, 66, 2.6, 'k f4') for x in (84, 102, 120, 138, 156))
             + caminho('M80 58L84 22L94 40z', 'luz') + caminho('M114 42l6-8 3 5z', 'luz'))
    fita = mexe('m-balanca a2', caminho('M84 196Q120 212 156 196L162 208Q120 226 78 208z', 'k f3') + caminho('M80 204L64 214L74 220L84 212z', 'k f3') + caminho('M160 204L176 214L166 220L156 212z', 'k f3'), (120, 200), t=5)
    frente = (aro('k', 'url(#M)', R + .5, R + 9) + pedras_aro + fita + mexe('m-flutua a1', g(coroa, tr='translate(0 -12)'), t=4.5)
              + brilhos([(40, 40, 8), (204, 36, 7), (222, 150, 6), (18, 150, 6), (120, 236, 5), (60, 220, 4)], 'a1'))
    return svg(atras, frente)


@familia_nome('dono-astro')
def dono_astro():
    """Astro do dono (Única): céu inteiro em volta. Aurora que gira, anel de estrelas, órbita com planeta, sol e lua, coroa de estrelas."""
    aurora = (mexe('m-gira a1', '<ellipse cx="120" cy="120" rx="116" ry="72" fill="url(#G)" transform="rotate(28 120 120)"/>', t=50)
              + mexe('m-gira a1', '<ellipse cx="120" cy="120" rx="110" ry="60" fill="url(#G)" transform="rotate(-36 120 120)"/>', t=70))
    anel_estrelas = mexe('m-gira a1', roda(28, lambda i: circ(120, C - R - 30, 2.8 if i % 3 == 0 else 1.6, 'f4')), t=60)
    orbita = '<ellipse class="kt" cx="120" cy="150" rx="112" ry="38" fill="none" stroke-width="7" transform="rotate(-10 120 150)"/><ellipse class="s3" cx="120" cy="150" rx="112" ry="38" fill="none" stroke-width="4" transform="rotate(-10 120 150)"/>'
    cometa = mexe('m-flutua a1', traco('M24 60L58 38', 4, 's4', False, '', ' stroke-linecap="round" opacity=".6"') + traco('M18 70L50 50', 2.4, 's3', False, '', ' stroke-linecap="round" opacity=".5"') + circ(62, 36, 6, 'k', 'url(#A)'), t=3.4)
    atras = aurora + anel_estrelas + orbita + cometa
    frente_orbita = g('<path class="kt" fill="none" stroke-width="7" d="M8 150A112 38 0 0 0 232 150"/><path class="s3" fill="none" stroke-width="4" d="M8 150A112 38 0 0 0 232 150"/>', tr='rotate(-10 120 150)')
    planeta = mexe('m-flutua a1', g(circ(0, 0, 13, 'k', 'url(#L)') + elipse(0, 0, 21, 5, -20, 's4', 'none').replace('/>', ' stroke-width="2.4"/>') + circ(-4, -4, 4, 'luz'), tr='translate(216 112)'), t=4)
    sol = g(''.join(f'<path class="f4" transform="rotate({a} 200 30)" d="M197 18l3-10 3 10z"/>' for a in range(0, 360, 36)) + circ(200, 30, 9, 'k', 'url(#A)') + circ(197, 27, 3, 'luz'))
    lua = caminho('M40 92A20 20 0 1 0 62 120A16 16 0 1 1 40 92z', 'k', 'url(#L)')
    coroa = ''.join(mexe('m-pisca a1', estrela5(x, y, r, 'k', 'url(#A)'), d=i * .6, t=2.2) for i, (x, y, r) in enumerate(((120, 26, 13), (92, 40, 8), (148, 40, 8))))
    aro_duplo = aro('k', 'url(#M)', R + .5, R + 7) + aro('', 'url(#A)', R + 8.5, R + 11)
    frente = (aro_duplo + g(frente_orbita) + planeta + sol + lua + coroa
              + brilhos([(30, 30, 7), (226, 70, 6), (14, 180, 5), (228, 210, 6), (120, 4, 5), (176, 226, 4)], 'a1'))
    return svg(atras, frente)


@familia_nome('fundador')
def fundador():
    """Estrela do fundador (Lendária): emblema com estrela no alto, fitas, asas pequenas e ramos."""
    asa = mexe('m-asa-e a1', asa_penas(170, 112, .8), (170, 114))
    atras = '<g class="m-pulsa a1"><circle cx="120" cy="96" r="104" fill="url(#G)"/></g>' + asa + espelho(asa)
    def ramo():
        return ''.join(folha(*pt(R + 8, a), 18, 6.5, a + 30, 'k', 'url(#L)') for a in range(-168, -96, 14))
    fitas = caminho('M96 40L84 66L96 60L102 72L110 46z', 'k f3') + caminho('M144 40L156 66L144 60L138 72L130 46z', 'k f3')
    emblema = (fitas + circ(120, 30, 24, 'k', 'url(#M)') + circ(120, 30, 18, 'k', 'url(#L)')
               + mexe('m-pulsa a1', estrela5(120, 31, 13, 'k', 'url(#A)'), t=1.8) + caminho('M106 18a18 18 0 0 1 14-6v4a14 14 0 0 0-10 5z', 'luz'))
    frente = (aro('k', 'url(#M)', R + .5, R + 8) + ramo() + espelho(ramo())
              + roda(8, lambda i: circ(120, C - R - 4, 2.6, 'k', 'url(#A)'), 112.5, 247.5)
              + mexe('m-flutua a1', g(emblema, tr='translate(0 -10)'), t=4) + brilhos([(52, 36, 6), (190, 40, 6), (214, 120, 5), (26, 120, 5)], 'a1'))
    return svg(atras, frente)


if __name__ == '__main__':
    PASTA.mkdir(exist_ok=True)
    total = 0
    for nome, f in FAMILIAS.items():
        texto = f()
        (PASTA / f'{nome}.svg').write_text(texto, encoding='utf-8')
        total += len(texto.encode())
        print(f'{nome:14} {len(texto.encode()) / 1024:5.1f} KB')
    print(f'{len(FAMILIAS)} famílias, {total / 1024:.1f} KB no total')
