/* =====================================================================
   O NOME DO PERFIL: estilo de letra, cor e a função única desenharNome
   ---------------------------------------------------------------------
   ESTILOS DE LETRA (dados/estilos-letra.json, 20 estilos): letras Unicode
   estilizadas (𝔉𝔯𝔞𝔨𝔱𝔲𝔯, 𝓢𝓬𝓻𝓲𝓹𝓽, 𝙼𝚘𝚗𝚘…). O apelido NUNCA é guardado já
   convertido: aqui, na nuvem e nos backups fica só o apelido normal e o id
   do estilo. A conversão acontece SÓ ao desenhar, em Nomes.preencher, e só
   troca as letras que estão no mapa do estilo (o resto fica como está).
   Antes de usar um estilo, o site confere se ESTE aparelho consegue
   desenhar as letras (Estilos.suportado). Se não consegue, mostra o apelido
   normal aqui. Leitores de tela leem o apelido normal (aria-label e um
   texto escondido), e links, @ e endereços usam sempre o apelido normal.

   CORES: 16 sólidas, 12 degradês e 4 efeitos. Cada uma tem dois tons da
   mesma cor, um para o tema escuro e outro para o claro, todos com
   contraste de pelo menos 4,5:1 com os fundos do site e dos cursos
   (conferido nos testes). Efeitos só se mexem no perfil aberto, no Meu
   perfil e na prévia; nas listas ficam parados. Reduzir movimento e o
   modo economia de dados deixam tudo parado.

   Tudo é salvo por ID do catálogo (nunca CSS, nunca uma cor digitada).
   ID desconhecido (de outro aparelho, da nuvem, de um arquivo) = padrão.

   desenharNome(quem): a ÚNICA função que escreve um apelido na tela. O
   apelido nunca entra como HTML: vai num atributo (escapado) e o texto é
   posto com textContent, por Nomes.preencher, assim que o elemento entra
   na página.
   ===================================================================== */

// [tom no tema escuro, tom no tema claro]. Os degradês e efeitos usam só tons daqui (todos já com contraste).
const TONS_NOME = {
  rubi: ['#FF8F8F', '#B42318'], coral: ['#FFA285', '#B3361A'], laranja: ['#FFAE63', '#A94A06'], ambar: ['#FFC75A', '#935A05'],
  ouro: ['#FFE070', '#7D5C00'], lima: ['#C8EF63', '#436D0B'], verde: ['#86E392', '#1C7632'], menta: ['#62EBB8', '#0A7552'],
  turquesa: ['#55E2D4', '#0D716D'], ciano: ['#63D9F6', '#0A6A83'], celeste: ['#92CBFF', '#1A62B0'], azul: ['#98B6FF', '#2450C4'],
  anil: ['#B0ADFF', '#4338CA'], violeta: ['#CDA8FF', '#6B27D6'], rosa: ['#FF9FD2', '#B8195C'], prata: ['#D5DCE7', '#475467'],
  neon: ['#7DF9FF', '#086A80'], luz: ['#FFF6CC', '#6E5200'], aco1: ['#EEF2F8', '#2E3644'], aco2: ['#A9B4C5', '#566174'], aco3: ['#C9D1DD', '#3F4858'],
};

// nivel: 0 Comum, 1 Rara, 2 Épica, 3 Lendária. quando: como nas molduras (js/visual-catalogo.js). Sem "quando": de todos.
const CORES_NOME = [
  ...[['rubi', 'Rubi'], ['coral', 'Coral'], ['laranja', 'Laranja'], ['ambar', 'Âmbar'], ['ouro', 'Ouro'], ['lima', 'Lima'], ['verde', 'Verde'], ['menta', 'Menta'],
    ['turquesa', 'Turquesa'], ['ciano', 'Ciano'], ['celeste', 'Celeste'], ['azul', 'Azul'], ['anil', 'Anil'], ['violeta', 'Violeta'], ['rosa', 'Rosa'], ['prata', 'Prata']]
    .map(([id, nome]) => ({ id, nome, nivel: 0, estilo: 'solida', tons: [id] })),
  { id: 'por-do-sol', nome: 'Pôr do sol', nivel: 1, estilo: 'degrade', tons: ['coral', 'ouro'], quando: ['seq', 3] },
  { id: 'oceano', nome: 'Oceano', nivel: 1, estilo: 'degrade', tons: ['ciano', 'azul'], quando: ['videos', 10] },
  { id: 'aurora', nome: 'Aurora', nivel: 1, estilo: 'degrade', tons: ['menta', 'celeste', 'violeta'], quando: ['dias', 10] },
  { id: 'chiclete', nome: 'Chiclete', nivel: 1, estilo: 'degrade', tons: ['rosa', 'violeta'], quando: ['exercicios', 5] },
  { id: 'floresta', nome: 'Floresta', nivel: 1, estilo: 'degrade', tons: ['lima', 'verde'], quando: ['notas', 5] },
  { id: 'brasa', nome: 'Brasa', nivel: 1, estilo: 'degrade', tons: ['rubi', 'laranja', 'ambar'], quando: ['seq', 7] },
  { id: 'galaxia', nome: 'Galáxia', nivel: 1, estilo: 'degrade', tons: ['anil', 'violeta', 'rosa'], quando: ['nivel', 10] },
  { id: 'limonada', nome: 'Limonada', nivel: 1, estilo: 'degrade', tons: ['ouro', 'lima'], quando: ['desafios', 1] },
  { id: 'geleira', nome: 'Geleira', nivel: 1, estilo: 'degrade', tons: ['celeste', 'prata'], quando: ['revisoes', 10] },
  { id: 'uva', nome: 'Uva', nivel: 1, estilo: 'degrade', tons: ['violeta', 'rubi'], quando: ['missoes', 2] },
  { id: 'tropical', nome: 'Tropical', nivel: 1, estilo: 'degrade', tons: ['turquesa', 'ouro'], quando: ['projetos', 1] },
  { id: 'cereja', nome: 'Cereja', nivel: 1, estilo: 'degrade', tons: ['rosa', 'laranja'], quando: ['diario', 5] },
  { id: 'brilho', nome: 'Brilho que passa', nivel: 2, estilo: 'efeito', efeito: 'brilho', tons: ['ambar', 'ouro', 'luz', 'ouro', 'ambar'], quando: ['seq', 30] },
  { id: 'neon', nome: 'Neon', nivel: 2, estilo: 'efeito', efeito: 'neon', tons: ['neon'], quando: ['nivel', 20] },
  { id: 'metal', nome: 'Metal', nivel: 2, estilo: 'efeito', efeito: 'metal', tons: ['aco2', 'aco1', 'aco3', 'aco1', 'aco2'], quando: ['modulos', 3] },
  { id: 'arco-iris', nome: 'Arco-íris', nivel: 3, estilo: 'efeito', efeito: 'arco', tons: ['rubi', 'laranja', 'ouro', 'verde', 'ciano', 'azul', 'violeta', 'rubi'], quando: ['lendarias', 1] },
  ...(typeof EXCLUSIVOS === 'object' ? EXCLUSIVOS.cor : []),   // só por presente (js/exclusivos.js)
];

const NomeVisual = {
  cor: id => (typeof id === 'string' && CORES_NOME.find(c => c.id === id)) || null,
  // As regras das cores, feitas uma vez a partir do catálogo (só valores fixos daqui, nada de quem usa o site).
  estilo() {
    const tons = (c, i) => c.tons.map(t => TONS_NOME[t][i]);
    const grad = (lista, ang = 90) => `linear-gradient(${ang}deg, ${lista.join(', ')})`;
    const regras = [];
    for (const c of CORES_NOME) for (const [i, tema] of [[0, ''], [1, "[data-tema='claro'] "]]) {
      const t = tons(c, i);
      regras.push(`${tema}.nc-${c.id} { --nc: ${t[0]}; --ng: ${grad(t.length > 1 ? t : [t[0], t[0]], c.efeito === 'brilho' || c.efeito === 'metal' ? 105 : 90)}; }`);
    }
    return regras.join('\n');
  },
  instalar() {
    if (document.getElementById('estilo-nome')) return;
    const s = document.createElement('style');
    s.id = 'estilo-nome';
    s.textContent = this.estilo();
    document.head.append(s);
  },
};

/* ---------- estilos de letra ---------- */
// Nada de caracteres de controle, invisíveis, de direção do texto nem acentos soltos (Zalgo).
const CARACTERE_PROIBIDO = /[\p{Cc}\p{Cf}\p{M}\p{Zl}\p{Zp}\p{Co}\p{Cn}\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/u;
const GRUPOS_ESTILO = { matematico: 'classicos', compat: 'compactos', 'emoji-like': 'diferentoes', lookalike: 'diferentoes' };
const NOMES_GRUPO_ESTILO = { classicos: 'Clássicos', compactos: 'Compactos', diferentoes: 'Diferentões' };
// Nomes em português para a tela (o id e o mapa ficam como estão no arquivo).
const NOMES_ESTILO = { fraktur: 'Gótico', 'fraktur-negrito': 'Gótico negrito', monoespaco: 'Máquina de escrever', duplo: 'Contorno duplo', script: 'Cursiva', 'script-negrito': 'Cursiva negrito',
  negrito: 'Negrito', italico: 'Itálico', 'negrito-italico': 'Negrito itálico', sans: 'Sem serifa', 'sans-negrito': 'Sem serifa negrito', 'sans-italico': 'Sem serifa itálico',
  'sans-negrito-italico': 'Sem serifa negrito itálico', 'largura-total': 'Largo', circulado: 'Em círculos', quadrado: 'Em quadrados', 'circulo-preenchido': 'Em bolinhas', versalete: 'Versalete',
  canadense: 'Símbolos parecidos', oriental: 'Traços orientais' };
const Estilos = {
  lista: [],
  pronto: false,
  CHAVE_SUPORTE: 'constante:estilos-suporte',   // o que este aparelho consegue desenhar (só nesta sessão)
  suporte: null,
  // Lê o catálogo e confere cada estilo e cada letra. Um estilo ou uma letra fora da regra é deixado de fora.
  validar(dados) {
    const ok = [];
    for (const e of Array.isArray(dados?.estilos) ? dados.estilos : []) {
      if (!e || !/^[a-z0-9_-]{1,40}$/.test(e.id) || typeof e.nome !== 'string' || !GRUPOS_ESTILO[e.tipo] || !e.mapa || typeof e.mapa !== 'object' || ok.some(x => x.id === e.id)) continue;
      const mapa = {};
      for (const [de, para] of Object.entries(e.mapa)) if (/^[A-Za-z0-9]$/.test(de) && typeof para === 'string' && para.length >= 1 && [...para].length === 1 && !CARACTERE_PROIBIDO.test(para) && !/\s/.test(para)) mapa[de] = para;
      if (Object.keys(mapa).length >= 26) ok.push({ id: e.id, nome: (NOMES_ESTILO[e.id] || e.nome).slice(0, 40), tipo: e.tipo, grupo: GRUPOS_ESTILO[e.tipo], mapa: Object.freeze(mapa) });
    }
    return ok;
  },
  async carregar() {
    try {
      const r = await fetch(`dados/estilos-letra.json?v=${typeof VERSAO === 'object' ? VERSAO.site : 0}`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      this.lista = this.validar(await r.json());
    } catch (erro) { console.warn('Estilos de letra indisponíveis agora:', erro.message); this.lista = []; }
    this.pronto = true;
    if (typeof VISUAIS === 'object') for (const e of this.lista) if (!VISUAIS.some(x => x.tipo === 'estilo' && x.id === e.id)) VISUAIS.push({ id: e.id, nome: e.nome, nivel: 0, tipo: 'estilo', grupo: e.grupo });
    Nomes.preencher(document, true);
    if (typeof desenhar === 'function' && /^#\/personalizar/.test(location.hash)) desenhar();   // a aba Nome lista os estilos
  },
  achar(id) { return (typeof id === 'string' && this.lista.find(e => e.id === id)) || null; },
  // Troca só as letras do mapa; o resto (o _ e o que não estiver no mapa) fica igual.
  converter(texto, id) {
    const e = this.achar(id);
    return e ? [...String(texto)].map(ch => e.mapa[ch] ?? ch).join('') : String(texto);
  },
  // Este aparelho consegue desenhar as letras do estilo? Compara no canvas com a letra que falta ("tofu").
  suportado(id) {
    const e = this.achar(id);
    if (!e) return false;
    if (!this.suporte) try { this.suporte = JSON.parse(sessionStorage.getItem(this.CHAVE_SUPORTE) || '{}') || {}; } catch { this.suporte = {}; }
    if (typeof this.suporte[id] === 'boolean') return this.suporte[id];
    let ok = false;
    try { ok = this.medir(e); } catch { ok = false; }
    this.suporte[id] = ok;
    try { sessionStorage.setItem(this.CHAVE_SUPORTE, JSON.stringify(this.suporte)); } catch { /* sem armazenamento */ }
    return ok;
  },
  medir(e) {
    const c = document.createElement('canvas'); c.width = 48; c.height = 48;
    const g = c.getContext('2d', { willReadFrequently: true });
    if (!g) return false;
    g.font = `32px ${getComputedStyle(document.body).fontFamily || 'sans-serif'}`; g.textBaseline = 'top';
    const desenho = ch => { g.clearRect(0, 0, 48, 48); g.fillStyle = '#000'; g.fillText(ch, 4, 4); const d = g.getImageData(0, 0, 48, 48).data; let soma = 0, marca = ''; for (let i = 3; i < d.length; i += 4) { soma += d[i]; if (i % 64 === 3) marca += d[i] > 127 ? 1 : 0; } return { soma, marca }; };
    const tofu = [desenho('\u{10FFFD}'), desenho('\uFFFE')];
    const letras = ['A', 'a', 'R', 'e', 'S', 'n', '0'].filter(l => e.mapa[l] && e.mapa[l] !== l).map(l => e.mapa[l]);
    const vistos = letras.map(desenho);
    if (!vistos.length) return true;
    if (vistos.some(x => !x.soma || tofu.some(t => t.soma && t.marca === x.marca))) return false;   // em branco ou igual à letra que falta
    const diferentes = new Set(vistos.map(x => x.marca)).size;
    return diferentes >= Math.min(2, new Set(letras).size);   // letras diferentes não podem sair todas iguais (caixinhas)
  },
};

// Escreve o nome com a cor de quem é (ids do catálogo; o resto é ignorado), e ao lado as tags e as insígnias destacadas.
// viva: pode se mexer (perfil aberto, Meu perfil, prévia). Nas listas, fica parado.
// O estilo de letra vai num atributo (só um id no formato certo); a troca das letras é feita em Nomes.preencher.
// forcarEstilo: na lista de estilos, mostra o estilo mesmo que este aparelho talvez não desenhe (com o aviso ao lado).
function desenharNome(quem = {}, { vazio = 'Você', viva = false, classe = '', tags = true, forcarEstilo = false } = {}) {
  const nome = [...String(quem?.apelido || '')].filter(ch => !CARACTERE_PROIBIDO.test(ch)).join('').slice(0, 40) || vazio;
  const c = NomeVisual.cor(quem?.nome_cor), estilo = typeof quem?.nome_estilo === 'string' && /^[a-z0-9_-]{1,40}$/.test(quem.nome_estilo) ? quem.nome_estilo : '';
  const classes = ['nome-perfil', c && `nc-${c.id} ${c.estilo}`, c?.efeito && `efeito-${c.efeito}`, c?.efeito && viva && 'anima', classe].filter(Boolean).join(' ');
  const extras = tags && typeof Visual === 'object' && Visual.tagsHtml ? Visual.tagsHtml(quem) + Visual.insigniasHtml(quem) : '';
  return `<span class="nome-linha"><span class="${classes}" data-nome="${esc(nome)}"${estilo ? ` data-estilo="${estilo}"${forcarEstilo ? ' data-forcar="1"' : ''}` : ''}></span>${extras}</span>`;
}

/* ---------- o texto do nome (textContent) e o que pode se mexer ---------- */
const Nomes = {
  // Sempre textContent. Com estilo: o nome convertido fica escondido dos leitores de tela, e o normal vai num texto só para eles e no aria-label.
  preencher(raiz, todos = false) {
    const lista = raiz.matches?.('.nome-perfil[data-nome]') ? [raiz] : raiz.querySelectorAll?.('.nome-perfil[data-nome]') || [];
    for (const el of lista) {
      const nome = el.dataset.nome, id = el.dataset.estilo || '';
      const usar = id && Estilos.achar(id) && (el.dataset.forcar === '1' || Estilos.suportado(id)) ? id : '';
      const marca = `${usar}|${nome}`;
      if (!todos && el.dataset.feito === marca) continue;
      el.dataset.feito = marca; el.title = nome; el.setAttribute('aria-label', nome);
      const convertido = usar ? Estilos.converter(nome, usar) : nome;
      el.dataset.visto = convertido;
      if (convertido === nome) { el.textContent = nome; continue; }
      const visto = document.createElement('span'), lido = document.createElement('span');
      visto.setAttribute('aria-hidden', 'true'); visto.textContent = convertido;
      lido.className = 'so-leitor'; lido.textContent = nome;
      el.replaceChildren(visto, lido);
    }
  },
};

// No máximo MAXIMO coisas se mexendo ao mesmo tempo, só as que estão na tela, só com a aba à vista.
const Animadas = {
  MAXIMO: 4,
  vistos: new WeakSet(),
  io: null,
  economia() { return navigator.connection?.saveData === true || matchMedia('(prefers-reduced-data: reduce)').matches; },
  observar(raiz) {
    if (!this.io) return;
    const lista = raiz.matches?.('.anima') ? [raiz] : raiz.querySelectorAll?.('.anima') || [];
    for (const el of lista) this.io.observe(el);
    if (lista.length) this.aplicar();
  },
  aplicar() {
    const pode = !document.hidden && !(typeof Efeitos === 'object' && Efeitos.calmo()) && !this.economia();
    let n = 0;
    for (const el of document.querySelectorAll('.anima')) {
      const liga = pode && this.vistos.has(el) && n < this.MAXIMO;
      if (liga) n++;
      if (el.classList.contains('rodando') !== liga) el.classList.toggle('rodando', liga);
    }
  },
  iniciar() {
    if ('IntersectionObserver' in window) this.io = new IntersectionObserver(entradas => {
      for (const e of entradas) if (e.isIntersecting) this.vistos.add(e.target); else this.vistos.delete(e.target);
      this.aplicar();
    }, { rootMargin: '40px' });
    document.addEventListener('visibilitychange', () => this.aplicar());
  },
};

NomeVisual.instalar();
Animadas.iniciar();
Estilos.espera = Estilos.carregar();   // Visual.enviar espera o catálogo antes de mandar o estilo
// Cada pedaço novo da página: põe o texto dos nomes e registra o que pode se mexer.
new MutationObserver(registros => {
  for (const r of registros) for (const no of r.addedNodes) if (no.nodeType === 1) { Nomes.preencher(no); Animadas.observar(no); if (typeof Decoracoes === 'object') Decoracoes.preencher(no); }
}).observe(document.documentElement, { childList: true, subtree: true });
Nomes.preencher(document);
