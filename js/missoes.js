/* =====================================================================
   MISSÕES DA SEMANA: 3 metas leves, sorteadas pelo SEU ritmo
   ---------------------------------------------------------------------
   De segunda a domingo (horário de Brasília). O sorteio olha as últimas
   4 semanas e só escolhe metas que você costuma alcançar. Sem histórico
   suficiente, usa valores baixos. Nada aqui tem relógio próprio: todo o
   progresso é contado do que o site já guarda.

   O dia de descanso nunca entra como dia a cumprir (a regra dele fica em
   constancia.js e progresso.js, e aqui só é lida).
   Missão que não deu tempo some no fim da semana, sem aviso e sem perda.

   Estado.dados.missoes.semanas:
     { 'segunda-feira': { lista: [{ id, base, feita }], trocou } }
     id    -> uma linha do BANCO (o id nunca muda de significado)
     base  -> quantas anotações já existiam no sorteio (elas não têm data)
     feita -> quando foi cumprida. Uma vez cumprida, fica
   ===================================================================== */

const MISSOES = { porSemana: 3, xp: 10, xpPorSemana: 30, janela: 4, folga: 0.9 };

// Cada tipo: como contar entre dois dias, o ícone, a frase, o valor padrão (sem histórico) e quando ele pode aparecer.
// familia -> tipos parecidos nunca caem na mesma semana.
const noPeriodo = (ms, ini, fim) => { if (!ms) return false; const { dia } = MelhorHorario.em(ms); return dia >= ini && dia <= fim; };
const diasDoPeriodo = (ini, fim) => Array.from({ length: diasEntre(ini, fim) + 1 }, (_, i) => somarDias(ini, i));
const somaDosDias = (ini, fim, conta) => diasDoPeriodo(ini, fim).reduce((t, d) => t + conta(d), 0);
const focosDoPeriodo = (ini, fim) => Estado.dados.sessoes.filter(s => s.dia >= ini && s.dia <= fim);
const praticasDoPeriodo = (tipo, ini, fim) => Pratica.feitos().filter(f => f.tipo === tipo && f.dia >= ini && f.dia <= fim).length;
const todasAsNotas = () => Object.values(Estado.dados.cursos).flatMap(f => Object.values(f.videos)).filter(v => v.nota?.trim()).length + DadosCederj.notas();
const faltamVideos = () => listaDeCursos().reduce((t, c) => t + c.videos.filter(v => !v.origem && !Progresso.visto(c, v)).length, 0);

const TIPOS_MISSAO = {
  dias: { icone: 'fogo', padrao: 2, texto: n => n === 1 ? 'Estudar em 1 dia' : `Estudar em ${n} dias`, dica: 'Seguidos ou não. O descanso não conta como falta.',
    conta: (a, b) => [...Progresso.diasDeEstudo()].filter(d => d >= a && d <= b).length },
  videos: { icone: 'play', padrao: 2, texto: n => n === 1 ? 'Concluir 1 vídeo' : `Concluir ${n} vídeos`, dica: 'De qualquer curso.',
    conta: (a, b) => Object.entries(Progresso.videosPorDia()).reduce((t, [d, n]) => t + (d >= a && d <= b ? n : 0), 0), pode: n => faltamVideos() >= n },
  exercicio: { icone: 'codigo', padrao: 1, texto: n => n === 1 ? 'Fazer 1 exercício da prática' : `Fazer ${n} exercícios da prática`, dica: 'Em Exercícios, quando a prática aparecer.',
    conta: (a, b) => praticasDoPeriodo('exercicio', a, b), pode: () => listaDeCursos().some(c => Pratica.cada(c, 'exercicio') > 0 && Recomendador.temLiberado(c)), soComHistorico: true },
  desafio: { icone: 'ferramenta', padrao: 1, texto: () => 'Cumprir 1 desafio prático', dica: 'Vale até um de 15 minutos.',
    conta: (a, b) => praticasDoPeriodo('desafio', a, b), pode: () => listaDeCursos().some(c => Pratica.relampago(c)) },
  foco: { icone: 'relogio', padrao: 1, familia: 'foco', texto: n => n === 1 ? 'Completar 1 Pomodoro' : `Completar ${n} Pomodoros`, dica: 'Cada foco inteiro conta 1.',
    conta: (a, b) => focosDoPeriodo(a, b).filter(s => s.completo).length },
  minutos: { icone: 'relogio', padrao: 25, familia: 'foco', texto: n => `Somar ${n} minutos de foco`, dica: 'Pode ser em vários dias.',
    conta: (a, b) => Math.floor(focosDoPeriodo(a, b).reduce((t, s) => t + s.seg, 0) / 60) },
  abrir: { icone: 'codigo', padrao: 1, familia: 'exercicio', texto: n => n === 1 ? 'Ler o exercício do dia' : `Ler o exercício do dia em ${n} dias`, dica: 'Só abrir e pensar nele já vale.',
    conta: (a, b) => somaDosDias(a, b, d => Object.values(Estado.dados.dias[d]?.listas || {}).some(l => l.exercicio) ? 1 : 0), pode: () => listaDeCursos().some(c => Recomendador.temLiberado(c)) },
  checklist: { icone: 'lista', padrao: 1, texto: n => n === 1 ? 'Completar a checklist em 1 dia' : `Completar a checklist em ${n} dias`, dica: 'A checklist da tela Hoje.',
    conta: (a, b) => somaDosDias(a, b, d => Object.values(Estado.dados.dias[d]?.listas || {}).some(l => l.checklist) ? 1 : 0), soComHistorico: true },
  diario: { icone: 'nota', padrao: 1, texto: n => n === 1 ? 'Escrever o que aprendi em 1 dia' : `Escrever o que aprendi em ${n} dias`, dica: 'Uma linha no fim do dia já conta.',
    conta: (a, b) => somaDosDias(a, b, d => Estado.dados.dias[d]?.aprendi?.trim() ? 1 : 0), pode: () => apoio().vitorias },
  nota: { icone: 'lapis', padrao: 1, familia: 'nota', texto: n => n === 1 ? 'Deixar 1 anotação em um vídeo' : `Deixar anotação em ${n} vídeos`, dica: 'Em um vídeo que ainda não tem nota.', agora: todasAsNotas },
  frase: { icone: 'lapis', padrao: 1, familia: 'nota', texto: n => n === 1 ? 'Escrever uma frase no mini-check' : `Escrever uma frase em ${n} mini-checks`, dica: 'Na pergunta que aparece depois do vídeo.',
    conta: (a, b) => Progresso.videosSalvos().filter(x => x.dados.check?.r && noPeriodo(x.dados.check.em, a, b) && x.dados.nota?.trim()).length, pode: n => Estado.dados.config.miniCheck && faltamVideos() >= n },
  check: { icone: 'rosto-bom', padrao: 1, familia: 'nota', texto: n => n === 1 ? 'Responder 1 mini-check' : `Responder ${n} mini-checks`, dica: '"Entendeu a aula?": um toque depois do vídeo.',
    conta: (a, b) => Progresso.videosSalvos().filter(x => x.dados.check?.r && noPeriodo(x.dados.check.em, a, b)).length, pode: n => Estado.dados.config.miniCheck && faltamVideos() >= n },
  resumo: { icone: 'ideia', padrao: 1, texto: n => n === 1 ? 'Escrever o resumo de 1 vídeo' : `Escrever o resumo de ${n} vídeos`, dica: 'Com as suas palavras, do seu jeito.',
    conta: (a, b) => Progresso.videosSalvos().filter(x => x.dados.resumo?.texto && noPeriodo(x.dados.resumo.em, a, b)).length, pode: () => apoio().resumo && Progresso.datasDeVideos().length > 0 },
  revisao: { icone: 'trocar', padrao: 1, familia: 'revisao', texto: n => n === 1 ? 'Revisar 1 item' : `Revisar ${n} itens`, dica: 'Vídeos ou itens do caderno que voltaram.',
    conta: (a, b) => somaDosDias(a, b, d => Progresso.revisoesDoDia(d)), pode: (n, fim) => apoio().revisoes && Missoes.revisoesAte(fim) >= n },
  dominar: { icone: 'caderno', padrao: 1, familia: 'revisao', texto: () => 'Dominar 1 item do caderno de erros', dica: 'Um que já está na última volta.',
    conta: (a, b) => Object.values(Estado.dados.caderno.dominados).filter(d => d >= a && d <= b).length, pode: (n, fim) => apoio().revisoes && Estado.dados.caderno.itens.some(i => !i.dominadoEm && !Caderno.ehQuestao(i) && i.passo === CADERNO.passos.length - 1 && i.proxima <= fim && !Estado.dados.caderno.dominados[Reuso.chaveCaderno(i.chave)] && Caderno.achar(i.chave).x) },
  topico: { icone: 'mapa', padrao: 1, texto: n => n === 1 ? 'Concluir 1 tópico do mapa' : `Concluir ${n} tópicos do mapa`, dica: 'Marque quando terminar de estudar.',
    conta: (a, b) => Reuso.temasFeitos().filter(q => noPeriodo(q, a, b)).length, pode: () => Boolean(Progresso.proximo(ultimoCurso())?.item) },
  terminar: { icone: 'iniciar', padrao: 1, texto: () => 'Terminar um vídeo que ficou no meio', dica: 'Ele continua de onde parou.',
    conta: (a, b) => Estado.dados.historico.filter(h => h.origem === 'player' && h.curso !== CursoCederj.id && !noPeriodo(h.quando, a, b)).filter((h, i, l) => l.findIndex(x => Reuso.chaveVideo(x.curso, x.video) === Reuso.chaveVideo(h.curso, h.video)) === i)
      .filter(h => { const v = Historico.achar(h)?.video; return v && noPeriodo(Estado.verVideo(v).visto, a, b); }).length, pode: () => Historico.continuar(listaDeCursos()).length > 0 },
  fds: { icone: 'sol', padrao: 1, texto: () => 'Estudar um pouco no fim de semana', dica: 'Sábado ou domingo, o que for melhor.',
    conta: (a, b) => Math.min(1, [...Progresso.diasDeEstudo()].filter(d => d >= a && d <= b && d >= somarDias(a, 5)).length),
    pode: (n, fim) => !Progresso.descansoPlanejado(fim) && !Progresso.descansoPlanejado(somarDias(fim, -1)), soComHistorico: true },
  comeco: { icone: 'bandeira', padrao: 1, texto: () => 'Começar a semana até terça', dica: 'Um dia de estudo na segunda ou na terça.',
    conta: (a, b) => Math.min(1, [...Progresso.diasDeEstudo()].filter(d => d >= a && d <= b && d <= somarDias(a, 1)).length),
    pode: (n, fim) => Missoes.hoje() === somarDias(fim, -6) && !Progresso.descansoPlanejado(somarDias(fim, -6)) && !Progresso.descansoPlanejado(somarDias(fim, -5)), soComHistorico: true },
  // Curso de Inglês (cartões): só para quem já começou. Uma por semana (mesma família).
  cartoes: { icone: 'cartas', padrao: 2, familia: 'ingles', texto: n => n === 1 ? 'Revisar cartões de Inglês em 1 dia' : `Revisar cartões de Inglês em ${n} dias`, dica: 'Qualquer quantidade de cartões conta. O descanso não conta como falta.',
    conta: (a, b) => DadosIngles.dias().filter(d => d >= a && d <= b).length, pode: () => DadosIngles.dados().revisoes.length > 0 },
  palavras: { icone: 'idioma', padrao: 5, familia: 'ingles', texto: n => `Aprender ${n} palavras novas de Inglês`, dica: 'Cartões novos que você viu pela primeira vez.',
    conta: (a, b) => Object.values(DadosIngles.dados().cartoes).filter(x => x.inicio && noPeriodo(x.inicio, a, b)).length,
    pode: n => DadosIngles.dados().revisoes.length > 0 && DadosIngles.dados().config.novosDia > 0 && Object.keys(DadosIngles.dados().cartoes).length + n <= (COLECOES_INGLES.reduce((s, c) => s + DeckIngles.totalColecao(c), 0) || 5200) },   // as 3 coleções contam
  plano: { icone: 'agenda', padrao: 1, texto: n => n === 1 ? 'Começar no horário do plano 1 vez' : `Começar no horário do plano ${n} vezes`, dica: 'O horário do seu plano se-então.',
    conta: (a, b) => somaDosDias(a, b, d => Estado.dados.dias[d]?.plano ? 1 : 0), pode: () => apoio().plano && Boolean(Estado.dados.plano.criadoEm && Estado.dados.plano.hora) },
};

// O banco: cada tipo com os tamanhos que existem. O id é 'tipo-tamanho'.
const BANCO_DE_MISSOES = Object.entries({
  dias: [1, 2, 3, 4, 5], videos: [1, 2, 3, 5, 8, 12], exercicio: [1, 2, 3], desafio: [1], foco: [1, 2, 4, 6, 10], minutos: [25, 60, 120, 200, 300],
  abrir: [1, 2, 3], checklist: [1, 2, 3], diario: [1, 2, 4], nota: [1, 2, 3], frase: [1, 2], check: [1, 2, 4], resumo: [1, 2], revisao: [1, 3, 5],
  dominar: [1], topico: [1, 2], terminar: [1], fds: [1], comeco: [1], plano: [1, 2], cartoes: [1, 2, 3, 4, 5], palavras: [5, 10, 20, 30, 50],
}).flatMap(([tipo, metas]) => metas.map(meta => ({ id: `${tipo}-${meta}`, tipo, meta })));
const MISSAO_POR_ID = Object.fromEntries(BANCO_DE_MISSOES.map(m => [m.id, m]));

const Missoes = {
  dados: () => Estado.dados.missoes.semanas,
  hoje: () => Novidades.hoje(),   // o dia em Brasília
  semanaAtual() { return inicioDaSemana(this.hoje()); },
  revisoesAte(fim) {
    const videos = Progresso.videosSalvos().filter(x => x.dados.visto && x.dados.rev?.proxima && x.dados.rev.proxima <= fim).length;
    return videos + Estado.dados.caderno.itens.filter(i => !i.dominadoEm && i.proxima <= fim && !Caderno.ehQuestao(i)).length;
  },

  /* ---------- o seu ritmo ---------- */

  // As últimas 4 semanas fechadas. "Dados suficientes" = estudou em pelo menos 2 delas.
  semanasAntes(inicio) { return Array.from({ length: MISSOES.janela }, (_, i) => somarDias(inicio, -7 * (i + 1))).map(a => [a, somarDias(a, 6)]); },
  temHistorico(inicio) { return this.semanasAntes(inicio).filter(([a, b]) => TIPOS_MISSAO.dias.conta(a, b) > 0).length >= 2; },
  // Quanto você costuma fazer numa semana. Semana parada entra como zero: a meta fica mais leve, nunca mais pesada.
  // Semanas de antes de você começar não entram.
  ritmo(tipo, inicio) {
    const t = TIPOS_MISSAO[tipo], dias = [...Progresso.diasDeEstudo()].sort();
    if (!t.conta) return 0;
    const semanas = this.semanasAntes(inicio).filter(([, b]) => dias.length && b >= dias[0]);
    return semanas.length ? semanas.reduce((s, [a, b]) => s + t.conta(a, b), 0) / semanas.length : 0;
  },
  // A maior meta que cabe nesta semana para este tipo, contando só os dias que ainda restam e sem o descanso.
  teto(tipo, inicio, hoje = this.hoje()) {
    const t = TIPOS_MISSAO[tipo], fim = somarDias(inicio, 6), restam = diasDoPeriodo(hoje > inicio ? hoje : inicio, fim).filter(d => !Progresso.descansoPlanejado(d)).length;
    const feito = t.conta ? t.conta(inicio, fim) : 0, ritmo = this.temHistorico(inicio) ? this.ritmo(tipo, inicio) : 0;
    const deDias = tipo === 'dias' || tipo === 'cartoes';   // contar dias: sem folga e sem pedir mais dias do que restam
    const costume = ritmo ? Math.floor(ritmo * (deDias ? 1 : MISSOES.folga) + 1e-9) : t.padrao;
    const proporcional = Math.floor(costume * restam / 7 + 1e-9);
    // No meio da semana, pede só a parte que falta. O menor tamanho do tipo continua possível.
    return { feito, costume, restam, teto: deDias ? Math.min(Math.max(1, costume), feito + restam) : Math.min(Math.max(t.padrao === 25 ? 25 : 1, costume), feito + Math.max(t.padrao === 25 ? 25 : 1, proporcional)) };
  },

  /* ---------- o sorteio ---------- */

  // As missões que servem agora: no máximo uma por tipo, a maior que cabe no seu ritmo.
  candidatas(inicio, { fora = [] } = {}) {
    const fim = somarDias(inicio, 6), historico = this.temHistorico(inicio);
    return Object.keys(TIPOS_MISSAO).map(tipo => {
      const t = TIPOS_MISSAO[tipo], { teto, feito, restam } = this.teto(tipo, inicio), ritmo = historico ? this.ritmo(tipo, inicio) : 0;
      if (!restam || (t.soComHistorico && !ritmo)) return null;
      const m = BANCO_DE_MISSOES.filter(x => x.tipo === tipo && x.meta <= teto && x.meta > feito && !fora.includes(x.id) && (!t.pode || t.pode(x.meta, fim))).at(-1);
      return m && { ...m, conhecida: ritmo > 0 };
    }).filter(Boolean);
  },
  // O mesmo dia dá sempre o mesmo resultado. Prefere o que você já costuma fazer; no máximo 1 novidade, se der.
  sortear(inicio, quantas = MISSOES.porSemana, { fora = [], com = [], vez = 0 } = {}) {
    const passada = (this.dados()[somarDias(inicio, -7)]?.lista || []).map(m => m.id), familia = m => TIPOS_MISSAO[m.tipo].familia || m.tipo;
    const tiposAntes = new Set(passada.map(id => MISSAO_POR_ID[id]?.tipo)), historico = this.temHistorico(inicio);
    const r = sorteador(semente(`missoes${inicio}${vez}${Estado.dados.criadoEm}`));
    const lista = r.varios(this.candidatas(inicio, { fora: [...passada, ...fora] }), 99)
      .map((m, i) => ({ m, nota: i + (tiposAntes.has(m.tipo) ? 6 : 0) + (historico && !m.conhecida ? 8 : 0) })).sort((a, b) => a.nota - b.nota).map(x => x.m);
    const usadas = new Set(com.map(id => familia(MISSAO_POR_ID[id]))), escolhidas = [];
    for (const m of lista) {
      if (escolhidas.length >= quantas) break;
      if (usadas.has(familia(m))) continue;
      usadas.add(familia(m));
      escolhidas.push(m);
    }
    return escolhidas.map(m => ({ id: m.id, base: TIPOS_MISSAO[m.tipo].agora?.() || 0, feita: 0 }));
  },
  // As 3 desta semana. Sorteia na primeira vez que a semana aparece.
  atual() {
    const inicio = this.semanaAtual(), semanas = this.dados();
    if (!semanas[inicio]) {
      const passada = somarDias(inicio, -7);
      if (semanas[passada]) this.marcar(passada);   // o que você cumpriu no domingo à noite ainda vale
      const lista = this.sortear(inicio);
      if (!lista.length) return null;   // não sobrou nada possível nesta semana (ex.: domingo de descanso)
      semanas[inicio] = { lista, trocou: false };
      Estado.salvar();
    }
    return { inicio, ...semanas[inicio] };
  },

  /* ---------- progresso ---------- */

  valor(m, inicio) {
    const x = MISSAO_POR_ID[m.id], t = TIPOS_MISSAO[x?.tipo];
    if (!t) return 0;
    if (m.feita) return x.meta;
    return Math.min(x.meta, t.agora ? Math.max(0, t.agora() - m.base) : t.conta(inicio, somarDias(inicio, 6)));
  },
  // Marca as que chegaram lá. Devolve as que acabaram de ser cumpridas.
  marcar(inicio) {
    const s = this.dados()[inicio], novas = [];
    for (const m of s?.lista || []) if (!m.feita && MISSAO_POR_ID[m.id] && this.valor(m, inicio) >= MISSAO_POR_ID[m.id].meta) { m.feita = Date.now(); novas.push(m); }
    return novas;
  },
  // Chamado em toda mudança de progresso (Progresso.verificar). Só um aviso pequeno, nunca uma janela.
  conferir({ silencioso = false } = {}) {
    const s = this.atual();
    if (!s) return;
    const novas = this.marcar(s.inicio);
    if (!novas.length) return;
    Estado.salvar();
    if (silencioso) return;
    const feitas = this.feitas(s), xp = novas.length * MISSOES.xp;
    Interface.aviso(feitas === MISSOES.porSemana ? `Semana completa! As 3 missões estão feitas. +${xp} XP.` : `Missão da semana cumprida: ${TIPOS_MISSAO[MISSAO_POR_ID[novas[0].id].tipo].texto(MISSAO_POR_ID[novas[0].id].meta)}. +${xp} XP.`, 'certo', { tempo: 5000 });
  },
  feitas: s => (s?.lista || []).filter(m => m.feita).length,
  trocar(id) {
    const s = this.atual(), semana = this.dados()[s?.inicio], i = semana?.lista.findIndex(m => m.id === id);
    if (!semana || semana.trocou || i < 0 || semana.lista[i].feita) return false;
    const outras = semana.lista.filter((_, n) => n !== i).map(m => m.id);
    const [nova] = this.sortear(s.inicio, 1, { fora: semana.lista.map(m => m.id).concat(BANCO_DE_MISSOES.filter(m => m.tipo === MISSAO_POR_ID[id].tipo).map(m => m.id)), com: outras, vez: 1 });
    if (!nova) return false;
    semana.lista[i] = nova;
    semana.trocou = true;
    Estado.salvar();
    return true;
  },

  /* ---------- recompensas ---------- */

  xpDaSemana: s => Math.min(MISSOES.xpPorSemana, Missoes.feitas(s) * MISSOES.xp),
  xp() { return Object.values(this.dados()).reduce((t, s) => t + this.xpDaSemana(s), 0); },
  semanasCompletas() { return Object.values(this.dados()).filter(s => s.lista.length >= MISSOES.porSemana && this.feitas(s) >= MISSOES.porSemana).length; },

  // Confere o que vem de um arquivo importado.
  limpar(d) {
    const semanas = {};
    for (const [inicio, s] of Object.entries(d.semanas)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(inicio) || inicioDaSemana(inicio) !== inicio || !Array.isArray(s?.lista)) continue;
      const vistos = new Set();
      const lista = s.lista.filter(m => m && MISSAO_POR_ID[m.id] && !vistos.has(m.id) && vistos.add(m.id)).slice(0, MISSOES.porSemana).map(m => ({ id: m.id, base: Math.max(0, Math.floor(Number(m.base)) || 0), feita: Math.max(0, Number(m.feita) || 0) }));
      if (lista.length) semanas[inicio] = { lista, trocou: Boolean(s.trocou) };
    }
    return { semanas };
  },
};

/* ---------- telas ---------- */

// Uma linha na tela Hoje.
function linhaMissoes() {
  Missoes.conferir({ silencioso: true });
  const s = Missoes.atual();
  if (!s) return '';
  const n = Missoes.feitas(s), total = s.lista.length;
  return `<button class="linha-hoje" data-acao="abrirMissoes" aria-haspopup="dialog">${icone(n === total ? 'certo' : 'bandeira')}<span>Missões da semana</span><b>${n}/${total}</b><span class="pontos-missao" aria-hidden="true">${s.lista.map(m => `<i class="${m.feita ? 'feita' : ''}"></i>`).join('')}</span>${icone('seta')}</button>`;
}

function folhaMissoes(ancora) {
  const s = Missoes.atual();
  if (!s) return Interface.aviso('As próximas missões chegam na segunda-feira.');
  const completas = Missoes.semanasCompletas(), tudo = Missoes.feitas(s) === s.lista.length;
  Folha.abrir(`<div class="missoes"><h2>Missões da semana</h2>
    <p class="miudo">${tudo ? 'As 3 estão feitas. O resto da semana é seu!' : `Até ${dataCurta(somarDias(s.inicio, 6))}, no seu ritmo. O que não der tempo, some sem problema.`}</p>
    <ul>${s.lista.map(m => {
      const x = MISSAO_POR_ID[m.id], t = TIPOS_MISSAO[x.tipo], v = Missoes.valor(m, s.inicio);
      return `<li class="${m.feita ? 'feita' : ''}"><span class="funcao-icone">${icone(m.feita ? 'certo' : t.icone)}</span><div><strong>${esc(t.texto(x.meta))}</strong>
        ${m.feita ? `<small>Feita! +${MISSOES.xp} XP</small>` : `<small>${esc(t.dica)}</small>${barra(v / x.meta * 100, t.texto(x.meta))}<small class="missao-pe"><span>${v} de ${x.meta}</span>${s.trocou ? '' : `<button class="link" data-acao="trocarMissao" data-id="${esc(m.id)}" aria-label="Trocar a missão: ${esc(t.texto(x.meta))}">Trocar</button>`}</small>`}</div></li>`;
    }).join('')}</ul>
    <p class="miudo">${completas ? `${plural(completas, 'semana completa', 'semanas completas')} até hoje. ` : ''}${s.trocou ? 'A troca desta semana já foi usada.' : 'Você pode trocar 1 por semana.'}</p></div>`, { nome: 'folha-missoes', rotulo: 'Missões da semana', ancora });
}

const AcoesDasMissoes = {
  abrirMissoes(_, el) { folhaMissoes(el); },
  trocarMissao(id) {
    const ok = Missoes.trocar(id);
    desenhar();
    // A folha fecha no clique. Abre de novo com a missão nova, depois que o navegador terminar de fechar.
    setTimeout(() => { if (!$('#folha').open) folhaMissoes($('[data-acao="abrirMissoes"]')); Interface.aviso(ok ? 'Missão trocada. Esta é a nova.' : 'Nesta semana não há outra que combine com o seu ritmo.', ok ? 'certo' : ''); }, 120);
  },
};
