/* =====================================================================
   INGLÊS (1/4): o curso de CARTÕES e o deck embutido
   ---------------------------------------------------------------------
   O Inglês é um TIPO de curso diferente ("cartoes"): não tem vídeos nem módulos
   e fica FORA de Catalogo.cursos, para nenhuma conta de vídeo enxergar ele.
   As telas dele estão em js/telas-ingles.js; os dados de cada pessoa em js/ingles-dados.js.

   O deck é PÚBLICO e igual para todos: cursos/ingles/deck/, gerado por ferramentas/gerar-deck.py.
   Só o índice carrega ao abrir o curso. Cada nível (A1, A2, B1, B2) carrega quando é usado.
   O service worker (sw.js) guarda os níveis numa caixa própria, para funcionar sem internet.

   COLEÇÕES: o vocabulário (os 5.200 cartões de sempre), o slang e os phrasal verbs. A coleção de um cartão
   sai do prefixo do ID (SL0001 = slang, PV0001 = phrasal, o resto = vocabulário): o seu registro não muda.
   cursos/ingles/deck/colecoes.json é um índice pequeno com as contagens (abre a tela "O que estudar" sem
   baixar nada); slang.json e phrasal.json (gerados por ferramentas/gerar-colecoes.py) só são baixados
   quando a coleção está marcada no filtro de estudo, e ficam na mesma caixa offline, cada um com o seu resumo.
   ===================================================================== */

const CursoIngles = {
  id: 'ingles', tipo: 'cartoes', nome: 'Inglês', icone: 'idioma',
  descricao: 'Vocabulário do A1 ao B2 com cartões e repetição espaçada',
  modulos: [], videos: [], porId: {}, nomesTopicos: {},
  cores: {
    escuro: { fundo: '#08161A', fundo2: '#0B1D22', cartao: '#10272D', cartao2: '#17343B', acento: '#3FD0B0', acentoTexto: '#62DFC3', sobreAcento: '#03231C', apoio: '#F2C46D' },
    claro:  { fundo: '#F2F8F7', fundo2: '#E4F0EE', cartao: '#FFFFFF', cartao2: '#EAF4F2', acento: '#3FD0B0', acentoTexto: '#0B6B59', sobreAcento: '#03231C', apoio: '#8A5A00' },
  },
};
const NIVEIS_INGLES = ['A1', 'A2', 'B1', 'B2'];
const TIERS_SLANG = ['S', 'A', 'B', 'C'];
const COLECOES_INGLES = ['vocab', 'slang', 'phrasal'];
const NOMES_COLECAO = { vocab: 'Vocabulário', slang: 'Slang', phrasal: 'Phrasal verbs' };
const colecaoDoId = id => /^SL\d/.test(id) ? 'slang' : /^PV\d/.test(id) ? 'phrasal' : 'vocab';
// Os grupos de cada coleção: níveis (vocabulário e phrasal, do CEFR) ou Tiers (slang). No registro, fica em "n".
const gruposDaColecao = col => col === 'slang' ? TIERS_SLANG : NIVEIS_INGLES;
// O curso que aparece no perfil e no rank. Só um id conhecido; dos cartões vai só o nome "Inglês", nunca palavras ou notas.
const nomeDoCursoPublico = id => { id = String(id || ''); return id === CursoIngles.id ? CursoIngles.nome : Object.hasOwn(Catalogo.cursos, id) ? Catalogo.cursos[id].nome : ''; };
// O curso estudado por último: o Inglês, se o último estudo de cartões é de um dia mais recente que o último foco ou vídeo.
function cursoDoResumo() {
  const video = ultimoCurso()?.id || '', ultimaResposta = DadosIngles.dados().revisoes.at(-1)?.[0];
  if (!ultimaResposta) return video;
  const diaIngles = chaveDia(new Date(ultimaResposta)), sessao = Estado.dados.sessoes.at(-1)?.dia || '', visto = Progresso.datasDeVideos().sort().at(-1) || '';
  return diaIngles > sessao && diaIngles > visto || !video ? CursoIngles.id : video;
}
const ehCursoCartoes = curso => curso?.tipo === 'cartoes';

// Nomes curtos dos campos do deck, na tela e no código. A ordem real vem do próprio arquivo ("campos").
const CAMPOS_DECK = {
  ID: 'id', Master_Study_Order: 'ordem', Word: 'palavra', CEFR: 'nivel', Frequency_Rank: 'freq', Part_of_Speech: 'classe', IPA: 'ipa',
  Meaning_PTBR: 'pt', Simple_Definition_EN: 'definicao', Example_EN: 'exemplo', Example_PTBR: 'exemploPt', Cloze_Sentence: 'lacuna', Cloze_Answer: 'resposta',
  Collocations: 'colocacoes', Common_Patterns: 'padroes', Inflections: 'formas', Irregular_Forms: 'irregulares', Word_Family: 'familia',
  Synonyms: 'sinonimos', Antonyms: 'antonimos', Common_Mistake: 'erro', Usage_Note: 'uso',
};

// O termo de um cartão para a regra dos "irmãos": minúsculas, sem pontuação e sem espaços extras; cada variante " / " conta.
const normalTermo = t => String(t || '').normalize('NFC').toLowerCase().replace(/<[^>]*>/g, ' ').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
const termosDoCartao = c => c ? c.termos ??= String(c.palavra || '').split(/\s+\/\s+/).map(normalTermo).filter(Boolean) : [];

// Os campos das coleções novas (a ordem real vem do arquivo). "nivel" é o nível (phrasal) ou o Tier (slang).
const CAMPOS_COLECAO = {
  slang: { ID: 'id', Rank: 'ordem', Expression: 'palavra', Meaning: 'definicao', Portuguese: 'pt', Example: 'exemplo', Example_Translation: 'exemploPt', Register: 'registro',
    Tier: 'nivel', Context: 'contexto', Region: 'regiao', Origin: 'origem', Status: 'status', Notes: 'notas', Production: 'prod', Categories: 'categorias' },
  phrasal: { ID: 'id', Rank: 'ordem', Phrasal_Verb: 'palavra', Meaning_PTBR: 'pt', Definition_EN: 'definicao', Example_EN: 'exemplo', Example_PTBR: 'exemploPt', CEFR: 'nivel',
    Separable: 'separavel', Transitive: 'transitivo', Register: 'registro' },
};

// Texto do deck na tela: tudo escapado; depois voltam só <b>, <i> e <br>, exatamente assim.
const textoDoDeck = t => esc(t).replace(/&lt;(\/?)(b|i)&gt;/g, '<$1$2>').replace(/&lt;br&gt;/g, '<br>');

const DeckIngles = {
  pasta: 'cursos/ingles/deck/',
  indice: null,       // { versao, total, palavras, producao, niveis: [{ id, arquivo, hash, cartoes, primeira, ultima }], removidos }
  erro: '',           // motivo de não ter carregado (sem internet na primeira vez, por exemplo)
  porId: new Map(),   // id -> cartão, só dos níveis já carregados
  carregados: new Set(),
  pedidos: {},        // nível -> Promise, para não buscar duas vezes
  esperandoIndice: null,

  // O índice é pequeno: busca sempre que o curso abre (o service worker usa a cópia sem internet).
  abrir() {
    if (this.indice) return Promise.resolve(this.indice);
    return this.esperandoIndice ??= fetch(`${this.pasta}indice.json`, { cache: 'no-cache' })
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(indice => {
        if (!Number.isInteger(indice?.versao) || !Array.isArray(indice.niveis)) throw new Error('índice sem versão');
        this.indice = indice; this.erro = '';
        DadosIngles.conferirDeck(indice);
        return indice;
      })
      .catch(e => { this.erro = 'Não consegui abrir o deck. Confira a internet: depois da primeira vez, ele funciona sem ela.'; this.esperandoIndice = null; console.warn('Deck de Inglês:', e); throw e; });
  },
  info: nivel => DeckIngles.indice?.niveis.find(n => n.id === nivel),
  pronto: nivel => DeckIngles.carregados.has(nivel),

  // Um nível inteiro. O endereço leva o resumo do conteúdo: muda só quando o deck muda.
  carregarNivel(nivel) {
    if (this.carregados.has(nivel)) return Promise.resolve();
    return this.pedidos[nivel] ??= this.abrir().then(() => {
      const info = this.info(nivel);
      if (!info) throw new Error(`nível ${nivel} fora do índice`);
      return fetch(`${this.pasta}${info.arquivo}?h=${info.hash}`).then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); });
    }).then(dados => {
      const nomes = dados.campos.map(c => CAMPOS_DECK[c] || null), removidos = new Set(this.indice.removidos || []);
      for (const linha of dados.cartoes) {
        const c = {};
        nomes.forEach((nome, i) => { if (nome) c[nome] = linha[i] ?? (nome === 'ordem' || nome === 'freq' ? null : ''); });
        for (const nome of Object.values(CAMPOS_DECK)) c[nome] ??= '';
        if (!c.id || removidos.has(c.id)) continue;
        c.colecao = 'vocab';
        c.producao = Boolean(c.lacuna && c.resposta);
        this.porId.set(c.id, c);
      }
      this.carregados.add(nivel);
      this.guardarSemInternet();
    }).catch(e => { delete this.pedidos[nivel]; this.erro = 'Não consegui carregar uma parte do deck. Confira a internet e tente de novo.'; console.warn('Deck de Inglês:', e); throw e; });
  },
  /* ---------- as coleções (slang e phrasal) ---------- */

  colecoes: null,     // colecoes.json: { colecoes: [{ id, nome, cartoes, producao, niveis | tiers, arquivo, hash, versao, removidos, vulgares }] }
  esperandoColecoes: null,
  // O índice das coleções é pequeno: busca quando o curso abre (sem internet, o service worker usa a cópia).
  abrirColecoes() {
    if (this.colecoes) return Promise.resolve(this.colecoes);
    return this.esperandoColecoes ??= fetch(`${this.pasta}colecoes.json`, { cache: 'no-cache' })
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(x => { if (!Array.isArray(x?.colecoes)) throw new Error('índice das coleções sem lista'); this.colecoes = x; this.vulgares = new Set(this.infoColecao('slang')?.vulgares || []); return x; })
      .catch(e => { this.esperandoColecoes = null; this.erro = 'Não consegui abrir a lista das coleções. Confira a internet: depois da primeira vez, ela funciona sem ela.'; console.warn('Coleções de Inglês:', e); throw e; });
  },
  vulgares: new Set(),   // IDs de slang com Register "vulgar" ou "offensive" (vem do índice: dá para contar sem baixar o slang)
  infoColecao: col => DeckIngles.colecoes?.colecoes.find(c => c.id === col),
  // Uma coleção inteira (slang ou phrasal), num arquivo só. O endereço leva o resumo: muda só quando a coleção muda.
  carregarColecao(col) {
    if (this.carregados.has(col)) return Promise.resolve();
    return this.pedidos[col] ??= this.abrirColecoes().then(() => {
      const info = this.infoColecao(col);
      if (!info?.arquivo) throw new Error(`coleção ${col} fora do índice`);
      return fetch(`${this.pasta}${info.arquivo}?h=${info.hash}`).then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); });
    }).then(dados => {
      const mapa = CAMPOS_COLECAO[col], nomes = dados.campos.map(c => mapa[c] || null), removidos = new Set(this.infoColecao(col).removidos || []);
      for (const linha of dados.cartoes) {
        const c = { colecao: col };
        nomes.forEach((nome, i) => { if (nome) c[nome] = linha[i] ?? ''; });
        for (const nome of Object.values(mapa)) c[nome] ??= '';
        if (!c.id || removidos.has(c.id) || colecaoDoId(c.id) !== col) continue;
        c.ordem = Number(c.ordem) || 0;
        // Só o slang tem produção ("Say it"): escrever a expressão. A resposta aceita as variantes separadas por " / ".
        c.producao = col === 'slang' && Number(c.prod) === 1;
        if (c.producao) c.resposta = c.palavra;
        c.vulgar = col === 'slang' && ['vulgar', 'offensive'].includes(c.registro);
        this.porId.set(c.id, c);
      }
      this.carregados.add(col);
      this.cacheColecao = {};
      this.guardarSemInternet();
    }).catch(e => { delete this.pedidos[col]; this.erro = 'Não consegui carregar uma coleção. Confira a internet e tente de novo.'; console.warn('Coleção de Inglês:', e); throw e; });
  },
  // Os cartões de uma coleção nova, na ordem do Rank.
  daColecao(col) {
    if (col === 'vocab') return this.ordenados();
    const c = this.cacheColecao ??= {};
    return c[col] ??= [...this.porId.values()].filter(x => x.colecao === col).sort((a, b) => a.ordem - b.ordem || (a.id < b.id ? -1 : 1));
  },
  // Quantos cartões cada coleção tem (pelo índice, sem baixar): por grupo (nível ou Tier), ou o total.
  totalColecao(col, grupo = '') {
    if (col === 'vocab') return this.total(grupo);
    const info = this.infoColecao(col); if (!info) return 0;
    return grupo ? (info.niveis || info.tiers || {})[grupo] || 0 : info.cartoes;
  },
  // Pede ao service worker para guardar os níveis e as coleções já abertos (na primeira visita ele ainda não cuida da página).
  guardarSemInternet() {
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
    const urls = [...this.carregados].map(n => this.info(n) || this.infoColecao(n)).filter(i => i?.arquivo).map(i => new URL(`${this.pasta}${i.arquivo}?h=${i.hash}`, location.href).href);
    navigator.serviceWorker.ready.then(reg => reg.active?.postMessage({ guardar: urls })).catch(() => {});
  },
  // Os níveis que a ordem de estudo vai pedir: os que já têm progresso e os próximos da fila de novos.
  // Com o filtro "O que estudar": vocabulário desmarcado não baixa nenhum nível; só alguns níveis marcados baixa só eles.
  niveisNecessarios() {
    if (!this.indice) return [];
    const marcados = DadosIngles.filtro().vocab;
    if (!marcados.length) return [];
    if (marcados.length < NIVEIS_INGLES.length) return NIVEIS_INGLES.filter(n => marcados.includes(n));
    if (DadosIngles.dados().nivel?.inicial) return this.indice.niveis.map(n => n.id);   // com o teste de nível aplicado, os novos podem vir de qualquer nível
    const usados = DadosIngles.niveisComProgresso(), proximo = DadosIngles.config().ordem === 'nivel' ? [DadosIngles.nivelDeNovos()] : this.niveisAte(DadosIngles.ordemDeNovos());
    return NIVEIS_INGLES.filter(n => usados.has(n) || proximo.includes(n));
  },
  // Na ordem por frequência, um nível entra quando a primeira posição dele chega (B1 tem palavras na posição 45, por exemplo).
  niveisAte(ordem) { return (this.indice?.niveis || []).filter(n => n.primeira <= ordem + 60).map(n => n.id); },
  // As coleções novas que o filtro pede (marcada = pelo menos um nível ou Tier marcado).
  colecoesNecessarias() { const f = DadosIngles.filtro(); return ['slang', 'phrasal'].filter(c => f[c].length); },
  async carregarNecessarios() {
    await this.abrir();
    const cols = this.colecoesNecessarias();
    if (cols.length) await this.abrirColecoes(); else this.abrirColecoes().catch(() => {});   // o índice das coleções serve às contagens
    await Promise.all([...this.niveisNecessarios().map(n => this.carregarNivel(n)), ...cols.map(c => this.carregarColecao(c))]);
  },
  prontoNecessarios() { return Boolean(this.indice) && this.niveisNecessarios().every(this.pronto) && this.colecoesNecessarias().every(this.pronto); },
  cartao: id => DeckIngles.porId.get(id),
  // Os cartões do VOCABULÁRIO carregados, na ordem de estudo (posição e, no empate, o ID).
  // Teste de nível, "Conferir o que já sei" e a ordem dos novos do vocabulário usam só esta lista.
  ordenados() {
    return this.cacheOrdem?.n === this.porId.size ? this.cacheOrdem.lista : (this.cacheOrdem = { n: this.porId.size, lista: [...this.porId.values()].filter(c => c.colecao === 'vocab').sort((a, b) => a.ordem - b.ordem || (a.id < b.id ? -1 : 1)) }).lista;
  },
  total: nivel => (nivel ? DeckIngles.info(nivel)?.cartoes : DeckIngles.indice?.total) || 0,
};

/* ---------- produção: comparar o que você digitou com a resposta ---------- */

const Lacuna = {
  // Minúsculas, apóstrofo reto, sem pontuação nas pontas e sem espaços extras.
  normal: t => String(t || '').normalize('NFC').toLowerCase().replace(/[‘’`´]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().replace(/^[.,!?;:"]+|[.,!?;:"]+$/g, '').trim(),
  // "carry ... out" -> ['carry', 'out']. Sem "...", a resposta é uma parte só.
  partes: resposta => String(resposta).split(/\s*(?:\.\.\.|…)\s*/).map(p => Lacuna.normal(p)).filter(Boolean),
  // Letras dadas antes da lacuna, como em "c__" (a resposta é "cop"): vale digitar só o resto.
  dica(frase) { const m = String(frase).match(/(\b\p{L}{1,3})_+(?=[\s.,!?;:)]|$)/u); return m ? m[1].toLowerCase() : ''; },
  // Erros de digitação: letra trocada, a mais, a menos ou duas letras invertidas ("adn" -> "and") contam 1.
  distancia(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 3;
    const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  },
  // 'certo', 'quase' (erro de digitação ou só uma parte certa) ou 'errado', mais o que cada parte deu.
  comparar(digitado, cartao) {
    // Slang com variantes ("yep / yup"): vale qualquer uma; fica o melhor resultado.
    const variantes = cartao.colecao === 'slang' ? String(cartao.resposta || '').split(/\s+\/\s+/).filter(Boolean) : [];
    if (variantes.length > 1) {
      if (this.normal(digitado) === this.normal(cartao.resposta)) return { resultado: 'certo', partes: [true] };   // escreveu as duas
      const peso = { certo: 2, quase: 1, errado: 0 };
      return variantes.map(v => this.comparar(digitado, { resposta: v, lacuna: '' })).reduce((a, b) => peso[b.resultado] > peso[a.resultado] ? b : a);
    }
    const partes = this.partes(cartao.resposta), escrito = this.normal(String(digitado).replace(/\.\.\.|…/g, ' '));
    const palavras = escrito.split(' ').filter(Boolean), esperadas = partes.join(' ').split(' ');
    if (!escrito) return { resultado: 'errado', partes: partes.map(() => false) };
    const dica = this.dica(cartao.lacuna);
    if (escrito === esperadas.join(' ') || (dica && partes.length === 1 && dica + escrito === partes[0])) return { resultado: 'certo', partes: partes.map(() => true) };
    // Cada parte confere na ordem, com a outra parte em volta (ex.: "look it up" para "look ... up").
    let pos = 0;
    const porParte = partes.map(p => {
      const alvo = p.split(' '), achou = palavras.findIndex((_, i) => i >= pos && alvo.every((w, k) => palavras[i + k] === w));
      if (achou >= 0) { pos = achou + alvo.length; return true; }
      return false;
    });
    if (partes.length > 1 && porParte.every(Boolean)) return { resultado: 'certo', partes: porParte };
    const perto = this.distancia(escrito, esperadas.join(' ')) <= (esperadas.join(' ').length > 5 ? 2 : 1);
    // Resposta de várias palavras com só parte delas certa ("would" para "would like") também é "quase".
    const algumaPalavra = esperadas.length > 1 && esperadas.some(w => w.length > 1 && palavras.includes(w));
    return { resultado: perto || porParte.some(Boolean) || algumaPalavra ? 'quase' : 'errado', partes: porParte };
  },
  // A nota sugerida para cada resultado. Você escolhe a final.
  sugestao: { certo: 3, quase: 2, errado: 1 },
};
