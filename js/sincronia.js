/* =====================================================================
   BACKUP NA NUVEM (opcional, liga em Ajustes > Conta)
   ---------------------------------------------------------------------
   Grava o progresso (o mesmo formato do arquivo exportado, comprimido)
   em dados_privados: alguns segundos depois de cada mudança, no máximo
   1 vez por minuto, e ao esconder ou fechar a página.

   Nunca sobrescreve sem perguntar: o banco guarda uma "revisão" que
   sobe a cada gravação. O site só grava por cima da revisão que ele
   viu. Se outro aparelho gravou antes (ou se é a primeira vez neste
   aparelho e os dois são diferentes), aparece "Qual manter?".
   Antes de qualquer troca, o que vai ser substituído fica guardado.

   Sem internet: marca "pendente" e envia quando a conexão voltar.
   Estado deste aparelho em 'constante:nuvem-sync' (fora dos dados).
   ===================================================================== */

const CHAVE_SYNC = 'constante:nuvem-sync';
const CHAVE_ANTES_DA_NUVEM = 'constante:antes-da-nuvem:';   // cópia local antes de trazer a da nuvem (aparece em Ajustes > Cópias)
const ESPERA_ENVIO = 8000, INTERVALO_MINIMO = 60000, LIMITE_BLOCO = 1500000;

const Sincronia = {
  pausado: false,      // há uma diferença esperando a pessoa decidir
  espera: ESPERA_ENVIO, intervalo: INTERVALO_MINIMO,   // (os testes encurtam)
  enviando: false,
  avisouFalha: false,
  relogio: null,

  ler() { try { return JSON.parse(localStorage.getItem(CHAVE_SYNC) || '{}'); } catch { return {}; } },
  gravar(mais) { try { localStorage.setItem(CHAVE_SYNC, JSON.stringify({ ...this.ler(), ...mais })); } catch { /* sem espaço */ } },
  ligado: () => Boolean(Estado.dados.config.nuvemBackup && Nuvem.logado() && Conta.perfil),
  textoLocal: () => JSON.stringify({ app: 'constante', ...Estado.dados }),
  async resumoHash(t) { return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))), x => x.toString(16).padStart(2, '0')).join('').slice(0, 32); },

  // Chamado por Estado.salvar: marca a mudança e agenda o envio.
  mudou() {
    this.gravar({ mudouEm: Date.now() });
    if (!this.ligado() || this.pausado) return;
    this.gravar({ pendente: true });
    this.agendar(this.espera);
  },
  agendar(ms) {
    clearTimeout(this.relogio);
    const s = this.ler(), espera = Math.max(ms, (s.enviadoEm || 0) + this.intervalo - Date.now());
    this.relogio = setTimeout(() => this.enviar(), espera);
  },

  async enviar({ keepalive = false } = {}) {
    if (!this.ligado() || this.pausado || this.enviando) return;
    const s = this.ler();
    if (s.uid && s.uid !== Nuvem.usuarioId()) return this.conferir();   // outra conta neste aparelho: confere antes
    this.enviando = true;
    try {
      const texto = this.textoLocal(), hash = await this.resumoHash(texto);
      if (s.revisao && hash === s.hash) { this.gravar({ pendente: false }); return; }
      const bloco = await Compactar.texto(texto);
      if (bloco.length > LIMITE_BLOCO) { Interface.aviso('Seu progresso ficou grande demais para o backup na nuvem. Use "Exportar tudo" em Ajustes.', 'alerta', { tempo: 12000 }); return; }
      const r = await Nuvem.gravarDados(bloco, Estado.dados.versao, s.uid === Nuvem.usuarioId() ? s.revisao : 0, { keepalive });
      if (r.ok) { this.gravar({ uid: Nuvem.usuarioId(), revisao: r.dados.revisao, hash, enviadoEm: Date.now(), pendente: false, falhou: false }); this.avisouFalha = false; desenharSeAjustes(); return; }
      if (r.conflito) return void this.conferir();
      this.gravar({ pendente: true, falhou: true });
      if (!this.avisouFalha) { this.avisouFalha = true; Interface.aviso('Backup na nuvem: sem conexão agora. Envio depois, sozinho.', '', { tempo: 7000 }); }
      this.agendar(5 * 60000);
    } finally { this.enviando = false; }
  },
  async enviarAgora() { clearTimeout(this.relogio); await this.enviar(); },

  // Ao entrar ou ao ligar o backup: compara a nuvem com o aparelho.
  async conferir() {
    if (!Nuvem.logado() || !Conta.perfil || !Estado.dados.config.nuvemBackup) return;
    const r = await Nuvem.lerDados();
    if (!r.ok) { this.gravar({ pendente: true }); return; }
    const nuvem = r.dados, s = this.ler(), eu = Nuvem.usuarioId(), texto = this.textoLocal(), hash = await this.resumoHash(texto);
    if (!nuvem) { this.gravar({ uid: eu, revisao: 0, hash: '' }); this.pausado = false; return this.enviar(); }   // nuvem vazia: só envia
    if (s.uid === eu && s.revisao === nuvem.revisao) { this.pausado = false; return hash !== s.hash ? this.enviar() : undefined; }   // nada mudou lá
    let textoNuvem;
    try { textoNuvem = await Compactar.abrir(nuvem.conteudo); } catch { return Interface.aviso('Não consegui abrir a cópia da nuvem.', 'alerta'); }
    const hashNuvem = await this.resumoHash(textoNuvem);
    if (hashNuvem === hash) { this.gravar({ uid: eu, revisao: nuvem.revisao, hash, pendente: false }); this.pausado = false; return; }
    this.pausado = true;   // diferentes: pergunta
    this.perguntar(textoNuvem, nuvem);
  },

  // Resumo de um progresso (XP, vídeos assistidos e última atividade), sem mexer no atual.
  resumoDe(texto) {
    const atual = Estado.dados;
    try {
      const d = JSON.parse(texto); delete d.app;
      Estado.dados = Estado.ajeitar(Migracao.executar(d));
      const videos = Object.values(Estado.dados.cursos).reduce((t, f) => t + Object.values(f.videos).filter(v => v.visto).length, 0);
      const dias = [...Object.keys(Estado.dados.dias), ...Estado.dados.sessoes.map(s => s.dia), ...Estado.dados.historico.map(h => chaveDia(new Date(h.quando)))].sort();
      return { xp: Progresso.xp(), videos, ultima: dias.at(-1) || '' };
    } catch { return { xp: 0, videos: 0, ultima: '' }; } finally { Estado.dados = atual; }
  },
  perguntar(textoNuvem, nuvem) {
    const aqui = this.resumoDe(this.textoLocal()), la = this.resumoDe(textoNuvem), s = this.ler();
    const data = ms => ms ? new Date(ms).toLocaleString('pt-BR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'sem data';
    const cartao = (titulo, ic, r, quando, id) => `<button class="opcao-sync" data-sync="${id}">${icone(ic)}<strong>${titulo}</strong>
      <small>Mudou em ${data(quando)}</small><span>${decimal(r.xp, 0)} XP · ${plural(r.videos, 'vídeo assistido', 'vídeos assistidos')}</span><small>Última atividade: ${r.ultima ? dataCurta(r.ultima) : 'nenhuma'}</small></button>`;
    const d = Interface.janela(`<h2>Qual manter?</h2>
      <p class="suave">O progresso deste aparelho é diferente do que está na nuvem. Escolha qual fica. Nada é apagado sem você escolher.</p>
      <div class="sync-escolha">${cartao('Neste aparelho', 'hoje', aqui, s.mudouEm, 'local')}${cartao('Na nuvem', 'enviar', la, Date.parse(nuvem.atualizado_em), 'nuvem')}</div>
      <label class="liga"><span>Baixar também o outro como arquivo (recomendado)<small>Assim você fica com os dois.</small></span><input type="checkbox" id="sync-baixar" checked></label>
      <p class="miudo">Antes de trocar, o site guarda uma cópia do que vai ser substituído.</p>
      <div class="acoes fim"><button class="botao" data-sync="depois">Decidir depois</button></div>`, { classe: 'larga' });
    d.onclick = async e => {
      const b = e.target.closest('[data-sync]');
      if (!b) return;
      const baixar = $('#sync-baixar', d)?.checked;
      Interface.fechar();
      if (b.dataset.sync === 'depois') { Interface.aviso('Backup na nuvem pausado até você escolher (Ajustes > Conta).', '', { tempo: 8000 }); return desenharSeAjustes(); }
      if (b.dataset.sync === 'local') return this.ficarComLocal(textoNuvem, nuvem, baixar);
      this.ficarComNuvem(textoNuvem, nuvem, baixar);
    };
  },
  guardarCopia(chave, texto) { try { localStorage.setItem(chave, texto); } catch { /* sem espaço: o arquivo baixado cobre */ } },
  async ficarComLocal(textoNuvem, nuvem, baixar) {
    this.guardarCopia('constante:nuvem-substituida', textoNuvem);   // a da nuvem, guardada aqui antes de ser trocada
    if (baixar) baixarTexto(textoNuvem, `constante-da-nuvem-${chaveDia()}.json`);
    this.gravar({ uid: Nuvem.usuarioId(), revisao: nuvem.revisao, hash: '' });
    this.pausado = false;
    await this.enviar();
    Interface.aviso('Pronto: a nuvem agora tem o progresso deste aparelho.', 'certo');
  },
  ficarComNuvem(textoNuvem, nuvem, baixar) {
    const local = this.textoLocal();
    this.guardarCopia(CHAVE_ANTES_DA_NUVEM + chaveDia(), local);   // aparece em Ajustes > Cópias, para restaurar
    if (baixar) baixarTexto(local, `constante-deste-aparelho-${chaveDia()}.json`);
    this.pausado = true;   // não envia nada durante a troca
    trocarDados(() => Estado.importar(textoNuvem));
    this.pausado = false;
    this.resumoHash(this.textoLocal()).then(hash => this.gravar({ uid: Nuvem.usuarioId(), revisao: nuvem.revisao, hash, pendente: false }));
  },

  aoEntrar() { if (Estado.dados.config.nuvemBackup) this.conferir(); },
  ligar(sim) {
    Estado.dados.config.nuvemBackup = Boolean(sim);
    Estado.salvar();
    if (sim) this.conferir(); else { clearTimeout(this.relogio); this.pausado = false; }
    desenharSeAjustes();
  },
  ligarEventos() {
    addEventListener('online', () => { if (this.ler().pendente) this.enviar(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.ler().pendente) this.enviar(); });
    addEventListener('pagehide', () => { if (this.ler().pendente) this.enviar({ keepalive: true }); });
    setInterval(() => { if (this.ler().pendente) this.enviar(); }, 5 * 60000);
  },
};

const desenharSeAjustes = () => { if (rota().aba === 'ajustes' && !$('#janela').open) desenhar(); };

// Dentro de Ajustes > Conta: o interruptor e a situação do backup.
function cartaoBackupNuvem() {
  const s = Sincronia.ler(), on = Boolean(Estado.dados.config.nuvemBackup);
  const quando = s.enviadoEm ? new Date(s.enviadoEm).toLocaleString('pt-BR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
  const situacao = !on ? 'Desligado. O progresso fica só neste aparelho.'
    : Sincronia.pausado ? 'Pausado: o aparelho e a nuvem estão diferentes. Escolha qual manter.'
    : s.pendente && s.falhou ? 'Esperando a conexão para enviar.'
    : s.pendente ? 'Enviando em instantes…'
    : quando ? `Tudo salvo na nuvem. Último envio: ${quando}.` : 'Conferindo…';
  return `<div class="backup-nuvem"><label class="liga"><span>Backup na nuvem<small>Guarda o seu progresso na sua conta, para usar em outro aparelho. Só você vê.</small></span><input type="checkbox" role="switch" data-acao="backupNuvem" ${on ? 'checked' : ''}></label>
    <p class="miudo">${situacao}</p>
    ${on ? `<div class="acoes">${Sincronia.pausado ? '<button class="botao pequeno" data-acao="resolverBackup">Escolher qual manter</button>' : '<button class="botao pequeno" data-acao="enviarBackup">Enviar agora</button>'}</div>` : ''}</div>`;
}
