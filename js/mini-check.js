/* =====================================================================
   MINI-CHECK: depois de concluir um vídeo, uma pergunta rápida
   ---------------------------------------------------------------------
   "Entendi tudo", "Mais ou menos" ou "Não entendi", e três começos de
   frase para quem quiser anotar uma linha. É opcional, não trava nada e
   não dá nem tira XP. "Mais ou menos" e "Não entendi" guardam o vídeo
   no Caderno de erros (js/caderno.js), sem você escrever nada.

   Uma vez só por vídeo. Não aparece com o Pomodoro ligado, se o vídeo já
   tem anotação, ou com a chave desligada em Ajustes > Notificações.
   Na página do vídeo, espera você pausar, o vídeo acabar ou você sair da
   página. Se você já foi para outro vídeo, ele desiste: nunca cobre o próximo.
   Nesses casos, o resumo ("O que ficou na memória?") continua como era.

   Fica salvo em Estado.video(v).check = { em, r }. r: 'tudo', 'meio', 'nao' ou '' (pulou).
   Só uma escolha grava: uma resposta, "Pular"/"Pronto", o X ou "Escrever um resumo".
   Fechar com Esc ou clicando fora não grava nada: a pergunta volta numa abertura do
   site em outro dia (no máximo uma vez por dia, só quando nada está acontecendo).
   ===================================================================== */

const RESPOSTAS_CHECK = [['tudo', 'Entendi tudo', 'rosto-bom'], ['meio', 'Mais ou menos', 'rosto-meio'], ['nao', 'Não entendi', 'rosto-duvida']];
const MOTIVO_DO_CHECK = { meio: 'maisoumenos', nao: 'naoentendi' };
// O que aparece no botão e o que vai para a anotação.
const COMECOS_CHECK = [['Hoje aprendi…', 'Hoje aprendi '], ['Uma coisa que ainda não entendi…', 'Uma coisa que ainda não entendi: '], ['Dá pra usar isso para…', 'Dá pra usar isso para ']];

const MiniCheck = {
  esperando: null,   // { curso, v }: a hora certa ainda não chegou (o vídeo está tocando)

  // Ainda falta a resposta deste vídeo (sem contar o momento: Pomodoro, "não perguntar mais hoje").
  falta(v) {
    const d = Estado.verVideo(v);
    return Estado.dados.config.miniCheck !== false && Boolean(d.visto) && !d.check && !d.nota?.trim();
  },
  pode(v) {
    const d = Estado.verVideo(v), fechou = SemEscolha.pegar('miniCheck');
    if (fechou?.dia === chaveDia() && fechou.id === v.id && !fechou.voltou) return false;   // fechada sem resposta hoje: só amanhã
    return Estado.dados.config.miniCheck !== false && Boolean(d.visto) && !d.check && !d.nota?.trim() && Pomodoro.p.status === 'parado' && Estado.dados.celebrados.semResumo !== chaveDia();
  },
  // Chamado ao concluir um vídeo. true: o mini-check cuida disso. false: segue o resumo de sempre.
  oferecer(curso, v) {
    this.esperando = null;
    if (!this.pode(v)) return false;
    if (this.tocando()) this.esperando = { curso, v }; else this.abrir(curso, v);
    return true;
  },
  tocando: () => Boolean(Assistir.video && [1, 3].includes(Assistir.player?.getPlayerState?.())),
  // O player mudou de estado (2: pausou, 0: acabou).
  player(estado) {
    const e = this.esperando;
    if (!e || ![0, 2].includes(estado)) return;
    setTimeout(() => {   // uma pausa rapidinha, ou você escrevendo na gaveta: ainda não
      if (this.esperando !== e || Assistir.video !== e.v || this.tocando() || (estado === 2 && document.fullscreenElement) || document.activeElement?.id === 'nota-player') return;
      this.esperando = null;
      if (this.pode(e.v)) this.abrir(e.curso, e.v);
    }, 700);
  },
  // Mudou de tela. Foi para outro vídeo: desiste. Foi para uma página comum: mostra agora.
  mudouTela() {
    const e = this.esperando, r = rota();
    if (!e || (r.aba === 'assistir' && r.curso?.porId[r.id] === e.v)) return;
    this.esperando = null;
    if (r.aba !== 'assistir' && this.pode(e.v)) setTimeout(() => this.abrir(e.curso, e.v), 500);
  },

  abrir(curso, v) {
    Interface.depoisDaFesta(() => {
      const r = rota();
      if (!this.pode(v) || $('dialog[open]') || (r.aba === 'assistir' && r.curso?.porId[r.id] !== v)) return;
      if (this.tocando()) { this.esperando = { curso, v }; return; }
      const dados = Estado.video(v);
      const d = Interface.janela(`<div class="mini-check"><div><h2>Como foi essa aula?</h2><p class="suave check-aula">${esc(v.titulo)}</p></div>
        <div class="check-respostas" role="group" aria-label="Como foi essa aula?">${RESPOSTAS_CHECK.map(([id, nome, ic]) => `<button data-r="${id}" aria-pressed="false">${icone(ic)}<span>${nome}</span></button>`).join('')}</div>
        <p class="miudo check-recado" role="status" hidden></p>
        <div class="check-comecos"><p class="miudo">Quer anotar? Toque num começo:</p>${COMECOS_CHECK.map(([nome], i) => `<button data-comeco="${i}">${icone('lapis')}<span>${nome}</span></button>`).join('')}</div>
        <div class="check-nota" hidden><label class="campo"><span>Sua anotação</span><textarea id="check-nota" rows="3"></textarea></label><button class="link" data-trocar>Outro começo</button></div>
        <div class="acoes fim">${apoio().resumo && !dados.resumo ? '<button class="link" data-resumo>Escrever um resumo</button>' : ''}<button class="botao" data-acao="fecharJanela" id="check-sair">Pular</button></div></div>`, { classe: 'estreita', aoFechar: como => { this.guardarNota(v, campo.value, true); this.fechou(curso, v, como); } });
      const campo = $('#check-nota', d), sair = $('#check-sair', d), recado = $('.check-recado', d), comecos = $('.check-comecos', d), nota = $('.check-nota', d);
      const pronto = () => { sair.textContent = 'Pronto'; sair.classList.add('principal'); };
      $$('[data-r]', d).forEach(b => {
        b.onclick = () => {
          this.responder(v, b.dataset.r);
          $$('[data-r]', d).forEach(x => x.setAttribute('aria-pressed', x === b));
          recado.textContent = b.dataset.r === 'tudo' ? 'Que bom! Pode seguir.' : 'Tudo bem, faz parte. Guardei no seu Caderno de erros, e ele volta em 2 dias.';
          recado.hidden = false;
          pronto();
        };
      });
      const soComeco = t => !t.trim() || COMECOS_CHECK.some(([, c]) => c.trim() === t.trim());
      $$('[data-comeco]', d).forEach(b => {
        b.onclick = () => {
          const frase = COMECOS_CHECK[b.dataset.comeco][1];
          campo.value = soComeco(campo.value) ? frase : `${campo.value.trimEnd()}\n${frase}`;
          comecos.hidden = true; nota.hidden = false;
          pronto();
          campo.focus();
          campo.setSelectionRange(campo.value.length, campo.value.length);
        };
      });
      $('[data-trocar]', d).onclick = () => { comecos.hidden = false; nota.hidden = true; };
      campo.oninput = () => this.guardarNota(v, campo.value);
      const resumo = $('[data-resumo]', d);
      if (resumo) resumo.onclick = () => { Interface.fechar(); pedirResumo(curso, v, true); };
      $('[data-r]', d).focus({ preventScroll: true });
    });
  },

  // Como a janela fechou. Com uma escolha (botão ou X): fica como "pulou", se ainda não respondeu.
  // Sem escolha (Esc, clique fora, outra janela por cima): nada é gravado e ela volta outro dia.
  fechou(curso, v, como) {
    const d = Estado.verVideo(v);
    if (d.check || d.nota?.trim()) return SemEscolha.limpar('miniCheck');
    if (como === 'botao') { Estado.video(v).check = { em: Date.now(), r: '' }; Estado.salvar(); SemEscolha.limpar('miniCheck'); return; }
    SemEscolha.marcar('miniCheck', { curso: curso.id, id: v.id });
  },
  // Uma pergunta fechada sem resposta em outro dia, que ainda vale: { curso, v } ou null.
  deOutroDia() {
    const s = SemEscolha.pegar('miniCheck');
    if (!s || s.dia === chaveDia()) return null;
    const curso = Catalogo.cursos[s.curso], v = curso?.porId?.[s.id];
    if (!v || !this.falta(v)) { SemEscolha.limpar('miniCheck'); return null; }   // já respondida (ou desligada): esquece
    return this.pode(v) ? { curso, v } : null;   // Pomodoro ligado e afins: fica para depois
  },
  retomar({ curso, v }) {
    SemEscolha.marcar('miniCheck', { curso: curso.id, id: v.id, voltou: true });   // hoje ela já voltou: no máximo uma vez por dia
    this.abrir(curso, v);
  },

  responder(v, r) {
    const d = Estado.video(v), motivo = MOTIVO_DO_CHECK[r];
    d.check = { em: d.check?.em || Date.now(), r };
    Caderno.desfazer(Caderno.chaveDoVideo(v), Object.values(MOTIVO_DO_CHECK));   // trocou de resposta
    if (motivo) Caderno.anotar(Caderno.chaveDoVideo(v), motivo);
    Estado.salvar();
  },
  // Vai para as anotações normais do vídeo. Um começo de frase sozinho não é guardado. Linha por linha, para dar para usar mais de um.
  guardarNota(v, texto, fim = false) {
    const limpo = texto.split('\n').filter(l => !COMECOS_CHECK.some(([, c]) => c.trim() === l.trim())).join('\n').trimEnd(), d = Estado.video(v);
    if ((d.nota || '') !== limpo) {
      if (limpo) d.nota = limpo; else delete d.nota;
      Estado.salvar();
      const gaveta = $('#nota-player');
      if (gaveta && Assistir.video === v) { gaveta.value = limpo; Assistir.atualizarMomentos(); }
    }
    if (!fim) return;
    mudou();
    if (limpo) Interface.aviso('Anotação guardada.', 'certo', { tempo: 2500 });
  },
};
