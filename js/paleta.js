/* =====================================================================
   PALETA DE COMANDOS (Ctrl + K)
   Uma busca para ir a qualquer curso, página ou aula, e para fazer ações.
   ===================================================================== */

const Paleta = {
  achados: [],
  escolhido: 0,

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
    cursos.push(...[...ABAS_CEDERJ, ['provas', 'Provas e simulados', 'nota'], ['redacao', 'Redações', 'lapis'], ['erros', 'Refazer os erros', 'caderno']].map(([aba, nome, ic], i) => ({ grupo: CursoCederj.nome, nome: i ? nome : `${CursoCederj.nome}: ${nome}`, icone: i ? ic : CursoCederj.icone, fazer: ir(`#/cederj/${aba}`) })));
    const modulos = listaDeCursos().filter(c => c.roadmap).flatMap(c => c.modulos.map(m => ({ grupo: `Módulos de ${c.nome}`, nome: m.nome, icone: m.icone, extra: `${porcento(Progresso.percentualModulo(c, m))}`, fazer: () => Acoes.abrirModulo(m.id, null, c) })));
    return [...acoes, ...paginas, ...perfil, ...cursos, ...ajustes, ...modulos];
  },
  // As aulas só entram quando você digita: são muitas.
  aulas() {
    return listaDeCursos().flatMap(c => c.videos.map(v => ({
      grupo: `Aulas de ${c.nome}`, nome: v.titulo, icone: Progresso.visto(c, v) ? 'certo' : 'play', extra: Progresso.duracaoTexto(c, v),
      // Abre o vídeo, como o nome da aula nas listas. Sem vídeo, abre a janela da aula.
      fazer: () => { const link = linkAssistir(c, v); if (link?.startsWith('#')) location.hash = link; else if (link) open(link, '_blank', 'noopener'); else { if (rota().curso !== c) location.hash = `#/${c.id}/aulas`; Acoes.abrirVideo(v.id); } },
    }))).concat(listaDeCursos().flatMap(c => Progresso.itensRoadmap(c).map(i => ({
      grupo: `Tópicos de ${c.nome}`, nome: i.nome, icone: Progresso.itemFeitoEm(c, i) ? 'certo' : 'mapa', extra: `Fase ${i.etapa.fase}`,
      fazer: () => Acoes.abrirItem(i.id, null, c),
    }))));
  },

  abrir() {
    const d = $('#paleta');
    if (d.open) return d.close();
    d.innerHTML = `<div class="paleta-busca">${icone('lupa')}<input type="text" id="paleta-texto" role="combobox" aria-expanded="true" aria-controls="paleta-lista" aria-label="Ir para" autocomplete="off" spellcheck="false" placeholder="Ir para um curso, página ou aula"><kbd>Esc</kbd></div><div id="paleta-lista" role="listbox" aria-label="Resultados"></div>`;
    fecharAoClicarFora(d, d, () => d.close());
    d.showModal();
    const campo = $('#paleta-texto');
    campo.oninput = () => this.filtrar(campo.value);
    campo.onkeydown = e => {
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

  // Ignora acentos e aceita as palavras em qualquer ordem: "dicionario aula" acha "Aula #19 - Dicionários".
  filtrar(texto) {
    const simples = t => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(), palavras = simples(texto).split(/\s+/).filter(Boolean);
    const passa = x => { const alvo = simples(`${x.nome} ${x.grupo} ${x.busca || ''}`); return palavras.every(p => alvo.includes(p)); };
    this.achados = palavras.length ? [...this.itens().filter(passa), ...this.aulas().filter(passa)].slice(0, 30) : this.itens();
    let grupo = '';
    $('#paleta-lista').innerHTML = this.achados.map((x, i) => {
      const titulo = x.grupo === grupo ? '' : `<h3>${esc(x.grupo)}</h3>`;
      grupo = x.grupo;
      return `${titulo}<div role="option" id="op-${i}" data-n="${i}">${icone(x.icone)}<span>${esc(x.nome)}</span>${x.extra ? `<small>${esc(x.extra)}</small>` : ''}</div>`;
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
