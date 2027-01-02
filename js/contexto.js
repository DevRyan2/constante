/* =====================================================================
   CONTEXTO DO FOCO: o que você está estudando agora
   ---------------------------------------------------------------------
   Ninguém escolhe curso, módulo ou aula no Pomodoro: o site olha a tela aberta.
   - Tela de uma aula, de exercícios, de cartões ou de prova: vale ela, na hora.
   - Página de um curso sem aula aberta (Hoje, Aulas, Mapa): a aula em que você estava
     vale por mais 5 minutos. Depois, só o curso e o módulo.
   - Tela que não é de estudo (Início, Ajustes, Perfil): o último estudo vale por
     mais 5 minutos. Depois, o foco fica "livre".
   Mudou no meio do foco? O Pomodoro fecha o trecho e abre outro (js/pomodoro.js).

   Fica em Estado.dados.pomo: curso, modulo e video (o estudo de agora) e, só quando ele tem
   prazo, vale (até que hora) e solto (true: depois vira "livre"; false: só a aula sai).
   ===================================================================== */

const CONTEXTO = { guardar: 5 * 60000, minimo: 10000 };   // minimo: um trecho menor que 10 s é somado ao vizinho
const ESTUDO_LIVRE = { curso: null, modulo: null, video: '' };
const FORA_DO_ESTUDO = ['estatisticas', 'conquistas', 'ajustes', 'pesos', 'configurar', 'creditos'];   // telas de um curso que não são de estudo
const mesmoEstudo = (a, b) => ['curso', 'modulo', 'video'].every(k => (a[k] || null) === (b[k] || null));

const Contexto = {
  chave: null,      // a última tela conferida nesta aba
  fixo: '',         // a tela em que você abriu um material de fora (ou uma prática): enquanto ela não muda, o estudo não vence
  janela: false,    // o fixo é de uma janela: acaba quando ela fecha
  ligado: false,    // o site já abriu
  fechadoEm: 0,     // ao abrir o site: a última vez em que ele esteve aberto

  /* ---------- a tela aberta ---------- */

  // { curso, modulo, video, exata } ou null, se a tela não é de estudo. exata: vale na hora, mesmo sem aula.
  daTela() {
    const { curso, aba, id, tarefa } = rota();
    if (!curso || FORA_DO_ESTUDO.includes(aba)) return null;
    if (ehCursoCartoes(curso)) return { curso: curso.id, modulo: null, video: '', exata: true };
    if (ehCursoPlano(curso)) return this.doPlano(curso, aba, id, tarefa);
    const v = aba === 'assistir' && curso.porId[id];
    if (v) return { curso: curso.id, modulo: curso.modulos[v.modulo].id, video: v.id, exata: true };
    const aberto = aba === 'roadmap' && UI.vistaRoadmap === 'mapa' && Progresso.modulo(curso, UI.modulo[curso.id]);
    return { curso: curso.id, modulo: aberto?.id || null, video: '', exata: aba === 'exercicios' };
  },
  // Cederj e Química e Física: o módulo é a matéria, e a aula reúne a mini-aula, o vídeo e os exercícios dela.
  doPlano(curso, aba, id, tarefa) {
    const P = Planos.por[curso.id].plano, base = { curso: curso.id, modulo: null, video: '', exata: false };
    if (['hoje', 'dia', 'roadmap', 'aulas', 'cartoes', 'provas'].includes(aba)) return base;
    const t = P.pronto ? P.tarefa(tarefa) : null, da = /^[a-z]\d\d(?=-|$)/.exec(id)?.[0];
    const video = t?.aula || (['aula', 'questoes', 'treino', 'recordar'].includes(aba) && da)
      || (aba === 'assistir' && (Object.values(P.tarefas).find(x => x.video === id && x.aula)?.aula || id)) || (['prova', 'resultado'].includes(aba) && /^\d{4}\.\d/.exec(id)?.[0]) || '';
    const modulo = P.porAula[video]?.materia || (aba === 'redacao' ? 'redacao' : ['prova', 'treinoprova', 'resultado'].includes(aba) ? 'prova' : t ? P.porDia[t.doDia]?.materia : null) || null;
    return { ...base, modulo, video, exata: true };
  },
  chaveDaTela() {
    const { curso, aba, id, tarefa } = rota();
    return [curso?.id, aba, id, tarefa, aba === 'roadmap' && curso ? UI.modulo[curso.id] : '', Planos.plano.pronto].join('|');
  },
  // O módulo do "Continuar" deste curso: o vídeo que ficou no meio ou, sem ele, o próximo passo.
  moduloDaVez(curso) {
    if (!listaDeCursos().includes(curso)) return null;
    const parado = videoDaVez(curso);
    return parado ? curso.modulos[parado.video.modulo].id : Progresso.proximo(curso)?.modulo.id || null;
  },

  /* ---------- o estudo de agora ---------- */

  // O que está guardado, conferido: o curso pode ter saído do site, e o vídeo pode ter mudado de módulo.
  guardado() {
    const { curso: id, modulo, video } = Pomodoro.p, curso = Catalogo.cursos[id];
    if (id === CursoIngles.id || Planos.tem(id)) return { curso: id, modulo: modulo || null, video: video || '' };
    if (!listaDeCursos().includes(curso)) return ESTUDO_LIVRE;
    return { curso: id, modulo: curso.modulos[curso.porId[video]?.modulo]?.id || Progresso.modulo(curso, modulo)?.id || null, video: video || '' };
  },
  alvo() {
    const p = Pomodoro.p, antes = this.guardado(), tela = this.daTela(), agora = this.fechadoEm || Date.now();
    const comPrazo = solto => ({ ...antes, vale: p.vale && Boolean(p.solto) === solto ? p.vale : agora + CONTEXTO.guardar, solto });
    if (!tela?.exata && this.fixo) return antes;
    if (!tela) return antes.curso ? comPrazo(true) : antes;
    const mesmo = antes.curso === tela.curso;
    if (!tela.exata && mesmo && antes.video && (!tela.modulo || tela.modulo === antes.modulo)) return comPrazo(false);
    const curso = Catalogo.cursos[tela.curso], semModulo = tela.video || tela.exata && !curso;   // cartões, redação e revisão não são de uma matéria só
    const modulo = tela.modulo || (semModulo ? null : (mesmo && antes.modulo) || this.moduloDaVez(curso));
    return { curso: tela.curso, modulo, video: tela.video };
  },
  // Chamado ao mudar de tela, ao voltar para a aba e ao começar um foco. Com duas abas, vale a última que você usou:
  // a aba escondida não opina. reler: outra aba pode ter gravado enquanto esta dormia.
  conferir({ forcar = false, reler = false } = {}) {
    const chave = this.chaveDaTela(), trocou = chave !== this.chave;
    if (!forcar && (document.hidden || !trocou)) return false;
    if (trocou) this.fixo = '';
    this.vencer(Date.now());
    let novo = this.alvo();
    if (reler && !Digitacao.espera && !mesmoEstudo(novo, Pomodoro.p)) { Estado.carregar(); novo = this.alvo(); }
    this.chave = chave;
    this.fechadoEm = 0;
    const mudou = this.aplicar(novo);
    return this.vencer(Date.now()) || mudou;   // abriu o site horas depois: o prazo já passou
  },
  aplicar({ vale = 0, solto = false, ...novo }, quando = Date.now()) {
    const p = Pomodoro.p, mudou = !mesmoEstudo(novo, p);
    if (!mudou && (p.vale || 0) === vale) return false;
    if (mudou) Pomodoro.trocarAssunto(novo, quando);
    if (vale) Object.assign(p, { vale, solto }); else { delete p.vale; delete p.solto; }
    Estado.salvar();
    if (mudou) this.mostrar();
    return mudou;
  },
  // Acabou o prazo do último estudo? O que passou da hora já não é dele.
  vencer(ate) {
    const p = Pomodoro.p;
    if (this.janela && !$('dialog[open]')) { this.janela = false; this.fixo = ''; this.conferir({ forcar: true }); }
    if (!p.vale || p.vale > ate) return false;
    return this.aplicar(p.solto ? ESTUDO_LIVRE : { curso: p.curso, modulo: p.modulo, video: '' }, p.vale);
  },
  // Você abriu algo que o endereço do site não mostra: um material ou vídeo em outra aba, ou a janela de uma prática.
  abriu(curso, modulo = null, video = '', { janela = false } = {}) {
    if (this.daTela()?.video) return this.conferir({ forcar: true });   // já está na página de uma aula
    Object.assign(this, { chave: this.chaveDaTela(), janela });
    this.fixo = this.chave;
    this.aplicar({ curso: curso.id, modulo: modulo || this.moduloDaVez(curso), video });
  },

  /* ---------- o texto ---------- */

  // O nome da aula, do item do mapa ou da prova. curto: "Aula #12", para caber em uma linha.
  aula(cursoId, id, curto = false) {
    if (!id) return '';
    if (Planos.tem(cursoId)) return Cederj.itemDe(cursoId, id)?.titulo || (/^\d{4}\.\d$/.test(id) ? `Prova ${id}` : '');
    const curso = Catalogo.cursos[cursoId], v = curso?.porId[id];
    return v ? curto ? rotuloDoVideo(v) : v.titulo : curso && Progresso.itensRoadmap(curso).find(i => i.id === id)?.nome || '';
  },
  curso: id => (Catalogo.cursos[id] || (id === CursoIngles.id ? CursoIngles : Planos.por[id]?.curso))?.nome || '',
  // "Engenharia de IA · Python · Aula #12", ou "" no foco livre.
  texto({ curso, modulo, video } = this.guardado()) {
    const c = Catalogo.cursos[curso], nomeModulo = c ? Progresso.modulo(c, modulo)?.nome : Planos.por[curso]?.curso.materias[modulo] || '';
    return [...new Set([this.curso(curso), nomeModulo, this.aula(curso, video, true)])].filter(Boolean).join(' · ');   // o módulo do Git tem o nome do curso: aparece uma vez
  },
  linha() { return `<p class="suave contexto-foco">Estudando: <span data-contexto="livre">${esc(this.texto() || 'livre')}</span></p>`; },
  // Só o texto muda: a tela não é redesenhada por causa disto.
  mostrar() { $$('[data-contexto]').forEach(el => { el.textContent = this.texto() || el.dataset.contexto; }); },
};
// Voltou para esta aba (ou para esta janela): o estudo passa a ser o dela.
document.addEventListener('visibilitychange', () => { if (!document.hidden && Contexto.ligado) Contexto.conferir({ forcar: true, reler: true }); });
addEventListener('focus', () => { if (!document.hidden && Contexto.ligado) Contexto.conferir({ forcar: true, reler: true }); });
