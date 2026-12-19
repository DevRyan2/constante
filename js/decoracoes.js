/* =====================================================================
   DECORAÇÕES DE AVATAR (as molduras): desenho em SVG em volta da foto
   ---------------------------------------------------------------------
   Cada moldura do catálogo (js/visual-catalogo.js) diz a FAMÍLIA (o
   desenho, ex.: gato, auréola, asas) e a PALETA (4 cores). O desenho de
   cada família fica num arquivo à parte, decoracoes/<familia>.svg, que só
   é baixado quando alguém na tela usa aquela família (e só ele vai para o
   modo sem internet).

   O arquivo tem viewBox 0 0 240 240, com a foto no centro (120,120) e
   raio 64, e dois grupos:
     <g id="atras">  vai ATRÁS da foto (asas, orelhas, brilho de fundo);
     <g id="frente"> vai NA FRENTE (anel, patinhas, faíscas). Só encosta na
                     borda de fora da foto: nunca cobre o rosto.
   A caixa da decoração é 1,875 vez a foto (240 / 128), fica por cima,
   solta (position: absolute), não recebe toque e é escondida dos leitores
   de tela. A foto continua do mesmo tamanho: nada na página se mexe.

   Cores: classes f1..f4 (preenchimento) e s1..s4 (traço) usam as cores da
   paleta (--c1 clara, --c2 escura, --c3 destaque, --c4 brilho). Degradês
   prontos, com a luz vindo do alto à esquerda: url(#L) corpo, url(#A)
   destaque, url(#M) metal, url(#G) brilho redondo. Classe k: contorno
   escuro fino (contraste nos temas claro e escuro). Classe luz: reflexo.

   Detalhe pela raridade: d1 aparece de Rara para cima, d2 de Épica, d3 de
   Lendária. p = partícula. Movimento (só transform e opacity): classes
   m-gira, m-flutua, m-balanca, m-orelha, m-asa-e, m-asa-d, m-pisca,
   m-pulsa, m-chama, m-cai; a1/a2/a3 dizem de que raridade em diante se
   mexe. Só se mexe no perfil aberto e na prévia (tamanho enorme), com
   Animadas (js/perfil-nome.js): na tela, aba à vista, sem "reduzir
   movimento", sem economia de dados, no máximo 4 ao mesmo tempo.

   Tamanhos: a partir de 36 px, o desenho inteiro (parado nas listas).
   Abaixo de 36 px (o topo), uma versão simples e parada: só a silhueta,
   sem detalhes nem partículas, numa caixa menor. Abaixo de 24 px, só um
   anel fino na cor da paleta.
   ===================================================================== */

// O tamanho da foto em cada classe da bolinha (css/perfil.css). Vale o maior (no celular a enorme fica com 88).
const TAMANHO_BOLINHA = { '': 38, pequena: 36, media: 52, grande: 76, enorme: 112, 'bol-topo': 34, 'bol-mini': 20 };
const ETIQUETAS_SVG = new Set(['g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon', 'defs', 'linearGradient', 'radialGradient', 'stop']);
const ATRIBUTOS_SVG = new Set(['id', 'class', 'd', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'fx', 'fy', 'width', 'height', 'points', 'transform', 'fill', 'stroke',
  'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'stroke-dashoffset', 'opacity', 'fill-opacity', 'stroke-opacity', 'fill-rule', 'offset', 'stop-color',
  'stop-opacity', 'gradientUnits', 'gradientTransform', 'pathLength', 'style']);
const COR_OK = /^#[0-9a-fA-F]{6}$/;

const Decoracoes = {
  base: 'decoracoes/',   // a folha de contato (notas-privadas/) troca para '../decoracoes/'
  pedidos: {},           // família -> Promise
  prontas: {},           // família -> { atras, frente } (já limpo) ou null (falhou)
  contador: 0,

  tamanho(classe = '') {
    const nomes = String(classe).split(/\s+/).filter(n => n in TAMANHO_BOLINHA);
    return nomes.length ? Math.max(...nomes.map(n => TAMANHO_BOLINHA[n])) : TAMANHO_BOLINHA[''];
  },
  nivelDoTamanho(px) { return px < 24 ? 'anel' : px < 36 ? 'simples' : 'completa'; },

  /* ---------- baixar e limpar um arquivo ---------- */
  carregar(fam) {
    if (!/^[a-z0-9-]{1,30}$/.test(fam)) return Promise.resolve(null);
    return this.pedidos[fam] ??= (async () => {
      try {
        const r = await fetch(`${this.base}${fam}.svg?v=${typeof VERSAO === 'object' ? VERSAO.site : 0}`);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        this.prontas[fam] = this.limpar(await r.text());
      } catch (erro) { console.warn(`Decoração ${fam} indisponível agora:`, erro.message); this.prontas[fam] = null; delete this.pedidos[fam]; }
      this.preencher(document);
      return this.prontas[fam];
    })();
  },
  // Lê o SVG e escreve de novo só o que está na lista (nada de script, link, imagem, evento ou endereço de fora).
  limpar(texto) {
    const doc = new DOMParser().parseFromString(texto, 'image/svg+xml');
    if (doc.querySelector('parsererror') || doc.documentElement.localName !== 'svg') throw new Error('SVG inválido');
    const valorOk = (nome, v) => {
      if (/javascript:|data:|@import|expression|\\/i.test(v)) return false;
      if (/url\(/i.test(v) && !/^url\(#[A-Za-z][\w-]*\)$/.test(v)) return false;
      if (nome === 'style') return /^(?:\s*(?:transform-origin:\s*-?[\d.]+px\s+-?[\d.]+px|--[dt]:\s*-?[\d.]+s?)\s*;?)+$/.test(v);
      if (nome === 'id') return /^[A-Za-z][\w-]*$/.test(v);
      if (nome === 'class') return /^[\w -]+$/.test(v);
      return v.length < 4000;
    };
    const escrever = el => {
      if (el.nodeType !== 1 || !ETIQUETAS_SVG.has(el.localName)) return '';
      const attrs = [...el.attributes].filter(a => ATRIBUTOS_SVG.has(a.name) && valorOk(a.name, a.value)).map(a => ` ${a.name}="${a.value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}"`).join('');
      return `<${el.localName}${attrs}>${[...el.children].map(escrever).join('')}</${el.localName}>`;
    };
    const grupo = id => { const g = [...doc.documentElement.children].find(x => x.localName === 'g' && x.getAttribute('id') === id); return g ? [...g.children].map(escrever).join('') : ''; };
    return { atras: grupo('atras'), frente: grupo('frente') };
  },

  /* ---------- desenhar ---------- */
  // Os degradês de cada desenho (com nomes só dele, para dois na mesma tela não se misturarem).
  defs: p => `<defs><linearGradient id="${p}-L" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--c1)"/><stop offset="1" style="stop-color:var(--c2)"/></linearGradient>`
    + `<linearGradient id="${p}-A" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--c4)"/><stop offset="1" style="stop-color:var(--c3)"/></linearGradient>`
    + `<linearGradient id="${p}-M" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--c4)"/><stop offset=".35" style="stop-color:var(--c1)"/><stop offset=".55" style="stop-color:var(--c2)"/><stop offset=".78" style="stop-color:var(--c4)"/><stop offset="1" style="stop-color:var(--c1)"/></linearGradient>`
    + `<radialGradient id="${p}-G"><stop offset="0" style="stop-color:var(--c4)" stop-opacity=".9"/><stop offset=".55" style="stop-color:var(--c3)" stop-opacity=".35"/><stop offset="1" style="stop-color:var(--c3)" stop-opacity="0"/></radialGradient></defs>`,
  // Troca os nomes internos (id e url(#...)) pelos desta cópia.
  renomear: (texto, p) => texto.replace(/\bid="([A-Za-z][\w-]*)"/g, `id="${p}-$1"`).replace(/url\(#([A-Za-z][\w-]*)\)/g, `url(#${p}-$1)`),
  camadas(fam, p) {
    const d = this.prontas[fam];
    return d ? { atras: this.defs(p) + this.renomear(d.atras, p), frente: this.renomear(d.frente, p) } : null;
  },
  // A bolinha (html), com a decoração em volta. m: { id, fam, cores: [4 cores], nivel }. viva: pode se mexer (perfil aberto e prévia).
  html(bolinhaHtml, m, classe = '', { viva = false, px = 0 } = {}) {
    const nivel = this.nivelDoTamanho(px || this.tamanho(classe)), cores = (m.cores || []).filter(c => COR_OK.test(c));
    const estilo = cores.length === 4 ? ` style="--c1:${cores[0]};--c2:${cores[1]};--c3:${cores[2]};--c4:${cores[3]}"` : '';
    const classes = `com-deco ${classe} deco-${nivel} r${Math.max(0, Math.min(4, m.nivel | 0))}${viva && nivel === 'completa' ? ' anima' : ''}`;
    if (nivel === 'anel') return `<span class="${classes}" data-deco="${m.id}"${estilo}>${bolinhaHtml}</span>`;
    const p = `dc${this.contador++}`, c = this.camadas(m.fam, p), caixa = nivel === 'simples' ? '20 20 200 200' : '0 0 240 240';
    if (!c && !(m.fam in this.prontas)) this.carregar(m.fam);
    const svg = (lado, dentro) => `<svg class="deco-camada deco-${lado}" viewBox="${caixa}" aria-hidden="true" focusable="false">${dentro}</svg>`;
    return `<span class="${classes}" data-deco="${m.id}" data-fam="${m.fam}"${c ? '' : ` data-falta="${p}"`}${estilo}>${svg('atras', c?.atras || '')}${bolinhaHtml}${svg('frente', c?.frente || '')}</span>`;
  },
  // Depois que um arquivo chega: preenche as decorações que estavam esperando por ele.
  preencher(raiz) {
    const lista = raiz.matches?.('.com-deco[data-falta]') ? [raiz] : raiz.querySelectorAll?.('.com-deco[data-falta]') || [];
    for (const el of lista) {
      const fam = el.dataset.fam;
      if (!(fam in this.prontas)) { this.carregar(fam); continue; }
      const c = this.camadas(fam, el.dataset.falta);
      el.removeAttribute('data-falta');
      if (!c) continue;   // não veio: fica só a foto (é só enfeite)
      const [atras, frente] = el.querySelectorAll(':scope > .deco-camada');
      if (atras) atras.innerHTML = c.atras;
      if (frente) frente.innerHTML = c.frente;
    }
  },
};
