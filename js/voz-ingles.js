/* =====================================================================
   INGLÊS: a voz (pronúncia), só com a API de voz do próprio navegador
   ---------------------------------------------------------------------
   Nada é baixado e nenhum serviço de fora é chamado: só speechSynthesis.
   - O botão de ouvir aparece SEMPRE. Se o navegador não tiver voz, um
     aviso gentil aparece uma vez por sessão, e o estudo segue normal.
   - A voz em inglês mais natural do aparelho é escolhida sozinha (veja
     pontos()). A voz e a velocidade ficam SÓ neste aparelho (fora do
     backup e da nuvem), porque as vozes mudam de aparelho para aparelho.
   - Leitura automática: no máximo uma vez por cartão e por lado. Virar,
     responder ou trocar de cartão interrompe a fala que estava tocando.
   - Só o texto em inglês é falado: nunca o português, rótulos ou símbolos.
   ===================================================================== */

const CHAVE_VOZ = 'constante:voz-ingles';   // { nome: '' (automática) ou o nome da voz, velocidade }
const VELOCIDADES_VOZ = [0.7, 0.85, 0.95, 1, 1.1];
const VELOCIDADE_PADRAO = 0.95;
const AVISO_SEM_VOZ = 'Este navegador não tem voz em inglês. Para ouvir com voz natural e de graça, abra o site no Microsoft Edge ou no Google Chrome, ou use o celular. No Linux, Brave e Firefox costumam não ter vozes.';
// Vozes da Apple de boa qualidade (macOS e iPhone).
const VOZES_APPLE = /\b(samantha|ava|allison|evan|nathan|susan|tom|zoe|joelle|noelle|nicky|aaron|karen|daniel|moira|serena|kate|oliver)\b/i;
// Vozes conhecidas por soar robóticas: só ficam se não houver outra.
const VOZES_FRACAS = /espeak|compact|mbrola|festival|pico\b|robot/i;

const Voz = {
  vozes: [],        // vozes em inglês deste aparelho, da melhor para a pior
  procurou: false,  // já acabaram as tentativas de ler a lista
  ouvindo: null,    // o speechSynthesis em que o evento voiceschanged já foi ligado
  vez: 0,           // cada fala ganha um número: uma fala antiga que termina depois não continua
  vigia: 0,         // relógio contra o travamento do Chrome nas vozes online
  ultimaAuto: '',   // o último cartão e lado lidos sozinhos (nunca lê duas vezes o mesmo)
  avisados: {},     // reserva, se o navegador não deixar usar sessionStorage

  // A API de voz do navegador, ou null. Lida sempre de novo (os testes trocam o objeto).
  api() {
    const s = globalThis.speechSynthesis;
    return s && typeof s.speak === 'function' && typeof globalThis.SpeechSynthesisUtterance === 'function' ? s : null;
  },

  /* ---------- a lista de vozes ---------- */

  // Lê a lista agora, a cada voiceschanged e mais algumas vezes nos primeiros segundos. Nunca espera nada.
  iniciar() {
    const s = this.api();
    if (!s) { this.procurou = true; return; }
    this.ler();
    if (this.ouvindo !== s) {
      this.ouvindo = s;
      const aoMudar = () => this.ler();
      if (typeof s.addEventListener === 'function') s.addEventListener('voiceschanged', aoMudar); else s.onvoiceschanged = aoMudar;
    }
    const tempos = [250, 700, 1500, 3000, 5000];
    tempos.forEach((ms, i) => setTimeout(() => { this.ler(); if (i === tempos.length - 1) { this.procurou = true; this.mudouLista(); } }, ms));
  },
  ler() {
    let lista = [];
    try { lista = [...(this.api()?.getVoices() || [])]; } catch { lista = []; }
    const antes = this.vozes.map(v => `${v.name}|${v.lang}`).join();
    this.vozes = lista.filter(v => /^en([-_]|$)/i.test(String(v.lang || ''))).sort((a, b) => this.pontos(b) - this.pontos(a) || String(a.name).localeCompare(String(b.name)));
    if (this.vozes.map(v => `${v.name}|${v.lang}`).join() !== antes) this.mudouLista();
  },
  // A lista mudou: só a tela de Ajustes do Inglês mostra as vozes. Não redesenha com uma janela aberta ou uma lista em uso.
  mudouLista() {
    if (typeof rota !== 'function' || typeof Catalogo === 'undefined' || !Object.keys(Catalogo.cursos).length) return;
    const r = rota();
    if (ehCursoCartoes(r.curso) && r.aba === 'configurar' && !$('#janela')?.open && !document.activeElement?.matches?.('select')) desenhar();
  },
  // Ranking: naturais/neurais > Google > Apple de boa qualidade > padrão do sistema em en-US > qualquer outra.
  // Dentro do mesmo grupo: americano > britânico > outro inglês. As robóticas vão para o fim.
  nivel(v) {
    const nome = String(v.name || ''), lang = String(v.lang || '').replace('_', '-').toLowerCase();
    if (VOZES_FRACAS.test(nome)) return 0;
    if (/natural|neural|online|premium|enhanced|siri/i.test(nome)) return 5;
    if (/google/i.test(nome)) return 4;
    if (VOZES_APPLE.test(nome)) return 3;
    if (v.default && lang === 'en-us') return 2;
    return 1;
  },
  pontos(v) {
    const lang = String(v.lang || '').replace('_', '-').toLowerCase();
    return this.nivel(v) * 10 + (lang === 'en-us' ? 3 : lang === 'en-gb' ? 2 : 1);
  },
  natural(v) { return this.nivel(v) === 5; },

  /* ---------- o que fica só neste aparelho ---------- */

  prefs() {
    let p = {};
    try { p = JSON.parse(localStorage.getItem(CHAVE_VOZ) || '{}') || {}; } catch { p = {}; }
    return { nome: typeof p.nome === 'string' ? p.nome.slice(0, 200) : '', velocidade: VELOCIDADES_VOZ.includes(p.velocidade) ? p.velocidade : VELOCIDADE_PADRAO };
  },
  mudarPrefs(campo, valor) {
    const p = this.prefs();
    if (campo === 'nome') p.nome = String(valor || '').slice(0, 200);
    else if (campo === 'velocidade' && VELOCIDADES_VOZ.includes(Number(valor))) p.velocidade = Number(valor);
    else return;
    try { localStorage.setItem(CHAVE_VOZ, JSON.stringify(p)); } catch { /* sem espaço: vale só até fechar a página */ }
  },
  // A escolhida na lista (se ela já chegou) ou a melhor do ranking. null = deixa o navegador usar a padrão.
  escolhida() {
    const nome = this.prefs().nome;
    return (nome && this.vozes.find(v => v.name === nome)) || this.vozes[0] || null;
  },

  /* ---------- o texto que vai ser falado ---------- */

  // Só o inglês, sem marcações: "sb/sth" vira "someone or something", "/" vira "or", reticências somem.
  // Com lacuna = true, o buraco é lido como "blank".
  limpar(t, lacuna = false) {
    return String(t || '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/[A-Za-z’']*_+/g, lacuna ? ' blank ' : ' ')
      .replace(/\bsb\/sth\b/gi, 'someone or something').replace(/\bsth\b/gi, 'something').replace(/\bsb\b/gi, 'someone')
      .replace(/\s*\/\s*/g, ' or ')
      .replace(/\.\.\.|…/g, ' ')
      .replace(/\s*[—–]\s*/g, ', ')
      .replace(/[“”"()[\]{}]/g, '')
      .replace(/×/g, ' times ')
      .replace(/\s+([,.?!;:])/g, '$1')
      .replace(/\s+/g, ' ').trim();
  },
  // A frase da produção com a resposta no lugar dos buracos. Se não der para encaixar, usa a frase de exemplo.
  fraseCompleta(c) {
    const buraco = "[A-Za-z’']*_+", grupo = new RegExp(`${buraco}(?:\\s+${buraco})*`, 'g'), um = new RegExp(buraco, 'g');
    const lacuna = String(c.lacuna || ''), resp = String(c.resposta || '').trim();
    if (!lacuna || !resp) return c.exemplo || '';
    const partes = resp.split(/\s*(?:\.\.\.|…)\s*/).filter(Boolean), grupos = lacuna.match(grupo) || [];
    if (grupos.length === partes.length) { let i = 0; return lacuna.replace(grupo, () => partes[i++]); }
    const palavras = resp.replace(/\.\.\.|…/g, ' ').split(/\s+/).filter(Boolean), buracos = lacuna.match(um) || [];
    if (buracos.length === palavras.length) { let i = 0; return lacuna.replace(um, () => palavras[i++]); }
    return c.exemplo || '';
  },
  // O que falar em cada lado. auto = leitura automática (a frente da produção nunca é lida sozinha).
  textos(c, modo, revelado, auto = false) {
    // Slang: na frente só a expressão (a frase não aparece lá); no verso, a expressão e o exemplo. A frente da produção não é lida.
    if (c.colecao === 'slang') return modo === 'p' && !revelado ? [] : revelado ? [this.limpar(c.palavra), this.limpar(c.exemplo)] : [this.limpar(c.palavra)];
    if (c.colecao === 'phrasal') return [this.limpar(c.exemplo || c.palavra)];   // a frase de exemplo, nos dois lados
    if (modo === 'p' && !revelado) return auto ? [] : [this.limpar(c.lacuna, true)];
    if (modo === 'p') return auto ? [this.limpar(this.fraseCompleta(c))] : [this.limpar(c.palavra), this.limpar(this.fraseCompleta(c))];
    return [this.limpar(c.palavra), this.limpar(c.exemplo)];
  },

  /* ---------- falar e parar ---------- */

  // Fala os textos em ordem, com uma pausa curta entre a palavra e a frase. Devolve true se tentou falar.
  falar(textos, { auto = false } = {}) {
    this.parar();
    const s = this.api();
    // Cada texto vira frases curtas (o Chrome trava em falas longas). fim = acaba um texto: pausa maior depois.
    const frases = textos.filter(Boolean).flatMap(t => { const f = String(t).split(/(?<=[.!?])\s+/).filter(Boolean); return f.map((x, i) => ({ x, fim: i === f.length - 1 })); });
    if (!frases.length) return false;
    if (!s) { if (!auto) this.semVoz(); return false; }
    // O navegador só deixa falar sozinho depois de um toque ou clique na página.
    if (auto && navigator.userActivation && !navigator.userActivation.hasBeenActive) { this.dicaAuto(); return false; }
    const vez = this.vez, voz = this.escolhida(), velocidade = this.prefs().velocidade;
    let comecou = false;
    const dizer = i => {
      if (vez !== this.vez) return;
      if (i >= frases.length) return this.pararVigia();
      const u = new globalThis.SpeechSynthesisUtterance(frases[i].x);
      u.lang = voz ? String(voz.lang).replace('_', '-') : 'en-US';   // sem voz escolhida, o navegador usa a padrão em inglês
      if (voz) u.voice = voz;
      u.rate = velocidade;
      u.onstart = () => { comecou = true; };
      u.onend = () => { comecou = true; if (vez === this.vez) setTimeout(() => dizer(i + 1), frases[i].fim ? 350 : 120); };
      u.onerror = e => {
        if (vez !== this.vez) return;
        const erro = e?.error || '';
        if (erro === 'interrupted' || erro === 'canceled') return;
        this.vez++; this.pararVigia();
        if (erro === 'not-allowed') { if (auto) this.dicaAuto(); return; }
        if (!auto) this.semVoz();
      };
      try { s.speak(u); s.resume?.(); }   // resume(): o Chrome às vezes começa "pausado" depois de um cancel()
      catch { this.vez++; if (!auto) this.semVoz(); }
    };
    dizer(0);
    if (voz && voz.localService === false) this.vigiar(vez);
    // Sem nenhuma voz na lista e nada começou: o navegador não tem voz de verdade.
    if (!this.vozes.length) setTimeout(() => { if (vez === this.vez && !comecou && !s.speaking) { this.vez++; if (!auto) this.semVoz(); } }, 2500);
    return true;
  },
  parar() {
    this.vez++;
    this.pararVigia();
    try { this.api()?.cancel(); } catch { /* nada tocando */ }
  },
  // O Chrome corta as vozes online depois de uns 15 s. Pausar e retomar de 10 em 10 s, só enquanto fala, evita isso.
  vigiar(vez) {
    this.pararVigia();
    const id = setInterval(() => {
      const s = this.api();
      if (vez !== this.vez || !s?.speaking) { clearInterval(id); if (this.vigia === id) this.vigia = 0; return; }
      if (!s.paused) { s.pause(); s.resume(); }
    }, 10000);
    this.vigia = id;
  },
  pararVigia() { if (this.vigia) clearInterval(this.vigia); this.vigia = 0; },

  /* ---------- avisos (uma vez por sessão, sem travar o estudo) ---------- */

  jaAvisou(tipo) {
    const chave = `constante:voz-aviso:${tipo}`;
    try { if (sessionStorage.getItem(chave)) return true; sessionStorage.setItem(chave, '1'); return false; }
    catch { if (this.avisados[tipo]) return true; this.avisados[tipo] = true; return false; }
  },
  semVoz() { if (!this.jaAvisou('sem-voz')) Interface.aviso(AVISO_SEM_VOZ, 'alerta', { tempo: 20000, acoes: [{ texto: 'Entendi' }] }); },
  dicaAuto() { if (!this.jaAvisou('auto')) Interface.aviso('Toque em ouvir uma vez para ativar a voz automática.', '', { tempo: 6000 }); },

  /* ---------- leitura automática na sessão de estudo ---------- */

  // Chamada depois de desenhar a tela de estudo. Lê só quando o cartão ou o lado mudou.
  automatico() {
    if (typeof rota !== 'function' || rota().aba !== 'estudar' || !ehCursoCartoes(rota().curso)) return;
    const a = SessaoIngles.atual, c = a && DeckIngles.cartao(a.id);
    if (!c) { if (this.ultimaAuto) { this.ultimaAuto = ''; this.parar(); } return; }
    const chave = `${a.id}|${a.modo}|${SessaoIngles.inicio}|${SessaoIngles.revelado ? 'verso' : 'frente'}`;
    if (chave === this.ultimaAuto) return;
    this.ultimaAuto = chave;
    this.parar();   // virou, respondeu ou trocou de cartão: a fala anterior para
    const cfg = DadosIngles.config();
    if (cfg.semVoz) return;
    const ler = a.modo === 'r' ? (SessaoIngles.revelado ? cfg.lerVerso : cfg.lerFrente) : SessaoIngles.revelado && cfg.lerProducao;
    if (ler) this.falar(this.textos(c, a.modo, SessaoIngles.revelado, true), { auto: true });
  },
  // Saiu da tela de estudo: para de falar, e na volta o cartão pode ser lido de novo.
  sair() { this.ultimaAuto = ''; this.parar(); },
};

Voz.iniciar();
