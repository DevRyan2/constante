/* =====================================================================
   CEDERJ: os cards de revisão
   ---------------------------------------------------------------------
   Endereços: #/cederj/cartoes                 a aba Cartões do curso
              #/cederj/revisar[/-/TAREFA]      a sessão, a mesma do Inglês

   Reaproveita do Inglês o motor (js/fsrs.js) e o visual (css/ingles.css), mas
   com gaveta própria: DadosCederj.dados().cartoes. Nada daqui mexe no Inglês.

   De onde vêm os cards:
     'c-m01-01'  o deck do curso (cursos/cederj/cards.json). Cada um só entra
                 quando o plano chega na semana dele. Os da tabuada têm também
                 o dia (campo "dia"): 2 por dia, desde o primeiro. Os de uma aula
                 avançada (opcional), só depois que você começa a aula.
     'e-m01-03'  um exercício que você errou e virou card: a frente é o
                 enunciado, o verso é a resposta certa e a explicação. Entra no
                 dia seguinte, antes dos do deck. Erro de prova não vira card: o
                 site não tem o enunciado.
   No máximo CursoCederj.cardsNovosPorDia novos por dia, juntando os dois.
   ===================================================================== */

const CardsCederj = {
  desfazer: null,   // a última resposta, para "Desfazer" (só nesta aba)
  todos: () => DadosCederj.dados().cartoes,

  /* ---------- quais existem ---------- */

  virou(id) { const x = this.todos()[`e-${id}`]; return Boolean(x?.criado > (x?.tirado || 0)); },
  // O card pronto para mostrar. null: saiu do curso, ou o erro deixou de ser card.
  get(id) {
    if (!id.startsWith('e-')) { const c = PlanoCederj.porCard[id]; return c ? { ...c, detalhe: PlanoCederj.porAula[c.aula]?.titulo || '' } : null; }
    const q = PlanoCederj.questoes[id.slice(2)];
    if (!q || !this.virou(q.id)) return null;
    // "Qual frase...": sem as opções, a pergunta não tem resposta.
    const opcoes = /\bqual (d?as )?(frase|palavra|opç)/i.test(q.enunciado) ? `\n\n${Object.values(q.alternativas).join('\n')}` : '';
    const texto = textoDaQuestao(q);   // inglês: sem o texto, a pergunta não tem resposta
    return { id, aula: q.aula, materia: q.materia || PlanoCederj.porAula[q.aula]?.materia || 'matematica', frente: (texto ? `${texto.texto}\n\n` : '') + q.enunciado + opcoes, verso: q.alternativas[q.correta], explicacao: q.explicacao, erro: true, detalhe: 'erro seu' };
  },
  virar(id, ligar = true) {
    if (!PlanoCederj.questoes[id]) return;
    const x = this.todos()[`e-${id}`] ||= {};
    if (ligar) x.criado = Math.max(Date.now(), (x.tirado || 0) + 1); else x.tirado = Math.max(Date.now(), x.criado || 0);
    this.desfazer = null;
    DadosCederj.salvar();
  },
  deErros() { return Object.keys(this.todos()).filter(id => id.startsWith('e-') && this.get(id)); },

  // Quais do deck já podem aparecer.
  liberados() {
    const s = PlanoCederj.situacao(), semana = PlanoCederj.semanaAtual(), dia = s.tipo === 'antes' ? -1 : s.tipo === 'atrasado' ? s.de : s.i, aberta = {};
    return PlanoCederj.cards.filter(c => c.semana <= semana && (c.dia ?? 0) <= dia && (!PlanoCederj.porAula[c.aula]?.opcional || (aberta[c.aula] ??= PlanoCederj.comecou(c.aula))));
  },

  /* ---------- a fila de hoje ---------- */

  dia: ms => chaveDia(new Date(ms)),
  novosHoje() { const hoje = chaveDia(); return Object.values(this.todos()).filter(x => x.r && this.dia(x.inicio) === hoje).length; },
  fila() {
    const hoje = chaveDia(), fim = dataDaChave(somarDias(hoje, 1)).setHours(0, 0, 0, 0), aprendendo = [], revisoes = [], x = this.todos();
    for (const [id, { r }] of Object.entries(x)) {
      if (!r || !this.get(id)) continue;
      if (r.e !== 'revisao') aprendendo.push({ id, vence: r.vence }); else if (r.vence < fim) revisoes.push({ id, vence: r.vence });
    }
    const erros = this.deErros().filter(id => !x[id].r && this.dia(x[id].criado) < hoje).sort((a, b) => x[a].criado - x[b].criado);
    // Os da tabuada (com "dia") vêm primeiro, no máximo 2 por dia, mesmo com atraso.
    const livres = this.liberados().filter(c => !x[c.id]?.r), daTabuada = PlanoCederj.cards.filter(c => c.dia != null && x[c.id]?.r && this.dia(x[c.id].inicio) === hoje).length;
    const deck = [...livres.filter(c => c.dia != null).slice(0, Math.max(0, 2 - daTabuada)), ...livres.filter(c => c.dia == null).sort((a, b) => a.semana - b.semana)].map(c => c.id);
    const cedo = (a, b) => a.vence - b.vence, esperando = [...erros, ...deck];
    return { aprendendo: aprendendo.sort(cedo), revisoes: revisoes.sort(cedo), novos: esperando.slice(0, Math.max(0, CursoCederj.cardsNovosPorDia - this.novosHoje())).map(id => ({ id })), esperando: esperando.length };
  },
  // A mesma ordem do Inglês: o que está aprendendo e já venceu, revisões com novos no meio e, no fim, o que vence em até 20 minutos.
  proximo(agora = Date.now()) {
    const f = this.fila(), { revisoes: rev, novos: nov } = f, venceu = f.aprendendo.find(i => i.vence <= agora);
    if (venceu) return venceu.id;
    if (rev.length || nov.length) {
      const cada = nov.length ? Math.max(1, Math.floor(rev.length / nov.length)) : Infinity;
      return (nov.length && (!rev.length || this.vistosHoje() % (cada + 1) === cada) ? nov : rev)[0].id;
    }
    return f.aprendendo.find(i => i.vence <= agora + 20 * 60000)?.id || null;
  },
  vistosHoje() { const hoje = chaveDia(); return Object.values(this.todos()).filter(x => x.r && this.dia(x.r.ultima) === hoje).length; },
  // Quantos vencem amanhã.
  amanha() { const dia = somarDias(chaveDia(), 1); return Object.entries(this.todos()).filter(([id, x]) => x.r && this.dia(x.r.vence) === dia && this.get(id)).length; },
  numeros() {
    const x = this.todos(), livres = new Set(this.liberados()), firme = id => ['revisao', 'reaprendendo'].includes(x[id]?.r?.e), liberados = PlanoCederj.cards.filter(c => livres.has(c) || x[c.id]?.r);
    const materias = [...new Set(liberados.map(c => c.materia))].map(m => { const l = liberados.filter(c => c.materia === m); return { nome: CursoCederj.materias[m], total: l.length, firmes: l.filter(c => firme(c.id)).length }; });
    return { total: PlanoCederj.cards.length, liberados: liberados.length, materias };
  },

  /* ---------- responder ---------- */

  opcoes: id => ({ retencao: DadosCederj.dados().config.retencao, maximo: 365, variar: true, chave: `cederj|${id}` }),
  previsao(id, agora = Date.now()) { return FSRS.previsao(this.todos()[id]?.r, agora, this.opcoes(id)); },
  responder(id, nota, agora = Date.now()) {
    const x = this.todos()[id] ||= {};
    this.desfazer = { id, copia: { ...x } };
    x.r = FSRS.revisar(x.r, nota, agora, this.opcoes(id)).estado;
    x.inicio ||= agora;
    DadosCederj.salvar();
  },
  desfazerUltima() {
    const u = this.desfazer;
    if (!u) return null;
    if (Object.keys(u.copia).length) this.todos()[u.id] = u.copia; else delete this.todos()[u.id];
    this.desfazer = null;
    DadosCederj.salvar();
    return u.id;
  },
};

/* ---------- a sessão ---------- */

const SessaoCards = { id: null, virado: false, feitos: 0, tarefa: '', limpar() { Object.assign(this, { id: null, virado: false }); }, sair() { this.limpar(); this.feitos = 0; this.tarefa = ''; CardsCederj.desfazer = null; } };
// A tarefa que esta sessão cumpre: a que abriu a tela ou, pela aba Cartões, a de hoje que ainda falta.
function tarefaDosCards() {
  const s = PlanoCederj.situacao(), hoje = s.tipo === 'dia' ? PlanoCederj.tarefasDe(PlanoCederj.dias[s.i]) : [];
  return Cederj.tarefaAberta() || PlanoCederj.tarefa(SessaoCards.tarefa) || hoje.find(t => Cederj.como(t)[2] === 'revisar' && !DadosCederj.tarefaFeita(t.id)) || null;
}
const textoDoCard = (texto, classe) => `<p class="${classe} ${texto.length > 40 ? 'cj-longo' : ''}">${linhas(texto)}</p>`;

function telaCederjRevisar() {
  const t = tarefaDosCards(), f = CardsCederj.fila(), voltar = rota().tarefa && t ? Cederj.voltar(t) : Cederj.base('cartoes');
  SessaoCards.tarefa = t?.id;   // concluída no meio do caminho, continua sendo ela
  const topo = conteudo => `<header class="estudo-topo"><a class="botao-icone" href="${voltar}" aria-label="Sair dos cards">${icone('voltar')}</a>${conteudo}</header>`;
  const desfazer = CardsCederj.desfazer ? `<button class="botao-icone" data-acao="cederjCardDesfazer" aria-label="Desfazer a última resposta (Z)" data-dica="Desfazer (Z)">${icone('desfazer')}</button>` : '';
  if (!SessaoCards.id || !CardsCederj.get(SessaoCards.id)) { SessaoCards.limpar(); SessaoCards.id = CardsCederj.proximo(); }
  const { id, virado } = SessaoCards;
  if (!id) return topo(`<span class="espaco"></span>${desfazer}`) + fimDosCards(t);
  const c = CardsCederj.get(id), n = [f.novos.length, f.aprendendo.length, f.revisoes.length], cabeca = `<div class="card-head"><span class="mode-badge mode-recognition">${esc(CursoCederj.materias[c.materia].toUpperCase())}</span>${c.detalhe ? `<span class="level-badge cj-detalhe">${esc(c.detalhe)}</span>` : ''}</div>`;
  const contadores = `<p class="estudo-contadores" aria-label="Faltam ${n[0]} novos, ${n[1]} aprendendo e ${n[2]} revisões"><span class="n-novo">${n[0]}</span><span class="n-aprendendo">${n[1]}</span><span class="n-revisao">${n[2]}</span></p>`;
  return `${topo(`${contadores}<span class="espaco"></span>${desfazer}`)}
    <article class="cartao-ingles paleta-ingles card-shell modo-r cj-card ${virado ? 'virado' : ''}" aria-live="polite">${virado
    ? `<div class="ci-verso">${cabeca}<section class="cloze-recap"><p class="ci-recap-frase">${linhas(c.frente)}</p></section>
        <div class="answer-area">${textoDoCard(c.verso, 'answer-word')}</div>
        ${c.explicacao ? `<section class="info-block"><div class="section-label">POR QUÊ</div><div class="support-text">${linhas(c.explicacao)}</div></section>` : ''}</div>`
    : `<div class="ci-frente">${cabeca}<div class="question-area">${textoDoCard(c.frente, 'front-word')}</div></div>`}</article>
    ${virado ? `<div class="ci-acoes" role="group" aria-label="Ações deste card">${PlanoCederj.porAula[c.aula] ? `<a class="link" href="${Cederj.base('aula', c.aula)}">${icone('livro')}Rever a aula</a>` : ''}${c.erro ? `<button class="link" data-acao="cederjCardTirar">${icone('fechar')}Tirar este card</button>` : ''}</div>` : ''}
    <div class="ci-base paleta-ingles">${virado ? botoesNota(CardsCederj.previsao(id), 'cederjCardResponder') : '<button class="ci-virar" data-acao="cederjCardVirar">Mostrar a resposta <kbd>Espaço</kbd></button>'}
      <p class="ci-teclas">${virado ? 'Teclas: 1 Errei · 2 Difícil · 3 Bom · 4 Fácil · Z desfaz' : 'Espaço ou toque no card para virar'}</p>${!virado && SessaoCards.feitos && t?.id.endsWith('r1') ? `<p><button class="link" data-acao="cederjConcluir" data-id="${t.id}">Parar por aqui</button></p>` : ''}</div>`;   // no "Dia ruim" são só 10 minutos
}
function fimDosCards(t) {
  const amanha = CardsCederj.amanha(), fez = SessaoCards.feitos || CardsCederj.vistosHoje(), antes = PlanoCederj.situacao().tipo === 'antes';
  return `<section class="cartao ingles-fim cj-fim-cards" role="status"><span class="ingles-fim-desenho" aria-hidden="true">${desenhoFimIngles()}</span>
    <h1>${fez ? 'Cards de hoje feitos' : 'Nenhum card para hoje'}</h1>
    <p>${antes ? 'Os cards entram junto com a semana 1 do plano.' : `Amanhã ${amanha ? `${amanha === 1 ? 'volta' : 'voltam'} ${plural(amanha, 'card', 'cards')}` : 'não volta nenhum'}.`}</p></section>
    <div class="cj-seguir">${t ? seguirCederj(t) : `<a class="botao principal grande" href="${Cederj.base('cartoes')}">${icone('certo')}Pronto</a>`}</div>`;
}

/* ---------- a aba Cartões ---------- */

function telaCederjCartoes() {
  const f = CardsCederj.fila(), total = f.aprendendo.length + f.revisoes.length + f.novos.length, n = CardsCederj.numeros(), semana = PlanoCederj.semanaAtual(), amanha = CardsCederj.amanha();
  const x = CardsCederj.todos(), erros = CardsCederj.deErros().sort((a, b) => x[b].criado - x[a].criado);
  return `${tituloCederj('Cartões', semana ? `${n.liberados} de ${n.total} liberados. Os outros chegam com as semanas do plano.` : `${n.total} cards. Eles entram junto com a semana 1 do plano.`)}
    <section class="cartao ingles-hoje cj-cards-hoje"><h2>${total ? `${plural(total, 'card', 'cards')} para hoje` : CardsCederj.vistosHoje() ? 'Cards de hoje feitos' : 'Nenhum card para hoje'}</h2>
      ${total ? `<dl class="trio">${numeroIngles(f.novos.length, 'Novos', 'n-novo')}${numeroIngles(f.aprendendo.length, 'Aprendendo', 'n-aprendendo')}${numeroIngles(f.revisoes.length, 'Revisões', 'n-revisao')}</dl>
        <a class="botao principal grande" href="${Cederj.base('revisar')}">${icone('iniciar')}Revisar agora</a>` : semana ? `<p class="suave">Amanhã ${amanha ? `${amanha === 1 ? 'volta' : 'voltam'} ${plural(amanha, 'card', 'cards')}` : 'não volta nenhum'}.</p>` : `<p class="suave">O plano começa em ${diaPorExtenso(PlanoCederj.data(0))}.</p>`}
      <p class="miudo suave">Até ${CursoCederj.cardsNovosPorDia} novos por dia.${f.esperando > f.novos.length ? ` ${plural(f.esperando - f.novos.length, 'liberado espera', 'liberados esperam')} a vez.` : ''}</p></section>
    ${verMais([
    n.materias.length && `<section class="cartao"><h2>Aprendidos por matéria</h2><ul class="ranking">${n.materias.map(m => `<li><div class="linha"><span>${esc(m.nome)}</span><b>${m.firmes} de ${m.total}</b></div>${barra(m.firmes / m.total * 100, `Aprendidos em ${m.nome}`)}</li>`).join('')}</ul></section>`,
    `<section class="cartao"><h2>Erros que viraram cards</h2>${erros.length ? `<ul class="cj-virados">${erros.map(id => `<li><span>${esc(CardsCederj.get(id).frente)}</span>${botaoVirarCard(id.slice(2))}</li>`).join('')}</ul>` : '<p class="suave">Quando errar um exercício, toque em "Virar card".</p>'}</section>`,
    `<section class="cartao"><h2>Retenção</h2><p class="suave">Meta de lembrar ${decimal(DadosCederj.dados().config.retencao * 100, 0)}% dos cards. <a class="link" href="${Cederj.base('configurar')}">Mudar em Ajustes</a></p></section>`,
  ], 'ver-mais-cards')}`;
}

/* ---------- "Virar card", nos exercícios e no caderno ---------- */

const virarCardDentro = id => CardsCederj.virou(id) ? `<span>${icone('certo', 'ic-linha')}Virou card</span><button class="link" data-acao="cederjVirarCard" data-id="${esc(id)}">Tirar</button>` : `<button class="link" data-acao="cederjVirarCard" data-id="${esc(id)}">${icone('cartas')}Virar card</button>`;
// Vazio para questão de prova: o site não tem o enunciado.
const botaoVirarCard = id => PlanoCederj.questoes[id] ? `<span class="cj-virar" data-virar="${esc(id)}">${virarCardDentro(id)}</span>` : '';
// Vários de uma vez, no fim de uma lista.
function botaoVirarTodos(ids) {
  const faltam = ids.filter(id => PlanoCederj.questoes[id] && !CardsCederj.virou(id));
  return !ids.length ? '' : faltam.length ? `<button class="botao" data-acao="cederjVirarTodos" data-id="${esc(faltam.join())}">${icone('cartas')}${faltam.length === 1 ? (ids.length > 1 ? 'Virar card o que falta' : 'Virar card o erro') : `Virar cards os ${faltam.length} erros`}</button>` : `<p class="miudo">${icone('certo', 'ic-linha')}${ids.length === 1 ? 'O erro virou card' : 'Os erros viraram cards'}. Entram amanhã.</p>`;
}
// Os exercícios que você errou hoje, mesmo que já tenha acertado depois.
const errosDeHoje = () => { const hoje = chaveDia(); return Object.entries(DadosCederj.dados().ex).filter(([id, x]) => PlanoCederj.questoes[id] && x.t.some(l => !l[2] && CardsCederj.dia(l[0]) === hoje)).map(([id]) => id); };

const AcoesDosCards = {
  cederjCardVirar() { if (!SessaoCards.id || SessaoCards.virado) return; SessaoCards.virado = true; desenhar(); $('.ci-nota.nota-3')?.focus({ preventScroll: true }); },
  // A fila acabou: a tarefa do dia fica feita sozinha.
  cederjCardResponder(nota) {
    if (!SessaoCards.id || !SessaoCards.virado) return;
    const t = tarefaDosCards();
    CardsCederj.responder(SessaoCards.id, Number(nota));
    SessaoCards.feitos++; SessaoCards.limpar(); SessaoCards.id = CardsCederj.proximo();
    if (!SessaoCards.id && t) Cederj.concluir(t.id);
    const eventos = Progresso.verificar();
    desenhar();
    if (eventos.length) Interface.comemorar(eventos);
    (SessaoCards.id ? $('.ci-virar') : $('.cj-seguir .principal'))?.focus({ preventScroll: true });
    if (!SessaoCards.id && typeof Sincronia === 'object') Sincronia.inglesTerminou();   // acabou: o backup na nuvem vai já
  },
  cederjCardDesfazer() {
    const id = CardsCederj.desfazerUltima();
    if (!id) return;
    SessaoCards.feitos = Math.max(0, SessaoCards.feitos - 1);
    Object.assign(SessaoCards, { id, virado: true });
    desenhar();
  },
  cederjCardTirar() { CardsCederj.virar(SessaoCards.id.slice(2), false); SessaoCards.limpar(); desenhar(); },
  cederjVirarCard(id) {
    CardsCederj.virar(id, !CardsCederj.virou(id));
    for (const el of $$(`[data-virar="${CSS.escape(id)}"]`)) { const focado = el.contains(document.activeElement); el.innerHTML = virarCardDentro(id); if (focado) $('button', el).focus({ preventScroll: true }); }
  },
  cederjVirarTodos(ids) { ids.split(',').forEach(id => CardsCederj.virar(id)); desenhar(); $('.cj-seguir .principal')?.focus({ preventScroll: true }); },
};
// Espaço vira, 1 a 4 respondem, Z desfaz.
function teclaDosCards(e, tecla) {
  if ((tecla === ' ' || tecla === 'enter') && SessaoCards.id && !SessaoCards.virado && !e.target.closest?.('a, button:not(.ci-virar)')) { e.preventDefault(); AcoesDosCards.cederjCardVirar(); return true; }
  if (/^[1-4]$/.test(tecla) && SessaoCards.virado) { e.preventDefault(); AcoesDosCards.cederjCardResponder(tecla); return true; }
  if (tecla === 'z') { AcoesDosCards.cederjCardDesfazer(); return true; }
  return /^[1-9mnsp]$/.test(tecla);   // na sessão, essas teclas não trocam de página
}
