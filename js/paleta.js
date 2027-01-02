/* =====================================================================
   PALETA DE COMANDOS (Ctrl + K)
   Uma busca para ir a qualquer curso, página ou aula, e para fazer ações.
   O que combina com o que foi digitado, e em que ordem: js/busca.js.
   ===================================================================== */

const Paleta = {
  achados: [],
  escolhido: 0,
  ESPERA: 100,   // ms entre a última tecla e a busca
  espera: null, texto: '',
  indice: null,  // as aulas já preparadas. Só conteúdo dos cursos: nada pessoal

  // Tudo que dá para escolher: { grupo, nome, icone, extra, fazer }
  itens() {
    const ir = para => () => { location.hash = para; };
    const rodando = Pomodoro.p.status === 'rodando', curso = cursoAtual(), prox = Progresso.proximoVideo(curso);
    const alvo = Acoes.cursoParaContinuar(), seguinte = listaDeCursos().includes(alvo) ? Progresso.proximo(alvo) : passoDeAgora(alvo);
    const acoes = [
      seguinte && temPasso() && { nome: 'Continuar de onde parei', icone: 'iniciar', extra: videoDaVez(alvo)?.video.titulo || seguinte.video?.titulo || seguinte.item?.nome || seguinte.titulo, fazer: () => Acoes.continuar() },
      { nome: rodando ? 'Pausar o Pomodoro' : 'Iniciar o Pomodoro', icone: rodando ? 'pausar' : 'relogio', extra: 'P', fazer: () => Acoes.pomoAlternar() },
      prox && { nome: 'Marcar a próxima aula como assistida', icone: 'certo', extra: 'M', fazer: () => Acoes.marcarProxima() },
      { nome: 'Trocar tema claro ou escuro', icone: Estado.dados.config.tema === 'escuro' ? 'sol' : 'lua', extra: 'T', fazer: () => Acoes.tema() },
      { nome: 'Exportar cópia de segurança', icone: 'baixar', fazer: () => Acoes.exportar() },
      { nome: 'Ver atalhos de teclado', icone: 'teclado', extra: '?', fazer: () => Acoes.atalhos() },
    ].filter(Boolean).map(x => ({ grupo: 'Ações', ...x }));
    // Modo simples: busca em TUDO, mesmo no que o menu não mostra (as páginas dos menus e todas as funções).
    // Modo "Mostrar tudo": as páginas da v116.
    const noMenu = Modo.simples() ? [...itensDoMenu('lateral', { todos: true }), ...itensDoMenu('perfil', { todos: true }).filter(([id]) => id !== 'perfil'), ['perfil', 'Meu perfil', 'pessoa', '#/perfil'], ...(Nuvem.dono || Dono.ligado() ? [['dono', 'Dono', 'ferramenta', '#/dono']] : [])] : [];
    const paginas = !Modo.simples() ? [...PAGINAS, ...paginasDoPerfil()].map(([id, nome, ic]) => ({ grupo: 'Plataforma', nome, icone: ic, fazer: ir(endereco(null, id)) })) : [...noMenu.map(([, nome, ic, para]) => ({ grupo: 'Plataforma', nome, icone: ic, fazer: ir(para) })),
      ...FUNCOES.filter(f => !f.menu && funcaoExiste(f) && f.naPagina !== false && !noMenu.some(([id]) => id === f.id)).map(f => ({ grupo: 'Funções', nome: f.titulo, icone: f.icone, fazer: () => experimentar(f) }))];
    if (Missoes.atual()) acoes.push({ grupo: 'Ações', nome: 'Ver as missões da semana', icone: 'bandeira', fazer: () => Acoes.abrirMissoes() });
    const perfil = [{ nome: 'Editar perfil (foto e apelido)', icone: 'lapis', fazer: () => Perfil.editar() }, { nome: 'Personalizar (moldura e título)', icone: 'estrela', fazer: () => Acoes.personalizar() }, ...(Perfil.eu().publico ? [{ nome: 'Copiar link do meu perfil', icone: 'link', fazer: () => Perfil.copiarLink() }] : [])].map(x => ({ grupo: 'Plataforma', ...x }));
    const ajustes = secoesDeAjustes().map(([id, nome, ic, extra]) => ({ grupo: 'Ajustes', nome: `Ajustes: ${nome}`, icone: ic, busca: extra, fazer: ir(`#/ajustes/${id}`) }));
    const cursos = listaDeCursos().flatMap(c => [...abasDo(c), ['ajustes', 'Ajustes do curso', 'ajustes']]
      .map(([aba, nome, ic], i) => ({ grupo: c.nome, nome: i ? nome : `${c.nome}: ${nome}`, icone: i ? ic : ICONES[c.icone] ? c.icone : ICONE_CURSO_PADRAO, fazer: ir(`#/${c.id}/${aba}`) })));
    // Inglês (curso de cartões): as abas dele e os créditos do deck.
    cursos.push(...[...ABAS_INGLES, ['sei', 'Palavras que já sei', 'certo'], ['teste', 'Teste de nível', 'alvo'], ['conferir', 'Conferir o que já sei', 'certo'], ['colecoes', 'O que estudar (coleções)', 'lista'], ['creditos', 'Créditos do deck', 'nota']].map(([aba, nome, ic], i) => ({ grupo: CursoIngles.nome, nome: i ? nome : `${CursoIngles.nome}: ${nome}`, icone: i ? ic : CursoIngles.icone, fazer: ir(`#/ingles/${aba}`) })));
    for (const { curso: c } of Planos.lista()) cursos.push(...[...ABAS_CEDERJ, ...(c.vestibular ? [['provas', 'Provas e simulados', 'nota'], ['redacao', 'Redações', 'lapis']] : []), ['erros', 'Refazer os erros', 'caderno']].map(([aba, nome, ic], i) => ({ grupo: c.nome, nome: i ? nome : `${c.nome}: ${nome}`, icone: i ? ic : c.icone, fazer: ir(`#/${c.id}/${aba}`) })));
    const modulos = listaDeCursos().filter(c => c.roadmap).flatMap(c => c.modulos.map(m => ({ grupo: `Módulos de ${c.nome}`, nome: m.nome, icone: m.icone, extra: `${porcento(Progresso.percentualModulo(c, m))}`, fazer: () => Acoes.abrirModulo(m.id, null, c) })));
    return [...acoes, ...paginas, ...perfil, ...cursos, ...ajustes, ...modulos];
  },
  // As aulas só entram quando você digita: são muitas. icone e extra são funções: só fazem a conta nas linhas mostradas.
  aulas() {
    return listaDeCursos().flatMap(c => c.videos.map(v => ({
      curso: c, busca: v.topicos.filter(t => !/^aula-\d+$/.test(t)).map(t => c.nomesTopicos?.[t] || t).join(' '),
      grupo: `Aulas de ${c.nome}`, nome: v.titulo, icone: () => Progresso.visto(c, v) ? 'certo' : 'play', extra: () => Progresso.duracaoTexto(c, v),
      // Abre o vídeo, como o nome da aula nas listas. Sem vídeo, abre a janela da aula.
      fazer: () => { const link = linkAssistir(c, v); if (link?.startsWith('#')) location.hash = link; else if (link) open(link, '_blank', 'noopener'); else { if (rota().curso !== c) location.hash = `#/${c.id}/aulas`; Acoes.abrirVideo(v.id); } },
    }))).concat(listaDeCursos().flatMap(c => Progresso.itensRoadmap(c).map(i => ({
      curso: c, grupo: `Tópicos de ${c.nome}`, nome: i.nome, icone: () => Progresso.itemFeitoEm(c, i) ? 'certo' : 'mapa', extra: `Fase ${Progresso.faseNoMapa(c, i.modulo)}`,
      fazer: () => Acoes.abrirItem(i.id, null, c),
    }))), Planos.lista().flatMap(p => Planos.com(p.curso.id, () => this.aulasDoPlano(p))));
  },
  // As mini-aulas e os vídeos do Cederj e do Química e Física, depois que o conteúdo do curso carrega.
  aulasDoPlano({ curso: c, dados, plano }) {
    if (!plano.pronto) return [];
    const nosGrupos = c.vestibular ? `do ${c.nome}` : c.doCurso, ir = para => () => { location.hash = para; }, visto = id => Boolean(dados.verVideo(id).visto), aulaDe = {};
    for (const a of plano.aulas) for (const id of a.videos) aulaDe[id] ??= a;
    const aulas = plano.aulas.map(a => ({ curso: c, grupo: `Aulas ${nosGrupos}`, nome: a.titulo, busca: `${c.materias[a.materia]} ${(a.partes || []).map(p => p.t).join(' ')}`,
      icone: () => (plano.leituras[a.id] || []).some(id => dados.tarefaFeita(id)) ? 'certo' : 'livro', extra: `${c.materias[a.materia]}, semana ${a.semana}`, fazer: ir(Cederj.base('aula', a.id)) }));
    const videos = Object.values(plano.videos).map(v => { const a = aulaDe[v.id], daRedacao = !a && plano.redacao.videos.includes(v.id);
      return { curso: c, grupo: `Vídeos ${nosGrupos}`, nome: v.titulo, busca: `${v.canal || ''} ${a ? `${a.titulo} ${c.materias[a.materia]}` : daRedacao ? c.materias.redacao : ''}`,
        icone: () => visto(v.id) ? 'certo' : Cederj.tocaNoSite(v) ? 'play' : 'externo', extra: v.canal, fazer: ir(Cederj.base('assistir', v.id, a ? a.id : daRedacao ? 'redacao' : '')) }; });
    return [...aulas, ...videos];
  },
  comFicha: x => ({ ...x, ficha: Busca.ficha(x.nome, `${x.grupo} ${x.busca || ''}`) }),
  // As aulas preparadas ficam guardadas: só refaz se a lista de cursos mudar ou o Cederj (ou o Química e Física) terminar de carregar.
  aulasProntas() {
    const chave = `${listaDeCursos().map(c => `${c.id}:${c.videos.length}`).join()}|${Planos.lista().map(p => p.plano.pronto)}`;
    if (this.indice?.chave !== chave) this.indice = { chave, itens: this.aulas().map(this.comFicha) };
    return this.indice.itens;
  },

  abrir() {
    const d = $('#paleta');
    if (d.open) return d.close();
    d.innerHTML = `<div class="paleta-busca">${icone('lupa')}<input type="text" id="paleta-texto" role="combobox" aria-expanded="true" aria-controls="paleta-lista" aria-label="Ir para" autocomplete="off" spellcheck="false" placeholder="Ir para um curso, página ou aula"><kbd>Esc</kbd></div><div id="paleta-lista" role="listbox" aria-label="Resultados"></div>`;
    fecharAoClicarFora(d, d, () => d.close());
    d.showModal();
    const campo = $('#paleta-texto');
    this.fixos = null;   // ações e páginas mudam (Pomodoro, tema): preparadas a cada abertura
    campo.oninput = () => { clearTimeout(this.espera); this.espera = setTimeout(() => this.filtrar(campo.value), this.ESPERA); };
    campo.onkeydown = e => {
      if (['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key) && campo.value !== this.texto) this.filtrar(campo.value);   // tecla antes da busca terminar: usa o que está escrito
      const passo = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (passo) { e.preventDefault(); this.marcar((this.escolhido + passo + this.achados.length) % Math.max(1, this.achados.length)); }
      else if (e.key === 'Enter') { e.preventDefault(); this.usar(this.escolhido); }
    };
    d.onclick = e => {
      const item = e.target.closest('[role=option]');
      if (item) this.usar(Number(item.dataset.n));
    };
    this.filtrar('');
  },

  // Sem texto: as ações e páginas, por grupo. Com texto: uma lista só, do que mais combina para o que menos combina.
  filtrar(texto) {
    clearTimeout(this.espera);
    this.texto = texto;
    const buscando = Boolean(texto.trim());
    if (buscando) {
      for (const { curso, plano } of Planos.lista()) if (!plano.pronto && Planos.com(curso.id, () => Cederj.trazer())) plano.trazendo.then(() => { if ($('#paleta').open && this.texto.trim() && plano.pronto) this.filtrar(this.texto); });   // o conteúdo do curso chegou: entra na lista
      this.fixos ??= { itens: this.itens().map(this.comFicha), recente: cursoDaVez() };
      const { itens, recente } = this.fixos;
      this.achados = Busca.procurar(texto, [...itens, ...this.aulasProntas()], { desempate: x => x.curso === recente ? 1 : 0 }).slice(0, 30);
    } else this.achados = this.itens();
    const valor = x => typeof x === 'function' ? x() : x;
    let grupo = '';
    $('#paleta-lista').innerHTML = this.achados.map((x, i) => {
      const titulo = buscando || x.grupo === grupo ? '' : `<h3>${esc(x.grupo)}</h3>`, extra = [buscando && x.grupo, valor(x.extra)].filter(Boolean).join(' · ');
      grupo = x.grupo;
      return `${titulo}<div role="option" id="op-${i}" data-n="${i}">${icone(valor(x.icone))}<span>${esc(x.nome)}</span>${extra ? `<small>${esc(extra)}</small>` : ''}</div>`;
    }).join('') || '<p class="suave">Nada com esse nome. Tente uma palavra do título da aula.</p>';
    this.marcar(0);
  },
  marcar(n) {
    this.escolhido = n;
    $$('#paleta-lista [role=option]').forEach((el, i) => el.setAttribute('aria-selected', i === n));
    const atual = $(`#op-${n}`);
    $('#paleta-texto').setAttribute('aria-activedescendant', atual ? atual.id : '');
    atual?.scrollIntoView({ block: 'nearest' });
  },
  usar(n) {
    const item = this.achados[n];
    if (!item) return;
    $('#paleta').close();
    item.fazer();
  },
};
