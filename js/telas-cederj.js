/* =====================================================================
   CEDERJ: as telas do curso
   ---------------------------------------------------------------------
   Endereços: #/cederj/TELA/ALVO/TAREFA
     hoje, roadmap, aulas, cartoes, configurar   as do menu
     dia/s02d3                          um dia do plano
     aula/m01                           a mini-aula
     questoes/m01 (ou m01-n2, i31-t05, extra)   exercícios, uma questão por vez
     assistir/ID                        um vídeo, playlist, canal ou busca
     treino/m01, recordar/m01, teste/teste1, erros, tarefa
     recordar/formulas                  as fórmulas de cabeça
     provas, prova, treinoprova, resultado: em js/cederj-provas.js
     cartoes, revisar: em js/cederj-cards.js     redacao: em js/cederj-redacao.js
   Com a TAREFA no fim (s01d1t4), a tela sabe o que marcar ao terminar e
   qual é a próxima: é assim que uma tarefa puxa a outra sozinha.
   No vídeo aberto por uma aula, o último pedaço é a aula (assistir/ID/m01); pela lista da redação, é "redacao".

   Servem para todos os cursos do tipo "plano" (Cederj e Química e Física):
   Planos.curso, Planos.dados e Planos.plano são os do endereço aberto
   (js/cederj-dados.js). Provas, redação e nota só existem com "vestibular"
   na ficha do curso.

   Reaproveita: a trilha e as fases do mapa (js/telas-mapa.js), o cartão do
   próximo passo, o "Ver mais", a página do vídeo com as anotações
   (js/player.js, também na mini-aula), o Pomodoro e o Caderno de erros. As partes da mini-aula ficam em js/cederj-aulas.js. As contas e as datas ficam em js/cederj-dados.js.
   ===================================================================== */

const ABAS_CEDERJ = [['hoje', 'Hoje', 'hoje'], ['roadmap', 'Roadmap', 'mapa'], ['aulas', 'Aulas', 'livro'], ['cartoes', 'Cartões', 'cartas'], ['configurar', 'Ajustes', 'ajustes']];
const LIMPAS_CEDERJ = ['revisar', 'redacao', 'questoes', 'treino', 'recordar', 'teste', 'erros', 'tarefa', ...TELAS_DE_PROVA, 'resultado'];   // páginas sem menu, como a sessão de cartões
// Cada tipo de tarefa: [ícone, texto do botão grande, tela]
const TIPOS_TAREFA = {
  cards: ['cartas', 'Revisar os cards', 'revisar'], aula: ['livro', 'Ler a aula', 'aula'], video: ['play', 'Assistir', 'assistir'], exercicios: ['alvo', 'Fazer os exercícios', 'questoes'],
  treino: ['trocar', 'Treinar', 'treino'], recordar: ['lapis', 'Escrever de cabeça', 'recordar'], teste: ['certo', 'Fazer o teste', 'teste'], erros: ['caderno', 'Rever os erros', 'erros'],
  questoesProva: ['nota', 'Fazer as questões', 'treinoprova'], simulado: ['relogio', 'Fazer o simulado', 'prova'], redacao: ['lapis', 'Escrever a redação', 'redacao'], lembrete: ['agenda', 'Ver o lembrete', 'tarefa'],
};
const diaDaSemana = data => { const t = dataDaChave(data).toLocaleDateString('pt-BR', { weekday: 'long' }); return t[0].toUpperCase() + t.slice(1); };
const linhas = t => esc(t).replace(/\n/g, '<br>');

const Cederj = {
  base: (tela, alvo, tarefa) => `#/${Planos.curso.id}/${tela}${alvo || tarefa ? `/${alvo || '-'}` : ''}${tarefa ? `/${tarefa}` : ''}`,
  // Onde uma tarefa abre.
  link(t) { const [, , tela, alvo] = this.como(t); return this.base(tela, alvo, t.id); },
  // [ícone, texto do botão, tela, alvo] de uma tarefa. Algumas do roteiro têm o tipo "cards" ou "erros", mas pedem outra coisa.
  como(t) {
    if (['cards', 'erros'].includes(t.tipo)) {
      if (/fórmulas/.test(t.texto)) return ['lapis', 'Escrever de cabeça', 'recordar', 'formulas'];
      if (/tabela de conectivos/.test(t.texto)) return ['livro', 'Ler a aula', 'aula', 'p02'];
      if (/melhores redações/.test(t.texto)) return ['lapis', 'Reler as redações', 'redacao', ''];
      // "Corrigir no site", depois do simulado: o resultado dele, com o botão de mandar os erros ao caderno.
      const prova = /^Corrigir no site/.test(t.texto) && Planos.plano.porDia[t.doDia].tarefas.find(x => x.prova)?.prova, feita = prova && Provas.feitas().filter(f => f.p === prova).at(-1);
      if (feita) return ['nota', 'Ver o resultado', 'resultado', feita.chave];
    }
    const [ic, botao, tela] = t.mini ? ['nota', 'Fazer o mini-simulado', 'treinoprova'] : t.diagnostico ? ['relogio', 'Fazer o diagnóstico', 'prova'] : TIPOS_TAREFA[t.tipo] || TIPOS_TAREFA.lembrete;
    return [ic, botao, tela, { aula: t.aula, video: t.video, exercicios: t.aula, recordar: t.aula, teste: t.teste, simulado: t.prova, redacao: t.id }[t.tipo]];
  },
  // O dia que está valendo na tela Hoje. Fora dele, "voltar" leva para o dia aberto pelo roadmap.
  ehHoje(diaId) { const s = Planos.plano.situacao(); return s.tipo === 'dia' && Planos.plano.idDoDia(s.i) === diaId; },
  voltar(t) { return !t ? this.base('hoje') : this.ehHoje(t.doDia) ? this.base('hoje') : this.base('dia', t.doDia); },
  tarefaAberta() {
    if (!Planos.plano.pronto) return null;
    const { aba, id, tarefa } = rota(), t = Planos.plano.tarefa(tarefa);
    // Curso em que os dias mudaram de lugar: o link antigo de um vídeo (Histórico) pode trazer o número de outra tarefa. Vale a do vídeo.
    if (Planos.dados.virar && aba === 'assistir' && t && t.video !== id && !Planos.plano.porAula[t.aula]?.videos.includes(id)) return Object.values(Planos.plano.tarefas).find(x => x.video === id) || null;
    return t;
  },
  // Chamado por desenhar() ao trocar de tela.
  mudouDeTela() {
    SessaoCederj.limpar(); SessaoCards.sair(); Provas.sair(); RedacaoCederj.sair(); UI.recordarCederj = '';
  },
  // Terminou uma tarefa: marca, comemora e devolve se mudou algo. Contas de sequência, XP e missões em mudou().
  concluir(id) { const fez = Planos.plano.concluir(id); if (fez) Planos.andamento.tirar(id); return fez; },

  /* ---------- a página do vídeo e da mini-aula: o desenho é o de js/player.js ---------- */

  // O vídeo ou a mini-aula com este id (o que recebe a anotação).
  item: id => Cederj.itemDe(Planos.id, id),
  itemDe: (curso, id) => Planos.por[curso].plano.videos[id] || Planos.por[curso].plano.porAula[id] || null,
  // Fora do curso (Início, Histórico): carrega o conteúdo e desenha de novo. Devolve true enquanto carrega.
  // Sem internet e sem o conteúdo guardado, desiste até a próxima abertura do site: ficam os textos gerais.
  trazer() {
    const P = Planos.plano;
    if (P.pronto) return false;
    P.trazendo ??= P.carregar().then(() => { if (!rota().curso && !$('dialog[open]')) desenhar(); }).catch(() => { P.erro = ''; P.semConteudo = true; if (!rota().curso) desenhar(); });
    return !P.semConteudo;
  },
  linkDoItem(id) { return this.base(/^[a-z]\d\d$/.test(id) ? 'aula' : 'assistir', id); },
  // Vídeo de verdade toca no player do site; playlist, canal e busca abrem fora e são marcados à mão.
  tocaNoSite: v => v?.tipo === 'video' && tocaAqui(Planos.curso, v),
  // A tarefa que este vídeo cumpre: a que abriu a página ou a do dia de hoje. null: vídeo visto por fora do plano.
  tarefaDoVideo(v) {
    const s = Planos.plano.situacao(), hoje = s.tipo === 'dia' ? Planos.plano.tarefasDe(Planos.plano.dias[s.i]) : [];
    return [this.tarefaAberta(), Planos.plano.tarefa(this.abriu), ...hoje].find(t => t?.video === v.id) || null;
  },
  // A tarefa que vem depois desta: a primeira do dia que ainda falta, a mesma do botão grande do Hoje.
  // Uma opcional segue só dentro do grupo dela.
  depoisDe(t) {
    if (t.opcional) return Planos.plano.porDia[t.doDia].opcionais.find(o => o.tarefas.includes(t)).tarefas.find(x => x !== t && !Planos.dados.tarefaFeita(x.id)) || null;
    return Planos.plano.tarefasDe(Planos.plano.porDia[t.doDia]).find(x => x.id !== t.id && !Planos.dados.tarefaFeita(x.id)) || null;
  },
  // Textos e destinos da página (veja fichaDaPagina em js/player.js).
  fichaDaPagina(v) {
    const ehAula = v === Planos.plano.porAula[v.id], t = this.tarefaAberta(), pct = Planos.dados.percentual(), feita = this.tarefaDoVideo(v);
    const aula = ehAula ? v : Planos.plano.porAula[t?.aula || rota().tarefa] || Planos.plano.aulas.find(a => a.videos.includes(v.id));
    const ficha = { pct, visto: feita ? Planos.dados.tarefaFeita(feita.id) : Boolean(Planos.dados.verVideo(v.id).visto),
      acima: esc((ehAula ? [Planos.curso.materias[v.materia], `semana ${v.semana}`] : [v.canal, aula?.titulo]).filter(Boolean).join(' · ')) };
    if (t?.apoio?.includes(v.id)) return { ...ficha, voltar: this.link(t), rotuloVoltar: 'Voltar à redação', proxima: { href: this.link(t), fora: '', rotulo: 'Escrever a redação', dica: t.texto } };   // vídeo de apoio: não é tarefa, volta para o texto
    if (t) {   // aberta pelo plano: segue a ordem do dia; no fim, volta ao dia fechado
      const prox = this.depoisDe(t), rotuloVoltar = this.ehHoje(t.doDia) ? 'Voltar ao Hoje' : 'Voltar ao dia';
      return { ...ficha, voltar: this.voltar(t), rotuloVoltar, proxima: { href: prox ? this.link(prox) : this.voltar(t), fora: '', dica: prox ? `A seguir: ${nomeDaTarefa(prox)}` : rotuloVoltar } };
    }
    if (rota().tarefa === 'redacao' && Planos.plano.redacao.videos.includes(v.id)) {   // aberta pela lista da redação: segue a lista
      const prox = Planos.plano.videos[Planos.plano.redacao.videos[Planos.plano.redacao.videos.indexOf(v.id) + 1]];
      return { ...ficha, voltar: this.base('redacao'), rotuloVoltar: 'Voltar às redações', proxima: prox && { href: this.base('assistir', prox.id, 'redacao'), fora: '', dica: `A seguir: ${prox.titulo}` } };
    }
    // Aberta pelas Aulas: o próximo vídeo do mesmo grupo (principais, canal ou extras); depois do último, a próxima aula da matéria.
    const grupo = aula ? aula.videos.filter(id => grupoDoVideo(Planos.plano.videos[id]) === grupoDoVideo(v)) : [];
    const video = !ehAula && Planos.plano.videos[grupo[grupo.indexOf(v.id) + 1]], daMateria = aula ? Planos.plano.aulas.filter(a => a.materia === aula.materia) : [], outra = daMateria[daMateria.indexOf(aula) + 1];
    return { ...ficha, voltar: !ehAula && aula ? this.base('aula', aula.id) : this.base('aulas'), rotuloVoltar: !ehAula && aula ? 'Voltar à aula' : 'Voltar às aulas',
      proxima: video ? { href: this.base('assistir', video.id, aula.id), fora: '', dica: `A seguir: ${video.titulo}` } : outra && { href: this.base('aula', outra.id), fora: '', dica: `A seguir: ${outra.titulo}` } };
  },
  // "Marcar como assistido", ou 90% do vídeo visto de verdade: marca o vídeo e a tarefa dele. XP uma vez por vídeo.
  // O player também chama ao sair da página: o curso é o do vídeo, não o do endereço novo.
  marcarVideo(v, origem) { return Planos.com(v.dono, () => this.marcar(v, origem)); },
  marcar(v, origem) {
    const t = this.tarefaDoVideo(v), antes = Planos.dados.xp();
    if (t) this.concluir(t.id); else { Planos.dados.viuVideo(v.id); if (Planos.plano.videos[v.id]) Historico.marcou(Planos.curso, v); Planos.dados.salvar(); }
    mudou();
    const xp = Planos.dados.xp() - antes;
    Efeitos.aula(origem, xp ? `+${xp} XP` : 'Feito');
  },
  async alternarVideo(v, el) {
    const origem = el?.getBoundingClientRect(), t = this.tarefaDoVideo(v);
    if (this.fichaDaPagina(v).visto) { if (t) Planos.plano.reabrir(t.id); else { Planos.dados.desviuVideo(v.id); Planos.dados.salvar(); } return mudou(); }
    if (await confirmarVideo(Planos.por[v.dono].curso, v)) this.marcarVideo(v, origem);
  },
};

/* ---------- peças ---------- */

function carregandoCederj() {
  if (Planos.plano.erro) return `<section class="cartao hist-vazio">${icone('alerta')}<h2>O curso não abriu</h2><p class="suave">${esc(Planos.plano.erro)}</p><button class="botao principal" data-acao="cederjTentar">${icone('trocar')}Tentar de novo</button></section>`;
  const { curso, plano } = Planos.por[Planos.id], volta = () => { if (rota().curso === curso) desenhar(); };
  plano.carregar().then(() => { plano.conferirDias(); volta(); }).catch(volta);
  return `<section class="cartao hist-vazio" role="status">${icone(curso.icone)}<h2>Abrindo o curso…</h2></section>`;
}
const tituloCederj = (titulo, texto = '', lado = '') => `<div class="titulo-tela"><div><h1>${esc(titulo)}</h1>${texto ? `<p class="suave">${texto}</p>` : ''}</div>${lado}</div>`;
// tempo: false nas continhas da trilha, que são sem relógio (se o Pomodoro já estiver ligado, ele aparece).
const topoLimpo = (voltar, texto = '', rotulo = 'Voltar', { tempo = true } = {}) => `<header class="estudo-topo"><a class="botao-icone" href="${esc(voltar)}" aria-label="${rotulo}">${icone('voltar')}</a><p class="cj-topo-texto">${texto}</p>${chipDoPomodoro({ sempre: tempo })}</header>`;
const daTrilha = id => /^z\d\d$/.test(id || '');   // Matemática do zero
// "Faltam 170 dias para a prova, em 13 de junho de 2027 (data estimada)"
function contagemDaProva() {
  const { dataProva, estimada } = Planos.dados.dados().config;
  if (!Planos.curso.vestibular) return '';
  const n = diasEntre(chaveDia(), dataProva), quando = `${diaPorExtenso(dataProva)}${estimada ? ' (data estimada)' : ''}`;
  return n > 0 ? `${n === 1 ? 'Falta' : 'Faltam'} <b>${plural(n, 'dia', 'dias')}</b> para a prova, em ${quando}` : n === 0 ? `<b>A prova é hoje</b>${estimada ? ' (data estimada)' : ''}` : `A prova foi em ${quando}`;
}
// "no papel" vira a dica embaixo da questão (dicaDoPapel).
const nomeDaTarefa = t => t.tipo === 'recordar' ? `Escrever de cabeça: ${Planos.plano.porAula[t.aula]?.titulo || ''}` : ['exercicios', 'treino'].includes(t.tipo) ? t.texto.replace(/ no papel\b/, '') : nomeDosCards(t);   // cards: js/cederj-cards.js

// O fim de uma tarefa: um botão só, já apontado para a próxima. Sem próxima, o dia está feito.
function seguirCederj(t) {
  const prox = Cederj.depoisDe(t);
  if (!Planos.dados.tarefaFeita(t.id)) return `<button class="botao principal grande" data-acao="cederjConcluir" data-id="${t.id}">${icone('certo')}${prox ? 'Concluir e ir para a próxima' : 'Concluir'}</button>`;
  return prox ? `<a class="botao principal grande" href="${esc(Cederj.link(prox))}">${icone('seta')}<span>Próxima: ${esc(nomeDaTarefa(prox))}</span></a>`
    : `<a class="botao principal grande" href="${Cederj.voltar(t)}">${icone('certo')}${t.opcional ? 'Voltar ao dia' : 'Dia feito'}</a>`;
}

/* ---------- Hoje ---------- */

function listaDoDia(dia) {
  const tarefas = Planos.plano.tarefasDe(dia), feitas = tarefas.filter(t => Planos.dados.tarefaFeita(t.id)), itens = l => `<ul class="tarefas cj-tarefas">${l.map(t => { const ok = Planos.dados.tarefaFeita(t.id); return `<li class="${ok ? 'ok' : ''}">${marcador('cederjMarcar', t.id, ok, nomeDaTarefa(t))}<span><a href="${esc(Cederj.link(t))}">${esc(nomeDaTarefa(t))}</a></span><small>${t.minutos} min</small></li>`; }).join('')}</ul>`;
  const grupos = Planos.dados.diaRuim(dia.id) ? [] : dia.opcionais || [], chave = `${Planos.id}-opcional-${dia.id}`;
  return `<section class="cartao cj-dia"><div class="titulo-secao"><h2>${Planos.dados.diaRuim(dia.id) ? 'Versão curta do dia' : 'Tarefas do dia'}</h2><span class="suave">${feitas.length} de ${tarefas.length} · ${tarefas.reduce((s, t) => s + t.minutos, 0)} min</span></div>
    ${itens(tarefas)}</section>${!grupos.length ? '' : `<details class="ver-mais cj-opcional" data-chave="${chave}" ${UI.aberto(chave)}><summary><span>Prática a mais (opcional)</span><small>${plural(grupos.length, 'item', 'itens')}</small>${icone('abrir', 'giro')}</summary><div class="hoje-lista"><p class="suave">Só se sobrar tempo e vontade. Não conta no dia, e pular não atrapalha o plano.</p>${grupos.map(o => `<section class="cartao cj-dia"><h2>${esc(o.titulo)}</h2>${itens(o.tarefas)}</section>`).join('')}</div></details>`}`;
}
// O cartão da próxima tarefa: um botão grande. Sem tarefa, o dia fecha como "dia feito".
function cartaoDaTarefa(dia, { hoje = true } = {}) {
  const t = Planos.plano.proxima(dia), ruim = Planos.dados.diaRuim(dia.id);
  if (!t) {
    const extra = hoje && Planos.plano.extra().length;
    return `<section class="cartao passo cj-feito"><div class="passo-topo"><h2>${icone('certo')} Dia feito</h2></div>
      <div class="passo-corpo"><div class="passo-texto"><h3>${ruim ? 'Você apareceu mesmo assim. Conta igual.' : 'Tudo de hoje está pronto.'}</h3><p class="suave">${extra ? `Se sobrou vontade, tem um extra curto ${Planos.curso.vestibular ? 'da matéria' : 'do assunto'} que mais precisa. Só se você quiser.` : 'Descanse. Amanhã tem mais.'}</p></div>
      ${extra ? `<div class="cj-extra"><a class="botao" href="${Cederj.base('questoes', 'extra')}">${icone('mais')}Fazer um extra (opcional)</a></div>` : ''}</div></section>`;
  }
  const [ic, botao] = Cederj.como(t);
  return `<section class="cartao passo"><div class="passo-topo"><h2>Próxima tarefa</h2><span class="suave">${t.minutos} min</span></div>
    <div class="passo-corpo"><div class="passo-texto"><h3>${esc(nomeDaTarefa(t))}</h3><p class="suave">${esc(ruim ? 'Dia mais leve: só isto e está feito.' : hoje && !t.acumulada && semCards(t) && !faltaLer(t) ? SEM_CARDS : `${Planos.curso.materias[dia.materia] || ''}: ${dia.titulo}`)}</p></div>
      <div class="passo-botao"><a class="botao principal grande" href="${esc(Cederj.link(t))}">${icone(ic)}${botao}</a></div></div>
    ${hoje ? `<div class="acoes">${ruim ? `<button class="botao" data-acao="cederjDiaNormal" data-id="${dia.id}">Voltar ao dia completo</button>` : `<button class="botao" data-acao="cederjDiaRuim" data-id="${dia.id}">${icone('lua')}Dia ruim</button>`}</div>` : ''}</section>`;
}
function materiasCederj() {
  const m = Planos.plano.materias();
  return !m.length ? '' : `<section class="cartao"><div class="titulo-secao"><h2>Acerto por ${Planos.curso.vestibular ? 'matéria' : 'assunto'}</h2></div><ul class="ranking">${m.map(x => `<li><div class="linha"><span>${esc(x.nome)}</span><b>${decimal(x.pct, 0)}%</b></div>${barra(x.pct, `Acerto em ${x.nome}`)}</li>`).join('')}</ul></section>`;
}
// O dia seguinte ao de uma prova: o que errou nela, com as aulas para rever. Some quando não há mais nada dela para hoje, ou em uma semana.
function errosDaProva() {
  if (!Planos.curso.vestibular) return '';
  const f = Provas.feitas().at(-1), dias = f ? diasEntre(chaveDia(new Date(f.em)), chaveDia()) : 0;
  if (dias < 1 || dias > 6) return '';
  const erradas = Provas.erradas(Planos.plano.provas[f.p].questoes.map(q => idDaQuestao(f.p, q.numero)), y => f.r[y.q.numero]), hoje = Provas.errosParaHoje(), refazer = erradas.filter(x => hoje.includes(x.id)).length;
  if (!erradas.length || jaFoiAoCaderno(f.chave) && !refazer) return '';
  const aulas = linksDasAulas(Provas.aulasParaRever(f.nota).slice(0, 3)), perdeu = f.nota.maxGerais - f.nota.gerais;
  return `<section class="cartao cj-revisar-prova"><div class="titulo-secao"><h2>Revisar o que errou</h2><span class="suave">Prova ${f.p}</span></div>
    ${aulas ? `<p>Aulas para rever: ${aulas}</p>` : ''}${perdeu ? `<p class="suave">Matemática e Física primeiro, porque valem mais. E você perdeu ${decimal(perdeu)} ${perdeu === 1 ? 'ponto' : 'pontos'} nas gerais, que somam ${decimal(f.nota.maxGerais)} dos ${f.nota.maxObjetiva}.</p>` : ''}
    <p><a class="botao" href="${refazer ? Cederj.base('treinoprova', 'erros') : Cederj.base('resultado', f.chave)}">${icone('caderno')}${refazer ? `Refazer ${plural(hoje.length, 'erro', 'erros')}` : `Ver ${plural(erradas.length, 'erro', 'erros')}`}</a></p></section>`;
}
// Os lembretes do curso (Planos.curso.datas), por ordem de data, os feitos no fim. A da prova segue os Ajustes.
function datasDoCederj() {
  if (!Planos.curso.datas) return '';
  const c = Planos.dados.dados().config, feita = d => Planos.dados.vale('datas', d.id, `data-${d.id}`);
  const lista = Planos.curso.datas.map(d => d.id === 'prova' ? { ...d, ate: c.dataProva, estimada: c.estimada, quando: '' } : d).sort((a, b) => feita(a) - feita(b) || a.ate.localeCompare(b.ate));
  return `<section class="cartao"><h2>Datas</h2><ul class="tarefas cj-tarefas cj-datas">${lista.map(d => { const ok = feita(d); return `<li class="${ok ? 'ok' : ''}">${marcador('cederjData', d.id, ok, d.texto)}<span><b>${esc(d.texto)}</b><small>${[d.quando, `${d.quando ? 'até ' : ''}${diaPorExtenso(d.ate)}`, d.estimada && 'data estimada'].filter(Boolean).join(' · ')}</small>${d.url ? `<a class="link" href="${esc(d.url)}" target="_blank" rel="noopener">${icone('externo')}Abrir a página</a>` : ''}</span></li>`; }).join('')}</ul></section>`;
}
function conquistasNoCederj() {
  const l = Progresso.conquistasDoPlano(Planos.por[Planos.id]), prox = l.filter(c => !c.ganhou).sort((a, b) => b.valor / b.meta - a.valor / a.meta || a.raridade - b.raridade)[0];
  return !l.length ? '' : `<section class="cartao"><div class="titulo-secao"><h2>Conquistas</h2><span class="suave">${l.filter(c => c.ganhou).length} de ${l.length}</span></div>
    <ul class="cj-medalhas">${l.map(c => `<li class="selo-desenho rar-${c.raridade} ${c.ganhou ? '' : 'bloqueada'}" data-dica="${esc(dicaConquista(c))}">${desenhoConquista(c)}<span class="so-leitor">${esc(dicaConquista(c))}</span></li>`).join('')}</ul>
    <p>${prox ? `Próxima: <b>${esc(prox.nome)}</b>. ${esc(prox.texto)}. ` : ''}<a class="link" href="#/conquistas">Ver todas</a></p></section>`;
}
// O jeito de estudar, da ficha do curso. Antes de começar, à vista; depois, em "Ver mais".
const comoEstudar = () => !Planos.curso.comoEstudar ? '' : `<section class="cartao cj-aula"><h2>Como estudar</h2><ol class="cj-passos">${Planos.curso.comoEstudar.map(x => `<li>${esc(x)}</li>`).join('')}</ol></section>`;
function maisDoCederj(chave = `ver-mais-${Planos.id}`, { como = true } = {}) {
  const erros = Caderno.questoesAbertas().length;
  // Sem a coluna da direita (celular e tela média), o Pomodoro fica logo depois das tarefas, à vista.
  return `<div class="sem-painel hoje-lista">${cartaoPomodoro({ local: 'hoje' })}</div>` + verMais([
    como && comoEstudar(),
    datasDoCederj(),
    `<div class="sem-painel hoje-fogo">${cartaoFoguinho()}</div>`,
    materiasCederj(),
    erros && `<section class="cartao"><div class="titulo-secao"><h2>Caderno de erros</h2></div><p class="suave">${plural(erros, 'questão esperando', 'questões esperando')} 2 acertos em dias diferentes.</p><p><a class="botao" href="${Cederj.base('erros')}">${icone('caderno')}Refazer os erros</a></p></section>`,
    Planos.curso.vestibular && `<section class="cartao"><h2>Redações</h2><p class="suave">Os seus textos, as notas e os temas das provas.</p><p><a class="botao" href="${Cederj.base('redacao')}">${icone('lapis')}Ver as redações</a></p></section>`,
    conquistasNoCederj(),
    lembreteBackup(),
  ], chave);
}

// Uma semana mais leve, para recuperar o que ficou (roadmap.json, "respiro").
const recadoDoRespiro = texto => `<p class="recado">${icone('ideia')}<span>${texto}</span></p>`;
function recadoDoAtraso(dia) {
  const s = Planos.plano.semanas.find(x => x.respiro && x.numero >= dia.semana);
  return s ? recadoDoRespiro(`Atrasado? Tudo bem: recupere na próxima semana de respiro (${s.numero === dia.semana ? 'é esta' : `semana ${s.numero}`}).`) : '';
}

const proximaSegunda = (dia = chaveDia()) => somarDias(dia, (8 - dataDaChave(dia).getDay()) % 7);   // hoje, se já for segunda
function telaCederjHoje() {
  const s = Planos.plano.situacao(), prova = contagemDaProva();
  const { nome, semanas } = Planos.curso;
  if (s.tipo === 'escolher') { const seg = proximaSegunda(); return `${tituloCederj(nome, esc(Planos.curso.descricao))}
    <section class="cartao passo"><div class="passo-topo"><h2>Seu plano</h2></div><div class="passo-corpo"><div class="passo-texto"><h3>Quando você quer começar?</h3><p class="suave">${esc(Planos.curso.boasVindas)}</p></div>
      <div class="passo-botao"><button class="botao principal grande" data-acao="cederjComecar" data-id="${chaveDia()}">${icone('iniciar')}Começar hoje</button></div></div>
      ${seg === chaveDia() ? '' : `<div class="acoes"><button class="botao" data-acao="cederjComecar" data-id="${seg}">${icone('agenda')}Começar na segunda, ${dataCurta(seg)}</button></div>`}
      <p class="miudo">A revisão da semana cai no 7º dia. Começando em uma segunda-feira, ela cai sempre no domingo. Prefere outro dia? <a class="link" href="${Cederj.base('configurar')}">Escolher a data</a></p></section>${comoEstudar()}${maisDoCederj(undefined, { como: false })}`; }
  if (s.tipo === 'antes') return `${tituloCederj(nome, prova)}
    <section class="cartao passo"><div class="passo-topo"><h2>Seu plano</h2></div><div class="passo-corpo"><div class="passo-texto"><h3>Começa em ${diaPorExtenso(s.data)}</h3><p class="suave">${diaDaSemana(s.data)}. ${s.faltam === 1 ? 'Falta 1 dia' : `Faltam ${s.faltam} dias`}. Até lá, dá para ver o caminho.</p></div>
      <div class="passo-botao"><a class="botao principal grande" href="${Cederj.base('roadmap')}">${icone('mapa')}Ver o roadmap</a></div></div>
      <p class="miudo">Quer outro dia? <a class="link" href="${Cederj.base('configurar')}">Mudar a data de início</a></p></section>${maisDoCederj()}`;
  if (s.tipo === 'concluido') return `${tituloCederj(nome, prova)}
    <section class="cartao passo cj-feito"><div class="passo-topo"><h2>${icone('trofeu')} Plano concluído</h2></div><div class="passo-corpo"><div class="passo-texto"><h3>As ${semanas} semanas passaram.</h3><p class="suave">Você fez ${plural(Planos.dados.diasFeitos(), 'dia', 'dias')} do plano. ${s.faltou == null ? 'Foi até o fim.' : 'As aulas e os exercícios continuam aqui.'}</p></div>
      <div class="passo-botao"><a class="botao principal grande" href="${Cederj.base('aulas')}">${icone('livro')}Ver as aulas</a></div></div>
      ${s.faltou == null ? '' : `<div class="acoes"><button class="botao" data-acao="cederjContinuar">Continuar de onde parei</button></div>`}</section>${maisDoCederj()}`;
  if (s.tipo === 'atrasado') {
    const dia = Planos.plano.dias[s.de], hoje = Planos.plano.dias[s.i], comecou = Planos.dados.ultimoUso() > 0;
    return `${tituloCederj(nome, prova)}
      <section class="cartao passo"><div class="passo-topo"><h2>Por onde seguir?</h2></div>
        <div class="passo-corpo"><div class="passo-texto"><h3>${comecou ? 'Você parou em' : 'O plano começa em'}: ${esc(dia.titulo)}</h3><p class="suave">Semana ${dia.semana}. As datas andam para hoje, e nada se acumula.</p></div>
          <div class="passo-botao"><button class="botao principal grande" data-acao="cederjContinuar">${icone('iniciar')}Continuar de onde parei</button></div></div>
        <div class="acoes"><button class="botao" data-acao="cederjPular">${icone('pular')}Pular para hoje</button></div>
        <p class="miudo">Pular leva você para: ${esc(hoje.titulo)}. O que ficou para trás continua no roadmap, sem cobrança.</p></section>${recadoDoAtraso(dia)}${errosDaProva()}${maisDoCederj()}`;
  }
  const dia = Planos.plano.dias[s.i];
  return `${tituloCederj(dia.titulo, `${diaDaSemana(Planos.plano.data(s.i))} · semana ${dia.semana} de ${Planos.curso.semanas} · ${esc(Planos.curso.materias[dia.materia] || '')}`)}
    ${cartaoDaTarefa(dia)}${Planos.plano.semanas[dia.semana - 1].respiro ? recadoDoRespiro(`Semana de respiro: dias mais leves. Se algo ficou para trás, recupere agora pelo <a class="link" href="${Cederj.base('roadmap')}">roadmap</a>.`) : ''}${errosDaProva()}
    <div class="hoje-lista">${listaDoDia(dia)}${prova ? `<p class="cj-prova">${icone('agenda')}<span>${prova}</span></p>` : ''}</div>
    ${maisDoCederj()}`;
}
// Um dia qualquer, aberto pelo roadmap. O de hoje é a própria tela Hoje.
function telaCederjDia() {
  const dia = Planos.plano.porDia[rota().id], voltar = `<a class="botao" href="${Cederj.base('roadmap')}">${icone('voltar')}Roadmap</a>`;
  if (!dia) return tituloCederj('Dia não encontrado', '', voltar);
  const data = Planos.plano.data(dia.indice);
  return `${tituloCederj(dia.titulo, `${Planos.plano.temInicio() ? `${diaDaSemana(data)}, ${diaPorExtenso(data)}` : `Dia ${dia.indice + 1}`} · semana ${dia.semana} · ${esc(Planos.curso.materias[dia.materia] || '')}`, voltar)}${cartaoDaTarefa(dia, { hoje: Cederj.ehHoje(dia.id) })}<div class="hoje-lista">${listaDoDia(dia)}</div>`;
}

/* ---------- Roadmap: a trilha do mapa, com as 3 fases e as semanas ---------- */

const semanasDaFase = ({ semanas: [de, ate] }) => de === ate ? `Semana ${de}` : `Semanas ${de} a ${ate}`;
function telaCederjRoadmap() {
  const s = Planos.plano.situacao(), semanaAtual = Math.floor((s.tipo === 'atrasado' ? s.de : s.i) / 7) + 1, passa = Planos.plano.passaDaProva();
  const situacao = f => Planos.dados.percentual(f.semanas) >= 100 ? 'feito' : semanaAtual >= f.semanas[0] && semanaAtual <= f.semanas[1] ? 'atual' : semanaAtual > f.semanas[1] ? 'aberto' : 'futuro';
  const fases = Planos.curso.fases, escolhida = fases.find(f => UI.faseCederj === `${Planos.id}-${f.numero}`) || fases.find(f => situacao(f) === 'atual') || fases[0];
  const pct = Planos.dados.percentual(), pctFase = Planos.dados.percentual(escolhida.semanas);
  return `${tituloCederj('Roadmap', `${Planos.curso.semanas} semanas${Planos.plano.temInicio() ? `, de ${diaPorExtenso(Planos.plano.data(0))} a ${diaPorExtenso(Planos.plano.fim())}.` : '. As datas aparecem quando você escolher o dia de começar.'}${contagemDaProva() ? ` ${contagemDaProva()}.` : ''}`)}
    ${passa ? `<p class="miudo cj-passa">O plano termina ${plural(passa, 'dia', 'dias')} depois da data da prova.</p>` : ''}
    <section class="cartao roadmap-resumo cj-resumo-plano"><div><div class="linha"><h2>Progresso do plano</h2><b>${contar(pct, 'porcento', `mapa-${Planos.id}`)}</b></div>${barra(pct, 'Progresso do plano', 'viva')}<p class="miudo">${plural(Planos.dados.diasFeitos(), 'dia feito', 'dias feitos')} de ${Planos.curso.dias}. Cada dia vale o mesmo.</p></div></section>
    <ol class="mapa">${fases.map((f, i) => noDaTrilha({ i, total: fases.length, situacao: situacao(f), escolhido: f === escolhida, acao: 'cederjFase', id: f.numero, icone: f.icone, nome: f.titulo, pct: Planos.dados.percentual(f.semanas), chave: `${Planos.id}-f${f.numero}`, rodape: `<small>${semanasDaFase(f)}</small>` })).join('')}</ol>
    <section class="cartao modulo-aberto" id="modulo-aberto"><header><span class="no-icone">${icone(escolhida.icone)}</span><div><h2>${esc(escolhida.titulo)}: ${contar(pctFase, 'porcento', `aberto-${Planos.id}-${escolhida.numero}`)}</h2><p class="suave">${semanasDaFase(escolhida)}</p></div></header>
      ${Planos.plano.semanas.filter(x => x.fase === escolhida.numero).map(x => semanaDaTrilha(x, semanaAtual)).join('')}</section>`;
}
function semanaDaTrilha(s, atual) {
  const feitos = s.dias.filter(d => Planos.dados.diaFeito(d.id)).length, situacao = feitos === 7 ? 'feito' : s.numero === atual ? 'atual' : s.numero < atual ? 'aberto' : 'futuro', ini = Planos.plano.data(s.dias[0].indice), fim = Planos.plano.data(s.dias[6].indice);
  return blocoDaFase({ chave: `${Planos.id}-semana-${s.numero}`, aberta: s.numero === atual, situacao, numero: s.numero, titulo: `Semana ${s.numero}`, legenda: s.foco.join(' · ') || `${dataCurta(ini)} a ${dataCurta(fim)}`, conta: `${feitos}/7`,
    corpo: `<ul class="cj-dias">${s.dias.map(d => { const data = Planos.plano.data(d.indice), ok = Planos.dados.diaFeito(d.id), hoje = Cederj.ehHoje(d.id);
      return `<li class="${ok ? 'feito' : ''} ${hoje ? 'hoje' : ''}"><a href="${hoje ? Cederj.base('hoje') : Cederj.base('dia', d.id)}"><span class="cj-data">${Planos.plano.temInicio() ? `${DIAS[dataDaChave(data).getDay()]} <b>${dataCurta(data)}</b>` : `Dia <b>${d.indice + 1}</b>`}</span><span class="cj-dia-nome"><strong>${esc(d.titulo)}</strong><small>${esc(Planos.curso.materias[d.materia] || '')} · ${d.minutos} min${hoje ? ' · hoje' : ''}</small></span><span class="cj-sinal">${ok ? `${icone('certo')}<span class="so-leitor">Dia feito</span>` : ''}</span></a></li>`; }).join('')}</ul>` });
}

/* ---------- Aulas ---------- */

const nomeDoNivel = k => Planos.curso.niveis?.[k] || `Nível ${k}`;   // o campo "niveis" da ficha dá nome a eles
const temNota = v => Estado.verVideo(v).nota?.trim() ? `<span class="tem-nota" data-dica="Tem anotação">${icone('nota')}</span>` : '';
const pctTexto = n => n.pct == null ? '' : `${decimal(n.pct, 0)}% de acerto`;
function telaCederjAulas() {
  const materias = [...new Set(Planos.plano.aulas.map(a => a.materia))], comRedacao = Planos.curso.vestibular ? ['redacao'] : [], atual = [...materias, ...comRedacao].includes(UI.materiaCederj) ? UI.materiaCederj : 'todas';
  const redacao = !Planos.curso.vestibular ? '' : `<section class="cartao cj-materia"><h2>Redação</h2><ul class="cj-aulas"><li><a href="${Cederj.base('redacao')}"><span><strong>Vídeos de redação</strong><small>${Planos.plano.redacao.videos.length} vídeos, do zero até a prova</small></span>${icone('abrir')}</a></li></ul></section>`;   // a redação não tem mini-aula: leva à tela dela
  const lista = l => `<ul class="cj-aulas">${l.map(a => { const n = Planos.plano.numerosDaAula(a.id);
    return `<li><a href="${Cederj.base('aula', a.id)}"><span><strong>${esc(a.titulo)}</strong><small>Semana ${a.semana}${a.apoio ? ' · apoio' : ''} · ${n.feitos} de ${plural(n.total, 'exercício', 'exercícios')}${n.pct == null ? '' : ` · ${pctTexto(n)}`}</small></span>${temNota(a)}${icone('abrir')}</a></li>`; }).join('')}</ul>`;
  // Dentro da matéria: a trilha do zero, as do plano e, no fim, as avançadas.
  const grupo = m => { const l = Planos.plano.aulas.filter(a => a.materia === m), partes = [['Matemática do zero', l.filter(a => daTrilha(a.id))], ['Matemática da prova', l.filter(a => !daTrilha(a.id) && !a.opcional)], ['Avançado (opcional)', l.filter(a => a.opcional)]].filter(([, x]) => x.length);
    return `<section class="cartao cj-materia"><h2>${esc(Planos.curso.materias[m])}</h2>${partes.length > 1 ? partes.map(([nome, x]) => `<h3>${nome}</h3>${lista(x)}`).join('') : lista(l)}</section>`; };
  return `${tituloCederj('Aulas', `${Planos.plano.aulas.length} mini-aulas, com vídeos e exercícios.`, Planos.curso.vestibular ? `<a class="botao" href="${Cederj.base('provas')}">${icone('nota')}Provas e simulados</a>` : '')}
    <div class="cj-filtro"><div class="grupo" role="group" aria-label="${Planos.curso.vestibular ? 'Matéria' : 'Assunto'}">${[['todas', 'Todas'], ...[...materias, ...comRedacao].map(m => [m, Planos.curso.materias[m]])].map(([id, nome]) => `<button data-acao="cederjMateria" data-id="${id}" aria-pressed="${atual === id}">${esc(nome)}</button>`).join('')}</div></div>
    ${(atual === 'todas' ? materias : atual === 'redacao' ? [] : [atual]).map(grupo).join('')}${comRedacao.length && ['todas', 'redacao'].includes(atual) ? redacao : ''}`;
}
// inteira: com as partes (js/cederj-aulas.js). No "Escrever de cabeça" vale só o resumo. Nas aulas com muitas partes, o exemplo fecha a leitura.
function corpoDaAula(a, inteira = false) {
  const exemplo = a.exemplo ? `<div class="cj-exemplo"><strong>${a.partes?.length > 2 && inteira ? 'Para fechar, um exemplo' : 'Exemplo'}</strong><p>${linhas(a.exemplo)}</p></div>` : '', partes = inteira ? partesDaAula(a) : '';
  return `${inteira && a.precisa ? `<p class="miudo cj-precisa">${icone('ideia', 'ic-linha')}${esc(a.precisa)}.</p>` : ''}<p class="cj-resumo">${linhas(a.resumo)}</p>${a.partes?.length > 2 ? partes + exemplo : exemplo + partes}`;
}

// Uma lista de vídeos: a mesma na aula, na redação e no vídeo de apoio. contexto: o último pedaço do endereço (aula, tarefa ou "redacao").
function listaDeVideos(videos, contexto) {
  return `<ul class="cj-videos">${videos.map(v => {
    const aqui = Cederj.tocaNoSite(v), visto = Planos.dados.verVideo(v.id).visto, tipo = { playlist: 'playlist', canal: 'canal', busca: 'busca no YouTube' }[v.tipo], min = segundosDe(v.duracao);
    return `<li><a href="${Cederj.base('assistir', v.id, contexto)}">${icone(visto ? 'certo' : aqui ? 'play' : 'externo')}<span><strong>${esc(v.titulo)}</strong><small>${esc([v.canal, tipo, min && `${Math.max(1, Math.round(min / 60))} min`, visto && 'assistido'].filter(Boolean).join(' · '))}</small>${v.obs ? `<small class="cj-obs">${esc(v.obs)}</small>` : ''}</span>${temNota(v)}</a></li>`; }).join('')}</ul>`;
}
// Os principais; o canal, a playlist ou a busca do assunto; e os extras, que não entram no plano ("extra" em videos.json).
const grupoDoVideo = v => v.extra ? 'extra' : v.tipo === 'video' ? 'video' : 'mais';
const GRUPOS_DE_VIDEO = [['video', 'Vídeos'], ['mais', 'Ver mais no canal'], ['extra', 'Vídeos extras (opcional)']];
function videosDaAula(a) {
  const videos = a.videos.map(id => Planos.plano.videos[id]).filter(Boolean);
  const grupos = GRUPOS_DE_VIDEO.map(([id, nome]) => [nome, videos.filter(v => grupoDoVideo(v) === id)]).filter(([, l]) => l.length);
  return !grupos.length ? '' : `<section class="cartao cj-grupos">${grupos.map(([nome, l], i) => `${i ? `<h3>${nome}</h3>` : `<h2>${nome}</h2>`}${listaDeVideos(l, a.id)}`).join('')}</section>`;
}
function telaCederjAula() {
  const a = Planos.plano.porAula[rota().id], t = Cederj.tarefaAberta();
  if (!a) return vazioCederj('Aula não encontrada');
  const n = Planos.plano.numerosDaAula(a.id), qs = Planos.plano.daAula[a.id] || [];
  const nivel = k => { const l = qs.filter(q => q.nivel === k), certos = l.filter(q => Planos.dados.ultima(q.id)?.[2]).length; return l.length ? `<li><a class="botao" href="${Cederj.base('questoes', `${a.id}-n${k}`)}">${nomeDoNivel(k)}<small>${certos} de ${l.length} certos</small></a></li>` : ''; };
  const textos = (a.textos || []).map(x => { const l = qs.filter(q => q.texto === x.id), certos = l.filter(q => Planos.dados.ultima(q.id)?.[2]).length; return `<li><a href="${Cederj.base('questoes', `${a.id}-${x.id}`)}"><span><strong lang="en">${esc(x.titulo)}</strong><small>Semana ${x.semana} · ${certos} de ${l.length} certas</small></span>${icone('abrir')}</a></li>`; }).join('');
  return paginaDaAula(Planos.curso, a, `<article class="cartao cj-aula">${corpoDaAula(a, true)}
      ${t ? '' : `<div class="acoes"><a class="botao principal grande" href="${Cederj.base('questoes', a.id)}">${icone('alvo')}Fazer os exercícios</a></div>`}</article>
    ${videosDaAula(a)}
    ${textos ? `<section class="cartao cj-materia"><div class="titulo-secao"><h2>Os textos</h2><span class="suave">${pctTexto(n)}</span></div><ul class="cj-aulas">${textos}</ul></section>` : `<section class="cartao"><div class="titulo-secao"><h2>Exercícios</h2><span class="suave">${pctTexto(n)}</span></div><ul class="cj-niveis">${[0, 1, 2, 3].map(nivel).join('')}${a.temTreinoInfinito ? `<li><a class="botao" href="${Cederj.base('treino', a.id)}">${icone('trocar')}Treinar<small>${Planos.curso.vestibular ? 'contas novas' : 'questões novas'}, sem fim</small></a></li>` : ''}</ul></section>`}
    ${t ? `<div class="cj-seguir">${seguirCederj(t)}</div>` : ''}`);
}
const vazioCederj = titulo => `<section class="cartao assistir-vazio"><h1>${titulo}</h1><a class="botao" href="${Cederj.base('aulas')}">${icone('voltar')}Voltar às aulas</a></section>`;

/* ---------- questões: uma por vez ---------- */

// A sessão aberta. Fica guardada só neste aparelho, para recarregar a página não perder o lugar.
const SessaoCederj = {
  chave: '', x: null,
  // criar(): { lista: [questões], ... }. Uma sessão terminada não volta: abrir de novo começa outra.
  abrir(chave, criar) {
    if (this.chave === chave && this.x) return this.x;
    const g = Planos.andamento.pegar(chave);
    const lista = g?.ids?.map(id => typeof id === 'string' ? Planos.plano.questoes[id] : id);
    this.chave = chave;
    this.x = lista?.length && lista.every(Boolean) ? { ...g, lista } : { i: 0, respostas: [], fim: false, ...criar() };
    return this.x;
  },
  // Do treino infinito, guarda a própria questão (ela não tem id).
  guardar() { const { lista, ...x } = this.x; if (this.x.fim) Planos.andamento.tirar(this.chave); else Planos.andamento.guardar(this.chave, { ...x, ids: lista.map(q => q.id || q) }); },
  limpar() { this.chave = ''; this.x = null; },
};
const LETRAS_QUESTAO = ['A', 'B', 'C', 'D'];
const CONTAS_NO_PAPEL = ['matematica', 'fisica', 'quimica'];

// alternativas de uma questão. r: a resposta dada ('A' a 'D' ou 'N'); sem ela, dá para responder.
function alternativasHtml(q, r, { esconder = false } = {}) {
  return `<div class="cj-alternativas" role="group" aria-label="Alternativas">${LETRAS_QUESTAO.map(l => {
    const certa = r && !esconder && l === q.correta, minha = r === l, classe = esconder ? (minha ? 'marcada' : '') : certa ? 'certa' : minha ? 'errada' : '';
    const nota = esconder ? (minha ? 'sua resposta' : '') : certa ? (minha ? 'sua resposta, certa' : 'resposta certa') : minha ? 'sua resposta' : '';
    return `<button class="cj-alt ${classe}" data-acao="cederjResponder" data-id="${l}" ${r && !esconder ? 'disabled' : ''} ${esconder ? `aria-pressed="${minha}"` : ''}><b>${l}</b><span>${esc(q.alternativas[l])}</span>${nota ? `<small>${esconder ? '' : icone(certa ? 'certo' : 'fechar')}${nota}</small>` : ''}</button>`; }).join('')}</div>`;
}
// card: oferece "Virar card" mesmo quando acertou (quem está no caderno já errou uma vez).
function questaoHtml(x, { titulo = '', treino = false, dica = '', card = false } = {}) {
  const q = x.lista[x.i], r = x.respostas[x.i], certo = r === q.correta, ultima = !treino && x.i === x.lista.length - 1;
  return `<article class="cartao cj-questao"><p class="cj-conta">${titulo}${q.nivel != null ? ` · ${nomeDoNivel(q.nivel).toLowerCase()}` : ''}</p>
    ${textoCurto(textoDaQuestao(q))}
    <h1 class="cj-enunciado">${linhas(q.enunciado)}</h1>
    ${alternativasHtml(q, r)}${palavrasDoTexto(textoDaQuestao(q))}
    ${r ? `<div class="cj-resposta ${certo ? 'certa' : 'errada'}" role="status"><strong>${icone(certo ? 'certo' : r === 'N' ? 'ideia' : 'fechar')}${certo ? `Certo!${x.xp?.[x.i] ? ` +${x.xp[x.i]} XP` : ''}` : r === 'N' ? 'Tudo bem. Agora você vai saber' : 'Ainda não'}</strong><p>${linhas(q.explicacao)}</p>${certo || treino ? '' : '<p class="miudo">Foi para o seu Caderno de erros. Sai depois de 2 acertos em dias diferentes.</p>'}${!treino && (card || !certo) ? `<p>${botaoVirarCard(q.id)}</p>` : ''}</div>
      <div class="cj-seguir"><button class="botao principal grande" data-acao="cederjProxima">${ultima ? 'Ver o resultado' : 'Próxima questão'} <kbd>→</kbd></button></div>`
      : `<p class="cj-nao-sei"><button class="link" data-acao="cederjResponder" data-id="N">Não sei</button></p>${dica ? `<p class="miudo cj-dica">${icone('lapis')}${dica}</p>` : ''}`}
  </article>`;
}
const dicaDoPapel = q => { if (daTrilha(q.aula)) return DICA_DA_TRILHA(q.aula); const m = q.materia || Planos.plano.porAula[q.aula]?.materia || 'matematica'; return (Planos.curso.contasNoPapel || CONTAS_NO_PAPEL).includes(m) ? 'Faça as contas no papel.' : ''; };

const DICA_DA_TRILHA = aula => `<span>Sem pressa.${aula >= 'z03' && aula !== 'z07' && aula !== 'z09' ? ` Esqueceu a tabuada? <a class="link" href="${Cederj.base('aula', 'z03')}">Ver a tabela</a>` : ' Pode fazer no papel ou contar nos dedos'}.</span>`;

function telaCederjQuestoes() {
  const { id } = rota(), t = Cederj.tarefaAberta(), [, aulaId, nv, txt] = /^([a-z]\d\d)(?:-n([0-3])|-(t\d\d))?$/.exec(id || '') || [], aula = Planos.plano.porAula[t?.aula || aulaId];
  const voltar = t ? Cederj.voltar(t) : aula ? Cederj.base('aula', aula.id) : Cederj.base('hoje');
  const x = SessaoCederj.abrir(t?.id || `questoes:${id}`, () => ({ lista: t ? Planos.plano.questoesDa(t) : id === 'extra' ? Planos.plano.extra() : (Planos.plano.daAula[aulaId] || []).filter(q => (!nv || q.nivel === Number(nv)) && (!txt || q.texto === txt)) }));
  const nome = t?.ruim ? 'Um exercício e pronto' : aula?.titulo || (id === 'extra' ? 'Extra opcional' : t?.texto || 'Exercícios');
  if (!x.lista.length) { SessaoCederj.limpar(); return `${topoLimpo(voltar, esc(nome))}<section class="cartao hist-vazio">${icone('alvo')}<h2>Nada para fazer aqui</h2><p class="suave">Não há exercícios nesta lista.</p>${t ? seguirCederj(t) : ''}</section>`; }
  if (x.fim) return telaResultado(x, { t, voltar, nome, aulas: t?.ruim || id === 'extra' ? [] : [...new Set(x.lista.map(q => q.aula))] });
  return `${topoLimpo(voltar, esc(nome), 'Sair dos exercícios', { tempo: !daTrilha(x.lista[x.i].aula) })}${questaoHtml(x, { titulo: `Questão ${x.i + 1} de ${x.lista.length}`, dica: dicaDoPapel(x.lista[x.i]) })}`;
}
// O resumo no fim. Um botão: a próxima tarefa (ou voltar para a aula).
const errosDaSessao = x => botaoVirarTodos(x.lista.filter((q, i) => x.respostas[i] !== q.correta).map(q => q.id));
function telaResultado(x, { t, voltar, nome, aulas }) {
  const certas = x.lista.filter((q, i) => x.respostas[i] === q.correta).length, total = x.lista.length, xp = (x.xp || []).reduce((s, n) => s + (n || 0), 0);
  const repetir = Planos.plano.porAula[aulas.find(a => Planos.plano.pedeRepetir(a))];
  return `${topoLimpo(voltar, esc(nome))}<section class="cartao cj-resultado" role="status">
      <h1>${certas} de ${total} ${total === 1 ? 'certa' : 'certas'}</h1>${barra(certas / total * 100, 'Acertos')}
      <p class="suave">${certas === total ? 'Acertou todas.' : 'O que faltou foi para o seu Caderno de erros e volta em outro dia.'}${xp ? ` +${xp} XP.` : ''}</p>
      ${repetir ? `<p class="recado">${icone('ideia')}<span>Você está com menos de ${Planos.curso.repetirAulaSeAcertoMenorQue * 100}% em "${esc(repetir.titulo)}". Reler costuma ajudar: <a class="link" href="${Cederj.base('aula', repetir.id)}">rever a aula</a>. Só se quiser.</span></p>` : ''}
      ${errosDaSessao(x)}
      <div class="cj-seguir">${t ? seguirCederj(t) : `<a class="botao principal grande" href="${voltar}">${icone('certo')}Pronto</a>`}</div></section>`;
}

/* ---------- treino infinito ---------- */

// Na trilha do zero os números crescem: a cada 3 certas sobe um nível (0 a 4). Quem já acertou bastante antes começa um pouco acima.
const nivelDoTreino = (aula, certas = 0) => Math.min(4, Math.min(2, Math.floor(Planos.plano.numerosDaAula(aula).treinoCerto / 12)) + Math.floor(certas / 3));
const treinoNovo = (aulas, certas = 0) => { const lista = aulas.filter(a => Planos.gerador.AULAS_COM_GERADOR.includes(a)), a = lista[Math.floor(Math.random() * lista.length)]; return Planos.gerador.gerarExercicio(a, Math.random, daTrilha(a) ? nivelDoTreino(a, lista.length > 1 ? Math.floor(certas / 2) : certas) : 0); };
const aulasDoTreino = (t, id) => t?.gerador || (Planos.plano.porAula[id]?.temTreinoInfinito ? [id] : []);
function telaCederjTreino() {
  const { id } = rota(), t = Cederj.tarefaAberta(), aulas = aulasDoTreino(t, id), aula = Planos.plano.porAula[id] || (aulas.length === 1 ? Planos.plano.porAula[aulas[0]] : null);
  const voltar = t ? Cederj.voltar(t) : aula ? Cederj.base('aula', aula.id) : Cederj.base('aulas'), nome = aulas.length > 1 ? 'Treino misturado' : `Treino: ${aula?.titulo || ''}`;
  if (!aulas.length) return `${topoLimpo(voltar, 'Treino')}<section class="cartao hist-vazio">${icone('trocar')}<h2>Esta aula não tem treino infinito</h2></section>`;
  const x = SessaoCederj.abrir(t?.id || `treino:${id}`, () => ({ lista: [treinoNovo(aulas)], feitas: 0, certas: 0, meta: t?.quantidade || 0 }));
  if (x.fim) return `${topoLimpo(voltar, esc(nome))}<section class="cartao cj-resultado" role="status"><h1>${x.certas} de ${x.feitas} certas</h1>${barra(x.certas / x.feitas * 100, 'Acertos')}<p class="suave">Conta na porcentagem da aula. Treino não vai para o caderno e não dá XP.</p>
    <div class="cj-seguir">${t ? seguirCederj(t) : `<a class="botao principal grande" href="${voltar}">${icone('certo')}Pronto</a>`}</div><p><button class="link" data-acao="cederjTreinarMais">Treinar mais</button></p></section>`;
  const conta = `${x.meta ? `${Planos.curso.vestibular ? 'Conta' : 'Questão'} ${Math.min(x.feitas + (x.respostas[0] ? 0 : 1), x.meta)} de ${x.meta}` : `${plural(x.feitas, 'feita', 'feitas')}`} · ${plural(x.certas, 'certa', 'certas')}`;
  return `${topoLimpo(voltar, esc(nome), 'Sair do treino', { tempo: !daTrilha(x.lista[0].aula) })}${questaoHtml(x, { titulo: conta, treino: true, dica: dicaDoPapel(x.lista[0]) })}${x.meta || !x.feitas ? '' : `<p class="cj-parar"><button class="link" data-acao="cederjPararTreino">Parar por aqui</button></p>`}`;
}

/* ---------- recordar: escrever de cabeça e comparar ---------- */

// Os cards de Matemática e Física, por aula. As continhas da trilha não são fórmulas, e as avançadas só entram depois de começadas.
function formulasDosCards() {
  return Planos.plano.aulas.filter(a => ['matematica', 'fisica'].includes(a.materia) && !daTrilha(a.id) && (!a.opcional || Planos.plano.comecou(a.id))).map(a => { const l = Planos.plano.cards.filter(c => c.aula === a.id);
    return l.length ? `<h3>${esc(a.titulo)}</h3><dl class="cj-formulas">${l.map(c => `<div><dt>${esc(c.frente)}</dt><dd>${esc(c.verso)}</dd></div>`).join('')}</dl>` : ''; }).join('');
}
function telaCederjRecordar() {
  const t = Cederj.tarefaAberta(), formulas = rota().id === 'formulas', a = formulas ? { id: 'formulas', titulo: 'Fórmulas de Matemática e Física' } : Planos.plano.porAula[rota().id];
  if (!a) return topoLimpo(Cederj.base('aulas')) + tituloCederj('Aula não encontrada');
  const salvo = Planos.dados.dados().recordar[a.id], mostrar = UI.recordarCederj === (t?.id || a.id), texto = salvo && !(formulas && chaveDia(new Date(salvo.em)) !== chaveDia()) ? salvo.texto : '';   // as fórmulas começam em branco a cada dia
  return `${topoLimpo(t ? Cederj.voltar(t) : formulas ? Cederj.base('cartoes') : Cederj.base('aula', a.id), 'Escrever de cabeça')}
    <div class="cj-comparar ${mostrar ? 'lado-a-lado' : ''}"><section class="cartao"><h1>${esc(a.titulo)}</h1>
      <label class="campo"><span>${formulas ? 'Todas as que você lembra' : 'O que você lembra desta aula?'}</span><textarea id="recordar" rows="9" maxlength="6000" data-digitou="cederjRecordar" data-id="${a.id}" placeholder="Sem olhar. Escreva do seu jeito, mesmo que falte coisa.">${esc(texto)}</textarea></label>
      ${mostrar ? '' : `<button class="botao principal grande" data-acao="cederjComparar" data-id="${esc(t?.id || a.id)}">${icone('livro')}${formulas ? 'Mostrar as fórmulas' : 'Mostrar a mini-aula'}</button>`}</section>
      ${mostrar ? `<section class="cartao cj-aula"><h2>${formulas ? 'As fórmulas' : 'A mini-aula'}</h2>${formulas ? formulasDosCards() : corpoDaAula(a)}<p class="miudo">Compare e complete o que faltou no seu texto.</p></section>` : ''}</div>
    ${mostrar && t ? `<div class="cj-seguir">${seguirCederj(t)}</div>` : ''}`;
}

/* ---------- testes: o resultado só aparece no fim ---------- */

// Teste sem nota mínima: os acertos de cada aula e, embaixo, quais rever.
function porAssunto(x) {
  const m = new Map();
  x.lista.forEach((q, i) => { const r = m.get(q.aula) || [0, 0]; r[1]++; if (x.respostas[i] === q.correta) r[0]++; m.set(q.aula, r); });
  const linhasDoTeste = [...m].map(([id, [certas, total]]) => ({ a: Planos.plano.porAula[id], certas, total })).filter(l => l.a), rever = linhasDoTeste.filter(l => l.certas / l.total < Planos.curso.repetirAulaSeAcertoMenorQue);
  return `<ul class="ranking cj-por-assunto">${linhasDoTeste.map(l => `<li><div class="linha"><span>${esc(l.a.titulo)}</span><b>${l.certas} de ${l.total}</b></div>${barra(l.certas / l.total * 100, `Acertos em ${l.a.titulo}`)}</li>`).join('')}</ul>
        <p>${rever.length ? `${icone('ideia', 'ic-linha')}Vale rever: ${rever.map(l => `<a class="link" href="${Cederj.base('aula', l.a.id)}">${esc(l.a.titulo)}</a>`).join(', ')}.` : `${icone('certo', 'ic-linha')}Nenhum assunto pede revisão agora.`}${x.lista.some((q, i) => x.respostas[i] !== q.correta) ? ' O que faltou já está no seu Caderno de erros.' : ''}</p>`;
}
function telaCederjTeste() {
  const teste = Planos.plano.testes[rota().id], t = Cederj.tarefaAberta(), voltar = t ? Cederj.voltar(t) : Cederj.base('hoje');
  if (!teste) return topoLimpo(voltar) + tituloCederj('Teste não encontrado');
  const x = SessaoCederj.abrir(t?.id || `teste:${teste.id}`, () => ({ lista: teste.questoes })), total = x.lista.length;
  if (x.fim) {
    const certas = x.lista.filter((q, i) => x.respostas[i] === q.correta).length, passou = certas >= teste.meta, semMeta = teste.meta == null;
    return `${topoLimpo(voltar, esc(teste.titulo))}<section class="cartao cj-resultado" role="status"><h1>${certas} de ${total} certas</h1>${barra(certas / total * 100, 'Acertos')}
        ${semMeta ? porAssunto(x) : `<p>${icone(passou ? 'certo' : 'ideia', 'ic-linha')}${passou ? `Meta batida: eram ${teste.meta}.` : `A meta é ${teste.meta}. O que faltou já está no seu Caderno de erros.`}</p>`}
        ${errosDaSessao(x)}
        <div class="cj-seguir">${t ? seguirCederj(t) : `<a class="botao principal grande" href="${voltar}">${icone('certo')}Pronto</a>`}</div></section>
      <section class="cartao"><h2>Questão por questão</h2><ol class="cj-gabarito">${x.lista.map((q, i) => { const r = x.respostas[i], ok = r === q.correta; return `<li class="${ok ? 'certa' : 'errada'}"><p><strong>${linhas(q.enunciado)}</strong></p><p>${icone(ok ? 'certo' : 'fechar', 'ic-linha')}${ok ? 'Você acertou' : r && r !== 'N' ? `Você marcou ${r}: ${esc(q.alternativas[r])}` : 'Sem resposta'}${ok ? '' : `. Certa: ${q.correta}, ${esc(q.alternativas[q.correta])}`}</p><p class="suave">${linhas(q.explicacao)}</p></li>`; }).join('')}</ol></section>`;
  }
  const q = x.lista[x.i], r = x.respostas[x.i], ultima = x.i === total - 1, faltam = total - x.lista.filter((_, i) => x.respostas[i]).length;
  return `${topoLimpo(voltar, esc(teste.titulo), 'Sair do teste')}<article class="cartao cj-questao"><p class="cj-conta">Questão ${x.i + 1} de ${total}${teste.meta == null ? '' : ` · meta: ${teste.meta}`}</p><h1 class="cj-enunciado">${linhas(q.enunciado)}</h1>
    ${alternativasHtml(q, r, { esconder: true })}
    <p class="cj-nao-sei"><button class="link" data-acao="cederjResponder" data-id="N" aria-pressed="${r === 'N'}">Não sei${r === 'N' ? ' (marcado)' : ''}</button></p>
    <div class="cj-seguir cj-dupla">${x.i ? `<button class="botao grande" data-acao="cederjAnterior">${icone('voltar')}Anterior</button>` : ''}${ultima ? `<button class="botao principal grande" data-acao="cederjTerminarTeste">Terminar o teste</button>` : `<button class="botao ${r ? 'principal' : ''} grande" data-acao="cederjProxima">Próxima <kbd>→</kbd></button>`}</div>
    <p class="miudo">${icone('lapis', 'ic-linha')}${Planos.curso.vestibular ? 'Faça as contas no papel. ' : 'Se precisar, faça no papel. '}O resultado aparece só no fim.${ultima && faltam ? ` Sem resposta: ${faltam}.` : ''}</p></article>`;
}

/* ---------- Caderno de erros, dentro do curso ---------- */

function telaCederjErros() {
  const { id } = rota(), t = Cederj.tarefaAberta(), uma = id && id !== '-' ? Planos.plano.questoes[id] : null;
  const voltar = t ? Cederj.voltar(t) : uma ? '#/caderno' : Cederj.base('hoje'), texto = t ? esc(t.texto) : 'Caderno de erros';
  const daq = i => Planos.plano.questoes[i.chave.split('|')[2]], hoje = chaveDia();
  // As que já podem voltar vêm primeiro. Tarefa longa: entram também as que ainda não foram acertadas hoje. O tanto cabe no tempo da tarefa.
  const lista = () => uma ? [uma] : [...new Set([...Caderno.questoesParaHoje(), ...(t && t.minutos < 15 ? [] : Caderno.questoesAbertas().filter(i => !(i.acertos || []).includes(hoje)))])].map(daq).filter(Boolean).slice(0, t ? Math.max(3, Math.round(t.minutos / 2)) : 20);
  const x = SessaoCederj.abrir(t?.id || `erros:${id || ''}`, () => ({ lista: lista() })), virar = t && /virar card/.test(t.texto) ? errosParaVirar() : '';
  const deProva = Provas.errosAbertos().length, abertas = Caderno.questoesAbertas().length - deProva;   // as de prova têm a tela delas: precisam do PDF
  const caderno = `<a class="link" href="#/caderno">Ver o caderno</a>${deProva ? `</p><p class="suave">E ${plural(deProva, 'erro', 'erros')} de prova: <a class="link" href="${Cederj.base('provas')}">ver em Provas</a>` : ''}`;
  if (!x.lista.length) { SessaoCederj.limpar(); return `${topoLimpo(voltar, texto)}<section class="cartao hist-vazio">${icone('caderno')}<h2>Nenhum erro para refazer agora</h2><p class="suave">${abertas ? `${plural(abertas, 'questão está', 'questões estão')} no caderno e ${abertas === 1 ? 'volta' : 'voltam'} em outro dia.` : 'Toda questão que você errar entra no caderno sozinha.'} ${caderno}</p>${virar}${t ? seguirCederj(t) : `<a class="botao principal" href="${voltar}">Voltar</a>`}</section>`; }
  if (x.fim) { const certas = x.lista.filter((q, i) => x.respostas[i] === q.correta).length;
    return `${topoLimpo(voltar, texto)}<section class="cartao cj-resultado" role="status"><h1>${certas} de ${x.lista.length} ${x.lista.length === 1 ? 'certa' : 'certas'}</h1>${barra(certas / x.lista.length * 100, 'Acertos')}<p class="suave">${abertas ? `${plural(abertas, 'questão continua', 'questões continuam')} no caderno. Cada uma sai depois de 2 acertos em dias diferentes.` : `O caderno ${Planos.curso.vestibular ? 'do Cederj' : 'deste curso'} está vazio.`} ${caderno}</p>${virar}<div class="cj-seguir">${t ? seguirCederj(t) : `<a class="botao principal grande" href="${voltar}">${icone('certo')}Pronto</a>`}</div></section>`; }
  return `${topoLimpo(voltar, texto)}${questaoHtml(x, { titulo: `Erro ${x.i + 1} de ${x.lista.length}`, dica: dicaDoPapel(x.lista[x.i]), card: true })}`;
}
// "Anotar os erros e virar card": os exercícios que você errou hoje.
function errosParaVirar() {
  const ids = errosDeHoje();
  return !ids.length ? '' : `<div class="cj-erros-hoje"><h3>Você errou hoje</h3><ul class="cj-virados">${ids.map(id => `<li><span>${esc(Planos.plano.questoes[id].enunciado)}</span>${botaoVirarCard(id)}</li>`).join('')}</ul>${ids.length > 1 ? botaoVirarTodos(ids) : ''}</div>`;
}

/* ---------- lembrete: a tarefa que só tem texto ---------- */

function telaCederjTarefa() {
  const t = Cederj.tarefaAberta();
  if (!t) return topoLimpo(Cederj.base('hoje')) + tituloCederj('Tarefa não encontrada');
  if (Cederj.como(t)[2] !== 'tarefa') { setTimeout(() => location.replace(Cederj.link(t))); return ''; }   // endereço antigo: esta tarefa agora tem a tela dela
  return `${topoLimpo(Cederj.voltar(t), `${t.minutos} min`)}<section class="cartao cj-provisoria">${icone('agenda')}<h1>${esc(t.texto)}</h1><div class="cj-seguir">${seguirCederj(t)}</div></section>`;
}

/* ---------- vídeo: a mesma página dos outros cursos (js/player.js) ---------- */

const ABRE_FORA = {
  playlist: 'É uma playlist. Escolha a aula do assunto e marque quando terminar.', canal: 'É um canal. Procure o assunto e marque quando terminar.',
  busca: 'É uma busca no YouTube. Escolha um vídeo e marque quando terminar.', video: 'Abre no YouTube. Marque quando terminar.',
};
function telaCederjAssistir() {
  const v = Planos.plano.videos[rota().id];
  if (!v) return vazioCederj('Vídeo não encontrado');
  Cederj.abriu = Cederj.tarefaAberta()?.id || '';   // sair da página ainda pode completar os 90%: a tarefa é esta
  if (Cederj.tocaNoSite(v)) return telaAssistir(Planos.curso);
  return paginaDaAula(Planos.curso, v, `<section class="cartao cj-provisoria">${icone('play')}<p class="suave">${ABRE_FORA[v.tipo] || ABRE_FORA.video}</p>
      <p><a class="botao grande" href="${esc(v.url)}" target="_blank" rel="noopener">${icone('externo')}Abrir no YouTube</a></p></section>
    <div class="assistir-info">${acoesAssistir(Planos.curso, v)}</div>`);
}

/* ---------- Ajustes do curso ---------- */

function telaCederjAjustes() {
  const c = Planos.dados.dados().config, passa = Planos.plano.passaDaProva();
  return `${tituloCederj('Ajustes do curso', `${c.dataProva ? 'As datas' : 'A data'} do seu plano e os cards. O que você já fez continua marcado.`)}
    <section class="cartao cj-ajustes"><label class="campo"><span>Data de início</span><input type="date" data-mudou="cederjInicio" value="${c.inicio}"><small class="suave">O dia 1 passa a ser esta data, e o plano inteiro anda junto.${Planos.plano.temInicio() ? ` Ele termina em ${diaPorExtenso(Planos.plano.fim())}.` : ''}${Planos.curso.vestibular ? '' : ' A revisão da semana cai no 7º dia: começando em uma segunda-feira, ela cai no domingo.'}</small></label>
      ${!Planos.curso.vestibular ? '' : `<label class="campo"><span>Data da prova</span><input type="date" data-mudou="cederjProva" value="${c.dataProva}"></label>
      <label class="liga"><span>A data da prova é estimada<small>Desligue quando sair a data oficial.</small></span><input type="checkbox" role="switch" data-mudou="cederjEstimada" ${c.estimada ? 'checked' : ''}></label>`}
      ${passa ? `<p class="miudo cj-passa">O plano termina ${plural(passa, 'dia', 'dias')} depois da data da prova.</p>` : ''}
      <label class="campo"><span>Retenção dos cards</span><select data-mudou="cederjRetencao">${[0.8, 0.85, 0.88, 0.9, 0.92, 0.94, 0.95, 0.97].map(v => `<option value="${v}" ${Math.abs(c.retencao - v) < 0.001 ? 'selected' : ''}>${decimal(v * 100, 0)}%${v === 0.9 ? ' (padrão)' : ''}</option>`).join('')}</select><small class="suave">Chance de lembrar na revisão. Mais alta = revisões mais frequentes. Vale das próximas respostas em diante.</small></label></section>`;
}

// As telas que só existem em curso com prova. Nos outros, o endereço abre a tela Hoje (rota, em js/app.js).
const SO_DO_VESTIBULAR = ['provas', 'prova', 'treinoprova', 'resultado', 'redacao'];
const temTelaNoPlano = (curso, aba) => Object.hasOwn(TELAS_CEDERJ, aba || '') && (curso.vestibular || !SO_DO_VESTIBULAR.includes(aba));
const comConteudo = tela => () => Planos.plano.pronto ? tela() : carregandoCederj();
const TELAS_CEDERJ = Object.fromEntries(Object.entries({ hoje: telaCederjHoje, roadmap: telaCederjRoadmap, aulas: telaCederjAulas, cartoes: telaCederjCartoes, revisar: telaCederjRevisar, redacao: telaCederjRedacao, configurar: telaCederjAjustes, dia: telaCederjDia, aula: telaCederjAula, questoes: telaCederjQuestoes, treino: telaCederjTreino,
  recordar: telaCederjRecordar, teste: telaCederjTeste, erros: telaCederjErros, tarefa: telaCederjTarefa, assistir: telaCederjAssistir,
  provas: telaCederjProvas, prova: telaCederjProva, treinoprova: telaCederjProva, resultado: telaCederjResultado }).map(([id, tela]) => [id, comConteudo(tela)]));

/* ---------- nos cartões da tela inicial e nas Estatísticas ---------- */

// Uma linha com a situação, sem precisar do conteúdo do curso.
function resumoDoCederj() {
  const s = Planos.plano.situacao();
  return s.tipo === 'escolher' ? 'Escolha <b>o dia de começar</b>' : s.tipo === 'antes' ? `Começa em <b>${diaPorExtenso(s.data)}</b>` : s.tipo === 'concluido' ? '<b>Plano concluído</b>' : s.tipo === 'atrasado' ? 'Continue <b>de onde parou</b>' : s.feito ? '<b>Dia feito</b>' : `Hoje: <b>dia ${s.i + 1} do plano</b>`;
}
// Um cartão por curso do tipo "plano", na tela inicial e nas Estatísticas.
const cartoesDosPlanos = () => Planos.lista().map(p => Planos.com(p.curso.id, cartaoCursoCederj)).join('');
const planosNasEstatisticas = () => Planos.lista().map(p => Planos.com(p.curso.id, cartaoCederjNasEstatisticas)).join('');
function cartaoCursoCederj() {
  const c = Planos.curso, pct = Planos.dados.percentual();
  return `<a class="curso-cartao ativo curso-plano" href="#/${c.id}" style="${coresDoCartao(c)}">
    <span class="curso-fundo" aria-hidden="true">${iconeCurso(c)}</span><span class="brilho" aria-hidden="true"></span>
    <span class="curso-icone" style="view-transition-name:icone-${c.id}">${iconeCurso(c)}</span>
    <h3>${esc(c.nome)}</h3><p>${esc(c.descricao)}</p>
    <div class="curso-base"><p class="curso-atual">${resumoDoCederj()}</p>
      <div class="linha"><span>${Planos.dados.diasFeitos()} de ${c.dias} dias</span><b>${contar(pct, 'porcento', `cartao-${c.id}`)}</b></div>${barra(pct, `Progresso em ${c.nome}`, 'viva')}</div>
  </a>`;
}
function cartaoCederjNasEstatisticas() {
  if (!Planos.dados.usado()) return '';
  const d = Planos.dados.dados(), t = Object.values(d.ex).flatMap(x => x.t), certas = t.filter(l => l[2]).length, tarefas = Object.keys(d.tarefas).filter(id => Planos.dados.tarefaFeita(id)).length;
  return `<section class="cartao c12"><div class="titulo-secao"><h2>${esc(Planos.curso.nome)}</h2><a class="link" href="${Cederj.base('hoje')}">Abrir o curso</a></div>
    <dl class="quarteto"><div><dt>Dias do plano feitos</dt><dd>${Planos.dados.diasFeitos()}</dd></div><div><dt>Tarefas feitas</dt><dd>${tarefas}</dd></div><div><dt>Questões respondidas</dt><dd>${decimal(t.length, 0)}</dd></div><div><dt>Acerto</dt><dd>${t.length ? `${decimal(certas / t.length * 100, 0)}%` : '0%'}</dd></div></dl></section>`;
}
// O "Próximo passo" do Cederj sem vídeo no meio: a próxima tarefa de hoje. Sem o conteúdo carregado, ou com o dia feito ou atrasado, a tela Hoje.
function passoDoCederj() {
  Cederj.trazer();
  const s = Planos.plano.situacao(), t = Planos.plano.pronto && s.tipo === 'dia' ? Planos.plano.proxima(Planos.plano.dias[s.i]) : null, link = t ? Cederj.link(t) : Cederj.base('hoje');
  return { link, titulo: t ? nomeDaTarefa(t) : 'Seguir o plano', detalheHtml: `${resumoDoCederj()}.`, botao: `<a class="botao principal grande" href="${esc(link)}">${icone('iniciar')}Continuar</a>` };
}

/* ---------- ações ---------- */

function depoisDeResponderCederj() {
  SessaoCederj.guardar();
  const eventos = Progresso.verificar();
  desenhar();
  if (eventos.length) Interface.comemorar(eventos);
  $('[data-acao="cederjProxima"]')?.focus({ preventScroll: true });
}
const AcoesCederj = {
  ...AcoesDaProva,   // js/cederj-provas.js
  ...AcoesDosCards,   // js/cederj-cards.js
  ...AcoesDaRedacao,   // js/cederj-redacao.js
  cederjData(id) { const corte = `data-${id}`; if (Planos.dados.vale('datas', id, corte)) Planos.dados.desmarcar('datas', id, corte); else Planos.dados.marcar('datas', id, corte); Planos.dados.salvar(); desenhar(); },
  cederjTentar() { Planos.plano.erro = ''; desenhar(); },
  cederjMateria(id) { UI.materiaCederj = id; desenhar(); },
  cederjFase(n) { UI.faseCederj = `${Planos.id}-${n}`; desenhar(); },
  cederjComecar(dia) { Planos.plano.mudarInicio(dia); mudou(); scrollTo(0, 0); },
  cederjContinuar() { Planos.plano.continuar(); desenhar(); },
  cederjPular() { Planos.plano.pular(); desenhar(); },
  cederjDiaRuim(id) { Planos.plano.ruim(id, true); mudou(); },
  cederjDiaNormal(id) { Planos.plano.ruim(id, false); mudou(); },
  cederjMarcar(id) { if (Planos.dados.tarefaFeita(id)) Planos.plano.reabrir(id); else Cederj.concluir(id); mudou(); },
  // Conclui e já abre a próxima. A última volta para o dia, que fecha como "dia feito".
  cederjConcluir(id) {
    const t = Planos.plano.tarefa(id);
    if (!t) return;
    Cederj.concluir(id);
    const prox = Cederj.depoisDe(t), eventos = Progresso.verificar();
    irPara(prox ? Cederj.link(prox) : Cederj.voltar(t));
    if (eventos.length) Interface.comemorar(eventos);
  },
  cederjResponder(letra) {
    const x = SessaoCederj.x, { aba } = rota();
    if (!x || x.fim) return;
    if (aba === 'teste') { x.respostas[x.i] = letra; SessaoCederj.guardar(); return desenhar(); }   // sem dizer se acertou
    if (x.respostas[x.i]) return;
    const q = x.lista[x.i], certa = letra === q.correta;
    x.respostas[x.i] = letra;
    if (aba === 'treino') { Planos.dados.treinou(q.aula, certa); x.feitas++; if (certa) x.certas++; }
    else (x.xp ||= [])[x.i] = Planos.dados.responder(q.id, letra, certa).xp;
    depoisDeResponderCederj();
  },
  cederjProxima() {
    const x = SessaoCederj.x, { aba } = rota(), t = Cederj.tarefaAberta();
    if (!x || x.fim) return;
    if (aba !== 'teste' && !x.respostas[x.i]) return;
    if (aba === 'treino') {
      if (x.meta && x.feitas >= x.meta) return this.cederjTerminar(t);
      Object.assign(x, { lista: [treinoNovo(aulasDoTreino(t, rota().id), x.certas)], respostas: [], i: 0 });
    } else if (x.i < x.lista.length - 1) x.i++;
    else if (aba === 'teste') return;
    else return this.cederjTerminar(t);
    SessaoCederj.guardar(); desenhar(); scrollTo(0, 0);
    $('.cj-alt')?.focus({ preventScroll: true });
  },
  cederjAnterior() { const x = SessaoCederj.x; if (x && !x.fim && x.i > 0) { x.i--; SessaoCederj.guardar(); desenhar(); } },
  // Fim da lista: marca a tarefa sozinha, e o botão da tela já aponta para a próxima.
  cederjTerminar(t = Cederj.tarefaAberta()) {
    SessaoCederj.x.fim = true; SessaoCederj.guardar();
    if (t) Cederj.concluir(t.id);
    mudou(); scrollTo(0, 0);
    $('.cj-seguir .principal')?.focus({ preventScroll: true });
  },
  // O teste é corrigido de uma vez: cada questão conta como uma resposta. Em branco vale como "Não sei".
  async cederjTerminarTeste() {
    const x = SessaoCederj.x, vazias = x.lista.filter((_, i) => !x.respostas[i]).length;
    if (vazias && !await Interface.confirmar('Terminar o teste?', `${plural(vazias, 'questão está', 'questões estão')} sem resposta e ${vazias === 1 ? 'conta' : 'contam'} como erro.`, 'Terminar')) return;
    if (x.fim) return;
    x.lista.forEach((q, i) => { const r = x.respostas[i] ||= 'N'; Planos.dados.responder(q.id, r, r === q.correta); });
    const teste = Planos.plano.testes[rota().id];
    (Planos.dados.dados().testes[teste.id] ||= []).push({ em: Date.now(), certas: x.lista.filter((q, i) => x.respostas[i] === q.correta).length, total: x.lista.length });
    Planos.dados.salvar();
    this.cederjTerminar();
  },
  cederjPararTreino() { this.cederjTerminar(null); },
  cederjTreinarMais() { const t = Cederj.tarefaAberta(); Object.assign(SessaoCederj.x, { fim: false, lista: [treinoNovo(aulasDoTreino(t, rota().id), SessaoCederj.x.certas)], respostas: [], i: 0, meta: 0 }); desenhar(); },
  cederjComparar(id) { UI.recordarCederj = id; Planos.dados.salvar(); desenhar(); },
};
const MudancasDoCederj = {
  ...MudancasDaProva,
  ...MudancasDaRedacao,
  cederjRetencao(valor) { Planos.plano.mudarConfig({ retencao: Number(valor) }); desenhar(); },
  // Data inválida ou apagada: volta a que estava.
  cederjInicio(valor) { if (DIA_OK(valor)) Planos.plano.mudarInicio(valor); mudou(); },
  cederjProva(valor) { if (DIA_OK(valor)) Planos.plano.mudarConfig({ dataProva: valor }); desenhar(); },
  cederjEstimada(_, __, el) { Planos.plano.mudarConfig({ estimada: el.checked }); desenhar(); },
};
const DigitacaoDoCederj = {
  ...DigitacaoDaProva,
  ...DigitacaoDaRedacao,
  cederjRecordar(valor, id) {
    const d = Planos.dados.dados();
    if (valor.trim()) d.recordar[id] = { texto: valor, em: Date.now() }; else delete d.recordar[id];
    const dados = Planos.dados;
    clearTimeout(this.esperaCederj); this.esperaCederj = setTimeout(() => dados.salvar(), 400);
    dados.sujo = true;   // sair da página antes disso também salva (Estado.salvar)
  },
};

// Teclado: A a D respondem, setas andam. Nestas telas, os números e o M dos outros cursos ficam desligados.
function teclaCederj(e) {
  const { curso, aba } = rota();
  if (!ehCursoPlano(curso)) return false;
  if (TELAS_DE_PROVA.includes(aba)) return Provas.tecla(e) || /^[mnp1-9]$/.test(e.key.toLowerCase());   // js/cederj-provas.js
  if (aba === 'revisar') return teclaDosCards(e, e.key.toLowerCase());
  const tecla = e.key.toLowerCase(), sessao = ['questoes', 'treino', 'erros', 'teste'].includes(aba);
  if (sessao && SessaoCederj.x && !SessaoCederj.x.fim) {
    const letra = tecla.toUpperCase(), alts = $$('.cj-alt:not(:disabled)');
    if (LETRAS_QUESTAO.includes(letra)) { e.preventDefault(); Acoes.cederjResponder(letra); return true; }
    if (tecla === 'arrowright') { e.preventDefault(); Acoes.cederjProxima(); return true; }
    if (tecla === 'arrowleft' && aba === 'teste') { e.preventDefault(); Acoes.cederjAnterior(); return true; }
    if ((tecla === 'arrowdown' || tecla === 'arrowup') && alts.length) {
      e.preventDefault();
      const i = alts.indexOf(document.activeElement), passo = tecla === 'arrowdown' ? 1 : -1;
      alts[i < 0 ? (passo > 0 ? 0 : alts.length - 1) : (i + passo + alts.length) % alts.length].focus();
      return true;
    }
  }
  if (tecla === 'n' && ['assistir', 'aula'].includes(aba)) { e.preventDefault(); Assistir.anotar(); return true; }   // anota, como na página do vídeo dos outros cursos
  return tecla === 'm' || tecla === 'n' || [...LIMPAS_CEDERJ, 'assistir', 'aula'].includes(aba) && /^[1-9]$/.test(tecla);
}
