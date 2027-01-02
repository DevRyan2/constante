/* =====================================================================
   TELAS DA PLATAFORMA: tela inicial, moldura (menus) e painel lateral
   Aqui fica o que é compartilhado por todos os cursos.
   ===================================================================== */

// Cursos que já têm o que estudar (vídeos ou roadmap). Os outros aparecem na tela inicial como "Em breve" e não abrem.
const temConteudo = c => c.modulos.some(m => m.conta.length);
const listaDeCursos = () => Object.values(Catalogo.cursos).filter(temConteudo);
const cursosEmBreve = () => Object.values(Catalogo.cursos).filter(c => !temConteudo(c));

// Páginas da plataforma e de cada curso. Dois modos (js/descoberta.js):
// Modo "Mostrar tudo": o menu da v116, sem nada a mais e sem nada a menos.
const PAGINAS = [['inicio', 'Início', 'hoje'], ['historico', 'Histórico', 'relogio'], ['estatisticas', 'Estatísticas', 'grafico'], ['conquistas', 'Conquistas', 'trofeu'], ['projetos', 'Projetos', 'bandeira']];
const paginasDoPerfilCompleto = () => [['perfil', 'Meu perfil', 'pessoa'], ['diario', 'Diário', 'nota'], ['caderno', 'Caderno de erros', 'caderno'], ['retrospectiva', 'Retrospectiva do mês', 'agenda'], ['carreira', 'Currículo e portfólio', 'nota'], ...(Comunidade.visivel() ? [['comunidade', 'Comunidade', 'pessoas']] : []), ['novidades', 'Novidades', 'faisca'], ['funcoes', 'O que ele faz', 'ideia'], ['ajustes', 'Ajustes', 'ajustes'], ...(Nuvem.dono || Dono.ligado() ? [['dono', 'Dono', 'ferramenta']] : [])];
// Modo simples: [endereço, nome, ícone, link], da lista única de funções (js/funcoes.js e js/descoberta.js).
const paginasDoPerfilSimples = () => [['perfil', 'Meu perfil', 'pessoa', '#/perfil'], ...itensDoMenu('perfil'), ...(Nuvem.dono || Dono.ligado() ? [['dono', 'Dono', 'ferramenta', '#/dono']] : [])];
const paginasDoPerfil = () => Modo.simples() ? paginasDoPerfilSimples() : paginasDoPerfilCompleto();
// Barra de baixo do celular: no máximo 5 itens, 4 páginas e o "Mais".
const BARRA_DO_CURSO = ['hoje', 'aulas', 'exercicios', 'roadmap'], BARRA_DO_INGLES = ['hoje', 'estudar', 'estatisticas', 'configurar'], BARRA_DO_CEDERJ = ['hoje', 'roadmap', 'aulas', 'cartoes'], BARRA_GERAL = ['inicio', 'historico', 'estatisticas', 'conquistas'];
const barraDoCurso = curso => ehCursoCartoes(curso) ? BARRA_DO_INGLES : ehCursoPlano(curso) ? BARRA_DO_CEDERJ : BARRA_DO_CURSO;
function barraDeBaixo(curso) {
  if (!Modo.simples()) {
    const todas = curso ? abasDo(curso) : PAGINAS, quais = curso ? barraDoCurso(curso) : BARRA_GERAL;
    return quais.map(id => todas.find(([x]) => x === id)).filter(Boolean);
  }
  if (!curso) { const todas = paginasDoMenu(); return barraGeral().map(id => todas.find(([x]) => x === id)).filter(Boolean); }
  const todas = abasVisiveis(curso), quais = barraDoCurso(curso);
  return quais.map(id => todas.find(([x]) => x === id)).filter(Boolean);
}
// Folha "Mais" do modo simples: TUDO que o menu e a barra não mostram, "Ir para…" e "Ver todas as funções".
function abrirMaisSimples(el) {
  const { curso, aba } = rota(), item = (nome, ic, ir, atual = false) => itemFolha(nome, ic, { ir, atual });
  const doCurso = ehCursoPlano(curso) ? `<h2>${esc(curso.nome)}</h2>${item('Ajustes do curso', 'ajustes', `#/${curso.id}/configurar`, aba === 'configurar')}<h2>Geral</h2>${item('Todos os cursos', 'hoje', '#/')}` : ehCursoCartoes(curso) ? `<h2>${esc(curso.nome)}</h2>${item('Estatísticas', 'grafico', '#/ingles/estatisticas', aba === 'estatisticas')}${item('Ajustes do curso', 'ajustes', '#/ingles/configurar', aba === 'configurar')}${item('Créditos do deck', 'nota', '#/ingles/creditos', aba === 'creditos')}<h2>Geral</h2>${item('Todos os cursos', 'hoje', '#/')}` : curso ? `<h2>${esc(curso.nome)}</h2>${abasVisiveis(curso).some(([id]) => id === 'exercicios') || !abasDo(curso).some(([id]) => id === 'exercicios') ? '' : item('Exercícios', 'codigo', `#/${curso.id}/exercicios`, aba === 'exercicios')}${item('Estatísticas', 'grafico', `#/${curso.id}/estatisticas`, aba === 'estatisticas')}${item('Conquistas', 'trofeu', `#/${curso.id}/conquistas`, aba === 'conquistas')}${item('Histórico', 'relogio', `#/historico/${curso.id}`)}${Ambiente.itens(curso).length ? item('Preparar ambiente', 'ferramenta', `#/${curso.id}/ambiente`, aba === 'ambiente') : ''}${item('Ajustes do curso', 'ajustes', `#/${curso.id}/ajustes`, aba === 'ajustes')}<h2>Geral</h2>${item('Todos os cursos', 'hoje', '#/')}` : '';
  // As páginas gerais que não estão na barra (mesmo as que o menu do simples não mostra) e as da bolinha (menos Novidades e "O que ele faz").
  const naBarra = curso ? [] : barraGeral(), todas = onde => itensDoMenu(onde, { todos: true }), ajustes = todas('lateral').filter(([id]) => id === 'ajustes');
  const paginas = [...todas('lateral').filter(([id]) => !naBarra.includes(id) && id !== 'ajustes' && (!curso || id !== 'inicio')), ...todas('perfil').filter(([id]) => !['novidades', 'funcoes'].includes(id)), ...ajustes];
  Folha.abrir(`<nav aria-label="Mais páginas">${doCurso}${paginas.map(([id, nome, ic, ir]) => item(nome, ic, ir, !curso && aba === id)).join('')}${itemFolha('Ir para…', 'lupa', { acao: 'paleta' })}${item('Ver todas as funções', 'mais3', '#/funcoes', aba === 'funcoes')}</nav>`, { nome: 'folha-mais', rotulo: 'Mais páginas', ancora: el });
}
// Modo "Mostrar tudo": a folha da v116.
function abrirMaisCompleto(el) {
  const { curso, aba } = rota(), item = (nome, ic, ir, atual = false) => itemFolha(nome, ic, { ir, atual });
  const doCurso = ehCursoPlano(curso) ? `<h2>${esc(curso.nome)}</h2>${item('Ajustes do curso', 'ajustes', `#/${curso.id}/configurar`, aba === 'configurar')}<h2>Geral</h2>${item('Todos os cursos', 'hoje', '#/')}` : ehCursoCartoes(curso) ? `<h2>${esc(curso.nome)}</h2>${item('Estatísticas', 'grafico', '#/ingles/estatisticas', aba === 'estatisticas')}${item('Ajustes do curso', 'ajustes', '#/ingles/configurar', aba === 'configurar')}${item('Créditos do deck', 'nota', '#/ingles/creditos', aba === 'creditos')}<h2>Geral</h2>${item('Todos os cursos', 'hoje', '#/')}` : curso ? `<h2>${esc(curso.nome)}</h2>${item('Estatísticas', 'grafico', `#/${curso.id}/estatisticas`, aba === 'estatisticas')}${item('Conquistas', 'trofeu', `#/${curso.id}/conquistas`, aba === 'conquistas')}${item('Histórico', 'relogio', `#/historico/${curso.id}`)}${Ambiente.itens(curso).length ? item('Preparar ambiente', 'ferramenta', `#/${curso.id}/ambiente`, aba === 'ambiente') : ''}${item('Ajustes do curso', 'ajustes', `#/${curso.id}/ajustes`, aba === 'ajustes')}<h2>Geral</h2>${item('Todos os cursos', 'hoje', '#/')}` : '';
  Folha.abrir(`<nav aria-label="Mais páginas">${doCurso}${item('Projetos', 'bandeira', '#/projetos', aba === 'projetos')}${item('Diário', 'nota', '#/diario', aba === 'diario')}${Comunidade.visivel() ? item('Comunidade e rank', 'pessoas', '#/comunidade', aba === 'comunidade') : ''}${item('Ajustes', 'ajustes', '#/ajustes', !curso && aba === 'ajustes')}${itemFolha('Ir para…', 'lupa', { acao: 'paleta' })}</nav>`, { nome: 'folha-mais', rotulo: 'Mais páginas', ancora: el });
}
function abrirMais(el) { return Modo.simples() ? abrirMaisSimples(el) : abrirMaisCompleto(el); }
// A primeira é a tela principal: o mapa, se o curso tiver roadmap, ou "Hoje".
const abasDo = curso => ehCursoCartoes(curso) ? ABAS_INGLES : ehCursoPlano(curso) ? ABAS_CEDERJ : [
  ...(curso.roadmap ? [['roadmap', 'Mapa', 'mapa']] : []),
  ['hoje', 'Hoje', 'hoje'], ['aulas', 'Aulas', 'play'],
  ...(Recomendador.tem(curso) ? [['exercicios', 'Exercícios', 'codigo']] : []),
  ['estatisticas', 'Estatísticas', 'grafico'], ['conquistas', 'Conquistas', 'trofeu'],
];
const endereco = (curso, aba) => curso ? `#/${curso.id}/${aba}` : aba === 'inicio' ? '#/' : `#/${aba}`;

// O curso de vídeos que você abriu por último. O "Próximo passo" usa a última atividade (cursoDaVez, js/telas-constancia.js).
const ultimoCurso = () => listaDeCursos().find(c => c.id === Estado.dados.ultimoCurso) || listaDeCursos()[0] || Object.values(Catalogo.cursos)[0];

/* ---------- botões para filtrar por curso (estatísticas e conquistas) ---------- */

// Dentro de um curso, a tela já abre filtrada nele.
const recorte = curso => UI.recorte === 'todos' ? null : Catalogo.cursos[UI.recorte] || curso;
function filtroDeCurso(curso) {
  const atual = recorte(curso);
  return `<div class="grupo" role="group" aria-label="Filtrar por curso">${[null, ...listaDeCursos()].map(c => `<button data-acao="recorte" data-id="${c ? c.id : 'todos'}" aria-pressed="${atual === c}">${c ? esc(c.nome) : 'Todos os cursos'}</button>`).join('')}</div>`;
}

/* ---------- nível e XP ---------- */

function cartaoNivel() {
  const { n, xp, falta, pct } = Progresso.nivel();
  return `<section class="cartao nivel-global" data-dica="${XP.minuto} XP por minuto de foco, ${XP.video.minimo} a ${XP.video.alto} por vídeo, ${XP.topico} por tópico, ${XP.dia} por dia fechado${apoio().xpRevisao ? ` e ${XP.revisao} por revisão, até ${MAXIMO_REVISOES} por dia` : ''}. Vencer um item do Caderno de erros dá ${CADERNO.xp} XP"><span class="selo ganhou">${contar(n, 'inteiro', 'nivel')}</span><div><div class="linha"><h2>Nível ${n}</h2><span class="suave">${decimal(xp, 0)} XP</span></div>${barra(pct, 'Nível')}<p class="miudo">Faltam ${decimal(falta, 0)} XP para o nível ${n + 1}.</p></div></section>`;
}

/* ---------- painel da direita (só em telas largas) ---------- */

// Dentro do Cederj e do Química e Física, a meta é o plano do dia: os minutos das tarefas de hoje. A meta de foco dos outros cursos não muda.
function metaDoPlano() {
  const P = Planos.plano, s = P.pronto && P.situacao(), dia = ['dia', 'atrasado'].includes(s?.tipo) && P.dias[s.tipo === 'dia' ? s.i : s.de];
  if (!dia) return '';
  const tarefas = P.tarefasDe(dia), soma = l => l.reduce((n, t) => n + t.minutos, 0), meta = soma(tarefas), feito = soma(tarefas.filter(t => Planos.dados.tarefaFeita(t.id)));
  return `<section class="cartao meta-dia"><div class="titulo-secao"><h2>Meta do dia</h2><span class="suave">${meta} min</span></div>
    <p class="numero">${contar(feito * 60, 'duracao', `meta-${Planos.id}`)}</p>${barra(feito / meta * 100, 'Meta do dia no plano')}
    <p class="miudo">${feito < meta ? `Faltam ${duracao((meta - feito) * 60)} do plano ${s.tipo === 'dia' ? 'de hoje' : 'deste dia'}.` : 'O plano de hoje está pronto.'}</p></section>`;
}
function cartaoMeta(curso) {
  if (ehCursoPlano(curso)) { const plano = metaDoPlano(); if (plano) return plano; }
  const t = Progresso.totais(), meta = Estado.dados.config.metaMinutos, falta = Math.max(0, meta * 60 - t.hoje);
  return `<section class="cartao meta-dia"><div class="titulo-secao"><h2>Meta do dia</h2><span class="suave">${meta} min</span></div>
    <p class="numero">${contar(t.hoje, 'duracao', 'meta-hoje')}</p>${barra(Math.min(100, t.hoje / 60 / meta * 100), 'Meta diária')}
    <p class="miudo">${falta ? `Faltam ${duracao(falta)} de foco, em qualquer curso.` : 'Meta batida. O que vier agora é lucro.'}</p></section>`;
}
// Na tela Hoje o Pomodoro grande já está no centro, então o painel não repete. No Cederj o centro é o plano do dia, e o Pomodoro fica aqui.
const painel = (aba, curso) => `<aside class="painel" aria-label="Resumo do dia"><div class="painel-topo">${Perfil.botao('no-painel')}</div>${['hoje', 'inicio'].includes(aba) || ehCursoPlano(curso) || !temPasso() ? '' : cartaoPassoCurto(curso && !ehCursoCartoes(curso) ? curso : cursoDaVez())}${cartaoFoguinho()}${aba === 'hoje' && !ehCursoPlano(curso) ? '' : cartaoPomodoro({ local: 'painel' })}${cartaoMeta(curso)}${aba === 'conquistas' ? '' : cartaoNivel()}</aside>`;

/* ---------- moldura: menu lateral, topo e menu do celular ---------- */

function menuLateral(curso, link, pct) {
  const escuro = Estado.dados.config.tema === 'escuro';
  const cabeca = curso ? `<a class="voltar" href="#/">${icone('voltar')}Todos os cursos</a>
      <div class="lateral-curso"><span class="curso-icone" style="view-transition-name:icone-${curso.id}">${iconeCurso(curso)}</span><div><strong>${esc(curso.nome)}</strong><span>${contar(pct, 'porcento', `lateral-${curso.id}`, true)} concluído</span></div></div>` : '';
  const atalhosDeCurso = curso ? '' : `<div class="lateral-cursos"><h2>Cursos</h2>${listaDeCursos().map(c => `<a href="#/${c.id}" style="--c1:${c.cores[escuro ? 'escuro' : 'claro'].acentoTexto}"><span class="curso-icone">${iconeCurso(c)}</span><span><strong>${esc(c.nome)}</strong><small>${c.modulos.length ? `${porcento(Progresso.percentual(c))}` : 'aguardando vídeos'}</small></span></a>`).join('')}<a href="#/ingles" style="--c1:${CursoIngles.cores[escuro ? 'escuro' : 'claro'].acentoTexto}"><span class="curso-icone">${iconeCurso(CursoIngles)}</span><span><strong>${esc(CursoIngles.nome)}</strong><small>${porcento(DadosIngles.percentual())}</small></span></a>${Planos.lista().map(({ curso: c, dados }) => `<a href="#/${c.id}" style="--c1:${c.cores[escuro ? 'escuro' : 'claro'].acentoTexto}"><span class="curso-icone">${iconeCurso(c)}</span><span><strong>${esc(c.nome)}</strong><small>${porcento(dados.percentual())}</small></span></a>`).join('')}${cursosEmBreve().map(c => `<span class="lateral-breve" style="--c1:${c.cores[escuro ? 'escuro' : 'claro'].acentoTexto}" title="Em breve: ainda sem vídeos"><span class="curso-icone">${iconeCurso(c)}</span><span><strong>${esc(c.nome)}</strong><small>em breve</small></span></span>`).join('')}</div>`;
  return `<aside class="lateral">
      <a class="marca" href="#/">${chamaDaMarca()}<span>Constante</span></a>
      ${cabeca}
      <nav aria-label="${curso ? 'Seções do curso' : 'Páginas'}">${(curso ? (Modo.simples() ? abasVisiveis(curso) : abasDo(curso)) : Modo.simples() ? paginasDoMenu() : PAGINAS).map(link).join('')}</nav>
      ${atalhosDeCurso}
      <div class="lateral-base">
        ${Modo.simples() ? linkVerTodas() : ''}
        <button data-acao="atalhos">${icone('teclado')}<span>Atalhos</span></button>
        <button data-acao="tema">${icone(escuro ? 'sol' : 'lua')}<span>Tema ${escuro ? 'claro' : 'escuro'}</span></button>
      </div>
    </aside>`;
}

function topo(curso, pct) {
  const seq = Progresso.sequencia();
  // Com vários módulos, o módulo atual aparece junto: é nele que se vê mais avanço.
  const modulo = curso?.modulos.length > 1 && Progresso.modulo(curso, Progresso.passoAtual(curso)?.modulo);
  const rotulo = modulo ? `<span>Curso: ${contar(pct, 'porcento', `topo-${curso.id}`, true)}</span><b class="topo-modulo">${esc(modulo.nome)}: ${contar(Progresso.percentualModulo(curso, modulo), 'porcento', `topo-${curso.id}-modulo`, true)}</b>` : curso ? `<span>${esc(curso.nome)}</span><b>${contar(pct, 'porcento', `topo-${curso.id}`, true)}</b>` : '';
  const busca = `<button class="busca-geral" data-acao="paleta" aria-label="Ir para um curso, página ou aula">${icone('lupa')}<span>${curso ? 'Ir para' : 'Ir para um curso, página ou aula'}</span><kbd>Ctrl K</kbd></button>`;
  return `<header class="topo">
        ${curso ? `<a class="botao-icone so-celular" href="#/" aria-label="Todos os cursos">${icone('voltar')}</a>
        <div class="topo-progresso"><div class="linha">${rotulo}</div>${barra(pct, 'Progresso do curso', 'viva')}</div>${busca}`
        : `<a class="marca so-celular" href="#/">${chamaDaMarca()}<span>Constante</span></a>${busca}<span class="espaco"></span>`}
        <a class="chip-fogo ${seq.fechouHoje ? 'aceso' : ''}" href="${curso ? `#/${curso.id}/hoje` : '#/'}" style="--fogo:${Fogo.estagio(seq.atual).b || 'var(--linha)'}" aria-label="Sequência: ${plural(seq.atual, 'dia', 'dias')}. ${Fogo.nomeAgora()}" data-dica="${Fogo.nomeAgora()}. ${seq.fechouHoje ? 'Dia fechado' : Progresso.descansoHoje() ? 'Dia de descanso' : 'O dia ainda está aberto'}">${Fogo.meu()}<b>${seq.atual}</b></a>
        ${Perfil.botao('no-topo')}
      </header>`;
}

function moldura(curso, aba, conteudo) {
  // Página do vídeo: limpa, sem menus nem painel. O Pomodoro aparece no topo dela.
  const leitura = ehCursoPlano(curso) && !Cederj.tocaNoSite(Planos.plano.videos[rota().id]);   // Cederj: mini-aula e o que abre fora usam a mesma página, sem player
  if (aba === 'assistir' || leitura && aba === 'aula') return `<div class="casca casca-assistir ${leitura ? 'cj-leitura' : Estado.dados.config.player.cinema ? 'cinema' : ''}"><main class="tela tela-assistir">${conteudo}</main></div>`;
  // Sessão de cartões de Inglês: página limpa, como a do vídeo.
  if (['estudar', 'teste', 'conferir'].includes(aba) && ehCursoCartoes(curso)) return `<div class="casca casca-estudo"><main class="tela tela-estudo-ingles">${conteudo}</main></div>`;
  // Questões e treino do Cederj: a mesma página limpa.
  if (ehCursoPlano(curso) && LIMPAS_CEDERJ.includes(aba)) return `<div class="casca casca-estudo ${aba === 'recordar' ? 'cj-larga' : TELAS_DE_PROVA.includes(aba) ? 'cj-prova' : ''}"><main class="tela tela-estudo-ingles">${conteudo}</main></div>`;
  const p = Pomodoro.p, pct = curso ? pctDoCurso(curso) : 0, abas = barraDeBaixo(curso);
  const ativa = ['pesos', 'provas'].includes(aba) ? 'aulas' : aba;
  const link = ([id, nome, ic, ir]) => `<a href="${esc(!curso && ir ? ir : endereco(curso, id))}" ${ativa === id ? 'aria-current="page"' : ''}>${icone(ic)}<span>${esc(nome)}</span></a>`;
  // Na pausa com a tela de pausa ligada, quem aparece no canto é o indicador "Pausa 03:12" (js/pausa.js).
  const mini = ['hoje', 'inicio'].includes(aba) || p.status === 'parado' || (Pausa.ligada() && Pausa.emPausa()) ? '' : `<div class="mini-pomo fase-${p.fase}"><a href="${curso ? `#/${curso.id}/hoje` : '#/'}"><span>${NOMES_FASE[p.fase]}</span><time class="pomo-tempo">${relogio(Pomodoro.restante())}</time></a><button class="botao-icone" data-acao="pomoAlternar" data-id="mini" aria-label="${p.status === 'rodando' ? 'Pausar' : 'Continuar'}">${icone(p.status === 'rodando' ? 'pausar' : 'iniciar')}</button></div>`;
  return `<div class="casca aba-${aba}">
    ${menuLateral(curso, link, pct)}
    <div class="conteudo">${topo(curso, pct)}<main class="tela">${conteudo}</main></div>
    ${painel(aba, curso)}
    <nav class="inferior" style="--abas:${abas.length + 1}" aria-label="${curso ? 'Seções do curso' : 'Páginas'}">${abas.map(link).join('')}<button data-acao="menuMais" aria-haspopup="dialog" aria-expanded="false" ${abas.some(([id]) => id === ativa) ? '' : 'class="atual"'}>${icone('mais3')}<span>Mais</span></button></nav>
    ${mini}
  </div>`;
}

// Uma linha pequena, quando a última cópia exportada passou do limite (Ajustes > Backup; 0 desliga).
function lembreteBackup() {
  if (!Estado.precisaBackup()) return '';
  const quando = Estado.dados.ultimoBackup ? `Sua última cópia de segurança foi há ${plural(Estado.diasSemBackup(), 'dia', 'dias')}.` : 'Você ainda não exportou uma cópia de segurança.';
  return `<p class="lembrete-backup" role="status">${icone('baixar')}<span>${quando} O progresso fica só neste navegador.</span><span class="lembrete-acoes"><button class="link" data-acao="exportar">Exportar agora</button><button class="link" data-acao="adiarBackup">Amanhã</button></span></p>`;
}
// '3 de dezembro de 2026 (há 13 dias)'
function dataDoBackup() {
  const { ultimoBackup } = Estado.dados;
  if (!ultimoBackup) return '';
  const dias = Estado.diasSemBackup();
  return `${new Date(ultimoBackup).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })} (${dias ? `há ${plural(dias, 'dia', 'dias')}` : 'hoje'})`;
}

/* ---------- tela inicial ---------- */

const coresDoCartao = c => `--c1:${c.cores.escuro.acento};--c2:${c.cores.escuro.cartao};--c3:${c.cores.escuro.apoio};--c4:${c.cores.escuro.fundo}`;

function cartaoCurso(c) {
  const pct = Progresso.percentual(c), vistos = c.videos.filter(v => Progresso.visto(c, v)).length, foco = Progresso.totais(c.id).tudo, vazio = !c.modulos.length;
  const atual = c.modulos.length > 1 && Progresso.modulo(c, Progresso.passoAtual(c)?.modulo);
  return `<a class="curso-cartao ativo" href="#/${c.id}" style="${coresDoCartao(c)}">
    <span class="curso-fundo" aria-hidden="true">${iconeCurso(c)}</span><span class="brilho" aria-hidden="true"></span>
    <span class="curso-icone" style="view-transition-name:icone-${c.id}">${iconeCurso(c)}</span>
    <h3>${esc(c.nome)}</h3><p>${esc(c.descricao)}</p>
    <div class="curso-base">${atual ? `<p class="curso-atual">Agora em <b>${esc(atual.nome)}: ${porcento(Progresso.percentualModulo(c, atual))}</b>${foco ? `, ${duracao(foco)} de foco` : ''}</p>` : ''}
      <div class="linha"><span>${vazio ? 'Aguardando seus vídeos' : `${vistos} de ${plural(c.videos.length, 'vídeo', 'vídeos')}`}</span><b>${contar(pct, 'porcento', `cartao-${c.id}`)}</b></div>${barra(pct, `Progresso em ${c.nome}`, 'viva')}</div>
  </a>`;
}
const cartaoEmBreve = c => `<div class="curso-cartao breve" style="--c1:${c.cores[0]};--c2:${c.cores[1]}">
    <span class="curso-fundo" aria-hidden="true">${iconeCurso(c)}</span><span class="brilho" aria-hidden="true"></span><span class="curso-icone">${iconeCurso(c)}</span><h3>${esc(c.nome)}</h3><p>${esc(c.descricao)}</p>
    <div class="curso-base"><div class="linha"><span>Em breve</span><b>0%</b></div>${barra(0, `Progresso em ${c.nome}`)}</div></div>`;

// Em cima, UMA ação principal (aula ou cartões) e o foguinho. Embaixo, o resto em ordem de importância:
// 4 à vista e os outros em "Ver mais". Só no modo simples; o que ele não mostra abre pelo Ctrl+K e pelo "Mais".
function telaInicioSimples() {
  const seq = Progresso.sequencia(), t = Progresso.totais(), conquistas = Progresso.listaConquistas(), ganhas = conquistas.filter(c => c.ganhou).length;
  const perto = Progresso.proximasConquistas(), descanso = Progresso.descansoHoje(), pode = id => Modo.permitido(id);
  const hora = (nome, valor, chave) => `<div><dt>${nome}</dt><dd>${contar(valor, 'duracao', chave)}</dd></div>`;
  return `<section class="inicio-hero">
      <div class="inicio-texto"><p class="data">${dataLonga(chaveDia())}</p>
        <h1>${saudacao()}. <br>${seq.fechouHoje ? 'O dia de hoje está garantido.' : descanso ? 'Hoje é dia de descansar.' : seq.atual ? `Vamos para o dia ${seq.atual + 1}?` : 'Vamos acender a chama?'}</h1>
        <p class="suave">${seq.fechouHoje ? (t.hoje ? `Você já estudou ${duracao(t.hoje)} com foco hoje.` : 'Dia fechado. Que tal um Pomodoro para ir além?') : descanso ? 'Sua sequência continua amanhã.' : esc(Progresso.mensagem(ultimoCurso())) || 'Um passo de cada vez. O próximo está pronto para você.'}</p>${fraseDoPorque()}</div>
      ${acaoPrincipal()}
    </section>
    <div class="sem-painel hoje-fogo">${cartaoFoguinho()}</div>
    ${hojeOrganizado([
      avisoDoTopo(ultimoCurso()),
      cartaoRevisoes(),
      lembreteBackup(),
      `<section class="inicio-cursos"><div class="titulo-secao"><h2>Seus cursos</h2></div>
        <div class="cursos">${listaDeCursos().map(cartaoCurso).join('')}${cartaoCursoIngles()}${cartoesDosPlanos()}${cursosEmBreve().map(c => cartaoEmBreve({ ...c, cores: [c.cores.escuro.acento, c.cores.escuro.cartao] })).join('')}${EM_BREVE.map(cartaoEmBreve).join('')}</div></section>`,
      cartaoPomodoro({ local: 'inicio' }),
      pode('estatisticas') && `<section class="cartao"><div class="titulo-secao"><h2>Horas de foco</h2><a class="link" href="#/estatisticas">Ver estatísticas</a></div>
        <dl class="quarteto duplo">${hora('Hoje', t.hoje, 'h-hoje')}${hora('Semana', t.semana, 'h-semana')}${hora('Mês', t.mes, 'h-mes')}${hora('Ano', t.ano, 'h-ano')}</dl></section>`,
      pode('conquistas') && `<section class="cartao"><div class="titulo-secao"><h2>Próximas conquistas</h2><a class="link" href="#/conquistas">${ganhas} de ${conquistas.length} ganhas</a></div>
        <ul class="perto">${perto.map(c => `<li class="rar-${c.raridade}"><span class="selo-desenho bloqueada">${desenhoConquista(c)}</span><div><div class="linha"><span>${esc(c.nome)}</span><small>${decimal(c.valor)} de ${c.meta}</small></div>${barra(Math.min(100, c.valor / c.meta * 100), c.nome)}</div></li>`).join('') || '<li class="suave">Você ganhou todas.</li>'}</ul></section>`,
      `<div class="sem-painel">${cartaoNivel()}</div>`,
      `<section class="cartao"><div class="titulo-secao"><h2>Calendário de constância</h2><span class="suave">Estudo em qualquer curso conta</span></div>${calendario()}</section>`,
    ], 'ver-mais-inicio')}`;
}
// Modo "Mostrar tudo": a tela inicial da v116.
function telaInicioCompleta() {
  const seq = Progresso.sequencia(), t = Progresso.totais(), conquistas = Progresso.listaConquistas(), ganhas = conquistas.filter(c => c.ganhou).length;
  const perto = Progresso.proximasConquistas(), descanso = Progresso.descansoHoje();
  const hora = (nome, valor, chave) => `<div><dt>${nome}</dt><dd>${contar(valor, 'duracao', chave)}</dd></div>`;
  return `<section class="inicio-hero">
      <div class="inicio-texto"><p class="data">${dataLonga(chaveDia())}</p>
        <h1>${saudacao()}. <br>${seq.fechouHoje ? 'O dia de hoje está garantido.' : descanso ? 'Hoje é dia de descansar.' : seq.atual ? `Vamos para o dia ${seq.atual + 1}?` : 'Vamos acender a chama?'}</h1>
        <p class="suave">${seq.fechouHoje ? (t.hoje ? `Você já estudou ${duracao(t.hoje)} com foco hoje.` : 'Dia fechado. Que tal um Pomodoro para ir além?') : descanso ? 'Sua sequência continua amanhã.' : esc(Progresso.mensagem(ultimoCurso())) || 'Um passo de cada vez. O próximo está pronto para você.'}</p>${fraseDoPorque()}</div>
      ${cartaoDaVez()}
    </section>
    ${avisoDoTopo(ultimoCurso())}${cartaoRevisoes()}${lembreteBackup()}
    <section class="inicio-cursos"><div class="titulo-secao"><h2>Seus cursos</h2></div>
      <div class="cursos">${listaDeCursos().map(cartaoCurso).join('')}${cartaoCursoIngles()}${cartoesDosPlanos()}${cursosEmBreve().map(c => cartaoEmBreve({ ...c, cores: [c.cores.escuro.acento, c.cores.escuro.cartao] })).join('')}${EM_BREVE.map(cartaoEmBreve).join('')}</div></section>
    <div class="grade sem-painel"><div class="c7">${cartaoPomodoro({ local: 'inicio' })}</div><div class="c5">${cartaoFoguinho()}</div></div>
    <div class="sem-painel">${cartaoNivel()}</div>
    <div class="grade">
      <section class="cartao c6"><div class="titulo-secao"><h2>Horas de foco</h2><a class="link" href="#/estatisticas">Ver estatísticas</a></div>
        <dl class="quarteto duplo">${hora('Hoje', t.hoje, 'h-hoje')}${hora('Semana', t.semana, 'h-semana')}${hora('Mês', t.mes, 'h-mes')}${hora('Ano', t.ano, 'h-ano')}</dl></section>
      <section class="cartao c6"><div class="titulo-secao"><h2>Próximas conquistas</h2><a class="link" href="#/conquistas">${ganhas} de ${conquistas.length} ganhas</a></div>
        <ul class="perto">${perto.map(c => `<li class="rar-${c.raridade}"><span class="selo-desenho bloqueada">${desenhoConquista(c)}</span><div><div class="linha"><span>${esc(c.nome)}</span><small>${decimal(c.valor)} de ${c.meta}</small></div>${barra(Math.min(100, c.valor / c.meta * 100), c.nome)}</div></li>`).join('') || '<li class="suave">Você ganhou todas.</li>'}</ul></section>
      <section class="cartao c12"><div class="titulo-secao"><h2>Calendário de constância</h2><span class="suave">Estudo em qualquer curso conta</span></div>${calendario()}</section>
    </div>`;
}
function telaInicio() { return Modo.simples() ? telaInicioSimples() : telaInicioCompleta(); }
