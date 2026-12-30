/* =====================================================================
   APP: liga tudo. Endereços (rotas), cliques, atalhos e início do site.
   ===================================================================== */

/* ---------- qual tela mostrar ---------- */

// Telas de um curso e telas da plataforma. Estatísticas, conquistas e ajustes servem para os dois.
const TELAS = { hoje: telaHoje, aulas: telaAulas, roadmap: telaRoadmap, exercicios: telaExercicios, estatisticas: telaEstatisticas, conquistas: telaConquistas, ajustes: telaAjustes, pesos: telaPesos, assistir: telaAssistir, ambiente: telaAmbiente };
const TELAS_GERAIS = { inicio: telaInicio, diario: telaDiario, estatisticas: telaEstatisticas, conquistas: telaConquistas, projetos: telaProjetos, historico: telaHistorico, ajustes: telaAjustes, dono: telaDono, comunidade: telaComunidade, novidades: telaNovidades, funcoes: telaFuncoes, rotina: telaRotina, retrospectiva: telaRetrospectiva, carreira: telaCarreira, perfil: telaPerfil, caderno: telaCaderno, personalizar: telaPersonalizar, u: telaPerfilPublico };

// #/ é a tela inicial, #/estatisticas é da plataforma e #/ia/aulas é de um curso.
// #/git/assistir/a05 é a página do vídeo a05 (id é o terceiro pedaço).
const textoDoEndereco = t => { try { return decodeURIComponent(t || ''); } catch { return ''; } };
function rota() {
  let [, primeiro, aba, id, tarefa] = location.hash.split('/');
  if (primeiro === Migracao.DE) primeiro = Migracao.PARA;   // endereços antigos: #/python/...
  if (aba === 'trilha') aba = 'roadmap';
  // Curso de cartões (Inglês): telas próprias, fora da lista de cursos de vídeo (js/telas-ingles.js).
  if (primeiro === CursoIngles.id) return { curso: CursoIngles, aba: TELAS_INGLES[aba] ? aba : 'hoje', id: '' };
  // Vestibular Cederj: um plano por data, também com telas próprias (js/telas-cederj.js). O 5º pedaço é a tarefa do dia que abriu a tela.
  if (primeiro === CursoCederj.id) { if (aba === 'ajustes') aba = 'configurar'; return { curso: CursoCederj, aba: TELAS_CEDERJ[aba] ? aba : 'hoje', id: TELAS_CEDERJ[aba] ? textoDoEndereco(id) : '', tarefa: textoDoEndereco(tarefa) }; }
  // Curso "em breve" (sem vídeos ainda) não abre: volta para a tela inicial.
  const curso = listaDeCursos().find(c => c.id === primeiro) || null;
  // #/u/APELIDO é o perfil público de alguém, e #/ajustes/conta abre os Ajustes já nessa seção.
  // A Rotina (js/rotina.js) é só do modo simples: no "Mostrar tudo", como na v116, o endereço abre a tela inicial.
  if (primeiro === 'rotina' && !Modo.simples()) primeiro = 'inicio';
  if (!curso) return { curso, aba: TELAS_GERAIS[primeiro] ? primeiro : 'inicio', id: ['u', 'ajustes', 'carreira', 'rotina'].includes(primeiro) ? textoDoEndereco(aba) : '' };
  const existe = TELAS[aba] && ((['ajustes', 'assistir', 'ambiente'].includes(aba) || (aba === 'pesos' && Dono.ligado())) || abasDo(curso).some(([nome]) => nome === aba));
  return { curso, aba: existe ? aba : abasDo(curso)[0][0], id: existe && ['assistir', 'ajustes', 'roadmap'].includes(aba) ? textoDoEndereco(id) : '' };   // sem aba, abre a tela principal do curso
}

function aplicarTema(curso) {
  const tema = Estado.dados.config.tema === 'claro' ? 'claro' : 'escuro', raiz = document.documentElement;
  raiz.dataset.tema = tema;
  raiz.removeAttribute('style');
  if (curso) {
    // 'acentoTexto' no curso.js vira a variável '--acento-texto' no CSS.
    for (const [nome, cor] of Object.entries(curso.cores[tema])) raiz.style.setProperty('--' + nome.replace(/[A-Z]/g, l => '-' + l.toLowerCase()), cor);
  }
  $('meta[name=theme-color]').content = getComputedStyle(raiz).getPropertyValue('--fundo').trim();
}

let rotaAnterior = '';
function desenhar() {
  if (Estado.bloqueado || !Object.keys(Catalogo.cursos).length) return;   // a tela de erro já está aparecendo
  // Endereço antigo do Histórico, dentro do curso (#/ia/historico): vai para a página própria, já filtrada.
  const [, p1, p2] = location.hash.split('/');
  if (p2 === 'historico' && Catalogo.cursos[p1]) return location.replace(`#/historico/${p1}`);
  // Modo simples: plano se-então, dia de descanso e melhor horário também abrem na Rotina (#/rotina/plano...).
  if (Modo.simples() && ABAS_ROTINA.some(([id]) => id === p1)) return location.replace(`#/rotina/${p1}`);
  const { curso, aba, id, tarefa } = rota(), app = $('#app'), nova = `${curso?.id}/${aba}/${id}${tarefa ? `/${tarefa}` : ''}`, trocou = nova !== rotaAnterior;
  // Na página do vídeo, redesenhar não pode recriar o player: só as partes de volta dele mudam.
  const video = aba === 'assistir' && curso.porId[id];
  if (video && !trocou && Assistir.ativo(curso, video) && $('.assistir', app)) { aplicarTema(curso); Assistir.atualizar(); atualizarTitulo(); Pausa.sincronizar(); return; }
  if (!trocou && Provas.noLugar()) { aplicarTema(curso); Provas.atualizar(); atualizarTitulo(); Pausa.sincronizar(); return; }   // prova do Cederj: o PDF não recarrega
  if (Assistir.video) Assistir.sair();   // saiu da página do vídeo (ou trocou de vídeo): guarda a posição
  if (trocou) Cederj.mudouDeTela();   // a sessão de questões terminada não reaparece, e o Pomodoro volta aos outros cursos
  if (trocou) UI.recorte = null;   // cada página abre com o filtro de curso dela
  // Histórico: #/historico/ia já abre filtrado no curso. O filtro muda quando o endereço muda.
  if (aba === 'historico' && UI.histEndereco !== location.hash) { const alvo = location.hash.split('/')[2]; UI.histEndereco = location.hash; UI.cursoHistorico = Historico.curso(alvo) ? alvo : 'todos'; UI.histLinhas = HIST_POR_VEZ; }
  if (aba !== 'historico') UI.histEndereco = '';
  // Link direto de um módulo: #/javascript/roadmap/dom abre o mapa já nele, também depois de recarregar a página.
  if (aba === 'roadmap' && trocou && Progresso.modulo(curso, id)) { UI.modulo[curso.id] = id; UI.vistaRoadmap = 'mapa'; UI.focar ??= 'modulo-aberto'; }
  if (curso?.modulos.length && Estado.dados.ultimoCurso !== curso.id) { Estado.dados.ultimoCurso = curso.id; Estado.salvar(); }
  linguagemDoCodigo = (curso || ultimoCurso()).linguagem || 'python';
  // Guarda onde estava o foco e a rolagem, para a tela não "pular" ao se redesenhar.
  const foco = document.activeElement, d = foco?.dataset || {};
  const seletor = foco?.id && app.contains(foco) ? `#${foco.id}` : d.acao ? `[data-acao="${d.acao}"]${d.id ? `[data-id="${CSS.escape(d.id)}"]` : ''}` : d.config ? `[data-config="${d.config}"]` : d.mudou ? `[data-mudou="${d.mudou}"]${d.id ? `[data-id="${CSS.escape(d.id)}"]` : ''}` : '';
  const cursor = foco?.selectionStart, rolagem = scrollY, calendarioX = $('.calendario-rolagem')?.scrollLeft;

  aplicarTema(curso);
  app.innerHTML = moldura(curso, aba, curso ? (ehCursoCartoes(curso) ? TELAS_INGLES : ehCursoPlano(curso) ? TELAS_CEDERJ : TELAS)[aba](curso) : TELAS_GERAIS[aba](null));
  atualizarTitulo();
  if (aba === 'ajustes' && trocou && id) abrirAjuste(id);   // #/ajustes/conta
  if (aba === 'historico') ligarHistorico();   // carrega mais linhas ao rolar
  if (aba === 'comunidade' && trocou) Comunidade.atualizar();   // rank e pessoas: busca ao abrir (com cache)

  const cal = $('.calendario-rolagem');
  if (cal) cal.scrollLeft = trocou || calendarioX === undefined ? cal.scrollWidth : calendarioX;
  if (trocou) {
    rotaAnterior = nova;
    $('.tela', app).classList.add('entrando');
    if (aba !== 'ajustes' || !id) scrollTo(0, 0);
  } else {
    scrollTo(0, rolagem);
    if (seletor) {
      const alvo = $$(seletor, app).find(el => el.offsetParent);   // o mesmo botão pode existir no painel, escondido
      alvo?.focus({ preventScroll: true });
      if (cursor != null && ['search', 'text', 'textarea'].includes(alvo?.type)) alvo.setSelectionRange(cursor, cursor);
    }
  }
  Efeitos.depoisDeDesenhar(trocou);
  if (aba === 'assistir' && $('.assistir', app)) { const v = ehCursoPlano(curso) ? PlanoCederj.videos[id] : video; if (v) { Historico.abriu(curso, v); Estado.salvar(); } }   // abriu a página do vídeo, em qualquer curso
  if (video && $('#player-lugar', app)) Assistir.montar(curso, video);
  Provas.montar();   // o relógio e o PDF da prova do Cederj
  RedacaoCederj.montar();   // o relógio da redação
  Pausa.sincronizar();   // indicador "Pausa 03:12" do canto
  if ($('#sobre-cache', app)) Sobre.preencher();
  // "Continuar de onde parei" leva direto à linha da próxima aula.
  const linha = UI.focar && $(`[data-video="${CSS.escape(UI.focar)}"], [data-item="${CSS.escape(UI.focar)}"], #${CSS.escape(UI.focar)}`, app);
  UI.focar = null;
  if (linha) { linha.scrollIntoView({ block: linha.id.startsWith('modulo-') ? 'start' : 'center' }); if (linha.dataset.video || linha.dataset.item) linha.classList.add('aqui'); }
}

function atualizarTitulo() {
  const p = Pomodoro.p, { curso } = rota();
  document.title = p.status === 'rodando' ? `${relogio(Pomodoro.restante())} ${NOMES_FASE[p.fase]}` : curso ? `${curso.nome} | Constante` : 'Constante';
}

// Depois de qualquer mudança no progresso: refaz as contas, desenha e comemora.
function mudou() {
  const eventos = Progresso.verificar();
  sugerirAssunto();
  desenhar();
  if (eventos.length) Interface.comemorar(eventos);
}

// Aponta o Pomodoro para o próximo passo da rota, se você não escolheu outra coisa.
function sugerirAssunto() {
  const p = Pomodoro.p;
  if (p.curso === CursoCederj.id && (p.status !== 'parado' || ehCursoPlano(rota().curso))) return;   // o foco de agora é do Cederj, que fica fora desta lista
  // Curso que não existe mais, ou que ainda está "em breve" (sem vídeos): volta para o último curso aberto.
  if (!listaDeCursos().includes(Catalogo.cursos[p.curso])) Object.assign(p, { curso: ultimoCurso().id, modulo: null, video: null });
  const curso = Catalogo.cursos[p.curso], video = curso.porId[p.video], item = Progresso.itensRoadmap(curso).find(i => i.id === p.video);
  if (video && p.status === 'parado') p.modulo = curso.modulos[video.modulo].id;   // o vídeo pode ter mudado de módulo
  const acabou = video ? Progresso.visto(curso, video) : item ? Boolean(Progresso.itemFeitoEm(curso, item)) : true;
  if (p.status === 'parado' && p.video !== '' && acabou) Object.assign(p, assuntoDe(Progresso.proximo(curso)));
}
// { modulo, video } do jeito que o Pomodoro guarda. Sem próximo passo, é estudo livre.
const assuntoDe = prox => ({ modulo: prox?.modulo.id || null, video: prox ? (prox.video || prox.item)?.id ?? '' : '' });

/* ---------- ações dos botões (data-acao) ---------- */

// Nas telas do Inglês e do Cederj, o "curso atual" das contas de vídeo (Pomodoro, Continuar) é o último curso de vídeos.
const cursoAtual = () => (ehCursoCartoes(rota().curso) || ehCursoPlano(rota().curso) ? null : rota().curso) || ultimoCurso();

// Muda de endereço. Se já estiver nele, só desenha de novo.
function irPara(endereco) {
  if (location.hash === endereco) desenhar(); else location.hash = endereco;
}

const Acoes = {
  ...AcoesDoCaderno,   // js/caderno.js
  ...AcoesDasMissoes,   // js/missoes.js
  ...AcoesDoChefao,   // js/chefao.js
  ...AcoesDaRetro,   // js/retrospectiva.js
  ...AcoesDaCarreira,   // js/telas-carreira.js
  ...AcoesIngles,   // js/telas-ingles.js
  ...AcoesCederj,   // js/telas-cederj.js
  ir(id) { location.hash = endereco(ehCursoPlano(rota().curso) && id !== 'hoje' ? null : rota().curso || (TELAS_GERAIS[id] ? null : cursoAtual()), id); },
  paleta() { Paleta.abrir(); },
  recorte(id) { UI.recorte = id; desenhar(); },
  // Ctrl+K, "Continuar de onde parei". O curso é o que está aberto ou, fora dele, o da última atividade. Vai ao vídeo do meio,
  // à tarefa do Cederj ou aos cartões; senão, ao próximo passo: uma aula ou um item do mapa.
  cursoParaContinuar: () => listaDeCursos().includes(rota().curso) ? rota().curso : cursoDaVez(),
  continuar() {
    const curso = this.cursoParaContinuar(), { link } = passoDeAgora(curso);
    if (link?.startsWith('#')) return irPara(link);
    const prox = Progresso.proximo(curso);
    if (!prox) return irPara(`#/${curso.id}`);
    if (prox.item) return this.abrirItem(prox.item.id, null, curso);
    this.abrirSecao(prox.video.id, null, curso);
  },
  abrirSecao(id, _, curso = cursoAtual()) {
    const v = curso.porId[id];
    Object.assign(UI, { filtro: 'todos', busca: '', focar: id });
    UI.abertos.set(`sec-${curso.id}-${v.modulo}-${v.secao}`, true);
    irPara(`#/${curso.id}/aulas`);
  },
  tema() { Estado.dados.config.tema = Estado.dados.config.tema === 'escuro' ? 'claro' : 'escuro'; Estado.salvar(); desenhar(); },
  fecharJanela() { Interface.fechar(); },

  // pomodoro
  pomoAlternar() { Pomodoro.alternar(); },
  pomoComecar() {
    // No meio de uma pausa, sai dela primeiro: pausa nunca pode virar tempo de foco.
    if (Pomodoro.p.status !== 'parado' && Pomodoro.p.fase !== 'foco') Pomodoro.pular();
    Pomodoro.escolherFase('foco');
    Pomodoro.iniciar();
    if (!['hoje', 'inicio', 'assistir'].includes(rota().aba)) this.ir('hoje');
  },
  pomoPular() { Pomodoro.pular(); mudou(); },
  pomoEncerrar() { Pomodoro.encerrar(); mudou(); Interface.aviso('Encerrado. O tempo de foco de 1 minuto ou mais foi salvo.'); },
  pomoFase(id) { Pomodoro.escolherFase(id); },
  testarSom() { Som.tocar(); },

  // Botão grande do próximo passo: o link abre o material, e aqui o foco começa.
  comecar(id) {
    const curso = Catalogo.cursos[id] || cursoAtual(), prox = Progresso.proximo(curso), { modulo, video } = assuntoDe(prox);
    // Espera o clique terminar, para o link abrir antes de a tela ser refeita.
    setTimeout(() => {
      const p = Pomodoro.p;
      // Já existe um foco: ele continua do jeito que estava (pausado volta a rodar).
      if (p.fase === 'foco' && p.status !== 'parado') { if (p.status === 'pausado') Pomodoro.iniciar(); return; }
      if (p.status !== 'parado') Pomodoro.pular();   // no meio de uma pausa: sai dela, sem contar como foco
      Pomodoro.escolherAssunto(curso.id, modulo, video);
      this.pomoComecar();
    }, 0);
  },
  // Na tela inicial, antes do primeiro vídeo: leva até a lista de cursos.
  verCursos() {
    const lista = $('.inicio-cursos');
    lista?.scrollIntoView({ behavior: Efeitos.calmo() ? 'auto' : 'smooth', block: 'start' });
    $('.curso-cartao.ativo', lista)?.focus({ preventScroll: true });
  },
  // Sessões curtas: a de 5 minutos, a do dia mínimo e a da volta.
  soCinco() { this.sessaoLeve(apoio().cincoMinutos); },
  sessaoLeve(minutos) {
    Interface.fechar();
    const p = Pomodoro.p;
    if (p.status !== 'parado' && p.fase === 'foco') return p.status === 'pausado' ? Pomodoro.iniciar() : Interface.aviso('Seu foco já está rodando. Ele conta do mesmo jeito.');
    if (p.status !== 'parado') Pomodoro.pular();   // no meio de uma pausa: sai dela, sem contar como foco
    Pomodoro.escolherFase('foco');
    Pomodoro.iniciar({ minutos: Number(minutos) });
    if (!['hoje', 'inicio', 'assistir'].includes(rota().aba)) this.ir('hoje');
  },
  // Dia difícil
  diaDificil() {
    if (Progresso.sequencia().fechouHoje) return Interface.janela(`<h2>Seu dia já está garantido</h2><p class="suave">Você já fez o que fecha o dia. Se hoje está pesado, pode parar por aqui sem culpa: a sequência continua.</p>${fraseDoPorque()}<div class="acoes fim"><button class="botao principal" data-acao="fecharJanela">Combinado</button></div>`, { classe: 'estreita' });
    Interface.janela(janelaDificil(), { classe: 'estreita' });
  },
  dificilFoco(minutos) { Caderno.diaDificil(); mudou(); if (!Progresso.sequencia().fechouHoje) this.sessaoLeve(minutos); else Interface.fechar(); },
  dificilDepois() { Caderno.diaDificil(); Interface.fechar(); mudou(); scrollTo({ top: 0 }); },
  dificilRevisao() { Caderno.diaDificil(); mudou(); abrirRevisao(); },
  diaNormal() { Caderno.diaNormal(); mudou(); },
  descansarHoje() {
    if (Progresso.descansoUsado()) return;
    Estado.dia().descanso = true; Interface.fechar(); mudou(); scrollTo({ top: 0 });
  },
  desfazerDescanso() { delete Estado.dia().descanso; mudou(); },

  // Plano se-então
  adiar(id) { Estado.dados.avisos[id] = somarDias(chaveDia(), 3); Estado.salvar(); desenhar(); },
  editarPlano() {
    Interface.janela(janelaPlano(), { classe: 'larga' });
    $('#plano-form').onsubmit = e => { e.preventDefault(); salvarPlano(new FormData(e.target)); };
  },
  usarHorario(hora) { usarHorario(hora); },   // Estatísticas > Seu melhor horário (js/melhor-horario.js)
  agenda() { Interface.janela(janelaAgenda(), { classe: 'larga' }); },
  baixarAgenda() {
    baixarTexto(arquivoAgenda({ pularDescanso: Boolean($('#pular-descanso')?.checked) }), 'constante-plano.ics', 'text/calendar;charset=utf-8');
    Interface.aviso('Arquivo constante-plano.ics baixado. Agora é só importar.', 'certo');
  },

  // memória e diário
  revisar() { abrirRevisao(); },
  maisPaginas() { UI.paginas += 20; desenhar(); },
  olharSemana() {
    const inicio = Progresso.semanaParaOlhar();
    if (!inicio) return;
    Interface.janela(janelaSemana(inicio));
    $('#semana-form').onsubmit = e => { e.preventDefault(); fecharSemana(inicio, new FormData(e.target)); };
  },
  pularSemana() { const inicio = Progresso.semanaParaOlhar(); Interface.fechar(); if (inicio) fecharSemana(inicio); },
  escreverCarta() {
    const d = Interface.janela(janelaCarta(), { classe: 'larga' }), form = $('#carta-form', d);
    form.texto.oninput = () => { UI.rascunhoCarta = form.texto.value; };   // fechou sem querer? O texto volta
    form.onsubmit = e => {
      e.preventDefault();
      const texto = form.texto.value.trim(), hoje = chaveDia();
      if (!texto) return;
      Estado.dados.cartas.push({ id: `carta-${Date.now()}`, texto, criada: hoje, abrir: somarDias(hoje, Number(form.prazo.value)), aberta: null });
      UI.rascunhoCarta = '';
      Interface.fechar();
      mudou();
      Interface.aviso(`Carta guardada. Ela abre em ${dataCurta(Estado.dados.cartas.at(-1).abrir)}.`, 'certo');
    };
  },
  lerCarta(id) {
    const c = Estado.dados.cartas.find(x => x.id === id);
    if (!c || (!c.aberta && c.abrir > chaveDia())) return;
    const primeira = !c.aberta;
    if (primeira) { c.aberta = chaveDia(); Estado.salvar(); }
    Interface.janela(`<h2>Sua carta de ${dataCurta(c.criada)}</h2><div class="carta-texto">${esc(c.texto)}</div><div class="acoes fim"><button class="botao principal" data-acao="fecharJanela">Fechar</button></div>`, { classe: 'larga', aoFechar: primeira ? mudou : undefined });
  },
  async apagarCarta(id) {
    if (!await Interface.confirmar('Apagar a carta?', 'Ela será apagada sem ser lida.', 'Apagar')) return;
    Estado.dados.cartas = Estado.dados.cartas.filter(c => c.id !== id); Estado.salvar(); desenhar();
  },

  // vídeos e temas
  async video(id, el) {
    if (ehCursoPlano(rota().curso)) return Cederj.alternarVideo(Cederj.item(id), el);   // js/telas-cederj.js
    const curso = cursoAtual(), v = curso.porId[id], d = Estado.video(v), origem = el?.getBoundingClientRect();
    if (!d.visto && Pratica.bloqueia(curso, v)) { Interface.fechar(); return abrirPratica(curso); }   // vídeo novo espera a prática
    if (!d.visto && !await confirmarVideo(curso, v)) return;
    if (d.visto && !await Reuso.confirmarDesmarcar(Reuso.cursosDoVideo(v))) return;
    if (d.visto) Reuso.desmarcar(v); else { Reuso.marcar(v); Historico.marcou(curso, v); }
    Interface.fechar();
    mudou();
    if (!d.visto) return;
    const ganho = Progresso.ganho(curso, v);
    if (ganho) Interface.aviso(`${ganho} em ${curso.nome}`, 'certo', { tempo: 2500 }); else avisarItemDoVideo(curso, v);
    Efeitos.aula(origem, ganho || 'Assistido');
    pedirResumo(curso, v);
  },
  // Atalho M. Como é uma tecla só, o aviso traz o botão de desfazer.
  async marcarProxima() {
    const curso = cursoAtual(), prox = Progresso.proximoVideo(curso);
    if (!prox) return Interface.aviso(curso.videos.length ? 'Você já assistiu a todos os vídeos deste curso.' : `${curso.nome} ainda está aguardando seus vídeos.`);
    if (Pratica.bloqueia(curso, prox)) return abrirPratica(curso);
    if (!await confirmarVideo(curso, prox)) return;
    const desfazer = Reuso.marcar(prox);
    Historico.marcou(curso, prox);
    mudou();
    Efeitos.aula(null, Progresso.ganho(curso, prox) || 'Assistido');
    Interface.aviso(`Marcada: ${prox.titulo}`, 'certo', { tempo: 8000, acoes: [{ texto: 'Desfazer', fazer: () => { desfazer(); mudou(); } }] });
    pedirResumo(curso, prox);
  },
  abrirVideo(id) { const curso = cursoAtual(); Interface.janela(janelaVideo(curso, curso.porId[id]), { classe: 'larga', aoFechar: desenhar }); },
  // Página do vídeo (js/player.js)
  gaveta() { Assistir.gaveta(); },
  cinema() { Assistir.cinema(); },
  anotarMinuto() { Assistir.anotar(); },
  irMomento(seg) { Assistir.irPara(seg); },
  playerInicio() { Assistir.doInicio(); },
  playerDeNovo() { Assistir.deNovo(); },
  pausaAbrir() { Pausa.abrir(); },
  // Prática obrigatória, desafios práticos e Vitrine (js/pratica.js e js/projetos.js)
  abrirPratica(id) { abrirPratica(Catalogo.cursos[id] || cursoAtual()); },
  abrirRelampago(id) { abrirPratica(Catalogo.cursos[id] || cursoAtual(), { relampago: true }); },
  abrirDesafioPratico(id) { abrirDesafioPratico(cursoAtual(), id); },
  // "Fiz este exercício": grava uma vez por exercício. O botão vira "Feito em <data>". Sem festa.
  fizExercicio() {
    const curso = cursoAtual(), ex = Recomendador.doDia(curso);
    if (!ex) return;
    if (Reuso.fez(curso, 'exercicio', ex.chave)) return desenhar();   // dois toques seguidos: vale um
    const f = Pratica.registrar(curso, 'exercicio', ex.chave);
    $('#exercicio-feito-em')?.focus();   // o botão tocado sumiu: o foco fica no "Feito em"
    Interface.aviso(f.refeito ? 'Marcado de novo como feito. O XP deste exercício você já tinha ganhado.' : 'Exercício feito. Conta como prática.', 'certo');
  },
  // "Ainda não fiz" (tela Exercícios): pede confirmação. O XP já ganho fica; o aviso tem "Desfazer".
  async desfazerExercicio(chave) {
    const curso = cursoAtual(), ex = Recomendador.obter(curso, chave);
    if (!Reuso.fez(curso, 'exercicio', chave)) return desenhar();
    if (!await Interface.confirmar('Marcar como não feito?', `"${ex?.titulo || 'Este exercício'}" volta para os que faltam e sai das contas. O XP que você já ganhou fica, e marcar de novo não dá XP a mais.`, 'Ainda não fiz')) return;
    const antes = Pratica.desfazer(curso, chave, 'exercicio'), doDia = Reuso.base(Recomendador.doDia(curso)?.chave || '') === Reuso.base(chave);
    // O botão tocado sumiu: o foco vai para o "Fiz este exercício" (o do dia) ou para a lista dos feitos.
    setTimeout(() => {
      if (document.activeElement && document.activeElement !== document.body) return;
      ((doDia ? null : $('.exercicios-feitos > summary')) || $('[data-acao="fizExercicio"]') || $('.exercicios-feitos > summary'))?.focus({ preventScroll: true });
    }, 0);
    Interface.aviso('Pronto: o exercício voltou para os que faltam.', 'certo', { tempo: 8000, acoes: [{ texto: 'Desfazer', fazer: () => { Pratica.voltar(curso, chave, antes, 'exercicio'); Interface.aviso('Voltou para os exercícios feitos.', 'certo'); } }] });
  },
  registrarProjeto(id) { janelaProjeto(id || ''); },
  verNovidades() { Novidades.verTodas(); },
  // "Experimentar": f:id = uma função (js/funcoes.js); n:dia:título = uma novidade (js/novidades.js)
  experimentar(id) { experimentar(id.startsWith('f:') ? FUNCOES.find(f => f.id === id.slice(2)) : Novidades.acharItem(id)); },
  fecharDica() { try { localStorage.setItem(CHAVE_DICA, chaveDia()); } catch { /* sem espaço */ } desenhar(); },
  // Conta na nuvem (js/conta.js)
  entrarGoogle() { Conta.entrarGoogle(); },
  criarPerfil() { Conta.abrirCadastro(); },
  sairConta() { Interface.fechar(); Conta.sair(); },
  menuPerfil(_, el) { Perfil.abrirMenu(el); },
  menuMais(_, el) { abrirMais(el); },
  editarPerfil() { Perfil.editar(); },
  copiarLinkPerfil() { Perfil.copiarLink(); },
  // Molduras e títulos (js/visual.js). Tocar num liberado já usa; num bloqueado, mostra só na prévia.
  personalizar() { Interface.fechar(); UI.visProva = null; irPara('#/personalizar'); },
  abaVisual(id) { UI.visAba = id; UI.visProva = null; desenhar(); },
  fimDaProva() { UI.visProva = null; desenhar(); },
  verVisual(qual) {
    const [tipo, id] = qual.split('|'), x = Visual.achar(tipo, id);
    if (!x) return Interface.aviso('Este é secreto. Ele aparece quando você cumprir o desafio.');
    UI.visProva = Visual.tem(x) ? null : { tipo, id };
    if (Visual.tem(x) && tipo === 'tag') { if (Visual.alternarTag(id) === 'cheio') Interface.aviso(`Você já usa ${Visual.MAX_TAGS} tags. Toque numa delas para tirar e depois escolha outra.`); }
    else if (Visual.tem(x) && tipo === 'insignia') { if (Visual.alternarInsignia(id) === 'cheio') Interface.aviso(`Você já destacou ${Visual.MAX_INSIGNIAS} insígnias. Toque numa delas para tirar e depois escolha outra.`); }
    else if (Visual.tem(x)) Visual.escolher(tipo, id);
    desenhar();
  },
  tirarVisual(tipo) { if (tipo === 'tag' || tipo === 'insignia') { Estado.dados.visual[tipo === 'tag' ? 'tags' : 'insignias'] = []; Estado.salvar(); Visual.enviarJa(); } else Visual.escolher(tipo, ''); UI.visProva = null; desenhar(); },
  nomePadrao() { Visual.escolher('cor', ''); Visual.escolher('estilo', ''); UI.visProva = null; desenhar(); },
  grupoEstilo(id) { UI.visEstilo = id; desenhar(); },
  raridadeVisual(id) { UI.visRaridade = id; desenhar(); },
  familiaVisual(id) { UI.visFamilia = id; desenhar(); },
  // Tudo do perfil volta ao padrão (nada do que você ganhou se perde: só deixa de estar em uso).
  async padraoVisual() {
    if (!await Interface.confirmar('Restaurar o padrão?', 'Nome, moldura, tags, insígnias destacadas e título voltam ao padrão. Tudo o que você ganhou continua seu.', 'Restaurar')) return;
    Object.assign(Estado.dados.visual, { moldura: '', titulo: '', nomeCor: '', nomeEstilo: '', tags: [], insignias: [] });
    Estado.salvar(); Visual.enviarJa(); UI.visProva = null; desenhar();
    Interface.aviso('Pronto: o seu perfil voltou ao padrão.', 'certo');
  },
  recarregarPublico() { Perfil.publicos = {}; desenhar(); },
  denunciarPublico(apelido) { Conta.denunciar('', apelido, async motivo => { const r = await Nuvem.denunciarApelido(apelido, motivo); if (!Nuvem.faltaMigracao(r)) return r; const id = await Nuvem.idDoApelido(apelido); return Nuvem.denunciar(id, motivo); }); },
  donoEsconder(x) { const [oque, apelido] = x.split('|'); DonoNuvem.esconderPorApelido(oque, apelido); },
  abrirAjuste(id) { abrirAjuste(id); },
  exportarConta() { Conta.exportar(); },
  apagarConta() { Conta.abrirApagar(); },
  backupNuvem(_, el) { Sincronia.ligar(el.checked); },
  // Comunidade (js/comunidade.js)
  abaComunidade(id) { UI.comunidade = id; desenhar(); Comunidade.atualizar(); },
  rankTipo(id) { UI.rankTipo = id; desenhar(); Comunidade.atualizar(); },
  verPerfil(id) { Comunidade.abrirPerfil(id); },
  async perfilPublico(_, el) { await Conta.mudar(el.checked ? { publico: true } : { publico: false, participa_rank: false }); await Perfil.enviarExtra({ forcar: true }); Comunidade.enviarResumo({ forcar: true }); },
  async participarRank(_, el) { await Conta.mudar({ participa_rank: el.checked }); Comunidade.cache = {}; Comunidade.enviarResumo({ forcar: true }); },
  versoesNuvem() { Sincronia.abrirVersoes(); },
  enviarBackup() { Sincronia.enviarAgora().then(() => { const s = Sincronia.ler(); Interface.aviso(s.erro ? `Ainda não deu. ${s.erro.motivo}` : 'Backup na nuvem em dia.', s.erro ? 'alerta' : 'certo'); }); },
  resolverBackup() { Sincronia.abrirPergunta(); },
  alternarDono() { if (Dono.porNuvem()) return; Dono.ligar(!Dono.ligado()); Interface.aviso(Dono.ligado() ? 'Modo dono ligado neste navegador.' : 'Modo dono desligado.', 'certo'); desenhar(); },
  exportarAlteracoes() { Dono.exportar(); },
  recarregarDono() { DonoNuvem.dados = null; desenhar(); },
  ocultarPerfil(id) { const [alvo, sim] = id.split('|'); DonoNuvem.ocultar(alvo, sim === '1'); },
  restaurarVisual(id) { DonoNuvem.restaurarVisual(id); },
  ocultarFoto(id) { const [alvo, sim] = id.split('|'); DonoNuvem.ocultarFoto(alvo, sim === '1'); },
  resolverDenuncia(id) { DonoNuvem.resolver(id); },
  async removerSessao(id) {
    const s = Estado.dados.sessoes[Number(id)];
    if (!s || !await Interface.confirmar('Remover esta sessão?', `${duracao(s.seg)} de foco saem das estatísticas. As outras sessões continuam iguais.`, 'Remover')) return;
    Pomodoro.removerSessao(Number(id));
  },
  // "Estou travado" (js/travado.js) e "Preparar ambiente" (js/ambiente.js). Nada disso mexe em XP ou ofensiva.
  travado(chave) { Travado.avancar(chave); },
  travadoFechar(chave) { Travado.fechar(chave); },
  travadoVoltar(chave) { Travado.fechar(chave, 2); },
  refeito(chave) { Travado.refeito(chave); mudou(); Interface.aviso('Boa! Saiu da lista para refazer.', 'certo'); },
  marcarAmbiente(id) { Ambiente.marcar(id); Estado.salvar(); desenhar(); },
  // "Ainda não fiz" (Projetos > Desafios feitos): pede confirmação e dá para voltar atrás no aviso.
  async desfazerDesafio(chave) {
    const [cursoId, ...resto] = String(chave).split('|'), id = resto.join('|'), curso = Catalogo.cursos[cursoId], x = curso && Pratica.desafio(curso, id);
    if (!curso || !Pratica.concluido(curso, id)) return;
    if (!await Interface.confirmar('Marcar como não feito?', `"${x?.titulo || id}" volta para os desafios que faltam e sai do XP, das contas e da Vitrine. Nada é apagado: dá para marcar de novo quando quiser.`, 'Ainda não fiz')) return;
    const antes = Pratica.desfazer(curso, id);
    Interface.aviso('Pronto: o desafio voltou para os que faltam.', 'certo', { tempo: 8000, acoes: [{ texto: 'Desfazer', fazer: () => { Pratica.voltar(curso, id, antes); Interface.aviso('Voltou para os desafios feitos.', 'certo'); } }] });
  },
  async removerProjeto(id) {
    if (!await Interface.confirmar('Tirar da vitrine?', 'Só sai desta lista. Os desafios feitos e o XP continuam iguais.', 'Tirar')) return;
    Projetos.remover(id); Estado.salvar(); desenhar();
  },
  // Começa o ciclo de revisões de um vídeo assistido, mesmo sem resumo.
  colocarRevisao(id) {
    const v = cursoAtual().porId[id];
    if (!v || !apoio().revisoes || !Progresso.podeRevisar(Estado.verVideo(v))) return;
    Progresso.colocarNaRevisao(v);
    Estado.salvar();
    this.abrirVideo(id);
    Interface.aviso(`Entrou nas revisões. A primeira é em ${dataCurta(Estado.verVideo(v).rev.proxima)}.`, 'certo');
  },
  estudarVideo(id) {
    Interface.fechar();
    const curso = cursoAtual();
    Pomodoro.escolherAssunto(curso.id, curso.modulos[curso.porId[id].modulo].id, id);
    this.pomoComecar();
  },
  // Marca ou desmarca um item inteiro do mapa, com todos os tópicos dentro dele.
  async itemRoadmap(id, el) {
    const curso = cursoAtual(), marcas = Reuso.temas(curso), item = Progresso.itensRoadmap(curso).find(i => i.id === id);
    const feito = item.partes.every(p => marcas[p.id]), origem = el?.getBoundingClientRect(), antes = Progresso.percentual(curso);
    if (feito && !await Reuso.confirmarDesmarcar([...new Set(item.partes.flatMap(p => Reuso.cursosDoTema(curso, p.id)))])) return;
    for (const p of item.partes) { if (feito) delete marcas[p.id]; else marcas[p.id] ??= Date.now(); }
    mudou();
    const ganho = Progresso.percentual(curso) - antes;
    if (!feito) Efeitos.aula(origem, ganho >= 0.005 ? `+${decimal(ganho, 2)}%` : 'Estudado');
  },
  // "Falta aprender" de um curso sem roadmap. Ligado a um item do mapa de outro curso, marca lá (uma vez só, sem duplicar).
  faltaAprender(id) {
    const curso = cursoAtual(), t = (curso.faltaAprender || []).find(x => x.id === id);
    if (!t) return;
    const ligado = Progresso.itemLigado(t);
    if (ligado?.item) {
      const marcas = Estado.curso(ligado.curso.id).temas, feito = ligado.item.partes.every(p => marcas[p.id]);
      for (const p of ligado.item.partes) { if (feito) delete marcas[p.id]; else marcas[p.id] ??= Date.now(); }
    } else {
      const marcas = Estado.curso(curso.id).temas;
      if (marcas[id]) delete marcas[id]; else marcas[id] = Date.now();
    }
    mudou();
  },
  async topicoRoadmap(id) {
    const curso = cursoAtual(), m = Reuso.temas(curso);
    if (m[id] && !await Reuso.confirmarDesmarcar(Reuso.cursosDoTema(curso, id))) return;
    if (m[id]) delete m[id]; else m[id] = Date.now();
    mudou();
  },
  // No mapa: trocar o módulo que aparece embaixo, ou chegar nele vindo de outra tela.
  escolherModulo(id) { UI.modulo[cursoAtual().id] = id; desenhar(); },
  abrirModulo(id, _, curso = cursoAtual()) {
    Object.assign(UI, { vistaRoadmap: 'mapa', focar: 'modulo-aberto' });
    UI.modulo[curso.id] = id;
    // Sem mapa, abre as Aulas já no módulo clicado (antes a tela ficava no topo, sempre no primeiro módulo).
    if (!curso.roadmap) Object.assign(UI, { filtro: 'todos', busca: '', focar: `modulo-${id}` });
    irPara(`#/${curso.id}/${curso.roadmap ? 'roadmap' : 'aulas'}`);
  },
  abrirItem(id, _, curso = cursoAtual()) {
    const item = Progresso.itensRoadmap(curso).find(i => i.id === id);
    Object.assign(UI, { vistaRoadmap: 'mapa', focar: id });
    UI.modulo[curso.id] = item.modulo;
    UI.abertos.set(item.opcional ? `extras-${curso.id}` : `fase-${curso.id}-${item.modulo}-${item.etapa.fase}`, true);
    irPara(`#/${curso.id}/roadmap`);
  },
  abrirProjeto(id) {
    const curso = cursoAtual(), d = Catalogo.desafios[curso.id].find(x => x.id === id), trava = d && Recomendador.bloqueio(curso, d);
    if (!d && Pratica.desafio(curso, id)) return abrirDesafioPratico(curso, id);
    if (!d || trava) return Interface.aviso(trava ? `${trava.texto}.` : 'Projeto não encontrado.', 'alerta');
    Interface.janela(`<h2>${esc(d.titulo)}</h2>${etiquetasExercicio(curso, d)}<div class="pratica">${corpoExercicio(curso, d, 'projeto')}</div>`, { classe: 'larga' });
  },
  entendiEscala() { Estado.dados.avisos.escalaLida = Date.now(); Estado.salvar(); desenhar(); },
  vistaRoadmap(id) { UI.vistaRoadmap = id; desenhar(); },
  nivelConquista(id) { UI.nivelConquista = id; desenhar(); },
  // Ajustes > Sobre este site
  verificarAtualizacao() { Sobre.verificar(); },
  atualizarAgora() { Sobre.atualizarAgora(); },
  // Histórico de vídeos. Tirar daqui não desmarca a aula nem mexe em progresso ou XP.
  async removerHistorico(id) {
    if (!await Interface.confirmar('Tirar do histórico?', 'Só sai desta lista. A aula não é desmarcada e o progresso e o XP continuam iguais.', 'Tirar')) return;
    Historico.remover(id); Estado.salvar(); desenhar();
  },
  maisLinhasHistorico() { UI.histLinhas += HIST_POR_VEZ; desenhar(); },
  async limparHistorico() {
    if (!await Interface.confirmar('Limpar o histórico?', 'Isso só limpa esta lista. As aulas marcadas, o progresso e o XP continuam iguais.', 'Limpar')) return;
    Historico.limpar(); Estado.salvar(); desenhar();
  },
  // Ajustes > Avançado: a lista completa de tópicos do roadmap.
  verTopicos(id) { UI.vistaRoadmap = 'topicos'; irPara(`#/${id}/roadmap`); },
  situacao(id) { UI.situacao = id; desenhar(); },
  filtro(id) { UI.filtro = id; desenhar(); },

  // checklist
  tarefa(id) { const lista = Estado.lista(cursoAtual().id); lista.tarefas ??= {}; lista.tarefas[id] = !lista.tarefas[id]; mudou(); },
  apagarTarefa(id) { const c = Estado.curso(cursoAtual().id); c.tarefas = c.tarefas.filter(t => t.id !== id); Estado.salvar(); desenhar(); },

  // exercícios
  lerExercicio() { this.ir('exercicios'); },
  outroExercicio() { Recomendador.doDia(cursoAtual(), { trocar: true }); desenhar(); },
  outroDesafio() { Recomendador.daSemana(cursoAtual(), { trocar: true }); desenhar(); },
  opinar(id) { Recomendador.opinar(cursoAtual(), id); desenhar(); Interface.aviso({ facil: 'Anotado. Os próximos vêm um pouco mais difíceis.', certo: 'Ótimo. O nível continua assim.', dificil: 'Anotado. Os próximos vêm um pouco mais leves.' }[id]); },
  nivelInicial(id) { Estado.curso(cursoAtual().id).nivel = id; Estado.salvar(); desenhar(); Interface.aviso('Anotado. Vale a partir do próximo exercício.', 'certo'); },
  topico(id) { UI.topico = UI.topico === id ? '' : id; desenhar(); },
  abrirExercicio(chave) {
    const curso = cursoAtual(), ex = Recomendador.obter(curso, chave), trava = ex && Recomendador.bloqueio(curso, ex);
    if (!ex || trava) return Interface.aviso(trava ? `${trava.texto}.` : 'Exercício não encontrado.', 'alerta');
    Interface.janela(`<h2>${esc(ex.titulo)}</h2>${etiquetasExercicio(curso, ex)}<div class="pratica">${corpoExercicio(curso, ex, 'banco')}</div>`, { classe: 'larga' });
  },
  async copiar(_, el) {
    const texto = $('pre', el.parentElement).textContent;
    try { await navigator.clipboard.writeText(texto); Interface.aviso('Código copiado.', 'certo', { tempo: 2000 }); }
    catch { Interface.aviso('O navegador não deixou copiar. Selecione o texto e use Ctrl + C.', 'alerta'); }
  },

  // estatísticas
  periodo(id) { UI.periodo = id; desenhar(); },
  maisHistorico() { UI.historico += 30; desenhar(); },

  // ajustes e backup
  async exportar() { await Estado.exportar(); desenhar(); Interface.aviso('Backup exportado para a pasta de downloads.', 'certo'); },
  adiarBackup() { Estado.dados.adiarBackup = chaveDia(); Estado.salvar(); desenhar(); },
  importar() {
    const campo = document.createElement('input');
    campo.type = 'file'; campo.accept = '.json,application/json';
    campo.onchange = async () => {
      if (!campo.files[0]) return;
      const texto = await campo.files[0].text();
      let so = null;
      try { so = JSON.parse(texto); } catch { /* o importar explica o erro */ }
      if (so?.app === 'constante-ingles') {   // o arquivo que "Apagar meu progresso de Inglês" baixa
        if (!await Interface.confirmar('Restaurar o progresso de Inglês deste arquivo?', 'Só o Inglês muda. O site guarda uma cópia do Inglês atual antes.', 'Restaurar')) return;
        delete so.app;
        try { await DadosIngles.restaurar({ formato: 'json', dados: JSON.stringify(so) }); trocarDados(() => {}, 'Progresso de Inglês restaurado.'); } catch (erro) { Interface.aviso(erro.message, 'alerta', { tempo: 8000 }); }
        return;
      }
      if (await Interface.confirmar('Importar esta cópia de segurança?', 'O progresso atual de todos os cursos neste navegador será substituído pelo do arquivo. O Inglês e o Vestibular Cederj só mudam se estiverem no arquivo, e uma cópia do atual fica guardada.', 'Importar')) trocarDados(() => Estado.importar(texto));
    };
    campo.click();
  },
  async restaurar(chave) {
    const copia = Estado.copias().find(c => c.chave === chave);
    if (await Interface.confirmar(`Voltar para a cópia de ${dataCurta(copia.dia)}?`, 'Tudo que você fez depois dela será perdido, em todos os cursos.', 'Restaurar')) trocarDados(() => Estado.restaurarCopia(chave));
  },
  zerarDificuldade() { Estado.curso(cursoAtual().id).ajuste = 0; Estado.salvar(); desenhar(); },
  // Faz os módulos somarem 100 e as partes de cada módulo somarem o peso dele.
  ajustarPesos() {
    const curso = cursoAtual(), ficha = Estado.curso(curso.id), modulos = curso.modulos.filter(m => m.conta.length);
    const antes = new Map(modulos.map(m => [m, Progresso.pesoModulo(curso, m)])), total = [...antes.values()].reduce((a, b) => a + b, 0);
    if (!total || modulos.some(m => !Progresso.soma(curso, m.conta))) return Interface.aviso('Dê peso a pelo menos um módulo, e a pelo menos uma parte de cada módulo.', 'alerta');
    for (const m of modulos) {
      const novo = antes.get(m) / total * 100, soma = Progresso.soma(curso, m.conta);
      const partes = m.conta.map(x => [x.id, Progresso.peso(curso, x) / soma * novo]);
      ficha.pesosModulos[m.id] = novo;
      for (const [id, peso] of partes) ficha.pesos[id] = peso;
    }
    mudou();
  },
  async restaurarPesos() {
    if (!await Interface.confirmar('Voltar aos pesos padrão?', 'Os pesos que você editou serão apagados. O resto do progresso não muda.', 'Voltar ao padrão')) return;
    Object.assign(Estado.curso(cursoAtual().id), { pesos: {}, pesosModulos: {} }); mudou();
  },

  atalhos() {
    Interface.janela(`<h2>Atalhos de teclado</h2><dl class="atalhos">${[['Ctrl K', 'Ir para qualquer curso, página ou aula'], ['P', 'Iniciar ou pausar o Pomodoro'], ['S', 'Pular a fase'], ['M', 'Marcar a próxima aula como assistida'], ['1 a 6', 'Trocar de página'], ['N', 'Outro exercício'], ['T', 'Tema claro ou escuro'], ['H', 'Tela inicial'], ['?', 'Esta lista']].map(([k, v]) => `<div><dt><kbd>${k}</kbd></dt><dd>${v}</dd></div>`).join('')}</dl>`, { classe: 'estreita' });
  },
};

// Vídeo de um item do mapa: a barra só anda quando o item é marcado. O aviso já traz o botão.
function avisarItemDoVideo(curso, v) {
  const item = Progresso.itensRoadmap(curso).find(i => i.id === v.item);
  if (!item || Progresso.itemFeitoEm(curso, item)) return Interface.aviso('Vídeo assistido.', 'certo', { tempo: 2500 });
  Interface.aviso(`Vídeo assistido. Já sabe "${item.nome}"? Marque como estudado para a barra andar.`, 'certo', { tempo: 9000, acoes: [{ texto: 'Já estudei', fazer: () => { if (!Progresso.itemFeitoEm(curso, item)) { const marcas = Reuso.temas(curso); for (const p of item.partes) marcas[p.id] ??= Date.now(); mudou(); } } }] });
}

// Marcou antes da metade da duração? Só pergunta. Confirmando, o vídeo vale normalmente.
function confirmarVideo(curso, v) {
  if (!Progresso.marcouCedo(curso, v)) return true;
  return new Promise(resolver => {
    let resposta = false;
    const d = Interface.janela(`<h2>Você assistiu mesmo?</h2><p class="suave">Velocidade maior ou fora do site conta.</p><p>${esc(v.titulo)}</p>
      <div class="acoes fim"><button class="botao" data-acao="fecharJanela">Ainda não</button><button class="botao principal" id="assisti">${icone('certo')}Sim, assisti</button></div>
      <label class="miudo nao-perguntar"><input type="checkbox" id="sem-pergunta"> Não perguntar mais hoje</label>`, { classe: 'estreita', aoFechar: () => { resolver(resposta); desenhar(); } });
    $('#assisti', d).onclick = () => {
      resposta = true;
      if ($('#sem-pergunta', d).checked) Estado.dados.celebrados.semPergunta = chaveDia();
      Interface.fechar();
    };
  });
}

// Guarda que você já olhou (ou pulou) a semana, para o convite não voltar.
function fecharSemana(inicio, form) {
  const { semanas } = Estado.dados, texto = String(form?.get('texto') || '').trim(), nova = Number(form?.get('meta'));
  const atual = semanas[inicio] ??= {};
  if (!form) atual.olhada = 'pulou';
  else { atual.olhada = chaveDia(); if (texto) atual.texto = texto; }
  if (nova) {
    // No domingo a meta nova é para a próxima semana: esta termina com a que tinha.
    if (inicio === inicioDaSemana(chaveDia())) atual.meta ??= Progresso.metaDaSemana(inicio);
    apoio().semanaDias = limitar(Math.round(nova), 1, 7);
  }
  Interface.fechar();
  mudou();
}

async function salvarPlano(form) {
  const texto = nome => String(form.get(nome) || '').trim().replace(/[.\s]+$/, ''), p = Estado.dados.plano;
  Object.assign(p, { gatilho: texto('gatilho').replace(/^se\s+/i, ''), hora: texto('hora'), minutos: limitar(Math.round(Number(form.get('minutos'))) || 25, 5, 180), local: texto('local'), obstaculo: texto('obstaculo').replace(/^se eu\s+/i, ''), saida: texto('saida'), lembrar: Boolean(form.get('lembrar')), criadoEm: p.criadoEm || Date.now() });
  if (form.has('descanso')) mudarDescanso(String(form.get('descanso')));
  Interface.fechar();
  mudou();
  if (p.lembrar) await liberarLembrete();
  else Interface.aviso('Plano salvo.', 'certo');
}
// O lembrete aparece dentro do site de qualquer jeito. A notificação do sistema depende da permissão.
async function liberarLembrete() {
  const ok = Aviso.permitido() || await Aviso.pedir();
  Interface.aviso(ok ? 'Lembrete ligado. Ele aparece no horário, enquanto o site estiver aberto.' : 'O lembrete vai aparecer só dentro do site: o navegador não liberou as notificações. O arquivo de agenda funciona sempre.', ok ? 'certo' : '', { tempo: 9000 });
}
function mudarDescanso(dia) {
  if (dia !== Estado.dados.config.descanso.dia) Estado.dados.config.descanso = { dia, desde: chaveDia() };
}

function trocarDados(fazer, aviso = 'Progresso restaurado.') {
  try { fazer(); } catch (erro) { return Interface.aviso(erro.message, 'alerta', { tempo: 8000 }); }
  Progresso.verificar({ silencioso: true });
  sugerirAssunto();
  desenhar();
  Interface.aviso(aviso, 'certo');
}

/* ---------- campos que mudam (data-mudou e data-digitou) ---------- */

const Mudancas = {
  ...MudancasDaCarreira,   // js/telas-carreira.js
  ...MudancasDoIngles,   // js/telas-ingles.js
  ...MudancasDoCederj,   // js/telas-cederj.js
  descanso(valor) { mudarDescanso(valor); mudou(); },
  // A chave "Modo simples" de Ajustes > Aparência (js/descoberta.js). Só muda o que aparece, nunca os dados.
  modoSimples(_, __, el) { Modo.trocar(el.checked ? 'simples' : 'tudo'); },
  lembrar(_, __, el) { Estado.dados.plano.lembrar = el.checked; Estado.salvar(); if (el.checked) liberarLembrete(); },
  // Trocar de curso ou de módulo já sugere o próximo passo dele. Vídeo vazio quer dizer estudo livre.
  pomoCurso(id) { const { modulo, video } = assuntoDe(Progresso.proximo(Catalogo.cursos[id])); Pomodoro.escolherAssunto(id, modulo, video); },
  pomoModulo(id) {
    const curso = Catalogo.cursos[Pomodoro.p.curso], m = Progresso.modulo(curso, id);
    const prox = m && contaVideos(m) ? m.conta.find(v => !Progresso.visto(curso, v)) : m?.itens.find(i => !i.opcional && !Progresso.itemFeitoEm(curso, i));
    Pomodoro.escolherAssunto(curso.id, id || null, prox?.id ?? '');
  },
  cursoHistorico(id) { UI.cursoHistorico = id; desenhar(); },
  retroMes(mes) { UI.retroMes = mes; desenhar(); },
  // Um critério do chefão: marca e atualiza só o pé da janela, para não perder o lugar.
  criterioChefao(_, id) { const corte = id.lastIndexOf('|'), c = Chefao.porChave(id.slice(0, corte)); Chefao.marcar(c, id.slice(corte + 1)); $('[data-chefao-pe]').innerHTML = peChefao(c); },
  praticaCada(valor) { Estado.curso(cursoAtual().id).praticaCada = limitar(Math.round(Number(valor)) || 0, 0, 50); Estado.salvar(); desenhar(); },
  desafioCada(valor) { Estado.curso(cursoAtual().id).desafioCada = limitar(Math.round(Number(valor)) || 0, 0, 100); Estado.salvar(); desenhar(); },
  pomoVideo(id) { Pomodoro.escolherAssunto(Pomodoro.p.curso, Pomodoro.p.modulo, id); },
  pesoModulo(valor, id) { this.peso(valor, id, 'pesosModulos'); },
  peso(valor, id, quem) {
    const onde = typeof quem === 'string' ? quem : 'pesos';   // vindo da tela, o 3º valor é o próprio campo (não o lugar)
    const n = Number(valor);
    if (valor === '' || !Number.isFinite(n) || n < 0 || n > 100) { Interface.aviso('O peso precisa ser um número de 0 a 100.', 'alerta'); return desenhar(); }
    if (onde === 'pesos' && paraTodos()) return gravarParaTodos(id, 'peso', String(Math.round(n * 1e6) / 1e6), () => { delete Estado.curso(cursoAtual().id).pesos[id]; });
    const curso = cursoAtual(), ficha = Estado.curso(curso.id);
    // Módulos separados (campo "saiuDe"): grava o peso dos dois antes da edição, para ele não ser dividido de novo ao reabrir (Reuso.dividirPesos).
    for (const m of curso.modulos.filter(x => x.saiuDe)) for (const x of [m, Progresso.modulo(curso, m.saiuDe)]) ficha.pesosModulos[x.id] ??= x.peso;
    ficha[onde][id] = n;
    $('#janela').open ? Estado.salvar() : mudou();
  },
  duracao(valor, id) {
    if (paraTodos()) return gravarParaTodos(id, 'duracao', valor.trim(), () => { delete Estado.video(cursoAtual().porId[id]).duracao; });
    Estado.video(cursoAtual().porId[id]).duracao = valor.trim(); Estado.salvar();
  },
  importancia(valor, id) { if (paraTodos()) gravarParaTodos(id, 'importancia', valor); },
  link(valor, id) {
    const limpo = valor.trim();
    if (limpo && !/^https?:\/\//.test(limpo)) return Interface.aviso('O link precisa começar com https://', 'alerta');
    if (paraTodos() && limpo) return gravarParaTodos(id, 'link', limpo, () => { delete Estado.video(cursoAtual().porId[id]).link; });
    Estado.video(cursoAtual().porId[id]).link = limpo; Estado.salvar();
  },
  canal(valor) { Estado.curso(cursoAtual().id).canal = valor.trim(); Estado.salvar(); },
  textoTarefa(valor, id) { Estado.curso(cursoAtual().id).tarefas.find(t => t.id === id).texto = valor.trim() || 'Tarefa'; Estado.salvar(); },
  metaTarefa(valor, id) { Estado.curso(cursoAtual().id).tarefas.find(t => t.id === id).meta = limitar(Math.round(Number(valor)) || 1, 1, 720); Estado.salvar(); desenhar(); },
  novaTarefa(tipo) {
    if (!tipo) return;
    Estado.curso(cursoAtual().id).tarefas.push({ id: `tarefa-${Date.now()}`, tipo, meta: tipo === 'minutos' ? 25 : 1, ...(tipo === 'manual' ? { texto: 'Nova tarefa' } : {}) });
    Estado.salvar(); desenhar();
  },
};
const Digitacao = {
  ...DigitacaoDaCarreira,   // js/telas-carreira.js
  ...DigitacaoDoIngles,   // js/telas-ingles.js
  ...DigitacaoDoCederj,   // js/telas-cederj.js
  // Salva logo. As conquistas esperam você parar de escrever.
  depois(tempo, conferir = true) {
    Estado.salvar();
    clearTimeout(this.espera);
    this.espera = setTimeout(() => {
      const eventos = conferir ? Progresso.verificar() : [];
      if (eventos.length) Interface.comemorar(eventos);
    }, tempo);
  },
  aprendi(valor, dia) {
    if (valor.trim()) Estado.dia(dia).aprendi = valor; else delete Estado.dia(dia).aprendi;
    this.depois(1500);
  },
  caderno(valor, id) { Caderno.escrever(id, valor); this.depois(1500, false); },
  resumo(valor, id) { Progresso.guardarResumo(cursoAtual().porId[id], valor); this.depois(1500, false); },
  porque(valor) {
    Estado.dados.porque.texto = valor;
    clearTimeout(this.espera);
    // A conquista só aparece quando você para de escrever.
    this.espera = setTimeout(() => {
      const { porque } = Estado.dados, pronto = valor.trim().length >= 10;
      if (pronto) porque.em ||= Date.now();
      const eventos = Progresso.verificar();
      if (eventos.length) Interface.comemorar(eventos);
    }, 1200);
  },
  // Procura enquanto você digita, com o mesmo respiro do Ctrl + K.
  procurar() { clearTimeout(this.buscando); this.buscando = setTimeout(desenhar, Paleta.ESPERA); },
  busca(valor) { UI.busca = valor; this.procurar(); },
  buscaHistorico(valor) { UI.buscaHistorico = valor; this.procurar(); },
  nota(valor, id) { if (ehCursoPlano(rota().curso)) DadosCederj.anotar(id, valor); else Estado.video(cursoAtual().porId[id]).nota = valor; clearTimeout(this.espera); this.espera = setTimeout(() => Estado.salvar(), 300); if (rota().aba === 'assistir') Assistir.atualizarMomentos(); },
};

// Campos com data-config="pomodoro.foco" gravam direto em Estado.dados.config
async function mudarConfig(campo) {
  const partes = campo.dataset.config.split('.'), ultimo = partes.pop();
  const alvo = partes.reduce((o, k) => o[k], Estado.dados.config);
  let valor = campo.type === 'checkbox' ? campo.checked : campo.value;
  if (campo.type === 'number' || campo.type === 'range') {
    valor = campo.value === '' ? alvo[ultimo] : limitar(Math.round(Number(campo.value)), Number(campo.min), Number(campo.max));
  }
  if (campo.dataset.config === 'pomodoro.notificar' && valor && !(await Aviso.pedir())) {
    valor = false;
    Interface.aviso(Aviso.disponivel() ? 'O navegador não liberou as notificações.' : 'As notificações só funcionam no site publicado.', 'alerta', { tempo: 8000 });
  }
  alvo[ultimo] = valor;
  Estado.salvar();
  Efeitos.atualizar();
  mudou();
}

/* ---------- eventos da página ---------- */

// Formulário "Receber link por e-mail" (Ajustes > Conta). O e-mail vai só para o Supabase.
document.addEventListener('submit', e => {
  if (e.target.id !== 'form-link') return;
  e.preventDefault();
  Conta.pedirLink(new FormData(e.target).get('email'));
});
document.addEventListener('click', e => {
  const el = e.target.closest('[data-acao]');
  if (e.target.closest('.marca')) Dono.tocouNaMarca();   // 7 toques no nome do site: modo dono
  if (!el || el.disabled) return;
  Acoes[el.dataset.acao]?.(el.dataset.id, el);
});
// Guarda quando o vídeo foi aberto pela primeira vez. O botão do meio do mouse também abre.
for (const tipo of ['click', 'auxclick']) document.addEventListener(tipo, e => {
  const link = e.target.closest('[data-abriu]'), curso = link && Catalogo.cursos[link.dataset.doCurso], v = curso && e.button !== 2 && curso.porId[link.dataset.abriu];   // o Cederj não está no Catálogo: a página dele anota
  if (!v) return;
  if (!Estado.verVideo(v).abriu) Estado.video(v).abriu = Date.now();
  if (abreFora(curso, v)) Historico.abriu(curso, v);   // vai para o YouTube: a página do vídeo não abre aqui
  Estado.salvar();
}, true);
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.config) mudarConfig(el);
  else if (el.dataset.mudou) Mudancas[el.dataset.mudou]?.(el.value, el.dataset.id, el);
});
document.addEventListener('input', e => { if (e.target.dataset.digitou) Digitacao[e.target.dataset.digitou](e.target.value, e.target.dataset.id, e.target); });
// Miniatura que não carregou (sem internet, por exemplo): esconde a imagem quebrada e mostra a reserva de mesmo tamanho.
document.addEventListener('error', e => { if (e.target.matches?.('.mini img')) { e.target.classList.add('falhou'); e.target.closest('.mini').classList.add('sem-imagem'); } }, true);
// Foto de perfil que não abriu: fica a reserva (as iniciais), que já está atrás dela.
document.addEventListener('error', e => { if (e.target.matches?.('.bolinha img')) e.target.remove(); }, true);
document.addEventListener('toggle', e => {
  const d = e.target;
  if (!d.dataset?.chave) return;
  UI.abertos.set(d.dataset.chave, d.open);
  // Ajustes: uma seção aberta por vez.
  if (d.open && d.matches('.ajuste')) $$('.ajuste[open]').forEach(x => { if (x !== d) x.open = false; });
}, true);

document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
    e.preventDefault();   // senão o navegador abre a busca dele
    if (!e.repeat && !$('#janela').open) { Folha.fechar(); Paleta.abrir(); }
    return;
  }
  if (e.key === 'Enter' && e.target.id === 'aprendi') return e.target.blur();
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || $('dialog[open]')) return;
  if (e.target.closest('input, textarea, select')) return;
  if (teclaIngles(e)) return;   // sessão de cartões de Inglês: Espaço, 1 a 4, Z e V
  if (teclaCederj(e)) return;   // questões do Cederj: A a D e setas
  const tecla = e.key.toLowerCase(), curso = rota().curso, abas = Modo.simples() ? (curso ? abasVisiveis(curso) : paginasDoMenu()) : curso ? abasDo(curso) : PAGINAS;   // os números seguem o menu que está na tela
  if (tecla === 'p') Acoes.pomoAlternar();
  // Na página do vídeo: N anota o minuto. M e os números ficam desligados, para não sair da aula sem querer.
  else if (rota().aba === 'assistir' && (tecla === 'n' || tecla === 'm' || /^[1-9]$/.test(tecla))) { if (tecla === 'n') { e.preventDefault(); Assistir.anotar(); } }
  else if (tecla === 'm') Acoes.marcarProxima();
  else if (tecla === 's' && Pomodoro.p.status !== 'parado') Acoes.pomoPular();
  else if (tecla === 'n' && rota().aba === 'exercicios') Acoes.outroExercicio();
  else if (tecla === 't') Acoes.tema();
  else if (tecla === 'h') location.hash = '#/';
  else if (tecla === '?') Acoes.atalhos();
  else if (/^[1-9]$/.test(tecla) && abas[tecla - 1]) location.hash = (!curso && abas[tecla - 1][3]) || endereco(curso, abas[tecla - 1][0]);
});

// Boas-vindas de quem nunca usou o site. Quem chegou pelo link de um perfil (#/u/...) vê o perfil primeiro.
function boasVindasDepois() {
  if (BoasVindas.esperando() && rota().aba !== 'u') setTimeout(() => { if (BoasVindas.esperando() && rota().aba !== 'u' && !$('dialog[open]')) BoasVindas.abrir(); }, 900);
}
// Aba que o navegador guardou inteira na memória (voltar, reabrir): também conta como abrir o site.
// Modo "Mostrar tudo": as novidades abrem como na v116. Modo simples: só o pontinho na bolinha do perfil.
addEventListener('pageshow', e => { if (e.persisted && !Modo.simples()) { Novidades.mostradaNestaAbertura = false; setTimeout(() => Novidades.talvezMostrar(), 800); } });
addEventListener('hashchange', () => { Pomodoro.salvarTrecho(); Estado.salvar(); abrirExercicioConta(); Efeitos.trocarPagina(desenhar); boasVindasDepois(); MiniCheck.mudouTela(); });   // ao mudar de tela, o foco até aqui já aparece nas estatísticas
// Outra aba mudou o progresso: recarrega daqui para as duas ficarem iguais.
addEventListener('storage', e => { if (e.key === CHAVE && e.newValue) { Estado.carregar(); if (!$('#janela').open) desenhar(); } });
// Um vídeo tocando em outra aba: o ponto dele chega aqui a cada gravação leve. A tela (o card "parei em") só se redesenha de 30 em 30 s.
let videoDeFora = 0;
addEventListener('storage', e => { if (e.key === CHAVE_VIDEO && e.newValue && Estado.juntarVideo() && Date.now() - videoDeFora >= PLAYER.mostrarCada) { videoDeFora = Date.now(); if (!$('dialog[open]')) desenhar(); } });
// Garante que a última anotação digitada seja salva ao sair.
addEventListener('pagehide', () => { Assistir.amostrar(); Assistir.guardarPosicao({ leve: true }); if (Digitacao.espera) { clearTimeout(Digitacao.espera); Estado.salvar(); } });
// Aba escondida ou celular bloqueado: guarda onde o vídeo estava.
document.addEventListener('visibilitychange', () => { if (document.hidden) { Assistir.amostrar(); Assistir.guardarPosicao({ leve: true }); } });

// Entrar na tela de exercícios conta como "abrir o exercício do dia".
function abrirExercicioConta() {
  const { curso, aba } = rota();
  if (!curso || aba !== 'exercicios' || Estado.verLista(curso.id).exercicio || !Recomendador.doDia(curso)) return;
  Estado.lista(curso.id).exercicio = true;
  const eventos = Progresso.verificar();
  if (eventos.length) Interface.comemorar(eventos);
}

// Tela cheia: o convite para continuar o foco muda de lugar para aceitar clique, e volta ao normal quando ela acaba.
document.addEventListener('fullscreenchange', () => Interface.mudouTelaCheia());
// Clicou na notificação do sistema (sw.js).
navigator.serviceWorker?.addEventListener('message', e => { if (typeof e.data?.notificacao === 'string') Aviso.clicou(e.data.notificacao); });

/* ---------- pomodoro -> tela ---------- */

Pomodoro.aoMudar = () => { sugerirAssunto(); desenhar(); };
Pomodoro.aoTick = () => {
  const texto = relogio(Pomodoro.restante());
  $$('.pomo-tempo').forEach(el => { if (el.textContent !== texto) el.textContent = texto; });
  // Só o anel visível: em cada largura de tela, um dos dois Pomodoros fica escondido.
  $$('.anel-pomo').filter(el => el.offsetParent).forEach(el => { const arco = $('.anel-valor', el); arco.style.strokeDashoffset = arco.dataset.volta * (1 - Pomodoro.restante() / Pomodoro.total()); });
  atualizarTitulo();
};
Pomodoro.aoTerminar = ({ fase, proxima, atrasado, fim, segundos, id, curta }) => {
  mudou();
  // Fim da pausa: com a tela de pausa ligada, ela fecha sozinha e convida para o próximo foco.
  if (fase !== 'foco') {
    if (Pausa.ligada()) return Pausa.acabou(atrasado);
    if (atrasado) return;
    Som.tocar();
    Aviso.mostrar('Fim da pausa', 'A pausa acabou. Hora de voltar ao foco.', { clique: () => Pausa.aceitar() });
    if (document.fullscreenElement) return Pausa.convidar('A pausa acabou. Hora de voltar ao foco.');   // em tela cheia não dá para alcançar o botão do Pomodoro: ele vem no aviso
    return Interface.aviso('A pausa acabou. Hora de voltar ao foco.', 'certo', { tempo: 10000 });
  }
  if (atrasado) {   // acabou há pouco mais de 1 minuto, com o site aberto (aba em segundo plano)
    Interface.aviso(`Seu foco terminou às ${hora(fim)}. Salvei ${duracao(segundos)}.`, 'certo', { tempo: 12000 });
    return Pausa.comecou();   // se a pausa ainda não acabou, a tela mostra o tempo que falta
  }
  Som.tocar();
  if (curta) return perguntarSeContinua(curta);
  // Sem a tela de pausa, a frase da pausa vem junto do aviso.
  const texto = `${duracao(segundos)} de foco salvos. Agora: ${NOMES_FASE[proxima].toLowerCase()}.${Pausa.ligada() ? '' : ` ${Pausa.fraseDaPausa()}`}`;
  Aviso.mostrar('Foco concluído', texto);
  Interface.aviso(texto, 'certo', { tempo: 10000 });
  Pausa.comecou();   // escurece a tela e mostra o tempo da pausa no meio
};

// O foco acabou com o site fechado: aviso discreto, sem som e sem tela de pausa.
Pomodoro.aoInterromper = ({ segundos }) => {
  const texto = segundos ? `Seu foco foi interrompido. Salvei ${duracao(segundos)}.` : 'Seu foco foi interrompido.';
  Interface.aviso(texto, '', { tempo: 15000, foco: true, acoes: [{ texto: 'Começar novo foco', fazer: () => { Pomodoro.escolherFase('foco'); Pomodoro.iniciar(); } }] });
};

// Acabou uma sessão curta: continuar é um convite, e parar também está certo.
function perguntarSeContinua(curta) {
  const mais = Math.max(5, Pomodoro.config.foco - curta), titulo = `${curta} minutos feitos`, texto = 'Começar era a parte mais difícil. Quer continuar?';
  // Com a extensão, as duas partes juntas valem um Pomodoro completo.
  const continuar = () => { if (Pomodoro.p.status === 'parado') { Pomodoro.escolherFase('foco'); Pomodoro.iniciar({ minutos: mais, completa: true }); } };
  let aceitar = () => {};   // o clique na notificação do sistema, em tela cheia
  Aviso.mostrar(titulo, texto, { clique: () => aceitar() });
  if ($('.festa') || $('#janela').open) {
    const el = Interface.aviso(`${titulo}. ${texto}`, 'certo', { tempo: 0, foco: true, acoes: [{ texto: `Mais ${mais} minutos`, fazer: continuar }, { texto: 'Parar por aqui' }] });
    aceitar = () => $('button', el).click();
    return;
  }
  const d = Interface.janela(`<h2>${titulo}</h2><p class="suave">${texto} Se parar agora, o tempo já está salvo.</p><div class="acoes fim"><button class="botao" data-acao="fecharJanela">Parar por aqui</button><button class="botao principal" id="continuar-foco">${icone('iniciar')}Mais ${mais} minutos</button></div>`, { classe: 'estreita' });
  $('#continuar-foco', d).onclick = () => { Interface.fechar(); continuar(); };
  aceitar = () => $('#continuar-foco')?.click();
}

/* ---------- início ---------- */

// Cobre os dias sem estudo com descanso e congeladores. Quem conta isso é o aviso do topo, em telas-constancia.js.
function virouODia() {
  Progresso.aplicarCongelador();
  Progresso.verificar({ silencioso: true });
}

// A migração não passou na conferência: nada foi gravado, e os dados antigos continuam no lugar.
function telaBloqueada() {
  const antigo = localStorage.getItem(CHAVE) || localStorage.getItem(CHAVE_ANTIGA);
  $('#app').innerHTML = `<main class="tela parada"><section class="cartao"><h1>Seu progresso está guardado, mas não consegui converter</h1>
    <p>Para não arriscar, o site não gravou nada. Os dados da versão anterior continuam intactos neste navegador.</p><p class="suave">Motivo: ${esc(Estado.bloqueado)}</p>
    <div class="acoes"><button class="botao principal" id="baixar-antigo">Baixar meus dados</button><button class="botao" id="comecar-novo">Começar do zero</button></div></section></main>`;
  $('#baixar-antigo').onclick = () => baixarTexto(antigo, `constante-versao-anterior-${chaveDia()}.json`);
  $('#comecar-novo').onclick = async () => {
    if (!Estado.copias().some(c => c.antiga)) return Interface.aviso('Baixe seus dados primeiro: ainda não existe uma cópia deles neste navegador.', 'alerta');
    if (!await Interface.confirmar('Começar do zero?', 'Os dados antigos continuam guardados neste navegador, mas o site vai abrir vazio.', 'Começar do zero')) return;
    Estado.bloqueado = '';
    Estado.salvar();
    location.reload();
  };
}

// Dono logado com nuvem: as edições do lápis e de "Editar pesos" valem para todos (js/config-cursos.js).
const paraTodos = () => Dono.porNuvem() && Dono.ligado();
async function gravarParaTodos(id, campo, valor, limparLocal) {
  const c = cursoAtual(), v = c.porId[id];
  // Duração, link e importância de um vídeo reaproveitado são da fonte: mudam nos dois cursos. O peso é de cada curso.
  const r = await ConfigCursos.gravar(v?.origem && campo !== 'peso' ? v.origem.dono : v ? v.dono : c.id, v ? v.idDono : id, campo, valor);
  if (r.ok && limparLocal) { limparLocal(); Estado.salvar(); }   // o valor de todos passa a valer também aqui
  if (!$('#janela').open) desenhar();
}

// Depois de abrir a nuvem (ou de voltar do login): avisa o que for preciso e redesenha.
function depoisDaNuvem(retorno) {
  if (retorno?.erro) Interface.aviso(retorno.erro, 'alerta', { tempo: 10000 });
  if (typeof Conta === 'object') Conta.aoIniciar(retorno);
  desenhar();
}

function iniciarSite() {
  if (!Object.keys(Catalogo.cursos).length) {
    $('#app').innerHTML = `<main class="tela parada"><section class="cartao"><h1>Nenhum curso foi carregado</h1><p>Confira a lista em cursos/lista.js. Seu progresso não foi mexido.</p>${Catalogo.problemas.map(p => `<p class="suave">${esc(p)}</p>`).join('')}</section></main>`;
    return;
  }
  ligarCursos();
  ConfigCursos.aplicar();   // edições do dono que valem para todos (cache local; a nuvem atualiza depois)
  Selos.cursos();   // a tag (e as insígnias) de cada curso, feitas a partir do catálogo (js/perfil-selos.js)
  Estado.carregar();
  if (Estado.bloqueado) return telaBloqueada();
  // Primeira visita: as novidades desta versão já contam como vistas (são para quem já usava).
  // Boas-vindas: só no modo "Mostrar tudo", como na v116. Uma instalação nova nasce no simples, que abre direto, sem janela.
  if (Estado.primeiraVez && Estado.dados.boasVindas == null) { Object.assign(Estado.dados, { boasVindas: Modo.simples() ? 'feito' : 'pendente', versaoVista: VERSAO.site }); Novidades.primeiraVisita(); }
  Estado.copiaDoDia();
  Efeitos.ligar();

  // Foco que acabou com o site fechado (ou de outro dia): vale só até o último batimento, sem som nem tela de pausa.
  const interrompido = Pomodoro.aoAbrir();
  // Recupera um Pomodoro que terminou há pouco (site recarregado). A mensagem espera a tela existir.
  const { aoMudar, aoTerminar } = Pomodoro;
  let recuperado = null;
  Pomodoro.aoMudar = () => {};
  Pomodoro.aoTerminar = resultado => { recuperado = resultado; };
  Pomodoro.tick();
  Object.assign(Pomodoro, { aoMudar, aoTerminar });

  const ganhas = { ...Estado.dados.conquistas };
  const avisoVisual = Estado.dados.visual.aviso;
  virouODia();
  if (Estado.sincronizados) Estado.dados.visual.aviso = avisoVisual;   // juntar dois cursos não abre janela: só a linha de aviso abaixo
  sugerirAssunto();
  Estado.salvar();
  abrirExercicioConta();
  desenhar();
  Interface.ligarDicas();
  Pausa.ligar();
  if (recuperado) Pomodoro.aoTerminar(recuperado);
  if (interrompido) Pomodoro.aoInterromper(interrompido);
  Efeitos.perguntar();
  if (Dono.ligado()) Catalogo.problemas.forEach(p => Interface.aviso(p, 'alerta', { tempo: 0, acoes: [{ texto: 'Entendi' }] }));   // erro num arquivo de curso: só o dono pode consertar
  // Depois de uma atualização dos dados: um aviso curto. A cópia do original fica em Ajustes > Backup.
  if (Estado.sincronizados) Interface.aviso(`Sincronizei ${plural(Estado.sincronizados, 'item', 'itens')} entre Python e Engenharia de IA.`, 'certo', { tempo: 10000 });
  else if (Estado.migrou) Interface.aviso('Tudo certo com seu progresso.', 'certo', { tempo: 8000 });
  // Conquistas que o seu histórico já merecia aparecem juntas, em um resumo só.
  const novas = Progresso.listaConquistas().filter(c => c.ganhou && !ganhas[c.id]);
  if (novas.length && !Estado.sincronizados) Interface.comemorar([{ tipo: 'conquista', grande: true, icone: 'trofeu', conquista: novas.length === 1 ? novas[0] : { id: 'varias', ganhou: true, raridade: Math.max(...novas.map(c => c.raridade)), desenho: 'trofeu' }, raridade: Math.max(...novas.map(c => c.raridade)), titulo: novas.length === 1 ? novas[0].nome : `${novas.length} conquistas que você já merecia`, texto: novas.length === 1 ? `${novas[0].texto}.` : `${novas.slice(0, 4).map(c => c.nome).join(', ')}${novas.length > 4 ? ` e mais ${novas.length - 4}` : ''}.` }]);
  // Entrou por outra tela depois de uma falta? Mostra o caminho para a recepção.
  if (!['hoje', 'inicio'].includes(rota().aba) && avisoVolta()) Interface.aviso('Que bom ver você. Tem um recado na página inicial.', '', { tempo: 9000, acoes: [{ texto: 'Ver', fazer: () => { location.hash = '#/'; } }] });
  // Vídeo parado no meio, no curso da última atividade: um aviso discreto por abertura do site. Nunca trava nada.
  const avisarParado = () => { const parado = videoDaVez(cursoDaVez()); if (parado?.pos && rota().aba !== 'assistir') Interface.aviso(`Você parou ${nomeComArtigo(parado.video)} em ${minuto(parado.pos)}. Continuar?`, '', { tempo: 15000, acoes: [{ texto: 'Continuar', fazer: () => { location.hash = linkAssistir(parado.curso, parado.video, parado.tarefa); } }, { texto: 'Agora não' }] }); };
  if (ehCursoPlano(cursoDaVez()) && Cederj.trazer()) Cederj.trazendo.then(avisarParado); else avisarParado();
  Pomodoro.ligarRelogio();
  conferirLembrete();
  // Nuvem (opcional): só faz algo se js/nuvem-config.js estiver preenchido. Nunca trava o site.
  if (Nuvem.configurada()) { Sincronia.ligarEventos(); Comunidade.ligarEventos(); setInterval(() => { if (rota().aba === 'comunidade') Comunidade.atualizar(); }, CACHE_COMUNIDADE); Nuvem.iniciar().then(r => depoisDaNuvem(r)).catch(() => {}); ConfigCursos.atualizar().catch(() => {}); }
  if (BoasVindas.esperando()) boasVindasDepois();
  else if (!Modo.simples()) setTimeout(() => Novidades.talvezMostrar(), 1200);   // "Mostrar tudo": em toda abertura, se há novidade de hoje (no simples, só o pontinho)
  Adiados.chamar();   // janelas que esperam a vez (ex.: uma pergunta fechada sem resposta em outro dia)

  // De minuto em minuto: confere o lembrete e percebe a virada do dia.
  let diaAberto = chaveDia();
  setInterval(() => {
    conferirLembrete();
    if (chaveDia() !== diaAberto) { diaAberto = chaveDia(); Estado.copiaDoDia(); virouODia(); desenhar(); }
    else if (['hoje', 'inicio'].includes(rota().aba) && !$('#janela').open && !$('#paleta').open && !document.activeElement?.matches('select, input')) desenhar();
  }, 60000);

  // Pede ao navegador para não apagar os dados quando faltar espaço.
  navigator.storage?.persist?.();

  // Service worker: permite instalar o site e abrir sem internet (só em https ou localhost).
  // Os caminhos são relativos, então funciona na raiz e numa subpasta como /constante/.
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(reg => {
      // A página guarda os dois endereços de entrada ("/constante/" e "/constante/index.html") e tudo que ela carregou.
      const entrada = ['./', 'index.html'].map(c => new URL(c, location.href).href);
      // Só os arquivos do site e as letras. Nada do YouTube (player, miniaturas) vai para o cache.
      const arquivos = [...entrada, ...performance.getEntriesByType('resource').map(r => r.name).filter(u => u.startsWith(location.origin) || /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u))];
      reg.active.postMessage({ guardar: arquivos });
    }).catch(erro => console.warn('Service worker não registrado:', erro));
  }
}
iniciarSite();
