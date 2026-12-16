/* =====================================================================
   TELAS DE ESTUDO: hoje, aulas e exercícios (o mapa fica em telas-mapa.js)
   ---------------------------------------------------------------------
   Cada tela é uma função que devolve um texto HTML. Para reagir a cliques,
   os botões têm data-acao="nome", e a função com esse nome fica em app.js.
   ===================================================================== */

// Lembra coisas só da tela (não são salvas): blocos abertos, filtros etc.
const UI = {
  abertos: new Map(), filtro: 'todos', busca: '', periodo: 'semana', topico: '', historico: 14, paginas: 10, rascunhoCarta: '',
  vistaRoadmap: 'mapa', situacao: 'todos', recorte: null, focar: null, modulo: {},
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
  return `<section class="cartao foguinho ${seq.fechouHoje ? 'aceso' : ''}">
    <div class="foguinho-topo">
      ${anel(seq.fechouHoje ? 100 : pct, { tamanho: 148, traco: 7, classe: 'anel-fogo', dentro: chama(seq.fechouHoje, '', seq.atual) })}
      <div class="foguinho-numero"><strong>${contar(seq.atual, 'inteiro', 'sequencia')}</strong><span>${seq.atual === 1 ? 'dia seguido' : 'dias seguidos'}</span>
        <small>${seq.fechouHoje ? 'Dia fechado' : Progresso.descansoHoje() ? 'Dia de descanso' : 'O dia ainda está aberto'}</small></div>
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
  const p = Pomodoro.p, curso = Catalogo.cursos[p.curso], modulo = Progresso.modulo(curso, p.modulo);
  const opcao = (id, nome) => `<option value="${id}" ${p.video === id ? 'selected' : ''}>${esc(nome)}</option>`;
  const bloco = (nome, opcoes) => `<optgroup label="${esc(nome)}">${opcoes.join('')}</optgroup>`;
  const estudos = !modulo ? '' : modulo.secoes.map(s => bloco(s.nome, s.videos.map(v => opcao(v.id, v.titulo)))).join('')
    + [...new Set(modulo.itens.map(i => i.etapa))].map(e => bloco(`Fase ${e.fase}: ${e.nome}`, modulo.itens.filter(i => i.etapa === e).map(i => opcao(i.id, i.nome)))).join('');
  return `<label class="campo"><span>Curso</span><select data-mudou="pomoCurso" data-id="${local}">${listaDeCursos().map(c => `<option value="${c.id}" ${c === curso ? 'selected' : ''}>${esc(c.nome)}</option>`).join('')}</select></label>
        ${curso.modulos.length > 1 ? `<label class="campo"><span>Módulo</span><select data-mudou="pomoModulo" data-id="${local}"><option value="" ${modulo ? '' : 'selected'}>Nenhum</option>${curso.modulos.map(m => `<option value="${m.id}" ${m === modulo ? 'selected' : ''}>${esc(m.nome)}</option>`).join('')}</select></label>` : ''}
        ${modulo ? `<label class="campo"><span>Estudando</span><select data-mudou="pomoVideo" data-id="${local}"><option value="" ${p.video ? '' : 'selected'}>Estudo livre</option>${estudos}</select></label>` : ''}`;
}

// local: 'hoje' (grande), 'painel' ou 'inicio'. Serve para diferenciar os botões repetidos.
function cartaoPomodoro({ local = 'hoje' } = {}) {
  const p = Pomodoro.p, c = Pomodoro.config, parado = p.status === 'parado', rodando = p.status === 'rodando';
  const feitos = p.dia === chaveDia() ? p.ciclo : 0, noCiclo = p.fase === 'longa' ? c.ciclos : feitos % c.ciclos;
  const pct = 100 * Pomodoro.restante() / Math.max(1, Pomodoro.total());
  return `<section class="cartao pomodoro no-${local} fase-${p.fase} ${p.status}">
    <div class="pomodoro-fases" role="group" aria-label="Fase">${Object.entries(NOMES_FASE).map(([f, nome]) => `<button data-acao="pomoFase" data-id="${f}" aria-pressed="${p.fase === f}" ${parado || p.fase === f ? '' : 'disabled'}>${nome}</button>`).join('')}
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

function telaHoje(curso) {
  const tarefas = Progresso.tarefas(curso), ok = tarefas.filter(t => t.ok).length;
  const t = Progresso.totais(), meta = Estado.dados.config.metaMinutos, ex = Recomendador.doDia(curso);
  return `${avisoDoTopo(curso)}${cartaoPasso(curso)}${cartaoRevisoes()}${faixaModulos(curso)}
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
      <div class="acoes"><button class="botao principal" data-acao="lerExercicio">Ler o exercício</button><button class="botao" data-acao="outroExercicio">${icone('trocar')}Me dê outro</button></div>` : '<p class="suave">Assista a um vídeo para liberar exercícios.</p>'}
    </section>` : ''}

    <section class="cartao c5 meta-dia sem-painel">
      <div class="titulo-secao"><h2>Foco de hoje</h2><span class="suave">meta de ${meta} min</span></div>
      <p class="numero">${contar(t.hoje, 'duracao', 'foco-hoje')}</p>${barra(Math.min(100, t.hoje / 60 / meta * 100), 'Meta diária')}
      <dl class="trio"><div><dt>Semana</dt><dd>${duracao(t.semana)}</dd></div><div><dt>Mês</dt><dd>${duracao(t.mes)}</dd></div><div><dt>Ano</dt><dd>${duracao(t.ano)}</dd></div></dl>
    </section>

    <section class="cartao c12"><div class="titulo-secao"><h2>Calendário de constância</h2><button class="link" data-acao="ir" data-id="estatisticas">Ver estatísticas</button></div>${calendario()}</section>
  </div>`;
}

/* ---------- aulas ---------- */

// Miniatura que abre o vídeo no YouTube. Sem internet, a imagem some e fica só o fundo.
function miniatura(curso, v, classe = '') {
  const link = Progresso.linkVideo(curso, v);
  if (!link) return `<span class="mini vazia ${classe}"></span>`;
  return `<a class="mini ${classe}" data-abriu="${v.id}" href="${esc(link)}" target="_blank" rel="noopener" aria-label="Assistir no YouTube: ${esc(v.titulo)}" data-dica="Assistir no YouTube">
    ${v.youtube ? `<img src="https://i.ytimg.com/vi/${v.youtube}/mqdefault.jpg" width="320" height="180" alt="" loading="lazy" crossorigin="anonymous" referrerpolicy="no-referrer">` : ''}<span>${icone('play')}</span></a>`;
}

function botaoAssistir(curso, v) {
  const link = Progresso.linkVideo(curso, v);
  return link ? `<a class="botao principal" data-abriu="${v.id}" href="${esc(link)}" target="_blank" rel="noopener">${icone('play')}Assistir</a>` : '';
}

function linhaVideo(curso, v, tempo) {
  const dados = Estado.verVideo(v), visto = Boolean(dados.visto), vale = decimal(Progresso.vale(curso, v), 2);
  return `<li class="video ${v.tipo} ${visto ? 'visto' : ''}" data-video="${v.id}">
    ${marcador('video', v.id, visto, `Assistido: ${v.titulo}`)}
    ${miniatura(curso, v)}
    <button class="video-nome" data-acao="abrirVideo" data-id="${v.id}"><span>${esc(v.titulo)}</span>
      <small>${[esc(Progresso.duracaoVideo(curso, v)), tempo[v.id] ? `${duracao(tempo[v.id])} de foco` : ''].filter(Boolean).join(' · ')}</small></button>
    ${dados.nota?.trim() ? `<span class="tem-nota" data-dica="Tem anotação">${icone('nota')}</span>` : ''}
    <span class="forca ${v.nivel}" data-dica="${NOMES_IMPORTANCIA[v.nivel]}: vale ${vale}% do curso"><i></i><i></i><i></i></span>
    <span class="peso">${vale}%</span>
  </li>`;
}

function telaAulas(curso) {
  const prox = Progresso.proximoVideo(curso), tempo = Object.fromEntries(Progresso.tempoPorVideo(curso.id));
  const busca = UI.busca.trim().toLowerCase(), vistos = curso.videos.filter(v => Progresso.visto(curso, v)).length;
  const resta = Progresso.tempoDeVideo(curso, curso.videos.filter(v => !Progresso.visto(curso, v)));
  const passa = v => (!busca || v.titulo.toLowerCase().includes(busca)) && (UI.filtro === 'todos' || (UI.filtro === 'faltam' && !Progresso.visto(curso, v)) || (UI.filtro === 'essenciais' && v.nivel === 'alto') || (UI.filtro === 'notas' && Estado.verVideo(v).nota?.trim()));
  const filtrando = busca || UI.filtro !== 'todos';
  if (!curso.videos.length) return `<div class="titulo-tela"><h1>Aulas</h1></div><section class="cartao">${cursoVazio(curso)}</section>`;
  const modulos = curso.modulos.map((m, im) => {
    let parte = '';   // título que separa blocos de seções, como "Orientação a objetos"
    const secoes = m.secoes.map((s, is) => {
      if (s.parte) parte = `<h3 class="parte">${esc(s.parte)}</h3>${s.aviso && curso.roadmap ? `<p class="recado">${icone('ideia')}<span>${esc(s.aviso)} <a href="#/${curso.id}/roadmap">Abrir o mapa</a></span></p>` : ''}`;
      const lista = s.videos.filter(passa);
      if (!lista.length) return '';
      const titulo = parte, chave = `sec-${curso.id}-${im}-${is}`, feitos = s.videos.filter(v => Progresso.visto(curso, v)).length;
      parte = '';
      const atual = prox && prox.modulo === im && prox.secao === is;
      return `${titulo}<details class="secao" data-chave="${chave}" ${filtrando ? 'open' : UI.aberto(chave, atual)}><summary>${icone('abrir', 'giro')}<span><strong>${esc(s.nome)}</strong>${s.nota ? `<small>${esc(s.nota)}</small>` : ''}</span><em>${duracao(Progresso.tempoDeVideo(curso, s.videos))}</em><em>${feitos}/${s.videos.length}</em></summary><ul class="videos">${lista.map(v => linhaVideo(curso, v, tempo)).join('')}</ul></details>`;
    }).join('');
    if (!secoes) return '';
    const pct = Progresso.percentualModulo(curso, m);
    return `<section class="cartao modulo"><header><div><h2>${esc(m.nome)}</h2><p class="suave">${plural(m.videos.length, 'vídeo', 'vídeos')}, ${duracao(Progresso.tempoDeVideo(curso, m.videos))}. Vale ${decimal(Progresso.pesoModulo(curso, m))}% do curso.</p></div>${anel(pct, { tamanho: 64, traco: 6, dentro: `<b>${decimal(pct, 0)}%</b>` })}</header>${secoes}</section>`;
  }).join('');
  const semVideo = curso.modulos.filter(m => !m.videos.length && m.conta.length);
  return `<div class="titulo-tela"><div><h1>Aulas</h1><p class="suave">${vistos} de ${curso.videos.length} vídeos assistidos${resta ? `, faltam ${duracao(resta)}` : ''}. Cada um pesa conforme a importância.</p></div><a class="botao" href="#/${curso.id}/pesos">${icone('ajustes')}Editar pesos</a></div>
    <div class="filtros"><input type="search" id="busca" placeholder="Buscar vídeo" aria-label="Buscar vídeo" value="${esc(UI.busca)}" data-digitou="busca">
      <div class="grupo" role="group" aria-label="Filtro">${[['todos', 'Todos'], ['faltam', 'Faltam'], ['essenciais', 'Essenciais'], ['notas', 'Com anotação']].map(([id, n]) => `<button data-acao="filtro" data-id="${id}" aria-pressed="${UI.filtro === id}">${n}</button>`).join('')}</div></div>
    ${modulos || '<div class="cartao vazio"><p>Nenhum vídeo com esse filtro.</p></div>'}
    ${semVideo.length && !filtrando ? `<section class="cartao sem-video"><h2>Módulos que ainda não têm vídeos</h2><p class="suave">Neles o progresso vem dos tópicos do mapa.</p><div class="acoes">${semVideo.map(m => `<button class="botao" data-acao="abrirModulo" data-id="${m.id}">${icone(m.icone)}${esc(m.nome)}</button>`).join('')}</div></section>` : ''}`;
}

function janelaVideo(curso, v) {
  const d = Estado.verVideo(v), visto = Boolean(d.visto);
  return `<p class="suave">${esc(curso.modulos[v.modulo].nome)}</p><h2>${esc(v.titulo)}</h2>
    <div>${miniatura(curso, v, 'janela')}</div>
    <div class="etiquetas"><span class="etiqueta ${v.nivel}">${NOMES_IMPORTANCIA[v.nivel]}</span>${v.topicos.map(t => `<span class="etiqueta">${esc(curso.nomesTopicos?.[t] || t)}</span>`).join('')}${visto ? `<span class="etiqueta">visto em ${dataCurta(chaveDia(new Date(d.visto)))}</span>` : ''}</div>
    ${apoio().resumo || d.resumo ? `<label class="campo"><span>O que ficou na memória</span><textarea id="resumo" rows="2" maxlength="600" data-digitou="resumo" data-id="${v.id}" placeholder="Uma ou duas frases. ${apoio().revisoes ? 'Com isso, o vídeo entra nas revisões.' : ''}">${esc(d.resumo?.texto || '')}</textarea></label>` : ''}
    <label class="campo"><span>Anotações</span><textarea id="nota" rows="9" data-digitou="nota" data-id="${v.id}" placeholder="O que você aprendeu? O que ficou confuso?">${esc(d.nota || '')}</textarea></label>
    <div class="campos">
      <label class="campo"><span>Peso no curso (%)</span><input type="number" min="0" max="100" step="any" value="${Math.round(Progresso.peso(curso, v) * 1000) / 1000}" data-mudou="peso" data-id="${v.id}"></label>
      <label class="campo"><span>Duração</span><input type="text" maxlength="12" placeholder="ex.: 24:10" value="${esc(Progresso.duracaoVideo(curso, v))}" data-mudou="duracao" data-id="${v.id}"></label>
      <label class="campo largo"><span>Link do vídeo</span><input type="url" placeholder="https://" value="${esc(d.link || Progresso.linkVideo(curso, v))}" data-mudou="link" data-id="${v.id}"></label>
    </div>
    <div class="acoes">${botaoAssistir(curso, v)}<button class="botao" data-acao="video" data-id="${v.id}">${icone('certo')}${visto ? 'Desmarcar' : 'Marcar como assistido'}</button>
      <button class="botao" data-acao="estudarVideo" data-id="${v.id}">${icone('relogio')}Pomodoro neste vídeo</button></div>`;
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
    ${ex.conferir ? `<div class="caso conferir"><h4>Confira no resultado</h4><ul>${ex.conferir.map(c => `<li>${formatar(c)}</li>`).join('')}</ul><p class="miudo">A resposta da IA muda a cada vez, por isso não existe um texto exato para comparar.</p></div>` : prever ? '' : casoTeste(primeiro, 0, primeiro.entrada || primeiro.codigo ? 'Exemplo' : 'Resultado esperado')}
    ${usaInput ? '<p class="miudo">As perguntas escritas dentro do <code>input()</code> são livres e não aparecem no gabarito.</p>' : ''}
    <div class="revelacoes">
      ${bloco('dica', 'Ver dica', 'ideia', formatar(ex.dica))}
      ${prever ? bloco('resposta', 'Conferir a resposta', 'lista', casoTeste(primeiro, 0, 'Resposta')) : ''}
      ${resto.length ? bloco('testes', `Casos de teste (${resto.length})`, 'lista', resto.map((c, i) => casoTeste(c, i)).join('')) : ''}
      ${prever ? '' : bloco('solucao', 'Ver solução', 'codigo', `<p class="miudo">Tente por pelo menos 15 minutos antes. Existem outras soluções corretas.</p><div class="com-copia"><button class="botao pequeno" data-acao="copiar">${icone('copiar')}Copiar</button><pre class="codigo">${realcar(ex.solucao)}</pre></div>`)}
    </div>`;
}

const botoesDeNivel = curso => NIVEIS_INICIAIS.map(([id, nome]) => `<button class="botao ${(Estado.curso(curso.id).nivel || 'basico') === id ? 'principal' : ''}" data-acao="nivelInicial" data-id="${id}">${nome}</button>`).join('');

function telaExercicios(curso) {
  const ex = Recomendador.doDia(curso), des = Recomendador.daSemana(curso), n = Recomendador.contagem(curso), opiniao = Estado.dados.exercicios[curso.id]?.atual?.opiniao;
  const lib = Recomendador.liberados(curso), nomes = curso.nomesTopicos || {};
  const todos = Recomendador.fixos(curso), topicos = [...new Set(todos.map(e => e.topicos[0]))];
  const lista = UI.topico ? todos.filter(e => e.topicos.includes(UI.topico)) : [];
  return `<div class="titulo-tela"><div><h1>Exercícios</h1><p class="suave">Escolhidos pelo que você já estudou. Aqui não há nada para marcar: faça no seu editor e compare com o gabarito.</p></div></div>
    ${Estado.curso(curso.id).nivel ? '' : `<section class="cartao pergunta"><div><h2>Qual é o seu nível hoje?</h2><p class="suave">Serve só para acertar a dificuldade. Enquanto você não responde, vale o Básico. Dá para mudar em Ajustes.</p></div><div class="acoes">${botoesDeNivel(curso)}</div></section>`}
    <section class="cartao pratica" id="exercicio-do-dia">
      ${ex ? `<div class="titulo-secao"><h2>${esc(ex.titulo)}</h2>${etiquetasExercicio(curso, ex)}</div>${corpoExercicio(curso, ex, 'dia')}
      <footer><div class="opiniao" role="group" aria-label="Como estava a dificuldade?"><span>Como estava?</span>${[['facil', 'Fácil'], ['certo', 'No ponto'], ['dificil', 'Difícil']].map(([id, nome]) => `<button data-acao="opinar" data-id="${id}" aria-pressed="${opiniao === id}">${nome}</button>`).join('')}</div>
      <button class="botao" data-acao="outroExercicio" data-dica="Atalho: N">${icone('trocar')}Me dê outro exercício</button></footer>` : '<p>Assista a um vídeo para liberar exercícios.</p>'}
    </section>
    ${des ? `<section class="cartao pratica desafio"><div class="titulo-secao"><div><p class="suave">Desafio da semana, até ${dataCurta(somarDias(inicioDaSemana(chaveDia()), 6))}</p><h2>${esc(des.titulo)}</h2></div>${etiquetasExercicio(curso, des)}</div>
      <details class="revelar principal" data-chave="desafio-${des.id}" ${UI.aberto(`desafio-${des.id}`)}><summary>Abrir o desafio${icone('abrir', 'giro')}</summary><div>${corpoExercicio(curso, des, 'semana')}</div></details>
      <footer><span class="miudo">Um mini-projeto para fazer em vários dias.</span><button class="botao" data-acao="outroDesafio">${icone('trocar')}Outro desafio</button></footer></section>` : ''}
    <section class="cartao">
      <div class="titulo-secao"><h2>Praticar por assunto</h2><span class="suave">${n.fixos} exercícios, ${n.modelos} modelos com ${n.cenarios} histórias, ${n.desafios} desafios</span></div>
      <div class="topicos">${topicos.map(t => `<button data-acao="topico" data-id="${t}" aria-pressed="${UI.topico === t}" class="${t in lib ? '' : 'trancado'}">${t in lib ? '' : icone('cadeado')}${esc(nomes[t] || t)}</button>`).join('')}</div>
      ${lista.length ? `<ul class="banco">${lista.map(e => { const livre = e.requer.every(t => t in lib); return `<li><button data-acao="abrirExercicio" data-id="f:${e.id}"><span>${livre ? '' : icone('cadeado')}${esc(e.titulo)}</span><small>${NOMES_NIVEL[e.nivel]}</small></button></li>`; }).join('')}</ul>${lista.some(e => e.requer.some(t => !(t in lib))) ? '<p class="miudo">O cadeado avisa que o exercício usa algo que você ainda não viu. Dá para abrir mesmo assim.</p>' : ''}` : '<p class="miudo">Escolha um assunto para ver a lista.</p>'}
    </section>`;
}
