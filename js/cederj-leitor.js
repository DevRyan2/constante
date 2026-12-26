/* =====================================================================
   CEDERJ: o leitor de PDF de dentro da página
   ---------------------------------------------------------------------
   Usa o PDF.js da Mozilla (vendor/pdfjs/, Apache 2.0), servido pelo próprio site.
   Só entra onde o navegador não mostra o PDF sozinho: celular, tela pequena ou de toque.
   No computador, quem mostra é o leitor do navegador (veja Provas.modoDoPdf em js/cederj-provas.js).

   Só desenha as páginas que estão na tela e as vizinhas; as outras soltam a memória.
   Zoom: pinça, botões ou Ctrl + roda do mouse. A página e o zoom de cada prova ficam
   em sessionStorage, para recarregar não voltar à capa.
   Nada daqui entra na carga inicial: a biblioteca baixa quando a primeira prova abre.
   ===================================================================== */

const LeitorPdf = {
  versao: '6.5.438',
  pasta: 'vendor/pdfjs/',
  CHAVE: 'constante:cederj-leitor',
  ZOOM: [.5, 4],
  biblioteca: null, tarefa: null, doc: null, lugar: null, vez: null, z: 1, id: '',

  endereco(nome = '') { return new URL(this.pasta + nome, document.baseURI).href; },
  // O que precisa estar guardado para ler sem internet, também em páginas que ainda não apareceram.
  arquivos: () => ['pdf.min.mjs', 'pdf.worker.min.mjs', ...['FoxitDingbats', 'FoxitFixed', 'FoxitFixedBold', 'FoxitFixedBoldItalic', 'FoxitFixedItalic', 'FoxitSerif', 'FoxitSerifBold', 'FoxitSerifBoldItalic', 'FoxitSerifItalic', 'FoxitSymbol'].map(f => `fontes/${f}.pfb`),
    ...['Regular', 'Bold', 'Italic', 'BoldItalic'].map(f => `fontes/LiberationSans-${f}.ttf`)].map(n => LeitorPdf.endereco(n)),
  async carregar() {
    this.biblioteca ??= import(this.endereco('pdf.min.mjs')).then(lib => {
      lib.GlobalWorkerOptions.workerSrc = this.endereco('pdf.worker.min.mjs');
      navigator.serviceWorker?.ready.then(reg => reg.active?.postMessage({ guardar: this.arquivos() })).catch(() => {});
      return lib;
    }).catch(erro => { this.biblioteca = null; throw erro; });
    return this.biblioteca;
  },

  // Mostra o PDF dentro de "lugar". id: a prova, para lembrar a página. Se não der, o erro volta para quem chamou.
  async abrir(lugar, url, id) {
    this.fechar();
    const vez = this.vez = {};
    Object.assign(this, { lugar, id });
    const b = (acao, ic, nome) => `<button data-leitor="${acao}" aria-label="${nome}">${icone(ic)}</button>`;
    lugar.innerHTML = `<div class="leitor-controles" role="toolbar" aria-label="Controles do PDF">${b('antes', 'voltarPagina', 'Página anterior')}<span class="leitor-pagina-atual" role="status">Abrindo…</span>${b('depois', 'abrir', 'Próxima página')}
        <span class="leitor-zoom">${b('menos', 'menos', 'Diminuir')}<button data-leitor="ajustar" class="leitor-pct" aria-label="Ajustar à largura">100%</button>${b('mais', 'mais', 'Aumentar')}</span></div>
      <div class="leitor-rolagem" tabindex="0" role="region" aria-label="Páginas da prova"><div class="leitor-paginas"></div></div>`;
    const lib = await this.carregar();
    if (this.vez !== vez) return;
    const tarefa = this.tarefa = lib.getDocument({ url, standardFontDataUrl: this.endereco('fontes/'), wasmUrl: this.endereco('wasm/'), isEvalSupported: false, disableRange: true, disableStream: true, verbosity: 0 });
    const doc = await tarefa.promise;
    if (this.vez !== vez) return;
    this.doc = doc;
    await this.montar(vez);
  },
  fechar() {
    this.vez = null;
    clearTimeout(this.espera); clearTimeout(this.esperaLugar);
    this.vigia?.disconnect(); this.medida?.disconnect();
    this.tarefa?.destroy().catch(() => {});
    Object.assign(this, { tarefa: null, doc: null, lugar: null, vigia: null, medida: null, paginas: [], pinca: null });
  },

  async montar(vez) {
    const rolagem = this.rolagem = $('.leitor-rolagem', this.lugar), n = this.doc.numPages, guardado = this.lembrado()[this.id];
    // As medidas antes de tudo, para a página não pular. Num PDF muito comprido, vale a medida da primeira até a página aparecer.
    const medidas = await Promise.all(Array.from({ length: Math.min(n, 60) }, (_, i) => this.doc.getPage(i + 1).then(p => p.getViewport({ scale: 1 }))));
    if (this.vez !== vez) return;
    $('.leitor-paginas', rolagem).innerHTML = Array.from({ length: n }, (_, i) => { const m = medidas[i] || medidas[0]; return `<section class="leitor-folha" data-n="${i + 1}" aria-label="Página ${i + 1} de ${n}" style="aspect-ratio:${m.width}/${m.height}"></section>`; }).join('');
    this.paginas = $$('.leitor-folha', rolagem);
    this.medir();
    this.zoom(guardado?.z || Math.min(1, 1000 / this.base));   // numa tela muito larga, começa em tamanho de leitura
    this.vigia = new IntersectionObserver(l => l.forEach(e => e.isIntersecting ? this.desenhar(e.target) : this.soltar(e.target)), { root: rolagem, rootMargin: '100% 0px' });
    this.paginas.forEach(p => this.vigia.observe(p));
    this.medida = new ResizeObserver(() => { const ancora = this.ancora(); if (this.medir()) { this.aplicar(); this.voltarPara(ancora); this.redesenhar(); } this.situar(); });
    if (guardado) { const f = this.paginas[guardado.n - 1]; if (f) rolagem.scrollTop = f.offsetTop + guardado.v * f.offsetHeight; }
    this.medida.observe(rolagem);
    this.ligar(rolagem);
    this.situar();
  },

  /* ---------- página e zoom ---------- */

  medir() { const base = Math.max(120, this.rolagem.clientWidth - 16); if (base === this.base) return false; this.base = base; return true; },
  aplicar() { this.rolagem.style.setProperty('--pagina', `${Math.round(this.base * this.z)}px`); $('.leitor-pct', this.lugar).textContent = `${Math.round(this.z * 100)}%`; },
  // O ponto da folha que está em (x, y) da tela. Depois do zoom, ele volta para o mesmo lugar.
  ancora(x, y) {
    const r = this.rolagem.getBoundingClientRect();
    x ??= r.left + r.width / 2; y ??= r.top + 8;
    const folha = this.paginas.find(p => p.getBoundingClientRect().bottom >= y) || this.paginas.at(-1), f = folha.getBoundingClientRect();
    return { folha, x, y, u: (x - f.left) / f.width, v: (y - f.top) / f.height };
  },
  voltarPara({ folha, x, y, u, v }) { const f = folha.getBoundingClientRect(); this.rolagem.scrollTop += f.top + v * f.height - y; this.rolagem.scrollLeft += f.left + u * f.width - x; },
  zoom(z, x, y) {
    z = limitar(z, ...this.ZOOM);
    const ancora = this.ancora(x, y);
    this.z = z; this.aplicar(); this.voltarPara(ancora); this.redesenhar(); this.guardar();
  },
  atual() {
    const r = this.rolagem, meio = r.getBoundingClientRect().top + r.clientHeight / 2;
    if (r.scrollTop + r.clientHeight >= r.scrollHeight - 4) return this.paginas.length;
    const i = this.paginas.findIndex(p => p.getBoundingClientRect().bottom >= meio);
    return i < 0 ? this.paginas.length : i + 1;
  },
  irPara(n) { const f = this.paginas[limitar(n, 1, this.paginas.length) - 1]; this.rolagem.scrollTo({ top: f.offsetTop - 6, behavior: 'auto' }); },
  situar() {
    if (!this.paginas?.length) return;
    const n = this.atual(), el = $('.leitor-pagina-atual', this.lugar), texto = `Página ${n} de ${this.paginas.length}`;
    if (el.textContent !== texto) el.innerHTML = `<span>Página </span>${n} de ${this.paginas.length}`;
    $('[data-leitor="antes"]', this.lugar).disabled = n <= 1; $('[data-leitor="depois"]', this.lugar).disabled = n >= this.paginas.length;
    $('[data-leitor="menos"]', this.lugar).disabled = this.z <= this.ZOOM[0]; $('[data-leitor="mais"]', this.lugar).disabled = this.z >= this.ZOOM[1];
  },
  lembrado() { try { return JSON.parse(sessionStorage.getItem(this.CHAVE) || '{}') || {}; } catch { return {}; } },
  guardar() {
    clearTimeout(this.esperaLugar);
    this.esperaLugar = setTimeout(() => {
      if (!this.paginas?.length) return;
      const topo = this.rolagem.scrollTop, f = this.paginas.find(p => p.offsetTop + p.offsetHeight > topo) || this.paginas[0];
      try { sessionStorage.setItem(this.CHAVE, JSON.stringify({ ...this.lembrado(), [this.id]: { n: Number(f.dataset.n), v: (topo - f.offsetTop) / f.offsetHeight, z: this.z } })); } catch { /* sem espaço: só não lembra a página */ }
    }, 250);
  },

  /* ---------- desenhar só o que aparece ---------- */

  async desenhar(folha) {
    folha.perto = true;
    const doc = this.doc, largura = folha.clientWidth;
    if (!doc || !largura || folha.feito === largura || folha.fazendo === largura) return;
    folha.trabalho?.cancel();
    folha.fazendo = largura;
    try {
      const pagina = await doc.getPage(Number(folha.dataset.n)), um = pagina.getViewport({ scale: 1 });
      if (!folha.perto || folha.fazendo !== largura || this.doc !== doc) return;
      folha.style.aspectRatio = `${um.width}/${um.height}`;
      // Nítido na tela do aparelho, sem passar do tamanho de imagem que os celulares aceitam.
      const nitidez = Math.min(devicePixelRatio || 1, 3, Math.sqrt(12e6 / (largura * largura * um.height / um.width))), viewport = pagina.getViewport({ scale: largura / um.width * nitidez }), canvas = document.createElement('canvas');
      canvas.width = Math.floor(viewport.width); canvas.height = Math.floor(viewport.height); canvas.setAttribute('aria-hidden', 'true');
      folha.trabalho = pagina.render({ canvas, viewport });
      await folha.trabalho.promise;
      if (!folha.perto || this.doc !== doc) return;
      const velho = $('canvas', folha);
      if (velho) { velho.replaceWith(canvas); velho.width = 0; } else folha.prepend(canvas);
      folha.feito = largura;
      if (!$('.so-leitor', folha)) {   // o texto da página, para leitor de tela
        const texto = await pagina.getTextContent(), p = document.createElement('p');
        p.className = 'so-leitor'; p.textContent = texto.items.map(i => i.str + (i.hasEOL ? ' ' : '')).join('');
        folha.append(p);
      }
    } catch (erro) { if (erro?.name !== 'RenderingCancelledException' && this.doc === doc) console.warn('Página do PDF:', erro); } finally { if (folha.fazendo === largura) folha.fazendo = 0; }
  },
  soltar(folha) {
    folha.perto = false; folha.trabalho?.cancel(); folha.feito = folha.fazendo = 0;
    const c = $('canvas', folha); if (c) { c.width = c.height = 0; c.remove(); }
  },
  redesenhar() { clearTimeout(this.espera); this.espera = setTimeout(() => this.paginas.filter(p => p.perto).forEach(p => this.desenhar(p)), 180); },

  /* ---------- toque, roda e botões ---------- */

  ligar(rolagem) {
    this.lugar.onclick = e => {
      const acao = e.target.closest('[data-leitor]')?.dataset.leitor;
      if (!acao || !this.paginas?.length) return;
      if (acao === 'antes') this.irPara(this.atual() - 1); else if (acao === 'depois') this.irPara(this.atual() + 1);
      else this.zoom(acao === 'ajustar' ? 1 : this.z * (acao === 'mais' ? 1.25 : .8));
      this.situar();
    };
    rolagem.addEventListener('scroll', () => { this.situar(); this.guardar(); }, { passive: true });
    rolagem.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); this.zoom(this.z * Math.exp(-limitar(e.deltaY, -60, 60) / 150), e.clientX, e.clientY); this.situar(); }, { passive: false });
    const dois = t => ({ d: Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1, x: (t[0].clientX + t[1].clientX) / 2, y: (t[0].clientY + t[1].clientY) / 2 });
    rolagem.addEventListener('touchstart', e => { if (e.touches.length === 2) { const p = dois(e.touches); this.pinca = { d: p.d, z: this.z, ancora: this.ancora(p.x, p.y) }; } }, { passive: true });
    rolagem.addEventListener('touchmove', e => {
      if (e.touches.length !== 2 || !this.pinca) return;
      e.preventDefault();
      const p = dois(e.touches);
      this.z = limitar(this.pinca.z * p.d / this.pinca.d, ...this.ZOOM);
      this.aplicar(); this.voltarPara({ ...this.pinca.ancora, x: p.x, y: p.y });
    }, { passive: false });
    const soltou = e => { if (this.pinca && e.touches.length < 2) { this.pinca = null; this.redesenhar(); this.situar(); this.guardar(); } };
    rolagem.addEventListener('touchend', soltou); rolagem.addEventListener('touchcancel', soltou);
    rolagem.addEventListener('gesturestart', e => e.preventDefault());   // Safari: sem o zoom da página inteira por cima
  },
};
