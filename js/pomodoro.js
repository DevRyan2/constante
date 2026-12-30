/* =====================================================================
   POMODORO
   ---------------------------------------------------------------------
   O cronômetro NÃO conta segundos. Ele guarda a hora em que a fase termina
   (p.fim) e calcula quanto falta: p.fim - agora. Por isso continua certo
   com a aba escondida, o computador suspenso ou o navegador fechado.

   O Web Worker serve só de "despertador": ele avisa de meio em meio segundo,
   mesmo com a aba em segundo plano, para a tela se atualizar.
   ===================================================================== */

const NOMES_FASE = { foco: 'Foco', curta: 'Pausa curta', longa: 'Pausa longa' };
const ATRASO_MAXIMO = 90 * 1000;   // terminou há mais que isso? então você estava fora
const BATIMENTO = 'constante:batimento';   // o último instante em que o site estava rodando (a cada ~10 s)
const LACUNA_FECHADO = 2 * 60 * 1000;     // sem batimento há mais que isso? o site estava fechado

const Pomodoro = {
  aoMudar: () => {},      // a tela se redesenha (definido em app.js)
  aoTick: () => {},       // só atualiza os números
  aoTerminar: () => {},   // recebe { fase, atrasado, fim, segundos, id }
  aoInterromper: () => {},   // foco que acabou com o site fechado: recebe { segundos }

  get p() {
    return Estado.dados.pomo ??= { fase: 'foco', status: 'parado', ciclo: 0, curso: ultimoCurso().id, modulo: null, video: null };
  },
  get config() { return Estado.dados.config.pomodoro; },
  duracaoDe(fase) { return Math.round(this.config[fase] * 60000); },

  restante() {
    const p = this.p;
    if (p.status === 'rodando') return Math.max(0, p.fim - Date.now());
    if (p.status === 'pausado') return p.restante;
    return this.duracaoDe(p.fase);
  },
  total() { return this.p.status === 'parado' ? this.duracaoDe(this.p.fase) : this.p.duracao; },

  /* ---------- comandos ---------- */

  alternar() { this.p.status === 'rodando' ? this.pausar() : this.iniciar(); },

  // minutos -> sessão curta, como a de 5 minutos. completa -> vem depois de uma curta e fecha o Pomodoro.
  // desde -> hora em que a fase começou de verdade (a pausa começa quando o foco acabou, mesmo com a aba dormindo).
  iniciar({ minutos = 0, completa = false, desde = 0 } = {}) {
    const p = this.p, agora = Date.now(), comeco = desde && desde < agora ? desde : agora;
    if (p.status === 'rodando') return;
    if (p.status === 'parado') {
      if (p.dia !== chaveDia()) { p.ciclo = 0; p.dia = chaveDia(); }
      Object.assign(p, { id: String(comeco), duracao: minutos ? minutos * 60000 : this.duracaoDe(p.fase), curta: minutos && !completa ? minutos : 0, feito: 0, pausou: false, v2: true });
      if (p.fase === 'foco') Cederj.assuntoDoPomodoro(p);   // começou numa tela do Cederj: o tempo conta para ele
      p.fim = comeco + p.duracao;
    } else {
      p.fim = agora + p.restante;
    }
    p.status = 'rodando';
    p.inicioTrecho = comeco;
    delete p.restante;
    Som.preparar();
    this.salvar();
  },

  pausar() {
    const p = this.p;
    if (p.status !== 'rodando') return;
    if (Date.now() >= p.fim) return this.tick();
    this.salvarTrecho();   // o foco feito até aqui já entra nas estatísticas
    p.restante = p.fim - Date.now();
    p.status = 'pausado';
    p.pausou = true;
    this.salvar();
  },

  // Para agora. O foco feito até aqui fica salvo, mas não conta como Pomodoro completo.
  encerrar() {
    this.fecharSessao();
    this.prepararFase('foco');
    this.salvar();
  },
  pular() {
    const era = this.p.fase;
    this.fecharSessao();
    this.prepararFase(era === 'foco' ? 'curta' : 'foco');
    this.salvar();
  },
  escolherFase(fase) {
    if (this.p.status !== 'parado') return;
    this.p.fase = fase;
    this.salvar();
  },
  // video -> id de um vídeo ou de um item do roadmap. Vazio quer dizer estudo livre.
  // Trocar de assunto no meio do foco: o que passou fica com o assunto antigo.
  escolherAssunto(curso, modulo, video) {
    this.salvarTrecho();
    Object.assign(this.p, { curso, modulo, video });
    this.salvar();
  },

  /* ---------- bastidores ---------- */

  prepararFase(fase) {
    const p = this.p;
    Object.assign(p, { fase, status: 'parado' });
    for (const k of ['fim', 'restante', 'trechos', 'inicioTrecho', 'curta', 'feito', 'pausou']) delete p[k];
  },
  salvar() { Estado.salvar(); this.aoMudar(); },

  // Põe nas estatísticas o foco de [ini, fim). Passou da meia-noite? Divide entre os dois dias.
  // Soma na linha da mesma sessão, do mesmo dia e do mesmo assunto: nada é contado duas vezes.
  creditar(ini, fim) {
    const p = this.p, dias = new Set();
    if (!(fim > ini)) return;
    p.feito = (p.feito || 0) + (fim - ini);
    while (ini < fim) {
      const meiaNoite = new Date(ini); meiaNoite.setHours(24, 0, 0, 0);
      const corte = Math.min(fim, meiaNoite.getTime()), dia = chaveDia(new Date(ini));
      let s = Estado.dados.sessoes.find(x => x.id === p.id && x.dia === dia && x.curso === p.curso && (x.modulo ?? null) === (p.modulo ?? null) && (x.video ?? null) === (p.video ?? null));
      if (!s) Estado.dados.sessoes.push(s = { id: p.id, dia, seg: 0, curso: p.curso, modulo: p.modulo, video: p.video, completo: false });
      s.seg = Math.round(s.seg + (corte - ini) / 1000);
      dias.add(dia);
      ini = corte;
    }
    dias.forEach(dia => Progresso.avaliarDia(dia));
  },
  // Salva o trecho de foco que está rodando até "ate" e começa um trecho novo dali.
  salvarTrecho(ate = Date.now()) {
    const p = this.p;
    if (p.status !== 'rodando' || p.fase !== 'foco') return;
    ate = Math.min(ate, p.fim);
    if (ate > p.inicioTrecho) { this.creditar(p.inicioTrecho, ate); p.inicioTrecho = ate; }
  },
  // Fim antes da hora (parar, pular, interromper). Menos de 1 minuto no total não fica.
  fecharSessao(ate) {
    const p = this.p;
    if (p.status === 'parado' || p.fase !== 'foco') return 0;
    this.salvarTrecho(ate);
    if ((p.feito || 0) < 60000) { this.apagarSessao(p.id); return 0; }
    if (p.feito >= 300000) Progresso.conferirPlano(Number(p.id));
    return p.feito / 1000;
  },
  apagarSessao(id) {
    const dias = new Set(Estado.dados.sessoes.filter(s => s.id === id).map(s => s.dia));
    Estado.dados.sessoes = Estado.dados.sessoes.filter(s => s.id !== id);
    dias.forEach(dia => { delete Estado.dia(dia).fechado; Progresso.avaliarDia(dia); });
  },
  descartar(id) { this.apagarSessao(id); this.salvar(); },
  // Tira uma linha da lista de sessões (Estatísticas). As outras ficam como estão.
  removerSessao(indice) {
    const s = Estado.dados.sessoes[indice];
    if (!s) return;
    Estado.dados.sessoes.splice(indice, 1);
    delete Estado.dia(s.dia).fechado;
    Progresso.avaliarDia(s.dia);
    this.salvar();
  },

  /* ---------- batimento: o último instante em que o site estava aberto ---------- */
  ultimoBatimento() { try { return Number(localStorage.getItem(BATIMENTO)) || 0; } catch { return 0; } },
  bater(forcar = false) {
    const agora = Date.now();
    if (!forcar && agora - (this.batido || 0) < 10000) return;
    this.batido = agora;
    try { localStorage.setItem(BATIMENTO, String(agora)); } catch { /* sem espaço */ }
  },

  // O site ficou fechado (ou a tela apagada) e a fase terminou nesse meio tempo.
  // O foco vale só até o último batimento; a pausa termina em silêncio. Nada de som nem de tela de pausa.
  interromper(batimento) {
    const p = this.p, fase = p.fase;
    let segundos = 0;
    if (fase === 'foco') segundos = this.fecharSessao(Math.max(p.inicioTrecho || 0, Math.min(batimento || 0, p.fim)));
    this.prepararFase('foco');
    Estado.salvar();
    return fase === 'foco' ? { interrompido: true, segundos } : null;
  },

  // Roda uma vez ao abrir o site, antes do relógio.
  aoAbrir() {
    const p = this.p, agora = Date.now(), bat = this.ultimoBatimento(), fechado = agora - bat > LACUNA_FECHADO;
    let resultado = null;
    // Um Pomodoro da versão anterior: os trechos já pausados ainda não estavam nas estatísticas.
    if (p.status !== 'parado' && !p.v2) {
      if (p.fase === 'foco') for (const [ini, fim] of p.trechos || []) this.creditar(ini, fim);
      delete p.trechos;
      p.v2 = true;
    }
    if (p.status === 'rodando') {
      const acabou = agora >= p.fim, deOntem = chaveDia(new Date(Number(p.id) || p.fim)) !== chaveDia();
      if (acabou && (fechado || deOntem)) resultado = this.interromper(bat);
      else if (p.fase !== 'foco' && deOntem) this.prepararFase('foco');   // pausa de ontem: descarta
    } else if (p.status === 'pausado' && p.fase !== 'foco' && chaveDia(new Date(Number(p.id) || 0)) !== chaveDia()) this.prepararFase('foco');
    this.bater(true);
    Estado.salvar();
    return resultado;
  },

  // Chamado pelo Worker. Também roda uma vez ao abrir o site.
  tick() {
    const bat = this.ultimoBatimento();
    this.bater();
    if (this.p.status !== 'rodando') return;
    if (Date.now() < this.p.fim) return this.aoTick();
    // A fase acabou enquanto o site estava parado (aba fechada, tela apagada): só um aviso discreto.
    if (bat && Date.now() - bat > LACUNA_FECHADO) {
      const r = this.interromper(bat);
      this.aoMudar();
      if (r) this.aoInterromper(r);
      return;
    }

    // Relê o que está salvo: se outra aba já terminou esta fase, não conta duas vezes.
    const { id, fase } = this.p;
    Estado.carregar();
    const p = this.p;
    if (p.status !== 'rodando' || p.id !== id || p.fase !== fase) return this.aoMudar();

    const fim = p.fim, atrasado = Date.now() - fim > ATRASO_MAXIMO, curta = p.curta || 0;
    let segundos = 0;
    if (fase === 'foco') {
      this.salvarTrecho(fim);
      segundos = Math.round((p.feito || 0) / 1000);
      // A linha do último dia, com o assunto atual, fecha o Pomodoro.
      const ultima = Estado.dados.sessoes.filter(s => s.id === p.id).at(-1);
      if (ultima && !curta) { ultima.completo = true; if (!p.pausou) ultima.direto = true; }
      if (segundos >= 300) Progresso.conferirPlano(Number(p.id));
      Progresso.avaliarDia(chaveDia(new Date(fim)));
      if (!curta) p.ciclo++;
    }
    // Uma sessão curta não leva à pausa: a tela pergunta se você quer continuar.
    if (curta) {
      this.prepararFase('foco');
      this.salvar();
      return this.aoTerminar({ fase, proxima: 'foco', atrasado, fim, segundos, id, curta });
    }
    const proxima = fase !== 'foco' ? 'foco' : p.ciclo % this.config.ciclos === 0 ? 'longa' : 'curta';
    this.prepararFase(proxima);
    // Com "Escurecer a tela na pausa", a pausa começa sozinha, contada desde a hora em que o foco acabou.
    // Depois de uma pausa, o foco nunca começa sozinho: você pode não estar no computador.
    const pausa = proxima !== 'foco', automatico = pausa ? this.config.autoPausa || this.config.escurecer : false;
    if (automatico && pausa && fim + this.duracaoDe(proxima) > Date.now()) this.iniciar({ desde: fim });
    else this.salvar();
    this.aoTerminar({ fase, proxima, atrasado, fim, segundos, id });
  },

  ligarRelogio() {
    const codigo = 'setInterval(() => postMessage(0), 500)';
    try {
      const worker = new Worker(URL.createObjectURL(new Blob([codigo], { type: 'text/javascript' })));
      worker.onmessage = () => this.tick();
    } catch {
      setInterval(() => this.tick(), 500);   // navegador sem Worker: usa o relógio comum
    }
    // Ao esconder ou fechar a página, o foco feito até ali já vai para as estatísticas.
    const guardar = () => { this.salvarTrecho(); this.bater(true); Estado.salvar(); };
    document.addEventListener('visibilitychange', () => { if (document.hidden) guardar(); else this.tick(); });
    addEventListener('pagehide', guardar);
  },
};

/* ---------- som do alarme (gerado na hora, sem arquivo de áudio) ---------- */

const Som = {
  contexto: null,
  // O navegador só libera som depois de um clique. Por isso é preparado no botão iniciar.
  preparar() {
    try {
      this.contexto ??= new (window.AudioContext || window.webkitAudioContext)();
      if (this.contexto.state === 'suspended') this.contexto.resume();
    } catch { /* sem áudio */ }
  },
  tocar(tipo = Estado.dados.config.pomodoro.som) {
    if (tipo === 'nenhum') return;
    this.preparar();
    if (!this.contexto) return;
    const notas = {
      sino: { onda: 'sine', seq: [[880, 0], [1318.5, 0.18], [880, 1.1], [1318.5, 1.28], [880, 2.2], [1318.5, 2.38]], cauda: 1.4 },
      digital: { onda: 'square', seq: [0, 0.18, 0.36, 1, 1.18, 1.36, 2, 2.18, 2.36].map(t => [988, t]), cauda: 0.1, ganho: 0.35 },
      suave: { onda: 'triangle', seq: [[523.3, 0], [659.3, 0.35], [784, 0.7], [1046.5, 1.05], [784, 1.8], [1046.5, 2.15]], cauda: 0.9 },
    }[tipo];
    if (!notas) return;
    const volume = Estado.dados.config.pomodoro.volume / 100 * 0.5 * (notas.ganho || 1), base = this.contexto.currentTime + 0.05;
    if (!volume) return;
    for (const [freq, t] of notas.seq) {
      const osc = this.contexto.createOscillator(), ganho = this.contexto.createGain();
      osc.type = notas.onda;
      osc.frequency.value = freq;
      ganho.gain.setValueAtTime(0.0001, base + t);
      ganho.gain.exponentialRampToValueAtTime(volume, base + t + 0.015);
      ganho.gain.exponentialRampToValueAtTime(0.0001, base + t + notas.cauda);
      osc.connect(ganho).connect(this.contexto.destination);
      osc.start(base + t);
      osc.stop(base + t + notas.cauda + 0.05);
    }
  },
};

/* ---------- notificação do sistema ---------- */

const Aviso = {
  disponivel: () => 'Notification' in window && window.isSecureContext && location.protocol !== 'file:',
  permitido: () => 'Notification' in window && Notification.permission === 'granted',
  async pedir() {
    if (!this.disponivel()) return false;
    return (await Notification.requestPermission()) === 'granted';
  },
  // clique: o que tocar na notificação faz quando há algo em tela cheia. Fora dela, só traz o site para a frente, como sempre.
  clique: {},
  clicou(marca) {
    const fazer = this.clique[marca];
    delete this.clique[marca];
    if (document.fullscreenElement) fazer?.();
  },
  async mostrar(titulo, texto, { ligado = Estado.dados.config.pomodoro.notificar, marca = 'pomodoro', clique = null } = {}) {
    if (!ligado || !this.permitido()) return;
    this.clique[marca] = clique;
    const opcoes = { body: texto, icon: 'icones/icone-192.png', badge: 'icones/icone-192.png', tag: marca, renotify: true };
    try {
      // No celular a notificação precisa passar pelo service worker.
      const registro = await navigator.serviceWorker?.getRegistration();
      if (registro) await registro.showNotification(titulo, opcoes);
      else new Notification(titulo, opcoes).onclick = () => { focus(); this.clicou(marca); };
    } catch (erro) { console.warn('Notificação não exibida:', erro); }
  },
};
