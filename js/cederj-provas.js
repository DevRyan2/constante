/* =====================================================================
   CEDERJ: provas anteriores, simulados, treino por assunto e resultado
   ---------------------------------------------------------------------
   O site tem o gabarito, a matéria e o assunto de cada questão, mas não tem
   o enunciado: a pessoa lê o PDF (provas/, que já vem no site) e marca aqui, no cartão-resposta.

   Endereços: #/cederj/provas                      a lista e o histórico
              #/cederj/prova/2023.2[/TAREFA]       prova completa, com relógio
              #/cederj/treinoprova/-/TAREFA        só as questões da tarefa
              #/cederj/treinoprova/erros           erros de prova do caderno
              #/cederj/treinoprova/2023-2-q31      um erro do caderno (e os do mesmo assunto)
              #/cederj/resultado/CHAVE[/TAREFA]    o resultado de uma prova completa

   Onde fica cada coisa:
     em andamento -> 'constante:cederj-provas', só neste aparelho. Nunca vai para a cópia nem para a nuvem
     resultado    -> DadosCederj.dados().provas, na gaveta do curso (cópia de segurança e nuvem)
     PDF da pessoa -> só neste navegador (IndexedDB 'constante-cederj-pdf'). Nunca sai daqui
     cada questão -> DadosCederj.dados().ex['2023-2-q31'], como os exercícios: XP uma vez só
   O relógio não conta segundos: guarda a hora em que começou (x.desde) e o tempo
   de antes da última pausa (x.base). Por isso recarregar ou fechar não muda nada.
   A correção fica em js/cederj-correcao.js.

   A tela: o PDF ocupa tudo. O cartão-resposta fica guardado no botão flutuante e abre por cima:
     tela larga ou celular deitado -> gaveta à direita
     celular em pé                 -> folha que sobe de baixo, em meia altura ou quase inteira
   Quem mostra o PDF: no computador, o leitor do próprio navegador. Em tela pequena ou de toque,
   js/cederj-leitor.js (PDF.js). Aberto ou fechado fica lembrado neste aparelho ('constante:cederj-cartao').
   ===================================================================== */

const CHAVE_PROVAS_ABERTAS = 'constante:cederj-provas';
const LETRAS_PROVA = ['A', 'B', 'C', 'D'];
const TELAS_DE_PROVA = ['prova', 'treinoprova'];
const CHAVE_CARTAO_PROVA = 'constante:cederj-cartao';   // { aberta, alta }: o cartão-resposta neste aparelho
const TELA_COM_GAVETA = matchMedia('(min-width: 900px), (orientation: landscape) and (max-height: 500px)');   // igual em css/cederj.css
const TELA_COM_LEITOR = matchMedia('(max-width: 899px), (hover: none) and (pointer: coarse)');
const idDaQuestao = (prova, n) => `${prova.replace('.', '-')}-q${n}`;
// '2023-2-q31' -> { p, q, id }. null: não é questão de prova.
function questaoDeProva(id) {
  const m = /^(\d{4})-(\d)-q(\d{1,2})$/.exec(id || ''), p = m && PlanoCederj.provas[`${m[1]}.${m[2]}`], q = p?.questoes.find(x => x.numero === Number(m[3]));
  return q ? { p, q, id } : null;
}
const ehDeProva = id => /^\d{4}-\d-q\d{1,2}$/.test(id || '');
const nomeDaQuestao = ({ p, q }) => `Prova ${p.id}, questão ${q.numero}, ${CursoCederj.materias[q.materia]}, ${q.assunto}`;

/* ---------- a prova em andamento: só deste aparelho ---------- */

const ProvasAbertas = {
  ler() { try { const x = JSON.parse(localStorage.getItem(CHAVE_PROVAS_ABERTAS) || '{}'); return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; } catch { return {}; } },
  gravar(tudo) {
    try { localStorage.setItem(CHAVE_PROVAS_ABERTAS, JSON.stringify(tudo)); return true; }
    catch (erro) { console.error('Prova em andamento:', erro); Interface.aviso('O navegador não deixou salvar as respostas da prova. Não feche esta página.', 'alerta'); return false; }
  },
  pegar(chave) {
    const x = this.ler()[chave];
    return x && Array.isArray(x.ids) && x.r && typeof x.r === 'object' && Array.isArray(x.rever) && !(x.fim && x.fim !== chaveDia()) ? x : null;   // um treino terminado só fica na tela no mesmo dia
  },
  guardar(chave, x) { return this.gravar({ ...this.ler(), [chave]: x }); },
  tirar(chave) { const tudo = this.ler(); if (chave in tudo) { delete tudo[chave]; this.gravar(tudo); } },
  // Provas completas começadas e não finalizadas.
  completas() { return Object.keys(this.ler()).filter(k => k.startsWith('prova-') && PlanoCederj.provas[k.slice(6)]).map(k => ({ p: PlanoCederj.provas[k.slice(6)], x: this.pegar(k) })).filter(a => a.x); },
};

/* ---------- o PDF ---------- */

// Cada prova já vem no site (provas/, lista em CursoCederj.provasNoSite). A pessoa também pode usar um arquivo dela:
// esse fica só neste navegador (IndexedDB) e aparece no lugar do PDF do site até ela tirar.
const PdfCederj = {
  urls: {}, tentou: {}, site: {},   // urls: os arquivos da pessoa. site: 'abrindo', 'ok' ou 'falhou'
  link(prova) { const h = CursoCederj.provasNoSite[prova]; return h ? `provas/${prova}.pdf?h=${h}` : ''; },
  // Alguns navegadores (quase todos de celular) não mostram PDF dentro da página.
  mostraAqui: () => navigator.pdfViewerEnabled !== false,
  // Deixa o PDF desta prova pronto. O service worker guarda o arquivo ao passar: depois da primeira vez, abre sem internet.
  // Devolve true se algo mudou para a tela.
  async preparar(prova) {
    if (await this.lembrar(prova)) return true;
    if (this.urls[prova] || this.site[prova] || !this.link(prova)) return false;
    this.site[prova] = 'abrindo';
    try {
      const r = await fetch(this.link(prova));
      if (!r.ok || !(await r.blob().then(b => b.slice(0, 1024).text())).includes('%PDF')) throw new Error(`HTTP ${r.status}`);
      this.site[prova] = 'ok';
      navigator.serviceWorker?.ready.then(reg => reg.active?.postMessage({ guardar: [new URL(this.link(prova), location.href).href] })).catch(() => {});   // na primeira visita, o service worker pode ter chegado depois
    } catch (erro) { console.warn('PDF da prova:', erro); this.site[prova] = 'falhou'; }
    return true;
  },
  async usar(modo, fazer) {
    const db = await new Promise((ok, falhou) => { const r = indexedDB.open('constante-cederj-pdf', 1); r.onupgradeneeded = () => r.result.createObjectStore('pdf'); r.onsuccess = () => ok(r.result); r.onerror = () => falhou(r.error); });
    try { return await new Promise((ok, falhou) => { const tr = db.transaction('pdf', modo), p = fazer(tr.objectStore('pdf')); tr.oncomplete = () => ok(p.result); tr.onerror = tr.onabort = () => falhou(tr.error); }); } finally { db.close(); }
  },
  // O que foi carregado antes nesta prova. Devolve true se achou agora.
  async lembrar(prova) {
    if (this.urls[prova] || this.tentou[prova]) return false;
    this.tentou[prova] = true;
    try { const arquivo = await this.usar('readonly', s => s.get(prova)); if (!arquivo) return false; this.mostrar(prova, arquivo); return true; } catch (erro) { console.warn('PDF guardado:', erro); return false; }
  },
  mostrar(prova, arquivo) { if (this.urls[prova]) URL.revokeObjectURL(this.urls[prova]); this.urls[prova] = URL.createObjectURL(arquivo); },
  async carregar(prova, arquivo) {
    const comeco = await arquivo.slice(0, 1024).text().catch(() => '');
    if (!comeco.includes('%PDF')) return false;
    const pdf = arquivo.type === 'application/pdf' ? arquivo : new Blob([arquivo], { type: 'application/pdf' });
    this.mostrar(prova, pdf);
    // Sem espaço para guardar? Ele aparece agora, e da próxima vez volta o do site.
    this.usar('readwrite', s => s.put(pdf, prova)).catch(erro => console.warn('O PDF não ficou guardado:', erro));
    return true;
  },
  tirar(prova) { URL.revokeObjectURL(this.urls[prova]); delete this.urls[prova]; return this.usar('readwrite', s => s.delete(prova)).catch(() => {}); },
};

/* ---------- contas ---------- */

const Provas = {
  relogio: null,

  // O que a tela aberta mostra: { modo, chave, t, ids, titulo, p }. null: endereço que não existe.
  contexto() {
    const { aba, id } = rota(), t = Cederj.tarefaAberta();
    if (aba === 'prova') {
      const p = PlanoCederj.provas[id], s = PlanoCederj.situacao();
      if (!p) return null;
      // Aberta pela lista: a tarefa é a que começou esta prova ou, se o simulado é de hoje, a de hoje.
      const daVez = [t, PlanoCederj.tarefa(ProvasAbertas.pegar(`prova-${id}`)?.tarefa), ...(s.tipo === 'dia' ? PlanoCederj.tarefasDe(PlanoCederj.dias[s.i]) : [])].find(x => x?.tipo === 'simulado' && x.prova === id);
      return { modo: 'completa', chave: `prova-${id}`, t: daVez, p, ids: p.questoes.map(q => idDaQuestao(p.id, q.numero)), titulo: `Prova ${p.id}` };
    }
    if (t?.tipo === 'questoesProva') return { modo: 'treino', chave: `treino-${t.id}`, t, ids: t.questoes.flatMap(g => g.questoes.map(n => idDaQuestao(g.prova, n))), titulo: t.texto };
    if (id === 'erros') return { modo: 'treino', chave: 'treino-erros', ids: this.errosParaHoje(), titulo: 'Erros de prova' };
    const uma = questaoDeProva(id);
    return uma && { modo: 'treino', chave: `treino-${id}`, titulo: `Prova ${uma.p.id}: ${uma.q.assunto}`,
      ids: uma.p.questoes.filter(q => q.numero === uma.q.numero || q.materia === uma.q.materia && q.assunto === uma.q.assunto && Caderno.questaoAberta(idDaQuestao(uma.p.id, q.numero))).map(q => idDaQuestao(uma.p.id, q.numero)) };
  },
  // Os erros de prova do caderno que já podem voltar, juntos por prova (um PDF de cada vez).
  errosParaHoje() { return Caderno.questoesParaHoje().map(i => i.chave.split('|')[2]).filter(questaoDeProva).sort((a, b) => a.localeCompare(b, 'pt', { numeric: true })); },
  errosAbertos() { return Caderno.questoesAbertas().map(i => i.chave.split('|')[2]).filter(ehDeProva); },
  nova(c) { return { modo: c.modo, tarefa: c.t?.id || '', ids: c.ids, ini: Date.now(), base: 0, desde: Date.now(), r: {}, rever: [], q: c.ids[0] }; },
  // A sessão aberta. Prova completa só existe depois de "Começar"; treino existe desde a primeira marcação.
  sessao(c) { return ProvasAbertas.pegar(c.chave) || (c.modo === 'treino' && c.ids.length ? this.nova(c) : null); },
  tempo: (x, agora = Date.now()) => Math.max(0, x.base + (x.desde ? Math.max(0, agora - x.desde) : 0)),
  resta: x => CursoCederj.regras.duracaoMin * 60000 - Provas.tempo(x),

  // Um resultado guardado -> a correção inteira.
  notaRedacao(red) { const { criteriosRedacao: l } = CursoCederj; return !red ? null : red.curta ? 0 : l.every(k => Number.isFinite(red[k.id])) ? l.reduce((s, k) => s + red[k.id], 0) : null; },
  corrigir(res) { return CorrecaoCederj.corrigirProva(PlanoCederj.provas[res.p], res.r, CursoCederj.regras, this.notaRedacao(res.red)); },
  feitas() { return Object.entries(DadosCederj.dados().provas).filter(([, r]) => PlanoCederj.provas[r.p]).map(([chave, r]) => ({ chave, ...r, nota: this.corrigir(r) })).sort((a, b) => a.em - b.em); },
  // Para as conquistas do curso (RegrasCederj, js/cederj-dados.js).
  medidas() { const l = this.feitas(); return { simulados: l.length, objetiva: Math.max(0, ...l.map(x => x.nota.objetiva)), total: Math.max(0, ...l.map(x => x.nota.total || 0)) }; },
  // O que não valeu ponto, em qualquer modo: [{ p, q, id, marcada }]
  erradas: (ids, resposta) => ids.map(questaoDeProva).filter(Boolean).map(x => ({ ...x, marcada: resposta(x) || '' })).filter(x => !x.q.anulada && x.marcada !== x.q.correta),

  /* ---------- finalizar ---------- */

  // Cada resposta entra no registro da questão: XP na primeira vez que acerta, e o acerto conta no caderno.
  // Errou de novo uma que já está no caderno: a conta dos 2 dias recomeça. As outras só entram se a pessoa mandar.
  // O acerto só conta para sair do caderno no treino, com o PDF aberto.
  registrar(ids, resposta, treino) {
    for (const x of ids.map(questaoDeProva).filter(Boolean)) {
      const letra = resposta(x);
      if (!letra || x.q.anulada) continue;
      const certa = letra === x.q.correta;
      DadosCederj.registrar(x.id, letra, certa);
      if (certa) { if (treino) Caderno.acertouQuestao(x.id); } else if (Caderno.questaoAberta(x.id)) Caderno.errouQuestao(x.id, 'errei');
    }
  },
  async finalizar() {
    const c = this.contexto(), x = c && this.sessao(c);
    if (!x || x.fim) return;
    const num = id => questaoDeProva(id).q.numero, brancos = x.ids.filter(id => !x.r[id]), rever = x.rever.filter(id => x.ids.includes(id));
    const quais = brancos.length && brancos.length <= 12 && new Set(x.ids.map(id => questaoDeProva(id).p.id)).size === 1 ? ` (${brancos.map(num).join(', ')})` : '';
    const texto = `${brancos.length ? `${plural(brancos.length, 'questão está', 'questões estão')} em branco${quais}.` : 'Nenhuma questão em branco.'}${rever.length ? ` ${plural(rever.length, 'marcada', 'marcadas')} para rever.` : ''} Depois de finalizar, as respostas não mudam.`;
    if (!await Interface.confirmar(c.modo === 'completa' ? 'Finalizar a prova?' : 'Finalizar o treino?', texto, 'Finalizar')) return;
    this.encerrar(c);
  },
  encerrar(c) {
    const x = this.sessao(c);   // relê: outra aba pode ter finalizado enquanto a pergunta estava aberta
    if (!x || x.fim) return;
    const em = Date.now();
    let destino = '';
    if (c.modo === 'completa') {
      const chave = `${c.p.id.replace('.', '-')}_${em}`;
      DadosCederj.dados().provas[chave] = { p: c.p.id, ini: x.ini, em, seg: Math.round(this.tempo(x, em) / 1000), r: Object.fromEntries(Object.entries(x.r).map(([id, l]) => [questaoDeProva(id).q.numero, l])) };
      DadosCederj.salvar();
      if (!(localStorage.getItem(CHAVE_CEDERJ) || '').includes(chave)) { delete DadosCederj.dados().provas[chave]; return; }   // não gravou (sem espaço): a prova continua aberta, com as respostas
      ProvasAbertas.tirar(c.chave);
      this.registrar(x.ids, q => x.r[q.id]);
      DadosCederj.salvar();
      destino = Cederj.base('resultado', chave, c.t?.id);
    } else {
      this.registrar(x.ids, q => x.r[q.id], true);
      DadosCederj.salvar();
      ProvasAbertas.guardar(c.chave, { ...x, fim: chaveDia(), desde: 0 });
    }
    if (c.t) Cederj.concluir(c.t.id);
    const eventos = Progresso.verificar();
    sugerirAssunto();
    if (destino) location.replace(destino); else { UI.provaFiltro = null; desenhar(); $('.cj-corpo')?.scrollTo(0, 0); $('.cj-cartao h2')?.focus(); }   // voltar do resultado não cai na prova já finalizada
    if (eventos.length) Interface.comemorar(eventos);
  },
  // Manda as erradas para o Caderno de erros, como referência (o enunciado está no PDF).
  mandarAoCaderno(lista) { for (const x of lista) if (!Caderno.questaoAberta(x.id)) Caderno.errouQuestao(x.id, x.marcada ? 'errei' : 'branco'); },

  /* ---------- a tela aberta ---------- */

  // Redesenhar a página inteira recarregaria o PDF. Por isso, na prova, só o cartão muda.
  // Sem nenhuma questão para fazer não há PDF: a página é comum.
  noLugar() { if (!TELAS_DE_PROVA.includes(rota().aba) || !$('.cj-prova-tela')) return false; const c = this.contexto(); return Boolean(c && (c.modo === 'completa' || this.sessao(c))); },
  atualizar() {
    const c = this.contexto(), foco = document.activeElement, d = foco?.closest('.cj-prova-tela, .cj-barra') ? foco.dataset : {}, titulo = foco?.matches('.cj-cartao h2');
    $('.cj-barra').outerHTML = barraDaProva(c);
    $('.cj-faixa').outerHTML = faixaDaProva(c, this.sessao(c));
    this.redesenharCartao();
    this.aplicarGaveta();
    this.atualizarPdf();
    const alvo = titulo ? $('.cj-cartao h2') : d.q ? $('.cj-linha.atual') : d.acao && $$(`[data-acao="${d.acao}"]${d.id ? `[data-id="${CSS.escape(d.id)}"]` : ''}`).find(e => e.offsetParent);
    alvo?.focus({ preventScroll: true });
    this.ligarRelogio();
  },
  montar() {
    if (this.noLugar()) { this.ligarRelogio(); this.atualizarPdf(); this.mostrarAtual(); } else if (LeitorPdf.lugar) LeitorPdf.fechar();
  },
  sair() { clearInterval(this.relogio); this.relogio = null; LeitorPdf.fechar(); Object.assign(UI, { provaPdf: '', provaGaveta: null, provaFiltro: null }); },
  ligarRelogio() { clearInterval(this.relogio); this.relogio = $('.cj-tempo') ? setInterval(() => this.tick(), 1000) : null; },
  tick() {
    const c = this.contexto(), x = c && ProvasAbertas.pegar(c.chave), faixa = $('.cj-faixa');
    if (!x || !faixa) return;
    const texto = textoDoTempo(x), aviso = recadoDaFaixa(c, x);
    for (const tempo of $$('.cj-tempo, .cj-tempo-mini')) if (tempo.textContent !== texto) tempo.textContent = texto;
    if (faixa.textContent.trim() !== aviso) faixa.outerHTML = faixaDaProva(c, x);
  },

  /* ---------- o cartão-resposta: aberto, fechado e a altura no celular ---------- */

  preferencia() { try { const g = JSON.parse(localStorage.getItem(CHAVE_CARTAO_PROVA) || '{}') || {}; return { aberta: g.aberta === true, alta: g.alta === true }; } catch { return { aberta: false, alta: false }; } },
  // Respondendo: vale o que a pessoa deixou neste aparelho. Antes de começar, em pausa e no resultado, o cartão já vem aberto.
  gaveta() {
    const c = this.contexto(), x = c && this.sessao(c), fase = !x ? 'comeco' : x.fim ? 'resultado' : 'respondendo';
    if (fase === 'respondendo') return { fase, ...this.preferencia() };
    return UI.provaGaveta?.fase === fase ? UI.provaGaveta : { fase, aberta: true, alta: fase === 'resultado' };
  },
  mudarGaveta(novo) {
    const antes = this.gaveta(), agora = { ...antes, ...novo };
    if (agora.fase !== 'respondendo') UI.provaGaveta = agora;
    else try { localStorage.setItem(CHAVE_CARTAO_PROVA, JSON.stringify({ aberta: agora.aberta, alta: agora.alta })); } catch { /* sem espaço: só não lembra */ }
    this.aplicarGaveta(agora);
    if (agora.aberta === antes.aberta) return;
    if (agora.aberta) { this.mostrarAtual(); ($('.cj-linha.atual') || $('.cj-cartao h2'))?.focus({ preventScroll: true }); } else $('.cj-flutuante').focus({ preventScroll: true });
  },
  aplicarGaveta(g = this.gaveta()) {
    const tela = $('.cj-prova-tela'), gaveta = $('.cj-gaveta'), c = this.contexto();
    tela.classList.toggle('aberta', g.aberta); tela.classList.toggle('alta', g.alta);
    gaveta.inert = !g.aberta;
    $('.cj-alca', gaveta)?.setAttribute('aria-label', g.alta ? 'Diminuir o cartão' : 'Aumentar o cartão');
    const botao = $('.cj-flutuante');
    botao.setAttribute('aria-expanded', g.aberta); botao.innerHTML = dentroDoFlutuante(c, this.sessao(c), g.aberta);
  },
  // Desenha o cartão de novo, sem mexer na rolagem.
  redesenharCartao() {
    const c = this.contexto(), topo = $('.cj-corpo')?.scrollTop || 0;
    $('.cj-cartao').innerHTML = cartaoDaProva(c);
    $('.cj-corpo').scrollTop = topo;
    this.mostrarAtual();
  },
  // Rola só o cartão, nunca a página, até a questão atual aparecer.
  mostrarAtual() {
    const corpo = $('.cj-corpo'), linha = $('.cj-linha.atual');
    if (!corpo || !linha) return;
    const c = corpo.getBoundingClientRect(), l = linha.getBoundingClientRect(), folga = 6;
    if (l.top < c.top + folga) corpo.scrollTop -= c.top + folga - l.top; else if (l.bottom > c.bottom - folga) corpo.scrollTop += Math.min(l.bottom - c.bottom + folga, l.top - c.top - folga);
  },
  // Arrastar pela alça ou pelo topo (celular): meia altura, quase inteira ou fechar.
  arrastar(e) {
    const topo = e.target.closest?.('.cj-alca, .cj-cartao-topo'), gaveta = $('.cj-gaveta');
    if (!topo || !gaveta || TELA_COM_GAVETA.matches || e.button) return;
    const y0 = e.clientY, altura = gaveta.offsetHeight, max = gaveta.parentElement.clientHeight;
    let andou = false, y = y0, quando = e.timeStamp, ritmo = 0;
    const mover = m => {
      if (m.pointerId !== e.pointerId) return;
      if (!andou && Math.abs(m.clientY - y0) < 6) return;
      andou = true;
      ritmo = (m.clientY - y) / Math.max(1, m.timeStamp - quando); y = m.clientY; quando = m.timeStamp;
      gaveta.classList.add('arrastando'); gaveta.style.height = `${limitar(altura - (y - y0), 60, max)}px`;
    };
    const soltar = m => {
      if (m.pointerId !== e.pointerId) return;
      removeEventListener('pointermove', mover); removeEventListener('pointerup', soltar); removeEventListener('pointercancel', soltar);
      if (!andou) return;
      const fim = gaveta.offsetHeight, { alta } = this.gaveta();
      gaveta.classList.remove('arrastando'); gaveta.style.height = '';
      const meia = Math.max(innerHeight * .48, 330);   // --cj-meia em css/cederj.css
      if (ritmo > .5) this.mudarGaveta(alta && fim > meia ? { alta: false } : { aberta: false });
      else if (ritmo < -.5) this.mudarGaveta({ alta: true });
      else this.mudarGaveta(fim < meia * .65 ? { aberta: false } : { alta: fim > (meia + max) / 2 });
      const semClique = c => { c.stopPropagation(); c.preventDefault(); };   // o clique que vem depois de arrastar não conta
      addEventListener('click', semClique, true); setTimeout(() => removeEventListener('click', semClique, true), 60);
    };
    addEventListener('pointermove', mover); addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
  },

  /* ---------- marcar ---------- */

  // Muda a sessão salva e redesenha o cartão. fazer(x) devolve false para não mudar nada.
  mudar(fazer, { focar = '' } = {}) {
    const c = this.contexto(), x = c && this.sessao(c);
    if (!x || x.fim || !x.desde) return;   // em pausa, nada muda
    const antes = x.q;
    if (fazer(x) === false) return;
    ProvasAbertas.guardar(c.chave, x);
    if (UI.provaFiltro && !UI.provaFiltro.ids.includes(x.q)) UI.provaFiltro = null;
    this.redesenharCartao();
    const g = this.gaveta();
    this.aplicarGaveta(g);
    if (g.aberta) ($$('.cj-cartao button').find(b => focar && !b.disabled && `${b.dataset.acao}|${b.dataset.id}` === focar) || $('.cj-linha.atual'))?.focus({ preventScroll: true });
    if (questaoDeProva(antes).p !== questaoDeProva(x.q).p) { UI.provaPdf = ''; this.atualizarPdf(); }   // o PDF segue a questão
  },
  marcar(id, letra, focar) { this.mudar(x => { x.q = id; if (letra) x.r[id] = letra; else delete x.r[id]; }, { focar }); },
  rever(id, focar) { this.mudar(x => { x.q = id; x.rever = x.rever.includes(id) ? x.rever.filter(i => i !== id) : [...x.rever, id]; }, { focar }); },
  // As setas andam pela prova inteira, ou só pelo que o filtro mostra.
  andar(passo) { this.mudar(x => { const l = UI.provaFiltro?.ids || x.ids, i = limitar(l.indexOf(x.q) + passo, 0, l.length - 1); if (l[i] === x.q) return document.activeElement?.closest('.cj-linha') ? false : undefined; x.q = l[i]; }); },
  // Mostra uma matéria (a primeira em branco dela, ou a primeira questão).
  verGrupo(chave) { UI.provaFiltro = null; this.mudar(x => { const g = gruposDaProva(x).find(y => y.chave === chave); if (!g) return false; if (!g.lista.some(y => y.id === x.q)) x.q = (g.lista.find(y => !x.r[y.id]) || g.lista[0]).id; }, { focar: `cederjProvaMateria|${chave}` }); $('.cj-corpo').scrollTop = 0; },
  // "Rever" e "Em branco": a lista fica como estava ao ligar o filtro, para a linha não sumir ao marcar.
  filtrar(tipo) {
    const c = this.contexto(), x = this.sessao(c), ids = x.ids.filter(id => tipo === 'rever' ? x.rever.includes(id) : !x.r[id]);
    UI.provaFiltro = UI.provaFiltro?.tipo === tipo || !ids.length ? null : { tipo, ids };
    this.mudar(y => { if (UI.provaFiltro && !ids.includes(y.q)) y.q = ids[0]; }, { focar: `cederjProvaFiltro|${tipo}` });
    if (UI.provaFiltro) $('.cj-corpo').scrollTop = 0;
  },
  // Com o cartão aberto, C marca a letra C; fechado, C abre. Esc sempre fecha.
  tecla(e) {
    const tecla = e.key.toLowerCase(), c = this.contexto(), x = c && this.sessao(c);
    if (!this.noLugar()) return false;
    const { aberta, fase } = this.gaveta(), respondendo = fase === 'respondendo' && Boolean(x.desde);
    const fazer = f => { e.preventDefault(); f(); return true; };
    if (tecla === 'escape') return aberta && fazer(() => this.mudarGaveta({ aberta: false }));
    if (tecla === 'c' && !(aberta && respondendo)) return fazer(() => this.mudarGaveta({ aberta: !aberta }));
    if (!aberta || !respondendo) return false;
    const passo = { arrowdown: 1, arrowright: 1, arrowup: -1, arrowleft: -1 }[tecla], letra = LETRAS_PROVA.includes(tecla.toUpperCase()) ? tecla.toUpperCase() : '';
    if (passo) return e.target.closest?.('.leitor-rolagem') ? false : fazer(() => this.andar(passo));   // no PDF, as setas rolam a página
    if (letra) return fazer(() => this.marcar(x.q, letra));
    if (tecla === 'backspace' || tecla === 'delete') return fazer(() => this.marcar(x.q, ''));
    return tecla === 'r' && fazer(() => this.rever(x.q));
  },

  /* ---------- o PDF ---------- */

  // As provas desta tela e a que está aberta: a da questão atual, ou a escolhida no resultado do treino.
  doPdf(c = this.contexto()) {
    const x = c && this.sessao(c), todas = [...new Set((x?.ids || c?.ids || []).map(id => questaoDeProva(id)?.p.id).filter(Boolean))];
    return { todas, atual: todas.includes(UI.provaPdf) ? UI.provaPdf : questaoDeProva(x?.q)?.p.id || todas[0] || '' };
  },
  // 'nativo': o leitor do navegador. 'leitor': o de dentro da página. '': nenhum dos dois serve.
  semLeitor: false,   // o PDF.js falhou nesta visita
  modoDoPdf() { return !this.semLeitor && (TELA_COM_LEITOR.matches || !PdfCederj.mostraAqui()) ? 'leitor' : PdfCederj.mostraAqui() ? 'nativo' : ''; },
  atualizarPdf() {
    const lugar = $('.cj-pdf'), { todas, atual } = this.doPdf();
    if (!lugar || !atual) return;
    const seu = PdfCederj.urls[atual], fonte = seu || (PdfCederj.site[atual] === 'ok' ? PdfCederj.link(atual) : ''), modo = this.modoDoPdf(), estado = `${atual}|${fonte || PdfCederj.site[atual] || ''}|${modo}`;
    if (lugar.dataset.estado !== estado) {
      LeitorPdf.fechar();
      lugar.dataset.estado = estado;
      lugar.innerHTML = pdfDaProva(PlanoCederj.provas[atual], fonte, modo);
      const dentro = $('.cj-leitor', lugar);
      if (dentro) LeitorPdf.abrir(dentro, fonte, seu ? `${atual}*` : atual).catch(erro => {
        if (lugar.dataset.estado !== estado) return;   // já trocou de PDF
        console.warn('Leitor de PDF:', erro);
        this.semLeitor = true; this.atualizarPdf(); this.semLeitor = false;   // só para este PDF: o próximo tenta de novo
        lugar.dataset.estado = estado;
      });
    }
    PdfCederj.preparar(atual).then(mudou => { if (mudou && this.noLugar()) this.atualizarPdf(); });
  },
  escolherPdf(prova) {
    const campo = document.createElement('input');
    campo.type = 'file'; campo.accept = 'application/pdf,.pdf';
    campo.onchange = () => campo.files[0] && this.usarPdf(prova, campo.files[0]);
    campo.click();
  },
  async usarPdf(prova, arquivo) {
    const deu = await PdfCederj.carregar(prova, arquivo), recado = $('.cj-pdf-recado');
    if (recado) { recado.textContent = deu ? '' : 'Este arquivo não é um PDF. Escolha outro.'; recado.hidden = deu; }
    if (deu) this.atualizarPdf();
  },
};

/* ---------- peças ---------- */

const textoDoTempo = x => { const r = Provas.resta(x) / 1000; return r > 0 ? minuto(Math.ceil(r)) : `+${minuto(-r)}`; };
const avisoDoTempo = x => { const m = Provas.resta(x) / 60000; return m <= 0 ? 'As 3 horas acabaram. Se quiser, termine o que falta e finalize.' : m <= 10 ? 'Faltam menos de 10 minutos.' : m <= 30 ? 'Faltam menos de 30 minutos.' : ''; };
// O PDF que já está no site, em outra aba. Se as cópias saírem do site, o link oficial fica no lugar.
const linkDaProva = (p, classe = 'botao', texto = 'Abrir a prova (PDF)') => { const daqui = PdfCederj.link(p.id); return `<a class="${classe}" href="${esc(daqui || p.pdfProva)}" target="_blank" rel="noopener">${icone('externo')}${daqui ? texto : 'Abrir prova oficial'}</a>`; };
const fonteDaProva = () => `<p class="miudo">Fonte: <a class="link" href="${CursoCederj.fonteDasProvas}" target="_blank" rel="noopener">Prova oficial do Cecierj/Consórcio Cederj</a></p>`;

// A barra fina de cima: voltar, nome, relógio, pausar e "mais". O resto fica no menu, para sobrar tela para o PDF.
function barraDaProva(c) {
  const x = Provas.sessao(c), voltar = c.t ? Cederj.voltar(c.t) : Cederj.base('provas'), completa = c.modo === 'completa', anda = x?.desde;
  return `<header class="cj-barra"><a class="botao-icone" href="${esc(voltar)}" aria-label="Voltar">${icone('voltar')}</a>
    <h1>${completa ? `<span>Prova </span>${c.p.id}` : esc(c.titulo)}</h1>
    ${chipDoPomodoro({ sempre: !completa })}
    ${completa && x ? `<time class="cj-tempo" aria-label="Tempo que falta">${textoDoTempo(x)}</time>
    <button class="botao pequeno cj-pausar ${anda ? '' : 'principal'}" data-acao="cederjProvaPausar">${icone(anda ? 'pausar' : 'iniciar')}<span>${anda ? 'Pausar' : 'Continuar'}</span></button>` : ''}
    <button class="botao-icone" data-acao="cederjProvaMais" aria-label="Mais opções da prova" aria-haspopup="dialog" aria-expanded="false">${icone('mais3')}</button></header>`;
}
const recadoDaFaixa = (c, x) => c.modo !== 'completa' || !x ? '' : !x.desde ? 'Prova em pausa. O relógio está parado.' : avisoDoTempo(x);
const faixaDaProva = (c, x, aviso = recadoDaFaixa(c, x)) => `<p class="cj-faixa" role="status" ${aviso ? '' : 'hidden'}>${aviso ? `${icone(x.desde ? 'relogio' : 'pausar')}<span>${aviso}</span>` : ''}</p>`;
// O menu "mais": tudo o que quase ninguém precisa.
function menuDaProva(c) {
  const x = Provas.sessao(c), p = PlanoCederj.provas[Provas.doPdf(c).atual], seu = PdfCederj.urls[p.id], doSite = PdfCederj.link(p.id), aberto = seu || doSite;
  const fora = (href, ic, nome) => `<a class="folha-item" href="${esc(href)}" target="_blank" rel="noopener">${icone(ic)}<span>${nome}</span></a>`;
  return `<nav aria-label="Opções da prova">${x?.desde && !x.fim ? itemFolha(c.modo === 'completa' ? 'Finalizar a prova' : 'Finalizar e ver o resultado', 'certo', { acao: 'cederjProvaFinalizar' }) + '<hr>' : ''}
    ${aberto ? fora(aberto, 'externo', `Abrir o PDF da prova ${p.id} em outra aba`) : ''}
    ${fora(p.pdfProva, 'externo', 'Abrir prova oficial no Cecierj')}
    ${itemFolha('Usar outro PDF do meu computador', 'enviar', { acao: 'cederjProvaPdf', id: p.id })}
    ${seu ? itemFolha(doSite ? 'Voltar ao PDF do site' : 'Tirar o PDF', 'desfazer', { acao: 'cederjProvaTirarPdf', id: p.id }) : ''}
    ${fora(CursoCederj.fonteDasProvas, 'livro', 'Fonte: Cecierj/Consórcio Cederj')}
    ${c.modo === 'completa' && x?.desde ? '<hr>' + itemFolha('Descartar esta prova', 'lixo', { acao: 'cederjProvaDescartar' }) : ''}</nav>
    <p class="miudo cj-menu-nota">Um PDF seu fica só neste navegador. Não vai na cópia de segurança nem na nuvem.</p>`;
}

const quantasMarcadas = (x, ids = x.ids) => ids.filter(id => x.r[id]).length;
// O botão flutuante. O tempo dele é um atalho para os olhos: quem usa leitor de tela tem o da barra.
function dentroDoFlutuante(c, x, aberta) {
  const texto = !x || x.fim ? (aberta ? 'Fechar' : x ? 'Resultado' : 'Começar a prova') : `Cartão · ${quantasMarcadas(x)}/${x.ids.length}<span class="so-leitor"> marcadas, cartão-resposta</span>`;
  return `${icone(aberta ? 'fechar' : 'caderno')}<span>${texto}</span>${c.modo === 'completa' && x ? `<time class="cj-tempo-mini" aria-hidden="true">${textoDoTempo(x)}</time>` : ''}`;
}

// As questões separadas por matéria, na ordem da prova. No treino, também por prova.
function gruposDaProva(x) {
  const grupos = new Map();
  for (const y of x.ids.map(questaoDeProva).filter(Boolean)) { const chave = `${y.p.id}|${y.q.materia}`; if (!grupos.has(chave)) grupos.set(chave, { chave, p: y.p, nome: CursoCederj.materias[y.q.materia], lista: [] }); grupos.get(chave).lista.push(y); }
  return [...grupos.values()];
}
// Uma questão, uma linha. Tocar de novo na letra marcada limpa.
function linhaDaProva({ q, id }, x) {
  const r = x.r[id], rever = x.rever.includes(id), atual = x.q === id, tab = atual ? 0 : -1;
  return `<li class="cj-linha ${atual ? 'atual' : ''}" data-q="${id}" tabindex="${tab}" role="group" ${atual ? 'aria-current="true"' : ''} aria-label="Questão ${q.numero}, ${r ? `marcada ${r}` : 'em branco'}${rever ? ', para rever' : ''}">
    <span class="cj-num">${q.numero}</span>
    ${LETRAS_PROVA.map(l => `<button class="cj-letra" data-acao="cederjProvaMarcar" data-id="${id}|${l}" aria-pressed="${r === l}" aria-label="Questão ${q.numero}, letra ${l}" tabindex="${tab}">${l}</button>`).join('')}
    <button class="cj-mini" data-acao="cederjProvaRever" data-id="${id}" aria-pressed="${rever}" aria-label="Marcar a questão ${q.numero} para rever" data-dica="Marcar para rever (R)" tabindex="${tab}">${icone('bandeira')}</button></li>`;
}
// O miolo da gaveta: topo (nome, filtros e fechar), corpo que rola e rodapé fixo.
function cartaoDaProva(c) {
  const x = Provas.sessao(c), fechar = `<button class="botao-icone" data-acao="cederjProvaCartao" aria-label="Fechar o cartão-resposta">${icone('fechar')}</button>`;
  const partes = (titulo, corpo, pe = '', filtros = '') => `<div class="cj-cartao-topo"><h2 tabindex="-1">${titulo}</h2>${filtros}${fechar}</div><div class="cj-corpo">${corpo}</div>${pe ? `<div class="cj-prova-fim">${pe}</div>` : ''}`;
  if (!x) return partes(`Prova ${c.p.id}`, comecoDaProva(c), `<button class="botao principal" data-acao="cederjProvaComecar">${icone('iniciar')}Começar a prova</button>`);
  if (x.fim) return partes('Resultado', resultadoDoTreino(c, x));
  if (!x.desde) return partes('Prova em pausa', `<p class="suave">O relógio está parado em <b>${textoDoTempo(x)}</b>. Suas respostas estão guardadas.</p>`, `<button class="botao principal" data-acao="cederjProvaPausar">${icone('iniciar')}Continuar</button>`);
  const grupos = gruposDaProva(x), varias = new Set(grupos.map(g => g.p)).size > 1, filtro = UI.provaFiltro, vistos = filtro ? grupos.map(g => ({ ...g, lista: g.lista.filter(y => filtro.ids.includes(y.id)) })).filter(g => g.lista.length) : grupos.filter(g => g.lista.some(y => y.id === x.q)), nome = g => `${varias ? `Prova ${g.p.id}: ` : ''}${g.nome}`;
  const botaoFiltro = (tipo, ic, texto, dica, n) => `<button class="cj-filtro" data-acao="cederjProvaFiltro" data-id="${tipo}" aria-pressed="${filtro?.tipo === tipo}" aria-label="${dica}: ${n}" ${n || filtro?.tipo === tipo ? '' : 'disabled'}>${ic ? icone(ic) : ''}<span>${texto}</span><b>${n}</b></button>`;
  const seguinte = !filtro && grupos[grupos.indexOf(vistos[0]) + 1];
  return partes('<span class="so-leitor">Cartão-resposta</span>', `
      ${grupos.length > 1 ? `<div class="cj-materias" role="group" aria-label="Matérias">${grupos.map(g => { const n = quantasMarcadas(x, g.lista.map(y => y.id)); return `<button data-acao="cederjProvaMateria" data-id="${g.chave}" aria-pressed="${!filtro && g === vistos[0]}" aria-label="${esc(nome(g))}, ${n} de ${g.lista.length} marcadas" class="${n === g.lista.length ? 'cheia' : ''}">${varias ? `<small>${g.p.id}</small>` : ''}<span>${esc(g.nome)}</span><b>${n}/${g.lista.length}</b></button>`; }).join('')}</div>` : ''}
      ${vistos.map(g => `<section aria-label="${esc(nome(g))}"><h3>${esc(nome(g))}</h3><ul class="cj-linhas">${g.lista.map(y => linhaDaProva(y, x)).join('')}</ul></section>`).join('')}
      ${seguinte ? `<button class="link cj-seguinte" data-acao="cederjProvaMateria" data-id="${seguinte.chave}">Ir para ${esc(nome(seguinte))}${icone('abrir')}</button>` : ''}
      <ul class="miudo cj-teclas" aria-label="Teclado">${[['↑ ↓', 'mudar de questão'], ['A a D', 'marcar'], ['R', 'rever depois'], ['Esc', 'fechar'], ['C', 'abrir']].map(([tecla, faz]) => `<li><kbd>${tecla}</kbd>${faz}</li>`).join('')}</ul>`,
    `<button class="botao principal" data-acao="cederjProvaFinalizar">${icone('certo')}${c.modo === 'completa' ? 'Finalizar a prova' : 'Finalizar e ver o resultado'}</button>`,
    `<div class="cj-filtros" role="group" aria-label="Mostrar">${botaoFiltro('rever', 'bandeira', 'Rever', 'Só as marcadas para rever', x.rever.length)}${botaoFiltro('branco', '', 'Em branco', 'Só as em branco', x.ids.length - quantasMarcadas(x))}</div>`);
}
const semanaDoPlano = () => { const s = PlanoCederj.situacao(); return s.tipo === 'antes' ? 0 : Math.floor((s.tipo === 'atrasado' ? s.de : s.i) / 7) + 1; };
const guardarPara = p => p.uso === 'simulado' && semanaDoPlano() < p.semanaSimulado ? p.semanaSimulado : 0;
function comecoDaProva({ p, t }) {
  const espera = !t && guardarPara(p), ultima = Provas.feitas().filter(f => f.p === p.id).at(-1);
  return `<div class="cj-comeco">
    ${espera ? `<p class="recado">${icone('agenda')}<span>Guarde para a semana ${espera}: esta prova é um simulado do seu plano. Se quiser, dá para fazer agora.</span></p>` : ''}
    <ul class="lista-pontos"><li>45 questões e 3 horas. O relógio dá para pausar.</li><li>Leia no PDF e marque no cartão-resposta, pelo botão no canto da tela. Tudo salva sozinho.</li>${p.metaObjetiva ? `<li>Meta na parte objetiva: ${p.metaObjetiva} de ${CursoCederj.regras.maxObjetiva}.</li>` : ''}<li>Tema da redação: ${esc(p.temaRedacao)}</li></ul>
    ${ultima ? `<p class="miudo">Você já fez esta prova em ${dataCurta(chaveDia(new Date(ultima.em)))}: ${decimal(ultima.nota.objetiva)} pontos. <a class="link" href="${Cederj.base('resultado', ultima.chave)}">Ver o resultado</a></p>` : ''}</div>`;
}
// O PDF, ou o motivo de ele não estar aqui.
function pdfDaProva(p, fonte, modo) {
  const recado = (ic, texto, botoes) => `<div class="cj-pdf-vazio" role="status">${icone(ic)}<p>${texto}</p>${botoes ? `<div class="acoes">${botoes}</div>` : ''}</div>`;
  if (fonte) return modo === 'leitor' ? '<div class="cj-leitor"></div>' : modo ? `<iframe src="${fonte}#navpanes=0" title="PDF da prova ${p.id}"></iframe>` : recado('nota', 'Não deu para mostrar o PDF aqui dentro.', `<a class="botao" href="${fonte}" target="_blank" rel="noopener">${icone('externo')}Abrir a prova (PDF)</a>`);
  if (!PdfCederj.link(p.id)) return recado('nota', 'Abra a prova oficial, baixe o PDF e carregue aqui.', `${linkDaProva(p)}<button class="botao" data-acao="cederjProvaPdf" data-id="${p.id}">${icone('enviar')}Carregar PDF do meu computador</button>`);
  return PdfCederj.site[p.id] !== 'falhou' ? recado('nota', 'Abrindo a prova…') : recado('alerta', 'O PDF não abriu agora. Confira a internet: depois da primeira vez, ele abre sem ela.', `${linkDaProva(p)}<button class="botao" data-acao="cederjProvaTentarPdf" data-id="${p.id}">${icone('trocar')}Tentar de novo</button>`);
}

/* ---------- resultado ---------- */

// Só as erradas: a sua resposta, a certa e as aulas para rever.
const linksDasAulas = ids => ids.map(id => PlanoCederj.porAula[id]).filter(Boolean).map(a => `<a class="link" href="${Cederj.base('aula', a.id)}">${esc(a.titulo)}</a>`).join(' · ');
function erradasHtml(lista, chave, comProva = false) {
  if (!lista.length) return `<section class="cartao"><h2>Questões erradas</h2><p>${icone('certo', 'ic-linha')}Nenhuma. Acertou tudo.</p></section>`;
  return `<section class="cartao cj-erradas"><div class="titulo-secao"><h2>Questões erradas</h2><span class="suave">${lista.length}</span></div>
    <div class="cj-ao-caderno">${botaoDoCaderno(lista, chave)}</div>
    <ol class="cj-gabarito">${lista.map(x => `<li class="errada"><p><strong>${comProva ? `Prova ${x.p.id}, questão` : 'Questão'} ${x.q.numero}</strong> · ${esc(CursoCederj.materias[x.q.materia])} · ${esc(x.q.assunto)}</p><p>${icone('fechar', 'ic-linha')}${x.marcada ? `Você marcou ${x.marcada}` : 'Sem resposta'}. Certa: <b>${x.q.correta}</b></p>${x.q.aulasParaRevisar.length ? `<p class="suave">Rever: ${linksDasAulas(x.q.aulasParaRevisar)}</p>` : ''}</li>`).join('')}</ol></section>`;
}
const jaFoiAoCaderno = chave => Boolean(DadosCederj.dados().provas[chave]?.cad || ProvasAbertas.pegar(chave)?.cad);
function botaoDoCaderno(lista, chave) {
  const faltam = jaFoiAoCaderno(chave) ? [] : lista.filter(x => !Caderno.questaoAberta(x.id));
  return `${faltam.length ? `<button class="botao" data-acao="cederjProvaCaderno" data-id="${esc(chave)}">${icone('caderno')}${faltam.length === 1 ? 'Mandar 1 errada' : `Mandar ${faltam.length} erradas`} ao Caderno de erros</button>` : `<p>${icone('certo', 'ic-linha')}No seu Caderno de erros. <a class="link" href="#/caderno">Ver o caderno</a></p>`}
    <p class="miudo">Para sair do caderno: abra o PDF de novo e acerte a questão em 2 dias diferentes.</p>`;
}
function resultadoDoTreino(c, x) {
  const provas = [...new Set(x.ids.map(id => questaoDeProva(id)?.p).filter(Boolean))], numeros = p => x.ids.map(questaoDeProva).filter(y => y?.p === p).map(y => y.q.numero);
  const partes = provas.map(p => ({ p, ...CorrecaoCederj.corrigirTreino(p, numeros(p), Object.fromEntries(numeros(p).map(n => [n, x.r[idDaQuestao(p.id, n)]]))) })), certas = partes.reduce((s, y) => s + y.acertos, 0), total = partes.reduce((s, y) => s + y.total, 0);
  return `<section class="cj-resultado"><h3>${certas} de ${total} ${total === 1 ? 'certa' : 'certas'}</h3>${barra(certas / total * 100, 'Acertos')}
      <div class="cj-seguir">${c.t ? seguirCederj(c.t) : `<a class="botao principal grande" href="${Cederj.base('provas')}">${icone('certo')}Pronto</a>`}</div>
      <p><button class="link" data-acao="cederjProvaDeNovo">Fazer estas questões de novo</button></p></section>
    ${provas.length > 1 ? `<div class="cj-qual"><span class="suave">Prova aberta</span><div class="grupo" role="group" aria-label="Qual prova aparece no PDF">${provas.map(p => `<button data-acao="cederjProvaQual" data-id="${p.id}" aria-pressed="${p.id === Provas.doPdf(c).atual}">${p.id}</button>`).join('')}</div></div>` : ''}
    ${erradasHtml(Provas.erradas(x.ids, y => x.r[y.id]), c.chave, provas.length > 1)}`;
}
const NOMES_ELIMINA = { portugues: 'Português', matematica: 'Matemática', fisica: 'Física', redacao: 'a redação' };
const ouENo = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l.at(-1)}`;
// A parte que muda quando a nota da redação muda.
function placarDaProva(res, n = Provas.corrigir(res)) {
  const p = PlanoCederj.provas[res.p], dif = n.objetiva - (p.metaObjetiva || 0), duracaoMax = CursoCederj.regras.duracaoMin * 60;
  return `${n.eliminado ? `<p class="recado cj-elimina" role="alert">${icone('alerta')}<span><b>Isto elimina: você zerou ${ouENo(n.zerou.map(m => NOMES_ELIMINA[m]))}.</b> No vestibular, zerar Português, Matemática, Física ou a redação elimina, mesmo com nota boa no resto.</span></p>` : ''}
    <dl class="quarteto cj-placar"><div><dt>Objetiva</dt><dd>${decimal(n.objetiva)} <small>de ${n.maxObjetiva}</small></dd></div><div><dt>Acertos</dt><dd>${n.acertos} <small>de ${p.questoes.length}</small></dd></div><div><dt>Tempo</dt><dd>${duracao(res.seg)}${res.seg > duracaoMax ? ' <small>passou das 3h</small>' : ''}</dd></div><div><dt>Total</dt><dd>${n.total == null ? '<small>falta a redação</small>' : `${decimal(n.total, 2)} <small>de ${CursoCederj.regras.maxTotal}</small>`}</dd></div></dl>
    ${p.metaObjetiva ? `<p>${icone(dif >= 0 ? 'certo' : 'ideia', 'ic-linha')}${dif >= 0 ? `Meta batida: era ${p.metaObjetiva}, você fez ${decimal(n.objetiva)}.` : `A meta era ${p.metaObjetiva}. ${-dif === 1 ? 'Faltou 1 ponto' : `Faltaram ${decimal(-dif)} pontos`}.`}</p>` : ''}`;
}
function somaDaRedacao(res) {
  const nota = Provas.notaRedacao(res.red);
  return res.red?.curta ? 'Menos de 20 linhas: a redação zera.' : nota == null ? 'Preencha os 3 critérios para ver o total.' : `Redação: <b>${decimal(nota)}</b> de 100, que valem <b>${decimal(Provas.corrigir(res).pontosRedacao, 2)}</b> pontos no total.`;
}
const piorPrimeiro = mapa => Object.entries(mapa).map(([nome, x]) => ({ nome, ...x, pct: x.max ? x.pontos / x.max * 100 : 0 })).sort((a, b) => a.pct - b.pct || b.max - a.max || a.nome.localeCompare(b.nome));
const rankingDaProva = (lista, nome) => `<ul class="ranking">${lista.map(x => `<li><div class="linha"><span>${esc(nome(x.nome))}</span><b>${x.acertos} de ${x.total}</b></div>${barra(x.pct, `Acertos em ${nome(x.nome)}`)}</li>`).join('')}</ul>`;

function telaCederjResultado() {
  const { id: chave } = rota(), t = Cederj.tarefaAberta(), res = DadosCederj.dados().provas[chave], p = res && PlanoCederj.provas[res.p];
  if (!p) return topoLimpo(Cederj.base('provas')) + tituloCederj('Resultado não encontrado');
  const n = Provas.corrigir(res), anuladas = p.questoes.filter(q => q.anulada).map(q => q.numero), rever = linksDasAulas(n.revisar.slice(0, 5));
  return `${topoLimpo(t ? Cederj.voltar(t) : Cederj.base('provas'), `Prova ${p.id} · ${dataCurta(chaveDia(new Date(res.em)))}`)}
    <section class="cartao cj-resultado cj-da-prova"><h1>Resultado da prova ${p.id}</h1><div id="cj-placar">${placarDaProva(res, n)}</div>
      ${n.emBranco ? `<p class="miudo">${plural(n.emBranco, 'questão ficou', 'questões ficaram')} em branco.</p>` : ''}${anuladas.length ? `<p class="miudo">${anuladas.length === 1 ? `A questão ${anuladas[0]} foi anulada e vale` : `As questões ${ouENo(anuladas)} foram anuladas e valem`} ponto para todos.</p>` : ''}
      ${t ? `<div class="cj-seguir">${seguirCederj(t)}</div>` : ''}</section>
    <section class="cartao cj-redacao"><h2>Nota da redação</h2><p class="suave">Tema: ${esc(p.temaRedacao)} <a class="link" href="${Cederj.base('redacao', `prova-${chave}`, t?.id)}">Passar o texto para cá e corrigir</a></p>
      <div class="cj-criterios">${CursoCederj.criteriosRedacao.map(k => `<label class="campo"><span>${esc(k.nome)} (0 a ${k.max})</span><input type="number" inputmode="decimal" min="0" max="${k.max}" step="0.5" data-digitou="cederjRedacao" data-id="${chave}|${k.id}" value="${res.red?.[k.id] ?? ''}"><small class="suave">${esc(k.ajuda)}</small></label>`).join('')}</div>
      <label class="liga"><span>Teve menos de ${CursoCederj.regras.redacaoMinLinhas} linhas<small>Neste caso a redação zera.</small></span><input type="checkbox" role="switch" data-mudou="cederjRedacaoCurta" data-id="${chave}" ${res.red?.curta ? 'checked' : ''}></label>
      <p id="cj-soma" role="status">${somaDaRedacao(res)}</p></section>
    ${rever ? `<section class="cartao"><h2>Aulas para revisar primeiro</h2><p class="cj-rever">${rever}</p></section>` : ''}
    <section class="cartao"><h2>Por matéria, do pior para o melhor</h2>${rankingDaProva(piorPrimeiro(n.materias), m => CursoCederj.materias[m])}</section>
    <details class="cartao cj-assuntos" data-chave="cederj-assuntos" ${UI.aberto('cederj-assuntos')}><summary><h2>Por assunto</h2>${icone('abrir', 'giro')}</summary>${rankingDaProva(piorPrimeiro(n.assuntos), a => a)}</details>
    ${erradasHtml(Provas.erradas(p.questoes.map(q => idDaQuestao(p.id, q.numero)), y => res.r[y.q.numero]), chave)}
    <div class="cj-fonte">${linkDaProva(p, 'link')}${fonteDaProva()}</div>`;
}

/* ---------- a lista e o histórico ---------- */

function telaCederjProvas() {
  const feitas = Provas.feitas(), abertas = ProvasAbertas.completas(), erros = Provas.errosAbertos().length, deHoje = Provas.errosParaHoje().length;
  const linha = p => { const daqui = feitas.filter(f => f.p === p.id), melhor = Math.max(...daqui.map(f => f.nota.objetiva)), espera = !daqui.length && guardarPara(p);
    const texto = [p.uso === 'simulado' ? 'Simulado' : 'Treino', espera ? `guarde para a semana ${espera}` : p.semanaSimulado && `semana ${p.semanaSimulado}`, p.metaObjetiva && `meta ${p.metaObjetiva}`, abertas.some(a => a.p === p) && 'em andamento', daqui.length && `melhor: ${decimal(melhor)} de ${CursoCederj.regras.maxObjetiva}`].filter(Boolean).join(' · ');
    return `<li><a href="${Cederj.base('prova', p.id)}"><span><strong>Prova ${p.id}</strong><small>${texto}</small></span>${daqui.length ? `<span class="cj-sinal">${icone('certo')}<span class="so-leitor">Feita</span></span>` : ''}${icone('abrir')}</a></li>`; };
  return `${tituloCederj('Provas', 'Leia a prova no PDF e marque no cartão-resposta.', `<a class="botao" href="${Cederj.base('aulas')}">${icone('voltar')}Aulas</a>`)}
    ${abertas.map(({ p, x }) => `<section class="cartao passo"><div class="passo-topo"><h2>Em andamento</h2><span class="suave">${x.desde ? 'o relógio está andando' : 'em pausa'}</span></div><div class="passo-corpo"><div class="passo-texto"><h3>Prova ${p.id}</h3><p class="suave">${x.ids.filter(id => x.r[id]).length} de ${x.ids.length} marcadas.</p></div><div class="passo-botao"><a class="botao principal grande" href="${Cederj.base('prova', p.id, x.tarefa)}">${icone('iniciar')}Continuar a prova</a></div></div></section>`).join('')}
    <section class="cartao cj-materia"><h2>As ${Object.keys(PlanoCederj.provas).length} provas</h2><ul class="cj-aulas">${Object.values(PlanoCederj.provas).map(linha).join('')}</ul></section>
    ${erros ? `<section class="cartao"><h2>Erros de prova</h2><p class="suave">${plural(erros, 'questão', 'questões')} no caderno. Cada uma sai depois de 2 acertos em dias diferentes, com o PDF aberto.</p>${deHoje ? `<p><a class="botao" href="${Cederj.base('treinoprova', 'erros')}">${icone('caderno')}Refazer ${deHoje === 1 ? '1 hoje' : `${deHoje} hoje`}</a></p>` : '<p class="miudo">Voltam em outro dia.</p>'}</section>` : ''}
    ${feitas.length ? historicoDeProvas(feitas) : ''}`;
}
function historicoDeProvas(feitas) {
  return `<section class="cartao cj-historico"><h2>Provas feitas</h2>${feitas.length > 1 ? graficoDeProvas(feitas) : '<p class="miudo">O gráfico aparece a partir da segunda prova.</p>'}
    <ul class="cj-aulas">${[...feitas].reverse().map(f => `<li><a href="${Cederj.base('resultado', f.chave)}"><span><strong>Prova ${f.p}: ${decimal(f.nota.objetiva)} de ${f.nota.maxObjetiva}</strong><small>${[dataCurta(chaveDia(new Date(f.em))), duracao(f.seg), f.nota.total != null && `total ${decimal(f.nota.total, 2)}`, PlanoCederj.provas[f.p].metaObjetiva && `meta ${PlanoCederj.provas[f.p].metaObjetiva}`, f.nota.eliminado && 'elimina'].filter(Boolean).join(' · ')}</small></span>${icone('abrir')}</a></li>`).join('')}</ul></section>`;
}
// A nota objetiva de cada prova, em ordem, e a meta tracejada. SVG simples: a tabela é a própria lista de baixo.
function graficoDeProvas(todas) {
  const l = todas.slice(-12), topo = CursoCederj.regras.maxObjetiva, meio = 50 / l.length, X = i => (i + .5) / l.length * 100, Y = v => 100 - v / topo * 100, meta = l.map((f, i) => [X(i), PlanoCederj.provas[f.p].metaObjetiva]).filter(m => m[1]);
  const pontos = lista => lista.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' '), cada = Math.ceil(l.length / 6);
  const linhaMeta = meta.length ? [[meta[0][0] - meio, Y(meta[0][1])], ...meta.map(([x, v]) => [x, Y(v)]), [meta.at(-1)[0] + meio, Y(meta.at(-1)[1])]] : [];
  return `<figure class="cj-evolucao"><figcaption><span><i class="cj-traco"></i>Sua nota na objetiva</span>${meta.length ? '<span><i class="cj-traco meta"></i>Meta</span>' : ''}</figcaption>
    <div class="grafico"><div class="grafico-area">${[0, 20, 40, 60].map(v => `<div class="grafico-linha" style="top:${Y(v)}%"><span>${v}</span></div>`).join('')}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${meta.length ? `<polyline class="meta" points="${pontos(linhaMeta)}"/>` : ''}<polyline points="${pontos(l.map((f, i) => [X(i), Y(f.nota.objetiva)]))}"/></svg>
      ${l.map((f, i) => { const m = PlanoCederj.provas[f.p].metaObjetiva, dica = `Prova ${f.p}, ${dataCurta(chaveDia(new Date(f.em)))}: ${decimal(f.nota.objetiva)} pontos${m ? `, meta ${m}` : ''}`; return `<a class="cj-ponto" href="${Cederj.base('resultado', f.chave)}" style="left:${X(i)}%;top:${Y(f.nota.objetiva)}%" data-dica="${dica}" aria-label="${dica}">${i === l.length - 1 ? `<b>${decimal(f.nota.objetiva)}</b>` : ''}</a>`; }).join('')}</div>
      <div class="grafico-rotulos ${l.length > 4 ? 'muitos' : ''}" aria-hidden="true">${l.map((f, i) => `<span>${(l.length - 1 - i) % cada ? '' : f.p}</span>`).join('')}</div></div></figure>`;
}

function telaCederjProva() {
  const c = Provas.contexto();
  if (!c) return topoLimpo(Cederj.base('provas')) + tituloCederj('Prova não encontrada');
  if (c.modo === 'treino' && !Provas.sessao(c)) return `${topoLimpo(Cederj.base('provas'), esc(c.titulo))}<section class="cartao hist-vazio">${icone('caderno')}<h2>Nenhum erro de prova para refazer hoje</h2><p class="suave">${Provas.errosAbertos().length ? 'Os que estão no caderno voltam em outro dia.' : 'Os erros de prova que você mandar ao caderno aparecem aqui.'}</p><a class="botao principal" href="${Cederj.base('provas')}">Ver as provas</a></section>`;
  const x = Provas.sessao(c), { aberta, alta } = Provas.gaveta();
  return `${barraDaProva(c)}${faixaDaProva(c, x)}<p class="cj-pdf-recado" role="status" hidden></p>
    <div class="cj-prova-tela ${aberta ? 'aberta' : ''} ${alta ? 'alta' : ''}"><div class="cj-pdf" role="region" aria-label="PDF da prova"></div>
      <button class="cj-flutuante" data-acao="cederjProvaCartao" aria-expanded="${aberta}" aria-controls="cj-gaveta">${dentroDoFlutuante(c, x, aberta)}</button>
      <section class="cj-gaveta" id="cj-gaveta" role="dialog" aria-label="Cartão-resposta" ${aberta ? '' : 'inert'}><button class="cj-alca" data-acao="cederjProvaAltura" aria-label="${alta ? 'Diminuir' : 'Aumentar'} o cartão"></button><div class="cj-cartao">${cartaoDaProva(c)}</div></section></div>`;
}

/* ---------- ações ---------- */

const redesenharProva = () => { UI.provaFiltro = null; desenhar(); $('.cj-corpo')?.scrollTo(0, 0); };
const AcoesDaProva = {
  cederjProvaComecar() {
    const c = Provas.contexto();
    if (!ProvasAbertas.pegar(c.chave)) ProvasAbertas.guardar(c.chave, Provas.nova(c));
    redesenharProva(); (Provas.gaveta().aberta ? $('.cj-linha.atual') : $('.cj-flutuante')).focus({ preventScroll: true });
  },
  cederjProvaCartao() { Provas.mudarGaveta({ aberta: !Provas.gaveta().aberta }); },
  cederjProvaAltura() { Provas.mudarGaveta({ alta: !Provas.gaveta().alta }); },
  cederjProvaMais(_, el) {
    Folha.abrir(menuDaProva(Provas.contexto()), { rotulo: 'Opções da prova', ancora: el });
    $$('#folha a[target]').forEach(a => a.addEventListener('click', () => Folha.fechar()));
  },
  cederjProvaMateria(chave) { Provas.verGrupo(chave); },
  cederjProvaFiltro(tipo) { Provas.filtrar(tipo); },
  cederjProvaMarcar(alvo) { const [id, letra] = alvo.split('|'), c = Provas.contexto(); Provas.marcar(id, Provas.sessao(c)?.r[id] === letra ? '' : letra, `cederjProvaMarcar|${alvo}`); },
  cederjProvaRever(id) { Provas.rever(id, `cederjProvaRever|${id}`); },
  cederjProvaPausar() {
    const c = Provas.contexto(), x = ProvasAbertas.pegar(c.chave);
    if (!x) return;
    if (x.desde) Object.assign(x, { base: Provas.tempo(x), desde: 0 }); else x.desde = Date.now();
    ProvasAbertas.guardar(c.chave, x);
    UI.provaFiltro = null;
    desenhar();
    if (!document.activeElement?.closest('.cj-barra')) (Provas.gaveta().aberta ? $('.cj-linha.atual') || $('.cj-prova-fim .principal') : $('.cj-pausar'))?.focus({ preventScroll: true });
  },
  cederjProvaFinalizar() { Provas.finalizar(); },
  async cederjProvaDescartar() {
    const c = Provas.contexto();
    if (!await Interface.confirmar('Descartar esta prova?', 'As respostas marcadas e o tempo somem. As provas que você já terminou continuam no histórico.', 'Descartar')) return;
    ProvasAbertas.tirar(c.chave); redesenharProva();
  },
  cederjProvaDeNovo() { ProvasAbertas.tirar(Provas.contexto().chave); redesenharProva(); },
  cederjProvaQual(id) { UI.provaPdf = id; Provas.atualizarPdf(); Provas.redesenharCartao(); $(`[data-acao="cederjProvaQual"][data-id="${id}"]`)?.focus(); },
  cederjProvaPdf(id) { Provas.escolherPdf(id); },
  cederjProvaTentarPdf(id) { delete PdfCederj.site[id]; Provas.atualizarPdf(); },
  cederjProvaTirarPdf(id) { PdfCederj.tirar(id); Provas.atualizarPdf(); },
  cederjProvaCaderno(chave) {
    const res = DadosCederj.dados().provas[chave], x = res ? null : ProvasAbertas.pegar(chave);
    if (!res && !x) return;
    const lista = res ? Provas.erradas(PlanoCederj.provas[res.p].questoes.map(q => idDaQuestao(res.p, q.numero)), y => res.r[y.q.numero]) : Provas.erradas(x.ids, y => x.r[y.id]);
    Provas.mandarAoCaderno(lista);
    if (res) { res.cad = Date.now(); DadosCederj.salvar(); } else ProvasAbertas.guardar(chave, { ...x, cad: Date.now() });
    const lugar = $('.cj-ao-caderno');
    if (lugar) { lugar.innerHTML = botaoDoCaderno(lista, chave); $('a', lugar)?.focus({ preventScroll: true }); }
  },
};
// Muda a nota da redação de um resultado e só refaz o placar, para o campo não perder o foco.
function mudarRedacao(chave, novo) {
  const res = DadosCederj.dados().provas[chave];
  if (!res) return;
  const red = { ...res.red, ...novo, em: Date.now() };
  for (const k of CursoCederj.criteriosRedacao) if (red[k.id] == null) delete red[k.id];
  res.red = red;
  DadosCederj.sujo = true;
  clearTimeout(Provas.espera); Provas.espera = setTimeout(() => DadosCederj.salvarSeMudou(), 400);
  if (!$('#cj-placar')) return;   // a nota veio da tela da redação
  $('#cj-placar').innerHTML = placarDaProva(res);
  $('#cj-soma').innerHTML = somaDaRedacao(res);
}
const DigitacaoDaProva = {
  cederjRedacao(valor, id) {
    const [chave, criterio] = id.split('|'), { max } = CursoCederj.criteriosRedacao.find(k => k.id === criterio), n = Number(valor);
    mudarRedacao(chave, { [criterio]: valor.trim() === '' || !Number.isFinite(n) ? null : limitar(n, 0, max) });
    if (n > max || n < 0) $(`[data-digitou="cederjRedacao"][data-id="${CSS.escape(id)}"]`).value = limitar(n, 0, max);
  },
};
const MudancasDaProva = { cederjRedacaoCurta(_, chave, el) { mudarRedacao(chave, { curta: el.checked }); } };

// Outra aba marcou ou finalizou: esta mostra o mesmo.
addEventListener('storage', e => { if (e.key === CHAVE_PROVAS_ABERTAS && typeof rota === 'function' && Provas.noLugar() && !$('dialog[open]')) Provas.atualizar(); });
// A tela mudou de tamanho ou de posição: o leitor certo para ela.
for (const m of [TELA_COM_LEITOR, TELA_COM_GAVETA]) m.addEventListener('change', () => { if (typeof rota === 'function' && Provas.noLugar()) { Provas.atualizarPdf(); Provas.mostrarAtual(); } });
document.addEventListener('pointerdown', e => Provas.arrastar(e));
// O leitor do navegador fica com o teclado depois de um clique no PDF. Passar o mouse no cartão devolve.
document.addEventListener('pointerover', e => {
  if (e.pointerType === 'mouse' && document.activeElement?.matches('.cj-pdf iframe') && e.target.closest?.('.cj-gaveta, .cj-flutuante')) (Provas.gaveta().aberta && $('.cj-linha.atual') || $('.cj-flutuante')).focus({ preventScroll: true });
});
