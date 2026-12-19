/* =====================================================================
   INGLÊS (2/4): o seu progresso nos cartões
   ---------------------------------------------------------------------
   DADOS PESSOAIS: ficam só neste navegador, numa gaveta separada
   (localStorage 'constante:ingles'), e no seu backup. O deck é público;
   o progresso não vai para o perfil, o rank nem a ficha pública.

   Formato na memória (formato 1; dados na versão 3: "já sei", teste de nível e as coleções slang e phrasal):
     versao   -> 3 (a 1 não tinha "já sei" nem o bloco nivel; a 2 não tinha o bloco colecoes. Ao gravar a versão nova
                 pela primeira vez, uma cópia intocada da antiga fica guardada: "antes-da-versao-3")
     config   -> retencao, novosDia, revisoesDia (0 = sem limite), intervaloMax, voz (antigo, sem uso), ordem, metaDia,
                 lembrar, lerFrente, lerVerso, lerProducao, semVoz (leitura automática)
     cartoes  -> por ID do deck (ENG-000123 vocabulário, SL0001 slang, PV0001 phrasal: a coleção sai do prefixo):
                 { n: nível (vocabulário e phrasal) ou Tier (slang), o: posição (Rank nas coleções novas), r: estado do reconhecimento, p: estado da produção, inicio: ms do 1º estudo,
                 s: 'ativo' | 'suspenso' | 'conhecido' ("já sei": presumida conhecida, sem FSRS), nota, adiado: dia, dificil: ms,
                 sabe: de onde veio o "já sei" ('b' botão, 't' teste de nível, 'c' conferido), sEm: ms em que o "já sei" mudou }
                 (o estado de cada modo está descrito em js/fsrs.js; sem estado = cartão novo)
     revisoes -> uma linha por resposta: [ms, id, modo 'r'|'p', nota 1-4, intervalo em dias, estado antes, estado depois, ms gastos]
                 estados: 0 novo, 1 aprendendo, 2 revisão, 3 reaprendendo
     extra    -> { dia, novos }: "Estudar mais" de hoje
     deck     -> { versao, vistoEm, removidos }: a versão do deck que este navegador já viu
     nivel    -> o teste de nível e onde os novos começam (privado: nunca vai ao perfil nem ao rank):
                 { inicial: '' | 'A1'..'B2' (onde os novos começam), estimados: níveis "conhecidos por estimativa",
                   testes: [{ em, nivel, pct: { A1: 0-1 | null }, faixa: { A1: [min, max] }, perguntas, acertos }] (histórico),
                   conferir: { dia, n } ("Conferir o que já sei" de hoje), convite: '' | 'visto',
                   aplicado: { em, antes: { inicial, estimados }, ids: { id: registro de antes | 0 } } (para desfazer), mudouEm }
     colecoes -> o filtro "O que estudar" e os ajustes das coleções:
                 { filtro: { vocab: [níveis marcados], slang: [Tiers marcados], phrasal: [níveis marcados] } (vazio = coleção desmarcada),
                   atalhos: [{ nome, filtro }] (até 5, da pessoa), limites: { vocab, slang, phrasal } (novos por dia; null = sem limite próprio),
                   irmaos: true (não mostrar dois novos com o mesmo termo no mesmo dia), esconderVulgar: false, mudouEm }
     mudouEm  -> quando mudou pela última vez (backup na nuvem e mesclagem)

   Guardado (no navegador, no backup e na nuvem) no formato 2, compacto (Pacote, abaixo):
   o mesmo conteúdo em cerca de 1/3 do espaço. Na memória continua o formato 1 acima.
   ===================================================================== */

const CHAVE_INGLES = 'constante:ingles';
const CHAVE_INGLES_COPIA = 'constante:ingles-copia:';   // cópia antes de apagar, restaurar ou mesclar (as 3 últimas)
const ESTADOS_FSRS = ['novo', 'aprendendo', 'revisao', 'reaprendendo'];
const codigoEstado = e => Math.max(0, ESTADOS_FSRS.indexOf(e?.e || 'novo'));
const XP_INGLES = { cartao: 1, tetoDia: 30 };   // 1 XP por cartão respondido, no máximo 30 por dia
const LIMITES_INGLES = { retencao: [0.8, 0.97], novosDia: [0, 50], revisoesDia: [0, 9999], intervaloMax: [7, 36500], metaDia: [5, 50] };

const configInglesPadrao = () => ({ retencao: 0.9, novosDia: 10, revisoesDia: 100, intervaloMax: 365, voz: 'en-US', ordem: 'frequencia', metaDia: 10, lembrar: false,
  lerFrente: true, lerVerso: true, lerProducao: true, semVoz: false });   // leitura automática (a voz e a velocidade ficam só no aparelho: js/voz-ingles.js)
const VERSAO_DADOS_INGLES = 3;
const filtroTudo = () => ({ vocab: [...NIVEIS_INGLES], slang: [...TIERS_SLANG], phrasal: [...NIVEIS_INGLES] });
const colecoesIniciais = () => ({ filtro: filtroTudo(), atalhos: [], limites: { vocab: null, slang: null, phrasal: null }, irmaos: true, esconderVulgar: false, mudouEm: 0 });
const nivelInglesInicial = () => ({ inicial: '', estimados: [], testes: [], conferir: { dia: '', n: 0 }, convite: '', aplicado: null, mudouEm: 0 });
const inglesInicial = () => ({ formato: 1, versao: VERSAO_DADOS_INGLES, criadoEm: Date.now(), config: configInglesPadrao(), cartoes: {}, revisoes: [], extra: { dia: '', novos: 0 }, deck: { versao: 0, vistoEm: 0, removidos: [] }, nivel: nivelInglesInicial(), colecoes: colecoesIniciais(), mudouEm: 0 });

/* ---------- formato 2 (compacto) ----------
   cartoes -> [[id, n, o, s, r, p, inicio, adiado, dificil, w, nota, sabe, sEm], ...]
              id: o número de "ENG-000123" (123) ou o texto, se for outro formato. Sem dado = 0.
              r e p: [estado 0-3, S, D, passo, vence, ultima, reps, lapsos] (S e D com 4 casas)
   linhas  -> um texto, uma resposta por linha, números em base 36:
              "ms desde a linha anterior,id,modo+nota,intervalo em minutos,antes+depois,décimos de segundo gastos" */
const Pacote = {
  id: id => /^ENG-\d{6}$/.test(id) ? Number(id.slice(4)) : id,
  deId: x => typeof x === 'number' ? `ENG-${String(x).padStart(6, '0')}` : String(x),
  num: x => Math.round(x * 10000) / 10000,
  estado(e) { return e ? [codigoEstado(e), this.num(e.S), this.num(e.D), e.passo ?? null, e.vence, e.ultima, e.reps || 0, e.lapsos || 0] : 0; },
  deEstado(a) { return Array.isArray(a) ? { e: ESTADOS_FSRS[a[0]] || 'revisao', S: a[1], D: a[2], passo: a[3] ?? null, vence: a[4], ultima: a[5], reps: a[6], lapsos: a[7] } : undefined; },
  empacotar(d) {
    let antes = 0;
    const linhas = d.revisoes.map(l => { const t = l[0] - antes; antes = l[0]; const id = this.id(l[1]);
      return [t.toString(36), typeof id === 'number' ? id.toString(36) : `'${id}`, l[2] + l[3], Math.round((l[4] || 0) * 1440).toString(36), `${l[5]}${l[6]}`, Math.round((l[7] || 0) / 100).toString(36)].join(','); }).join('\n');
    const cartoes = Object.entries(d.cartoes).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([id, x]) => {   // em ordem: o mesmo progresso dá sempre o mesmo texto
      const a = [this.id(id), x.n || 0, x.o || 0, x.s === 'ativo' ? 0 : x.s, this.estado(x.r), this.estado(x.p), x.inicio || 0, x.adiado || 0, x.dificil || 0, x.w || 0, x.nota || 0, x.sabe || 0, x.sEm || 0];
      while (a.length > 6 && !a.at(-1)) a.pop();
      return a;
    });
    const { revisoes, cartoes: _, ...resto } = d;
    return { ...resto, formato: 2, cartoes, linhas };
  },
  desempacotar(p) {
    if (!p || p.formato !== 2) return p;
    const { cartoes: lista, linhas, ...resto } = p, cartoes = {}, revisoes = [];
    for (const a of Array.isArray(lista) ? lista : []) {
      if (!Array.isArray(a)) continue;
      const x = { n: a[1] || '', o: a[2] || 0, s: a[3] || 'ativo' }, r = this.deEstado(a[4]), q = this.deEstado(a[5]);
      if (r) x.r = r; if (q) x.p = q;
      if (a[6]) x.inicio = a[6]; if (a[7]) x.adiado = a[7]; if (a[8]) x.dificil = a[8]; if (a[9]) x.w = a[9]; if (a[10]) x.nota = a[10]; if (a[11]) x.sabe = a[11]; if (a[12]) x.sEm = a[12];
      cartoes[this.deId(a[0])] = x;
    }
    let t = 0;
    for (const linha of typeof linhas === 'string' && linhas ? linhas.split('\n') : []) {
      const c = linha.split(','), id = c[1]?.startsWith("'") ? c[1].slice(1) : this.deId(parseInt(c[1], 36));
      t += parseInt(c[0], 36);
      revisoes.push([t, id, c[2]?.[0], Number(c[2]?.slice(1)), Math.round(parseInt(c[3], 36) / 1440 * 10000) / 10000, Number(c[4]?.[0]), Number(c[4]?.[1]), parseInt(c[5], 36) * 100]);
    }
    return { ...resto, formato: 1, cartoes, revisoes };
  },
  // O texto guardado (sempre o formato 2).
  texto: d => JSON.stringify(Pacote.empacotar(d)),
};

const DadosIngles = {
  d: null,
  desfazer: null,   // a última resposta, para "Desfazer" (só nesta aba)

  /* ---------- guardar e ler ---------- */

  carregar() {
    try {
      const texto = localStorage.getItem(CHAVE_INGLES), bruto = JSON.parse(texto || 'null');
      // Formato 1 (o primeiro): guarda o texto original, intocado, antes de passar para o compacto.
      if (bruto && bruto.formato !== 2 && Object.keys(bruto.cartoes || {}).length && !Object.keys(localStorage).some(k => k.startsWith(CHAVE_INGLES_COPIA) && k.endsWith(':formato-1'))) {
        try { localStorage.setItem(`${CHAVE_INGLES_COPIA}${Date.now()}:formato-1`, texto); } catch { /* sem espaço: o formato 1 continua legível de qualquer jeito */ }
      }
      // Dados de uma versão antiga com progresso: na primeira gravação na versão nova, o texto de agora vira uma cópia (nada muda só por abrir).
      this.textoAntigo = bruto && !(bruto.versao >= VERSAO_DADOS_INGLES) && (Object.keys(bruto.cartoes || {}).length || bruto.linhas || bruto.revisoes?.length) ? texto : null;
      this.d = this.limpar(Pacote.desempacotar(bruto));
    }
    catch (erro) { console.error('Progresso de Inglês ilegível:', erro); this.d = inglesInicial(); this.ilegivel = true; }
    this.cache = null;
    return this.d;
  },
  dados() { return this.d || this.carregar(); },
  salvar({ mudou = true } = {}) {
    if (this.ilegivel) return;   // não grava por cima do que não conseguiu ler
    if (mudou) this.d.mudouEm = Date.now();
    this.cache = null;
    if (this.textoAntigo) {   // migração: guarda a versão antiga intocada antes de gravar a nova
      try { localStorage.setItem(`${CHAVE_INGLES_COPIA}${Date.now()}:antes-da-versao-${VERSAO_DADOS_INGLES}`, this.textoAntigo); this.textoAntigo = null; }
      catch (erro) { console.error('Sem espaço para a cópia da versão antiga:', erro); Interface.aviso('Sem espaço no navegador para guardar a cópia de antes da atualização. Nada foi gravado: exporte um backup em Ajustes.', 'alerta'); return; }
    }
    try { localStorage.setItem(CHAVE_INGLES, Pacote.texto(this.d)); }
    catch (erro) { console.error('Não consegui salvar o Inglês:', erro); Interface.aviso('O navegador não deixou salvar o progresso de Inglês. Exporte um backup em Ajustes.', 'alerta'); }
    if (mudou && typeof Sincronia === 'object') Sincronia.mudouIngles?.();
  },
  // Só aceita o formato esperado: um arquivo estranho não quebra as telas.
  limpar(bruto) {
    const d = completar(inglesInicial(), bruto && typeof bruto === 'object' ? bruto : {}), c = d.config, num = (v, [a, b], p) => Number.isFinite(Number(v)) ? limitar(Number(v), a, b) : p;
    const padrao = configInglesPadrao();
    for (const k of Object.keys(LIMITES_INGLES)) c[k] = num(c[k], LIMITES_INGLES[k], padrao[k]);
    c.retencao = Math.round(c.retencao * 100) / 100;
    for (const k of ['novosDia', 'revisoesDia', 'intervaloMax', 'metaDia']) c[k] = Math.round(c[k]);
    if (!['en-US', 'en-GB'].includes(c.voz)) c.voz = 'en-US';
    if (!['frequencia', 'nivel'].includes(c.ordem)) c.ordem = 'frequencia';
    c.lembrar = c.lembrar === true;
    for (const k of ['lerFrente', 'lerVerso', 'lerProducao']) c[k] = c[k] !== false;   // ligado, a não ser que a pessoa desligue
    c.semVoz = c.semVoz === true;
    const estadoOk = e => e && typeof e === 'object' && ESTADOS_FSRS.includes(e.e) && ['S', 'D', 'vence', 'ultima'].every(k => Number.isFinite(e[k])) && e.S > 0;
    const cartoes = {};
    for (const [id, x] of Object.entries(d.cartoes || {})) {
      if (!/^[A-Za-z0-9_-]{1,40}$/.test(id) || !x || typeof x !== 'object') continue;
      const y = { n: gruposDaColecao(colecaoDoId(id)).includes(x.n) ? x.n : '', o: Number.isFinite(x.o) ? x.o : 0, s: ['ativo', 'suspenso', 'conhecido'].includes(x.s) ? x.s : 'ativo' };
      for (const m of ['r', 'p']) if (estadoOk(x[m])) y[m] = x[m];
      if (typeof x.nota === 'string' && x.nota.trim()) y.nota = x.nota.slice(0, 300);
      if (/^\d{4}-\d{2}-\d{2}$/.test(x.adiado || '')) y.adiado = x.adiado;
      if (Number.isFinite(x.dificil)) y.dificil = x.dificil;
      if (Number.isFinite(x.inicio)) y.inicio = x.inicio;
      if (typeof x.w === 'string') y.w = x.w.slice(0, 60);
      if (y.s === 'conhecido' && ['b', 't', 'c'].includes(x.sabe)) y.sabe = x.sabe;
      if (Number.isFinite(x.sEm)) y.sEm = x.sEm;
      cartoes[id] = y;
    }
    d.cartoes = cartoes;
    d.revisoes = (Array.isArray(d.revisoes) ? d.revisoes : []).filter(l => Array.isArray(l) && Number.isFinite(l[0]) && typeof l[1] === 'string' && ['r', 'p'].includes(l[2]) && [1, 2, 3, 4].includes(l[3]));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.extra.dia)) d.extra = { dia: '', novos: 0 };
    if (!Number.isFinite(d.configEm)) delete d.configEm;
    d.deck.removidos = (Array.isArray(d.deck.removidos) ? d.deck.removidos : []).filter(x => typeof x === 'string');
    d.versao = VERSAO_DADOS_INGLES;
    d.nivel = this.limparNivel(d.nivel);
    d.colecoes = this.limparColecoes(d.colecoes);
    return d;
  },
  limparFiltro(f) {
    const base = filtroTudo(), novo = {};
    for (const col of COLECOES_INGLES) { const g = gruposDaColecao(col); novo[col] = Array.isArray(f?.[col]) ? g.filter(x => f[col].includes(x)) : base[col]; }
    return novo;
  },
  limparColecoes(v) {
    const c = completar(colecoesIniciais(), v && typeof v === 'object' ? v : {});
    c.filtro = this.limparFiltro(c.filtro);
    c.atalhos = (Array.isArray(c.atalhos) ? c.atalhos : []).filter(a => a && typeof a.nome === 'string' && a.nome.trim()).slice(0, 5).map(a => ({ nome: a.nome.trim().slice(0, 30), filtro: this.limparFiltro(a.filtro) }));
    const lim = {}; for (const col of COLECOES_INGLES) { const n = c.limites?.[col]; lim[col] = n === null || n === '' || n === undefined || !Number.isFinite(Number(n)) ? null : Math.round(limitar(Number(n), 0, 50)); }
    c.limites = lim;
    c.irmaos = c.irmaos !== false;
    c.esconderVulgar = c.esconderVulgar === true;
    if (!Number.isFinite(c.mudouEm)) c.mudouEm = 0;
    return c;
  },
  // O filtro "O que estudar" e os ajustes das coleções.
  colecoes() { return this.dados().colecoes; },
  filtro() { return this.dados().colecoes.filtro; },
  limparNivel(v) {
    const n = completar(nivelInglesInicial(), v && typeof v === 'object' ? v : {}), ehNivel = x => NIVEIS_INGLES.includes(x);
    if (!ehNivel(n.inicial)) n.inicial = '';
    n.estimados = [...new Set((Array.isArray(n.estimados) ? n.estimados : []).filter(ehNivel))].sort((a, b) => NIVEIS_INGLES.indexOf(a) - NIVEIS_INGLES.indexOf(b));
    n.testes = (Array.isArray(n.testes) ? n.testes : []).filter(x => x && Number.isFinite(x.em) && ehNivel(x.nivel)).slice(-50);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(n.conferir?.dia || '') || !Number.isFinite(n.conferir.n)) n.conferir = { dia: '', n: 0 };
    if (n.convite !== 'visto') n.convite = '';
    if (!n.aplicado || typeof n.aplicado !== 'object' || !Number.isFinite(n.aplicado.em) || !n.aplicado.ids || typeof n.aplicado.ids !== 'object') n.aplicado = null;
    if (!Number.isFinite(n.mudouEm)) n.mudouEm = 0;
    return n;
  },
  config() { return this.dados().config; },
  registro(id) { return this.dados().cartoes[id]; },
  // Cria o registro do cartão na primeira resposta. Guarda nível e posição (teste de nível e livros, no futuro).
  criar(cartao) { return this.dados().cartoes[cartao.id] ??= { n: cartao.nivel, o: cartao.ordem, s: 'ativo' }; },

  // Cópia de segurança desta gaveta (antes de apagar, restaurar ou mesclar). Guarda as 3 últimas.
  // O retrato é tirado na hora; a cópia vai comprimida (gzip, como a nuvem), uns 1/3 do tamanho.
  // Sem espaço: apaga as cópias mais velhas desta gaveta e tenta de novo (nunca o progresso em si).
  // ultimaCopia: a promessa da gravação (para quem precisa esperar por ela).
  copiar(motivo) {
    const texto = Pacote.texto(this.dados()), chave = `${CHAVE_INGLES_COPIA}${Date.now()}:${motivo}`;
    const gravar = valor => {
      for (let tentativa = 0; tentativa < 4; tentativa++) {
        try { localStorage.setItem(chave, valor); this.copias().slice(3).forEach(c => localStorage.removeItem(c.chave)); return true; }
        catch { const velha = this.copias().filter(c => c.chave !== chave).at(-1); if (!velha) break; localStorage.removeItem(velha.chave); }
      }
      return false;   // sem espaço nem para uma cópia: segue sem ela
    };
    this.ultimaCopia = typeof Compactar === 'object' && typeof CompressionStream === 'function' ? Compactar.texto(texto).then(gravar, () => gravar(texto)) : Promise.resolve(gravar(texto));
    return this.ultimaCopia;
  },
  // As cópias guardadas, da mais nova para a mais velha: { chave, quando, motivo }.
  copias() {
    return Object.keys(localStorage).filter(k => k.startsWith(CHAVE_INGLES_COPIA)).map(chave => { const [quando, motivo] = chave.slice(CHAVE_INGLES_COPIA.length).split(':'); return { chave, quando: Number(quando), motivo }; })
      .sort((a, b) => b.quando - a.quando);
  },
  async abrirCopia(chave) {
    let texto = localStorage.getItem(chave);
    if (!texto) throw new Error('Esta cópia não existe mais.');
    if (/^(gz|txt):/.test(texto)) texto = await Compactar.abrir(texto);
    return this.limpar(Pacote.desempacotar(JSON.parse(texto)));
  },
  // Voltar para uma cópia: guarda o de agora numa cópia nova e troca.
  async voltarParaCopia(chave) {
    const novo = await this.abrirCopia(chave);
    await this.copiar('restaurar');
    this.d = novo; this.desfazer = null; this.salvar();
  },

  /* ---------- versão do deck ---------- */

  // Deck novo: cartões novos entram como novos, os alterados mantêm o histórico (mesmo ID)
  // e os que saíram ficam ocultos, sem apagar nada.
  conferirDeck(indice) {
    const d = this.dados();
    if (d.deck.versao === indice.versao) return;
    d.deck = { versao: indice.versao, vistoEm: Date.now(), removidos: [...new Set([...(indice.removidos || [])])] };
    this.salvar({ mudou: false });
  },
  removido: id => DadosIngles.dados().deck.removidos.includes(id),

  /* ---------- contas do dia ---------- */

  hoje: () => chaveDia(),
  diaDe: ms => chaveDia(new Date(ms)),
  // Respostas de um dia (todas as linhas), calculado uma vez por mudança.
  // col: só uma coleção ('vocab', 'slang' ou 'phrasal'); sem col, todas (XP, dia de estudo, missões: tudo é Inglês).
  porDia(col = '') {
    const chave = `porDia${col}`;
    if (this.cache?.[chave]) return this.cache[chave];
    const mapa = {};
    for (const l of this.dados().revisoes) {
      const c = colecaoDoId(l[1]);
      if (col && c !== col) continue;
      const dia = this.diaDe(l[0]), x = mapa[dia] ??= { respostas: 0, novos: 0, revisoes: 0, acertos: 0, emRevisao: 0, ms: 0, ids: new Set(), novosCol: {}, novosIds: new Set() };
      x.respostas++; x.ms += Math.min(l[7] || 0, 120000);
      if (l[5] === 0) { x.novos++; x.novosCol[c] = (x.novosCol[c] || 0) + 1; x.novosIds.add(l[1]); }
      if (l[5] === 2) { x.emRevisao++; if (l[3] > 1) x.acertos++; }
      if (l[5] === 2 || l[5] === 3) x.revisoes++;
      x.ids.add(`${l[1]}|${l[2]}`);
    }
    (this.cache ??= {})[chave] = mapa;
    return mapa;
  },
  doDia(dia = this.hoje(), col = '') { return this.porDia(col)[dia] || { respostas: 0, novos: 0, revisoes: 0, acertos: 0, emRevisao: 0, ms: 0, ids: new Set(), novosCol: {}, novosIds: new Set() }; },
  // A meta do dia (padrão: 10 cartões respondidos) fecha o dia de estudo, como uma prática.
  cumpriuMeta(dia = this.hoje()) { return this.doDia(dia).respostas >= this.config().metaDia; },
  dias() { return Object.keys(this.porDia()); },
  // A maior série de dias seguidos com cartões. O dia de descanso e o congelado não quebram a série (mas não contam).
  diasSeguidos() {
    const tem = new Set(this.dias()), pausa = d => Estado.dados.dias[d]?.descanso || Estado.dados.dias[d]?.congelado;
    let maior = 0;
    for (const dia of tem) {
      if (tem.has(somarDias(dia, -1)) || pausa(somarDias(dia, -1)) && tem.has(somarDias(dia, -2))) continue;   // não é o começo de uma série
      let n = 0, d = dia;
      while (tem.has(d) || pausa(d) && tem.has(somarDias(d, 1))) { if (tem.has(d)) n++; d = somarDias(d, 1); }
      maior = Math.max(maior, n);
    }
    return maior;
  },
  suspensosDoNivel(nivel) { return this.doVocab().filter(x => x.n === nivel && x.s === 'suspenso').length; },
  // XP: 1 por cartão, até 30 por dia. Recalculado do histórico, como o resto do XP.
  xp() { return Object.values(this.porDia()).reduce((t, x) => t + Math.min(x.respostas * XP_INGLES.cartao, XP_INGLES.tetoDia), 0); },
  xpDoDia(dia) { return Math.min(this.doDia(dia).respostas * XP_INGLES.cartao, XP_INGLES.tetoDia); },

  /* ---------- situação dos cartões ---------- */

  // Cartões aprendidos sobre o total do deck, em %. É a "barra" do curso.
  // A barra do curso é a do vocabulário (os 5.200 cartões do A1 ao B2).
  percentual() { const total = DeckIngles.indice?.total || 5200; return Math.min(100, this.contar('vocab').aprendidas / total * 100); },
  // Só os registros do vocabulário (as funções abaixo decidem quais níveis do vocabulário baixar).
  doVocab() { return Object.entries(this.dados().cartoes).filter(([id]) => colecaoDoId(id) === 'vocab').map(([, x]) => x); },
  niveisComProgresso() { return new Set(this.doVocab().filter(x => x.r || x.p || x.s !== 'ativo').map(x => x.n).filter(Boolean)); },
  // Onde a fila de novos está agora (posição do próximo cartão novo de reconhecimento).
  ordemDeNovos() {
    const vistos = this.doVocab().filter(x => x.r || x.s !== 'ativo').map(x => x.o);
    return vistos.length ? Math.max(...vistos) + 1 : 1;
  },
  nivelDeNovos() {
    for (const n of NIVEIS_INGLES) { const feitos = this.doVocab().filter(x => x.n === n && (x.r || x.s !== 'ativo')).length; if (feitos < DeckIngles.total(n)) return n; }
    return 'B2';
  },
  // Nome do estado para estatísticas: novo, aprendendo (inclui reaprendendo), jovem (< 21 d), maduro (>= 21 d).
  fase(e) { if (!e) return 'novo'; if (e.e !== 'revisao') return 'aprendendo'; return (e.vence - e.ultima) / FSRS.DIA >= 21 ? 'maduro' : 'jovem'; },
  // Uma palavra (sentido) "aprendida": o reconhecimento já saiu da aprendizagem. "Dominada": reconhecimento maduro.
  // O "já sei" (presumida) não entra aqui: ele tem contagem própria e não vale conquista, XP nem currículo.
  aprendida: x => x?.r?.e === 'revisao' || x?.r?.e === 'reaprendendo',
  dominada: x => x?.r?.e === 'revisao' && (x.r.vence - x.r.ultima) / FSRS.DIA >= 21,
  presumida: x => x?.s === 'conhecido',
  // Sem col: todas as coleções (conquistas de palavras, currículo, estatísticas "Tudo"). Com col: só ela.
  // Os mapas por nível (aprendidasNivel, dominadas, presumidasNivel) são do grupo da coleção: no total, só do vocabulário
  // (a barra do curso, "A1 Dominado" e "Palavras por nível" continuam do vocabulário). porGrupo: aprendidas por nível ou Tier.
  contar(col = '') {
    const chave = `contar${col}`;
    if (this.cache?.[chave]) return this.cache[chave];
    const grupos = gruposDaColecao(col || 'vocab'), t = { novo: 0, aprendendo: 0, jovem: 0, maduro: 0, suspensos: 0, conhecidos: 0, aprendidas: 0, dominadas: {}, aprendidasNivel: {}, presumidasNivel: {}, comRegistro: 0 };
    for (const n of grupos) { t.dominadas[n] = 0; t.aprendidasNivel[n] = 0; t.presumidasNivel[n] = 0; }
    for (const [id, x] of Object.entries(this.dados().cartoes)) {
      if (this.removido(id) || this.escondido(id)) continue;   // escondido: some das contagens, o estado fica guardado
      const c = colecaoDoId(id), doGrupo = c === (col || 'vocab') && x.n in t.aprendidasNivel;
      if (col && c !== col) continue;
      if (x.r || x.s !== 'ativo') t.comRegistro++;
      if (x.s === 'suspenso') t.suspensos++;
      if (x.s === 'conhecido') { t.conhecidos++; if (doGrupo) t.presumidasNivel[x.n]++; }
      for (const m of ['r', 'p']) if (x[m]) t[this.fase(x[m])]++;
      if (this.aprendida(x)) { t.aprendidas++; if (doGrupo) t.aprendidasNivel[x.n]++; }
      if (this.dominada(x) && doGrupo) t.dominadas[x.n]++;
    }
    return (this.cache ??= {})[chave] = t;
  },

  /* ---------- a fila de estudo ---------- */

  // Disponível: ativo, não adiado para depois de hoje e ainda no deck.
  disponivel(id, x, hoje) { return (!x || (x.s === 'ativo' && !(x.adiado > hoje))) && !this.removido(id) && DeckIngles.cartao(id); },
  // A produção de um sentido só entra depois do reconhecimento já estudado (num dia anterior).
  producaoLiberada(x, hoje) { return Boolean(x?.r && x.inicio) && this.diaDe(x.inicio) < hoje; },
  limites(hoje = this.hoje()) {
    const c = this.config(), feito = this.doDia(hoje), extra = this.dados().extra.dia === hoje ? this.dados().extra.novos : 0;
    return { novos: Math.max(0, c.novosDia + extra - feito.novos), revisoes: c.revisoesDia ? Math.max(0, c.revisoesDia - feito.revisoes) : Infinity };
  },
  // Monta a fila de hoje: { aprendendo: [...], revisoes: [...], novos: [...] }, cada item { id, modo, vence }.
  // Só entram os cartões do filtro "O que estudar". Os de fora NUNCA mudam: as revisões deles ficam esperando (esperando = quantas).
  fila(agora = Date.now()) {
    const hoje = this.hoje(), fimDoDia = dataDaChave(somarDias(hoje, 1)).setHours(0, 0, 0, 0), lim = this.limites(hoje), cartoes = this.dados().cartoes;
    const aprendendo = [], revisoes = [], novos = [], novosP = [];
    let esperando = 0;
    for (const [id, x] of Object.entries(cartoes)) {
      if (!this.noFiltro(id, x)) {
        if (x.s === 'ativo' && !(x.adiado > hoje) && !this.removido(id) && !this.escondido(id)) for (const m of ['r', 'p']) if (x[m] && x[m].vence < fimDoDia) esperando++;
        continue;
      }
      if (!this.disponivel(id, x, hoje)) continue;
      for (const modo of ['r', 'p']) {
        const e = x[modo];
        if (!e) continue;
        if (e.e === 'revisao') { if (e.vence < fimDoDia) revisoes.push({ id, modo, vence: e.vence }); }
        else aprendendo.push({ id, modo, vence: e.vence });
      }
      const c = DeckIngles.cartao(id);
      if (c?.producao && !x.p && this.producaoLiberada(x, hoje)) novosP.push({ id, modo: 'p', vence: 0, desde: x.inicio, col: colecaoDoId(id) });
    }
    revisoes.sort((a, b) => a.vence - b.vence);
    novosP.sort((a, b) => a.desde - b.desde);
    // Os novos: UM limite global. As coleções marcadas entram intercaladas (vocabulário, slang, phrasal),
    // cada uma na sua ordem (veja ordemDaColecao) e com o seu limite opcional. A cada 3 novos, 1 é de produção (quando há).
    // Irmãos (ligado por padrão): dois novos com o mesmo termo nunca no mesmo dia; o segundo fica para outro dia.
    const cfg = this.colecoes(), f = cfg.filtro, cols = COLECOES_INGLES.filter(col => f[col].length), feitos = this.doDia(hoje).novosCol;
    const restam = Object.fromEntries(cols.map(col => [col, cfg.limites[col] === null ? Infinity : Math.max(0, cfg.limites[col] - (feitos[col] || 0))]));
    const usados = cfg.irmaos ? this.termosDeHoje(hoje) : null;
    const livre = c => !usados || !termosDoCartao(c).some(t => usados.has(t)), usar = c => { if (usados) termosDoCartao(c).forEach(t => usados.add(t)); };
    const listas = Object.fromEntries(cols.map(col => [col, { lista: this.ordemDaColecao(col), i: 0 }]));
    const proximoDe = col => {
      const L = listas[col];
      while (L.i < L.lista.length) {
        const c = L.lista[L.i++], x = cartoes[c.id];
        // Novo = sem estudo de reconhecimento e ativo (inclui adiado que já venceu, anotado, reiniciado e devolvido ao estudo).
        // Sem registro num nível "conhecido por estimativa": fica fora (só aparece em "Conferir o que já sei").
        if ((x && (x.r || x.s !== 'ativo')) || !f[col].includes(c.nivel) || this.escondido(c.id) || !this.disponivel(c.id, x, hoje) || this.estimada(c, x) || !livre(c)) continue;
        return c;
      }
      return null;
    };
    const producao = () => { const k = novosP.findIndex(i => restam[i.col] > 0 && livre(DeckIngles.cartao(i.id))); if (k < 0) return null; const [i] = novosP.splice(k, 1); restam[i.col]--; usar(DeckIngles.cartao(i.id)); return i; };
    // A vez é da coleção com MENOS novos hoje (os já feitos contam; no empate, vocabulário, slang, phrasal). Assim o revezamento
    // continua certo quando a fila é montada de novo a cada resposta, e os novos do dia ficam equilibrados entre as marcadas.
    const vezes = Object.fromEntries(cols.map(col => [col, feitos[col] || 0])), acabou = new Set();
    while (novos.length < lim.novos && acabou.size < cols.length) {
      const col = cols.filter(x => !acabou.has(x)).reduce((a, b) => vezes[b] < vezes[a] ? b : a);
      if (restam[col] <= 0) { acabou.add(col); continue; }
      const c = proximoDe(col);
      if (!c) { acabou.add(col); continue; }
      if (novos.length % 3 === 2) { const p = producao(); if (p) { novos.push(p); vezes[p.col]++; } }
      if (novos.length < lim.novos && restam[col] > 0 && livre(c)) { novos.push({ id: c.id, modo: 'r', vence: 0 }); restam[col]--; usar(c); vezes[col]++; }
    }
    for (let p; novos.length < lim.novos && (p = producao());) novos.push(p);
    return { aprendendo: aprendendo.sort((a, b) => a.vence - b.vence), revisoes: revisoes.slice(0, lim.revisoes === Infinity ? undefined : lim.revisoes), novos, limites: lim, esperando };
  },
  // Os termos dos cartões que já entraram como novos hoje (reconhecimento ou produção), para a regra dos irmãos.
  termosDeHoje(hoje = this.hoje()) {
    const s = new Set();
    for (const id of this.doDia(hoje).novosIds) { const c = DeckIngles.cartao(id); if (c) termosDoCartao(c).forEach(t => s.add(t)); }
    return s;
  },
  // A ordem dos novos de cada coleção.
  //   vocabulário: como sempre (ordemDosNovos: frequência ou nível, com o nível inicial do teste);
  //   phrasal: a mesma lógica do nível inicial (devolvidas, o nível inicial, os de baixo, os de cima; sem nível inicial, do A1 ao B2)
  //            e, dentro do nível, pelo Rank;
  //   slang: pelo Rank (do mais útil ao menos útil).
  ordemDaColecao(col) {
    if (col === 'vocab') return this.ordemDosNovos();
    const lista = DeckIngles.daColecao(col);
    if (col === 'slang') return lista;
    const nv = this.dados().nivel, chave = `${lista.length}|${nv.inicial}|${this.d?.mudouEm}`;
    if (this.cacheOrdemPv?.chave === chave) return this.cacheOrdemPv.lista;
    const i0 = nv.inicial ? NIVEIS_INGLES.indexOf(nv.inicial) : 0, cartoes = this.dados().cartoes;
    const grupo = x => { const r = cartoes[x.id]; if (r && !r.r && r.s === 'ativo') return 0; const i = NIVEIS_INGLES.indexOf(x.nivel); return i === i0 ? 1 : i < i0 ? 1 + (i0 - i) : 10 + i; };
    const ordenada = lista.map((x, k) => [x, k, grupo(x)]).sort((a, b) => a[2] - b[2] || a[1] - b[1]).map(([x]) => x);
    this.cacheOrdemPv = { chave, lista: ordenada };
    return ordenada;
  },
  // O filtro "O que estudar": a coleção e o grupo (nível ou Tier) do cartão estão marcados, e ele não está escondido.
  escondido(id) { return this.dados().colecoes.esconderVulgar && DeckIngles.vulgares.has(id); },
  // Total de cartões da coleção (ou do nível ou Tier) que a pessoa vê: sem os vulgares ou ofensivos, se ela escolheu esconder.
  totalVisivel(col, grupo = '') {
    const total = DeckIngles.totalColecao(col, grupo);
    if (col !== 'slang' || !this.colecoes().esconderVulgar) return total;
    const pt = DeckIngles.infoColecao('slang')?.vulgaresPorTier || {};
    return Math.max(0, total - (grupo ? pt[grupo] || 0 : Object.values(pt).reduce((a, b) => a + b, 0)));
  },
  noFiltro(id, x = this.registro(id)) {
    const f = this.filtro()[colecaoDoId(id)], g = DeckIngles.cartao(id)?.nivel || x?.n;
    return f.length > 0 && (!g || f.includes(g)) && !this.escondido(id);
  },
  // Trocar o filtro só muda o que entra na fila: o estado de nenhum cartão muda.
  mudarFiltro(filtro) {
    const c = this.colecoes(); c.filtro = this.limparFiltro(filtro); c.mudouEm = Date.now();
    this.cacheOrdem = null; this.salvar();
  },
  mudarColecoes(campo, valor) {
    const c = this.colecoes();
    if (campo === 'irmaos' || campo === 'esconderVulgar') c[campo] = valor === true;
    else if (campo.startsWith('limite:')) { const col = campo.slice(7); if (!COLECOES_INGLES.includes(col)) return; const n = String(valor).trim() === '' ? null : Number(valor); c.limites[col] = n === null || !Number.isFinite(n) ? null : Math.round(limitar(n, 0, 50)); }
    else return;
    c.mudouEm = Date.now(); this.salvar();
  },
  // Atalhos da pessoa: até 5, com nome. Guardar com um nome que já existe troca o filtro dele.
  salvarAtalho(nome) {
    const c = this.colecoes(), n = String(nome || '').trim().slice(0, 30); if (!n) return false;
    const i = c.atalhos.findIndex(a => a.nome.toLowerCase() === n.toLowerCase());
    if (i < 0 && c.atalhos.length >= 5) return false;
    const novo = { nome: n, filtro: this.limparFiltro(c.filtro) };
    if (i < 0) c.atalhos.push(novo); else c.atalhos[i] = novo;
    c.mudouEm = Date.now(); this.salvar(); return true;
  },
  apagarAtalho(i) { const c = this.colecoes(); if (!c.atalhos[i]) return; c.atalhos.splice(i, 1); c.mudouEm = Date.now(); this.salvar(); },
  // Para a tela "O que estudar" (sem baixar os decks): revisões de hoje e novos disponíveis de uma coleção, só pelos registros e pelo índice.
  resumoColecao(col, grupos = this.filtro()[col]) {
    const hoje = this.hoje(), fim = dataDaChave(somarDias(hoje, 1)).setHours(0, 0, 0, 0), escondido = id => this.escondido(id);
    let revisoes = 0, vistos = 0;
    for (const [id, x] of Object.entries(this.dados().cartoes)) {
      if (colecaoDoId(id) !== col || this.removido(id) || escondido(id)) continue;
      const g = DeckIngles.cartao(id)?.nivel || x.n;
      if (grupos.length && g && !grupos.includes(g)) continue;
      if (x.s === 'ativo' && !(x.adiado > hoje)) for (const m of ['r', 'p']) if (x[m] && x[m].vence < fim) revisoes++;
      if (x.r || x.s !== 'ativo') vistos++;
    }
    const gs = grupos.length ? grupos : gruposDaColecao(col);
    let total = gs.reduce((s, g) => s + DeckIngles.totalColecao(col, g), 0);
    if (col === 'vocab') total -= this.dados().nivel.estimados.filter(n => gs.includes(n)).reduce((s, n) => s + DeckIngles.total(n), 0) - this.doVocab().filter(x => this.dados().nivel.estimados.includes(x.n) && gs.includes(x.n)).length;
    if (col === 'slang' && this.colecoes().esconderVulgar) { const pt = DeckIngles.infoColecao('slang')?.vulgaresPorTier || {}; total -= gs.reduce((s, g) => s + (pt[g] || 0), 0); }
    return { revisoes, novos: Math.max(0, total - vistos) };
  },
  // Cartão de um nível "conhecido por estimativa" (pelo teste de nível) que nunca teve registro.
  // Vocabulário conhecido: aprendido no site (FSRS) e presumido ("já sei" por botão, teste ou conferência,
  // mais os cartões ainda sem registro dos níveis conhecidos por estimativa). Nunca misturado com "dominadas".
  vocabulario() {
    if (this.cache?.vocab) return this.cache.vocab;
    const d = this.dados(), t = this.contar('vocab'), est = new Set(d.nivel.estimados), comRegistro = {}, sabe = { b: 0, t: 0, c: 0 };
    for (const [id, x] of Object.entries(d.cartoes)) {
      if (colecaoDoId(id) !== 'vocab') continue;
      if (x.n && est.has(x.n)) comRegistro[x.n] = (comRegistro[x.n] || 0) + 1;
      if (x.s === 'conhecido' && !this.removido(id)) sabe[x.sabe in sabe ? x.sabe : 'b']++;
    }
    const estimado = [...est].reduce((s, n) => s + Math.max(0, DeckIngles.total(n) - (comRegistro[n] || 0)), 0);
    return (this.cache ??= {}).vocab = { aprendido: t.aprendidas, presumido: t.conhecidos + estimado, botao: sabe.b, teste: sabe.t, conferido: sabe.c, estimado, total: t.aprendidas + t.conhecidos + estimado };
  },
  // Só o vocabulário: o teste de nível nunca marca slang nem phrasal.
  estimada(c, x = this.registro(c.id)) { return c.colecao === 'vocab' && !x && this.dados().nivel.estimados.includes(c.nivel); },
  // A ordem dos novos. Sem teste de nível aplicado: a do deck (frequência) ou por nível, como sempre.
  // Com um nível inicial: primeiro as palavras devolvidas ao estudo (têm registro e nenhum estudo), depois o nível inicial,
  // depois os níveis abaixo dele que não ficaram como conhecidos (o mais perto primeiro), depois os de cima.
  // Dentro de cada grupo vale a ordem do deck (ou a ordem por nível).
  ordemDosNovos() {
    const c = this.config(), nv = this.dados().nivel, todos = DeckIngles.ordenados();
    const base = c.ordem === 'nivel' ? [...todos].sort((a, b) => NIVEIS_INGLES.indexOf(a.nivel) - NIVEIS_INGLES.indexOf(b.nivel) || a.ordem - b.ordem || (a.id < b.id ? -1 : 1)) : todos;
    if (!nv.inicial) return base;
    const chave = `${todos.length}|${c.ordem}|${nv.inicial}|${nv.estimados.join()}|${this.d?.mudouEm}`;
    if (this.cacheOrdem?.chave === chave) return this.cacheOrdem.lista;
    const i0 = NIVEIS_INGLES.indexOf(nv.inicial), cartoes = this.dados().cartoes;
    const grupo = x => { const r = cartoes[x.id]; if (r && !r.r && r.s === 'ativo') return 0; const i = NIVEIS_INGLES.indexOf(x.nivel); return i === i0 ? 1 : i < i0 ? 1 + (i0 - i) : 10 + i; };
    const lista = base.map((x, k) => [x, k, grupo(x)]).sort((a, b) => a[2] - b[2] || a[1] - b[1]).map(([x]) => x);
    this.cacheOrdem = { chave, lista };
    return lista;
  },
  // O próximo cartão: aprendendo que já venceu, depois revisões e novos intercalados,
  // depois aprendendo que vence em até 20 min (como o Anki). null = acabou por hoje.
  proximo(agora = Date.now(), pular = new Set()) {
    const f = this.fila(agora), ok = i => !pular.has(`${i.id}|${i.modo}`);
    const venceu = f.aprendendo.find(i => i.vence <= agora && ok(i));
    if (venceu) return venceu;
    const rev = f.revisoes.filter(ok), nov = f.novos.filter(ok);
    if (rev.length || nov.length) {
      // Intercala: um novo a cada N revisões, para os novos não ficarem todos no fim.
      const cada = nov.length ? Math.max(1, Math.floor(rev.length / nov.length)) : Infinity, feitos = this.doDia().respostas;
      return nov.length && (!rev.length || feitos % (cada + 1) === cada) ? nov[0] : rev[0];
    }
    return f.aprendendo.find(i => i.vence <= agora + 20 * 60000 && ok(i)) || null;
  },
  // Para o card do Início, sem abrir o deck: revisões de hoje (e quantas atrasadas) e quantos novos cabem.
  vencendoSemDeck() {
    const hoje = this.hoje(), fim = dataDaChave(somarDias(hoje, 1)).setHours(0, 0, 0, 0), inicio = dataDaChave(hoje).setHours(0, 0, 0, 0), lim = this.limites(hoje);
    let revisoes = 0, vencidas = 0;
    for (const [id, x] of Object.entries(this.dados().cartoes)) {
      if (x.s !== 'ativo' || x.adiado > hoje || this.removido(id) || !this.noFiltro(id, x)) continue;
      for (const m of ['r', 'p']) if (x[m] && x[m].vence < fim) { revisoes++; if (x[m].vence < inicio) vencidas++; }
    }
    const restantes = this.filtro().vocab.length || this.filtro().slang.length || this.filtro().phrasal.length ? Infinity : 0;
    return { revisoes: lim.revisoes === Infinity ? revisoes : Math.min(revisoes, lim.revisoes), vencidas, novos: Math.min(lim.novos, restantes) };
  },
  resumoDaFila(agora = Date.now()) {
    const f = this.fila(agora);
    return { aprendendo: f.aprendendo.filter(i => i.vence <= agora + 20 * 60000).length, revisoes: f.revisoes.length, novos: f.novos.length, esperando: f.esperando };
  },
  // Quantas revisões vencem em cada um dos próximos dias (hoje = 0).
  previsao(dias = 7, col = '') {
    const hoje = this.hoje(), conta = Array(dias).fill(0);
    for (const [id, x] of Object.entries(this.dados().cartoes)) {
      if (x.s !== 'ativo' || this.removido(id) || (col && colecaoDoId(id) !== col)) continue;
      for (const m of ['r', 'p']) {
        if (!x[m]) continue;
        const i = Math.max(0, diasEntre(hoje, this.diaDe(x[m].vence)));
        if (i < dias) conta[i]++;
      }
    }
    return conta;
  },

  /* ---------- responder ---------- */

  opcoes(id) { const c = this.config(); return { retencao: c.retencao, maximo: c.intervaloMax, variar: true, chave: id }; },
  botoes(id, modo, agora = Date.now()) { return FSRS.previsao(this.registro(id)?.[modo], agora, this.opcoes(`${id}|${modo}`)); },
  responder(id, modo, nota, ms = 0, agora = Date.now()) {
    const cartao = DeckIngles.cartao(id);
    if (!cartao || ![1, 2, 3, 4].includes(nota)) return null;
    const d = this.dados(), existia = Boolean(d.cartoes[id]), x = this.criar(cartao), antes = x[modo] ? { ...x[modo] } : null;
    const copia = JSON.parse(JSON.stringify(x));
    const { estado, dias } = FSRS.revisar(antes, nota, agora, this.opcoes(`${id}|${modo}`));
    x[modo] = estado;
    if (modo === 'r' && !x.inicio) x.inicio = agora;   // a produção deste sentido libera no dia seguinte
    delete x.adiado;
    d.revisoes.push([agora, id, modo, nota, Math.round(dias * 10000) / 10000, codigoEstado(antes), codigoEstado(estado), Math.max(0, Math.round(ms))]);
    this.desfazer = { id, modo, existia, copia, linhas: d.revisoes.length };
    this.salvar();
    return { estado, dias };
  },
  // Volta a última resposta (a linha do histórico sai e o cartão volta ao que era).
  desfazerUltima() {
    const u = this.desfazer, d = this.dados();
    if (!u || d.revisoes.length !== u.linhas) return null;
    d.revisoes.pop();
    if (u.existia) d.cartoes[u.id] = u.copia; else delete d.cartoes[u.id];
    this.desfazer = null;
    this.salvar();
    return u;
  },

  /* ---------- ações rápidas ---------- */

  mudarSituacao(id, s) { const c = DeckIngles.cartao(id); if (!c) return; this.criar(c).s = s; this.salvar(); },
  adiar(id) { const c = DeckIngles.cartao(id); if (!c) return; this.criar(c).adiado = somarDias(this.hoje(), 1); this.salvar(); },
  anotar(id, texto) { const c = DeckIngles.cartao(id); if (!c) return; const x = this.criar(c), t = String(texto || '').trim().slice(0, 300); if (t) x.nota = t; else delete x.nota; this.salvar(); },
  // Vai também para o Caderno de erros; a palavra fica guardada para o caderno mostrar sem abrir o deck.
  marcarDificil(id) { const c = DeckIngles.cartao(id); if (!c) return; Object.assign(this.criar(c), { dificil: Date.now(), w: String(c.palavra).slice(0, 60) }); this.salvar(); },
  // Reiniciar: volta a ser novo nos dois modos. As linhas antigas do histórico ficam (as estatísticas não mentem).
  // "Já sei": só em cartão novo (sem estudo). Sai da fila de novos, sem FSRS, sem XP. Devolve o registro de antes (para desfazer).
  jaSei(id, origem = 'b', agora = Date.now()) {
    const c = DeckIngles.cartao(id), antes = this.registro(id);
    if (!c || antes?.r || antes?.p) return null;
    const copia = antes ? JSON.parse(JSON.stringify(antes)) : 0;
    Object.assign(this.criar(c), { s: 'conhecido', sabe: origem, sEm: agora });
    delete this.registro(id).adiado;
    this.salvar();
    return copia;
  },
  // Desfaz um "já sei": o registro volta a ser o de antes (ou some, se não existia).
  voltarRegistro(id, copia) { const d = this.dados(); if (d.cartoes[id]?.r || d.cartoes[id]?.p) return; if (copia) d.cartoes[id] = copia; else delete d.cartoes[id]; this.salvar(); },
  // Devolver ao estudo: volta a ser novo, sem perder nada (nota, difícil e histórico ficam).
  devolver(ids, agora = Date.now()) {
    let n = 0;
    for (const id of [].concat(ids)) { const x = this.registro(id); if (x?.s !== 'conhecido') continue; x.s = 'ativo'; delete x.sabe; x.sEm = agora; n++; }
    if (n) this.salvar();
    return n;
  },
  // As "já sei" de uma coleção (vocabulário, se não disser), de um nível ou Tier ou de todos.
  presumidasDoNivel(nivel, col = 'vocab') { return Object.entries(this.dados().cartoes).filter(([id, x]) => x.s === 'conhecido' && colecaoDoId(id) === col && (!nivel || x.n === nivel) && !this.removido(id)).map(([id]) => id); },
  /* ---------- teste de nível ---------- */

  // Guarda o resultado no histórico (privado). Não dá XP nem conta como dia de estudo.
  guardarTeste(registro) { const nv = this.dados().nivel; nv.testes.push(registro); nv.testes = nv.testes.slice(-50); nv.convite = 'visto'; nv.mudouEm = Date.now(); this.salvar(); },
  ultimoTeste() { return this.dados().nivel.testes.at(-1) || null; },
  verConvite() { const nv = this.dados().nivel; if (nv.convite === 'visto') return; nv.convite = 'visto'; nv.mudouEm = Date.now(); this.salvar(); },
  // Aplica uma escolha depois do resultado (com cópia antes e tudo guardado para "Desfazer a configuração do teste"):
  //   'meu'  -> acertos do teste viram "já sei"; níveis abaixo com 95% ou mais ficam "conhecidos por estimativa"; novos começam no nível estimado
  //   'a1'   -> nada é marcado; ordemPorNivel muda a ordem só se a pessoa quiser
  //   'mao'  -> o nível escolhido; os níveis abaixo dele ficam "conhecidos por estimativa"; nada de acertos do teste
  // devolver: ids do "já sei" de testes anteriores que voltam ao estudo (quando a pessoa não quer manter).
  async aplicarTeste(opcao, { registro = this.ultimoTeste(), nivel = '', ordemPorNivel = null, devolver = [] } = {}, agora = Date.now()) {
    await this.copiar('teste-de-nivel');
    const d = this.dados(), nv = d.nivel, ids = {};
    const guardar = id => { if (!(id in ids)) ids[id] = d.cartoes[id] ? JSON.parse(JSON.stringify(d.cartoes[id])) : 0; };
    const antes = { inicial: nv.inicial, estimados: [...nv.estimados], ordem: this.config().ordem };
    for (const id of devolver) { if (d.cartoes[id]?.s === 'conhecido') { guardar(id); d.cartoes[id].s = 'ativo'; delete d.cartoes[id].sabe; d.cartoes[id].sEm = agora; } }
    let marcadas = 0;
    if (opcao === 'meu' && registro) {
      for (const id of registro.certos || []) {
        const c = DeckIngles.cartao(id), x = d.cartoes[id];
        if (!c || x?.r || x?.p || x?.s === 'conhecido' || x?.s === 'suspenso') continue;
        guardar(id); Object.assign(this.criar(c), { s: 'conhecido', sabe: 't', sEm: agora }); delete d.cartoes[id].adiado; marcadas++;
      }
      nv.inicial = registro.nivel;
      nv.estimados = TesteNivel.estimadosDe(registro);
    } else if (opcao === 'a1') { nv.inicial = ''; nv.estimados = []; }
    else if (opcao === 'mao' && NIVEIS_INGLES.includes(nivel)) { nv.inicial = nivel; nv.estimados = NIVEIS_INGLES.slice(0, NIVEIS_INGLES.indexOf(nivel)); }
    else return null;
    if (ordemPorNivel !== null) { this.config().ordem = ordemPorNivel ? 'nivel' : 'frequencia'; d.configEm = agora; }
    nv.aplicado = { em: agora, opcao, antes, ids };
    nv.convite = 'visto'; nv.mudouEm = agora; this.cacheOrdem = null;
    this.salvar();
    return { marcadas, devolvidas: devolver.length, inicial: nv.inicial, estimados: [...nv.estimados] };
  },
  // Volta ao que era antes da última escolha do teste. Cartão estudado depois disso fica como está (o estudo real nunca se perde).
  async desfazerTeste(agora = Date.now()) {
    const d = this.dados(), nv = d.nivel, a = nv.aplicado;
    if (!a) return null;
    await this.copiar('desfazer-teste');
    let voltaram = 0;
    for (const [id, antes] of Object.entries(a.ids)) {
      if (d.cartoes[id]?.r || d.cartoes[id]?.p) continue;
      if (antes) d.cartoes[id] = antes; else delete d.cartoes[id];
      voltaram++;
    }
    nv.inicial = a.antes.inicial; nv.estimados = a.antes.estimados;
    if (a.antes.ordem && this.config().ordem !== a.antes.ordem) { this.config().ordem = a.antes.ordem; d.configEm = agora; }
    nv.aplicado = null; nv.mudouEm = agora; this.cacheOrdem = null;
    this.salvar();
    return { voltaram };
  },

  /* ---------- "Conferir o que já sei" (níveis conhecidos por estimativa) ---------- */

  // Até 20 por dia, opcional, na ordem do deck. "Eu sabia" vira "já sei" (conferida); "Não sabia" volta ao estudo, na frente da fila.
  conferirDeHoje() { const c = this.dados().nivel.conferir; return c.dia === this.hoje() ? c.n : 0; },
  conferirRestam() { return Math.max(0, 20 - this.conferirDeHoje()); },
  proximoConferir() {
    if (!this.conferirRestam()) return null;
    return DeckIngles.ordenados().find(c => this.estimada(c) && !this.removido(c.id)) || null;
  },
  totalParaConferir() { const nv = this.dados().nivel; return nv.estimados.reduce((s, n) => s + DeckIngles.total(n), 0) - this.doVocab().filter(x => nv.estimados.includes(x.n)).length; },
  conferir(id, sabia, agora = Date.now()) {
    const c = DeckIngles.cartao(id); if (!c || !this.estimada(c)) return false;
    const nv = this.dados().nivel, hoje = this.hoje();
    Object.assign(this.criar(c), sabia ? { s: 'conhecido', sabe: 'c', sEm: agora } : { s: 'ativo', sEm: agora });
    nv.conferir = { dia: hoje, n: (nv.conferir.dia === hoje ? nv.conferir.n : 0) + 1 };
    nv.mudouEm = agora; this.cacheOrdem = null;
    this.salvar();
    return true;
  },
  reiniciar(id) { const x = this.registro(id); if (!x) return; delete x.r; delete x.p; delete x.inicio; x.s = 'ativo'; delete x.adiado; this.salvar(); },
  apagarTudo() { this.copiar('apagar'); const config = this.config(); this.d = { ...inglesInicial(), config }; this.desfazer = null; this.salvar(); },
  mudarConfig(campo, valor) {
    const c = this.config();
    if (campo in LIMITES_INGLES) { const [a, b] = LIMITES_INGLES[campo], n = Number(valor); if (!Number.isFinite(n)) return; c[campo] = campo === 'retencao' ? Math.round(limitar(n, a, b) * 100) / 100 : Math.round(limitar(n, a, b)); }
    else if (campo === 'voz' && ['en-US', 'en-GB'].includes(valor)) c.voz = valor;
    else if (campo === 'ordem' && ['frequencia', 'nivel'].includes(valor)) c.ordem = valor;
    else if (['lembrar', 'lerFrente', 'lerVerso', 'lerProducao', 'semVoz'].includes(campo)) c[campo] = valor === true;
    else return;
    this.dados().configEm = Date.now();   // ao juntar dois aparelhos, vale o ajuste mais recente
    this.salvar();
  },
  estudarMais(n = 10) { const d = this.dados(), hoje = this.hoje(); d.extra = { dia: hoje, novos: (d.extra.dia === hoje ? d.extra.novos : 0) + n }; this.salvar(); },

  /* ---------- ritmo e previsão de término ---------- */

  // Média de cartões NOVOS por dia de estudo nos últimos 14 dias de estudo (dia de descanso não entra).
  ritmo() {
    const dias = Object.entries(this.porDia()).filter(([dia, x]) => x.respostas && !Estado.dados.dias[dia]?.descanso).sort(([a], [b]) => b.localeCompare(a)).slice(0, 14);
    return dias.length ? dias.reduce((t, [, x]) => t + x.novos, 0) / dias.length : 0;
  },
  // Quando termina um nível no seu ritmo: { dia, faltam } ou null (sem ritmo ainda).
  previsaoNivel(nivel) {
    const ritmo = this.ritmo(), idx = NIVEIS_INGLES.indexOf(nivel), cartoes = this.dados().cartoes;
    if (!DeckIngles.indice) return null;
    const total = NIVEIS_INGLES.slice(0, idx + 1).reduce((t, n) => t + DeckIngles.total(n), 0);
    const vistos = Object.entries(cartoes).filter(([id, x]) => colecaoDoId(id) === 'vocab' && NIVEIS_INGLES.indexOf(x.n) <= idx && (x.r || x.s === 'conhecido')).length;
    const faltam = Math.max(0, total - vistos);
    if (!faltam) return { dia: this.hoje(), faltam: 0 };
    if (ritmo < 0.5) return null;
    // Dias de estudo que faltam, levando em conta o descanso da semana (1 dia em 7, se estiver marcado).
    const estudo = Math.ceil(faltam / ritmo), comDescanso = apoio().descanso && Estado.dados.config.descanso.dia !== '' ? Math.ceil(estudo * 7 / 6) : estudo;
    return { dia: somarDias(this.hoje(), comDescanso), faltam };
  },

  /* ---------- backup e mesclagem ---------- */

  // Bloco separado e comprimido (gzip + base64), para o backup e a nuvem. Sem compressão no navegador, vai em texto.
  async comprimido() {
    const texto = Pacote.texto(this.dados());
    if (typeof CompressionStream !== 'function') return { formato: 'json', dados: texto };
    const fluxo = new Blob([texto]).stream().pipeThrough(new CompressionStream('gzip')), bytes = new Uint8Array(await new Response(fluxo).arrayBuffer());
    let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return { formato: 'gzip-base64', dados: btoa(bin) };
  },
  // Qualquer forma que o progresso de Inglês chega: o bloco do arquivo exportado ou o formato 2 que vai dentro da nuvem.
  async abrirQualquer(x) { return x?.formato === 2 ? this.limpar(Pacote.desempacotar(x)) : this.abrirBloco(x); },
  async abrirBloco(bloco) {
    if (!bloco || typeof bloco !== 'object' || typeof bloco.dados !== 'string' || bloco.dados.length > 30e6) throw new Error('O bloco de Inglês do backup não tem o formato esperado.');
    if (bloco.formato === 'json') return this.limpar(Pacote.desempacotar(JSON.parse(bloco.dados)));
    if (bloco.formato !== 'gzip-base64' || typeof DecompressionStream !== 'function') throw new Error('Este navegador não abre o bloco de Inglês do backup.');
    const bin = atob(bloco.dados), bytes = Uint8Array.from(bin, ch => ch.charCodeAt(0));
    const texto = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    return this.limpar(Pacote.desempacotar(JSON.parse(texto)));
  },
  // Restaurar um backup: guarda uma cópia e troca tudo.
  async restaurar(bloco) {
    const novo = await this.abrirBloco(bloco);
    await this.copiar('restaurar');
    this.d = novo; this.desfazer = null; this.salvar();
  },
  // Juntar com outro aparelho. Por cartão e modo, vence a revisão mais recente; cartões que só um lado tem entram;
  // nada é apagado. As linhas do histórico são unidas (sem repetir). Guarda uma cópia antes.
  // O bloco do teste de nível: o histórico dos testes é unido (sem repetir); o resto vem do lado que mudou por último.
  // Devolve o bloco novo, ou null se nada muda.
  mesclarNivel(x, y) {
    const testes = [...x.testes]; for (const k of y.testes) if (!testes.some(j => j.em === k.em)) testes.push(k);
    testes.sort((p, q) => p.em - q.em);
    const base = y.mudouEm > x.mudouEm ? y : x, novo = { ...base, testes };
    return JSON.stringify(novo) === JSON.stringify(x) ? null : novo;
  },
  mesclar(outro, { copiar = true } = {}) {
    const a = this.dados(), b = this.limpar(Pacote.desempacotar(outro)), resumo = { novos: 0, atualizados: 0, linhas: 0 };
    let copiado = !copiar;
    const antes = () => { if (!copiado) { this.copiar('mesclar'); copiado = true; } };   // a cópia só quando algo vai mudar
    for (const [id, y] of Object.entries(b.cartoes)) {
      const x = a.cartoes[id];
      if (!x) { antes(); a.cartoes[id] = y; resumo.novos++; continue; }
      if (JSON.stringify(x) === JSON.stringify(y)) continue;
      antes();
      let mudou = false;
      for (const m of ['r', 'p']) if (y[m] && (!x[m] || y[m].ultima > x[m].ultima)) { x[m] = y[m]; mudou = true; }
      // Situação, nota e adiamento: fica a do lado com a revisão mais recente.
      const ultimo = z => Math.max(z.r?.ultima || 0, z.p?.ultima || 0, z.dificil || 0, z.sEm || 0);
      if (ultimo(y) > ultimo(x)) { for (const k of ['s', 'nota', 'adiado', 'dificil', 'w', 'sabe', 'sEm']) if (k in y && x[k] !== y[k]) { x[k] = y[k]; mudou = true; } if (!('sabe' in y) && 'sabe' in x) { delete x.sabe; mudou = true; } }
      // Estudando vence "já sei": um cartão com estudo de verdade nunca fica como presumido.
      if ((x.r || x.p) && x.s === 'conhecido') { x.s = 'ativo'; delete x.sabe; mudou = true; }
      if (y.inicio && !(x.inicio <= y.inicio)) { x.inicio = y.inicio; mudou = true; }   // o primeiro estudo é o mais antigo dos dois
      if (mudou) resumo.atualizados++;
    }
    const chave = l => `${l[0]}|${l[1]}|${l[2]}`, tem = new Set(a.revisoes.map(chave));
    for (const l of b.revisoes) if (!tem.has(chave(l))) { antes(); a.revisoes.push(l); tem.add(chave(l)); resumo.linhas++; }
    a.revisoes.sort((x, y) => x[0] - y[0]);
    const config = (b.configEm || 0) > (a.configEm || 0) && JSON.stringify(b.config) !== JSON.stringify(a.config);
    if (config) { antes(); a.config = b.config; a.configEm = b.configEm; }
    resumo.config = config;
    const nivel = this.mesclarNivel(a.nivel, b.nivel);
    if (nivel) { antes(); a.nivel = nivel; }
    resumo.nivel = Boolean(nivel);
    // As coleções (filtro, atalhos e ajustes): vale o lado que mudou por último.
    const colecoes = (b.colecoes.mudouEm || 0) > (a.colecoes.mudouEm || 0) && JSON.stringify(b.colecoes) !== JSON.stringify(a.colecoes);
    if (colecoes) { antes(); a.colecoes = b.colecoes; }
    resumo.colecoes = colecoes;
    this.desfazer = null;
    if (resumo.novos || resumo.atualizados || resumo.linhas || config || nivel || colecoes) this.salvar();   // nada novo: não grava nem envia
    else this.cache = null;
    return resumo;
  },
};
