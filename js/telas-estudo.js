/* =====================================================================
   TELAS DE ESTUDO: hoje, aulas e exercícios (o mapa fica em telas-mapa.js)
   ---------------------------------------------------------------------
   Cada tela é uma função que devolve um texto HTML. Para reagir a cliques,
   os botões têm data-acao="nome", e a função com esse nome fica em app.js.
   ===================================================================== */

// Lembra coisas só da tela (não são salvas): blocos abertos, filtros etc.
const UI = {
  abertos: new Map(), filtro: 'todos', busca: '', periodo: 'semana', topico: '', historico: 14, paginas: 10, rascunhoCarta: '',
  vistaRoadmap: 'mapa', situacao: 'todos', recorte: null, focar: null, modulo: {}, gaveta: undefined, nivelConquista: 'todos',   // gaveta: anotações abertas na página do vídeo. nivelConquista: filtro da tela Conquistas
  aberto(chave, padrao = false) { return (this.abertos.has(chave) ? this.abertos.get(chave) : padrao) ? 'open' : ''; },
};

const NOMES_IMPORTANCIA = { alto: 'Essencial', medio: 'Importante', minimo: 'Complementar' };
const saudacao = () => { const h = new Date().getHours(); return h < 5 ? 'Boa madrugada' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; };
const marcador = (acao, id, marcado, nome) => `<button class="marcador ${marcado ? 'marcado' : ''}" role="checkbox" aria-checked="${marcado}" data-acao="${acao}" data-id="${esc(id)}" aria-label="${esc(nome)}">${icone('certo')}</button>`;

/* ---------- foguinho ---------- */

function semanaFoguinho() {
  const hoje = chaveDia(), inicio = inicioDaSemana(hoje);
  return `<ol class="semana">${Array.from({ length: 7 }, (_, i) => {
    const dia = somarDias(inicio, i), reg = Estado.dados.dias[dia] || {};
    const descanso = reg.descanso || (dia >= hoje && Progresso.descansoPlanejado(dia));
    const estado = reg.fechado ? 'feito' : reg.congelado ? 'congelado' : descanso ? 'descanso' : dia === hoje ? 'hoje' : dia > hoje ? 'futuro' : 'livre';
    const nome = { feito: reg.dificil ? 'dia difícil, e você fez' : 'dia fechado', congelado: 'congelado', descanso: 'descanso planejado', hoje: 'em aberto', futuro: 'ainda não chegou', livre: 'sem estudo' }[estado];
    return `<li class="${estado}" data-dica="${dataCurta(dia)}: ${nome}"><span>${estado === 'feito' ? icone('certo') : estado === 'congelado' ? icone('gelo') : estado === 'descanso' ? icone('lua') : ''}</span>${DIAS[(i + 1) % 7]}</li>`;
  }).join('')}</ol>`;
}

function regraEmTexto() {
  if (Progresso.diaPequeno()) return ouLista(Progresso.condicoesMinimas().map(c => c.texto));
  const c = Progresso.condicoes();
  if (!c.length) return 'Nenhuma regra ativa. Defina uma em Ajustes.';
  return c.map(x => x.texto).join(Estado.dados.config.regra.modo === 'todas' ? ' e ' : ' ou ');
}

function cartaoFoguinho() {
  const seq = Progresso.sequencia(), cond = Progresso.condicoes(), { ativo } = Estado.dados.config.congelador, doMes = Progresso.congeladoresRestantes(), ganhos = Progresso.congeladoresGuardados();
  const partes = cond.map(c => Math.min(1, c.feito / c.meta));
  const pequeno = Progresso.diaPequeno() ? Math.max(...Progresso.condicoesMinimas().map(c => Math.min(1, c.feito / c.meta))) : 0;
  const pct = !partes.length ? 100 * pequeno : 100 * Math.max(pequeno, Estado.dados.config.regra.modo === 'todas' ? partes.reduce((a, b) => a + b, 0) / partes.length : Math.max(...partes));
  return `<section class="cartao foguinho ${seq.fechouHoje ? 'aceso' : ''}" style="--fogo:${Fogo.estagio(seq.atual).b || 'transparent'}">
    <div class="foguinho-topo">
      ${anel(seq.fechouHoje ? 100 : pct, { tamanho: 148, traco: 7, classe: 'anel-fogo', dentro: Fogo.meu({ brasas: true }) })}
      <div class="foguinho-numero"><strong>${contar(seq.atual, 'inteiro', 'sequencia')}</strong><span>${seq.atual === 1 ? 'dia seguido' : 'dias seguidos'}</span>
        <small>${seq.fechouHoje ? 'Dia fechado' : Progresso.descansoHoje() ? 'Dia de descanso' : 'O dia ainda está aberto'}</small><small class="fogo-nome">${esc(Fogo.nomeAgora(false))}</small></div>
    </div>
    ${semanaFoguinho()}
    ${linhaConsistencia()}
    <div class="foguinho-base">
      <span>${icone('trofeu')} Recorde: <b>${plural(seq.recorde, 'dia', 'dias')}</b></span>
      <span data-dica="${ativo ? `${doMes} do mês e ${plural(ganhos, 'ganho', 'ganhos')}. Cada um cobre um dia sem estudo, sozinho` : 'Desligados em Ajustes'}">${icone('gelo')} Congeladores: <b>${ativo ? doMes + ganhos : 'desligados'}</b></span>
    </div>
  </section>`;
}

/* ---------- pomodoro ---------- */

// Curso, módulo e aula. Em módulo sem vídeos, a aula é um item do roadmap.
function camposAssunto(local) {
  if (Pomodoro.p.curso === CursoCederj.id || Pomodoro.p.status === 'parado' && ehCursoPlano(rota().curso)) return `<p class="suave">Este foco conta para <b>${esc(CursoCederj.nome)}</b>.</p>`;
  const p = Pomodoro.p, curso = Catalogo.cursos[p.curso], modulo = Progresso.modulo(curso, p.modulo);
  const opcao = (id, nome) => `<option value="${id}" ${p.video === id ? 'selected' : ''}>${esc(nome)}</option>`;
  const bloco = (nome, opcoes) => `<optgroup label="${esc(nome)}">${opcoes.join('')}</optgroup>`;
  const estudos = !modulo ? '' : modulo.secoes.map(s => bloco(s.nome, s.videos.map(v => opcao(v.id, v.titulo)))).join('')
    + [...new Set(modulo.itens.map(i => i.etapa))].map(e => bloco(Progresso.nomeDaEtapa(curso, modulo, e).titulo, modulo.itens.filter(i => i.etapa === e).map(i => opcao(i.id, i.nome)))).join('');
  return `<label class="campo"><span>Curso</span><select data-mudou="pomoCurso" data-id="${local}">${listaDeCursos().map(c => `<option value="${c.id}" ${c === curso ? 'selected' : ''}>${esc(c.nome)}</option>`).join('')}${cursosEmBreve().map(c => `<option disabled>${esc(c.nome)} (em breve)</option>`).join('')}</select></label>
        ${curso.modulos.length > 1 ? `<label class="campo"><span>Módulo</span><select data-mudou="pomoModulo" data-id="${local}"><option value="" ${modulo ? '' : 'selected'}>Nenhum</option>${curso.modulos.map(m => `<option value="${m.id}" ${m === modulo ? 'selected' : ''}>${esc(m.nome)}</option>`).join('')}</select></label>` : ''}
        ${modulo ? `<label class="campo"><span>Estudando</span><select data-mudou="pomoVideo" data-id="${local}"><option value="" ${p.video ? '' : 'selected'}>Estudo livre</option>${estudos}</select></label>` : ''}`;
}

// local: 'hoje' (grande), 'painel' ou 'inicio'. Serve para diferenciar os botões repetidos.
// Dicas curtas para quem nunca usou um Pomodoro.
const DICA_FASE = { foco: 'Tempo de estudo sem distração. Ele vira as suas estatísticas', curta: 'Descanso curto entre um foco e outro', longa: 'Descanso maior, depois de alguns focos' };

function cartaoPomodoro({ local = 'hoje' } = {}) {
  const p = Pomodoro.p, c = Pomodoro.config, parado = p.status === 'parado', rodando = p.status === 'rodando';
  const feitos = p.dia === chaveDia() ? p.ciclo : 0, noCiclo = p.fase === 'longa' ? c.ciclos : feitos % c.ciclos;
  const pct = 100 * Pomodoro.restante() / Math.max(1, Pomodoro.total());
  return `<section class="cartao pomodoro no-${local} fase-${p.fase} ${p.status}">
    <div class="pomodoro-fases" role="group" aria-label="Fase">${Object.entries(NOMES_FASE).map(([f, nome]) => `<button data-acao="pomoFase" data-id="${f}" aria-pressed="${p.fase === f}" data-dica="${DICA_FASE[f]}" ${parado || p.fase === f ? '' : 'disabled'}>${nome}</button>`).join('')}
      <button class="botao-icone" data-acao="ir" data-id="ajustes" aria-label="Ajustar tempos" data-dica="Ajustar tempos">${icone('ajustes')}</button></div>
    <div class="pomodoro-corpo">
      ${anel(pct, { tamanho: 232, traco: 10, classe: 'anel-pomo', dentro: `<time class="pomo-tempo">${relogio(Pomodoro.restante())}</time><span class="pomo-estado">${parado ? `${c[p.fase]} min` : rodando ? `termina às ${hora(p.fim)}` : 'pausado'}</span>` })}
      <div class="pomodoro-lado">
        ${camposAssunto(local)}
        <div class="pomodoro-ciclos" data-dica="${noCiclo} de ${c.ciclos} até a pausa longa"><span>Ciclo</span>${Array.from({ length: c.ciclos }, (_, i) => `<i class="${i < noCiclo ? 'feito' : i === noCiclo && p.fase === 'foco' && !parado ? 'atual' : ''}"></i>`).join('')}</div>
        <div class="acoes">
          <button class="botao principal grande" data-acao="pomoAlternar" data-id="${local}">${icone(rodando ? 'pausar' : 'iniciar')}${rodando ? 'Pausar' : parado ? (p.fase === 'foco' ? 'Iniciar foco' : 'Iniciar pausa') : 'Continuar'}</button>
          ${parado && p.fase === 'foco' ? '' : `<button class="botao grande" data-acao="pomoPular" data-dica="Pular fase (S)" aria-label="Pular fase">${icone('pular')}</button>`}
          ${parado ? '' : `<button class="botao grande" data-acao="pomoEncerrar" data-dica="Encerrar e salvar o tempo" aria-label="Encerrar">${icone('parar')}</button>`}
        </div>
      </div>
    </div>
  </section>`;
}

/* ---------- hoje ---------- */

const cursoVazio = curso => `<h2>Aguardando seus vídeos</h2><p class="suave">${esc(curso.nome)} está pronto para receber as aulas. Mande a lista de vídeos e eles aparecem aqui. Enquanto isso, o Pomodoro, a checklist e o foguinho já funcionam.</p>`;

// Em cima, a ação principal do curso e o foguinho. Embaixo, em ordem de importância: 4 à vista, o resto em "Ver mais".
// Só no modo simples; o que ele não mostra continua no Ctrl+K e no "Mais".
function telaHojeSimples(curso) {
  const tarefas = Progresso.tarefas(curso), ok = tarefas.filter(t => t.ok).length, pode = id => Modo.permitido(id);
  const t = Progresso.totais(), meta = Estado.dados.config.metaMinutos, ex = Recomendador.doDia(curso);
  return `${cartaoPasso(curso)}
  <div class="sem-painel hoje-fogo">${cartaoFoguinho()}</div>
  ${hojeOrganizado([
    avisoDoTopo(curso),
    cartaoRevisoes(),
    cartaoPomodoro(),
    `<section class="cartao">
      <div class="titulo-secao"><h2>Checklist de hoje</h2><span class="suave">${ok} de ${tarefas.length}</span></div>
      <ul class="tarefas">${tarefas.map(x => `<li class="${x.ok ? 'ok' : ''}">${x.auto ? `<span class="marcador automatico ${x.ok ? 'marcado' : ''}" data-dica="Marca sozinha">${icone('certo')}</span>` : marcador('tarefa', x.id, x.ok, x.texto)}<span>${esc(x.texto)}</span>${x.auto && x.meta > 1 ? `<small>${Math.min(x.feito, x.meta)}/${x.meta}</small>` : ''}</li>`).join('') || '<li class="suave">Nenhuma tarefa. Adicione em Ajustes.</li>'}</ul>
      <button class="link" data-acao="ir" data-id="ajustes">Editar checklist</button>
    </section>`,
    lembreteBackup(),
    cartaoAmbiente(curso),
    pode('exercicios') && Recomendador.tem(curso) && `<section class="cartao">
      <div class="titulo-secao"><h2>Exercício do dia</h2>${ex ? etiquetasExercicio(curso, ex) : ''}</div>
      ${ex ? `<h3>${esc(ex.titulo)}</h3><div class="resumo">${formatar(ex.enunciado.split('```')[0])}</div>
      <div class="acoes"><button class="botao principal" data-acao="lerExercicio">Ler o exercício</button><button class="botao" data-acao="outroExercicio">${icone('trocar')}Me dê outro</button></div>` : `<p class="suave">${esc(semExercicio(curso))}</p>`}
    </section>`,
    pode('missoes') && linhaMissoes(),
    pode('estatisticas') && linhaPrevisao(curso),
    pode('exercicios') && linhaChefao(curso),
    pode('retrospectiva') && linhaRetro(),
    pode('historico') && `<p class="atalho-historico"><a class="link" href="#/historico/${curso.id}">${icone('relogio')}Histórico de vídeos</a></p>`,
    faixaModulos(curso),
    pode('plano') && apoio().plano && `<section class="cartao plano">${cartaoPlano()}</section>`,
    pode('diario') && cartaoVitorias(curso),
    `<section class="cartao meta-dia sem-painel">
      <div class="titulo-secao"><h2>Foco de hoje</h2><span class="suave">meta de ${meta} min</span></div>
      <p class="numero">${contar(t.hoje, 'duracao', 'foco-hoje')}</p>${barra(Math.min(100, t.hoje / 60 / meta * 100), 'Meta diária')}
      <dl class="trio"><div><dt>Semana</dt><dd>${duracao(t.semana)}</dd></div><div><dt>Mês</dt><dd>${duracao(t.mes)}</dd></div><div><dt>Ano</dt><dd>${duracao(t.ano)}</dd></div></dl>
    </section>`,
    `<section class="cartao"><div class="titulo-secao"><h2>Calendário de constância</h2>${pode('estatisticas') ? '<button class="link" data-acao="ir" data-id="estatisticas">Ver estatísticas</button>' : ''}</div>${calendario()}</section>`,
  ], `ver-mais-${curso.id}`)}`;
}
// Modo "Mostrar tudo": o Hoje do curso da v116.
function telaHojeCompleta(curso) {
  const tarefas = Progresso.tarefas(curso), ok = tarefas.filter(t => t.ok).length;
  const t = Progresso.totais(), meta = Estado.dados.config.metaMinutos, ex = Recomendador.doDia(curso);
  return `${avisoDoTopo(curso)}${cartaoPasso(curso)}${linhaPrevisao(curso)}${linhaMissoes()}${linhaChefao(curso)}${linhaRetro()}<p class="atalho-historico"><a class="link" href="#/historico/${curso.id}">${icone('relogio')}Histórico de vídeos</a></p>${cartaoDicaDoDia()}${cartaoAmbiente(curso)}${cartaoRevisoes()}${lembreteBackup()}${faixaModulos(curso)}
  <div class="grade">
    <div class="c7 inteiro">${cartaoPomodoro()}</div>
    <div class="c5 sem-painel">${cartaoFoguinho()}</div>

    <section class="cartao ${apoio().plano ? 'c7' : 'c12'}">
      <div class="titulo-secao"><h2>Checklist de hoje</h2><span class="suave">${ok} de ${tarefas.length}</span></div>
      <ul class="tarefas">${tarefas.map(x => `<li class="${x.ok ? 'ok' : ''}">${x.auto ? `<span class="marcador automatico ${x.ok ? 'marcado' : ''}" data-dica="Marca sozinha">${icone('certo')}</span>` : marcador('tarefa', x.id, x.ok, x.texto)}<span>${esc(x.texto)}</span>${x.auto && x.meta > 1 ? `<small>${Math.min(x.feito, x.meta)}/${x.meta}</small>` : ''}</li>`).join('') || '<li class="suave">Nenhuma tarefa. Crie em Ajustes.</li>'}</ul>
      <button class="link" data-acao="ir" data-id="ajustes">Editar checklist</button>
    </section>
    ${apoio().plano ? `<section class="cartao c5 plano">${cartaoPlano()}</section>` : ''}
    ${cartaoVitorias(curso)}

    ${Recomendador.tem(curso) ? `<section class="cartao c7 inteiro">
      <div class="titulo-secao"><h2>Exercício do dia</h2>${ex ? etiquetasExercicio(curso, ex) : ''}</div>
      ${ex ? `<h3>${esc(ex.titulo)}</h3><div class="resumo">${formatar(ex.enunciado.split('```')[0])}</div>
      <div class="acoes"><button class="botao principal" data-acao="lerExercicio">Ler o exercício</button><button class="botao" data-acao="outroExercicio">${icone('trocar')}Me dê outro</button></div>` : `<p class="suave">${esc(semExercicio(curso))}</p>`}
    </section>` : ''}

    <section class="cartao c5 meta-dia sem-painel">
      <div class="titulo-secao"><h2>Foco de hoje</h2><span class="suave">meta de ${meta} min</span></div>
      <p class="numero">${contar(t.hoje, 'duracao', 'foco-hoje')}</p>${barra(Math.min(100, t.hoje / 60 / meta * 100), 'Meta diária')}
      <dl class="trio"><div><dt>Semana</dt><dd>${duracao(t.semana)}</dd></div><div><dt>Mês</dt><dd>${duracao(t.mes)}</dd></div><div><dt>Ano</dt><dd>${duracao(t.ano)}</dd></div></dl>
    </section>

    <section class="cartao c12"><div class="titulo-secao"><h2>Calendário de constância</h2><button class="link" data-acao="ir" data-id="estatisticas">Ver estatísticas</button></div>${calendario()}</section>
  </div>`;
}
function telaHoje(curso) { return Modo.simples() ? telaHojeSimples(curso) : telaHojeCompleta(curso); }

/* ---------- aulas ---------- */

// Miniatura que abre o vídeo (na página do vídeo, aqui no site, ou no YouTube). Embaixo da imagem fica uma
// reserva do mesmo tamanho, com o número da aula e o play: sem internet, ou se a imagem falhar, é ela que aparece.
function miniatura(curso, v, classe = '', tarefa = '') {
  const link = linkAssistir(curso, v, tarefa), aqui = !abreFora(curso, v), reserva = `<span class="mini-reserva" aria-hidden="true">${icone('play')}<b>${esc(rotuloDoVideo(v))}</b></span>`;
  if (!link) return `<span class="mini vazia sem-imagem ${classe}">${reserva}</span>`;
  return `<a class="mini ${v.youtube ? '' : 'sem-imagem'} ${classe}" data-abriu="${v.id}" data-do-curso="${curso.id}" href="${esc(link)}" ${abreFora(curso, v)} aria-label="Assistir${aqui ? '' : ' no YouTube'}: ${esc(v.titulo)}" data-dica="${aqui ? 'Assistir aqui' : 'Assistir no YouTube'}">
    ${reserva}${v.youtube ? `<img src="https://i.ytimg.com/vi/${v.youtube}/hqdefault.jpg" width="480" height="360" alt="" loading="lazy" crossorigin="anonymous" referrerpolicy="no-referrer">` : ''}<span class="mini-play">${icone('play')}</span></a>`;
}

function botaoAssistir(curso, v) {
  const link = linkAssistir(curso, v);
  return link ? `<a class="botao principal" data-abriu="${v.id}" data-do-curso="${curso.id}" href="${esc(link)}" ${abreFora(curso, v)}>${icone('play')}Assistir</a>${tocaAqui(curso, v) ? `<a class="botao" href="${esc(Progresso.linkVideo(curso, v))}" target="_blank" rel="noopener">${icone('externo')}Abrir no YouTube</a>` : ''}` : '';
}

// O que falta de dado do vídeo (link, capa, duração). O peso provisório é avisado à parte, sem o selo.
const faltaDados = v => (v.falta || []).filter(x => x !== 'peso');

// Peso e importância não aparecem na lista: ficam no lápis > Avançado.
function linhaVideo(curso, v, tempo) {
  const dados = Estado.verVideo(v), visto = Boolean(dados.visto);
  return `<li class="video ${v.tipo} ${visto ? 'visto' : ''}" data-video="${v.id}">
    ${marcador('video', v.id, visto, `Assistido: ${v.titulo}`)}
    ${miniatura(curso, v)}
    ${nomeDaAula(curso, v, `<span>${esc(v.titulo)}</span>
      <small>${[esc(Progresso.duracaoTexto(curso, v)), tempo[v.id] ? `${duracao(tempo[v.id])} de foco` : '', esc(v.canal || '')].filter(Boolean).join(' · ')}</small>`)}
    ${faltaDados(v).length ? `<span class="a-confirmar" data-dica="Ainda a confirmar: ${esc(faltaDados(v).join(', '))}">a confirmar</span>` : ''}
    ${dados.nota?.trim() ? `<span class="tem-nota" data-dica="Tem anotação">${icone('nota')}</span>` : ''}
    ${botaoEditar(v)}
  </li>`;
}

// O nome da aula abre o vídeo (aqui no site ou no YouTube). Sem vídeo nem link, abre a janela da aula.
function nomeDaAula(curso, v, conteudo, classe = 'video-nome') {
  const link = linkAssistir(curso, v);
  return link ? `<a class="${classe}" href="${esc(link)}" ${abreFora(curso, v)} data-abriu="${v.id}" data-do-curso="${curso.id}">${conteudo}</a>`
    : `<button class="${classe}" data-acao="abrirVideo" data-id="${v.id}">${conteudo}<small class="abrir">Abrir</small></button>`;
}
// Botão pequeno de editar: abre a janela com anotações, resumo e, recolhido em "Avançado", peso, duração e link.
// Fora do modo dono, ele é só o botão de anotações (o lápis de editar a aula é do dono).
const botaoEditar = v => Dono.ligado() ? `<button class="botao-icone editar" data-acao="abrirVideo" data-id="${v.id}" aria-label="Editar e anotar: ${esc(v.titulo)}" data-dica="Editar e anotar">${icone('lapis')}</button>`
  : `<button class="botao-icone editar" data-acao="abrirVideo" data-id="${v.id}" aria-label="Anotações: ${esc(v.titulo)}" data-dica="Anotações e resumo">${icone('nota')}</button>`;

function telaAulas(curso) {
  const prox = Progresso.proximoVideo(curso), tempo = Object.fromEntries(Progresso.tempoPorVideo(curso.id));
  const busca = UI.busca.trim(), combina = Busca.filtro(busca, curso.videos.map(v => v.titulo)), vistos = curso.videos.filter(v => Progresso.visto(curso, v)).length;
  const resta = Progresso.tempoDeVideo(curso, curso.videos.filter(v => !Progresso.visto(curso, v)));
  const passa = v => combina(v.titulo) && (UI.filtro === 'todos' || (UI.filtro === 'faltam' && !Progresso.visto(curso, v)) || (UI.filtro === 'essenciais' && v.nivel === 'alto') || (UI.filtro === 'notas' && Estado.verVideo(v).nota?.trim()));
  const filtrando = busca || UI.filtro !== 'todos', todas = Reuso.linhaDasAulas(curso, curso.videos);
  if (!curso.videos.length) return `<div class="titulo-tela"><h1>Aulas</h1></div><section class="cartao">${cursoVazio(curso)}</section>`;
  const modulos = curso.modulos.map((m, im) => {
    let parte = '';   // título que separa blocos de seções, como "Orientação a objetos"
    const secoes = m.secoes.map((s, is) => {
      if (s.parte || s.aviso) parte = `${s.parte ? `<h3 class="parte">${esc(s.parte)}</h3>` : ''}${s.aviso && curso.roadmap ? `<p class="recado">${icone('ideia')}<span>${esc(s.aviso)} <button class="link" data-acao="abrirModulo" data-id="${s.avisoModulo || m.id}">Abrir o mapa</button></span></p>` : ''}`;
      const lista = s.videos.filter(passa);
      if (!lista.length) return '';
      const titulo = parte, chave = `sec-${curso.id}-${im}-${is}`, feitos = s.videos.filter(v => Progresso.visto(curso, v)).length;
      parte = '';
      const atual = prox && prox.modulo === im && prox.secao === is;
      return `${titulo}<details class="secao" data-chave="${chave}" ${filtrando ? 'open' : UI.aberto(chave, atual)}><summary>${icone('abrir', 'giro')}<span><strong>${esc(s.nome)}</strong>${s.nota ? `<small>${esc(s.nota)}</small>` : ''}</span><em>${duracao(Progresso.tempoDeVideo(curso, s.videos))}</em><em>${feitos}/${s.videos.length}</em></summary><ul class="videos">${lista.map(v => linhaVideo(curso, v, tempo)).join('')}</ul></details>`;
    }).join('');
    if (!secoes) return '';
    const pct = Progresso.percentualModulo(curso, m), semDuracao = m.videos.filter(v => !Progresso.duracaoVideo(curso, v)).length;
    return `<section class="cartao modulo" id="modulo-${m.id}"><header><div><h2>${esc(m.nome)}</h2><p class="suave">${plural(m.videos.length, 'vídeo', 'vídeos')}, ${duracao(Progresso.tempoDeVideo(curso, m.videos))}${semDuracao ? ` (sem contar ${semDuracao} com duração a confirmar)` : ''}.${todas ? '' : ` ${Reuso.linhaDasAulas(curso, m.videos)}`}${!contaVideos(m) ? ' A porcentagem anda quando você marca os itens deste módulo no mapa.' : ''}</p></div>${anel(pct, { tamanho: 64, traco: 6, dentro: `<b>${decimal(pct, 0)}%</b>` })}</header>${secoes}${filtrando ? '' : cartaoChefao(curso, m)}</section>`;
  }).join('');
  const semVideo = curso.modulos.filter(m => !m.videos.length && m.conta.length);
  return `<div class="titulo-tela"><div><h1>Aulas</h1><p class="suave">${vistos} de ${curso.videos.length} vídeos assistidos${resta ? `, faltam ${duracao(resta)}` : ''}.${todas ? ` ${todas}` : ''}</p></div>${abasDeAulas(curso, 'aulas')}</div>
    <div class="filtros"><input type="search" id="busca" placeholder="Buscar vídeo" aria-label="Buscar vídeo" value="${esc(UI.busca)}" data-digitou="busca">
      <div class="grupo" role="group" aria-label="Filtro">${[['todos', 'Todos'], ['faltam', 'Faltam'], ['essenciais', 'Essenciais'], ['notas', 'Com anotação']].map(([id, n]) => `<button data-acao="filtro" data-id="${id}" aria-pressed="${UI.filtro === id}">${n}</button>`).join('')}</div></div>
    ${modulos || '<div class="cartao vazio"><p>Nenhum vídeo com esse filtro.</p></div>'}
    ${filtrando ? '' : cartaoFaltaAprender(curso)}
    ${semVideo.length && !filtrando ? `<section class="cartao sem-video"><h2>Módulos que ainda não têm vídeos</h2><p class="suave">Estes módulos você estuda pelo mapa.</p><div class="acoes">${semVideo.map(m => `<button class="botao" data-acao="abrirModulo" data-id="${m.id}">${icone(m.icone)}${esc(m.nome)}</button>`).join('')}</div></section>` : ''}`;
}

function janelaVideo(curso, v) {
  const d = Estado.verVideo(v), visto = Boolean(d.visto);
  return `<p class="suave">${esc(curso.modulos[v.modulo].nome)}</p><h2>${esc(v.titulo)}</h2>
    <div>${miniatura(curso, v, 'janela')}</div>
    ${Dono.ligado() && faltaDados(v).length ? `<p class="recado">${icone('alerta')}<span>Ainda a confirmar: ${esc(faltaDados(v).join(', '))}. Complete a linha deste vídeo no arquivo do curso.${v.youtube ? '' : ' Enquanto isso, "Assistir" abre a playlist.'}</span></p>` : ''}
    <div class="etiquetas">${v.topicos.filter(t => !/^aula-\d+$/.test(t)).map(t => `<span class="etiqueta">${esc(curso.nomesTopicos?.[t] || t)}</span>`).join('')}${visto ? `<span class="etiqueta">visto em ${dataCurta(chaveDia(new Date(d.visto)))}</span>` : ''}</div>
    ${detalheDoVideo(curso, v)}
    ${apoio().resumo || d.resumo ? `<label class="campo"><span>O que ficou na memória</span><textarea id="resumo" rows="2" maxlength="600" data-digitou="resumo" data-id="${v.id}" placeholder="Uma ou duas frases. ${apoio().revisoes ? 'Com isso, o vídeo entra nas revisões.' : ''}">${esc(d.resumo?.texto || '')}</textarea></label>` : ''}
    <label class="campo"><span>Anotações</span><textarea id="nota" rows="9" data-digitou="nota" data-id="${v.id}" placeholder="O que você aprendeu? O que ficou confuso?">${esc(d.nota || '')}</textarea></label>
    <div class="acoes">${botaoAssistir(curso, v)}<button class="botao" data-acao="video" data-id="${v.id}">${icone('certo')}${visto ? 'Desmarcar' : 'Marcar como assistido'}</button>
      <button class="botao" data-acao="estudarVideo" data-id="${v.id}">${icone('relogio')}Pomodoro neste vídeo</button>${botaoRevisao(v)}</div>
    ${situacaoRevisao(v)}${Reuso.linhaDoVideo(v)}${Caderno.botao(Caderno.chaveDoVideo(v))}
    ${!Dono.ligado() ? '' : `<details class="avancado" data-chave="avancado-video" ${UI.aberto('avancado-video')}><summary>${icone('ajustes')}Avançado${icone('abrir', 'giro')}</summary>
      <p class="miudo">Configurações desta aula. Não mudam o que você já estudou.${Dono.porNuvem() ? ' Com a nuvem, o que você muda aqui vale para todos (os arquivos dos cursos continuam sendo a base).' : ''}</p>
      ${v.falta?.includes('peso') ? `<p class="miudo">Peso provisório: a importância desta aula ainda não foi confirmada. Dá para mudar o peso aqui ou tirar o "?" da linha no arquivo do curso.</p>` : ''}
      <div class="campos">
        ${Dono.porNuvem() ? `<label class="campo"><span>Importância</span><select data-mudou="importancia" data-id="${v.id}">${Object.entries(NOMES_IMPORTANCIA).map(([k, n]) => `<option value="${k}" ${v.nivel === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`
          : `<label class="campo"><span>Importância</span><input type="text" value="${NOMES_IMPORTANCIA[v.nivel]}" readonly aria-readonly="true"></label>`}
        ${v.item ? '' : `<label class="campo"><span>Peso no curso (%)</span><input type="number" min="0" max="100" step="any" value="${Math.round(Progresso.peso(curso, v) * 1000) / 1000}" data-mudou="peso" data-id="${v.id}"></label>`}
        <label class="campo"><span>Duração</span><input type="text" maxlength="12" placeholder="ex.: 24:10" value="${esc(Progresso.duracaoVideo(curso, v))}" data-mudou="duracao" data-id="${v.id}"></label>
        <label class="campo largo"><span>Link do vídeo</span><input type="url" placeholder="https://" value="${esc(d.link || Progresso.linkVideo(curso, v))}" data-mudou="link" data-id="${v.id}"></label>
      </div>
    </details>`}`;
}

// "O que você vai aprender" e "Missão prática" (campo detalhes do arquivo do curso).
function detalheDoVideo(curso, v) {
  const d = v.detalhe;
  if (!d) return '';
  const antes = (d.antes || []).map(n => curso.videos.find(x => x.numero === n)).filter(Boolean);
  const missao = Recomendador.fixos(curso).find(e => e.id === `missao-aula-${String(v.numero).padStart(2, '0')}`);
  const trava = missao && Recomendador.bloqueio(curso, missao);
  return `<div class="detalhe-video">
    ${antes.length ? `<p class="miudo">Antes desta: ${antes.map(x => nomeDaAula(curso, x, esc(x.rotulo), 'link')).join(', ')}</p>` : ''}
    ${d.aprende?.length ? `<h3>O que você vai aprender</h3><ul class="lista-pontos">${d.aprende.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${d.missao ? `<h3>Missão prática</h3><p>${esc(d.missao)}</p>${d.deuCerto ? `<p class="deu-certo">${icone('certo')}<span><b>Como saber que deu certo:</b> ${esc(d.deuCerto)}</span></p>` : ''}
      ${missao ? (trava ? `<p class="trava">${icone('cadeado')}A missão vira exercício depois que você marcar este vídeo como assistido.</p>` : `<div class="acoes"><button class="botao" data-acao="abrirExercicio" data-id="f:${missao.id}">${icone('codigo')}Abrir a missão como exercício</button></div>`) : ''}` : ''}
  </div>`;
}

// Assuntos que o curso não ensina nos vídeos (campo faltaAprender). Ficam fora dos 100%.
function cartaoFaltaAprender(curso) {
  const lista = curso.faltaAprender || [];
  if (!lista.length) return '';
  return `<section class="cartao falta-aprender"><div class="titulo-secao"><h2>Falta aprender</h2><span class="suave">fora dos 100%</span></div>
    <p class="suave">${esc(curso.faltaAprenderTexto || 'Estes assuntos não estão nos vídeos do curso. Estude por fora e marque aqui.')}</p>
    <ul class="topicos-mapa">${lista.map(t => {
      const feito = Progresso.faltaFeito(curso, t), ligado = Progresso.itemLigado(t);
      return `<li class="falta ${feito ? 'visto' : ''}">${marcador('faltaAprender', t.id, feito, `Estudado: ${t.nome}`)}<div><strong>${esc(t.nome)}</strong><small>${esc(t.porque)}</small>
        ${t.link ? `<a href="${esc(t.link)}" target="_blank" rel="noopener">${esc(t.onde || 'Material')}${icone('externo')}</a>` : ''}
        ${ligado?.item ? `<small>Vale também no curso ${esc(ligado.curso.nome)}.</small>` : ''}</div>
        <span class="etiqueta ${feito ? '' : 'alto'}">${feito ? 'Estudado' : 'Falta aprender'}</span></li>`;
    }).join('')}</ul></section>`;
}

// Só para vídeo assistido, com as revisões ligadas e fora de um ciclo.
function botaoRevisao(v) {
  return apoio().revisoes && Progresso.podeRevisar(Estado.verVideo(v)) ? `<button class="botao" data-acao="colocarRevisao" data-id="${v.id}" data-dica="Volta em 1, 3, 7 e 21 dias">${icone('trocar')}Colocar na revisão</button>` : '';
}
function situacaoRevisao(v) {
  const { rev, visto } = Estado.verVideo(v);
  if (!apoio().revisoes || !visto || !rev) return '';
  if (rev.proxima) return `<p class="miudo">${icone('trocar', 'ic-linha')}Na revisão. A próxima é em ${dataCurta(rev.proxima)}${rev.proxima <= chaveDia() ? ' (hoje ou assim que couber no limite do dia)' : ''}.</p>`;
  return rev.passo >= PASSOS_REVISAO.length ? `<p class="miudo">${icone('certo', 'ic-linha')}Já passou pelas 4 revisões.</p>` : '';
}

/* ---------- exercícios ---------- */

function etiquetasExercicio(curso, ex) {
  return `<div class="etiquetas"><span class="etiqueta nivel" data-dica="Dificuldade ${ex.nivel} de 5">${[1, 2, 3, 4, 5].map(n => `<i class="${n <= ex.nivel ? 'cheio' : ''}"></i>`).join('')}${NOMES_NIVEL[ex.nivel]}</span>
    ${ex.motivo === 'revisao' ? '<span class="etiqueta">Revisão</span>' : ''}${ex.tipo && ex.tipo !== 'criar' ? `<span class="etiqueta">${NOMES_TIPO[ex.tipo]}</span>` : ''}${ex.topicos.slice(0, 3).map(t => `<span class="etiqueta">${esc(curso.nomesTopicos?.[t] || t)}</span>`).join('')}</div>`;
}

function casoTeste(caso, i, titulo) {
  return `<div class="caso"><h4>${titulo || `Teste ${i + 1}`}</h4><div class="caso-lados">
    ${caso.entrada ? `<div><span>Você digita</span><pre>${caso.entrada.map(x => esc(x)).join('\n')}</pre></div>` : ''}
    ${caso.codigo ? `<div><span>Cole no fim do seu código</span><pre class="codigo">${realcar(caso.codigo)}</pre></div>` : ''}
    <div>${caso.entrada || caso.codigo ? "<span>Deve aparecer</span>" : ""}<pre>${esc(caso.saida)}</pre></div></div></div>`;
}

function corpoExercicio(curso, ex, prefixo) {
  // Exercícios com IA não têm saída exata: em vez de exemplos, trazem uma lista do que conferir.
  const exemplos = ex.exemplos || [], prever = ex.tipo === 'prever', [primeiro, ...resto] = exemplos, usaInput = exemplos.some(e => e.entrada);
  const bloco = (nome, titulo, ic, html) => `<details class="revelar" data-chave="${prefixo}-${esc(ex.chave || ex.id)}-${nome}" ${UI.aberto(`${prefixo}-${ex.chave || ex.id}-${nome}`)}><summary>${icone(ic)}${titulo}${icone('abrir', 'giro')}</summary><div>${html}</div></details>`;
  return `<div class="enunciado">${formatar(ex.enunciado, { python: ex.tipo === 'prever' || ex.tipo === 'corrigir' })}</div>
    ${ex.conferir ? `<div class="caso conferir"><h4>${esc(ex.tituloConferir || 'Confira no resultado')}</h4><ul>${ex.conferir.map(c => `<li>${formatar(c)}</li>`).join('')}</ul><p class="miudo">${esc(ex.notaConferir ?? 'A resposta da IA muda a cada vez, por isso não existe um texto exato para comparar.')}</p></div>` : prever ? '' : casoTeste(primeiro, 0, primeiro.entrada || primeiro.codigo ? 'Exemplo' : 'Resultado esperado')}
    ${usaInput ? `<p class="miudo">As perguntas escritas dentro do <code>${curso.linguagem === 'javascript' ? 'prompt()' : 'input()'}</code> são livres e não aparecem no gabarito.</p>` : ''}
    <div class="revelacoes">
      ${bloco('dica', 'Ver dica', 'ideia', formatar(ex.dica))}
      ${prever ? bloco('resposta', 'Conferir a resposta', 'lista', casoTeste(primeiro, 0, 'Resposta')) : ''}
      ${resto.length ? bloco('testes', `Casos de teste (${resto.length})`, 'lista', resto.map((c, i) => casoTeste(c, i)).join('')) : ''}
      ${ex.passos ? bloco('solucao', 'Ver o passo a passo', 'lista', `<p class="miudo">Tente sozinho antes. Os nomes dos botões são os do GitHub Desktop, que é em inglês.</p>${formatar(ex.passos)}`)
        : prever ? '' : bloco('solucao', 'Ver solução', 'codigo', `<p class="miudo">Tente por pelo menos 15 minutos antes. Existem outras soluções corretas.</p><div class="com-copia"><button class="botao pequeno" data-acao="copiar">${icone('copiar')}Copiar</button><pre class="codigo">${realcar(ex.solucao)}</pre></div>`)}
      ${ex.terminal ? bloco('terminal', 'Versão com terminal (opcional, mais difícil)', 'codigo', `<p class="miudo">O curso não usa terminal. Faça isto só depois da versão sem terminal, no PowerShell, dentro da pasta do repositório.</p><div class="com-copia"><button class="botao pequeno" data-acao="copiar">${icone('copiar')}Copiar</button><pre class="codigo">${esc(ex.terminal)}</pre></div>`) : ''}
    </div>
    ${Catalogo.desafios[curso.id]?.some(d => d.id === ex.id) ? Reuso.linhaDaPratica(curso, 'projeto', ex.id) : Reuso.linhaDaPratica(curso, 'exercicio', ex.chave || `f:${ex.id}`)}${Travado.bloco(curso, ex, prefixo === 'semana' ? 's' : 'e')}
    ${ex.vitrine ? `<p class="miudo vitrine">${icone('bandeira')}<span>Terminou? Guarde o link do seu repositório (https://github.com/seu-usuario/nome-do-repositorio). Ele vai poder entrar na Vitrine de projetos.</span></p>` : ''}`;
}

// "Fiz este exercício". Depois de feito, vira "Feito em <data>" (sem festa) e aparece "Ainda não fiz".
function botaoFizExercicio(curso, ex) {
  const antes = Reuso.fez(curso, 'exercicio', ex.chave) && Pratica.registroDe(curso, ex.chave, 'exercicio');
  if (!antes) return `<button class="botao principal" data-acao="fizExercicio">${icone('certo')}Fiz este exercício</button>`;
  return `<span class="feito-grupo"><span class="botao feito-em" id="exercicio-feito-em" tabindex="-1" role="status">${icone('certo')}Feito em ${esc(dataCurta(antes.dia))}</span><button class="botao" data-acao="desfazerExercicio" data-id="${esc(ex.chave)}">Ainda não fiz</button></span>`;
}

// Os exercícios que você já fez neste curso, com a data. Fechada por padrão; some quando está vazia.
function listaExerciciosFeitos(feitos) {
  if (!feitos.length) return '';
  return `<details class="revelar exercicios-feitos" data-chave="exercicios-feitos" ${UI.aberto('exercicios-feitos')}><summary>${icone('certo')}Exercícios que você já fez (${feitos.length})${icone('abrir', 'giro')}</summary><div>
    <ul class="sugestoes-projeto">${feitos.map(({ f, ex }) => `<li><div><strong>${esc(ex.titulo)}</strong><small>Feito em ${esc(diaComAno(f.dia))}</small></div><button class="botao pequeno" data-acao="desfazerExercicio" data-id="${esc(ex.chave)}">Ainda não fiz</button></li>`).join('')}</ul>
    <p class="miudo">Marcou sem querer? Toque em "Ainda não fiz". O XP que você já ganhou fica, e marcar de novo não dá XP a mais.</p></div></details>`;
}

const botoesDeNivel = curso => NIVEIS_INICIAIS.map(([id, nome]) => `<button class="botao ${(Estado.curso(curso.id).nivel || 'basico') === id ? 'principal' : ''}" data-acao="nivelInicial" data-id="${id}">${nome}</button>`).join('');

function telaExercicios(curso) {
  const ex = Recomendador.doDia(curso), des = Recomendador.daSemana(curso), n = Recomendador.contagem(curso), opiniao = Estado.dados.exercicios[curso.id]?.atual?.opiniao;
  const lib = Recomendador.liberados(curso), nomes = curso.nomesTopicos || {}, feitos = Pratica.exerciciosFeitos(curso), quando = new Map(feitos.map(x => [Reuso.base(x.f.id), x.f.dia]));
  const todos = Recomendador.fixos(curso), topicos = [...new Set(todos.map(e => e.topicos[0]))];
  const lista = UI.topico ? todos.filter(e => e.topicos.includes(UI.topico)) : [];
  return `<div class="titulo-tela"><div><h1>Exercícios</h1><p class="suave">${esc(curso.textoExercicios || 'Escolhidos pelo que você já estudou. Aqui não há nada para marcar: faça no seu editor e compare com o gabarito.')}</p></div></div>
    ${cartaoPratica(curso)}
    ${cartaoRefazer(curso)}
    ${Estado.curso(curso.id).nivel ? '' : `<section class="cartao pergunta"><div><h2>Qual é o seu nível hoje?</h2><p class="suave">Serve só para acertar a dificuldade. Enquanto você não responde, vale o Básico. Dá para mudar em Ajustes.</p></div><div class="acoes">${botoesDeNivel(curso)}</div></section>`}
    <section class="cartao pratica" id="exercicio-do-dia">
      ${ex ? `<div class="titulo-secao"><h2>${esc(ex.titulo)}</h2>${etiquetasExercicio(curso, ex)}</div>${corpoExercicio(curso, ex, 'dia')}
      <footer><div class="opiniao" role="group" aria-label="Como estava a dificuldade?"><span>Como estava?</span>${[['facil', 'Fácil'], ['certo', 'No ponto'], ['dificil', 'Difícil']].map(([id, nome]) => `<button data-acao="opinar" data-id="${id}" aria-pressed="${opiniao === id}">${nome}</button>`).join('')}</div>
      <button class="botao" data-acao="outroExercicio" data-dica="Atalho: N">${icone('trocar')}Me dê outro exercício</button>${botaoFizExercicio(curso, ex)}</footer>` : `<p>${icone('cadeado')} ${esc(semExercicio(curso))}</p>`}
    </section>
    ${des ? `<section class="cartao pratica desafio"><div class="titulo-secao"><div><p class="suave">Desafio da semana, até ${dataCurta(somarDias(inicioDaSemana(chaveDia()), 6))}</p><h2>${esc(des.titulo)}</h2></div>${etiquetasExercicio(curso, des)}</div>
      <details class="revelar principal" data-chave="desafio-${des.id}" ${UI.aberto(`desafio-${des.id}`)}><summary>Abrir o desafio${icone('abrir', 'giro')}</summary><div>${corpoExercicio(curso, des, 'semana')}</div></details>
      <footer><span class="miudo">Um mini-projeto para fazer em vários dias.</span>${Catalogo.desafios[curso.id].length > 1 ? `<button class="botao" data-acao="outroDesafio">${icone('trocar')}Outro desafio</button>` : ''}</footer></section>` : ''}
    <section class="cartao">
      <div class="titulo-secao"><h2>Praticar por assunto</h2><span class="suave">${totalExercicios(n)}</span></div>
      <div class="topicos">${topicos.map(t => `<button data-acao="topico" data-id="${t}" aria-pressed="${UI.topico === t}" class="${t in lib ? '' : 'trancado'}">${t in lib ? '' : icone('cadeado')}${esc(nomes[t] || t)}</button>`).join('')}</div>
      ${lista.length ? `<ul class="banco">${lista.map(e => {
        const trava = Recomendador.bloqueio(curso, e, lib);
        return `<li>${trava ? `<div class="trancado"><span>${icone('cadeado')}${esc(e.titulo)}</span><small>${esc(trava.texto)}</small></div>` : `<button data-acao="abrirExercicio" data-id="f:${e.id}"><span>${quando.has(`f:${e.id}`) ? icone('certo') : ''}${esc(e.titulo)}</span><small>${NOMES_NIVEL[e.nivel]}${quando.has(`f:${e.id}`) ? ` · Feito em ${esc(dataCurta(quando.get(`f:${e.id}`)))}` : ''}</small></button>`}</li>`;
      }).join('')}</ul>${lista.some(e => !Recomendador.livre(e, lib)) ? '<p class="miudo">Os que têm cadeado abrem quando você marcar como assistido o vídeo que ensina o assunto.</p>' : ''}` : '<p class="miudo">Escolha um assunto para ver a lista.</p>'}
      ${listaExerciciosFeitos(feitos)}
    </section>
    ${cartaoDesafiosPraticos(curso)}`;
}

// "Mais de 400 exercícios para praticar" (abaixo de 100, o número exato).
const totalExercicios = n => { const total = n.fixos + n.cenarios + n.desafios; return total >= 100 ? `Mais de ${Math.floor(total / 100) * 100} exercícios para praticar` : `${plural(total, 'exercício', 'exercícios')} para praticar`; };

// Sem nenhum exercício liberado: diz qual vídeo abre o primeiro.
function semExercicio(curso) {
  const prox = Recomendador.proximoDesbloqueio(curso);
  return prox && !prox.semFonte.length ? `${prox.texto.replace('Desbloqueia', 'O primeiro exercício desbloqueia')}.` : 'Assista a um vídeo para liberar exercícios.';
}
