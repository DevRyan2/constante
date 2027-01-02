/* =====================================================================
   CEDERJ: os cards de revisão
   ---------------------------------------------------------------------
   Endereços: #/cederj/cartoes                 a aba Cartões do curso
              #/cederj/revisar[/-/TAREFA]      a sessão, a mesma do Inglês

   Reaproveita do Inglês o motor (js/fsrs.js) e o visual (css/ingles.css), mas
   com gaveta própria: DadosCederj.dados().cartoes. Nada daqui mexe no Inglês.

   De onde vêm os cards:
     'c-m01-01'  o deck do curso (cursos/cederj/cards.json). Cada um é de uma
                 aula (campo "aula") e só aparece depois que ela foi lida: a tarefa
                 "Ler a mini-aula" feita. Desmarcar a tarefa esconde os que ainda
                 não foram estudados; os estudados continuam, com o histórico.
                 Os da tabuada (campo "dia") vão de 2 em 2 por dia.
     'e-m01-03'  um exercício que você errou e virou card: a frente é o
                 enunciado, o verso é a resposta certa e a explicação. Entra no
                 dia seguinte, antes dos do deck. Erro de prova não vira card: o
                 site não tem o enunciado.
   Três filas (fila(modo)):
     'dia'     a tarefa "Cards de hoje": só cards novos, das aulas lidas hoje e
               os que ficaram pendentes de outros dias, mais os que ainda estão
               sendo aprendidos
     'semana'  a tarefa do domingo ("acumulada" no roadmap.json): o que já foi
               liberado da semana 1 até a dela, do mais esquecido ao mais firme
     'tudo'    a aba Cartões: as revisões que venceram e os novos
   No máximo cardsNovosPorDia (na ficha do curso) novos por dia, juntando os dois.

   Serve para todos os cursos do tipo "plano": Planos.dados, Planos.plano e
   Planos.curso são os do curso aberto (js/cederj-dados.js).
   ===================================================================== */

const CardsCederj = {
  desfazer: null,   // a última resposta, para "Desfazer" (só nesta aba)
  todos: () => Planos.dados.dados().cartoes,

  /* ---------- quais existem ---------- */

  virou(id) { const x = this.todos()[`e-${id}`]; return Boolean(x?.criado > (x?.tirado || 0)); },
  // O card pronto para mostrar. null: saiu do curso, ou o erro deixou de ser card.
  get(id) {
    if (!id.startsWith('e-')) { const c = Planos.plano.porCard[id]; return c ? { ...c, detalhe: Planos.plano.porAula[c.aula]?.titulo || '' } : null; }
    const q = Planos.plano.questoes[id.slice(2)];
    if (!q || !this.virou(q.id)) return null;
    // "Qual frase...": sem as opções, a pergunta não tem resposta.
    const opcoes = /\bqual (d?as )?(frase|palavra|opç)/i.test(q.enunciado) ? `\n\n${Object.values(q.alternativas).join('\n')}` : '';
    const texto = textoDaQuestao(q);   // inglês: sem o texto, a pergunta não tem resposta
    return { id, aula: q.aula, materia: q.materia || Planos.plano.porAula[q.aula]?.materia || 'matematica', frente: (texto ? `${texto.texto}\n\n` : '') + q.enunciado + opcoes, verso: q.alternativas[q.correta], explicacao: q.explicacao, erro: true, detalhe: 'erro seu' };
  },
  virar(id, ligar = true) {
    if (!Planos.plano.questoes[id]) return;
    const x = this.todos()[`e-${id}`] ||= {};
    if (ligar) x.criado = Math.max(Date.now(), (x.tirado || 0) + 1); else x.tirado = Math.max(Date.now(), x.criado || 0);
    this.desfazer = null;
    Planos.dados.salvar();
  },
  deErros() { return Object.keys(this.todos()).filter(id => id.startsWith('e-') && this.get(id)); },

  // Quando a aula de um card foi lida: a marca da primeira tarefa de estudo dela que está feita. null: ainda não.
  leitura(aula) {
    return (Planos.plano.leituras[aula] || []).filter(id => Planos.dados.tarefaFeita(id)).map(id => Planos.dados.dados().tarefas[id]).sort((a, b) => a.em - b.em)[0] || null;
  },
  // Quais do deck já podem aparecer: as aulas lidas há mais tempo primeiro e, no mesmo dia, a ordem do plano.
  liberados() {
    const lida = Object.fromEntries(Planos.plano.aulas.map(a => [a.id, this.leitura(a.id)?.dia]));
    return Planos.plano.cards.filter(c => lida[c.aula]).sort((a, b) => lida[a.aula].localeCompare(lida[b.aula]) || Planos.plano.ordemDaAula[a.aula] - Planos.plano.ordemDaAula[b.aula]);
  },
  // A semana de um card, para a revisão do domingo: a da aula. Estudado antes de a aula ser lida (regra antiga): a que ele tinha.
  semana(id) {
    const c = this.get(id);
    return !c ? 99 : c.semana && !this.leitura(c.aula) ? c.semana : Planos.plano.porAula[c.aula]?.semana || 1;
  },

  /* ---------- as filas ---------- */

  dia: ms => chaveDia(new Date(ms)),
  novosHoje() { const hoje = chaveDia(); return Object.values(this.todos()).filter(x => x.r && this.dia(x.inicio) === hoje).length; },
  // t: a tarefa do domingo, no modo 'semana'.
  fila(modo = 'tudo', t = null) {
    const hoje = chaveDia(), fim = dataDaChave(somarDias(hoje, 1)).setHours(0, 0, 0, 0), aprendendo = [], revisoes = [], x = this.todos(), cedo = (a, b) => a.vence - b.vence;
    const domingo = modo === 'semana', ate = domingo ? Planos.plano.porDia[t.doDia].semana : 0, daSemana = id => !domingo || this.semana(id) <= ate;
    for (const [id, { r }] of Object.entries(x)) {
      if (!r || !this.get(id) || !daSemana(id)) continue;
      if (domingo) { if (this.dia(r.ultima) < hoje) revisoes.push({ id, vence: r.vence }); else if (r.e !== 'revisao') aprendendo.push({ id, vence: r.vence }); }   // vale antes do prazo também, uma vez por dia
      else if (modo === 'dia') { if (r.e === 'aprendendo') aprendendo.push({ id, vence: r.vence }); }
      else if (r.e !== 'revisao') aprendendo.push({ id, vence: r.vence }); else if (r.vence < fim) revisoes.push({ id, vence: r.vence });
    }
    const erros = this.deErros().filter(id => !x[id].r && this.dia(x[id].criado) < hoje).sort((a, b) => x[a].criado - x[b].criado);
    // Os da tabuada (com "dia"): no máximo 2 por dia, mesmo com atraso.
    let tabuada = 2 - Planos.plano.cards.filter(c => c.dia != null && x[c.id]?.r && this.dia(x[c.id].inicio) === hoje).length;
    const livres = this.liberados().filter(c => !x[c.id]?.r), esperando = [...erros, ...livres.map(c => c.id)].filter(daSemana);
    const podem = esperando.filter(id => Planos.plano.porCard[id]?.dia == null || tabuada-- > 0);
    let novos = podem.slice(0, Math.max(0, Planos.curso.cardsNovosPorDia - this.novosHoje())), sobra = 0;
    if (domingo) {
      // A sessão tem um tamanho: 2 cards por minuto da tarefa, contando os que já foram vistos hoje. O resto fica para o outro domingo.
      const cabem = Math.max(0, t.minutos * 2 - this.vistosHoje()), total = revisoes.length + novos.length;
      this.maisEsquecidos(revisoes); revisoes.splice(cabem); novos = novos.slice(0, cabem - revisoes.length); sobra = total - revisoes.length - novos.length;
    } else revisoes.sort(cedo);
    return { modo, aprendendo: aprendendo.sort(cedo), revisoes, novos: novos.map(id => ({ id })), esperando: esperando.length, sobra };
  },
  // Do que você mais provavelmente esqueceu (a chance de lembrar que o FSRS calcula, de 5 em 5%) ao mais firme. Empate: o que você mais errou e, depois, o mais antigo.
  maisEsquecidos(lista) {
    const x = this.todos(), agora = Date.now(), chance = new Map(lista.map(({ id }) => [id, Math.round(FSRS.R(x[id].r, agora) * 20)]));
    return lista.sort((a, b) => chance.get(a.id) - chance.get(b.id) || x[b.id].r.lapsos - x[a.id].r.lapsos || x[a.id].r.ultima - x[b.id].r.ultima);
  },
  // A mesma ordem do Inglês: o que está aprendendo e já venceu, revisões com novos no meio e, no fim, o que vence em até 20 minutos.
  // No domingo, os novos ficam para o fim: primeiro o que está mais esquecido.
  proximo(modo, t, agora = Date.now()) {
    const f = this.fila(modo, t), { revisoes: rev, novos: nov } = f, venceu = f.aprendendo.find(i => i.vence <= agora);
    if (venceu) return venceu.id;
    if (rev.length || nov.length) {
      const cada = modo === 'semana' ? Infinity : nov.length ? Math.max(1, Math.floor(rev.length / nov.length)) : Infinity;
      return (nov.length && (!rev.length || this.vistosHoje() % (cada + 1) === cada) ? nov : rev)[0].id;
    }
    return f.aprendendo.find(i => i.vence <= agora + 20 * 60000)?.id || null;
  },
  vistosHoje() { const hoje = chaveDia(); return Object.values(this.todos()).filter(x => x.r && this.dia(x.r.ultima) === hoje).length; },
  // Quantos vencem amanhã.
  amanha() { const dia = somarDias(chaveDia(), 1); return Object.entries(this.todos()).filter(([id, x]) => x.r && this.dia(x.r.vence) === dia && this.get(id)).length; },
  numeros() {
    const x = this.todos(), livres = new Set(this.liberados()), firme = id => ['revisao', 'reaprendendo'].includes(x[id]?.r?.e), liberados = Planos.plano.cards.filter(c => livres.has(c) || x[c.id]?.r);
    const materias = [...new Set(liberados.map(c => c.materia))].map(m => { const l = liberados.filter(c => c.materia === m); return { nome: Planos.curso.materias[m], total: l.length, firmes: l.filter(c => firme(c.id)).length }; });
    return { total: Planos.plano.cards.length, liberados: liberados.length, materias };
  },

  /* ---------- responder ---------- */

  opcoes: id => ({ retencao: Planos.dados.dados().config.retencao, maximo: 365, variar: true, chave: `${Planos.id}|${id}` }),
  previsao(id, agora = Date.now()) { return FSRS.previsao(this.todos()[id]?.r, agora, this.opcoes(id)); },
  responder(id, nota, agora = Date.now()) {
    const x = this.todos()[id] ||= {};
    this.desfazer = { id, copia: { ...x } };
    x.r = FSRS.revisar(x.r, nota, agora, this.opcoes(id)).estado;
    x.inicio ||= agora;
    Planos.dados.salvar();
  },
  desfazerUltima() {
    const u = this.desfazer;
    if (!u) return null;
    if (Object.keys(u.copia).length) this.todos()[u.id] = u.copia; else delete this.todos()[u.id];
    this.desfazer = null;
    Planos.dados.salvar();
    return u.id;
  },
};

/* ---------- a sessão ---------- */

const SessaoCards = { id: null, virado: false, feitos: 0, tarefa: '', limpar() { Object.assign(this, { id: null, virado: false }); }, sair() { this.limpar(); this.feitos = 0; this.tarefa = ''; CardsCederj.desfazer = null; } };
// A tarefa que esta sessão cumpre: a que abriu a tela ou, pela aba Cartões, a de hoje que ainda falta. A do domingo só pela tarefa.
const ehDeCards = t => t?.tipo === 'cards' && Cederj.como(t)[2] === 'revisar';
function tarefaDosCards() {
  const s = Planos.plano.situacao(), hoje = s.tipo === 'dia' ? Planos.plano.tarefasDe(Planos.plano.dias[s.i]) : [];
  return Cederj.tarefaAberta() || Planos.plano.tarefa(SessaoCards.tarefa) || hoje.find(t => ehDeCards(t) && !t.acumulada && !Planos.dados.tarefaFeita(t.id)) || null;
}
// Que fila esta tela mostra. "Dia ruim" (r1): 10 minutos do que houver.
const modoDosCards = t => !rota().tarefa || !ehDeCards(t) || /r1$/.test(t.id) ? 'tudo' : t.acumulada ? 'semana' : 'dia';
// Falta ler alguma aula de hoje? Os cards dela ainda vão chegar, então a tarefa não se conclui sozinha.
const faltaLer = t => ehDeCards(t) && !t.acumulada && !/r1$/.test(t.id) && Planos.plano.tarefasDe(Planos.plano.porDia[t.doDia]).some(x => x.tipo === 'aula' && !Planos.dados.tarefaFeita(x.id));
// "Cards de hoje: Somar direito". Com cards de vários assuntos, só "Cards de hoje". Fora do dia de hoje, o nome que está no plano.
function nomeDosCards(t) {
  if (!ehDeCards(t) || t.acumulada || /r1$/.test(t.id) || !Cederj.ehHoje(t.doDia)) return t.texto;
  const hoje = chaveDia(), x = CardsCederj.todos(), f = CardsCederj.fila('dia'), ids = [...f.novos, ...f.aprendendo].map(i => i.id), feitos = Object.keys(x).filter(id => x[id].r && CardsCederj.dia(x[id].inicio) === hoje);
  const aulas = new Set([...[...ids, ...feitos].map(id => CardsCederj.get(id)?.aula), ...Planos.plano.porDia[t.doDia].tarefas.filter(y => y.tipo === 'aula').map(y => y.aula)].filter(Boolean));
  return `Cards de hoje${aulas.size === 1 ? `: ${Planos.plano.porAula[[...aulas][0]].titulo}` : ''}`;
}
// Em que dia da semana cai a revisão. No Cederj é sempre dito domingo; nos cursos em que a pessoa escolhe o início, é o 7º dia da semana do plano.
function diaDaRevisao() {
  if (Planos.curso.vestibular) return 'No domingo';
  const s = Planos.plano.situacao(), n = dataDaChave(Planos.plano.data(Math.floor(s.i / 7) * 7 + 6)).getDay();
  return `${[0, 6].includes(n) ? 'No' : 'Na'} ${['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'][n]}`;
}
const SEM_CARDS = 'Hoje não há cartões novos: eles aparecem depois que você estuda cada aula.';
// A tarefa de cards deste dia está sem nenhum card agora?
const semCards = t => { if (!ehDeCards(t) || /r1$/.test(t.id)) return false; const f = CardsCederj.fila(t.acumulada ? 'semana' : 'dia', t); return !f.novos.length && !f.aprendendo.length && !f.revisoes.length; };
const textoDoCard = (texto, classe) => `<p class="${classe} ${texto.length > 40 ? 'cj-longo' : ''}">${linhas(texto)}</p>`;

function telaCederjRevisar() {
  const t = tarefaDosCards(), modo = modoDosCards(t), f = CardsCederj.fila(modo, t), voltar = rota().tarefa && t ? Cederj.voltar(t) : Cederj.base('cartoes');
  SessaoCards.tarefa = t?.id;   // concluída no meio do caminho, continua sendo ela
  const topo = conteudo => `<header class="estudo-topo"><a class="botao-icone" href="${voltar}" aria-label="Sair dos cards">${icone('voltar')}</a>${conteudo}</header>`;
  const desfazer = CardsCederj.desfazer ? `<button class="botao-icone" data-acao="cederjCardDesfazer" aria-label="Desfazer a última resposta (Z)" data-dica="Desfazer (Z)">${icone('desfazer')}</button>` : '';
  if (!SessaoCards.id || !CardsCederj.get(SessaoCards.id)) { SessaoCards.limpar(); SessaoCards.id = CardsCederj.proximo(modo, t); }
  const { id, virado } = SessaoCards;
  if (!id) return topo(`<span class="espaco"></span>${desfazer}`) + fimDosCards(t, f);
  const c = CardsCederj.get(id), n = [f.novos.length, f.aprendendo.length, f.revisoes.length], cabeca = `<div class="card-head"><span class="mode-badge mode-recognition">${esc(Planos.curso.materias[c.materia].toUpperCase())}</span>${c.detalhe ? `<span class="level-badge cj-detalhe">${esc(c.detalhe)}</span>` : ''}</div>`;
  const contadores = `<p class="estudo-contadores" aria-label="Faltam ${n[0]} novos, ${n[1]} aprendendo e ${n[2]} revisões"><span class="n-novo">${n[0]}</span><span class="n-aprendendo">${n[1]}</span><span class="n-revisao">${n[2]}</span></p>`;
  return `${topo(`${contadores}<span class="espaco"></span>${desfazer}`)}
    <article class="cartao-ingles paleta-ingles card-shell modo-r cj-card ${virado ? 'virado' : ''}" aria-live="polite">${virado
    ? `<div class="ci-verso">${cabeca}<section class="cloze-recap"><p class="ci-recap-frase">${linhas(c.frente)}</p></section>
        <div class="answer-area">${textoDoCard(c.verso, 'answer-word')}</div>
        ${c.explicacao ? `<section class="info-block"><div class="section-label">POR QUÊ</div><div class="support-text">${linhas(c.explicacao)}</div></section>` : ''}</div>`
    : `<div class="ci-frente">${cabeca}<div class="question-area">${textoDoCard(c.frente, 'front-word')}</div></div>`}</article>
    ${virado ? `<div class="ci-acoes" role="group" aria-label="Ações deste card">${Planos.plano.porAula[c.aula] ? `<a class="link" href="${Cederj.base('aula', c.aula)}">${icone('livro')}Rever a aula</a>` : ''}${c.erro ? `<button class="link" data-acao="cederjCardTirar">${icone('fechar')}Tirar este card</button>` : ''}</div>` : ''}
    <div class="ci-base paleta-ingles">${virado ? botoesNota(CardsCederj.previsao(id), 'cederjCardResponder') : '<button class="ci-virar" data-acao="cederjCardVirar">Mostrar a resposta <kbd>Espaço</kbd></button>'}
      <p class="ci-teclas">${virado ? 'Teclas: 1 Errei · 2 Difícil · 3 Bom · 4 Fácil · Z desfaz' : 'Espaço ou toque no card para virar'}</p>${!virado && SessaoCards.feitos && t?.id.endsWith('r1') ? `<p><button class="link" data-acao="cederjConcluir" data-id="${t.id}">Parar por aqui</button></p>` : ''}</div>`;   // no "Dia ruim" são só 10 minutos
}
function fimDosCards(t, f) {
  const amanha = CardsCederj.amanha(), fez = SessaoCards.feitos || CardsCederj.vistosHoje(), { modo } = f, venceram = modo === 'dia' ? CardsCederj.fila().revisoes.length : 0;
  const texto = modo === 'semana' ? (f.sobra ? `Por hoje chega. ${f.sobra === 1 ? 'Ficou 1 card' : `Ficaram ${f.sobra} cards`} para a próxima revisão.` : fez ? 'Você reviu tudo o que já estudou.' : 'Ainda não há cards para rever: eles aparecem depois que você estuda cada aula.')
    : modo === 'dia' ? (t && faltaLer(t) ? 'Os cards da aula de hoje aparecem depois que você lê a mini-aula.' : SessaoCards.feitos || CardsCederj.novosHoje() ? `${diaDaRevisao()} você revisa tudo que já estudou.` : `${SEM_CARDS} Pode concluir: o dia e a sequência contam igual.`)
    : `Amanhã ${amanha ? `${amanha === 1 ? 'volta' : 'voltam'} ${plural(amanha, 'card', 'cards')}` : 'não volta nenhum'}.`;
  return `<section class="cartao ingles-fim cj-fim-cards" role="status"><span class="ingles-fim-desenho" aria-hidden="true">${desenhoFimIngles()}</span>
    <h1>${modo === 'semana' ? (fez ? 'Revisão da semana feita' : 'Nada para rever ainda') : (modo === 'dia' ? SessaoCards.feitos || CardsCederj.novosHoje() : fez) ? 'Cards de hoje feitos' : 'Nenhum card para hoje'}</h1>
    <p>${texto}</p>${venceram ? `<p class="miudo">${venceram === 1 ? '1 card de outro dia já pode ser revisto' : `${venceram} cards de outros dias já podem ser revistos`}. Se quiser, <a class="link" href="${Cederj.base('cartoes')}">reveja na aba Cartões</a>. Senão, eles voltam ${diaDaRevisao().toLowerCase()}.</p>` : ''}</section>
    <div class="cj-seguir">${t ? seguirCederj(t) : `<a class="botao principal grande" href="${Cederj.base('cartoes')}">${icone('certo')}Pronto</a>`}</div>`;
}

/* ---------- a aba Cartões ---------- */

function telaCederjCartoes() {
  const f = CardsCederj.fila(), total = f.aprendendo.length + f.revisoes.length + f.novos.length, n = CardsCederj.numeros(), amanha = CardsCederj.amanha();
  const x = CardsCederj.todos(), erros = CardsCederj.deErros().sort((a, b) => x[b].criado - x[a].criado);
  return `${tituloCederj('Cartões', `${n.liberados} de ${n.total} liberados. Eles aparecem depois que você estuda cada aula; ${diaDaRevisao().toLowerCase()} você revisa tudo que já estudou.`)}
    <section class="cartao ingles-hoje cj-cards-hoje"><h2>${total ? `${plural(total, 'card', 'cards')} para hoje` : CardsCederj.vistosHoje() ? 'Cards de hoje feitos' : 'Nenhum card para hoje'}</h2>
      ${total ? `<dl class="trio">${numeroIngles(f.novos.length, 'Novos', 'n-novo')}${numeroIngles(f.aprendendo.length, 'Aprendendo', 'n-aprendendo')}${numeroIngles(f.revisoes.length, 'Revisões', 'n-revisao')}</dl>
        <a class="botao principal grande" href="${Cederj.base('revisar')}">${icone('iniciar')}Revisar agora</a>` : `<p class="suave">${n.liberados ? `Amanhã ${amanha ? `${amanha === 1 ? 'volta' : 'voltam'} ${plural(amanha, 'card', 'cards')}` : 'não volta nenhum'}.` : 'Leia a primeira mini-aula do plano para liberar os cards dela.'}</p>`}
      <p class="miudo suave">Até ${Planos.curso.cardsNovosPorDia} novos por dia.${f.esperando > f.novos.length ? ` ${plural(f.esperando - f.novos.length, 'liberado espera', 'liberados esperam')} a vez.` : ''}</p></section>
    ${verMais([
    n.materias.length && `<section class="cartao"><h2>Aprendidos por matéria</h2><ul class="ranking">${n.materias.map(m => `<li><div class="linha"><span>${esc(m.nome)}</span><b>${m.firmes} de ${m.total}</b></div>${barra(m.firmes / m.total * 100, `Aprendidos em ${m.nome}`)}</li>`).join('')}</ul></section>`,
    `<section class="cartao"><h2>Erros que viraram cards</h2>${erros.length ? `<ul class="cj-virados">${erros.map(id => `<li><span>${esc(CardsCederj.get(id).frente)}</span>${botaoVirarCard(id.slice(2))}</li>`).join('')}</ul>` : '<p class="suave">Quando errar um exercício, toque em "Virar card".</p>'}</section>`,
    `<section class="cartao"><h2>Retenção</h2><p class="suave">Meta de lembrar ${decimal(Planos.dados.dados().config.retencao * 100, 0)}% dos cards. <a class="link" href="${Cederj.base('configurar')}">Mudar em Ajustes</a></p></section>`,
  ], 'ver-mais-cards')}`;
}

/* ---------- "Virar card", nos exercícios e no caderno ---------- */

const planoDaQuestao = id => Planos.lista().find(p => p.plano.questoes[id])?.curso.id || Planos.id;
const virarCardDentro = id => CardsCederj.virou(id) ? `<span>${icone('certo', 'ic-linha')}Virou card</span><button class="link" data-acao="cederjVirarCard" data-id="${esc(id)}">Tirar</button>` : `<button class="link" data-acao="cederjVirarCard" data-id="${esc(id)}">${icone('cartas')}Virar card</button>`;
// Vazio para questão de prova: o site não tem o enunciado.
const botaoVirarCard = id => Planos.plano.questoes[id] ? `<span class="cj-virar" data-virar="${esc(id)}">${virarCardDentro(id)}</span>` : '';
// Vários de uma vez, no fim de uma lista.
function botaoVirarTodos(ids) {
  const faltam = ids.filter(id => Planos.plano.questoes[id] && !CardsCederj.virou(id));
  return !ids.length ? '' : faltam.length ? `<button class="botao" data-acao="cederjVirarTodos" data-id="${esc(faltam.join())}">${icone('cartas')}${faltam.length === 1 ? (ids.length > 1 ? 'Virar card o que falta' : 'Virar card o erro') : `Virar cards os ${faltam.length} erros`}</button>` : `<p class="miudo">${icone('certo', 'ic-linha')}${ids.length === 1 ? 'O erro virou card' : 'Os erros viraram cards'}. Entram amanhã.</p>`;
}
// Os exercícios que você errou hoje, mesmo que já tenha acertado depois.
const errosDeHoje = () => { const hoje = chaveDia(); return Object.entries(Planos.dados.dados().ex).filter(([id, x]) => Planos.plano.questoes[id] && x.t.some(l => !l[2] && CardsCederj.dia(l[0]) === hoje)).map(([id]) => id); };

const AcoesDosCards = {
  cederjCardVirar() { if (!SessaoCards.id || SessaoCards.virado) return; SessaoCards.virado = true; desenhar(); $('.ci-nota.nota-3')?.focus({ preventScroll: true }); },
  // A fila acabou: a tarefa do dia fica feita sozinha.
  cederjCardResponder(nota) {
    if (!SessaoCards.id || !SessaoCards.virado) return;
    const t = tarefaDosCards();
    CardsCederj.responder(SessaoCards.id, Number(nota));
    SessaoCards.feitos++; SessaoCards.limpar(); SessaoCards.id = CardsCederj.proximo(modoDosCards(t), t);
    if (!SessaoCards.id && t && !faltaLer(t)) Cederj.concluir(t.id);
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
    const curso = planoDaQuestao(id);   // no Caderno de erros, nenhum curso está aberto
    Planos.com(curso, () => CardsCederj.virar(id, !CardsCederj.virou(id)));
    for (const el of $$(`[data-virar="${CSS.escape(id)}"]`)) { const focado = el.contains(document.activeElement); el.innerHTML = Planos.com(curso, () => virarCardDentro(id)); if (focado) $('button', el).focus({ preventScroll: true }); }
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
