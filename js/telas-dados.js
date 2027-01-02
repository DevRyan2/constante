/* =====================================================================
   TELAS DE DADOS: estatísticas, conquistas, ajustes e pesos
   ===================================================================== */

/* ---------- estatísticas ---------- */

function dadosDoPeriodo(periodo, cursoId) {
  const porDia = Progresso.segundosPorDia(cursoId), hoje = chaveDia(), meta = Estado.dados.config.metaMinutos;
  const min = dia => (porDia[dia] || 0) / 60;
  if (periodo === 'semana') {
    const ini = inicioDaSemana(hoje);
    return { meta, dados: Array.from({ length: 7 }, (_, i) => { const d = somarDias(ini, i); return { rotulo: DIAS[(i + 1) % 7], valor: min(d), dica: `${dataCurta(d)}: ${duracao(min(d) * 60)}`, destaque: d === hoje }; }) };
  }
  if (periodo === 'mes') {
    const [a, m] = hoje.split('-').map(Number), n = new Date(a, m, 0).getDate();
    return { meta, dados: Array.from({ length: n }, (_, i) => { const d = `${hoje.slice(0, 8)}${String(i + 1).padStart(2, '0')}`; return { rotulo: i + 1, valor: min(d), dica: `${dataCurta(d)}: ${duracao(min(d) * 60)}`, destaque: d === hoje }; }) };
  }
  const ano = hoje.slice(0, 4), meses = Array(12).fill(0);
  for (const [dia, seg] of Object.entries(porDia)) if (dia.startsWith(ano)) meses[Number(dia.slice(5, 7)) - 1] += seg / 60;
  return { meta: 0, dados: meses.map((v, i) => ({ rotulo: MESES[i], valor: v, dica: `${MESES[i]}: ${duracao(v * 60)}`, destaque: i === Number(hoje.slice(5, 7)) - 1 })) };
}

// Sequência e consistência lado a lado: se uma recomeça, a outra mostra que nada se perdeu.
function cartaoConstancia() {
  const seq = Progresso.sequencia(), t = apoio().consistencia && textoConsistencia();
  return `<section class="cartao c12 constancia"><div class="titulo-secao"><h2>Constância</h2><span class="suave">Soma todos os cursos</span></div>
    <dl class="quarteto"><div><dt>Sequência atual</dt><dd>${plural(seq.atual, 'dia', 'dias')}</dd></div><div><dt>Recorde</dt><dd>${plural(seq.recorde, 'dia', 'dias')}</dd></div>${t ? `<div><dt>Dias com estudo</dt><dd>${t.mes}</dd></div><div><dt>Esta semana</dt><dd>${t.semana}</dd></div>` : ''}${apoio().semana ? `<div><dt>Semanas na meta</dt><dd>${Progresso.semanasCumpridas()}</dd></div>` : ''}</dl></section>`;
}

// A mesma tela serve para a plataforma e para cada curso. O que muda é o filtro.
function telaEstatisticas(curso) {
  for (const { curso: { id } } of Planos.lista()) if (Estado.dados.sessoes.some(s => s.curso === id && s.video)) Planos.com(id, () => Cederj.trazer());   // os nomes das aulas do Cederj e do Química e Física
  const so = recorte(curso), id = so?.id, geral = Progresso.totais();
  const t = Progresso.totais(id), meta = Estado.dados.config.metaMinutos, g = dadosDoPeriodo(UI.periodo, id);
  const segundos = Progresso.segundosPorDia(id), videos = Progresso.videosPorDia(id);
  const dias = [...new Set([...Object.keys(segundos), ...Object.keys(videos), ...Object.keys(Estado.dados.dias).filter(d => Estado.dados.dias[d].congelado || Estado.dados.dias[d].descanso)])].sort().reverse();
  const porModulo = so ? Progresso.tempoPorModulo(id) : [], porCurso = Progresso.tempoPorCurso(), porVideo = Progresso.rankingVideos(id).slice(0, 8);
  const ranking = (itens, nome) => itens.length ? `<ul class="ranking">${itens.map(x => `<li><div class="linha"><span>${esc(nome(...x))}</span><b>${duracao(x.at(-1))}</b></div>${barra(x.at(-1) / itens[0].at(-1) * 100, nome(...x))}</li>`).join('')}</ul>` : '<p class="suave">Complete um Pomodoro para ver os dados aqui.</p>';
  const pctMeta = Math.min(100, geral.hoje / 60 / meta * 100), totalPeriodo = { semana: t.semana, mes: t.mes, ano: t.ano }[UI.periodo];
  return `<div class="titulo-tela"><div><h1>Estatísticas</h1><p class="suave">Só o tempo de foco conta. As pausas ficam de fora.</p></div>${filtroDeCurso(curso)}</div>
    <div class="grade">
      ${cartaoConstancia()}
      ${cartaoPrevisao(so)}
      <section class="cartao c5 meta-edita">${anel(pctMeta, { tamanho: 112, traco: 9, dentro: `<b>${decimal(pctMeta, 0)}%</b>` })}<div><h2>${contar(geral.hoje, 'duracao', 'est-hoje')} hoje</h2>${so && listaDeCursos().length > 1 ? `<p class="miudo">${duracao(t.hoje)} em ${esc(so.nome)}. A meta soma todos os cursos.</p>` : ''}<label class="campo em-linha"><span>Meta diária</span><input type="number" min="5" max="720" step="5" value="${meta}" data-config="metaMinutos"><span>min</span></label></div></section>
      <section class="cartao c7"><dl class="quarteto"><div><dt>Semana</dt><dd>${contar(t.semana, 'duracao', 'est-semana')}</dd></div><div><dt>Mês</dt><dd>${contar(t.mes, 'duracao', 'est-mes')}</dd></div><div><dt>Ano</dt><dd>${contar(t.ano, 'duracao', 'est-ano')}</dd></div><div><dt>Desde o início</dt><dd>${contar(t.tudo, 'duracao', 'est-tudo')}</dd></div></dl></section>
      <section class="cartao c12"><div class="titulo-secao"><h2>Horas de foco</h2><div class="grupo" role="group" aria-label="Período">${[['semana', 'Semana'], ['mes', 'Mês'], ['ano', 'Ano']].map(([id, n]) => `<button data-acao="periodo" data-id="${id}" aria-pressed="${UI.periodo === id}">${n}</button>`).join('')}</div></div>
        ${graficoBarras(g.dados, { meta: g.meta, resumo: `Foco no período: ${duracao(totalPeriodo)}. Os valores por dia estão no histórico abaixo.` })}</section>
      <section class="cartao c12"><div class="titulo-secao"><h2>Calendário de constância</h2><span class="suave">${plural(t.diasAtivos, 'dia com foco', 'dias com foco')}</span></div>${calendario(id)}<p class="miudo">A cor compara o dia com a sua meta. Cada vídeo assistido vale como 10 minutos.</p></section>
      ${cartaoMelhorHorario()}
      ${so ? '' : cartaoInglesNasEstatisticas() + planosNasEstatisticas()}
      ${so && so.modulos.length > 1 ? `<section class="cartao c6"><h2>Tempo por módulo</h2>${ranking(porModulo, m => Progresso.modulo(so, m)?.nome || 'Estudo livre')}</section>`
        : `<section class="cartao c6"><h2>Tempo por curso</h2>${ranking(porCurso, c => Contexto.curso(c) || 'Estudo livre')}</section>`}
      <section class="cartao c6"><h2>Tempo por aula ou tópico</h2>${ranking(porVideo, (c, v) => Contexto.aula(c, v) || (Catalogo.cursos[c] ? `${Catalogo.cursos[c].nome}, sem aula aberta` : Contexto.curso(c) || 'Estudo livre'))}</section>
      ${cartaoSessoesHoje(id)}
      <section class="cartao c12"><h2>Histórico por dia</h2>${dias.length ? `<div class="tabela-rolagem"><table><thead><tr><th>Dia</th><th>Foco</th><th>Pomodoros</th><th>Vídeos</th><th>Situação</th></tr></thead><tbody>${dias.slice(0, UI.historico).map(d => { const r = Estado.dados.dias[d] || {}; return `<tr><td>${dataCurta(d)} <small>${DIAS[dataDaChave(d).getDay()]}</small></td><td>${duracao(segundos[d] || 0)}</td><td>${Progresso.pomodorosDoDia(d, id)}</td><td>${videos[d] || 0}</td><td>${r.fechado ? (r.dificil ? 'Fechado, dia difícil' : 'Fechado') : r.congelado ? 'Congelado' : r.descanso ? 'Descanso' : d === chaveDia() ? 'Em aberto' : 'Com estudo'}</td></tr>`; }).join('')}</tbody></table></div>${dias.length > UI.historico ? '<button class="link" data-acao="maisHistorico">Mostrar mais dias</button>' : ''}` : '<p class="suave">O histórico começa no seu primeiro dia de estudo.</p>'}</section>
    </div>`;
}

// As sessões de foco de hoje, uma por linha. Uma sessão errada sai com o X (as outras ficam iguais).
function cartaoSessoesHoje(cursoId) {
  const hoje = chaveDia(), p = Pomodoro.p, rodando = p.status !== 'parado' && p.fase === 'foco' ? p.id : null;
  const lista = Estado.dados.sessoes.map((s, i) => ({ s, i })).filter(({ s }) => s.dia === hoje && (!cursoId || s.curso === cursoId));
  if (!lista.length) return '';
  const focos = new Set(lista.map(({ s }) => s.id)).size, trechos = id => lista.filter(({ s }) => s.id === id).length;   // um foco com dois cursos aparece em duas linhas
  const inicio = s => { const n = Number(s.id); return n && chaveDia(new Date(n)) === hoje ? hora(n) : 'antes da meia-noite'; };
  return `<section class="cartao c12"><div class="titulo-secao"><h2>Sessões de foco de hoje</h2><span class="suave">${plural(focos, 'sessão', 'sessões')}</span></div>
    <ul class="sessoes-hoje">${[...lista].reverse().map(({ s, i }) => `<li><div><strong>${duracao(s.seg)}</strong><small>${trechos(s.id) > 1 ? 'Parte do foco que começou' : 'Começou'} ${inicio(s)} · ${esc(Contexto.texto(s) || 'Estudo livre')}${s.completo ? ' · Pomodoro completo' : ''}</small></div>
      ${s.id === rodando ? '<span class="etiqueta">em andamento</span>' : `<button class="botao-icone" data-acao="removerSessao" data-id="${i}" aria-label="Remover a sessão de ${duracao(s.seg)}" data-dica="Remover sessão">${icone('fechar')}</button>`}</li>`).join('')}</ul>
    <p class="miudo">Marcou foco sem estar estudando? Remova a sessão. Isso não mexe nas outras.</p></section>`;
}

/* ---------- conquistas ---------- */

const quantoFalta = c => c.meta === 1 ? 'Falta 1 passo' : `${decimal(c.valor)} de ${decimal(c.meta, 0)}`;

function telaConquistas(curso) {
  for (const { plano } of Planos.usados()) if (!plano.pronto && !plano.erro) plano.carregar().then(() => { if (rota().aba === 'conquistas' && !$('dialog[open]')) desenhar(); }).catch(() => {});   // sem o conteúdo, o "quanto falta" do curso ficaria em 0
  const so = recorte(curso), lista = Progresso.listaConquistas(so), ganhas = lista.filter(c => c.ganhou).length;
  const grupos = [...new Set(lista.map(c => c.grupo))], [proxima] = Progresso.proximasConquistas(so, 1);
  return `<div class="titulo-tela"><div><h1>Conquistas</h1><p class="suave">${ganhas} de ${lista.length} conquistadas. Uma conquista ganha é sua para sempre.</p></div>${filtroDeCurso(curso)}</div>
    ${cartaoNivel()}
    ${Selos.secaoConquistas(so)}
    ${proxima ? `<section class="cartao proxima-conquista rar-${proxima.raridade}"><span class="selo-desenho bloqueada">${desenhoConquista(proxima)}</span><div><p class="suave">Próxima conquista</p><h2>${esc(proxima.nome)}</h2><p class="suave">${esc(proxima.texto)}</p>${barra(Math.min(100, proxima.valor / proxima.meta * 100), 'Próxima conquista')}<small>${quantoFalta(proxima)}</small></div></section>` : ''}
    ${filtroDeNivel(lista)}
    ${grupos.map(g => {
      const cartoes = lista.filter(c => c.grupo === g && passaNoNivel(c)).map(cartaoConquista).join('');
      return cartoes ? `<section><h2 class="solto">${esc(g)}</h2><div class="selos">${cartoes}</div></section>` : '';
    }).join('') || '<p class="suave">Nenhuma conquista neste nível ainda.</p>'}`;
}

/* ---------- níveis: Comum (bronze), Rara (prata), Épica (roxo) e Lendária (dourado) ---------- */

// Secreta: aparece como "???" até ser ganha, sem revelar nem o nível.
const secreta = c => c.surpresa && !c.ganhou;
const passaNoNivel = c => UI.nivelConquista === 'todos' || (UI.nivelConquista === 'secretas' ? c.surpresa : !secreta(c) && String(c.raridade) === UI.nivelConquista);

function filtroDeNivel(lista) {
  const contar = filtro => { const l = lista.filter(filtro); return `${l.filter(c => c.ganhou).length} de ${l.length}`; };
  const botoes = [['todos', 'Todas', contar(() => true)], ...RARIDADES.map((nome, r) => [String(r), nome, contar(c => c.raridade === r && !secreta(c))]), ['secretas', 'Secretas:', `${contar(c => c.surpresa)} descobertas`]];
  return `<div class="grupo niveis-conquista" role="group" aria-label="Filtrar por nível">${botoes.map(([id, nome, n]) => `<button class="${/^\d$/.test(id) ? `rar-${id}` : ''}" data-acao="nivelConquista" data-id="${id}" aria-pressed="${UI.nivelConquista === id}">${/^\d$/.test(id) ? '<i aria-hidden="true"></i>' : ''}${nome} <small>${n}</small></button>`).join('')}</div>`;
}

// O que aparece ao passar o mouse ou ao chegar pelo Tab.
function dicaConquista(c) {
  if (secreta(c)) return 'Algo especial te espera.';
  const nivel = `Nível: ${RARIDADES[c.raridade]}.`;
  if (c.ganhou) return `${c.nome}. ${c.texto}. ${nivel} Conquistada em ${new Date(Estado.dados.conquistas[c.id]).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}.`;
  return `${c.nome}. ${nivel} Para ganhar: ${c.texto}.${c.meta > 1 ? ` Agora: ${decimal(c.valor)} de ${decimal(c.meta, 0)}.` : ''}`;
}

function cartaoConquista(c) {
  const s = secreta(c), pct = Math.min(100, c.valor / c.meta * 100);
  return `<article class="cartao selo-cartao rar-${c.raridade} ${c.ganhou ? 'ganhou' : 'bloqueada'} ${s ? 'secreta' : ''}" tabindex="0" data-dica="${esc(dicaConquista(c))}">
    <span class="selo-desenho">${desenhoConquista(c)}</span>
    <span class="raridade">${s ? 'Secreta' : RARIDADES[c.raridade]}${c.ganhou ? '' : ' · bloqueada'}</span>
    <h3>${s ? '???' : esc(c.nome)}</h3><p>${s ? '???' : esc(c.texto)}</p>
    ${c.ganhou ? `<small>${dataCurta(chaveDia(new Date(Estado.dados.conquistas[c.id])))}</small>` : s || c.meta === 1 ? '' : `${barra(pct, c.nome)}<small>${quantoFalta(c)}</small>`}
  </article>`;
}

/* ---------- ajustes ---------- */

const numero = (nome, caminho, valor, min, max, sufixo = '') => `<label class="campo em-linha"><span>${nome}</span><input type="number" min="${min}" max="${max}" value="${valor}" data-config="${caminho}">${sufixo ? `<span>${sufixo}</span>` : ''}</label>`;
const chaveLiga = (nome, caminho, ligado, ajuda = '') => `<label class="liga"><span>${nome}${ajuda ? `<small>${ajuda}</small>` : ''}</span><input type="checkbox" role="switch" ${ligado ? 'checked' : ''} data-config="${caminho}"></label>`;

// Seções dos Ajustes: [id, nome, ícone, outras palavras para o Ctrl+K]. O endereço #/ajustes/conta abre já na seção.
const secoesDeAjustes = curso => [
  ...(curso ? [['curso', 'Este curso', curso.icone, 'checklist nível prática']] : []),
  ['pomodoro', 'Pomodoro', 'relogio', 'foco pausa som alarme meta do dia regra chama'],
  ['aparencia', 'Aparência e efeitos', 'sol', 'tema claro escuro efeitos cinema'],
  ['avisos', 'Notificações e novidades', 'faisca', 'dica do dia lembrete notificação mini-check'],
  ['copia', 'Cópia de segurança e dados', 'baixar', 'backup exportar importar restaurar cópias'],
  ...(Nuvem.configurada() && !curso ? [['conta', 'Conta', 'pessoa', 'nuvem entrar sair login privacidade sincronizar']] : []),
  ['avancado', 'Avançado', 'ajustes', 'vídeos player congelador descanso plano memória revisões diário pesos versão'],
  ...(Dono.ligado() ? [['dono', 'Dono', 'ferramenta', 'alterações dos cursos']] : []),
];
// Abre uma seção (e fecha as outras) e leva a tela até ela.
function abrirAjuste(id) {
  const alvo = $(`.ajuste[data-chave="ajuste-${CSS.escape(id)}"]`);
  if (!alvo) return;
  $$('.ajuste[open]').forEach(x => { if (x !== alvo) { x.open = false; UI.abertos.set(x.dataset.chave, false); } });
  alvo.open = true; UI.abertos.set(alvo.dataset.chave, true);
  alvo.scrollIntoView({ block: 'start' });
  $('summary', alvo).focus({ preventScroll: true });
}

// Dentro de um curso aparecem também a checklist e as opções dele.
function telaAjustes(curso) {
  const c = Estado.dados.config, p = c.pomodoro, copias = Estado.copias(), dados = curso && Estado.curso(curso.id);
  const notificacoes = !Aviso.disponivel() ? 'Funcionam no site publicado.' : Notification.permission === 'denied' ? 'Bloqueadas no navegador. Libere no cadeado ao lado do endereço.' : 'Aparecem mesmo com a aba escondida.';
  const secoes = secoesDeAjustes(curso);
  const corpo = {
    curso: () => `<section class="cartao"><h2>Checklist diária</h2><p class="suave">Só de ${esc(curso.nome)}. Reinicia todo dia, e as automáticas se marcam sozinhas.</p>
        <ul class="editar-tarefas">${dados.tarefas.map(t => `<li>${t.tipo === 'manual' ? `<input type="text" maxlength="80" value="${esc(t.texto)}" data-mudou="textoTarefa" data-id="${esc(t.id)}" aria-label="Texto da tarefa">` : `<span>${{ videos: 'Assistir vídeos', pomodoros: 'Completar Pomodoros', minutos: 'Minutos de foco', exercicio: 'Abrir o exercício do dia' }[t.tipo] || 'Tarefa'}</span>${t.tipo === 'exercicio' ? '' : `<input type="number" min="1" max="720" value="${Number(t.meta) || 1}" data-mudou="metaTarefa" data-id="${esc(t.id)}" aria-label="Quantidade">`}`}<button class="botao-icone" data-acao="apagarTarefa" data-id="${esc(t.id)}" aria-label="Apagar tarefa">${icone('lixo')}</button></li>`).join('')}</ul>
        <label class="campo"><span>Adicionar tarefa</span><select data-mudou="novaTarefa"><option value="">Escolha o tipo</option><option value="manual">Texto livre</option><option value="videos">Assistir vídeos</option><option value="pomodoros">Completar Pomodoros</option><option value="minutos">Minutos de foco</option><option value="exercicio">Abrir o exercício do dia</option></select></label></section>
      ${Recomendador.tem(curso) ? `<section class="cartao"><h2>Exercícios</h2><div class="campo"><span>Seu nível nos exercícios</span><div class="acoes">${botoesDeNivel(curso)}</div></div></section>` : ''}
      ${ajustesPratica(curso)}
      ${Reuso.ajuste(curso)}`,
    pomodoro: () => `<section class="cartao"><h2>Tempos e som</h2>
        <div class="campos">${numero('Foco', 'pomodoro.foco', p.foco, 1, 180, 'min')}${numero('Pausa curta', 'pomodoro.curta', p.curta, 1, 60, 'min')}${numero('Pausa longa', 'pomodoro.longa', p.longa, 1, 120, 'min')}${numero('Ciclos até a pausa longa', 'pomodoro.ciclos', p.ciclos, 1, 12)}</div>
        ${chaveLiga('Escurecer a tela na pausa', 'pomodoro.escurecer', p.escurecer, 'Quando o foco acaba, a pausa começa sozinha e o tempo dela aparece no meio da tela. Dá para fechar a qualquer momento')}
        ${chaveLiga('Iniciar a pausa sozinha', 'pomodoro.autoPausa', p.autoPausa || p.escurecer, p.escurecer ? 'Já acontece com "Escurecer a tela na pausa" ligado' : '').replace('data-config="pomodoro.autoPausa"', `data-config="pomodoro.autoPausa" ${p.escurecer ? 'disabled' : ''}`)}
        <p class="miudo">No celular, com a tela apagada, o site pode contar um pouco menos de foco: ele só sabe o tempo em que esteve aberto.</p>
        <div class="campos"><label class="campo"><span>Som do alarme</span><select data-config="pomodoro.som">${[['sino', 'Sino'], ['digital', 'Digital'], ['suave', 'Suave'], ['nenhum', 'Sem som']].map(([v, n]) => `<option value="${v}" ${p.som === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <label class="campo"><span>Volume</span><input type="range" min="0" max="100" value="${p.volume}" data-config="pomodoro.volume"></label></div>
        <button class="botao" data-acao="testarSom">Testar som</button>
        <p class="miudo">Mudanças de tempo valem a partir da próxima fase.</p></section>
      <section class="cartao"><h2>O que fecha o dia</h2><p class="suave">A chama acende quando a regra é cumprida. Use 0 para ignorar uma condição.</p>
        <div class="campos">${numero('Pomodoros completos', 'regra.pomodoros', c.regra.pomodoros, 0, 20)}${numero('Vídeos assistidos', 'regra.videos', c.regra.videos, 0, 20)}${numero('Minutos de foco', 'regra.minutos', c.regra.minutos, 0, 720)}</div>
        <label class="campo"><span>Para fechar, preciso cumprir</span><select data-config="regra.modo"><option value="qualquer" ${c.regra.modo === 'qualquer' ? 'selected' : ''}>qualquer uma delas</option><option value="todas" ${c.regra.modo === 'todas' ? 'selected' : ''}>todas elas</option></select></label>
        <p class="miudo">Hoje: ${regraEmTexto()}. Mudar a regra não altera dias passados.</p>
        ${numero('Meta diária de foco', 'metaMinutos', c.metaMinutos, 5, 720, 'min')}</section>`,
    aparencia: () => `<section class="cartao"><h2>Aparência</h2>
        <div class="campos"><label class="campo"><span>Tema</span><select data-config="tema"><option value="escuro" ${c.tema === 'escuro' ? 'selected' : ''}>Escuro</option><option value="claro" ${c.tema === 'claro' ? 'selected' : ''}>Claro</option></select></label>
        <label class="campo"><span>Efeitos visuais</span><select data-config="efeitos">${[['auto', 'Seguir o sistema'], ['ligados', 'Ligados'], ['desligados', 'Desligados']].map(([v, n]) => `<option value="${v}" ${c.efeitos === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
        <p class="miudo">${Efeitos.sistemaCalmo.matches ? 'Seu sistema está pedindo menos movimento. Escolha "Ligados" para ver os efeitos mesmo assim.' : 'Fundo animado, fagulhas e inclinação dos cartões aparecem só em tela grande com mouse.'}</p>
        <label class="liga"><span>Modo simples</span><input type="checkbox" role="switch" ${Modo.simples() ? 'checked' : ''} data-mudou="modoSimples"></label></section>`,
    avisos: () => `<section class="cartao"><h2>Notificações e novidades</h2>
        ${chaveLiga('Notificações do sistema', 'pomodoro.notificar', p.notificar && Aviso.permitido(), `No fim do foco e da pausa. ${notificacoes}`)}
        ${Modo.simples() ? '' : `${chaveLiga('Mostrar novidades ao abrir o site', 'mostrarNovidades', c.mostrarNovidades !== false, 'No dia de uma atualização, uma janela curta conta o que mudou. Dá para fechar ou esconder até o fim do dia.')}
        ${chaveLiga('Dica do dia na tela Hoje', 'dicaDoDia', c.dicaDoDia !== false, 'Uma função do site por dia, com um botão para experimentar.')}`}
        ${chaveLiga('Mini-check depois do vídeo', 'miniCheck', c.miniCheck !== false, 'Três toques para dizer se entendeu, com um começo de frase para anotar. Uma vez por vídeo, e nunca durante o Pomodoro.')}
        ${numero('Lembrar da cópia de segurança a cada', 'lembrarBackupDias', c.lembrarBackupDias, 0, 90, 'dias')}<p class="miudo">O lembrete da cópia é uma linha discreta na tela inicial e em Hoje. Use 0 para desligar. O lembrete do horário de estudo fica em Avançado > Plano.</p>
        <div class="acoes"><button class="botao" data-acao="verNovidades">${icone('faisca')}Ver novidades</button><a class="botao" href="#/funcoes">${icone('ideia')}O que o Constante faz</a></div></section>`,
    copia: () => `<section class="cartao"><h2>Cópia de segurança</h2>
        <p class="data-backup">${icone(Estado.dados.ultimoBackup ? 'certo' : 'alerta')}<span>${Estado.dados.ultimoBackup ? `Última cópia de segurança: <b>${dataDoBackup()}</b>.` : 'Você ainda não exportou nenhuma cópia de segurança.'}</span></p>
        <p class="suave">O arquivo leva todos os cursos, incluindo o seu progresso de Inglês (só o progresso: as palavras do curso não vão). Limpar os dados do navegador apaga o progresso, então guarde uma cópia fora dele.</p>
        <div class="acoes"><button class="botao principal" data-acao="exportar">${icone('baixar')}Exportar tudo</button><button class="botao" data-acao="importar">${icone('enviar')}Importar arquivo</button></div>
        <p class="miudo">Se você usou um PDF do seu computador em uma prova do Cederj, ele não vai no arquivo.</p>
        ${copias.length ? `<h3>Cópias automáticas</h3><p class="miudo">O site guarda uma cópia por dia de uso e mantém as 5 últimas. Elas ficam neste mesmo navegador e não substituem o arquivo exportado.</p><ul class="copias">${copias.map(x => `<li><span>${dataCurta(x.dia)}${x.antiga ? ` <small class="suave">(${x.chave.startsWith('constante:antes-da-nuvem:') ? 'antes de trazer a da nuvem' : x.chave.startsWith(CHAVE_ANTES_DA_COPIA) ? 'antes de copiar o progresso de um curso' : 'cópia antes da atualização'})</small>` : ''}</span><button class="link" data-acao="restaurar" data-id="${x.chave}">Restaurar</button></li>`).join('')}</ul>` : ''}</section>`,
    conta: () => cartaoConta(),
    avancado: () => `${ajustesConstancia()}
      ${ajustesMemoria()}
      ${ajustesPlayer()}
      ${curso ? '' : `<section class="cartao"><h2>Opções de cada curso</h2><p class="suave">Checklist, nível dos exercícios e prática ficam dentro do curso.</p><div class="acoes">${listaDeCursos().map(x => `<a class="botao" href="#/${x.id}/ajustes">${icone(x.icone)}${esc(x.nome)}</a>`).join('')}</div></section>`}
      ${ajustesAvancados(curso)}
      ${Sobre.cartao()}`,
    dono: () => cartaoDono(),
  };
  // Dentro do Avançado, cada cartão também abre e fecha (são muitos).
  const recolher = html => html.replace(/<section class="cartao([^"]*)"([^>]*)><h2>([^<]+)<\/h2>([\s\S]*?)<\/section>/g, (_, classe, resto, nome, dentro) => `<details class="cartao sub-ajuste${classe}"${resto} data-chave="sub-${esc(nome)}" ${UI.aberto(`sub-${nome}`)}><summary><h2>${nome}</h2>${icone('abrir', 'giro')}</summary><div>${dentro}</div></details>`);
  return `<div class="titulo-tela"><div><h1>Ajustes</h1><p class="suave">Tudo é salvo na hora, neste navegador. ${curso ? '"Este curso" vale só para ele. O resto vale para todos.' : 'Estas opções valem para todos os cursos.'}</p></div></div>
    <nav class="ajustes-atalhos" aria-label="Ir direto para">${secoes.map(([id, nome, ic]) => `<button data-acao="abrirAjuste" data-id="${id}">${icone(ic)}${esc(nome)}</button>`).join('')}</nav>
    <div class="ajustes">${secoes.map(([id, nome, ic]) => `<details class="ajuste" data-chave="ajuste-${id}" ${UI.aberto(`ajuste-${id}`)}><summary>${icone(ic)}<h2>${esc(nome)}</h2>${icone('abrir', 'giro')}</summary><div class="ajuste-corpo">${id === 'avancado' ? recolher(corpo[id]()) : corpo[id]()}</div></details>`).join('')}</div>`;
}

// Ajustes > Avançado: o que é configuração do curso, e não estudo. Fica recolhido.
// O "Canal do curso" saiu da tela: o que estava salvo continua nos dados.
function ajustesAvancados(curso) {
  if (!Dono.ligado()) return '';   // configuração do conteúdo: só no modo dono (js/dono.js)
  const cursos = curso ? [curso] : listaDeCursos();
  const partes = cursos.map(c => {
    const botoes = [
      c.modulos.some(m => m.conta.length) && `<a class="botao" href="#/${c.id}/pesos">${icone('ajustes')}Editar pesos${curso ? '' : ` de ${esc(c.nome)}`}</a>`,
      Progresso.itensRoadmap(c).length > 0 && `<button class="botao" data-acao="verTopicos" data-id="${c.id}">${icone('mapa')}Todos os tópicos do mapa${curso ? '' : ` de ${esc(c.nome)}`}</button>`,
      curso && Recomendador.tem(c) && '<button class="botao" data-acao="zerarDificuldade">Zerar ajuste de dificuldade</button>',
    ].filter(Boolean).join('');
    const dificuldade = curso && Recomendador.tem(c) ? `<p class="miudo">Dificuldade atual dos exercícios: ${decimal(Recomendador.nivelAlvo(c))} de 5. Sobe com os vídeos vistos e com as suas respostas em "Como estava?".</p>` : '';
    return botoes ? `${dificuldade}<div class="acoes">${botoes}</div>` : '';
  }).join('');
  if (!partes) return '';
  return `<details class="cartao ajustes-avancado" data-chave="ajustes-avancado" ${UI.aberto('ajustes-avancado')}><summary><h2>Avançado</h2>${icone('abrir', 'giro')}</summary>
    <p class="suave">Pesos de cada aula e a lista completa do mapa. Mexer aqui não apaga o que você já estudou.</p>${partes}</details>`;
}

/* ---------- pesos ---------- */

// Dois níveis: quanto cada módulo vale no curso e, dentro dele, quanto vale cada vídeo ou tópico.
function telaPesos(curso) {
  const modulos = curso.modulos.filter(m => m.conta.length), arredondar = n => Math.round(n * 1000) / 1000;
  const total = modulos.reduce((t, m) => t + Progresso.pesoModulo(curso, m), 0), bate = (a, b) => Math.abs(a - b) < 0.05, certo = bate(total, 100);
  const ajustar = modulos.some(m => !bate(Progresso.soma(curso, m.conta), Progresso.pesoModulo(curso, m))) || !certo;
  return `<div class="titulo-tela"><div><h1>Pesos</h1><p class="suave">Quanto cada módulo vale no curso e quanto cada parte vale dentro dele. Se uma soma não bater, a barra faz a proporção e continua indo de 0 a 100.</p></div></div>
    <section class="cartao"><div class="titulo-secao"><h2>Módulos</h2><span class="${certo ? 'suave' : 'fora'}">Soma: ${decimal(total, 2)}%</span></div>
      <ul class="lista-pesos">${modulos.map(m => `<li class="aula"><span>${esc(m.nome)}</span><input type="number" min="0" max="100" step="any" value="${arredondar(Progresso.pesoModulo(curso, m))}" data-mudou="pesoModulo" data-id="${m.id}" aria-label="Peso do módulo ${esc(m.nome)}"></li>`).join('')}</ul>
      <div class="acoes fim"><button class="botao" data-acao="ajustarPesos" ${ajustar ? '' : 'disabled'}>Ajustar as somas</button><button class="botao" data-acao="restaurarPesos">Voltar ao padrão</button></div></section>
    ${modulos.map(m => { const soma = Progresso.soma(curso, m.conta), alvo = Progresso.pesoModulo(curso, m), chave = `pesos-${curso.id}-${m.id}`; return `<details class="cartao pesos-modulo" data-chave="${chave}" ${UI.aberto(chave, modulos.length === 1)}><summary><h2>${esc(m.nome)}</h2><span class="${bate(soma, alvo) ? 'suave' : 'fora'}">${decimal(soma, 2)}% de ${decimal(alvo, 2)}%</span>${icone('abrir', 'giro')}</summary><ul class="lista-pesos">${m.conta.map(x => `<li class="${x.tipo}"><span>${esc(x.titulo || x.nome)}</span><span class="etiqueta ${x.nivel === 'E' ? 'alto' : x.nivel}">${NOMES_IMPORTANCIA[x.nivel] || NOMES_TOPICO[x.nivel]}</span><input type="number" min="0" max="100" step="any" value="${arredondar(Progresso.peso(curso, x))}" data-mudou="peso" data-id="${x.id}" aria-label="Peso de ${esc(x.titulo || x.nome)}"></li>`).join('')}</ul></details>`; }).join('')}`;
}
