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

const Pomodoro = {
  aoMudar: () => {},      // a tela se redesenha (definido em app.js)
  aoTick: () => {},       // só atualiza os números
  aoTerminar: () => {},   // recebe { fase, atrasado, fim, segundos, id }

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
      Object.assign(p, { id: String(comeco), duracao: minutos ? minutos * 60000 : this.duracaoDe(p.fase), trechos: [], curta: minutos && !completa ? minutos : 0 });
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
    p.restante = p.fim - Date.now();
    p.trechos.push([p.inicioTrecho, Date.now()]);
    p.status = 'pausado';
    this.salvar();
  },

  // Para agora. O foco feito até aqui é salvo, mas não conta como Pomodoro completo.
  encerrar() {
    this.guardarParcial();
    this.prepararFase('foco');
    this.salvar();
  },
  pular() {
    const era = this.p.fase;
    this.guardarParcial();
    this.prepararFase(era === 'foco' ? 'curta' : 'foco');
    this.salvar();
  },
  escolherFase(fase) {
    if (this.p.status !== 'parado') return;
    this.p.fase = fase;
    this.salvar();
  },
  // video -> id de um vídeo ou de um item do roadmap. Vazio quer dizer estudo livre.
  escolherAssunto(curso, modulo, video) {
    Object.assign(this.p, { curso, modulo, video });
    this.salvar();
  },

  /* ---------- bastidores ---------- */

  prepararFase(fase) {
    const p = this.p;
    Object.assign(p, { fase, status: 'parado' });
    delete p.fim; delete p.restante; delete p.trechos; delete p.inicioTrecho; delete p.curta;
  },
  salvar() { Estado.salvar(); this.aoMudar(); },

  guardarParcial() {
    const p = this.p;
    if (p.status === 'parado' || p.fase !== 'foco') return;
    if (p.status === 'rodando') p.trechos.push([p.inicioTrecho, Math.min(Date.now(), p.fim)]);
    this.registrar(p.trechos, false);
  },

  // Guarda o tempo de foco. Se passar da meia-noite, divide entre os dois dias.
  registrar(trechos, completo) {
    const p = this.p, porDia = {};
    for (let [ini, fim] of trechos) {
      while (ini < fim) {
        const meiaNoite = new Date(ini); meiaNoite.setHours(24, 0, 0, 0);
        const corte = Math.min(fim, meiaNoite.getTime()), dia = chaveDia(new Date(ini));
        porDia[dia] = (porDia[dia] || 0) + (corte - ini) / 1000;
        ini = corte;
      }
    }
    const dias = Object.keys(porDia).sort(), total = Math.round(Object.values(porDia).reduce((a, b) => a + b, 0));
    if (total < 60 && !completo) return 0;   // menos de 1 minuto não conta
    if (Estado.dados.sessoes.some(s => s.id === p.id)) return 0;   // outra aba já registrou
    dias.forEach((dia, i) => {
      const seg = Math.round(porDia[dia]);
      if (seg > 0) Estado.dados.sessoes.push({ id: p.id, dia, seg, curso: p.curso, modulo: p.modulo, video: p.video, completo: completo && !p.curta && i === dias.length - 1, ...(completo && !p.curta && trechos.length === 1 ? { direto: true } : {}) });
      Progresso.avaliarDia(dia);
    });
    if (total >= 300) Progresso.conferirPlano(Number(p.id));
    return total;
  },
  descartar(id) {
    const dias = new Set(Estado.dados.sessoes.filter(s => s.id === id).map(s => s.dia));
    Estado.dados.sessoes = Estado.dados.sessoes.filter(s => s.id !== id);
    dias.forEach(dia => { delete Estado.dia(dia).fechado; Progresso.avaliarDia(dia); });
    this.salvar();
  },

  // Chamado pelo Worker. Também roda uma vez ao abrir o site, para recuperar o que ficou no meio.
  tick() {
    if (this.p.status !== 'rodando') return;
    if (Date.now() < this.p.fim) return this.aoTick();

    // Relê o que está salvo: se outra aba já terminou esta fase, não conta duas vezes.
    const { id, fase } = this.p;
    Estado.carregar();
    const p = this.p;
    if (p.status !== 'rodando' || p.id !== id || p.fase !== fase) return this.aoMudar();

    const fim = p.fim, atrasado = Date.now() - fim > ATRASO_MAXIMO, curta = p.curta || 0;
    let segundos = 0;
    if (fase === 'foco') {
      p.trechos.push([p.inicioTrecho, fim]);
      segundos = this.registrar(p.trechos, true);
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
    else if (automatico && !pausa && !atrasado) this.iniciar();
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
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.tick(); });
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
  async mostrar(titulo, texto, { ligado = Estado.dados.config.pomodoro.notificar, marca = 'pomodoro' } = {}) {
    if (!ligado || !this.permitido()) return;
    const opcoes = { body: texto, icon: 'icones/icone-192.png', badge: 'icones/icone-192.png', tag: marca, renotify: true };
    try {
      // No celular a notificação precisa passar pelo service worker.
      const registro = await navigator.serviceWorker?.getRegistration();
      if (registro) await registro.showNotification(titulo, opcoes);
      else new Notification(titulo, opcoes);
    } catch (erro) { console.warn('Notificação não exibida:', erro); }
  },
};
