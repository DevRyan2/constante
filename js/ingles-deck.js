/* =====================================================================
   INGLÊS (1/4): o curso de CARTÕES e o deck embutido
   ---------------------------------------------------------------------
   O Inglês é um TIPO de curso diferente ("cartoes"): não tem vídeos nem módulos
   e fica FORA de Catalogo.cursos, para nenhuma conta de vídeo enxergar ele.
   As telas dele estão em js/telas-ingles.js; os dados de cada pessoa em js/ingles-dados.js.

   O deck é PÚBLICO e igual para todos: cursos/ingles/deck/, gerado por ferramentas/gerar-deck.py.
   Só o índice carrega ao abrir o curso. Cada nível (A1, A2, B1, B2) carrega quando é usado.
   O service worker (sw.js) guarda os níveis numa caixa própria, para funcionar sem internet.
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
        c.producao = Boolean(c.lacuna && c.resposta);
        this.porId.set(c.id, c);
      }
      this.carregados.add(nivel);
      this.guardarSemInternet();
    }).catch(e => { delete this.pedidos[nivel]; this.erro = 'Não consegui carregar uma parte do deck. Confira a internet e tente de novo.'; console.warn('Deck de Inglês:', e); throw e; });
  },
  // Pede ao service worker para guardar os níveis já abertos (na primeira visita ele ainda não cuida da página).
  guardarSemInternet() {
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
    const urls = [...this.carregados].map(n => this.info(n)).filter(Boolean).map(i => new URL(`${this.pasta}${i.arquivo}?h=${i.hash}`, location.href).href);
    navigator.serviceWorker.ready.then(reg => reg.active?.postMessage({ guardar: urls })).catch(() => {});
  },
  // Os níveis que a ordem de estudo vai pedir: os que já têm progresso e os próximos da fila de novos.
  niveisNecessarios() {
    if (!this.indice) return [];
    if (DadosIngles.dados().nivel?.inicial) return this.indice.niveis.map(n => n.id);   // com o teste de nível aplicado, os novos podem vir de qualquer nível
    const usados = DadosIngles.niveisComProgresso(), proximo = DadosIngles.config().ordem === 'nivel' ? [DadosIngles.nivelDeNovos()] : this.niveisAte(DadosIngles.ordemDeNovos());
    return NIVEIS_INGLES.filter(n => usados.has(n) || proximo.includes(n));
  },
  // Na ordem por frequência, um nível entra quando a primeira posição dele chega (B1 tem palavras na posição 45, por exemplo).
  niveisAte(ordem) { return (this.indice?.niveis || []).filter(n => n.primeira <= ordem + 60).map(n => n.id); },
  async carregarNecessarios() {
    await this.abrir();
    await Promise.all(this.niveisNecessarios().map(n => this.carregarNivel(n)));
  },
  cartao: id => DeckIngles.porId.get(id),
  // Todos os cartões carregados, na ordem de estudo (posição e, no empate, o ID).
  ordenados() {
    return this.cacheOrdem?.n === this.porId.size ? this.cacheOrdem.lista : (this.cacheOrdem = { n: this.porId.size, lista: [...this.porId.values()].sort((a, b) => a.ordem - b.ordem || (a.id < b.id ? -1 : 1)) }).lista;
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
