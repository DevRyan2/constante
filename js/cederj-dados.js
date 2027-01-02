/* =====================================================================
   CEDERJ: o conteúdo do curso, as datas do plano e o progresso
   ---------------------------------------------------------------------
   PlanoCederj  -> carrega os .json de cursos/cederj quando o curso abre e
                   responde "que dia do plano é hoje?".
   DadosCederj  -> o progresso, em uma gaveta só dele: 'constante:cederj'.
                   Vai na cópia de segurança, no "Exportar tudo" e na nuvem
                   (dentro do mesmo bloco, como o Inglês).
   AndamentoCederj -> a sessão que está no meio (questão 3 de 5...). Fica só
                   neste aparelho e nunca vai para a cópia nem para a nuvem.

   O que a gaveta guarda, sempre por id:
     config    -> { inicio, dataProva, estimada, desloc: [{ apartir, dias }], pulado, retencao, em }
                  desloc: "continuar de onde parei" empurra as datas dali em diante
                  pulado: "pular para hoje": dias antes deste não contam como atraso
     tarefas   -> { s01d1t1: { em, dia } }   feita: quando e em que dia
     dias      -> { s01d1: { em, dia } }     dia do plano completo
     ruins     -> { s01d1: { em, dia } }     trocado pelo "Dia ruim"
     desfeitas -> { id: quando }             desmarcou: vale a marca mais nova (vídeo: 'video-ID'; data: 'data-ID')
     ex        -> { 'm01-01': { t: [[quando, letra ou 'N', 0 ou 1]], xp: quando } }
     treino    -> { m01: { 'dia|aparelho': [certas, total] } }
     videos    -> { id: { visto, xp, player, duracao, nota, notaEm } }   mesmos nomes dos outros cursos. A nota de uma mini-aula fica no id dela (m01)
     recordar  -> { m01: { texto, em } }
     testes    -> { teste1: [{ em, certas, total }] }
     provas    -> { '2023-1_QUANDO': { p, ini, em, seg, r: { 7: 'A' }, red: { forma, texto, discurso, curta, em }, cad, est } }
                  uma prova completa finalizada (js/cederj-provas.js). A que está no meio fica só no aparelho
                  est: o resumo da nota: { n1, ger, esp, n2, nf ou faixa: [de, até], ver }. É refeito a cada gravação (Provas.anotarResumos)
     cartoes   -> { 'c-m01-01': { r, inicio }, 'e-m01-03': { criado, tirado, r, inicio } }   (js/cederj-cards.js)
                  r: o estado do FSRS (js/fsrs.js). 'e-' + id da questão: o erro que virou card
     redacoes  -> { s01d7t2: { tema, texto, em, papel: { linhas, lista, em }, seg, red, prova } }   (js/cederj-redacao.js)
                  red: a nota, igual à das provas. A redação de uma prova ('prova-CHAVE') usa a nota de "provas"
                  prova: a CHAVE do simulado de que ela é a redação. A nota também fica em "provas"
     datas     -> { isencao: { em, dia } }   lembrete marcado como feito
   Juntar dois aparelhos é união: nada feito se perde.
   ===================================================================== */

const CHAVE_CEDERJ = 'constante:cederj';
const CHAVE_CEDERJ_COPIA = 'constante:cederj-copia:';          // antes de restaurar, juntar ou migrar (as 3 últimas)
const CHAVE_CEDERJ_ANDAMENTO = 'constante:cederj-andamento';   // só deste aparelho
const CHAVE_CEDERJ_APARELHO = 'constante:cederj-aparelho';     // um nome sorteado, para somar o treino de dois aparelhos
const VERSAO_DADOS_CEDERJ = 18;   // 18: o plano novo, a redação ligada ao simulado (prova) e o resumo da nota (est). Quem não tem esses campos continua igual, e nenhum id mudou: a virada só faz a cópia e confere os totais
const VEREDITOS_CEDERJ = ['eliminado', 'semCorrecao', 'semRedacao', 'passou', 'limite', 'abaixo'];
const XP_CEDERJ = 3;            // por questão diferente, na primeira vez que você acerta. O treino infinito não dá XP. Vídeo: o padrão do site para vídeo sem importância definida (XP.video.minimo), uma vez por vídeo
const ACERTOS_CEDERJ = 2;       // um erro sai do caderno depois de acertar em 2 dias diferentes
const MAX_REDACAO = 8000;       // letras de uma redação (25 linhas dão umas 2.000)
const DIA_OK = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && chaveDia(dataDaChave(d)) === d;

// Curso sem data de fábrica (inicio vazio): quem estuda escolhe o dia de começar.
const gavetaInicial = (curso, versao) => ({
  versao, criadoEm: Date.now(), mudouEm: 0,
  config: { inicio: curso.inicio || '', dataProva: curso.dataProva || '', estimada: Boolean(curso.dataProvaEstimada), desloc: [], pulado: 0, retencao: 0.9, em: 0 },
  tarefas: {}, dias: {}, ruins: {}, desfeitas: {}, ex: {}, treino: {}, videos: {}, recordar: {}, testes: {}, provas: {}, cartoes: {}, redacoes: {}, datas: {},
});

/* ---------- o progresso ---------- */

// Os métodos usam sempre this.curso, this.gaveta e this.plano: é assim que outro curso do mesmo tipo herda tudo daqui (Planos.novo, no fim do arquivo).
const DadosCederj = {
  curso: CursoCederj, gaveta: { chave: CHAVE_CEDERJ, copia: CHAVE_CEDERJ_COPIA, versao: VERSAO_DADOS_CEDERJ },
  get plano() { return Planos.por[this.curso.id].plano; },
  d: null, sujo: false,

  carregar() {
    try {
      const texto = localStorage.getItem(this.gaveta.chave), bruto = JSON.parse(texto || 'null');
      this.textoAntigo = bruto && !(bruto.versao >= this.gaveta.versao) ? texto : null;   // versão antiga: vira cópia antes da primeira gravação
      this.d = this.limpar(bruto);
      this.ilegivel = false;
      if (this.textoAntigo) { const antes = this.totais(bruto), depois = this.totais(this.d); if (JSON.stringify(antes) !== JSON.stringify(depois)) console.warn(`${this.curso.sigla}: a versão nova leu menos do que havia. O original fica na cópia.`, antes, depois); }
    } catch (erro) { console.error(`Progresso de ${this.curso.sigla} ilegível:`, erro); this.d = gavetaInicial(this.curso, this.gaveta.versao); this.ilegivel = true; }   // não grava por cima do que não conseguiu ler
    return this.d;
  },
  dados() { return this.d || this.carregar(); },
  // Quantas coisas há em cada parte da gaveta, para conferir a virada de versão.
  totais: d => Object.fromEntries(['tarefas', 'dias', 'ruins', 'ex', 'treino', 'videos', 'recordar', 'testes', 'provas', 'cartoes', 'redacoes', 'datas'].map(k => [k, Object.keys(d?.[k] || {}).length])),
  // Já foi usado? Sem uso, nada dele entra na cópia nem na nuvem, e o resto do site fica igual.
  usado(d = this.dados()) { return Boolean(d.config.em || ['tarefas', 'dias', 'ruins', 'ex', 'treino', 'videos', 'recordar', 'testes', 'provas', 'cartoes', 'redacoes', 'datas'].some(k => Object.keys(d[k]).length)); },
  salvar() {
    this.sujo = false;
    if (this.ilegivel) return;
    this.dados().mudouEm = Date.now();
    if (this.curso.vestibular && this.plano.pronto) Provas.anotarResumos(this.d);
    if (this.textoAntigo) {
      try { localStorage.setItem(`${this.gaveta.copia}${Date.now()}:antes-da-versao-${this.gaveta.versao}`, this.textoAntigo); this.textoAntigo = null; }
      catch (erro) { console.error('Sem espaço para a cópia:', erro); Interface.aviso('Sem espaço no navegador para guardar a cópia de antes da atualização. Nada foi gravado: exporte um backup em Ajustes.', 'alerta'); return; }
    }
    try { localStorage.setItem(this.gaveta.chave, JSON.stringify(this.d)); }
    catch (erro) { console.error(`Não consegui salvar ${this.curso.sigla}:`, erro); Interface.aviso(`O navegador não deixou salvar o progresso ${this.curso.doCurso}. Exporte um backup em Ajustes.`, 'alerta'); }
    if (typeof Sincronia === 'object') Sincronia.mudouIngles?.();   // mesmo ritmo dos cartões: no máximo um envio a cada 2 minutos
  },
  // Chamado por Estado.salvar(): o player grava a posição do vídeo por lá.
  salvarSeMudou() { if (this.sujo) this.salvar(); },

  // Só aceita o formato esperado: um arquivo estranho não quebra as telas.
  limpar(bruto) {
    if (this.virar && bruto && typeof bruto === 'object' && !(bruto.versao >= this.gaveta.versao)) bruto = this.virar(bruto);   // gaveta, backup ou nuvem de uma versão anterior
    const d = completar(gavetaInicial(this.curso, this.gaveta.versao), bruto && typeof bruto === 'object' ? bruto : {}), num = n => Number.isFinite(n) && n > 0, padrao = gavetaInicial(this.curso, this.gaveta.versao).config;
    const filtrar = (o, fazer) => Object.fromEntries(Object.entries(o || {}).filter(([id]) => /^[\w-]{1,40}$/.test(id)).map(([id, x]) => [id, fazer(x, id)]).filter(([, x]) => x));
    const c = d.config;
    if (!DIA_OK(c.inicio)) c.inicio = padrao.inicio;
    if (!DIA_OK(c.dataProva)) c.dataProva = padrao.dataProva;
    c.pulado = limitar(Math.floor(Number(c.pulado)) || 0, 0, this.curso.dias);
    c.desloc = c.desloc.filter(x => x && Number.isInteger(x.apartir) && x.apartir >= 0 && x.apartir < this.curso.dias && Number.isInteger(x.dias) && x.dias > 0 && x.dias < 4000).slice(0, 400).map(x => ({ apartir: x.apartir, dias: x.dias }));
    c.retencao = Number.isFinite(c.retencao) ? limitar(c.retencao, ...LIMITES_INGLES.retencao) : padrao.retencao;
    if (!num(c.em)) c.em = 0;
    const marca = x => x && num(x.em) && DIA_OK(x.dia) ? { em: x.em, dia: x.dia } : null;
    for (const k of ['tarefas', 'dias', 'ruins', 'datas']) d[k] = filtrar(d[k], marca);
    d.desfeitas = filtrar(d.desfeitas, x => num(x) ? x : 0);
    d.ex = filtrar(d.ex, x => {
      const t = (Array.isArray(x?.t) ? x.t : []).filter(l => Array.isArray(l) && num(l[0]) && /^[A-DN]$/.test(l[1])).map(l => [l[0], l[1], l[2] ? 1 : 0]).sort((a, b) => a[0] - b[0]);
      return t.length ? { t, ...(num(x.xp) ? { xp: x.xp } : {}) } : null;
    });
    d.treino = filtrar(d.treino, x => {
      const y = Object.fromEntries(Object.entries(x && typeof x === 'object' ? x : {}).filter(([k, v]) => /^\d{4}-\d{2}-\d{2}\|\w{1,12}$/.test(k) && Array.isArray(v) && num(v[1]) && v[0] >= 0 && v[0] <= v[1]).map(([k, v]) => [k, [Math.floor(v[0]), Math.floor(v[1])]]));
      return Object.keys(y).length ? y : null;
    });
    d.videos = filtrar(d.videos, x => {
      if (!x || typeof x !== 'object') return null;
      const y = {}, p = x.player, ok = n => Number.isFinite(n) && n >= 0;
      if (num(x.visto)) y.visto = x.visto;
      if (num(x.xp)) y.xp = x.xp;
      if (typeof x.nota === 'string' && (x.nota || num(x.notaEm))) Object.assign(y, { nota: x.nota, notaEm: num(x.notaEm) ? x.notaEm : 1 });
      if (typeof x.duracao === 'string' && segundosDe(x.duracao)) y.duracao = x.duracao;
      if (p && ok(p.pos) && ok(p.dur) && Array.isArray(p.vistos)) y.player = { pos: p.pos, dur: p.dur, vistos: p.vistos.filter(t => Array.isArray(t) && ok(t[0]) && ok(t[1]) && t[1] >= t[0]), ...(num(p.conc) ? { conc: p.conc } : {}) };
      return y;
    });
    d.recordar = filtrar(d.recordar, x => x && typeof x.texto === 'string' && x.texto.trim() && num(x.em) ? { texto: x.texto.slice(0, 6000), em: x.em } : null);
    d.testes = filtrar(d.testes, x => { const l = (Array.isArray(x) ? x : []).filter(r => r && num(r.em) && num(r.total) && r.certas >= 0).map(r => ({ em: r.em, certas: r.certas, total: r.total })); return l.length ? l : null; });
    const nota = red => red && num(red.em) ? { ...Object.fromEntries((this.curso.criteriosRedacao || []).filter(k => Number.isFinite(red[k.id])).map(k => [k.id, limitar(red[k.id], 0, k.max)])), ...(red.curta ? { curta: true } : {}), em: red.em } : null;
    d.provas = filtrar(d.provas, (x, id) => {
      if (!x || typeof x !== 'object' || !/^\d{4}\.\d$/.test(x.p)) return null;
      const em = num(x.em) ? x.em : Number(/_(\d{13})$/.exec(id)?.[1]) || (num(x.ini) ? x.ini : 0);   // sem data: a da chave ou a do começo. 0: nenhuma, e vale a ordem salva
      const r = Object.fromEntries(Object.entries(x.r && typeof x.r === 'object' ? x.r : {}).filter(([n, l]) => /^([1-9]|[1-3]\d|4[0-5])$/.test(n) && /^[A-D]$/.test(l)));
      const y = { p: x.p, ini: num(x.ini) ? x.ini : em, em, seg: num(x.seg) ? Math.floor(x.seg) : 0, r };
      if (nota(x.red)) y.red = nota(x.red);
      if (num(x.cad)) y.cad = x.cad;
      const e = x.est, ate = (n, max) => Number.isFinite(n) && n >= 0 && n <= max;
      if (e && ate(e.n1, 63) && ate(e.ger, 63) && ate(e.esp, 63) && VEREDITOS_CEDERJ.includes(e.ver)) y.est = { n1: e.n1, ger: e.ger, esp: e.esp, ...(ate(e.n2, 100) ? { n2: e.n2 } : {}), ...(ate(e.nf, 100) ? { nf: e.nf } : {}), ...(Array.isArray(e.faixa) && e.faixa.length === 2 && e.faixa.every(n => ate(n, 100)) ? { faixa: [...e.faixa] } : {}), ver: e.ver };
      return y;
    });
    d.cartoes = filtrar(d.cartoes, x => {
      const y = {}, r = x?.r;
      if (r && ['aprendendo', 'revisao', 'reaprendendo'].includes(r.e) && ['S', 'D', 'vence', 'ultima'].every(k => num(r[k]))) Object.assign(y, { r: { e: r.e, S: r.S, D: r.D, passo: r.passo ?? null, vence: r.vence, ultima: r.ultima, reps: r.reps || 1, lapsos: r.lapsos || 0 }, inicio: num(x.inicio) ? x.inicio : r.ultima });
      for (const k of ['criado', 'tirado']) if (num(x?.[k])) y[k] = x[k];
      return Object.keys(y).length ? y : null;
    });
    d.redacoes = filtrar(d.redacoes, x => {
      if (!x || typeof x.tema !== 'string') return null;
      const y = { tema: x.tema.slice(0, 300) }, p = x.papel;
      if (typeof x.texto === 'string' && num(x.em)) Object.assign(y, { texto: x.texto.slice(0, MAX_REDACAO), em: x.em });
      if (p && num(p.em)) y.papel = { ...(Number.isInteger(p.linhas) && p.linhas >= 0 && p.linhas < 100 ? { linhas: p.linhas } : {}), lista: [...new Set(Array.isArray(p.lista) ? p.lista : [])].filter(i => Number.isInteger(i) && i >= 0 && i < 30), em: p.em };
      if (num(x.seg)) y.seg = Math.floor(x.seg);
      if (nota(x.red)) y.red = nota(x.red);
      if (/^\d{4}-\d_\d+$/.test(x.prova)) y.prova = x.prova;
      return y;
    });
    d.versao = this.gaveta.versao;
    return d;
  },

  /* ---------- cópias, arquivo e nuvem ---------- */

  paraSair() { return { ...this.dados() }; },   // o progresso inteiro; o que está em andamento não vai
  copiar(motivo) {
    const texto = localStorage.getItem(this.gaveta.chave);
    if (!texto || !this.usado()) return;
    try {
      localStorage.setItem(`${this.gaveta.copia}${Date.now()}:${motivo}`, texto);
      Object.keys(localStorage).filter(k => k.startsWith(this.gaveta.copia)).sort().slice(0, -3).forEach(k => localStorage.removeItem(k));
    } catch (erro) { console.error(`Cópia de ${this.curso.sigla}:`, erro); }
  },
  // modo 'trocar' (arquivo importado): o do arquivo substitui o daqui, com cópia antes. 'mesclar' (nuvem): união.
  importar(bloco, modo = 'trocar') {
    if (!bloco || typeof bloco !== 'object' || Array.isArray(bloco)) return;
    if (modo === 'mesclar') return this.mesclar(bloco);
    this.copiar('restaurar');
    this.d = this.limpar(bloco); this.ilegivel = false; this.textoAntigo = null;
    this.salvar();
  },
  // União dos dois lados. Devolve true se algo mudou aqui.
  mesclar(bloco) {
    const a = this.dados(), b = this.limpar(bloco), antes = JSON.stringify({ ...a, mudouEm: 0 }), n = JSON.parse(JSON.stringify(a));
    if (b.config.em > n.config.em) n.config = b.config;   // as datas: vale a mudança mais nova
    for (const [id, em] of Object.entries(b.desfeitas)) n.desfeitas[id] = Math.max(em, n.desfeitas[id] || 0);
    for (const [k, prefixo] of [['tarefas', ''], ['dias', ''], ['ruins', 'ruim-'], ['datas', 'data-']]) for (const [id, y] of Object.entries(b[k])) {
      const x = n[k][id], corte = n.desfeitas[prefixo + id] || 0;
      if (!x) { n[k][id] = y; continue; }
      // Feita nos dois: fica a primeira vez que ainda vale; se só uma vale depois de um "desmarcar", fica ela.
      const [cedo, tarde] = x.em <= y.em ? [x, y] : [y, x];
      n[k][id] = cedo.em > corte ? cedo : tarde;
    }
    for (const [id, y] of Object.entries(b.ex)) {
      const x = n.ex[id] ||= { t: [] }, tem = new Set(x.t.map(l => l.join()));
      x.t = [...x.t, ...y.t.filter(l => !tem.has(l.join()))].sort((p, q) => p[0] - q[0]);
      const xp = [x.xp, y.xp].filter(Boolean); if (xp.length) x.xp = Math.min(...xp);   // uma vez só: a primeira
    }
    for (const [aula, y] of Object.entries(b.treino)) for (const [k, v] of Object.entries(y)) { const x = (n.treino[aula] ||= {}), w = x[k]; if (!w || v[1] > w[1]) x[k] = v; }
    for (const [id, y] of Object.entries(b.videos)) {
      const x = n.videos[id] ||= {}, corte = n.desfeitas[`video-${id}`] || 0, visto = [x.visto, y.visto].filter(q => q > corte), xp = [x.xp, y.xp].filter(Boolean);
      if (visto.length) x.visto = Math.min(...visto);
      if (xp.length) x.xp = Math.min(...xp);
      if ((y.notaEm || 0) > (x.notaEm || 0)) Object.assign(x, { nota: y.nota, notaEm: y.notaEm });   // anotação: vale a mais nova, também quando ela foi apagada
      if (y.duracao) x.duracao ||= y.duracao;
      if (y.player && !x.player) x.player = y.player;
      else if (y.player) {
        const p = x.player, q = y.player, vistos = [...p.vistos, ...q.vistos].reduce((l, [i, f]) => Trechos.juntar(l, i, f), []);
        x.player = { pos: Trechos.soma(q.vistos) > Trechos.soma(p.vistos) ? q.pos : p.pos, dur: Math.max(p.dur, q.dur), vistos, ...(p.conc || q.conc ? { conc: Math.min(...[p.conc, q.conc].filter(Boolean)) } : {}) };
      }
    }
    for (const [id, x] of Object.entries(n.videos)) if (x.visto && x.visto <= (n.desfeitas[`video-${id}`] || 0)) delete x.visto;   // desmarcado no outro aparelho
    for (const [id, y] of Object.entries(b.recordar)) if (!n.recordar[id] || y.em > n.recordar[id].em) n.recordar[id] = y;
    for (const [id, y] of Object.entries(b.testes)) { const x = n.testes[id] ||= []; for (const r of y) if (!x.some(z => z.em === r.em)) x.push(r); x.sort((p, q) => p.em - q.em); }
    for (const [id, y] of Object.entries(b.provas)) {   // a mesma prova em dois aparelhos: vale a nota da redação mais nova
      const x = n.provas[id] ||= y;
      if ((y.red?.em || 0) > (x.red?.em || 0)) { x.red = y.red; delete x.est; if (y.est) x.est = y.est; }
      if (y.cad) x.cad ||= y.cad;
    }
    for (const [id, y] of Object.entries(b.cartoes)) {   // card: vale a revisão mais nova
      const x = n.cartoes[id] ||= {}, inicio = [x.inicio, y.inicio].filter(Boolean);
      if (y.r && !(x.r?.ultima >= y.r.ultima)) x.r = y.r;
      if (inicio.length) x.inicio = Math.min(...inicio);
      for (const k of ['criado', 'tirado']) if (y[k] > (x[k] || 0)) x[k] = y[k];
    }
    for (const [id, y] of Object.entries(b.redacoes)) {   // redação: o texto, o que foi anotado do papel e a nota valem cada um pelo mais novo
      const x = n.redacoes[id] ||= { tema: y.tema };
      if ((y.em || 0) > (x.em || 0)) Object.assign(x, { texto: y.texto, em: y.em });
      for (const k of ['papel', 'red']) if ((y[k]?.em || 0) > (x[k]?.em || 0)) x[k] = y[k];
      if (y.seg > (x.seg || 0)) x.seg = y.seg;
      if (y.prova > (x.prova || '')) x.prova = y.prova;
    }
    if (JSON.stringify({ ...n, mudouEm: 0 }) === antes) return false;
    this.copiar('mesclar');
    this.d = n; this.salvar();
    return true;
  },

  /* ---------- tarefas e dias do plano ---------- */

  vale(mapa, id, corte = id) { const x = this.dados()[mapa][id]; return Boolean(x && x.em > (this.dados().desfeitas[corte] || 0)); },
  tarefaFeita(id) { return this.vale('tarefas', id); },
  diaFeito(id) { return this.vale('dias', id); },
  diaRuim(id) { return this.vale('ruins', id, `ruim-${id}`); },
  // Data com uma marca mais nova que a anterior, mesmo no mesmo milissegundo.
  agora(id) { return Math.max(Date.now(), (this.dados().desfeitas[id] || 0) + 1); },
  marcar(mapa, id, corte = id) { if (!this.vale(mapa, id, corte)) this.dados()[mapa][id] = { em: this.agora(corte), dia: chaveDia() }; },
  desmarcar(mapa, id, corte = id) { const x = this.dados()[mapa][id]; if (x) this.dados().desfeitas[corte] = Math.max(Date.now(), x.em); },

  /* ---------- questões ---------- */

  // Uma resposta. letra 'N' = "Não sei" (conta como erro). O XP sai na primeira vez que a questão é acertada, e nunca de novo.
  // Todo erro vai para o Caderno de erros; todo acerto conta lá, se a questão estiver nele (js/caderno.js).
  responder(id, letra, certa) {
    const ganhou = this.registrar(id, letra, certa);
    this.salvar();
    if (certa) Caderno.acertouQuestao(id, this.curso.id); else Caderno.errouQuestao(id, letra === 'N' ? 'naosei' : 'errei', this.curso.id);
    return { xp: ganhou ? XP_CEDERJ : 0 };
  },
  // Só anota a resposta e o XP. Quem chama salva e cuida do caderno (as provas registram várias de uma vez).
  registrar(id, letra, certa) {
    const x = this.dados().ex[id] ||= { t: [] }, em = Math.max(Date.now(), (x.t.at(-1)?.[0] || 0) + 1), ganhou = certa && !x.xp;
    x.t.push([em, letra, certa ? 1 : 0]);
    if (ganhou) x.xp = em;
    return ganhou;
  },
  ultima(id) { return this.dados().ex[id]?.t.at(-1) || null; },
  aparelho() { try { let a = localStorage.getItem(CHAVE_CEDERJ_APARELHO); if (!a) localStorage.setItem(CHAVE_CEDERJ_APARELHO, a = Math.random().toString(36).slice(2, 8) || 'a'); return a; } catch { return 'a'; } },
  // O treino infinito só soma na porcentagem da aula: sem caderno e sem XP.
  treinou(aula, certa) {
    const t = this.dados().treino[aula] ||= {}, k = `${chaveDia()}|${this.aparelho()}`, v = t[k] ||= [0, 0];
    v[1]++; if (certa) v[0]++;
    this.salvar();
  },
  // Questões, vídeos assistidos e cards. x.xp é a data da primeira vez: desmarcar e marcar de novo não soma outra vez.
  // Card: o mesmo 1 XP do Inglês, só na primeira vez que ele é estudado. O card de um erro não dá XP (a questão já deu).
  xpDe(vale) { const { ex, videos, cartoes } = this.dados(); return Object.entries(cartoes).filter(([id, x]) => id.startsWith('c-') && x.inicio && vale(x.inicio)).length * XP_INGLES.cartao + Object.values(ex).filter(x => x.xp && vale(x.xp)).length * XP_CEDERJ + Object.values(videos).filter(x => x.visto && x.xp && vale(x.xp)).length * XP.video.minimo; },
  xp() { return this.xpDe(() => true); },
  xpEntre(ini, fim) { return this.xpDe(quando => noPeriodo(quando, ini, fim)); },

  /* ---------- vídeos (o player do site grava aqui: veja Estado.video) ---------- */

  verVideo(id) { return this.dados().videos[id] || {}; },
  video(id) { this.sujo = true; return this.dados().videos[id] ||= {}; },
  viuVideo(id) { const x = this.video(id); if (!x.visto) { x.visto = this.agora(`video-${id}`); x.xp ||= x.visto; } },
  desviuVideo(id) { const x = this.dados().videos[id]; if (x?.visto) { this.dados().desfeitas[`video-${id}`] = Math.max(Date.now(), x.visto); delete x.visto; this.sujo = true; } },
  anotar(id, texto) { Object.assign(this.video(id), { nota: texto, notaEm: Date.now() }); },
  notas() { return Object.values(this.dados().videos).filter(x => x.nota?.trim()).length; },

  /* ---------- para o resto do site: sequência, estatísticas e missões ---------- */

  tarefasDoDia(dia) { const { tarefas } = this.dados(); return Object.keys(tarefas).filter(id => tarefas[id].dia === dia && this.tarefaFeita(id)).length; },
  fechaODia(dia) { return this.tarefasDoDia(dia) > 0; },   // uma tarefa feita já conta como dia de estudo
  diasDeEstudo() { const { tarefas } = this.dados(); return new Set(Object.keys(tarefas).filter(id => this.tarefaFeita(id)).map(id => tarefas[id].dia)); },
  diasFeitos([de, ate] = [1, this.curso.semanas]) { return Object.keys(this.dados().dias).filter(id => { const s = Number(id.slice(1, 3)); return s >= de && s <= ate && this.diaFeito(id); }).length; },
  // A barra do curso: cada dia do plano vale igual.
  percentual(semanas = [1, this.curso.semanas]) { return this.diasFeitos(semanas) / ((semanas[1] - semanas[0] + 1) * 7) * 100; },
  ultimoUso() { return Object.entries(this.dados().tarefas).reduce((m, [id, x]) => this.tarefaFeita(id) ? Math.max(m, x.em) : m, 0); },
  // A última coisa feita no curso, de qualquer tipo. Decide o "Próximo passo" (Historico.atividades). Abrir um vídeo fica no Histórico.
  ultimaAtividade() {
    const { videos, ex, cartoes, provas } = this.dados(), maior = l => l.reduce((m, q) => Math.max(m, q || 0), 0);
    return Math.max(this.ultimoUso(), maior(Object.values(videos).map(x => x.visto)), maior(Object.values(ex).map(x => x.t.at(-1)?.[0])), maior(Object.values(cartoes).map(x => x.r?.ultima)), maior(Object.values(provas).map(x => x.em)));
  },
};

// Outra aba mudou o progresso: relê, para uma não gravar por cima da outra.
addEventListener('storage', e => { const p = Planos.lista().find(x => x.dados.gaveta.chave === e.key); if (p) { p.dados.d = null; if (typeof rota === 'function' && rota().curso === p.curso && !$('#janela')?.open && !document.activeElement?.matches('input, textarea')) desenhar(); } });

/* ---------- a sessão no meio: só deste aparelho ---------- */

const AndamentoCederj = {
  chave: CHAVE_CEDERJ_ANDAMENTO,
  ler() { try { const x = JSON.parse(localStorage.getItem(this.chave) || '{}'); return x && typeof x === 'object' ? x : {}; } catch { return {}; } },
  gravar(tudo) { try { localStorage.setItem(this.chave, JSON.stringify(tudo)); } catch { /* sem espaço: a sessão recomeça se a página fechar */ } },
  // Só continua uma sessão do mesmo dia.
  pegar(chave) { const x = this.ler()[chave]; return x?.dia === chaveDia() ? x : null; },
  guardar(chave, x) { const hoje = chaveDia(), tudo = Object.fromEntries(Object.entries(this.ler()).filter(([, v]) => v?.dia === hoje)); tudo[chave] = { ...x, dia: hoje }; this.gravar(tudo); },
  tirar(chave) { const tudo = this.ler(); if (chave in tudo) { delete tudo[chave]; this.gravar(tudo); } },
};

/* ---------- o plano: conteúdo e datas ---------- */

const conteudoVazio = () => ({
  pronto: false, erro: '', pedido: null, trazendo: null, semConteudo: false,
  semanas: [], dias: [], tarefas: {}, aulas: [], porAula: {}, leituras: {}, ordemDaAula: {}, questoes: {}, daAula: {}, testes: {}, videos: {}, provas: {}, cards: [], porCard: {}, redacao: { estrutura: [], checklist: [], temas: [], videos: [] },
});
const PlanoCederj = {
  ...conteudoVazio(),
  curso: CursoCederj,
  get dados() { return Planos.por[this.curso.id].dados; },

  // Carrega tudo de uma vez (uns 700 KB, menos de 200 KB pela rede) na primeira tela do curso. O endereço leva o resumo do conteúdo,
  // e o service worker guarda numa caixa própria: depois da primeira vez, funciona sem internet.
  carregar() {
    if (this.pronto) return Promise.resolve();
    return this.pedido ??= Promise.all(Object.entries(this.curso.arquivos).map(([nome, h]) => fetch(`${this.curso.pasta}${nome}.json?h=${h}`).then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); }).then(x => [nome, x])))
      .then(partes => { this.montar(Object.fromEntries(partes)); this.guardarSemInternet(); })
      .catch(e => { this.pedido = null; this.erro = 'Não consegui abrir o curso. Confira a internet: depois da primeira vez, ele funciona sem ela.'; console.warn(`${this.curso.sigla}:`, e); throw e; });
  },
  montar({ roadmap, aulas, exercicios, testes, videos, provas = [], cards, redacao = this.redacao }) {   // só o vestibular tem provas e redação
    this.semanas = roadmap; this.aulas = aulas;
    this.dias = roadmap.flatMap(s => s.dias.map(d => Object.assign(d, { semana: s.numero, fase: s.fase })));
    if (this.dias.length !== this.curso.dias) throw new Error(`o plano tem ${this.dias.length} dias`);
    this.tarefas = {};
    for (const d of this.dias) for (const t of d.tarefas) this.tarefas[t.id] = Object.assign(t, { doDia: d.id });
    // O avançado e os extras: aparecem no dia, mas não entram na conta dele (nem nos minutos, nem no "dia feito").
    for (const d of this.dias) for (const o of d.opcionais || []) for (const t of o.tarefas) this.tarefas[t.id] = Object.assign(t, { doDia: d.id, opcional: true });
    this.porDia = Object.fromEntries(this.dias.map(d => [d.id, d]));
    this.porAula = Object.fromEntries(aulas.map(a => [a.id, a]));
    // Aula lida (libera os cards dela: js/cederj-cards.js): a tarefa "Ler a mini-aula". Sem ela no plano, a primeira tarefa da aula. ordemDaAula: onde ela cai no plano.
    this.leituras = {}; this.ordemDaAula = {};
    const emOrdem = Object.values(this.tarefas).filter(t => t.aula);
    for (const a of aulas) { const l = emOrdem.filter(t => t.aula === a.id), ler = l.filter(t => t.tipo === 'aula'); this.leituras[a.id] = (ler.length ? ler : l.slice(0, 1)).map(t => t.id); this.ordemDaAula[a.id] = l.length ? this.porDia[(ler[0] || l[0]).doDia].indice : 999; }
    this.questoes = {}; this.daAula = {};
    for (const q of exercicios) { this.questoes[q.id] = q; (this.daAula[q.aula] ||= []).push(q); }
    for (const t of testes) for (const q of t.questoes) this.questoes[q.id] = Object.assign(q, { teste: t.id });
    this.testes = Object.fromEntries(testes.map(t => [t.id, t]));
    this.provas = Object.fromEntries(provas.map(p => [p.id, p]));
    this.videos = Object.fromEntries(videos.map(v => [v.id, v]));
    this.cards = cards; this.porCard = Object.fromEntries(cards.map(c => [c.id, c])); this.redacao = redacao;
    // Vídeos e mini-aulas guardam anotação e marca do mesmo jeito que os vídeos dos outros cursos (Estado.video).
    for (const x of [...videos, ...aulas]) Object.assign(x, { plano: true, dono: this.curso.id, idDono: x.id });
    for (const v of videos) v.rotulo = v.titulo.length > 60 ? `${v.titulo.slice(0, 58)}…` : v.titulo;   // o título mesmo: "2ª lei de Newton" não vira "Aula 2" (rotuloDoVideo)
    // Os de tipo "video" tocam no player do site: ele pede estes campos (js/player.js). Playlist, canal e busca abrem fora.
    this.curso.porId = Object.fromEntries(videos.filter(v => v.tipo === 'video' && this.idDoVideo(v)).map(v => [v.id, Object.assign(v, { youtube: this.idDoVideo(v), ordem: 0, modulo: 0 })]));
    this.pronto = true; this.erro = '';
  },
  idDoVideo: v => v.url.match(/youtube\.com\/watch\?v=([\w-]{11})/)?.[1] || '',
  guardarSemInternet() {
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
    if (this.curso.vestibular && !Object.keys(this.curso.provasNoSite).length) caches.delete('provas-cederj').catch(() => {});   // os PDFs saíram do site: as cópias guardadas também saem
    const urls = Object.entries(this.curso.arquivos).map(([nome, h]) => new URL(`${this.curso.pasta}${nome}.json?h=${h}`, location.href).href);
    navigator.serviceWorker.ready.then(reg => reg.active?.postMessage({ guardar: urls })).catch(() => {});
  },

  /* ---------- datas (não precisam do conteúdo) ---------- */

  idDoDia: i => `s${String(Math.floor(i / 7) + 1).padStart(2, '0')}d${i % 7 + 1}`,
  // Em que data cai cada dia do plano: o início, mais o que foi empurrado até ali.
  data(i) { const c = this.dados.dados().config; return somarDias(c.inicio || chaveDia(), i + c.desloc.reduce((t, x) => x.apartir <= i ? t + x.dias : t, 0)); },
  fim() { return this.data(this.curso.dias - 1); },
  passaDaProva() { const { dataProva } = this.dados.dados().config; return dataProva ? Math.max(0, diasEntre(dataProva, this.fim())) : 0; },
  // Curso sem data de fábrica: o plano só começa quando a pessoa escolhe o dia.
  temInicio() { return Boolean(this.dados.dados().config.inicio); },
  // Onde você está: { tipo: 'escolher' | 'antes' | 'dia' | 'atrasado' | 'concluido', i }. i: o dia do plano (0 a 167) que cai hoje.
  // atrasado: "de" é o primeiro dia que ficou para trás. Os dias pulados não contam.
  situacao(hoje = chaveDia()) {
    const n = this.curso.dias, { pulado } = this.dados.dados().config, feito = i => this.dados.diaFeito(this.idDoDia(i));
    if (!this.temInicio()) return { tipo: 'escolher', i: 0 };
    if (hoje < this.data(0)) return { tipo: 'antes', i: 0, data: this.data(0), faltam: diasEntre(hoje, this.data(0)) };
    let i = 0;
    while (i + 1 < n && this.data(i + 1) <= hoje) i++;
    const acabou = hoje > this.data(n - 1);
    let de = pulado;
    while (de < n && feito(de)) de++;
    if (acabou) return { tipo: 'concluido', i: n - 1, faltou: de < n ? de : null };
    return de < i ? { tipo: 'atrasado', i, de, dias: i - de } : { tipo: 'dia', i, feito: feito(i) };
  },
  mudarConfig(novo) { const d = this.dados.dados(); d.config = { ...d.config, ...novo, em: Date.now() }; this.dados.salvar(); },
  // "Continuar de onde parei": o dia que ficou para trás passa a cair hoje, e os seguintes andam junto.
  continuar(hoje = chaveDia()) {
    const s = this.situacao(hoje), de = s.tipo === 'concluido' ? s.faltou : s.de;
    if (de == null) return;
    this.mudarConfig({ desloc: [...this.dados.dados().config.desloc, { apartir: de, dias: diasEntre(this.data(de), hoje) }] });
  },
  pular(hoje = chaveDia()) { this.mudarConfig({ pulado: this.situacao(hoje).i }); },
  mudarInicio(dia) { this.mudarConfig({ inicio: dia, desloc: [], pulado: 0 }); },   // o dia 1 passa a ser esta data, e o plano inteiro anda junto

  /* ---------- tarefas do dia ---------- */

  // No "Dia ruim", o dia vira duas coisas pequenas: 10 minutos de cards e 1 exercício.
  tarefasDe(dia) {
    if (!this.dados.diaRuim(dia.id)) return dia.tarefas;
    return [{ id: `${dia.id}r1`, doDia: dia.id, tipo: 'cards', minutos: 10, texto: 'Revisar cards por 10 minutos' }, { id: `${dia.id}r2`, doDia: dia.id, tipo: 'exercicios', minutos: 5, texto: 'Fazer 1 exercício', ruim: true }];
  },
  tarefa(id) { const m = /^(s\d\dd\d)r[12]$/.exec(id || ''); return m ? this.porDia[m[1]] && this.dados.diaRuim(m[1]) && this.tarefasDe(this.porDia[m[1]]).find(t => t.id === id) || null : this.tarefas[id] || null; },
  proxima(dia) { return this.tarefasDe(dia).find(t => !this.dados.tarefaFeita(t.id)) || null; },
  // Depois de qualquer marca: o dia está completo? Só reabrir uma tarefa (ou desligar o "Dia ruim") desfaz um dia feito.
  conferirDia(id, desfaz = true) {
    const dia = this.porDia[id], completo = !this.proxima(dia);
    if (completo) this.dados.marcar('dias', id); else if (desfaz && this.dados.diaFeito(id)) this.dados.desmarcar('dias', id);
  },
  // Juntou dois aparelhos: um dia pode ter ficado completo só com as tarefas dos dois.
  conferirDias() {
    let mudou = false;
    for (const d of this.dias) if (!this.dados.diaFeito(d.id) && !this.proxima(d)) { this.dados.marcar('dias', d.id); mudou = true; }
    if (mudou) this.dados.salvar();
  },
  // Tarefa de vídeo: o vídeo fica assistido junto e entra no Histórico. Ao reabrir, ele só desmarca se nenhuma outra tarefa feita for dele.
  concluir(id) { const t = this.tarefa(id); if (!t || this.dados.tarefaFeita(id)) return false; this.dados.marcar('tarefas', id); if (t.video) { this.dados.viuVideo(t.video); if (this.videos[t.video]) Historico.marcou(this.curso, this.videos[t.video]); } this.conferirDia(t.doDia, false); this.dados.salvar(); return true; },
  reabrir(id) { const t = this.tarefa(id); if (!t) return; this.dados.desmarcar('tarefas', id); if (t.video && !Object.values(this.tarefas).some(x => x.video === t.video && this.dados.tarefaFeita(x.id))) this.dados.desviuVideo(t.video); if (!t.opcional) this.conferirDia(t.doDia); this.dados.salvar(); },
  ruim(id, ligar) { if (ligar) this.dados.marcar('ruins', id, `ruim-${id}`); else this.dados.desmarcar('ruins', id, `ruim-${id}`); this.conferirDia(id); this.dados.salvar(); },

  /* ---------- aulas e matérias ---------- */

  // exercícios: vale a última resposta de cada um. pct junta o treino infinito. pctExercicios é o que decide "rever a aula".
  numerosDaAula(id) {
    const lista = this.daAula[id] || [], feitos = lista.map(q => this.dados.ultima(q.id)).filter(Boolean), certos = feitos.filter(l => l[2]).length;
    const [tc, tt] = Object.values(this.dados.dados().treino[id] || {}).reduce(([c, t], v) => [c + v[0], t + v[1]], [0, 0]);
    return { total: lista.length, feitos: feitos.length, certos, treino: tt, treinoCerto: tc, pct: feitos.length + tt ? (certos + tc) / (feitos.length + tt) * 100 : null, pctExercicios: feitos.length ? certos / feitos.length : null };
  },
  pedeRepetir(id) { const n = this.numerosDaAula(id); return n.feitos >= 3 && n.pctExercicios < this.curso.repetirAulaSeAcertoMenorQue; },
  // Matérias já praticadas, da pior para a melhor: [{ id, nome, pct, feitos }]
  materias() {
    const m = {};
    for (const a of this.aulas) { const n = this.numerosDaAula(a.id), x = m[a.materia] ||= { id: a.materia, nome: this.curso.materias[a.materia], certos: 0, feitos: 0 }; x.certos += n.certos + n.treinoCerto; x.feitos += n.feitos + n.treino; }
    return Object.values(m).filter(x => x.feitos).map(x => ({ ...x, pct: x.certos / x.feitos * 100 })).sort((a, b) => a.pct - b.pct || a.nome.localeCompare(b.nome));
  },
  // Aulas que o plano já alcançou (até a semana do dia de hoje), mais as que você já praticou. As avançadas, só depois de abertas.
  aulasVistas() { const s = Math.floor(this.situacao().i / 7) + 1; return this.aulas.filter(a => a.semana <= s && !a.opcional || this.comecou(a.id)); },
  // Já leu ou já respondeu algo desta aula?
  comecou(id) { return this.numerosDaAula(id).feitos > 0 || Object.values(this.tarefas).some(t => t.aula === id && this.dados.tarefaFeita(t.id)); },
  // O extra opcional: até 5 questões da matéria de pior desempenho. Primeiro as erradas e as que ainda não foram feitas.
  extra() {
    const pior = this.materias()[0]?.id, vistas = this.aulasVistas(), aulas = vistas.filter(a => a.materia === pior), base = (aulas.length ? aulas : vistas).flatMap(a => this.daAula[a.id] || []);
    const ordem = q => { const u = this.dados.ultima(q.id); return !u ? 1 : u[2] ? 2 : 0; };
    return base.map((q, i) => [ordem(q), i, q]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 5).map(x => x[2]);
  },
  // A única questão do "Dia ruim": uma do caderno, se houver; senão, uma fácil do que já foi visto. Sempre a mesma no dia.
  daRuim(dia) {
    const errada = Caderno.questoesAbertas(this.curso.id).map(i => this.questoes[i.chave.split('|')[2]]).find(Boolean);
    if (errada) return [errada];
    const faceis = this.aulas.filter(a => a.semana <= dia.semana && !a.opcional).flatMap(a => this.daAula[a.id] || []).filter(q => q.nivel <= 1 && !q.texto);
    return [faceis[semente(dia.id) % faceis.length]];
  },
  // As questões de uma tarefa de exercícios.
  questoesDa(t) {
    if (t.ruim) return this.daRuim(this.porDia[t.doDia]);
    if (t.exercicios) return t.exercicios.map(id => this.questoes[id]).filter(Boolean);
    // "Refazer os que você errou nestas aulas". Sem nenhum erro: as mais difíceis das mesmas aulas.
    const todas = (t.aulas || []).flatMap(a => this.daAula[a] || []), erradas = todas.filter(q => { const u = this.dados.ultima(q.id); return u && !u[2] || Caderno.questaoAberta(q.id, this.curso.id); });
    const dificil = Math.max(...todas.map(q => q.nivel));
    const lista = erradas.length ? erradas : todas.filter(q => q.nivel === dificil);
    if (!t.quantas || lista.length <= t.quantas) return lista;
    // "quantas" limita a lista, tirando uma de cada aula por vez, para nenhuma ficar de fora.
    const filas = t.aulas.map(a => lista.filter(q => q.aula === a)), escolhidas = new Set();
    for (let k = 0; escolhidas.size < t.quantas; k++) for (const f of filas) if (f[k] && escolhidas.size < t.quantas) escolhidas.add(f[k]);
    return lista.filter(q => escolhidas.has(q));
  },
};

/* ---------- as regras das conquistas (o campo "conquistas" da ficha do curso) ---------- */

// "semanas>=12", "aula:m02>=0.8", "objetiva>31": medida, sinal e número. Medida que não existe é erro de quem escreveu.
// Aula, teste e prova só têm número depois que o conteúdo do curso carrega; até lá, valem 0.
const RegrasCederj = {
  medidas: {
    dias: (_, p) => p.dados.diasFeitos(),
    semanas: (_, p) => Array.from({ length: p.curso.semanas }, (_, s) => s * 7).filter(ini => Array.from({ length: 7 }, (_, d) => p.plano.idDoDia(ini + d)).every(id => p.dados.diaFeito(id))).length,
    aula: (id, p) => { const n = p.plano.numerosDaAula(id); return n.total ? n.certos / n.total : 0; },   // sobre todos os exercícios da aula: 1 certo de 1 feito não é 100%
    teste1: (_, p) => Math.max(0, ...(p.dados.dados().testes.teste1 || []).map(r => r.certas)),
    // Um teste com todas as questões respondidas, e a sequência de aulas lidas: para cursos sem nota mínima.
    teste: (id, p) => (p.dados.dados().testes[id] || []).length,
    aulas: (_, p) => p.plano.aulas.filter(a => p.plano.leituras[a.id].some(t => p.dados.tarefaFeita(t))).length,
    redacaoLinhas: (_, p) => Math.max(0, ...Object.values(p.dados.dados().redacoes).map(x => x.papel?.linhas || 0)),
    simulados: () => Provas.medidas().simulados, objetiva: () => Provas.medidas().objetiva, total: () => Provas.medidas().total,
  },
  ler(regra) {
    const [, medida, alvo, sinal, numero] = /^([a-zA-Z]\w*)(?::(\w+))?(>=|>)(\d+(?:\.\d+)?)$/.exec(regra) || [];
    if (!Object.hasOwn(this.medidas, medida || '')) throw new Error(`Regra de conquista desconhecida: ${regra}`);
    return { medida, alvo, sinal, numero: Number(numero) };
  },
  conferir(regra, p = Planos.por.cederj) { const { medida, alvo, sinal, numero } = this.ler(regra), valor = this.medidas[medida](alvo, p); return { valor, numero, cumpriu: sinal === '>' ? valor > numero : valor >= numero }; },
};

/* ---------- os cursos deste tipo ---------- */

// Cada curso do tipo "plano" com as partes dele. O Cederj é o modelo: os outros herdam as contas e têm gaveta, conteúdo e sessão próprios.
// As telas (js/telas-cederj.js e js/cederj-cards.js) usam Planos.curso, Planos.dados e Planos.plano: o curso do endereço aberto.
// Fora de um curso destes (Início, Histórico...), vale o Cederj, ou o que for dito em Planos.com('quimfis', () => ...).
const Planos = {
  por: { cederj: { curso: CursoCederj, dados: DadosCederj, plano: PlanoCederj, andamento: AndamentoCederj, gerador: GeradorCederj } },
  lista() { return Object.values(this.por); },
  tem(id) { return Object.hasOwn(this.por, id || ''); },
  usados() { return this.lista().filter(p => p.dados.usado()); },
  // Um curso novo deste tipo: a ficha, a gaveta { chave, versao } e o gerador do treino.
  // virar(bruto): opcional. Recebe o progresso de uma versão anterior e devolve no formato de agora, sem mudar o que recebeu.
  novo(curso, { chave, versao, gerador, virar = null }) {
    const dados = Object.create(DadosCederj, Object.getOwnPropertyDescriptors({ curso, gaveta: { chave, copia: `${chave}-copia:`, versao }, virar, d: null, sujo: false, ilegivel: false, textoAntigo: null }));
    const plano = Object.create(PlanoCederj, Object.getOwnPropertyDescriptors({ ...conteudoVazio(), curso }));
    const andamento = Object.create(AndamentoCederj, Object.getOwnPropertyDescriptors({ chave: `${chave}-andamento` }));
    return this.por[curso.id] = { curso, dados, plano, andamento, gerador };
  },
  fixo: '', lido: null, id_: 'cederj',
  get id() {
    if (this.fixo) return this.fixo;
    if (this.lido !== location.hash) { this.lido = location.hash; const id = location.hash.split('/')[1]; this.id_ = this.tem(id) ? id : 'cederj'; }
    return this.id_;
  },
  get curso() { return this.por[this.id].curso; },
  get dados() { return this.por[this.id].dados; },
  get plano() { return this.por[this.id].plano; },
  get andamento() { return this.por[this.id].andamento; },
  get gerador() { return this.por[this.id].gerador; },
  // Faz algo como se o curso "id" estivesse aberto. Só vale para o que é feito na hora (nada de promessas dentro).
  com(id, fazer) { const antes = this.fixo; this.fixo = id; try { return fazer(); } finally { this.fixo = antes; } },
  // O que vai no arquivo de backup e na nuvem: { cederj: {...}, quimfis: {...} }, só os que já foram usados.
  blocos() { return Object.fromEntries(this.usados().map(p => [p.curso.id, p.dados.paraSair()])); },
  // Uma conta somada em todos: Planos.soma('xpEntre', ini, fim).
  soma(medida, ...valores) { return this.lista().reduce((t, p) => t + p.dados[medida](...valores), 0); },
  // ['2 tarefas do Cederj', ...]: o que foi feito em cada curso neste dia, com o ícone de cada um.
  tarefasDoDia(dia) { return this.lista().map(p => [p.curso.icone, p.dados.tarefasDoDia(dia), p.curso.doCurso]).filter(([, n]) => n).map(([ic, n, doCurso]) => [ic, plural(n, `tarefa ${doCurso}`, `tarefas ${doCurso}`)]); },
};
