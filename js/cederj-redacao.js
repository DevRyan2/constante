/* =====================================================================
   CEDERJ: a redação
   ---------------------------------------------------------------------
   Endereços: #/cederj/redacao                      as guardadas e os temas
              #/cederj/redacao/s01d7t2[/TAREFA]     a de uma tarefa do plano
              #/cederj/redacao/tema-2023-1          treino livre de um tema
              #/cederj/redacao/prova-CHAVE          a de uma prova já feita
   O último pedaço do endereço de "redacao/" é também a chave em
   DadosCederj.dados().redacoes (formato em js/cederj-dados.js).

   O site não corrige nem envia nada: "Copiar para corrigir" põe o tema, o
   texto e os 3 critérios na área de transferência, e a pessoa cola onde quiser.
   A nota volta para cá à mão. A de uma prova é a mesma nota do resultado dela
   (provas[CHAVE].red): mudou em uma tela, mudou na outra.
   "Redação do simulado" (tarefa com "doSimulado"): a mesma tela. Finalizada a prova, ela fica ligada
   ao resultado ("prova" em redacoes[ID]; veja Provas.ligarRedacao) e a nota passa a ser a dele.
   O tempo que passou fica em "seg". O relógio andando é só deste aparelho.
   ===================================================================== */

const RedacaoCederj = {
  id: '', desde: 0, relogio: null,

  // O resultado de quem é esta redação. '': não é de nenhuma prova.
  provaDe(id) { const chave = id.startsWith('prova-') ? id.slice(6) : this.ver(id).prova || ''; return DadosCederj.dados().provas[chave] ? chave : ''; },
  ver: id => DadosCederj.dados().redacoes[id] || {},
  tema(id) {
    const prova = this.provaDe(id);
    return prova ? PlanoCederj.provas[DadosCederj.dados().provas[prova].p]?.temaRedacao : this.comecada(id) && this.ver(id).tema || PlanoCederj.tarefa(id)?.tema || PlanoCederj.redacao.temas.find(x => x.id === id)?.tema || this.ver(id).tema || '';
  },
  // Já tem texto, papel ou nota? Então o tema dela não muda, mesmo que o do plano mude.
  comecada(id) { const x = this.ver(id); return Boolean(x.texto?.trim() || x.papel || x.red); },
  // O que fazer neste domingo: um passo a passo por semana. Da 9 em diante, é o mesmo.
  guia(t) { const g = PlanoCederj.redacao.guias || {}, n = PlanoCederj.porDia[t?.doDia]?.semana; return !n || t.prova || t.doSimulado ? null : g[n] || g[9] || null; },
  registro(id) { return DadosCederj.dados().redacoes[id] ||= { tema: this.tema(id) }; },
  salvarLogo() { DadosCederj.sujo = true; clearTimeout(this.espera); this.espera = setTimeout(() => DadosCederj.salvarSeMudou(), 400); },   // sair da página antes disso também salva (Estado.salvar)
  escrever(id, texto) { Object.assign(this.registro(id), { texto: texto.slice(0, MAX_REDACAO), em: Date.now() }); this.salvarLogo(); },
  // O que a pessoa anota do papel: { linhas } ou { lista }.
  anotar(id, novo) {
    const x = this.registro(id);
    x.papel = { lista: [], ...x.papel, ...novo, em: Date.now() };
    if (x.papel.linhas == null) delete x.papel.linhas;
    const prova = this.provaDe(id);
    if (prova && 'linhas' in novo) mudarRedacao(prova, { curta: novo.linhas != null && novo.linhas < CursoCederj.regras.redacaoMinLinhas });
    this.salvarLogo();
  },
  red(id) { const prova = this.provaDe(id); return prova ? DadosCederj.dados().provas[prova].red : this.ver(id).red; },
  darNota(id, novo) {
    const prova = this.provaDe(id);
    if (prova) return mudarRedacao(prova, novo);
    const x = this.registro(id);
    x.red = { ...x.red, ...novo, em: Date.now() };
    for (const k of CursoCederj.criteriosRedacao) if (x.red[k.id] == null) delete x.red[k.id];
    this.salvarLogo();
  },
  nota(id) { return Provas.notaRedacao(this.red(id)); },
  // "Redação de 20 linhas", "1 parágrafo de 5 linhas": quantas linhas a tarefa pede.
  pede: t => limitar(Number(/(\d+)(?: a \d+)? linhas/.exec(t?.texto || '')?.[1]) || 20, 1, CursoCederj.regras.redacaoMinLinhas),
  avisoDasLinhas(id, t) {
    const { linhas } = this.ver(id).papel || {}, { redacaoMinLinhas: min, redacaoMaxLinhas: max } = CursoCederj.regras, pede = this.pede(t);
    if (linhas == null) return '';
    if (linhas > max) return ['alerta', `Passou de ${max} linhas. Na prova, o que passa não cabe na folha.`];
    if (linhas >= min) return ['certo', `Dentro do tamanho da prova (${min} a ${max}).`];
    return pede < min && linhas >= pede ? ['certo', `Bom para o treino de hoje. Na prova, menos de ${min} linhas zera.`] : ['alerta', `Menos de ${min} linhas: na prova, a redação zera.`];
  },

  /* ---------- o relógio ---------- */

  // Minutos pedidos na tarefa ("em até 1h30"). 0: sem limite.
  limite(t) { const [, h, m] = /em até (\d)h(\d\d)?/.exec(t?.texto || '') || []; return h ? h * 60 + Number(m || 0) : 0; },
  segundos(id) { return Math.floor((this.ver(id).seg || 0) + (this.id === id && this.desde ? limitar(Date.now() - this.desde, 0, 3 * 3600000) / 1000 : 0)); },   // esqueceu ligado: conta no máximo 3 horas
  ligar(id) { Object.assign(this, { id, desde: Date.now() }); AndamentoCederj.guardar(`redacao:${id}`, { desde: this.desde }); },
  desligar() {
    if (!this.desde) return;
    this.registro(this.id).seg = this.segundos(this.id);
    this.desde = 0; AndamentoCederj.tirar(`redacao:${this.id}`);
    this.salvarLogo();
  },
  // Depois de desenhar: retoma o relógio que estava andando (página recarregada).
  montar() {
    clearInterval(this.relogio); this.relogio = null;
    const el = $('.cj-relogio');
    if (!el) return;
    if (!this.desde) Object.assign(this, { id: el.dataset.id, desde: AndamentoCederj.pegar(`redacao:${el.dataset.id}`)?.desde || 0 });
    this.tick();
    if (this.desde) this.relogio = setInterval(() => this.tick(), 1000);
    const botao = $('[data-acao="cederjRedacaoTempo"]');
    botao.innerHTML = this.desde ? `${icone('pausar')}Pausar` : `${icone('iniciar')}${this.segundos(this.id) ? 'Continuar o tempo' : 'Começar o tempo'}`;
  },
  tick() {
    const el = $('.cj-relogio');
    if (!el) return this.sair();
    const s = this.segundos(el.dataset.id), limite = Number(el.dataset.limite);
    el.firstElementChild.textContent = minuto(s);
    el.lastElementChild.textContent = !limite ? 'sem limite' : s > limite * 60 ? `passou de ${duracao(limite * 60)}` : `de ${duracao(limite * 60)}`;
  },
  // Trocar de tela pausa.
  sair() { this.desligar(); clearInterval(this.relogio); this.relogio = null; this.id = ''; },

  /* ---------- copiar para corrigir ---------- */

  paraCorrigir(id, t) {
    const x = this.ver(id), { redacaoMinLinhas: min, redacaoMaxLinhas: max } = CursoCederj.regras, linhas = x.papel?.linhas;
    return [
      'Corrija esta redação do Vestibular Cederj.', `Tema: ${this.tema(id)}`,
      ...(t && this.pede(t) < min ? [`É um treino. A tarefa de hoje: ${t.texto}.`] : [`Na prova, a redação tem de ${min} a ${max} linhas. Menos de ${min} zera.`]),
      ...(linhas == null ? [] : [`No papel deu ${plural(linhas, 'linha', 'linhas')}.`]),
      `Dê a nota em cada critério e a soma, de 0 a ${CursoCederj.criteriosRedacao.reduce((s, k) => s + k.max, 0)}:\n${CursoCederj.criteriosRedacao.map((k, i) => `${i + 1}. ${k.nome} (0 a ${k.max}): ${k.ajuda}`).join('\n')}`,
      'Em cada critério, mostre os trechos que tiraram ponto e como ficariam certos. Não reescreva o texto inteiro.',
      `Redação:\n${(x.texto || '').trim()}`,
    ].join('\n\n');
  },
};

/* ---------- telas ---------- */

const palavras = texto => plural((texto || '').trim().split(/\s+/).filter(Boolean).length, 'palavra', 'palavras');
function somaDaNota(id) { const n = RedacaoCederj.nota(id); return n == null ? 'Preencha os 3 critérios para ver a nota.' : `Nota: <b>${decimal(n)}</b> de 100.`; }
function recadoDasLinhas(id, t) { const a = RedacaoCederj.avisoDasLinhas(id, t); return a ? `${icone(a[0], 'ic-linha')}${a[1]}` : ''; }

function telaCederjRedacao() {
  const { id, tarefa } = rota(), t = Cederj.tarefaAberta(), tema = id && id !== '-' && RedacaoCederj.tema(id);
  if (!tema) return telaCederjRedacoes(t);
  const x = RedacaoCederj.ver(id), papel = x.papel || {}, prova = RedacaoCederj.provaDe(id), daTarefa = PlanoCederj.tarefa(id), red = RedacaoCederj.red(id), r = PlanoCederj.redacao, apoio = (daTarefa?.apoio || []).map(v => PlanoCederj.videos[v]).filter(Boolean);
  const guia = !prova && RedacaoCederj.guia(daTarefa), abrir = (nome, chave, corpo) => `<details class="ver-mais" data-chave="${chave}" ${UI.aberto(chave)}><summary><span>${nome}</span>${icone('abrir', 'giro')}</summary>${corpo}</details>`;
  const doDia = t?.id === id, resultado = prova && Cederj.base('resultado', prova, tarefa), voltar = doDia ? Cederj.voltar(t) : resultado || Cederj.base('redacao', '', t?.id);
  return `${topoLimpo(voltar, prova ? `Redação da prova ${DadosCederj.dados().provas[prova].p}` : daTarefa ? `Redação · ${daTarefa.minutos} min` : 'Redação', prova && !doDia ? 'Voltar ao resultado' : 'Voltar')}
    <div class="cj-comparar lado-a-lado">
      <section class="cartao"><h1>${esc(tema)}</h1>${daTarefa ? `<p class="suave">${esc(daTarefa.texto)}</p>` : ''}
        ${guia ? `<div class="cj-guia"><h2>O que fazer hoje</h2><ol class="cj-passos">${guia.map(g => `<li>${esc(g)}</li>`).join('')}</ol></div>` : ''}
        <ol class="cj-partes">${r.estrutura.map(p => `<li><strong>${esc(p.parte)}</strong><small>${esc(p.linhas)} linhas</small><span>${esc(p.oque)}</span></li>`).join('')}</ol>
        ${apoio.length ? `<div class="cj-grupos"><h2>${apoio.length > 1 ? 'Vídeos' : 'Vídeo'} de apoio</h2>${listaDeVideos(apoio, id)}<p><a class="link" href="${Cederj.base('redacao')}">Ver todos os vídeos de redação</a></p></div>` : ''}</section>
      <section class="cartao"><label class="campo"><span>Seu texto</span><textarea id="redacao-texto" rows="12" maxlength="${MAX_REDACAO}" data-digitou="cederjRedacaoTexto" data-id="${esc(id)}" placeholder="Escreva aqui ou no papel. Para corrigir, passe para cá.">${esc(x.texto || '')}</textarea><small class="suave"><span id="redacao-palavras">${palavras(x.texto)}</span>. Salva sozinho.</small></label>
        <div class="cj-tempo-redacao"><p class="cj-relogio" data-id="${esc(id)}" data-limite="${RedacaoCederj.limite(daTarefa)}"><b>0:00</b> <small class="suave"></small></p><button class="botao" data-acao="cederjRedacaoTempo" data-id="${esc(id)}"></button></div></section>
    </div>
    ${abrir('Lista de repertório seguro', 'cederj-repertorio', repertorioSeguro())}${abrir('Uma redação modelo, comentada', 'cederj-modelo', modeloComentado())}
    <section class="cartao cj-entrega"><h2>Antes de entregar</h2>
      <label class="campo"><span>Linhas no papel</span><input type="number" inputmode="numeric" min="0" max="99" step="1" data-digitou="cederjRedacaoLinhas" data-id="${esc(id)}" value="${papel.linhas ?? ''}"></label>
      <p id="redacao-aviso" role="status">${recadoDasLinhas(id, daTarefa)}</p>
      <ul class="cj-lista">${r.checklist.map((c, i) => `<li><label><input type="checkbox" data-mudou="cederjRedacaoLista" data-id="${esc(id)}|${i}" ${papel.lista?.includes(i) ? 'checked' : ''}><span>${esc(c)}</span></label></li>`).join('')}</ul></section>
    <section class="cartao cj-redacao"><h2>Corrigir</h2><p class="suave">Copie, cole na IA que você usa e anote a nota aqui. A nota de uma IA é só uma estimativa. O site não envia nada.</p>
      <p><button class="botao" data-acao="cederjRedacaoCopiar" data-id="${esc(id)}">${icone('copiar')}Copiar para corrigir</button></p>
      <div class="cj-criterios">${CursoCederj.criteriosRedacao.map(k => `<label class="campo"><span>${esc(k.nome)} (0 a ${k.max})</span><input type="number" inputmode="decimal" min="0" max="${k.max}" step="0.5" data-digitou="cederjRedacaoNota" data-id="${esc(id)}|${k.id}" value="${red?.[k.id] ?? ''}"></label>`).join('')}</div>
      <p id="redacao-soma" role="status">${somaDaNota(id)}</p></section>
    <div class="cj-seguir">${doDia ? `${resultado ? `<a class="botao grande" href="${resultado}">${icone('nota')}Ver a nota final estimada</a>` : ''}${seguirCederj(t)}` : prova ? `<a class="botao principal grande" href="${voltar}">${icone('certo')}Voltar ao resultado</a>` : `<a class="botao principal grande" href="${voltar}">${icone('certo')}Pronto</a>`}</div>`;
}
// Fatos e obras que servem para muitos temas. Só entram os que dá para conferir.
const repertorioSeguro = () => `<section class="cartao"><h2>Lista de repertório seguro</h2><p class="suave">Escolha um que combine com o tema e explique a ligação. Um bem usado vale mais que três jogados. Na dúvida sobre uma data ou um número, não escreva o número.</p>
  <dl class="cj-repertorio">${(PlanoCederj.redacao.repertorio || []).map(x => `<div><dt>${esc(x.nome)}</dt><dd>${esc(x.oque)}<small>Serve para: ${esc(x.serve)}</small></dd></div>`).join('')}</dl></section>`;
function modeloComentado() {
  const m = PlanoCederj.redacao.modelo;
  return !m ? '' : `<section class="cartao"><h2>${esc(m.tema)}</h2><p class="suave">Um texto escrito para este curso, para ver a receita funcionando. Não copie: use o jeito de montar.</p>
    ${m.paragrafos.map(p => `<div class="cj-modelo"><h3>${esc(p.parte)}</h3><p>${esc(p.texto)}</p><p class="cj-comentario">${icone('ideia', 'ic-linha')}${esc(p.nota)}</p></div>`).join('')}</section>`;
}
// As guardadas (com uma tarefa aberta, as de maior nota primeiro) e os temas das provas.
function telaCederjRedacoes(t) {
  const link = id => Cederj.base('redacao', id, t?.id), quando = ([, x]) => Math.max(x.em || 0, x.papel?.em || 0, x.red?.em || 0);
  const lista = Object.entries(DadosCederj.dados().redacoes).filter(([, x]) => x.texto?.trim() || x.papel?.linhas || x.red).sort((a, b) => (t ? (RedacaoCederj.nota(b[0]) ?? -1) - (RedacaoCederj.nota(a[0]) ?? -1) : 0) || quando(b) - quando(a));
  const linha = ([id, x]) => { const n = RedacaoCederj.nota(id); return `<li><a href="${esc(link(id))}"><span><strong>${esc(RedacaoCederj.tema(id) || x.tema)}</strong><small>${[dataCurta(chaveDia(new Date(quando([id, x]) || Date.now()))), x.papel?.linhas && plural(x.papel.linhas, 'linha', 'linhas'), n == null ? 'sem nota' : `nota ${decimal(n)}`].filter(Boolean).join(' · ')}</small></span>${icone('abrir')}</a></li>`; };
  const guardadas = `<section class="cartao cj-materia"><h2>${t ? 'As de maior nota primeiro' : 'Suas redações'}</h2>${lista.length ? `<ul class="cj-aulas">${lista.map(linha).join('')}</ul>` : '<p class="suave">Nenhuma guardada ainda.</p>'}</section>`;
  const videos = t ? '' : `<section class="cartao"><h2>Vídeos de redação</h2><p class="suave">Na ordem de aprender. Comece pelo primeiro.</p>${listaDeVideos(PlanoCederj.redacao.videos.map(v => PlanoCederj.videos[v]).filter(Boolean), 'redacao')}</section>`;   // sem redação guardada, os vídeos vêm primeiro
  return `${topoLimpo(t ? Cederj.voltar(t) : Cederj.base('hoje'), t ? esc(t.texto) : 'Redações')}
    ${t || lista.length ? guardadas + videos : videos + guardadas}
    ${t ? `<div class="cj-seguir">${seguirCederj(t)}</div>` : `<section class="cartao cj-materia"><h2>Treinar um tema</h2><p class="suave">${PlanoCederj.redacao.temas.length} temas: ${PlanoCederj.redacao.temas.filter(x => x.prova).length} de provas e os outros no mesmo estilo.</p><ul class="cj-aulas">${PlanoCederj.redacao.temas.map(x => `<li><a href="${Cederj.base('redacao', x.id)}"><span><strong>${esc(x.tema)}</strong><small>${[x.prova ? `Prova ${x.prova}` : 'Tema de treino', DadosCederj.dados().redacoes[x.id]?.texto?.trim() && 'escrita'].filter(Boolean).join(' · ')}</small></span>${icone('abrir')}</a></li>`).join('')}</ul></section>
      ${repertorioSeguro()}${modeloComentado()}`}`;
}

/* ---------- ações ---------- */

const AcoesDaRedacao = {
  cederjRedacaoTempo(id) { if (RedacaoCederj.desde) RedacaoCederj.desligar(); else RedacaoCederj.ligar(id); RedacaoCederj.montar(); },
  cederjRedacaoCopiar(id) {
    if (!RedacaoCederj.ver(id).texto?.trim()) { $('#redacao-texto').focus(); return Interface.aviso('Passe o texto para cá antes de copiar.'); }
    Curriculo.copiar(RedacaoCederj.paraCorrigir(id, PlanoCederj.tarefa(id)), 'Copiado. Agora cole onde você corrige.');
  },
};
const DigitacaoDaRedacao = {
  cederjRedacaoTexto(valor, id) { RedacaoCederj.escrever(id, valor); $('#redacao-palavras').textContent = palavras(valor); },
  cederjRedacaoLinhas(valor, id) {
    const n = Math.floor(Number(valor));
    RedacaoCederj.anotar(id, { linhas: valor.trim() === '' || !Number.isFinite(n) ? null : limitar(n, 0, 99) });
    $('#redacao-aviso').innerHTML = recadoDasLinhas(id, PlanoCederj.tarefa(id));
    $('#redacao-soma').innerHTML = somaDaNota(id);
  },
  cederjRedacaoNota(valor, alvo, el) {
    const [id, criterio] = alvo.split('|'), { max } = CursoCederj.criteriosRedacao.find(k => k.id === criterio), n = Number(valor);
    RedacaoCederj.darNota(id, { [criterio]: valor.trim() === '' || !Number.isFinite(n) ? null : limitar(n, 0, max) });
    if (n > max || n < 0) el.value = limitar(n, 0, max);
    $('#redacao-soma').innerHTML = somaDaNota(id);
  },
};
const MudancasDaRedacao = {
  cederjRedacaoLista(_, alvo, el) { const [id, i] = alvo.split('|'), lista = (RedacaoCederj.ver(id).papel?.lista || []).filter(x => x !== Number(i)); RedacaoCederj.anotar(id, { lista: el.checked ? [...lista, Number(i)] : lista }); },
};
