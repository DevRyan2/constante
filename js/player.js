/* =====================================================================
   PLAYER: assistir aos vídeos dentro do site
   ---------------------------------------------------------------------
   Usa o player oficial do YouTube (IFrame Player API), pelo domínio
   youtube-nocookie.com. Não baixa, não copia e não mexe em anúncios:
   o vídeo toca do jeito que o YouTube entrega.

   O progresso de verdade de cada vídeo fica em Estado.video(v).player:
     pos    -> última posição, em segundos ("Continuar de 12:40")
     dur    -> duração real, lida do player
     vistos -> trechos assistidos de verdade: [[início, fim], ...] em segundos
     conc   -> quando o player chegou a 90% assistido (acontece uma vez só)

   Como um trecho conta: a cada segundo, o site compara onde o vídeo estava
   e onde está. Se andou no ritmo normal (até a velocidade escolhida), o trecho
   entra. Se pulou, para a frente ou para trás, não entra. Rever um trecho
   não conta duas vezes. Com 90% da duração vista, a aula é marcada.

   O tempo assistido NÃO vira tempo de foco: só o Pomodoro conta nas estatísticas.
   ===================================================================== */

const PLAYER = {
  host: 'https://www.youtube-nocookie.com',
  api: 'https://www.youtube.com/iframe_api',
  concluir: 0.9,          // fração da duração que precisa ser vista de verdade
  amostraCada: 1000,      // de quanto em quanto tempo olha a posição, com o vídeo tocando (ms)
  salvarCada: 5000,       // de quanto em quanto tempo guarda a posição, com o vídeo tocando (ms). Gravação leve: Estado.salvarVideo
  mostrarCada: 30000,     // de quanto em quanto tempo a barra "Assistido de verdade" anda na tela, com o vídeo tocando (ms)
  folga: 1.5,             // segundos de tolerância para não confundir um tranco com um pulo
};

// Mensagens dos erros do player. Os números são os do YouTube.
const ERROS_PLAYER = {
  2: 'O endereço deste vídeo está errado.',
  5: 'O player do YouTube teve um problema para tocar este vídeo.',
  100: 'Este vídeo não está disponível: ele foi removido ou ficou privado.',
  101: 'Quem publicou este vídeo não deixa ele tocar fora do YouTube, ou ele não existe mais.',
  150: 'Quem publicou este vídeo não deixa ele tocar fora do YouTube, ou ele não existe mais.',
  153: 'O YouTube não aceitou tocar o vídeo a partir daqui. Isso costuma acontecer quando o site é aberto pelo arquivo, sem um endereço.',
};

// 760 -> '12:40'. 3725 -> '1:02:05'.
function minuto(seg) {
  const s = Math.max(0, Math.floor(seg || 0)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), dois = n => String(n).padStart(2, '0');
  return h ? `${h}:${dois(m)}:${dois(s % 60)}` : `${m}:${dois(s % 60)}`;
}

// O id do YouTube de um vídeo: o da lista ou o do link que você colou. Sem id, não dá para tocar aqui.
function idDoYoutube(curso, v) {
  const seu = Estado.verVideo(v).link;
  if (seu) return seu.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/)?.[1] || '';
  return v.youtube || '';
}
const linkYoutube = (id, seg = 0) => `https://www.youtube.com/watch?v=${id}${seg > 5 ? `&t=${Math.floor(seg)}s` : ''}`;
const tocaAqui = (curso, v) => Boolean(Estado.dados.config.player.dentro && idDoYoutube(curso, v));
// Para onde vão "Assistir", a miniatura e o "Começar": a página do vídeo aqui, ou o YouTube.
// O Cederj sempre abre a página dele, até o que toca no YouTube: é lá que se marca. tarefa: a do plano que abriu o vídeo.
const linkAssistir = (curso, v, tarefa = '') => ehCursoPlano(curso) ? Cederj.base('assistir', v.id, tarefa) : tocaAqui(curso, v) ? `#/${curso.id}/assistir/${v.id}` : Progresso.linkVideo(curso, v);
const abreFora = (curso, v) => ehCursoPlano(curso) || tocaAqui(curso, v) ? '' : 'target="_blank" rel="noopener"';

/* ---------- trechos assistidos ---------- */

const Trechos = {
  // Junta [a, b] à lista, unindo o que se sobrepõe ou encosta.
  juntar(lista, a, b) {
    const saida = [];
    for (const [x, y] of [...lista, [a, b]].sort((p, q) => p[0] - q[0])) {
      const ultimo = saida.at(-1);
      if (ultimo && x <= ultimo[1] + 0.5) ultimo[1] = Math.max(ultimo[1], y); else saida.push([x, y]);
    }
    return saida.map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
  },
  soma: lista => (lista || []).reduce((t, [a, b]) => t + Math.max(0, b - a), 0),
};

// Linhas das anotações que começam com um minuto: "12:40 — explicou o commit".
const momentosDe = texto => String(texto || '').split('\n')
  .map(l => l.match(/^\s*\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?\s*[-–—:]?\s*(.*)$/)).filter(Boolean)
  .map(m => ({ seg: segundosDe(m[1]), rotulo: m[1], texto: m[2] }));

/* ---------- o player ---------- */

const Assistir = {
  curso: null, video: null, player: null, ultimo: null, relogio: null, salvouEm: 0, mostrouEm: 0, leve: false, perguntou: false, inicio: 0, posSalva: -1, api: null, sobre: '',

  cfg: () => Estado.dados.config.player,
  ver: v => Estado.verVideo(v).player || { pos: 0, dur: 0, vistos: [] },
  dados() { return Estado.video(this.video).player ??= { pos: 0, dur: 0, vistos: [] }; },
  duracaoDe(curso, v) { return this.ver(v).dur || segundosDe(Progresso.duracaoVideo(curso, v)); },
  // Quanto do vídeo você viu de verdade: { seg, pct }
  assistido(curso, v) {
    const seg = Trechos.soma(this.ver(v).vistos), dur = this.duracaoDe(curso, v);
    return { seg, pct: dur ? Math.min(100, seg / dur * 100) : 0 };
  },
  ativo(curso, v) { return this.video === v && this.curso === curso; },

  // Carrega a API do YouTube uma vez. Sem internet, falha com uma mensagem clara.
  carregarApi() {
    if (window.YT?.Player) return Promise.resolve();
    this.api ??= new Promise((ok, falhou) => {
      const anterior = window.onYouTubeIframeAPIReady, desistir = erro => { this.api = null; script.remove(); falhou(erro); };
      window.onYouTubeIframeAPIReady = () => { anterior?.(); ok(); };
      const script = document.createElement('script');
      script.src = PLAYER.api;
      script.onerror = () => desistir(new Error('sem-rede'));
      document.head.append(script);
      setTimeout(() => { if (!window.YT?.Player) desistir(new Error('demorou')); }, 15000);
    });
    return this.api;
  },

  // Roda depois que a tela do vídeo é desenhada pela primeira vez.
  async montar(curso, v) {
    this.sair();
    Object.assign(this, { curso, video: v, perguntou: false, ultimo: null, sobre: '', posSalva: -1, salvouEm: 0, mostrouEm: 0, leve: false });
    const p = this.ver(v), dur = this.duracaoDe(curso, v);
    this.inicio = p.pos > 5 && (!dur || p.pos < dur - 10) ? p.pos : 0;
    if (!navigator.onLine) return this.mostrarSobre('offline');
    try { await this.carregarApi(); } catch { if (this.video === v) this.mostrarSobre('offline'); return; }
    if (this.video !== v || !$('#player-lugar')) return;   // você saiu da página enquanto carregava
    this.player = new YT.Player('player-lugar', {
      host: PLAYER.host, videoId: idDoYoutube(curso, v), width: '100%', height: '100%',
      playerVars: { rel: 0, playsinline: 1, iv_load_policy: 3, hl: 'pt-BR', start: Math.floor(this.inicio), ...(location.protocol === 'file:' ? {} : { origin: location.origin }) },
      events: { onReady: () => this.pronto(), onStateChange: e => this.estado(e.data), onError: e => this.mostrarSobre('erro', e.data) },
    });
  },
  // Salva a posição e desmonta o player. Roda ao sair da página do vídeo.
  sair() {
    this.pararRelogio();
    if (this.player) { this.amostrar(); this.guardarPosicao(); try { this.player.destroy(); } catch { /* já saiu */ } }
    Object.assign(this, { player: null, ultimo: null, video: null, curso: null });
  },

  // O relógio só anda com o vídeo tocando: para ao pausar, terminar, trocar de aula ou sair.
  ligarRelogio(agora = performance.now()) {
    this.salvouEm ||= agora; this.mostrouEm ||= agora;
    this.relogio ??= setInterval(() => this.passo(), PLAYER.amostraCada);
  },
  pararRelogio() { clearInterval(this.relogio); this.relogio = null; },
  // Um segundo de vídeo tocando: conta o trecho e, na hora certa, grava a posição e anda a barra.
  passo(agora = performance.now()) {
    this.amostrar(agora);
    if (agora - this.salvouEm >= PLAYER.salvarCada) { this.salvouEm = agora; this.guardarPosicao({ leve: true }); }
    if (agora - this.mostrouEm >= PLAYER.mostrarCada) { this.mostrouEm = agora; this.atualizarBarra(); if (typeof Sincronia === 'object') Sincronia.mudou(); }   // a nuvem (se ligada) também recebe, no ritmo dela
  },

  pronto() {
    const dur = this.player?.getDuration?.() || 0, v = this.video;
    // Duração que estava "a confirmar": usa a real, do player.
    if (dur > 0 && !Progresso.duracaoVideo(this.curso, v)) { Estado.video(v).duracao = minuto(dur); Estado.salvar(); }
    this.player.getIframe().title = `Vídeo: ${v.titulo}`;
    this.atualizar();
  },
  estado(s) {
    if (s === 1) {   // tocando
      this.ultimo = { t: this.player.getCurrentTime(), quando: performance.now() };
      this.ligarRelogio();
      this.esconderSobre('fim');
      this.perguntarPomodoro();
    } else {
      this.pararRelogio();
      this.amostrar();
      this.ultimo = null;
      if (s === 2) this.guardarPosicao();
      if (s === 0) {
        this.dados().pos = 0; this.posSalva = 0; this.leve = false; Estado.salvar();
        this.mostrarSobre('fim');
      }
    }
    this.atualizarInfo();
    MiniCheck.player(s);
  },

  // Olha onde o vídeo está. Se andou no ritmo normal desde a última olhada, o trecho conta.
  amostrar(agora = performance.now()) {
    const pl = this.player;
    if (!pl?.getPlayerState) return;
    if (pl.getPlayerState() !== 1) { this.ultimo = null; return; }
    const t = pl.getCurrentTime();
    if (this.ultimo) this.registrar(this.ultimo.t, t, (agora - this.ultimo.quando) / 1000, pl.getPlaybackRate?.() || 1);
    this.ultimo = { t, quando: agora };
  },
  // de/ate: posições no vídeo. parede: segundos que passaram no relógio. taxa: velocidade (1, 1.5, 2...).
  registrar(de, ate, parede, taxa = 1) {
    const andou = ate - de;
    if (andou <= 0 || andou > parede * taxa + PLAYER.folga) return false;   // pulou ou voltou: não conta
    const p = this.dados();
    p.vistos = Trechos.juntar(p.vistos, de, ate);
    p.dur = Math.round(this.player?.getDuration?.() || p.dur || this.duracaoDe(this.curso, this.video));
    Historico.assistiu(this.curso, this.video, andou, ate);   // uma linha no Histórico (js/historico.js)
    this.conferirConclusao();
    return true;
  },
  conferirConclusao() {
    const p = this.dados();
    if (p.conc || !p.dur || Trechos.soma(p.vistos) < p.dur * PLAYER.concluir) return;
    p.conc = Date.now();
    this.concluir();
  },
  // As mesmas ações do botão "Marcar como assistido": marca, soma XP, ofensiva e exercícios. No Cederj: js/telas-cederj.js.
  // XP de vídeo sai da marca, que é uma só por vídeo: assistir de novo não soma outra vez.
  concluir() {
    const { curso, video: v } = this, { visto } = fichaDaPagina(curso, v);
    if (visto || !this.cfg().concluir) {
      Estado.salvar();
      if (!visto) Interface.aviso('Você já viu 90% desta aula. Marque como assistida quando quiser.', 'certo');
      return this.atualizarInfo();
    }
    if (ehCursoPlano(curso)) return Cederj.marcarVideo(v);
    Reuso.marcar(v);
    mudou();
    const ganho = Progresso.ganho(curso, v);
    if (ganho) Interface.aviso(`Aula concluída: você assistiu 90% dela. ${ganho} em ${curso.nome}.`, 'certo', { tempo: 7000 }); else avisarItemDoVideo(curso, v);
    Efeitos.aula(null, ganho || 'Assistido');
    pedirResumo(curso, v);
  },
  // leve: só o registro deste vídeo (tocando, ou a página sumindo). Sem leve, a gravação completa (pausou, terminou, saiu).
  guardarPosicao({ leve = false } = {}) {
    const pl = this.player;
    if (!pl?.getCurrentTime || !this.video) return;
    const t = Math.round(pl.getCurrentTime()), dur = pl.getDuration?.() || 0;
    if (t < 2 && this.posSalva < 0) return;          // só abriu a página: não grava nada
    const pos = dur && t > dur - 10 ? 0 : t;          // no fim, a próxima vez começa do início
    if (pos === this.posSalva && (leve || !this.leve)) return;
    this.dados().pos = pos;
    this.posSalva = pos;
    this.leve = leve;
    if (leve) Estado.salvarVideo(this.video, Historico.lista().findLast(h => h.curso === this.curso.id && h.video === this.video.id)); else Estado.salvar();
  },

  // Pergunta uma vez por vídeo aberto, só com o Pomodoro parado.
  perguntarPomodoro() {
    if (this.perguntou || !this.cfg().perguntarPomodoro || Pomodoro.p.status !== 'parado') return;
    this.perguntou = true;
    Interface.aviso('Iniciar o Pomodoro junto?', 'relogio', { tempo: 0, acoes: [
      { texto: 'Iniciar', fazer: () => this.iniciarPomodoro() },
      { texto: 'Agora não' },
      { texto: 'Não perguntar mais', fazer: () => { this.cfg().perguntarPomodoro = false; Estado.salvar(); } },
    ] });
  },
  iniciarPomodoro() {
    if (Pomodoro.p.status !== 'parado' || !this.video) return;
    if (!ehCursoPlano(this.curso)) Pomodoro.escolherAssunto(this.curso.id, this.curso.modulos[this.video.modulo].id, this.video.id);
    Pomodoro.escolherFase('foco');
    Pomodoro.iniciar();
  },

  /* ---------- comandos ---------- */

  irPara(seg) {
    if (!this.player?.seekTo) return;
    this.ultimo = null;   // pular não conta como assistido
    const acabou = [0, 5].includes(this.player.getPlayerState?.());   // terminado ou parado no começo
    this.player.seekTo(Number(seg), true);
    if (acabou) this.player.playVideo();   // depois do fim, o salto só acontece com o vídeo tocando
    this.esconderSobre('fim');
  },
  doInicio() { this.inicio = 0; this.irPara(0); this.player?.playVideo?.(); this.atualizarInfo(); },
  // Tecla N: uma linha nova nas anotações, com o minuto atual do vídeo.
  anotar() {
    const campo = $('#nota-player');
    if (!campo) return;
    if (!$('#player-lugar') && !this.video) { this.gaveta(true); campo.focus(); campo.setSelectionRange(campo.value.length, campo.value.length); return; }   // página sem player: só abre as anotações
    if (!this.video) return;
    this.gaveta(true);
    const t = this.player?.getCurrentTime?.() ?? this.ver(this.video).pos ?? 0, texto = campo.value;
    const novo = `${texto}${texto && !texto.endsWith('\n') ? '\n' : ''}${minuto(t)} — `;
    campo.value = novo;
    Digitacao.nota(novo, this.video.id);
    this.atualizarMomentos();
    campo.focus();
    campo.setSelectionRange(novo.length, novo.length);
  },
  gaveta(abrir = !UI.gaveta) {
    UI.gaveta = abrir;
    $('.assistir-corpo')?.classList.toggle('com-gaveta', abrir);
    const g = $('.gaveta');
    if (g) g.hidden = !abrir;
    $$('[data-acao="gaveta"]').forEach(b => b.setAttribute('aria-pressed', abrir));
  },
  cinema() {
    const cfg = this.cfg();
    cfg.cinema = !cfg.cinema;
    Estado.salvar();
    $('.assistir-corpo')?.classList.toggle('cinema', cfg.cinema);
    $('.casca-assistir')?.classList.toggle('cinema', cfg.cinema);
    $$('[data-acao="cinema"]').forEach(b => b.setAttribute('aria-pressed', cfg.cinema));
  },
  deNovo() {
    const { curso, video } = this;
    this.esconderSobre();
    if (curso && video) this.montar(curso, video);
  },

  /* ---------- mensagens por cima do vídeo ---------- */

  mostrarSobre(tipo, codigo) {
    const caixa = $('.palco-sobre');
    if (!caixa || !this.video) return;
    const { curso, video: v } = this, id = idDoYoutube(curso, v), pos = this.player?.getCurrentTime?.() || this.ver(v).pos;
    const youtube = `<a class="botao ${tipo === 'fim' ? '' : 'principal'}" href="${esc(linkYoutube(id, pos))}" target="_blank" rel="noopener">${icone('externo')}Abrir no YouTube</a>`;
    const { proxima, voltar, rotuloVoltar, visto } = fichaDaPagina(curso, v);
    const conteudo = {
      offline: `${icone('alerta')}<h2>Sem internet agora</h2><p>O vídeo precisa de internet para tocar. As anotações e o resto do site continuam funcionando.</p><div class="acoes"><button class="botao principal" data-acao="playerDeNovo">${icone('trocar')}Tentar de novo</button>${youtube}</div>`,
      erro: `${icone('alerta')}<h2>Este vídeo não toca aqui</h2><p>${esc(ERROS_PLAYER[codigo] || 'O player do YouTube não conseguiu abrir este vídeo.')}</p><div class="acoes">${youtube}<button class="botao" data-acao="playerDeNovo">${icone('trocar')}Tentar de novo</button></div>${codigo ? `<details class="detalhes-erro"><summary>Detalhes</summary><p>Código do erro do YouTube: ${esc(codigo)}</p></details>` : ''}`,
      // Cobre a tela final do player, que mostra outros vídeos.
      fim: `${icone('certo')}<h2>Fim da aula</h2><p>${visto ? 'Aula marcada como assistida.' : `Você viu ${decimal(this.assistido(curso, v).pct, 0)}% de verdade.`}</p><div class="acoes">${proxima ? `<a class="botao principal" href="${esc(proxima.href)}" ${proxima.fora}>${icone('seta')}${proxima.rotulo || 'Próxima aula'}</a>` : ''}<button class="botao" data-acao="playerInicio">${icone('trocar')}Assistir de novo</button><a class="botao" href="${esc(voltar)}">${rotuloVoltar}</a></div>`,
    }[tipo];
    this.sobre = tipo;
    caixa.className = `palco-sobre ${tipo}`;
    caixa.innerHTML = conteudo;
    caixa.hidden = false;
  },
  esconderSobre(tipo) {
    const caixa = $('.palco-sobre');
    if (!caixa || (tipo && this.sobre !== tipo)) return;
    caixa.hidden = true;
    this.sobre = '';
  },

  /* ---------- partes da tela que mudam sem refazer o player ---------- */

  atualizar() {
    const { curso, video: v } = this;
    if (!v || !$('.assistir')) return;
    $('.assistir-topo').innerHTML = topoAssistir(curso, v);
    this.atualizarInfo();
    this.atualizarMomentos();
  },
  atualizarInfo() {
    const caixa = $('.assistir-info');
    if (caixa && this.video) caixa.innerHTML = infoAssistir(this.curso, this.video);
  },
  // Só a barra e os números: os botões embaixo dela ficam como estão, sem perder o foco.
  atualizarBarra() {
    const caixa = $('.assistir-info .assistido');
    if (caixa && this.video) caixa.outerHTML = assistidoHtml(this.curso, this.video);
  },
  atualizarMomentos() {
    const lista = $('.momentos');
    if (lista && this.video) lista.innerHTML = momentosHtml(Estado.verVideo(this.video).nota);
  },
};

/* ---------- a tela ---------- */

// O que muda de um curso para outro na página do vídeo: textos e destinos. O desenho é um só, para todos.
// pct: o anel. acima: a linha pequena em cima do título. proxima: { href, fora, dica, rotulo } (rotulo: no lugar de "Próxima aula"). No Cederj: js/telas-cederj.js.
function fichaDaPagina(curso, v) {
  if (ehCursoPlano(curso)) return Cederj.fichaDaPagina(v);
  const proxima = curso.videos[v.ordem + 1];
  return {
    voltar: `#/${curso.id}/aulas`, rotuloVoltar: 'Voltar às aulas', pct: Progresso.percentual(curso), acima: `${esc(v.item && v.canal || rotuloDoVideo(v))} · ${esc(curso.modulos[v.modulo].nome)}`,
    visto: Boolean(Estado.verVideo(v).visto), proxima: proxima && { href: linkAssistir(curso, proxima), fora: abreFora(curso, proxima) },
  };
}
// O Pomodoro no topo da página do vídeo, só quando está ligado. sempre: também parado, para começar por ele (páginas do Cederj).
function chipDoPomodoro({ sempre = false } = {}) {
  const p = Pomodoro.p;
  if (p.status === 'parado') return !sempre ? '' : `<button class="pomo-chip fase-${p.fase}" data-acao="pomoAlternar" data-id="assistir" data-dica="Iniciar o Pomodoro (P)">${icone('iniciar')}<span>${NOMES_FASE[p.fase]}</span><time class="pomo-tempo">${relogio(Pomodoro.restante())}</time></button>`;
  return `<button class="pomo-chip fase-${p.fase}" data-acao="${p.fase !== 'foco' && Pausa.ligada() ? 'pausaAbrir' : 'pomoAlternar'}" data-id="assistir" data-dica="${p.fase !== 'foco' && Pausa.ligada() ? 'Abrir a tela da pausa' : `${p.status === 'rodando' ? 'Pausar' : 'Continuar'} o Pomodoro (P)`}">${icone(p.status === 'rodando' ? 'pausar' : 'iniciar')}<span>${NOMES_FASE[p.fase]}</span><time class="pomo-tempo">${relogio(Pomodoro.restante())}</time></button>`;
}
function topoAssistir(curso, v) {
  const { voltar, rotuloVoltar, pct, acima } = fichaDaPagina(curso, v), cfg = Estado.dados.config.player, id = temPlayer(curso, v) && idDoYoutube(curso, v);
  const pos = Assistir.player?.getCurrentTime?.() || Assistir.ver(v).pos;
  return `<a class="botao-icone" href="${esc(voltar)}" aria-label="${rotuloVoltar}" data-dica="${rotuloVoltar}">${icone('voltar')}</a>
    <div class="assistir-titulo"><small>${acima}</small><h1>${esc(v.titulo)}</h1></div>
    <div class="assistir-anel" data-dica="Progresso em ${esc(curso.nome)}">${anel(pct, { tamanho: 52, traco: 5, dentro: `<b>${decimal(pct, pct < 10 ? 1 : 0)}%</b>` })}</div>
    ${chipDoPomodoro({ sempre: ehCursoPlano(curso) && !daTrilha(v.id) })}
    <div class="assistir-botoes">
      <button class="botao" data-acao="gaveta" aria-pressed="${UI.gaveta}">${icone('nota')}Anotações</button>
      ${temPlayer(curso, v) ? `<button class="botao so-grande" data-acao="cinema" aria-pressed="${cfg.cinema}" data-dica="Player maior">${icone('play')}Modo cinema</button>` : ''}
      ${id ? `<a class="botao" href="${esc(linkYoutube(id, pos))}" target="_blank" rel="noopener">${icone('externo')}Abrir no YouTube</a>` : ''}
    </div>`;
}

// Marcar e seguir: os botões embaixo do vídeo.
function acoesAssistir(curso, v) {
  const { visto, proxima } = fichaDaPagina(curso, v);
  return `<div class="acoes">
      <button class="botao ${visto ? '' : 'principal'}" data-acao="video" data-id="${v.id}">${icone('certo')}${visto ? 'Desmarcar' : 'Marcar como assistido'}</button>
      ${proxima ? `<a class="botao" href="${esc(proxima.href)}" ${proxima.fora}${proxima.dica ? ` data-dica="${esc(proxima.dica)}"` : ''}>${proxima.rotulo || 'Próxima aula'}${icone('seta')}</a>` : ''}
    </div>`;
}
// "Assistido de verdade": a barra e os minutos.
function assistidoHtml(curso, v) {
  const { visto } = fichaDaPagina(curso, v), { seg, pct } = Assistir.assistido(curso, v), dur = Assistir.duracaoDe(curso, v);
  return `<div class="assistido">
      <div class="linha"><span>${visto ? `${icone('certo')}Aula assistida` : 'Assistido de verdade'}</span><b>${decimal(pct, 0)}%</b></div>${barra(pct, 'Quanto do vídeo você viu de verdade')}
      <small>${minuto(seg)} de ${dur ? minuto(dur) : 'duração a confirmar'}. ${visto ? '' : `A aula é marcada sozinha aos ${PLAYER.concluir * 100}%. Pular trechos não conta.`}</small>
    </div>`;
}
function infoAssistir(curso, v) {
  const continuar = Assistir.inicio > 0 && Assistir.ativo(curso, v) ? `<span class="continuar-de">${icone('iniciar')}Continuar de ${minuto(Assistir.inicio)} <button class="link" data-acao="playerInicio">Começar do início</button></span>` : '';
  return `${assistidoHtml(curso, v)}
    ${continuar}
    ${acoesAssistir(curso, v)}${Reuso.linhaDoVideo(v)}`;
}

function momentosHtml(nota) {
  const lista = momentosDe(nota);
  return lista.length ? lista.map(m => `<li><button class="momento" data-acao="irMomento" data-id="${m.seg}" data-dica="Levar o vídeo até ${esc(m.rotulo)}">${esc(m.rotulo)}</button><span>${esc(m.texto) || '<i>sem texto</i>'}</span></li>`).join('')
    : '<li class="suave">Aperte N (ou o botão acima) para anotar o minuto atual do vídeo.</li>';
}

function telaAssistir(curso) {
  const v = curso.porId[rota().id], voltar = `<a class="botao" href="#/${curso.id}/aulas">${icone('voltar')}Voltar às aulas</a>`;
  if (!v) return `<section class="cartao assistir-vazio"><h1>Vídeo não encontrado</h1><p class="suave">Ele pode ter saído da lista do curso.</p>${voltar}</section>`;
  if (!idDoYoutube(curso, v)) return `<section class="cartao assistir-vazio"><h1>${esc(v.titulo)}</h1><p class="suave">Este vídeo ainda não tem o id do YouTube, então não dá para tocar aqui.</p><div class="acoes">${Progresso.linkVideo(curso, v) ? `<a class="botao principal" href="${esc(Progresso.linkVideo(curso, v))}" target="_blank" rel="noopener">${icone('externo')}Abrir no YouTube</a>` : ''}${voltar}</div></section>`;
  if (!ehCursoPlano(curso) && Pratica.bloqueia(curso, v)) return telaTrava(curso, v);   // vídeo novo esperando a prática (js/pratica.js)
  return paginaDaAula(curso, v, `<div class="palco-moldura"><div id="player-lugar"><div class="palco-carregando">${icone('play')}<span>Carregando o vídeo…</span></div></div><div class="palco-sobre" role="status" hidden></div></div>
        <div class="assistir-info">${infoAssistir(curso, v)}</div>`);
}
// A página de uma aula: topo, palco (o vídeo, ou outro conteúdo no Cederj) e, ao lado, a gaveta de anotações.
const temPlayer = (curso, v) => !ehCursoPlano(curso) || Cederj.tocaNoSite(v);   // só o Cederj tem aula sem player: mini-aula, playlist, canal e busca
function paginaDaAula(curso, v, palco) {
  UI.gaveta ??= true;
  const player = temPlayer(curso, v), cinema = player && Estado.dados.config.player.cinema, nota = Estado.verVideo(v).nota || '';
  return `<div class="assistir" data-video="${esc(v.id)}">
    <header class="assistir-topo">${topoAssistir(curso, v)}</header>
    ${player && location.protocol === 'file:' ? `<p class="recado">${icone('alerta')}<span>Você abriu o site direto do arquivo. Para o vídeo tocar aqui, abra pelo endereço do site.</span></p>` : ''}
    <div class="assistir-corpo ${cinema ? 'cinema' : ''} ${UI.gaveta ? 'com-gaveta' : ''}">
      <div class="palco">
        ${palco}
      </div>
      <aside class="gaveta cartao" aria-label="Anotações da aula" ${UI.gaveta ? '' : 'hidden'}>
        <div class="titulo-secao"><h2>Anotações</h2>${player ? `<button class="botao pequeno" data-acao="anotarMinuto" data-dica="Atalho: N">${icone('mais')}Neste minuto</button>` : ''}</div>
        ${player ? `<ul class="momentos">${momentosHtml(nota)}</ul>` : ''}
        <label class="campo"><span>Suas anotações desta aula</span><textarea id="nota-player" rows="10" data-digitou="nota" data-id="${esc(v.id)}" placeholder="O que você aprendeu? O que ficou confuso?">${esc(nota)}</textarea></label>
        ${player ? `<p class="miudo">${ehCursoPlano(curso) ? '' : 'São as mesmas anotações da janela do vídeo. '}Uma linha que começa com o minuto (12:40) vira um atalho para aquele ponto.</p>` : ''}
        ${Caderno.botao(Caderno.chaveDoVideo(v))}
      </aside>
    </div>
  </div>`;
}

/* ---------- ajustes ---------- */

function ajustesPlayer() {
  const c = Estado.dados.config.player;
  return `<section class="cartao"><h2>Vídeos dentro do site</h2><p class="suave">O player é o oficial do YouTube. O tempo de vídeo não vira tempo de foco: só o Pomodoro conta.</p>
    ${chaveLiga('Assistir dentro do site', 'player.dentro', c.dentro, 'Desligado, "Assistir" abre o YouTube em outra aba, como antes')}
    ${chaveLiga('Marcar a aula sozinho aos 90%', 'player.concluir', c.concluir, 'Conta só o que você viu de verdade. Pular trechos não conta')}
    ${chaveLiga('Perguntar se inicio o Pomodoro ao dar play', 'player.perguntarPomodoro', c.perguntarPomodoro, 'Só quando o Pomodoro está parado, uma vez por vídeo')}
    ${chaveLiga('Modo cinema', 'player.cinema', c.cinema, 'Player maior no computador')}</section>`;
}
