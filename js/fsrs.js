/* =====================================================================
   FSRS: o algoritmo de repetição espaçada dos cartões de Inglês
   ---------------------------------------------------------------------
   Versão: FSRS-6 (21 parâmetros), escrita em JavaScript puro a partir da
   implementação de referência do grupo Open Spaced Repetition (py-fsrs,
   fsrs/scheduler.py), com os parâmetros padrão publicados lá.
   Testes com exemplos documentados: notas-privadas/testes-fsrs.md.

   Notas: 1 Errei, 2 Difícil, 3 Bom, 4 Fácil.
   Estado de um cartão em um modo (sem estado = novo):
     { e: 'aprendendo' | 'revisao' | 'reaprendendo', S: estabilidade (dias), D: dificuldade (1 a 10),
       passo: etapa de aprendizagem, vence: ms, ultima: ms, reps, lapsos }
   R (recuperabilidade) = chance de lembrar agora. Com retenção desejada r,
   o intervalo é o tempo até R cair para r. Com r = 0,9, o intervalo é igual a S.
   ===================================================================== */

const FSRS = {
  W: [0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542],
  passosAprender: [1, 10],   // minutos (padrão do FSRS e do Anki)
  passosReaprender: [10],
  S_MIN: 0.001,
  DIA: 86400000,

  get decaimento() { return -this.W[20]; },
  get fator() { return Math.pow(0.9, 1 / this.decaimento) - 1; },

  limitarD: d => Math.min(10, Math.max(1, d)),
  // Chance de lembrar depois de "dias" inteiros, com estabilidade S.
  recuperabilidade(dias, S) { return Math.pow(1 + this.fator * Math.max(0, dias) / S, this.decaimento); },
  // R de um estado agora (0 para cartão novo).
  R(estado, agora = Date.now()) {
    if (!estado?.ultima || !estado.S) return 0;
    return this.recuperabilidade(Math.floor((agora - estado.ultima) / this.DIA), estado.S);
  },
  SInicial(nota) { return Math.max(this.W[nota - 1], this.S_MIN); },
  DInicial(nota, limitar = true) { const d = this.W[4] - Math.exp(this.W[5] * (nota - 1)) + 1; return limitar ? this.limitarD(d) : d; },
  proximaD(D, nota) {
    const delta = -this.W[6] * (nota - 3), amortecida = D + (10 - D) * delta / 9;
    return this.limitarD(this.W[7] * this.DInicial(4, false) + (1 - this.W[7]) * amortecida);
  },
  // Revisão no mesmo dia (aprendendo, ou duas vezes no mesmo dia).
  SCurtoPrazo(S, nota) {
    let aumento = Math.exp(this.W[17] * (nota - 3 + this.W[18])) * Math.pow(S, -this.W[19]);
    if (nota >= 2) aumento = Math.max(aumento, 1);
    return Math.max(S * aumento, this.S_MIN);
  },
  SEsqueceu(D, S, R) {
    const longo = this.W[11] * Math.pow(D, -this.W[12]) * (Math.pow(S + 1, this.W[13]) - 1) * Math.exp((1 - R) * this.W[14]);
    const curto = S / Math.exp(this.W[17] * this.W[18]);
    return Math.max(Math.min(longo, curto), this.S_MIN);
  },
  SLembrou(D, S, R, nota) {
    const dificil = nota === 2 ? this.W[15] : 1, facil = nota === 4 ? this.W[16] : 1;
    return Math.max(S * (1 + Math.exp(this.W[8]) * (11 - D) * Math.pow(S, -this.W[9]) * (Math.exp((1 - R) * this.W[10]) - 1) * dificil * facil), this.S_MIN);
  },
  // Dias até a chance de lembrar cair para a retenção desejada. Mínimo 1 dia.
  intervalo(S, retencao, maximo) {
    const dias = S / this.fator * (Math.pow(retencao, 1 / this.decaimento) - 1);
    return Math.min(Math.max(Math.round(dias), 1), maximo);
  },
  // Pequena variação, igual à da referência, mas sorteada com semente (cartão + revisão):
  // o intervalo que aparece no botão é o mesmo que vale ao responder.
  variar(dias, maximo, chave) {
    if (dias < 2.5) return dias;
    const faixas = [[2.5, 7, 0.15], [7, 20, 0.1], [20, Infinity, 0.05]];
    let delta = 1;
    for (const [de, ate, f] of faixas) delta += f * Math.max(Math.min(dias, ate) - de, 0);
    let min = Math.round(dias - delta), max = Math.round(dias + delta);
    min = Math.max(2, min); max = Math.min(max, maximo); min = Math.min(min, max);
    const sorte = chave ? sorteador(semente(chave)).prox() : Math.random();
    return Math.min(Math.round(sorte * (max - min + 1) + min - 0.5), maximo);
  },

  /* Responde um cartão. Devolve o estado novo, sem mexer no antigo.
     opcoes: { retencao = 0.9, maximo = 365, variar = true, chave } */
  revisar(antes, nota, agora = Date.now(), { retencao = 0.9, maximo = 365, variar = true, chave = '' } = {}) {
    const e = antes ? { ...antes } : null, min = n => n * 60000;
    const novo = !e?.S;
    let S, D;
    const dias = novo ? 0 : Math.floor((agora - e.ultima) / this.DIA);
    if (novo) { S = this.SInicial(nota); D = this.DInicial(nota); }
    else if (dias < 1) { S = this.SCurtoPrazo(e.S, nota); D = this.proximaD(e.D, nota); }
    else { const R = this.recuperabilidade(dias, e.S); S = nota === 1 ? this.SEsqueceu(e.D, e.S, R) : this.SLembrou(e.D, e.S, R, nota); D = this.proximaD(e.D, nota); }

    const estado = { e: novo ? 'aprendendo' : e.e, S, D, passo: novo ? 0 : e.passo ?? 0, ultima: agora, reps: (e?.reps || 0) + 1, lapsos: e?.lapsos || 0 };
    const emDias = d => ({ ...estado, e: 'revisao', passo: null, vence: agora + d * this.DIA });
    let fim;
    if (estado.e === 'aprendendo' || estado.e === 'reaprendendo') {
      const passos = estado.e === 'aprendendo' ? this.passosAprender : this.passosReaprender;
      if (!passos.length || (estado.passo >= passos.length && nota > 1)) fim = 'revisao';
      else if (nota === 1) { estado.passo = 0; estado.vence = agora + min(passos[0]); }
      else if (nota === 2) {
        const m = estado.passo === 0 && passos.length === 1 ? passos[0] * 1.5 : estado.passo === 0 ? (passos[0] + passos[1]) / 2 : passos[estado.passo];
        estado.vence = agora + min(m);
      } else if (nota === 3) {
        if (estado.passo + 1 >= passos.length) fim = 'revisao';
        else { estado.passo++; estado.vence = agora + min(passos[estado.passo]); }
      } else fim = 'revisao';
    } else if (nota === 1) {   // estava em revisão e errou
      estado.lapsos++;
      if (this.passosReaprender.length) Object.assign(estado, { e: 'reaprendendo', passo: 0, vence: agora + min(this.passosReaprender[0]) });
      else fim = 'revisao';
    } else fim = 'revisao';

    if (fim) {
      let d = this.intervalo(S, retencao, maximo);
      if (variar) d = this.variar(d, maximo, chave && `${chave}|${estado.reps}`);
      return { estado: emDias(d), dias: d };
    }
    return { estado, dias: (estado.vence - agora) / this.DIA };
  },
  // O que cada botão faria agora: [{ nota, dias }] para mostrar "10 min", "1 d", "3 d"...
  previsao(antes, agora, opcoes) {
    return [1, 2, 3, 4].map(nota => ({ nota, dias: this.revisar(antes, nota, agora, opcoes).dias }));
  },
};

// "1 min", "10 min", "1 d", "3 meses", "1,2 ano". Igual ao jeito do Anki.
function intervaloTexto(dias) {
  const min = Math.round(dias * 1440);
  if (min < 60) return `${Math.max(1, min)} min`;
  if (dias < 1) return `${Math.round(dias * 24)} h`;
  if (dias < 30) return `${Math.round(dias)} d`;
  if (dias < 365) return `${decimal(dias / 30, dias < 300 ? 1 : 0)} ${dias / 30 < 1.95 ? 'mês' : 'meses'}`;
  return `${decimal(dias / 365, 1)} ${dias / 365 < 1.95 ? 'ano' : 'anos'}`;
}
