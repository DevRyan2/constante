/* =====================================================================
   CONSTÂNCIA: as regras que ajudam a não desistir
   ---------------------------------------------------------------------
   Dia mínimo, descanso, congeladores, consistência, volta e plano.
   Aqui ficam só as contas. As telas estão em telas-constancia.js.

   Regra de ouro dos textos: incentivar, nunca cobrar nem culpar.
   ===================================================================== */

const apoio = () => Estado.dados.config.apoio;
const DIAS_INTEIROS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

Object.assign(Progresso, {

  /* ---------- dia mínimo ---------- */

  // O dia fica menor quando você avisa que está difícil, ou quando volta de uma pausa.
  diaPequeno(dia = chaveDia()) {
    return Boolean(apoio().minimo && Estado.dados.dias[dia]?.dificil) || this.ehRetorno(dia);
  },
  condicoesMinimas(dia = chaveDia()) {
    const min = this.ehRetorno(dia) ? apoio().retornoMinutos : apoio().minimoMinutos, revisoes = this.revisoesDoDia(dia);
    return [
      { tipo: 'minutos', meta: min, feito: Math.floor(this.segundosDoDia(dia) / 60), texto: `${min} min de foco` },
      { tipo: 'videos', meta: 1, feito: this.videosDoDia(dia), texto: '1 vídeo assistido' },
      { tipo: 'pratica', meta: 1, feito: Pratica.doDia(dia), texto: '1 prática' },
      // A revisão só é oferecida quando existe uma esperando.
      ...(revisoes || this.revisoesDeHoje().length ? [{ tipo: 'revisoes', meta: 1, feito: revisoes, texto: '1 revisão' }] : []),
    ].map(c => ({ ...c, ok: c.feito >= c.meta }));
  },

  /* ---------- dias de estudo e consistência ---------- */

  // Todo dia com foco, vídeo, revisão ou fechado. É mais generoso que a sequência.
  diasDeEstudo() {
    const fechados = Object.keys(Estado.dados.dias).filter(d => Estado.dados.dias[d].fechado);
    const revisoes = this.videosSalvos().flatMap(x => x.dados.rev?.feitas || []);
    return new Set([...Object.keys(this.segundosPorDia()), ...this.datasDeVideos(), ...revisoes, ...Estado.dados.caderno.feitas, ...fechados, ...Pratica.dias(), ...DadosIngles.dias(), ...Planos.lista().flatMap(p => [...p.dados.diasDeEstudo()])]);
  },
  // Quantos dias você estudou nos últimos 30. Quem começou agora é comparado só com os dias que já teve.
  consistencia(hoje = chaveDia()) {
    const dias = [...this.diasDeEstudo()].filter(d => d <= hoje).sort(), inicio = inicioDaSemana(hoje);
    const janela = dias.length ? limitar(diasEntre(dias[0], hoje) + 1, 1, 30) : 30, desde = somarDias(hoje, 1 - janela);
    return { mes: dias.filter(d => d >= desde).length, janela, semana: dias.filter(d => d >= inicio).length, nova: janela < 30, vazia: !dias.length };
  },

  /* ---------- faltas e voltas ---------- */

  // Quantos dias seguidos sem estudo vieram logo antes deste dia. Descanso planejado não é falta.
  foraAntes(dia = chaveDia(), dias = this.diasDeEstudo()) {
    const primeiro = [...dias].reduce((a, b) => a < b ? a : b, '9999');
    let fora = 0;
    for (let d = somarDias(dia, -1); d > primeiro && !dias.has(d); d = somarDias(d, -1)) if (!this.descansou(d)) fora++;
    return primeiro < dia ? fora : 0;
  },
  ehRetorno(dia = chaveDia()) {
    return apoio().retorno && this.foraAntes(dia) >= apoio().retornoDias;
  },
  // Cada dia fechado que veio depois de uma falta: [{ dia, fora }]
  voltas() {
    const dias = [...this.diasDeEstudo()].sort(), lista = [];
    for (let i = 1; i < dias.length; i++) {
      if (!Estado.dados.dias[dias[i]]?.fechado || diasEntre(dias[i - 1], dias[i]) < 2) continue;
      let fora = 0;
      for (let d = somarDias(dias[i - 1], 1); d < dias[i]; d = somarDias(d, 1)) if (!this.descansou(d)) fora++;
      if (fora) lista.push({ dia: dias[i], fora });
    }
    return lista;
  },
  // As voltas que deram XP extra. O bônus sai no máximo 1 vez a cada 7 dias. Os ganhos antes da versão 5 ficam.
  voltasPremiadas() {
    const { regrasDesde } = Estado.dados, lista = [];
    for (const v of this.voltas()) {
      if (v.fora < apoio().retornoDias) continue;
      if (v.dia <= regrasDesde || !lista.length || diasEntre(lista.at(-1), v.dia) >= 7) lista.push(v.dia);
    }
    return lista;
  },
  // Voltar hoje dá o bônus? Vale antes e depois de fechar o dia.
  bonusHoje() {
    const hoje = chaveDia(), anteriores = this.voltasPremiadas().filter(d => d < hoje);
    return this.foraAntes() >= apoio().retornoDias && (!anteriores.length || diasEntre(anteriores.at(-1), hoje) >= 7);
  },
  // Você passou por um dia congelado (ou de descanso) e fechou o seguinte sem perder a sequência?
  segurou(campo) {
    const { dias } = Estado.dados;
    return Object.keys(dias).some(d => {
      if (!dias[d][campo]) return false;
      let depois = d, antes = d;
      while (dias[depois]?.congelado || dias[depois]?.descanso) depois = somarDias(depois, 1);
      while (dias[antes]?.congelado || dias[antes]?.descanso) antes = somarDias(antes, -1);
      return Boolean(dias[depois]?.fechado && dias[antes]?.fechado);
    });
  },

  /* ---------- descanso planejado: 1 dia por semana ---------- */

  // O descanso já usado em uma semana, ou undefined.
  descansoUsado(dia = chaveDia()) {
    const inicio = inicioDaSemana(dia);
    return Array.from({ length: 7 }, (_, i) => somarDias(inicio, i)).find(d => Estado.dados.dias[d]?.descanso);
  },
  // Este dia é o descanso que você marcou? Vale só dali para a frente, nunca para o passado.
  descansoPlanejado(dia = chaveDia()) {
    const { dia: escolhido, desde } = Estado.dados.config.descanso, usado = this.descansoUsado(dia);
    if (usado) return usado === dia;
    return apoio().descanso && escolhido !== '' && dia >= desde && dataDaChave(dia).getDay() === Number(escolhido);
  },
  // Para dias passados: foi descanso de verdade, já registrado ou previsto no plano.
  descansou(dia) {
    return Boolean(Estado.dados.dias[dia]?.descanso) || this.descansoPlanejado(dia);
  },
  descansoHoje() {
    return this.descansoPlanejado() && !Estado.dados.dias[chaveDia()]?.fechado;
  },

  /* ---------- congeladores ---------- */

  // Os do mês (true) e os ganhos com 7 dias seguidos ('ganho') são contados separados.
  congeladoresUsados(mes = chaveDia().slice(0, 7)) {
    return Object.entries(Estado.dados.dias).filter(([d, v]) => v.congelado === true && d.startsWith(mes)).length;
  },
  congeladoresRestantes() {
    const { ativo, porMes } = Estado.dados.config.congelador;
    return ativo ? Math.max(0, porMes - this.congeladoresUsados()) : 0;
  },
  // Refaz a conta pelo histórico: +1 a cada 7 dias fechados em sequência, até o limite. antesDe -> ignora desse dia em diante.
  congeladoresGuardados(antesDe = '9999') {
    const { ativo, ganhos, guardar } = Estado.dados.config.congelador, { dias } = Estado.dados;
    if (!ativo || !ganhos) return 0;
    let guardados = 0, seguidos = 0, anterior = null;
    for (const d of Object.keys(dias).filter(x => x < antesDe && (dias[x].fechado || dias[x].congelado || dias[x].descanso)).sort()) {
      if (anterior && somarDias(anterior, 1) !== d) seguidos = 0;
      if (dias[d].fechado) { seguidos++; if (seguidos % 7 === 0) guardados = Math.min(guardar, guardados + 1); }
      else if (dias[d].congelado === 'ganho') guardados = Math.max(0, guardados - 1);
      anterior = d;
    }
    return guardados;
  },

  /* ---------- plano se-então ---------- */

  // Começou perto do horário combinado? De 30 minutos antes até 90 minutos depois.
  conferirPlano(inicio) {
    const { hora: combinada, criadoEm } = Estado.dados.plano, quando = new Date(inicio);
    if (!criadoEm || !combinada) return;
    const [h, m] = combinada.split(':').map(Number);
    // Um plano às 23:50 e um começo à 0:10 também combinam.
    const diferenca = ((quando.getHours() * 60 + quando.getMinutes() - h * 60 - m + 720 + 1440) % 1440) - 720;
    if (diferenca >= -30 && diferenca <= 90) Estado.dia(chaveDia(quando)).plano = true;
  },
  // Maior número de dias seguidos cumprindo o plano. O descanso planejado não interrompe.
  planoSeguido() {
    const { dias } = Estado.dados;
    let maior = 0, seguidos = 0, anterior = null;
    for (const d of Object.keys(dias).filter(x => dias[x].plano).sort()) {
      let proximo = anterior && somarDias(anterior, 1);
      while (proximo && proximo < d && this.descansou(proximo)) proximo = somarDias(proximo, 1);
      seguidos = proximo === d ? seguidos + 1 : 1;
      maior = Math.max(maior, seguidos);
      anterior = d;
    }
    return maior;
  },

  /* ---------- vídeo marcado cedo demais ---------- */

  // Só serve para perguntar com gentileza. Sem duração cadastrada, nunca pergunta.
  marcouCedo(curso, video) {
    const total = segundosDe(this.duracaoVideo(curso, video)), { abriu } = Estado.verVideo(video), p = Estado.dados.pomo;
    if (!apoio().perguntarVideo || !total || Estado.dados.celebrados.semPergunta === chaveDia()) return false;
    const agora = p?.fase === 'foco' && p.status === 'rodando' && p.curso === curso.id && p.video === video.id ? (Date.now() - p.inicioTrecho) / 1000 : 0;   // o que ainda não foi para as sessões
    const foco = this.sessoes(curso.id).filter(s => s.video === video.id).reduce((t, s) => t + s.seg, agora);
    const noPlayer = Trechos.soma(Estado.verVideo(video).player?.vistos);   // o que você viu de verdade no player do site
    return Math.max(foco, noPlayer, abriu ? (Date.now() - abriu) / 1000 : 0) < total / 2;
  },

  /* ---------- mensagem ao fechar o dia ---------- */

  mensagemDoDia(seq, ganhouGelo) {
    const extra = ganhouGelo ? ' E você ganhou um congelador.' : '';
    if (this.ehRetorno()) return { titulo: 'Que bom que você voltou!', texto: `Voltar é a parte mais difícil, e você fez.${this.bonusHoje() ? ` +${XP.volta} XP.` : ''}${extra}` };
    const normal = this.condicoes().some(c => c.ok);
    if (Estado.dados.dias[chaveDia()]?.dificil && !normal) return { titulo: 'Um dia pequeno ainda conta', texto: `A chama continua acesa: ${plural(seq.atual, 'dia', 'dias')}.${extra}` };
    if (seq.atual === 1) return { titulo: 'Fogo aceso!', texto: `O dia de hoje está garantido.${extra}` };
    return { titulo: `${seq.atual} dias seguidos`, texto: `O dia de hoje está garantido.${extra}` };
  },
});
