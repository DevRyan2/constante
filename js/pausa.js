/* =====================================================================
   TELA DE PAUSA DO POMODORO
   ---------------------------------------------------------------------
   Quando o foco acaba, o site escurece de leve e mostra o tempo da pausa
   no meio da tela. Dá para sair a qualquer momento: Esc, o X, "Pular pausa",
   clicar fora do cartão, deslizar o cartão para baixo ou o botão voltar
   do celular. Fechar a tela NÃO cancela a pausa: ela continua contando e
   aparece um indicador pequeno no canto, que reabre a tela.

   O tempo vem do Pomodoro, que guarda a hora em que a fase termina: com a
   aba em segundo plano ou a tela apagada, ao voltar o tempo está certo.
   A pausa não soma horas de foco. Pode ser desligada em Ajustes > Pomodoro.
   ===================================================================== */

const Pausa = {
  video: null,   // o vídeo que estava tocando quando o foco acabou: volta a tocar no fim da pausa

  ligada: () => Boolean(Estado.dados.config.pomodoro.escurecer),
  // Uma pausa (curta ou longa) está em andamento, rodando ou pausada.
  emPausa: () => Pomodoro.p.status !== 'parado' && Pomodoro.p.fase !== 'foco',
  aberta: () => Boolean($('#pausa')?.open),
  // O indicador do canto aparece com a tela fechada. Na página do vídeo, o Pomodoro do topo faz esse papel.
  mostrandoIndicador() { return this.ligada() && this.emPausa() && !this.aberta() && rota().aba !== 'assistir'; },

  /* ---------- o foco acabou e a pausa começou ---------- */

  comecou() {
    if (!this.ligada() || !this.emPausa()) return;
    // Vídeo tocando? Para ele, e lembra para continuar depois.
    const pl = Assistir.player;
    if (pl?.getPlayerState?.() === 1) { pl.pauseVideo(); this.video = Assistir.video; }
    this.abrir();
  },

  abrir() {
    const d = $('#pausa');
    if (!d || !this.emPausa()) return this.sincronizar();
    this.desenhar();
    if (!d.open) {
      d.showModal();
      // O botão voltar do celular fecha a tela em vez de sair do site.
      if (!history.state?.pausa && !this.voltando) history.pushState({ ...history.state, pausa: true }, '');
    }
    this.sincronizar();   // (redesenha o cartão: o foco vai depois)
    $('.pausa-pular', d)?.focus();
  },

  desenhar() {
    const p = Pomodoro.p, longa = p.fase === 'longa', pausada = p.status === 'pausado';
    const foco = document.activeElement?.closest?.('#pausa button'), qual = foco && $$('#pausa button').indexOf(foco);   // redesenhar não tira o foco do botão
    $('#pausa').innerHTML = `<div class="pausa-cartao" role="document">
      <span class="pausa-puxador" aria-hidden="true"></span>
      <button class="botao-icone pausa-fechar" data-pausa="fechar" aria-label="Fechar (a pausa continua)">${icone('fechar')}</button>
      <p class="pausa-tipo">${icone('lua')}${longa ? 'Pausa longa' : 'Pausa curta'}</p>
      <h2 id="pausa-titulo">Hora de pausar</h2>
      <time class="pomo-tempo pausa-tempo" aria-live="off">${relogio(Pomodoro.restante())}</time>
      <p class="pausa-frase">${esc(this.fraseDaPausa())}</p>
      <p class="pausa-estado">${pausada ? 'Pausa parada. Toque em Continuar para o tempo voltar a contar.' : `Termina às ${hora(p.fim)}.`}</p>
      <div class="acoes">
        ${pausada ? `<button class="botao" data-pausa="continuar">${icone('iniciar')}Continuar</button>` : ''}
        <button class="botao pausa-pular" data-pausa="pular">${icone('pular')}Pular pausa</button>
        <button class="botao principal" data-pausa="fechar">Fechar</button>
      </div>
      <p class="miudo">Fechar não cancela a pausa: o tempo continua no canto da tela.</p>
    </div>`;
    if (foco) $$('#pausa button')[qual]?.focus({ preventScroll: true });
  },

  // Fecha a tela. A pausa continua contando.
  fechar() {
    const d = $('#pausa');
    if (d?.open) d.close();
    this.limparHistorico();
    this.sincronizar();
  },
  // A tela também pode fechar por fora (o voltar do Android fecha a janela sozinho).
  // Um aviso de "fechou" que chega atrasado (tela do celular apagada) não pode mexer numa tela já reaberta.
  aoFechar() {
    if ($('#pausa').open) return;
    this.limparHistorico();
    this.sincronizar();
  },
  // Tira a marca que o botão voltar usaria, uma vez só (o "voltar" do navegador demora um instante).
  voltando: false,
  limparHistorico() {
    if (!history.state?.pausa || this.voltando) return;
    this.voltando = true;
    history.back();
  },

  pular() {
    if (this.emPausa()) Pomodoro.pular();
    this.fechar();
    this.retomarVideo();
    this.convidar('Pausa pulada. Bora voltar?');
  },

  // Uma frase gentil por pausa (js/frases-pausa.js), sem repetir as últimas 5. A mesma frase fica até a pausa acabar.
  frase: null,
  fraseDaPausa() {
    const p = Pomodoro.p, tipo = p.fase === 'longa' ? 'longa' : 'curta', chave = `${p.id}-${tipo}`;
    if (this.frase?.chave === chave) return this.frase.texto;
    const lista = (typeof FRASES_PAUSA === 'object' && FRASES_PAUSA[tipo]) || [];
    if (!lista.length) return 'Levante, beba água e descanse os olhos.';
    const recentes = Estado.dados.celebrados.frasesPausa ??= [];
    const livres = lista.filter(f => !recentes.includes(f)), opcoes = livres.length ? livres : lista;
    const texto = opcoes[Math.floor(Math.random() * opcoes.length)];
    recentes.push(texto);
    recentes.splice(0, Math.max(0, recentes.length - 5));
    Estado.salvar();
    this.frase = { chave, texto };
    return texto;
  },

  /* ---------- a pausa acabou ---------- */

  // O vídeo NÃO volta sozinho e o foco NÃO começa sozinho: você pode não estar no computador.
  // Os dois voltam quando você toca em "Começar o foco".
  acabou(atrasado = false) {
    this.fechar();
    this.sincronizar();
    if (!atrasado) Som.tocar();
    const foco = Pomodoro.p.status === 'rodando' && Pomodoro.p.fase === 'foco';   // "Iniciar o próximo foco sozinho" ligado
    Aviso.mostrar('Fim da pausa', foco ? 'O próximo foco já começou.' : 'Pausa acabou. Bora voltar?', { clique: () => this.aceitar() });
    if (foco) return Interface.aviso('Pausa acabou. O próximo foco já começou.', 'certo', { tempo: 8000 });
    this.convidar(atrasado ? 'A pausa acabou enquanto você estava fora. Bora voltar?' : 'Pausa acabou. Bora voltar?');
  },
  // Convite para o próximo foco, sem começar sozinho.
  convidar(texto) {
    this.convite = Interface.aviso(texto, 'certo', { tempo: 0, foco: true, acoes: [
      { texto: 'Começar o foco', fazer: () => { this.retomarVideo(); this.voltarAoFoco(); } },   // o vídeo antes: começar o foco redesenha a tela
      { texto: 'Agora não', fazer: () => { this.video = null; } },
    ] });
  },
  // O clique na notificação do sistema, com a tela cheia: o mesmo que tocar em "Começar o foco".
  convite: null,
  aceitar() { if (this.convite && Pomodoro.p.status === 'parado') $('button', this.convite).click(); },
  voltarAoFoco() {
    if (Pomodoro.p.status !== 'parado' && Pomodoro.p.fase !== 'foco') Pomodoro.pular();   // ainda na pausa: sai dela
    if (Pomodoro.p.status !== 'parado') return;
    Pomodoro.escolherFase('foco');
    Pomodoro.iniciar();
  },

  // O vídeo que parou no fim do foco volta de onde estava, se você ainda estiver na página dele.
  retomarVideo() {
    const v = this.video;
    this.video = null;
    const pl = Assistir.player;
    if (!v || Assistir.video !== v || !pl?.playVideo) return;
    pl.playVideo();
    // Alguns celulares não deixam o site dar play sozinho: aí o vídeo fica parado e o aviso pede um toque.
    setTimeout(() => { if (Assistir.player === pl && pl.getPlayerState?.() !== 1) Interface.aviso('Toque no vídeo para continuar de onde parou.', '', { tempo: 7000 }); }, 2500);
  },

  /* ---------- indicador do canto ---------- */

  // Roda depois de cada mudança do Pomodoro: mostra ou esconde o indicador e fecha a tela se a pausa sumiu.
  sincronizar() {
    const mini = $('#pausa-mini');
    if (!mini) return;
    if (this.aberta() && !this.emPausa()) return this.fechar();
    if (this.aberta()) this.desenhar();
    const mostrar = this.mostrandoIndicador();
    mini.hidden = !mostrar;
    if (mostrar) mini.title = this.fraseDaPausa();
    if (mostrar) mini.innerHTML = `${icone('lua')}<span>Pausa</span><time class="pomo-tempo">${relogio(Pomodoro.restante())}</time>${Pomodoro.p.status === 'pausado' ? '<small>parada</small>' : ''}`;
  },

  // Liga os cliques, o Esc, o "clicar fora", o deslizar para baixo e o botão voltar.
  ligar() {
    const d = $('#pausa'), mini = $('#pausa-mini');
    d.addEventListener('close', () => this.aoFechar());
    d.addEventListener('cancel', e => { e.preventDefault(); this.fechar(); });   // Esc
    d.addEventListener('click', e => {
      const b = e.target.closest('[data-pausa]');
      if (!b) return;
      if (b.dataset.pausa === 'fechar') this.fechar();
      else if (b.dataset.pausa === 'pular') this.pular();
      else if (b.dataset.pausa === 'continuar') { Pomodoro.iniciar(); this.desenhar(); }
    });
    fecharAoClicarFora(d, '.pausa-cartao', () => this.fechar());   // clicou na área escura, fora do cartão
    mini.addEventListener('click', () => this.abrir());
    addEventListener('popstate', () => { this.voltando = false; if (this.aberta()) this.fechar(); });

    // Deslizar o cartão para baixo fecha (no celular e com o mouse).
    let inicio = null;
    d.addEventListener('pointerdown', e => {
      const cartao = e.target.closest('.pausa-cartao');
      if (!cartao || e.target.closest('button')) return;
      inicio = { y: e.clientY, cartao, id: e.pointerId };
    });
    d.addEventListener('pointermove', e => {
      if (!inicio || e.pointerId !== inicio.id) return;
      const dy = Math.max(0, e.clientY - inicio.y);
      inicio.cartao.style.transform = dy ? `translateY(${dy}px)` : '';
    });
    const soltar = e => {
      if (!inicio || e.pointerId !== inicio.id) return;
      const dy = e.clientY - inicio.y, cartao = inicio.cartao;
      inicio = null;
      cartao.style.transform = '';
      const s = getSelection?.();
      if (dy > 80 && !(s && !s.isCollapsed && String(s).trim())) this.fechar();   // selecionando texto não fecha
    };
    d.addEventListener('pointerup', soltar);
    d.addEventListener('pointercancel', soltar);
  },
};
