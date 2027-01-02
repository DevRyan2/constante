/* =====================================================================
   HISTÓRICO DE VÍDEOS (como o do YouTube)
   ---------------------------------------------------------------------
   Vale para todos os cursos com vídeo, também o Cederj e o Química e Física. Cada vez que você
   abre um vídeo, assiste no player do site ou marca como assistido, entra
   uma linha em Estado.dados.historico:
     { id, curso, video, quando, origem, seg, pos, ate, tarefa }
     origem -> 'aberto' (abriu e ainda não tocou: vira 'player' ao tocar),
               'player' (assistiu aqui), 'marcado' (marcou à mão) ou
               'antigo' (veio dos vídeos marcados antes do Histórico existir,
               ou de antes de o Cederj entrar nele: só a data da conclusão é
               conhecida, a hora não é mostrada)
     seg    -> segundos vistos de verdade nessa vez. pos -> onde parou.
     ate    -> a última vez em que o vídeo andou, nessa vez
     tarefa -> só no Cederj: a tarefa do plano (ou a aula) que abriu o vídeo
   Daqui sai também a "última atividade" de cada curso (atividades), que
   decide o card "Próximo passo" (js/telas-constancia.js).
   Remover do Histórico NÃO desmarca a aula nem tira progresso ou XP.
   Fica tudo só neste navegador.
   ===================================================================== */

const LIMITE_HISTORICO = 1000;   // as mais antigas saem quando passar disso

const Historico = {
  lista: () => Estado.dados.historico,
  // Os cursos do tipo "plano" (Cederj, Química e Física) ficam fora do Catálogo. Os vídeos deles vêm do conteúdo do curso, que só carrega quando precisa (Cederj.trazer).
  curso: id => Catalogo.cursos[id] || Planos.por[id]?.curso || null,
  achar(h) { const c = this.curso(h.curso), v = c && (ehCursoPlano(c) ? Planos.por[c.id].plano.videos : c.porId)[h.video]; return v ? { curso: c, video: v } : null; },
  hora: h => Math.max(h.quando || 0, h.ate || 0),
  // Os cursos que podem ter linha aqui. Os do tipo "plano" só aparecem para quem já usou.
  cursos() { return [...listaDeCursos(), ...Planos.lista().filter(({ curso, dados }) => dados.usado() || this.lista().some(h => h.curso === curso.id)).map(p => p.curso)]; },

  por(linha) {
    const lista = this.lista();
    lista.push(linha);
    if (lista.length > LIMITE_HISTORICO) lista.splice(0, lista.length - LIMITE_HISTORICO);
    return linha;
  },
  // A última linha, se for deste vídeo e de menos de 30 min: é a mesma vez.
  mesmaVez(curso, v, agora) { const u = this.lista().at(-1); return u && u.curso === curso.id && u.video === v.id && agora - this.hora(u) < 30 * 60000 ? u : null; },
  // Tira da lista a linha "aberto" de hoje deste vídeo, para ela voltar no fim com a hora de agora. Nunca ficam duas.
  tirarAberto(curso, v) {
    const lista = this.lista(), i = lista.findIndex(h => h.origem === 'aberto' && h.curso === curso.id && h.video === v.id && chaveDia(new Date(h.quando)) === chaveDia());
    return i < 0 ? null : lista.splice(i, 1)[0];
  },

  // Abriu a página do vídeo (ou o YouTube). Ainda não assistiu: sem segundos e sem minuto.
  abriu(curso, v) {
    const agora = Date.now(), r = rota(), tarefa = ehCursoPlano(r.curso) && r.id === v.id ? r.tarefa : '', ja = this.mesmaVez(curso, v, agora);
    if (ja) { if (tarefa) ja.tarefa = tarefa; return; }
    const linha = Object.assign(this.tirarAberto(curso, v) || { id: `a-${agora}`, curso: curso.id, video: v.id }, { quando: agora, origem: 'aberto', seg: 0, pos: 0 });
    if (tarefa) linha.tarefa = tarefa;
    this.por(linha);
  },
  // O player chama a cada trecho visto. Continua a mesma linha se for o mesmo vídeo há menos de 30 min.
  assistiu(curso, v, segundos, pos) {
    const agora = Date.now(), ultima = this.mesmaVez(curso, v, agora);
    if (ultima?.origem === 'aberto') Object.assign(ultima, { origem: 'player', quando: agora });
    const linha = ultima?.origem === 'player' ? ultima : this.por({ id: `p-${agora}`, curso: curso.id, video: v.id, quando: agora, origem: 'player', seg: 0, pos: 0, ...(ultima?.tarefa ? { tarefa: ultima.tarefa } : {}) });
    linha.seg = Math.round((linha.seg || 0) + segundos);
    linha.pos = Math.round(pos);
    linha.ate = agora;
  },
  // Marcou à mão: entra uma linha, a não ser que o vídeo já tenha uma de hoje.
  marcou(curso, v) {
    const hoje = chaveDia(), agora = Date.now();
    if (this.lista().some(h => h.origem !== 'aberto' && h.curso === curso.id && h.video === v.id && [h.quando, h.ate || h.quando].some(q => chaveDia(new Date(q)) === hoje))) return;
    this.por(Object.assign(this.tirarAberto(curso, v) || { id: `m-${agora}`, curso: curso.id, video: v.id }, { quando: agora, origem: 'marcado', seg: 0, pos: 0 }));
  },
  remover(id) { Estado.dados.historico = this.lista().filter(h => h.id !== id); },
  limpar() { Estado.dados.historico = []; },

  // Quanto do vídeo você já viu, no total (não só nesta vez): { seg, dur, pct }
  visto(curso, v) {
    const p = Estado.verVideo(v).player, dur = p?.dur || segundosDe(Progresso.duracaoVideo(curso, v));
    const seg = Trechos.soma(p?.vistos), marcado = Boolean(Estado.verVideo(v).visto);
    return { seg, dur, pct: marcado ? 100 : dur ? Math.min(100, seg / dur * 100) : 0 };
  },
  // Começados e não terminados, do mais recente para o mais antigo.
  continuar(cursos) {
    const vistos = new Map();
    for (const h of [...this.lista()].reverse()) {
      const a = this.achar(h);
      const chave = a && cursos.length > 1 ? Reuso.chaveVideo(h.curso, h.video) : `${h.curso}|${h.video}`;   // o mesmo vídeo em dois cursos: uma linha só
      if (!a || !cursos.includes(a.curso) || vistos.has(chave)) continue;
      const d = Estado.verVideo(a.video), p = d.player;
      if (d.visto || !p || p.pos < 5 || (p.dur && p.pos > p.dur - 10)) continue;
      vistos.set(chave, { ...a, pos: p.pos, tarefa: h.tarefa || '' });
    }
    return [...vistos.values()].slice(0, 8);
  },

  /* ---------- a última atividade: a regra única do "mais recente" ---------- */

  // Cada curso com a data e a hora da última coisa feita nele, do mais recente para o mais antigo: [{ curso, quando }].
  // Curso de vídeo: vídeo aberto, assistido ou marcado, tópico do mapa e prática. Inglês: cartão respondido.
  // Cederj: também tarefa, questão, cartão e prova. Só abrir a tela de um curso não conta.
  // No empate, vale o vídeo (a linha mais nova do Histórico); depois Cederj, Química e Física, Inglês e o último curso aberto.
  atividades() {
    const mapa = new Map(), anotar = (curso, quando) => { if (quando > 0 && quando >= (mapa.get(curso) || 0)) { mapa.delete(curso); mapa.set(curso, quando); } };
    const cursos = listaDeCursos(), atual = ultimoCurso(), maior = l => l.reduce((m, q) => Math.max(m, q || 0), 0);
    for (const c of [...cursos.filter(c => c !== atual), atual]) {
      const temas = Reuso.temas(c);
      anotar(c, maior([...c.videos.map(v => Reuso.feitoAqui(v)), ...Progresso.itensRoadmap(c).flatMap(i => i.partes.map(p => temas[p.id])), ...(Estado.dados.praticas[c.id]?.feitos || []).map(f => f.quando)]));
    }
    anotar(CursoIngles, ultimoUsoIngles());
    for (const p of Planos.lista().reverse()) anotar(p.curso, p.dados.ultimaAtividade());
    for (const h of this.lista()) { const c = this.curso(h.curso); if (ehCursoPlano(c) || cursos.includes(c)) anotar(c, this.hora(h)); }
    return [...mapa].map(([curso, quando]) => ({ curso, quando })).reverse().sort((a, b) => b.quando - a.quando);
  },
  // O último vídeo aberto ou tocado deste curso, se você não terminou: { curso, video, pos, tarefa, quando } ou null.
  // pos 0: abriu e não assistiu, ou o ponto não é conhecido. Nenhum minuto é inventado.
  emAberto(curso) {
    const h = [...this.lista()].reverse().find(x => x.curso === curso.id && this.achar(x));
    if (!h || !['player', 'aberto'].includes(h.origem)) return null;
    const a = this.achar(h), d = Estado.verVideo(a.video), p = d.player;
    if (d.visto || p?.conc) return null;
    return { ...a, pos: p && p.pos >= 5 && !(p.dur && p.pos > p.dur - 10) ? p.pos : 0, tarefa: h.tarefa || '', quando: this.hora(h) };
  },

  /* ---------- dois aparelhos ---------- */

  // As linhas dos cursos do tipo "plano" juntam por união, como o resto do curso: não decidem o "Qual manter?" e nada se perde (js/sincronia.js).
  juntarPlanos(lista, outra, quais = Planos.lista().map(p => p.curso.id)) {
    const tem = new Map(lista.map(h => [h.id, h])), novas = [];
    for (const h of Array.isArray(outra) ? outra : []) {
      if (!quais.includes(h?.curso) || typeof h.video !== 'string' || !Number.isFinite(h.quando)) continue;
      const ja = tem.get(h.id);
      if (!ja) novas.push({ ...h }); else if (this.hora(h) > this.hora(ja)) Object.assign(ja, h);   // a mesma vez, mais adiante
    }
    return novas.length ? [...lista, ...novas].sort((a, b) => a.quando - b.quando).slice(-LIMITE_HISTORICO) : lista;
  },
  // A nuvem leu a cópia de lá: junta aqui, sem gravar (vai na próxima gravação).
  juntarDaNuvem(la) { if (Estado.dados?.historico) Estado.dados.historico = this.juntarPlanos(Estado.dados.historico, la?.historico); },
};

/* ---------- a página (como a do YouTube) ---------- */

const HIST_POR_VEZ = 40;   // linhas desenhadas por vez; o resto vem ao rolar (rápido mesmo com 1000 linhas)

// "Hoje", "Ontem" ou "Segunda, 15 dez".
function nomeDoDia(dia) {
  const hoje = chaveDia();
  if (dia === hoje) return 'Hoje';
  if (dia === somarDias(hoje, -1)) return 'Ontem';
  const semana = dataDaChave(dia).toLocaleDateString('pt-BR', { weekday: 'long' }).replace('-feira', '');
  return `${semana[0].toUpperCase()}${semana.slice(1)}, ${dataCurta(dia)}${dia.slice(0, 4) === hoje.slice(0, 4) ? '' : ` de ${dia.slice(0, 4)}`}`;
}

// "Assisti há 2 h", "Assisti agora há pouco", "Assisti às 14:30" (outro dia), "Marcada como assistida".
function quandoAssisti(h) {
  if (h.origem === 'antigo') return 'Marcada como assistida';
  const verbo = { marcado: 'Marquei', aberto: 'Abri' }[h.origem] || 'Assisti', min = Math.floor((Date.now() - (h.ate || h.quando)) / 60000);
  if (chaveDia(new Date(h.quando)) !== chaveDia()) return `${verbo} às ${hora(h.quando)}`;
  return min < 1 ? `${verbo} agora há pouco` : min < 60 ? `${verbo} há ${min} min` : `${verbo} há ${Math.floor(min / 60)} h`;
}

// Miniatura grande (16:9) com a duração no canto e a barra fina do quanto já viu, embaixo.
function miniHistorico(curso, v) {
  const { pct } = Historico.visto(curso, v), dur = Progresso.duracaoVideo(curso, v);
  return `<div class="hist-mini">${miniatura(curso, v)}${dur ? `<span class="hist-duracao">${esc(dur)}</span>` : ''}<span class="hist-barra" aria-hidden="true"><i style="width:${pct}%"></i></span></div>`;
}

function linhaHistorico(h, a) {
  const { curso, video: v } = a, { seg, dur } = Historico.visto(curso, v), visto = Boolean(Estado.verVideo(v).visto);
  const modulo = curso.modulos.length > 1 ? curso.modulos[v.modulo]?.nome : '', link = linkAssistir(curso, v, h.tarefa);
  const tempo = visto && !seg ? 'aula assistida' : `${dur ? `${minuto(seg)} de ${minuto(dur)}` : `${minuto(seg)}`} assistidos${visto ? ' · aula assistida' : ''}`;
  return `<li class="hist-linha">
    ${miniHistorico(curso, v)}
    <div class="hist-texto">
      ${link ? `<a class="hist-titulo" href="${esc(link)}" ${abreFora(curso, v)}>${esc(v.titulo)}</a>` : `<span class="hist-titulo">${esc(v.titulo)}</span>`}
      <small>${esc(curso.nome)}${modulo ? ` · ${esc(modulo)}` : ''}</small>
      <small>${quandoAssisti(h)} · ${tempo}</small>
    </div>
    <button class="botao-icone hist-tirar" data-acao="removerHistorico" data-id="${esc(h.id)}" aria-label="Tirar do histórico: ${esc(v.titulo)}" data-dica="Tirar do histórico">${icone('fechar')}</button>
  </li>`;
}

// Atalho de dentro do curso: leva para a página Histórico, já filtrada no curso.
const abasDeAulas = (curso, ativa) => `<div class="grupo" role="group" aria-label="Ver">${[['aulas', 'Aulas', `#/${curso.id}/aulas`], ['historico', 'Histórico', `#/historico/${curso.id}`]].map(([id, nome, href]) => `<a class="botao-grupo" href="${href}" aria-current="${ativa === id ? 'page' : 'false'}">${nome}</a>`).join('')}</div>`;

function telaHistorico() {
  const todos = Historico.cursos(), filtro = UI.cursoHistorico && UI.cursoHistorico !== 'todos' ? Historico.curso(UI.cursoHistorico) : null;
  const busca = (UI.buscaHistorico || '').trim(), cursos = filtro ? [filtro] : todos;
  const esperando = Planos.lista().filter(({ curso }) => cursos.includes(curso) && Historico.lista().some(h => h.curso === curso.id) && Planos.com(curso.id, () => Cederj.trazer())).length > 0;   // os títulos do Cederj (ou do Química e Física) ainda estão carregando
  const todas = [...Historico.lista()].reverse().map(h => [h, Historico.achar(h)]).filter(([, a]) => a && cursos.includes(a.curso));
  const combina = Busca.filtro(busca, todas.map(([, a]) => a.video.titulo)), linhas = todas.filter(([, a]) => combina(a.video.titulo));
  const mostrar = linhas.slice(0, UI.histLinhas || HIST_POR_VEZ), porDia = new Map();
  for (const [h, a] of mostrar) { const d = chaveDia(new Date(h.quando)); if (!porDia.has(d)) porDia.set(d, []); porDia.get(d).push(linhaHistorico(h, a)); }
  const continuar = busca ? [] : Historico.continuar(cursos), vazio = !Historico.lista().length;
  const lado = `<aside class="hist-lado" aria-label="Buscar e filtrar">
      <label class="hist-busca">${icone('lupa')}<input type="search" id="busca-historico" placeholder="Buscar no histórico" aria-label="Buscar no histórico pelo título" value="${esc(UI.buscaHistorico || '')}" data-digitou="buscaHistorico"></label>
      <label class="campo"><span>Curso</span><select data-mudou="cursoHistorico"><option value="todos" ${filtro ? '' : 'selected'}>Todos os cursos</option>${todos.map(c => `<option value="${c.id}" ${filtro === c ? 'selected' : ''}>${esc(c.nome)}</option>`).join('')}</select></label>
      ${vazio ? '' : `<button class="botao" data-acao="limparHistorico">${icone('lixo')}Limpar histórico</button>`}
      <p class="miudo">Tirar do histórico não desmarca a aula nem tira progresso ou XP. Fica só neste navegador.</p>
    </aside>`;
  const lista = porDia.size ? [...porDia].map(([dia, itens]) => `<section class="hist-dia"><h2 class="solto">${esc(nomeDoDia(dia))}</h2><ul class="hist-lista">${itens.join('')}</ul></section>`).join('')
    + (linhas.length > mostrar.length ? `<div class="hist-mais"><button class="botao" data-acao="maisLinhasHistorico" id="hist-mais">Mostrar mais</button></div>` : '')
    : esperando ? `<section class="cartao hist-vazio" role="status">${icone('capelo')}<h2>Abrindo o histórico…</h2></section>`
    : `<section class="cartao hist-vazio">${icone('play')}<h2>${vazio ? 'Seu histórico está vazio' : 'Nada encontrado'}</h2><p class="suave">${vazio ? 'Os vídeos que você assistir aqui no site, ou marcar como assistidos, aparecem nesta página, do mais recente para o mais antigo.' : 'Nenhum vídeo com essa busca ou nesse curso. Tente outra palavra ou "Todos os cursos".'}</p>${vazio ? `<a class="botao principal" href="#/">${icone('iniciar')}Escolher um vídeo</a>` : ''}</section>`;
  return `<div class="titulo-tela"><div><h1>Histórico</h1><p class="suave">O que você assistiu, do mais recente para o mais antigo.</p></div></div>
    ${continuar.length ? `<section class="hist-continuar"><h2 class="solto">Continuar assistindo</h2><ul class="hist-cartoes">${continuar.map(({ curso: c, video: v, pos, tarefa }) => `<li>${miniHistorico(c, v)}<strong>${esc(v.titulo)}</strong><small>${esc(c.nome)}</small><a class="botao principal pequeno" href="${esc(linkAssistir(c, v, tarefa))}" ${abreFora(c, v)}>${icone('iniciar')}Retomar de ${minuto(pos)}</a></li>`).join('')}</ul></section>` : ''}
    <div class="hist-corpo">${lado}<div class="hist-coluna">${lista}</div></div>`;
}

// Carrega mais linhas sozinho quando o fim da lista aparece na tela.
function ligarHistorico() {
  const botao = $('#hist-mais');
  if (!botao || !('IntersectionObserver' in window)) return;
  const olho = new IntersectionObserver(([e]) => { if (e.isIntersecting) { olho.disconnect(); Acoes.maisLinhasHistorico(); } }, { rootMargin: '400px' });
  olho.observe(botao);
}
