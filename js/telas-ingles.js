/* =====================================================================
   INGLÊS (3/4): as telas do curso de cartões
   ---------------------------------------------------------------------
   #/ingles/hoje          resumo do dia, níveis e o botão de estudar
   #/ingles/estudar       a sessão de cartões (página limpa, sem menus)
   #/ingles/estatisticas  estados, níveis, retenção, revisões e previsão
   #/ingles/configurar    ajustes do curso
   #/ingles/creditos      créditos e licença do deck
   #/ingles/colecoes      "O que estudar": as coleções (vocabulário, slang, phrasal), os níveis e Tiers e os atalhos
   Todo texto que vem do deck passa por textoDoDeck() (escapado).
   ===================================================================== */

const ABAS_INGLES = [['hoje', 'Hoje', 'hoje'], ['estudar', 'Estudar', 'cartas'], ['estatisticas', 'Estatísticas', 'grafico'], ['configurar', 'Ajustes', 'ajustes']];
const NOMES_NOTA = { 1: 'Errei', 2: 'Difícil', 3: 'Bom', 4: 'Fácil' };
const NOMES_FASE_INGLES = { novo: 'Novos', aprendendo: 'Aprendendo', jovem: 'Jovens', maduro: 'Maduros' };

// O que a sessão de estudo lembra enquanto a página está aberta.
const SessaoIngles = {
  atual: null,          // { id, modo }
  revelado: false,
  digitado: '',
  resultado: null,      // da produção: { resultado, partes }
  inicio: 0,            // quando o cartão apareceu (tempo por cartão)
  feitos: { respostas: 0, novos: 0 },
  limpar() { Object.assign(this, { atual: null, revelado: false, digitado: '', resultado: null, inicio: 0 }); },
};

/* ---------- carregar o deck antes de desenhar ---------- */

// true quando o índice e os níveis necessários já estão na memória. Senão, busca e redesenha depois.
const Ingles = {
  buscando: false,
  pronto() {
    if (DeckIngles.prontoNecessarios()) return true;
    if (!this.buscando) {
      this.buscando = true;
      DeckIngles.carregarNecessarios().catch(() => {}).finally(() => { this.buscando = false; if (ehCursoCartoes(rota().curso)) desenhar(); });
    }
    return false;
  },
  // O deck inteiro (os 4 níveis): para o teste de nível e a lista "Palavras que já sei".
  prontoTodos() {
    if (DeckIngles.indice && NIVEIS_INGLES.every(DeckIngles.pronto)) return true;
    if (!this.buscandoTodos) {
      this.buscandoTodos = true;
      DeckIngles.abrir().then(() => Promise.all(NIVEIS_INGLES.map(n => DeckIngles.carregarNivel(n)))).catch(() => {}).finally(() => { this.buscandoTodos = false; if (ehCursoCartoes(rota().curso)) desenhar(); });
    }
    return false;
  },
  // Só os dois índices (vocabulário e coleções): a tela "O que estudar" abre sem baixar nenhum deck.
  indices() {
    if (DeckIngles.indice && DeckIngles.colecoes) return true;
    if (!this.buscandoIndices) {
      this.buscandoIndices = true;
      Promise.all([DeckIngles.abrir(), DeckIngles.abrirColecoes()]).catch(() => {}).finally(() => { this.buscandoIndices = false; if (ehCursoCartoes(rota().curso)) desenhar(); });
    }
    return false;
  },
  // Uma coleção inteira (para "Palavras que já sei" de slang ou phrasal).
  prontaColecao(col) {
    if (col === 'vocab') return this.prontoTodos();
    if (DeckIngles.pronto(col)) return true;
    if (!this.buscandoCol) { this.buscandoCol = true; DeckIngles.carregarColecao(col).catch(() => {}).finally(() => { this.buscandoCol = false; if (ehCursoCartoes(rota().curso)) desenhar(); }); }
    return false;
  },
  carregando() {
    if (DeckIngles.erro && !this.buscando) return `<section class="cartao ingles-espera" role="alert">${icone('alerta')}<div><h2>O deck não abriu</h2><p class="suave">${esc(DeckIngles.erro)}</p><button class="botao" data-acao="inglesTentar">${icone('trocar')}Tentar de novo</button></div></section>`;
    return `<section class="cartao ingles-espera" role="status">${icone('cartas')}<div><h2>Abrindo o deck</h2><p class="suave">Na primeira vez ele vem da internet. Depois, funciona até sem ela.</p></div></section>`;
  },
};

/* A voz (pronúncia e leitura automática) fica em js/voz-ingles.js. */

/* ---------- pedaços de tela ---------- */

const numeroIngles = (n, nome, classe = '') => `<div class="${classe}"><dt>${nome}</dt><dd>${decimal(n, 0)}</dd></div>`;
const linkCreditos = () => `<p class="miudo ingles-rodape"><a class="link" href="#/ingles/creditos">Créditos do deck</a> · vocabulário sob a licença CC BY-SA 4.0</p>`;

function cartaoNiveis(t) {
  return `<section class="cartao c6"><div class="titulo-secao"><h2>Palavras por nível</h2><span class="suave">aprendidas / total</span></div>
    <ul class="ingles-niveis">${NIVEIS_INGLES.map(n => { const total = DeckIngles.total(n), feitas = t.aprendidasNivel[n] || 0;
      return `<li><div class="linha"><span><b class="selo-nivel">${n}</b> ${decimal(feitas, 0)} de ${decimal(total, 0)}</span><small>${decimal(t.dominadas[n] || 0, 0)} dominadas</small></div>${barra(total ? feitas / total * 100 : 0, `Nível ${n}`)}</li>`; }).join('')}</ul></section>`;
}
function textoPrevisaoNivel() {
  const alvo = NIVEIS_INGLES.find(n => (DadosIngles.contar().aprendidasNivel[n] || 0) < DeckIngles.total(n)) || 'B2', p = DadosIngles.previsaoNivel(alvo);
  if (!p) return `<p class="suave">Estude alguns dias e eu calculo quando você termina o nível ${alvo}.</p>`;
  if (!p.faltam) return '<p>Você já passou por todos os cartões do deck. Agora é manter as revisões.</p>';
  return `<p>No seu ritmo, você aprende o nível <b>${alvo}</b> em <b>${dataCurta(p.dia)}</b>.</p><p class="miudo suave">Faltam ${plural(p.faltam, 'cartão', 'cartões')}. Ritmo: ${decimal(DadosIngles.ritmo(), 1)} novos por dia de estudo, nos últimos 14 dias de estudo.</p>`;
}

// Uma linha por nível que ainda falta, no ritmo real.
function previsaoPorNivel() {
  const linhas = NIVEIS_INGLES.map(n => [n, DadosIngles.previsaoNivel(n)]).filter(([, p]) => p && p.faltam);
  return linhas.length > 1 ? `<ul class="ingles-termina">${linhas.map(([n, p]) => `<li><span class="selo-nivel">${n}</span> até o fim do ${n}: <b>${dataCurta(p.dia)}${p.dia.slice(0, 4) !== DadosIngles.hoje().slice(0, 4) ? ` de ${p.dia.slice(0, 4)}` : ''}</b></li>`).join('')}</ul>` : '';
}

/* ---------- Hoje ---------- */

function telaInglesHoje() {
  if (!Ingles.pronto()) return tituloIngles('Inglês', 'Cartões de vocabulário com repetição espaçada.') + Ingles.carregando();
  const f = DadosIngles.resumoDaFila(), total = f.aprendendo + f.revisoes + f.novos, dia = DadosIngles.doDia(), meta = DadosIngles.config().metaDia, t = DadosIngles.contar('vocab');
  const amanha = DadosIngles.previsao(2)[1];
  return `${tituloIngles('Inglês', `${decimal(DeckIngles.indice.total, 0)} cartões do A1 ao B2, na ordem das palavras mais usadas.`)}
    <div class="grade">${conviteTeste()}${cartaoConferir()}${cartaoFiltroHoje()}
      <section class="cartao c7 ingles-hoje">
        <h2>${total ? `${plural(total, 'cartão', 'cartões')} para hoje` : dia.respostas ? 'Tudo em dia' : 'Nada vencendo agora'}</h2>
        <dl class="trio">${numeroIngles(f.novos, 'Novos', 'n-novo')}${numeroIngles(f.aprendendo, 'Aprendendo', 'n-aprendendo')}${numeroIngles(f.revisoes, 'Revisões', 'n-revisao')}</dl>
        ${total ? `<a class="botao principal grande" href="#/ingles/estudar">${icone('iniciar')}Estudar agora</a>` : `<p class="suave">${dia.respostas ? `Amanhã ${amanha ? `vencem ${plural(amanha, 'revisão', 'revisões')}` : 'não vence nenhuma revisão'}.` : 'Volte amanhã, ou estude mais palavras novas.'}</p><button class="botao" data-acao="inglesMais">${icone('mais')}Mais 10 palavras novas</button>`}
      </section>
      <section class="cartao c5 ingles-meta"><h2>Meta do dia</h2>${anel(Math.min(100, dia.respostas / meta * 100), { tamanho: 96, traco: 8, dentro: `<b>${decimal(Math.min(dia.respostas, 999), 0)}</b>` })}
        <p>${dia.respostas >= meta ? 'Meta de cartões cumprida: o dia de estudo está garantido.' : `Mais ${plural(meta - dia.respostas, 'cartão', 'cartões')} e o dia conta para a sua sequência.`}</p>
        <p class="miudo suave">+${XP_INGLES.cartao} XP por cartão, até ${XP_INGLES.tetoDia} XP por dia.</p></section>
      ${cartaoNiveis(t)}
      <section class="cartao c6"><h2>Quando você termina</h2>${textoPrevisaoNivel()}<p class="miudo"><a class="link" href="#/ingles/estatisticas">Ver estatísticas</a></p></section>
      ${cartaoNivelHoje()}
    </div>
    ${linkCreditos()}`;
}
// O filtro ativo ("Estudando: Vocabulário, Slang"), o que cada coleção tem hoje e as revisões de outras coleções esperando.
const nomesMarcados = () => COLECOES_INGLES.filter(c => DadosIngles.filtro()[c].length).map(c => NOMES_COLECAO[c]);
function cartaoFiltroHoje() {
  const f = DadosIngles.fila(), marcadas = COLECOES_INGLES.filter(c => DadosIngles.filtro()[c].length), nomes = nomesMarcados();
  const conta = (lista, col) => lista.filter(i => colecaoDoId(i.id) === col).length;
  const linhas = marcadas.map(col => { const rev = conta(f.revisoes, col) + conta(f.aprendendo, col), nov = conta(f.novos, col);
    return `<li class="col-${col}"><span class="selo-colecao">${NOMES_COLECAO[col]}</span><span>${plural(rev, 'revisão', 'revisões')} · ${plural(nov, 'novo', 'novos')}</span></li>`; }).join('');
  return `<section class="cartao c12 ingles-filtro-hoje"><div class="titulo-secao"><h2>${nomes.length ? `Estudando: ${esc(nomes.join(', '))}` : 'Nenhuma coleção marcada'}</h2><a class="botao" href="#/ingles/colecoes">${icone('lista')}O que estudar</a></div>
    ${linhas ? `<ul class="ingles-por-colecao">${linhas}</ul>` : '<p class="suave">Marque pelo menos uma coleção para ter cartões hoje.</p>'}
    ${f.esperando ? `<p class="miudo suave ingles-esperando">${plural(f.esperando, 'revisão de outras coleções esperando', 'revisões de outras coleções esperando')}. Nada se perde: elas voltam quando a coleção for marcada.</p>` : ''}</section>`;
}
// Depois de um teste: o nível estimado e o vocabulário conhecido (aprendido + presumido), com "Refazer o teste".
function cartaoNivelHoje() {
  const u = DadosIngles.ultimoTeste(); if (!u) return '';
  const v = DadosIngles.vocabulario();
  return `<section class="cartao c12 ingles-nivel-hoje"><div><h2>Seu nível estimado: <span class="selo-nivel">${u.nivel}</span></h2>
      <p>Vocabulário conhecido: <b>${plural(v.total, 'cartão', 'cartões')}</b> <span class="suave">(${decimal(v.aprendido, 0)} aprendidos aqui + ${decimal(v.presumido, 0)} presumidos)</span></p>
      <p class="miudo suave">Pelo teste de ${dataCurta(chaveDia(new Date(u.em)))}. Estimativa de vocabulário, só sua.</p></div>
    <a class="botao" href="#/ingles/teste" data-acao="testeNovo">${icone('alvo')}Refazer o teste</a></section>`;
}
// O vocabulário conhecido nas estatísticas: separado de "dominadas" e do estado dos cartões.
function cartaoVocabulario() {
  const v = DadosIngles.vocabulario(), partes = [[v.botao, 'pelo botão "Já sei"'], [v.teste, 'acertos do teste'], [v.conferido, 'conferidos'], [v.estimado, 'dos níveis conhecidos por estimativa']].filter(([n]) => n);
  return `<section class="cartao c12 ingles-vocab"><div class="titulo-secao"><h2>Vocabulário conhecido</h2><span class="suave">em cartões</span></div>
    <dl class="trio"><div><dt>Aprendido no site</dt><dd>${decimal(v.aprendido, 0)}</dd></div><div><dt>Presumido</dt><dd>${decimal(v.presumido, 0)}</dd></div><div><dt>Total</dt><dd>${decimal(v.total, 0)}</dd></div></dl>
    <p class="miudo suave">Aprendido: passou pelas revisões. Presumido: ${partes.length ? partes.map(([n, s]) => `${decimal(n, 0)} ${s}`).join(', ') : 'nenhum ainda (vem do "Já sei" e do teste de nível)'}. O presumido não conta em "dominadas", em XP nem em conquistas.</p></section>`;
}
// Na primeira vez (nenhum cartão estudado e nenhum teste): o convite para o teste de nível.
function conviteTeste() {
  const d = DadosIngles.dados();
  if (d.nivel.convite === 'visto' || d.nivel.testes.length || Object.values(d.cartoes).some(x => x.r)) return '';
  return `<section class="cartao c12 ingles-convite"><div><h2>Quer descobrir seu nível? (3 min)</h2><p class="suave">Assim você não estuda de novo o que já sabe. Sem cronômetro, e só você vê o resultado.</p></div>
    <div class="acoes"><a class="botao principal" href="#/ingles/teste">${icone('alvo')}Fazer o teste</a><button class="botao" data-acao="inglesSemTeste">Começar do A1</button></div></section>`;
}
// Níveis conhecidos por estimativa: a conferência opcional de hoje.
function cartaoConferir() {
  const nv = DadosIngles.dados().nivel; if (!nv.estimados.length) return '';
  const restam = DadosIngles.conferirRestam(), lista = nv.estimados.join(', ');
  return `<section class="cartao c12 ingles-conferir"><div><h2>Conferir o que já sei <span class="etiqueta">opcional</span></h2><p class="suave">${restam ? `Até ${restam} palavra${restam === 1 ? '' : 's'} hoje do ${lista}, que ficou como conhecido por estimativa. Serve para achar buracos.` : 'Pronto por hoje. Amanhã tem mais, se você quiser.'}</p></div>
    ${restam ? `<a class="botao" href="#/ingles/conferir">${icone('certo')}Conferir agora</a>` : ''}</section>`;
}
const tituloIngles = (titulo, texto) => `<div class="titulo-tela"><div><h1>${esc(titulo)}</h1><p class="suave">${esc(texto)}</p></div></div>`;

/* ---------- Estudar ---------- */

function telaInglesEstudar() {
  const topo = conteudo => `<header class="estudo-topo"><a class="botao-icone" href="#/ingles/hoje" aria-label="Sair do estudo">${icone('voltar')}</a>${conteudo}</header>`;
  if (!Ingles.pronto()) return topo('<span class="espaco"></span>') + Ingles.carregando();
  const f = DadosIngles.resumoDaFila(), desfazer = DadosIngles.desfazer ? `<button class="botao-icone" data-acao="inglesDesfazer" aria-label="Desfazer a última resposta (Z)" data-dica="Desfazer (Z)">${icone('desfazer')}</button>` : '';
  const contadores = `<p class="estudo-contadores" aria-label="Faltam ${f.novos} novos, ${f.aprendendo} aprendendo e ${f.revisoes} revisões"><span class="n-novo" data-dica="Novos">${f.novos}</span><span class="n-aprendendo" data-dica="Aprendendo">${f.aprendendo}</span><span class="n-revisao" data-dica="Revisões">${f.revisoes}</span></p>`;
  // O cartão atual continua o mesmo ao redesenhar; só muda depois de responder.
  if (!SessaoIngles.atual || !DeckIngles.cartao(SessaoIngles.atual.id)) {
    SessaoIngles.limpar();
    const prox = DadosIngles.proximo();
    if (prox) Object.assign(SessaoIngles, { atual: { id: prox.id, modo: prox.modo }, inicio: Date.now() });
  }
  setTimeout(() => Voz.automatico(), 0);   // depois de desenhar: lê o cartão novo (ou para de falar), uma vez por lado
  if (!SessaoIngles.atual) return topo(`<span class="espaco"></span>${desfazer}`) + resumoDoEstudo();
  const { id, modo } = SessaoIngles.atual, c = DeckIngles.cartao(id), x = DadosIngles.registro(id), revelado = SessaoIngles.revelado;
  // O cartão (visual do deck do Anki do Ryan): só a frente ou só o verso. As ações e os botões de resposta ficam fora dele.
  const frente = c.colecao === 'slang' || c.colecao === 'phrasal' ? frenteColecao(c, modo) : modo === 'r'
    ? `<div class="ci-frente">${cabecaCartao('r', '', c)}
        <div class="question-area"><h2 class="front-word ci-palavra" lang="en">${textoDoDeck(c.palavra)}</h2>
          ${c.exemplo ? `<p class="context-sentence" lang="en">${textoDoDeck(c.exemplo)}</p>` : ''}
          <p class="prompt">O que isso significa <strong>neste contexto</strong>?</p></div>
        ${botaoOuvir('Ouvir a palavra e o exemplo', c.id)}</div>`
    : `<div class="ci-frente">${cabecaCartao('p', '', c)}
        <div class="question-area production-question"><p class="prompt prompt-top">Complete a lacuna em inglês.</p>
          <p class="cloze-sentence ci-lacuna" lang="en">${lacunaHtml(c)}</p>
          <p class="prompt ci-dica">Dica: ${textoDoDeck(c.pt)}</p>
          <div class="type-area">${formLacuna()}</div></div>
        ${botaoOuvir('Ouvir a frase com a lacuna', c.id)}</div>`;
  const acoes = `<div class="ci-acoes" role="group" aria-label="Ações deste cartão">
      <button class="link" data-acao="inglesSuspender">${icone('parar')}Suspender este cartão</button><button class="link" data-acao="inglesAdiar">${icone('agenda')}Adiar para amanhã</button>
      <button class="link" data-acao="inglesAnotar">${icone('lapis')}${x?.nota ? 'Editar a nota' : 'Anotar'}</button><button class="link" data-acao="inglesDificil" ${x?.dificil ? 'disabled' : ''}>${icone('caderno')}${x?.dificil ? 'Marcado como difícil' : 'Marcar como difícil'}</button>${modo === 'r' && !x?.r ? `<button class="link" data-acao="inglesJaSei">${icone('certo')}Já sei esta palavra</button>` : ''}</div>`;
  const novo = modo === 'r' && !x?.r, jaSei = `<button class="ci-jasei" data-acao="inglesJaSei" aria-label="Já sei esta palavra (J)">Já sei <kbd>J</kbd></button>`;
  const base = revelado ? botoesResposta(id, modo)
    : modo === 'r' ? `<div class="${novo ? 'ci-duplo' : ''}">${novo ? jaSei : ''}<button class="ci-virar" data-acao="inglesVirar">Mostrar a resposta <kbd>Espaço</kbd></button></div>`
    : `<button class="ci-virar" type="submit" form="form-lacuna">Conferir <kbd>Enter</kbd></button>`;
  return `${topo(`${contadores}<span class="espaco"></span>${desfazer}`)}
    <article class="cartao-ingles paleta-ingles card-shell modo-${modo} ${revelado ? 'virado' : ''}" aria-live="polite">
      ${revelado ? versoHtml(c, x, modo) : frente}
    </article>
    ${revelado ? acoes : ''}
    <div class="ci-base paleta-ingles">${base}
      <p class="ci-teclas">${revelado ? 'Teclas: 1 Errei · 2 Difícil · 3 Bom · 4 Fácil · Z desfaz · V ouve' : modo === 'r' ? `Espaço ou toque no cartão para virar · V ouve${novo ? ' · J já sei' : ''}` : 'Enter confere a resposta'}</p></div>`;
}
// O selo do modo (e o do nível, no verso), como no deck.
// Slang vulgar ou ofensivo: um selo discreto na frente e no verso (some junto com o cartão se a pessoa escolher esconder).
const seloVulgar = c => c?.vulgar ? `<span class="selo-vulgar">${c.registro === 'offensive' ? 'ofensivo' : 'vulgar'}</span>` : '';
// Slang e phrasal mostram o Tier ou o nível também na frente (o vocabulário só no verso, como no deck).
const SELO_MODO = { vocab: { r: ['RECOGNITION', 'mode-recognition'], p: ['PRODUCTION', 'mode-production'] }, slang: { r: ['SLANG', 'mode-slang'], p: ['SAY IT', 'mode-production'] }, phrasal: { r: ['PHRASAL VERB', 'mode-phrasal'], p: ['PHRASAL VERB', 'mode-phrasal'] } };
const cabecaCartao = (modo, nivel = '', c = null) => {
  const col = SELO_MODO[c?.colecao] ? c.colecao : 'vocab', [nome, classe] = SELO_MODO[col][modo === 'p' ? 'p' : 'r'], g = col === 'vocab' ? nivel : c.nivel;
  const nv = g ? `<span class="level-badge${col === 'slang' ? ` tier tier-${esc(g)}" aria-label="Tier ${esc(g)}` : ''}">${esc(g)}</span>` : '', sv = seloVulgar(c);
  return `<div class="card-head"><span class="mode-badge ${classe}" lang="en">${nome}</span>${sv ? `<span class="card-selos">${sv}${nv}</span>` : nv}</div>`; };
// O botão de ouvir: um círculo com o triângulo de play (desenho próprio). Some sem voz em inglês no navegador.
const SVG_OUVIR = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14.5" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="2"/><path d="M13 10.5v11l9-5.5z" fill="currentColor"/></svg>';
// Sempre aparece, mesmo sem voz no navegador: aí o toque mostra um aviso gentil (uma vez por sessão).
const botaoOuvir = (rotulo, id) => `<div class="audio-row"><button type="button" class="replay-button ouvir" data-acao="inglesOuvir" data-id="${esc(id)}" aria-label="${rotulo} (V)" data-dica="Ouvir (V)">${SVG_OUVIR}</button></div>`;
// A frase com as lacunas destacadas (o texto em volta vem escapado).
const lacunaHtml = c => textoDoDeck(c.lacuna).replace(/_+/g, '<span class="ci-buraco" aria-label="lacuna">_____</span>');
function formLacuna() {
  return `<form id="form-lacuna" class="ci-form" autocomplete="off"><label class="so-leitor" for="lacuna-resposta">Sua resposta em inglês</label><input id="lacuna-resposta" class="typeans" name="resposta" lang="en" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" maxlength="80" placeholder="digite aqui" value="${esc(SessaoIngles.digitado)}"></form>`;
}
// No verso da produção: o que você escreveu comparado com a resposta.
function resultadoLacuna(c) {
  const r = SessaoIngles.resultado || { resultado: 'errado' }, nomes = { certo: 'Certo!', quase: 'Quase!', errado: 'Não foi dessa vez' };
  return `<div class="typed-result ci-resultado r-${r.resultado}" role="status"><p class="ci-veredito">${icone(r.resultado === 'errado' ? 'fechar' : 'certo')}<b>${nomes[r.resultado]}</b></p>
    <p><span class="ci-rot">Você escreveu</span> <code class="typed" lang="en">${esc(SessaoIngles.digitado) || '(nada)'}</code></p>
    <p><span class="ci-rot">Resposta</span> <code class="typed typed-certo" lang="en">${textoDoDeck(c.resposta)}</code></p></div>`;
}
// O verso, na ordem do deck. Cada bloco só aparece se o campo tiver conteúdo.
function versoHtml(c, x, modo) {
  if (c.colecao === 'slang' || c.colecao === 'phrasal') return versoColecao(c, x, modo);
  const t = textoDoDeck, bloco = (classe, rotulo, valor) => valor ? `<section class="${classe}"><div class="section-label" lang="en">${rotulo}</div><div lang="en">${t(valor)}</div></section>` : '';
  const nota = (rotulo, valor, outro = false) => valor ? `<section class="note-block"><span class="section-label" ${outro ? '' : 'lang="en"'}>${rotulo}</span><span>${outro ? esc(valor) : t(valor)}</span></section>` : '';
  const grade = (classe, itens) => itens.join('') ? `<div class="${classe}">${itens.join('')}</div>` : '';
  return `<div class="ci-verso">${cabecaCartao(modo, c.nivel, c)}
    ${modo === 'p' ? `<section class="cloze-recap"><p class="ci-recap-frase" lang="en">${lacunaHtml(c)}</p>${resultadoLacuna(c)}</section>` : ''}
    <div class="answer-area"><p class="answer-word ci-resposta" lang="en">${t(c.palavra)}</p><p class="answer-meaning">${t(c.pt)}</p>
      ${c.ipa || c.classe ? `<p class="meta-row">${c.ipa ? `<span lang="en">${t(c.ipa)}</span>` : ''}${c.classe ? `<span lang="en">${t(c.classe)}</span>` : ''}</p>` : ''}</div>
    ${c.exemplo ? `<section class="primary-context"><p class="example-en" lang="en">${t(c.exemplo)}</p>${c.exemploPt ? `<p class="example-pt">${t(c.exemploPt)}</p>` : ''}</section>` : ''}
    ${c.definicao ? `<section class="info-block"><div class="section-label" lang="en">DEFINITION</div><div class="support-text" lang="en">${t(c.definicao)}</div></section>` : ''}
    ${grade('accent-grid', [bloco('info-block accent-block accent-amber', 'COLLOCATIONS', c.colocacoes), bloco('info-block accent-block accent-purple', 'PATTERNS', c.padroes)])}
    ${grade('secondary-grid', [bloco('mini-block', 'SYNONYMS', c.sinonimos), bloco('mini-block', 'ANTONYMS', c.antonimos), bloco('mini-block', 'WORD FAMILY', c.familia), bloco('mini-block', 'INFLECTIONS', c.formas), bloco('mini-block', 'IRREGULAR', c.irregulares)])}
    ${nota('USAGE', c.uso)}${nota('WATCH OUT', c.erro)}${x?.nota ? `<section class="note-block ci-minha-nota"><span class="section-label">MINHA NOTA</span><span>${esc(x.nota)}</span></section>` : ''}
    ${botaoOuvir(modo === 'p' ? 'Ouvir a palavra e a frase completa' : 'Ouvir a palavra e o exemplo', c.id)}
  </div>`;
}
// Slang e phrasal: a mesma família visual (caixa, selos, botão de ouvir, as duas paletas), com os campos de cada coleção.
// O contexto do slang ("general/work/school") vira "general · work · school".
const contextoSlang = t => String(t || '').split('/').map(x => x.trim()).filter(Boolean).join(' · ');
const NOMES_REGISTRO = { informal: 'informal', 'very informal': 'muito informal', vulgar: 'vulgar', offensive: 'ofensivo' };
const NOMES_STATUS = { established: 'consolidado', current: 'atual', 'trend-dependent': 'depende da moda' };
function frenteColecao(c, modo) {
  const t = textoDoDeck, ctx = c.colecao === 'slang' && c.contexto ? `<p class="ci-contexto" lang="en">${t(contextoSlang(c.contexto))}</p>` : '';
  if (c.colecao === 'phrasal') return `<div class="ci-frente">${cabecaCartao('r', '', c)}
      <div class="question-area"><h2 class="front-word ci-palavra" lang="en">${t(c.palavra)}</h2>
        ${c.exemplo ? `<p class="context-sentence" lang="en">${t(c.exemplo)}</p>` : ''}
        <p class="prompt">O que significa <strong>nesse contexto</strong>?</p></div>
      ${botaoOuvir('Ouvir a frase', c.id)}</div>`;
  if (modo === 'p') return `<div class="ci-frente">${cabecaCartao('p', '', c)}
      <div class="question-area production-question"><p class="prompt prompt-top">Como você diria isso?</p>
        <p class="ci-pt-frente">${t(c.pt)}</p>${ctx}
        <div class="type-area">${formLacuna()}</div></div></div>`;
  return `<div class="ci-frente">${cabecaCartao('r', '', c)}
      <div class="question-area"><h2 class="front-word ci-palavra" lang="en">${t(c.palavra)}</h2>
        <p class="prompt">Qual é o <strong>sentido real</strong>?</p>${ctx}</div>
      ${botaoOuvir('Ouvir a expressão', c.id)}</div>`;
}
function versoColecao(c, x, modo) {
  const t = textoDoDeck, slang = c.colecao === 'slang';
  const nota = (rotulo, valor, en = false) => valor ? `<section class="note-block"><span class="section-label">${rotulo}</span><span ${en ? 'lang="en"' : ''}>${t(valor)}</span></section>` : '';
  const mini = (rotulo, valor) => valor ? `<section class="mini-block"><div class="section-label">${rotulo}</div><div>${t(valor)}</div></section>` : '';
  const pilula = (rotulo, valor, en = false) => valor ? `<span><small>${rotulo}</small> <b ${en ? 'lang="en"' : ''}>${t(valor)}</b></span>` : '';
  const pilulas = slang ? [pilula('Registro', NOMES_REGISTRO[c.registro] || c.registro), pilula('Região', contextoSlang(c.regiao), true), pilula('Status', NOMES_STATUS[c.status] || c.status)].join('') : '';
  const trio = slang ? '' : [mini('SEPARÁVEL', c.separavel), mini('TRANSITIVO', c.transitivo), mini('REGISTRO', c.registro)].join('');
  return `<div class="ci-verso ci-verso-${c.colecao}">${cabecaCartao(modo, '', c)}
    ${modo === 'p' ? `<section class="cloze-recap">${resultadoLacuna(c)}</section>` : ''}
    <div class="answer-area"><p class="ci-termo-verso ci-resposta" lang="en">${t(c.palavra)}</p><p class="answer-pt">${t(c.pt)}</p>
      ${c.definicao ? `<p class="ci-sentido-en" lang="en">${t(c.definicao)}</p>` : ''}</div>
    ${c.exemplo ? `<section class="primary-context"><p class="example-en" lang="en">${t(c.exemplo)}</p>${c.exemploPt ? `<p class="example-pt">${t(c.exemploPt)}</p>` : ''}</section>` : ''}
    ${pilulas ? `<p class="meta-row ci-pilulas">${pilulas}</p>` : ''}
    ${trio ? `<div class="tri-grid">${trio}</div>` : ''}
    ${slang ? nota('ORIGEM', c.origem, true) + nota('USO', c.notas) : ''}
    ${x?.nota ? `<section class="note-block ci-minha-nota"><span class="section-label">MINHA NOTA</span><span>${esc(x.nota)}</span></section>` : ''}
    ${botaoOuvir(slang ? 'Ouvir a expressão e o exemplo' : 'Ouvir a frase', c.id)}
  </div>`;
}
function botoesResposta(id, modo) { return botoesNota(DadosIngles.botoes(id, modo), 'inglesResponder', modo === 'p' ? Lacuna.sugestao[SessaoIngles.resultado?.resultado || 'errado'] : 0); }
// Os 4 botões, com o intervalo de cada um. Também nos cards do Cederj (js/cederj-cards.js).
function botoesNota(previsao, acao, sugerida = 0) {
  return `<div class="ci-respostas" role="group" aria-label="Como foi?">${previsao.map(({ nota, dias }) => `<button class="ci-nota nota-${nota} ${sugerida === nota ? 'sugerida' : ''}" data-acao="${acao}" data-id="${nota}" ${sugerida === nota ? 'aria-describedby="nota-sugerida"' : ''}><span class="ci-intervalo">${intervaloTexto(dias)}</span><b>${NOMES_NOTA[nota]}</b><kbd>${nota}</kbd></button>`).join('')}</div>${sugerida ? `<p id="nota-sugerida" class="ci-sugestao">Sugestão pelo resultado: <b>${NOMES_NOTA[sugerida]}</b>. Você escolhe.</p>` : ''}`;
}
function resumoDoEstudo() {
  const dia = DadosIngles.doDia(), amanha = DadosIngles.previsao(2)[1], meta = DadosIngles.config().metaDia;
  const aprendeu = Object.values(DadosIngles.dados().cartoes).filter(x => x.inicio && DadosIngles.diaDe(x.inicio) === DadosIngles.hoje()).length;
  return `<section class="cartao ingles-fim" role="status"><span class="ingles-fim-desenho" aria-hidden="true">${desenhoFimIngles()}</span>
    <h1>${dia.respostas ? 'Fila de hoje concluída!' : 'Nada para estudar agora'}</h1>
    <p>${dia.respostas ? `Você revisou ${plural(dia.respostas - dia.novos, 'cartão', 'cartões')} e aprendeu ${plural(aprendeu, 'palavra nova', 'palavras novas')} hoje.` : 'Os cartões de hoje já foram, ou ainda não venceram.'} Amanhã ${amanha ? `vencem ${plural(amanha, 'revisão', 'revisões')}` : 'não vence nenhuma revisão'}.</p>
    ${dia.respostas >= meta ? '<p class="suave">A meta de cartões fechou o seu dia de estudo. Bom trabalho.</p>' : dia.respostas ? `<p class="suave">Faltam ${plural(meta - dia.respostas, 'cartão', 'cartões')} para a meta do dia.</p>` : ''}
    <div class="acoes"><button class="botao" data-acao="inglesMais">${icone('mais')}Estudar mais 10 novas</button><a class="botao" href="#/ingles/hoje">Voltar ao Inglês</a></div></section>`;
}
// Desenho próprio: dois cartões e um visto.
const desenhoFimIngles = () => `<svg viewBox="0 0 96 80" width="96" height="80"><rect x="18" y="14" width="46" height="58" rx="7" fill="var(--cartao2)" stroke="var(--linha-forte)" stroke-width="2" transform="rotate(-9 41 43)"/><rect x="32" y="8" width="46" height="58" rx="7" fill="var(--cartao)" stroke="var(--acento)" stroke-width="2.5"/><path d="m44 38 8 8 15-17" fill="none" stroke="var(--acento)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ---------- Estatísticas ---------- */

function graficoContagem(dados, resumo) {
  const maior = Math.max(...dados.map(d => d.valor), 4), passo = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500].find(p => maior / p <= 4) || 1000, topo = Math.ceil(maior / passo) * passo;
  const linhas = Array.from({ length: Math.round(topo / passo) + 1 }, (_, i) => i * passo), cada = Math.ceil(dados.length / 10);
  return `<div class="grafico grafico-contagem" role="img" aria-label="${esc(resumo)}"><div class="grafico-area">${linhas.map(v => `<div class="grafico-linha" style="bottom:${v / topo * 100}%"><span>${v}</span></div>`).join('')}
    <div class="grafico-barras">${dados.map(d => `<div class="grafico-coluna ${d.destaque ? 'destaque' : ''}" data-dica="${esc(d.dica)}"><i style="height:${d.valor / topo * 100}%"></i></div>`).join('')}</div></div>
    <div class="grafico-rotulos">${dados.map((d, i) => `<span class="${d.destaque ? 'destaque' : ''}">${i % cada === 0 ? d.rotulo : ''}</span>`).join('')}</div></div>`;
}
function telaInglesEstatisticas() {
  if (!Ingles.pronto() || !Ingles.indices()) return tituloIngles('Estatísticas do Inglês', 'Seus cartões, níveis e revisões.') + Ingles.carregando();
  // Filtro por coleção (Tudo, Vocabulário, Slang, Phrasal): estados, retenção, respostas e previsão. O resto é do vocabulário.
  const col = COLECOES_INGLES.includes(UI.inglesEstCol) ? UI.inglesEstCol : '', ehVocab = !col || col === 'vocab';
  const t = DadosIngles.contar(col), hoje = DadosIngles.hoje(), porDia = DadosIngles.porDia(col), alvo = DadosIngles.config().retencao;
  const ultimos = Array.from({ length: 30 }, (_, i) => somarDias(hoje, i - 29));
  const r30 = ultimos.reduce((a, d) => { const x = porDia[d]; if (x) { a.em += x.emRevisao; a.ok += x.acertos; } return a; }, { em: 0, ok: 0 });
  const retencao = r30.em ? r30.ok / r30.em : null;
  const comCartoes = ultimos.filter(d => porDia[d]?.respostas).length, descanso = ultimos.filter(d => !porDia[d]?.respostas && Estado.dados.dias[d]?.descanso).length;
  const respostas = Object.values(porDia).reduce((s, x) => s + x.respostas, 0), ms = Object.values(porDia).reduce((s, x) => s + x.ms, 0);
  const prev = DadosIngles.previsao(7, col), nomesDia = i => i === 0 ? 'hoje' : i === 1 ? 'amanhã' : DIAS[dataDaChave(somarDias(hoje, i)).getDay()];
  const totalCol = col ? DadosIngles.totalVisivel(col) : COLECOES_INGLES.reduce((s, c) => s + DadosIngles.totalVisivel(c), 0);
  const vistos = Object.entries(DadosIngles.dados().cartoes).filter(([id, x]) => (!col || colecaoDoId(id) === col) && (x.r || x.s === 'conhecido') && !DadosIngles.escondido(id)).length;
  const fases = ['novo', 'aprendendo', 'jovem', 'maduro'], semEstado = Math.max(0, totalCol - vistos - (ehVocab ? DadosIngles.vocabulario().estimado : 0));   // "já sei" e níveis por estimativa não são novos
  const filtro = `<div class="chips-ingles filtro-estat" role="group" aria-label="Coleção">${[['', 'Tudo'], ...COLECOES_INGLES.map(c => [c, c === 'phrasal' ? 'Phrasal' : NOMES_COLECAO[c]])].map(([c, nome]) => `<button class="chip-ingles ${c === col ? 'ativo' : ''}" aria-pressed="${c === col}" data-acao="inglesEstCol" data-id="${c}">${nome}</button>`).join('')}</div>`;
  return `${tituloIngles('Estatísticas do Inglês', 'Cada sentido de palavra é um cartão. A produção conta à parte.')}
    ${filtro}
    <div class="grade">
      <section class="cartao c6"><h2>Cartões por estado</h2><dl class="quarteto ingles-estados">${fases.map(f => `<div class="f-${f}"><dt>${NOMES_FASE_INGLES[f]}</dt><dd>${decimal(f === 'novo' ? semEstado : t[f], 0)}</dd></div>`).join('')}</dl>
        <p class="miudo suave">Maduro: revisão com intervalo de 21 dias ou mais. ${t.suspensos ? `${plural(t.suspensos, 'cartão suspenso', 'cartões suspensos')}. ` : ''}${t.conhecidos ? `<a class="link" href="#/ingles/sei">${plural(t.conhecidos, 'palavra marcada como "já sei"', 'palavras marcadas como "já sei"')}</a> (fora desta conta).` : ''}</p></section>
      <section class="cartao c6"><h2>Retenção real</h2>${retencao === null ? '<p class="suave">Aparece quando você tiver revisões dos últimos 30 dias.</p>' : `<p class="numero">${decimal(retencao * 100, 1)}%</p>${barra(retencao * 100, 'Retenção real')}<p class="miudo">${retencao >= alvo - 0.03 ? 'Perto' : retencao > alvo ? 'Acima' : 'Abaixo'} da meta de ${decimal(alvo * 100, 0)}%, em ${plural(r30.em, 'revisão', 'revisões')} nos últimos 30 dias.</p>`}
        <p class="miudo suave">${plural(comCartoes, 'dia', 'dias')} com cartões nos últimos 30${descanso ? ` (${plural(descanso, 'dia de descanso', 'dias de descanso')} não conta${descanso === 1 ? '' : 'm'} como falta)` : ''}. Tempo médio: ${respostas ? `${decimal(ms / respostas / 1000, 1)} s por cartão` : 'ainda sem respostas'}.</p></section>
      ${ehVocab ? cartaoVocabulario() : ''}
      ${ehVocab ? cartaoNiveis(DadosIngles.contar('vocab')) : cartaoGrupos(col, t)}
      <section class="cartao c6"><h2>Próximos 7 dias</h2><ul class="ingles-previsao">${prev.map((n, i) => `<li><span>${nomesDia(i)}</span>${barra(Math.max(...prev) ? n / Math.max(...prev) * 100 : 0, `Revisões ${nomesDia(i)}`)}<b>${n}</b></li>`).join('')}</ul></section>
      <section class="cartao c12"><div class="titulo-secao"><h2>Respostas por dia</h2><span class="suave">últimos 30 dias</span></div>${graficoContagem(ultimos.map(d => ({ rotulo: dataCurta(d), valor: porDia[d]?.respostas || 0, destaque: d === hoje, dica: `${dataCurta(d)}: ${plural(porDia[d]?.respostas || 0, 'resposta', 'respostas')}${porDia[d]?.novos ? `, ${porDia[d].novos} novos` : ''}` })), 'Respostas de cartões por dia nos últimos 30 dias')}</section>
      ${ehVocab ? `<section class="cartao c12"><h2>Quando você termina</h2>${textoPrevisaoNivel()}${previsaoPorNivel()}</section>` : ''}
    </div>${linkCreditos()}`;
}
// Slang e phrasal: aprendidas por Tier ou por nível (sobre o total do índice).
function cartaoGrupos(col, t) {
  return `<section class="cartao c6"><div class="titulo-secao"><h2>${col === 'slang' ? 'Expressões por Tier' : 'Phrasal verbs por nível'}</h2><span class="suave">aprendidas / total</span></div>
    <ul class="ingles-niveis">${gruposDaColecao(col).map(n => { const total = DadosIngles.totalVisivel(col, n), feitas = t.aprendidasNivel[n] || 0;
      return `<li><div class="linha"><span><b class="selo-nivel">${n}</b> ${decimal(feitas, 0)} de ${decimal(total, 0)}</span><small>${decimal(t.dominadas[n] || 0, 0)} dominadas</small></div>${barra(total ? feitas / total * 100 : 0, `${col === 'slang' ? 'Tier' : 'Nível'} ${n}`)}</li>`; }).join('')}</ul></section>`;
}

/* ---------- O que estudar (coleções, níveis, Tiers e atalhos) ---------- */

const ATALHOS_FIXOS = [['tudo', 'Tudo'], ['vocab', 'Só vocabulário'], ['slang', 'Só slang'], ['phrasal', 'Só phrasal']];
const filtroDoAtalho = id => { const t = filtroTudo(); if (id === 'tudo') return t; return Object.fromEntries(COLECOES_INGLES.map(c => [c, c === id ? t[c] : []])); };
const mesmoFiltro = (a, b) => COLECOES_INGLES.every(c => a[c].join() === b[c].join());
const DESCRICAO_COLECAO = { vocab: 'Palavras do A1 ao B2, das mais usadas às menos usadas.', slang: 'Gírias e expressões de hoje, das mais úteis às menos úteis. Por Tier: S, A, B e C.', phrasal: 'Verbos com partícula (pick up, give up), do A1 ao B2.' };
function telaInglesColecoes() {
  const titulo = tituloIngles('O que estudar', 'Escolha as coleções e os níveis que entram na fila. Trocar não apaga nada.');
  if (!Ingles.indices()) return titulo + Ingles.carregando();
  const cfg = DadosIngles.colecoes(), f = cfg.filtro;
  const chip = (ativo, conteudo, extra = '') => `<button class="chip-ingles ${ativo ? 'ativo' : ''}" aria-pressed="${ativo}" ${extra}>${conteudo}</button>`;
  const atalhos = ATALHOS_FIXOS.map(([id, nome]) => chip(mesmoFiltro(f, filtroDoAtalho(id)), esc(nome), `data-acao="inglesAtalho" data-id="${id}"`)).join('')
    + cfg.atalhos.map((a, i) => `<span class="chip-par">${chip(mesmoFiltro(f, a.filtro), esc(a.nome), `data-acao="inglesAtalho" data-id="meu:${i}"`)}<button class="chip-apagar" data-acao="inglesAtalhoApagar" data-id="${i}" aria-label="Apagar o atalho ${esc(a.nome)}">${icone('fechar')}</button></span>`).join('');
  const caixas = COLECOES_INGLES.map(col => {
    const marcada = f[col].length > 0, r = DadosIngles.resumoColecao(col, f[col].length ? f[col] : gruposDaColecao(col)), grupos = gruposDaColecao(col);
    return `<section class="cartao colecao-caixa col-${col} ${marcada ? 'marcada' : ''}">
      <label class="colecao-marca"><input type="checkbox" data-mudou="inglesColecao" data-id="${col}" ${marcada ? 'checked' : ''}><span><b>${NOMES_COLECAO[col]}</b><small>${decimal(DadosIngles.totalVisivel(col), 0)} cartões. ${DESCRICAO_COLECAO[col]}</small></span></label>
      <p class="colecao-numeros"><span><b>${decimal(r.revisoes, 0)}</b> ${r.revisoes === 1 ? 'revisão hoje' : 'revisões hoje'}</span><span><b>${decimal(r.novos, 0)}</b> ${r.novos === 1 ? 'novo disponível' : 'novos disponíveis'}</span></p>
      ${marcada ? `<fieldset class="colecao-grupos"><legend>${col === 'slang' ? 'Tiers' : 'Níveis'}</legend>${grupos.map(g => `<label class="chip-ingles chip-marca ${f[col].includes(g) ? 'ativo' : ''}"><input type="checkbox" data-mudou="inglesGrupo" data-id="${col}|${g}" ${f[col].includes(g) ? 'checked' : ''}><b>${g}</b><small>${decimal(DadosIngles.totalVisivel(col, g), 0)}</small></label>`).join('')}</fieldset>` : ''}
    </section>`;
  }).join('');
  const nada = !COLECOES_INGLES.some(c => f[c].length);
  return `${titulo}
    <section class="cartao ingles-atalhos"><h2>Atalhos</h2><div class="chips-ingles">${atalhos}</div>
      ${cfg.atalhos.length < 5 ? `<form id="form-atalho-ingles" class="atalho-novo"><label class="campo"><span>Guardar o filtro de agora como atalho</span><input name="nome" maxlength="30" autocomplete="off" placeholder="ex.: Gírias e B1" required></label><button class="botao">${icone('mais')}Guardar atalho</button></form>` : '<p class="miudo suave">Você já tem 5 atalhos. Apague um para guardar outro.</p>'}</section>
    ${nada ? `<p class="recado">${icone('alerta')}<span>Nenhuma coleção marcada: a fila fica vazia até você marcar uma.</span></p>` : ''}
    <div class="colecoes-ingles">${caixas}</div>
    <section class="cartao"><h2>Como os novos entram</h2><p>${REGRA_NOVOS}</p>
      <p class="miudo suave">Trocar o filtro nunca muda um cartão: as revisões das coleções desmarcadas ficam esperando e voltam quando você marcar de novo. Os limites por coleção ficam em <a class="link" href="#/ingles/configurar">Ajustes do curso</a>.</p>
      <p><a class="botao principal" href="#/ingles/estudar">${icone('iniciar')}Estudar agora</a></p></section>${linkCreditos()}`;
}
const REGRA_NOVOS = 'O limite de novos por dia vale para tudo junto, e as coleções marcadas se revezam (vocabulário, slang, phrasal). Vocabulário e phrasal verbs começam no seu nível (do teste ou o escolhido; sem nível, do A1) e, no phrasal, seguem o Rank dentro do nível. O slang segue o Rank, do mais útil ao menos útil. Duas palavras novas com o mesmo termo não aparecem no mesmo dia (dá para desligar).';

/* ---------- Palavras que já sei ---------- */

// ptCurto (o significado curto) fica em js/ingles-teste.js.
function telaInglesSei() {
  const titulo = tituloIngles('Palavras que já sei', 'Fora da fila de novos e sem revisões. Qualquer uma pode voltar ao estudo, sem perder nada.');
  const col = COLECOES_INGLES.includes(UI.inglesSeiCol) ? UI.inglesSeiCol : 'vocab', grupos = gruposDaColecao(col);
  if (!Ingles.prontaColecao(col)) return titulo + Ingles.carregando();
  const nivel = grupos.includes(UI.inglesSeiNivel) ? UI.inglesSeiNivel : '', busca = semAcento(String(UI.inglesSeiBusca || '').trim().toLowerCase());
  const todas = DadosIngles.presumidasDoNivel('', col).map(id => DeckIngles.cartao(id)).filter(Boolean).sort((a, b) => a.ordem - b.ordem);
  const lista = todas.filter(c => (!nivel || c.nivel === nivel) && (!busca || semAcento(c.palavra.toLowerCase()).includes(busca) || semAcento(ptCurto(c).toLowerCase()).includes(busca)));
  const mostrar = lista.slice(0, UI.inglesSeiMais || 100), porNivel = Object.fromEntries(grupos.map(n => [n, todas.filter(c => c.nivel === n).length]));
  const origem = { b: 'botão Já sei', t: 'teste de nível', c: 'conferida' };
  return `${titulo}
    <section class="cartao ingles-sei">
      <div class="ingles-sei-filtros">
        <label class="campo"><span>Coleção</span><select data-mudou="inglesSeiCol">${COLECOES_INGLES.map(c => `<option value="${c}" ${c === col ? 'selected' : ''}>${NOMES_COLECAO[c]}</option>`).join('')}</select></label>
        <label class="campo"><span>Procurar</span><input type="search" data-digitou="inglesSeiBusca" value="${esc(UI.inglesSeiBusca || '')}" autocomplete="off" placeholder="palavra ou significado"></label>
        <label class="campo"><span>${col === 'slang' ? 'Tier' : 'Nível'}</span><select data-mudou="inglesSeiNivel"><option value="">Todos (${decimal(todas.length, 0)})</option>${grupos.map(n => `<option value="${n}" ${n === nivel ? 'selected' : ''}>${n} (${decimal(porNivel[n], 0)})</option>`).join('')}</select></label>
      </div>
      ${nivel && porNivel[nivel] ? `<p><button class="botao" data-acao="inglesDevolverNivel" data-id="${col}|${nivel}">${icone('desfazer')}Devolver todas do ${nivel} ao estudo</button></p>` : ''}
      ${!todas.length ? '<p class="suave">Nenhuma palavra marcada ainda. Na tela de estudo, o botão "Já sei" aparece nas palavras novas.</p>'
        : !lista.length ? '<p class="suave">Nada encontrado com esse filtro.</p>'
        : `<ul class="ingles-sei-lista">${mostrar.map(c => { const x = DadosIngles.registro(c.id); return `<li><span><b lang="en">${textoDoDeck(c.palavra)}</b> <span class="selo-nivel">${c.nivel}</span><small>${textoDoDeck(c.classe)} · ${textoDoDeck(ptCurto(c))}${x?.sabe ? ` · ${origem[x.sabe]}` : ''}</small></span><button class="botao pequeno" data-acao="inglesDevolver" data-id="${esc(c.id)}">Estudar esta</button></li>`; }).join('')}</ul>
          ${lista.length > mostrar.length ? `<p><button class="botao" data-acao="inglesSeiMais">Mostrar mais (${decimal(lista.length - mostrar.length, 0)})</button></p>` : ''}`}
    </section>${linkCreditos()}`;
}

/* ---------- Teste de nível ---------- */

// O teste em andamento (só na memória: sair e voltar continua de onde parou; recarregar a página começa de novo).
const SessaoTeste = { e: null, fim: null, limpar() { this.e = null; this.fim = null; } };
const cinco = x => Math.round(x * 20) * 5;   // porcentagem de 5 em 5: sem falsa precisão
const FRASES_NIVEL = {
  A1: 'Você está no começo, e as palavras mais usadas vão render muito. Um passo de cada vez.',
  A2: 'Você já tem uma boa base. Agora é ampliar com as palavras do dia a dia.',
  B1: 'Você já se vira bem. O B1 e o B2 trazem as palavras que faltam para ler com folga.',
  B2: 'Seu vocabulário já é amplo. O curso ajuda a fechar os buracos que sobraram.',
};
// A frase de exemplo com a palavra marcada (o texto vem escapado).
function fraseComPalavra(frase, palavra) {
  const html = textoDoDeck(frase), alvo = esc(palavra).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return html.replace(new RegExp(`\\b(${alvo})\\b`, 'i'), '<mark>$1</mark>');
}
const topoTeste = (conteudo = '<span class="espaco"></span>', sair = 'Sair do teste') => `<header class="estudo-topo"><a class="botao-icone" href="#/ingles/hoje" aria-label="${sair}">${icone('voltar')}</a>${conteudo}</header>`;
function telaInglesTeste() {
  if (!Ingles.prontoTodos()) return topoTeste() + Ingles.carregando();
  if (SessaoTeste.fim) return topoTeste('<span class="espaco"></span>', 'Voltar ao Inglês') + resultadoTeste(SessaoTeste.fim);
  if (!SessaoTeste.e) return topoTeste('<span class="espaco"></span>', 'Voltar ao Inglês') + introTeste();
  const e = SessaoTeste.e, p = e.atual;
  return `${topoTeste(`<div class="teste-progresso"><span>Pergunta ${e.respostas.length + 1}</span>${barra(e.respostas.length / TESTE_NIVEL.maximo * 100, 'Progresso do teste')}</div>`)}
    <article class="cartao-ingles paleta-ingles card-shell teste-cartao" aria-live="polite">
      <div class="card-head"><span class="mode-badge mode-teste">TESTE DE NÍVEL</span></div>
      <div class="question-area"><h2 class="front-word" lang="en">${esc(p.palavra)}</h2>
        <p class="context-sentence" lang="en">${fraseComPalavra(p.frase, p.palavra)}</p>
        <p class="prompt">O que <strong lang="en">${esc(p.palavra)}</strong> significa nesta frase?</p></div>
    </article>
    <div class="teste-opcoes paleta-ingles" role="group" aria-label="Escolha o significado">
      ${p.opcoes.map((o, i) => `<button class="teste-opcao" data-acao="testeResponder" data-id="${i}"><kbd>${i + 1}</kbd><span>${textoDoDeck(o)}</span></button>`).join('')}
      <button class="teste-opcao teste-nao-sei" data-acao="testeResponder" data-id="-1"><kbd>N</kbd><span>Não sei</span></button>
    </div>
    <p class="miudo suave teste-dica">Sem cronômetro. "Não sei" é uma resposta válida. Teclas: 1 a 4 e N.</p>`;
}
function introTeste() {
  const u = DadosIngles.ultimoTeste();
  return `<section class="cartao-ingles paleta-ingles card-shell teste-intro">
      <div class="card-head"><span class="mode-badge mode-teste">TESTE DE NÍVEL</span></div>
      <h1>Descubra seu nível (3 min)</h1>
      <p>Você vê uma palavra em inglês dentro de uma frase e escolhe o significado. São de 24 a 36 perguntas, sem cronômetro.</p>
      <p>Não sabe? Toque em "Não sei": conta como errada, sem problema nenhum. O teste não dá XP, não conta como dia de estudo e só você vê o resultado.</p>
      <div class="acoes"><button class="botao principal grande" data-acao="testeComecar">${icone('iniciar')}Começar o teste</button><a class="botao" href="#/ingles/hoje">Agora não</a></div>
      ${u ? `<p class="miudo suave">Último teste: ${dataCurta(chaveDia(new Date(u.em)))}, nível ${u.nivel}. Refazer não apaga o histórico nem as palavras já marcadas.</p>` : ''}
    </section>`;
}
function resultadoTeste(r) {
  const i = NIVEIS_INGLES.indexOf(r.nivel), estimados = TesteNivel.estimadosDe(r), lista = n => n.length > 1 ? `${n.slice(0, -1).join(', ')} e ${n.at(-1)}` : n[0];
  const marcar = (r.certos || []).filter(id => { const x = DadosIngles.registro(id); return !x?.r && !x?.p && x?.s !== 'conhecido' && x?.s !== 'suspenso'; }).length;
  const linhas = NIVEIS_INGLES.map((n, k) => {
    const p = r.pct[n], f = r.faixa[n];
    const acima = NIVEIS_INGLES.slice(k + 1).find(m => r.pct[m] !== null);
    if (p === null) return `<li><span class="selo-nivel">${n}</span><span class="suave">não testado${k < i && acima ? `: deve ser alto, como o ${acima}` : ''}</span></li>`;
    return `<li><span class="selo-nivel">${n}</span><span>cerca de <b>${cinco(p)}%</b> <small class="suave">(entre ${cinco(f[0])}% e ${cinco(f[1])}%)</small></span>${barra(p * 100, `Nível ${n}`)}</li>`;
  }).join('');
  return `<section class="cartao-ingles paleta-ingles card-shell teste-resultado" aria-live="polite">
      <div class="card-head"><span class="mode-badge mode-teste">RESULTADO</span></div>
      <p class="prompt">Seu nível estimado de vocabulário</p>
      <p class="front-word teste-nivel">${r.nivel}</p>
      <p class="teste-frase">${FRASES_NIVEL[r.nivel]}</p>
      <ul class="teste-niveis">${linhas}</ul>
      <p>Você provavelmente já sabe cerca de <b>${decimal(r.palavras, 0)}</b> dos ${decimal(DeckIngles.indice?.total || 5200, 0)} cartões do deck (cada cartão é um sentido de uma palavra).</p>
      <p class="miudo suave">É uma estimativa feita com ${plural(r.perguntas, 'pergunta', 'perguntas')}: mede vocabulário, não conversação nem gramática.</p>
    </section>
    <section class="cartao teste-escolhas"><h2>Como você quer começar?</h2>
      <div class="teste-escolha recomendada"><h3>Começar pelo meu nível <span class="etiqueta">recomendado</span></h3>
        <p>${marcar ? `${plural(marcar, 'palavra que você acertou vai', 'palavras que você acertou vão')} para "Já sei"` : 'Nada do teste vai para "Já sei"'}${estimados.length ? `, o ${lista(estimados)} fica${estimados.length > 1 ? 'm' : ''} como conhecido${estimados.length > 1 ? 's' : ''} por estimativa (com uma conferência opcional de até 20 palavras por dia)` : ''} e os novos começam no ${r.nivel}.</p>
        <button class="botao principal" data-acao="testeAplicar" data-id="meu">Começar no ${r.nivel}</button></div>
      <div class="teste-escolha"><h3>Começar do A1 de qualquer jeito</h3><p>Nada é marcado. Os novos seguem a ordem do deck, das palavras mais usadas para as menos usadas.</p>
        <label class="liga"><span>Terminar cada nível antes do próximo<small>Opcional: estuda o A1 inteiro antes do A2.</small></span><input type="checkbox" role="switch" id="teste-por-nivel" ${DadosIngles.config().ordem === 'nivel' ? 'checked' : ''}></label>
        <button class="botao" data-acao="testeAplicar" data-id="a1">Começar do A1</button></div>
      <div class="teste-escolha"><h3>Escolher o nível na mão</h3><p>Os novos começam no nível que você escolher, e os níveis abaixo dele ficam como conhecidos por estimativa, com a mesma conferência opcional.</p>
        <label class="campo"><span>Nível inicial</span><select id="teste-nivel-mao">${NIVEIS_INGLES.map(n => `<option ${n === r.nivel ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <button class="botao" data-acao="testeAplicar" data-id="mao">Começar neste nível</button></div>
      <p class="miudo suave">Nenhuma opção apaga nada. Dá para desfazer em Ajustes do curso.</p>
    </section>`;
}

/* ---------- Conferir o que já sei ---------- */

const SessaoConferir = { id: null, revelado: false };
function telaInglesConferir() {
  if (!Ingles.prontoTodos()) return topoTeste('<span class="espaco"></span>', 'Voltar ao Inglês') + Ingles.carregando();
  const nv = DadosIngles.dados().nivel, feitas = DadosIngles.conferirDeHoje();
  const topo = topoTeste(`<p class="estudo-contadores conferir-contador">${feitas} de 20 hoje</p><span class="espaco"></span>`, 'Voltar ao Inglês');
  const atual = SessaoConferir.id && DeckIngles.cartao(SessaoConferir.id);
  if (!atual || !DadosIngles.estimada(atual)) { const c = DadosIngles.proximoConferir(); Object.assign(SessaoConferir, { id: c?.id || null, revelado: false }); }
  if (!SessaoConferir.id) {
    const msg = !nv.estimados.length ? 'Nenhum nível está como conhecido por estimativa.' : DadosIngles.conferirRestam() ? 'Você conferiu todas as palavras dos níveis conhecidos por estimativa.' : 'Pronto por hoje: 20 palavras conferidas. Amanhã tem mais, se você quiser.';
    return `${topo}<section class="cartao ingles-espera">${icone('certo')}<div><h2>${msg}</h2><p><a class="botao" href="#/ingles/hoje">${icone('voltar')}Voltar ao Inglês</a></p></div></section>`;
  }
  const c = DeckIngles.cartao(SessaoConferir.id), rev = SessaoConferir.revelado;
  const frente = `<div class="ci-frente">${cabecaCartao('r')}<div class="question-area"><h2 class="front-word ci-palavra" lang="en">${textoDoDeck(c.palavra)}</h2>
      ${c.exemplo ? `<p class="context-sentence" lang="en">${textoDoDeck(c.exemplo)}</p>` : ''}<p class="prompt">Você sabe o que isso significa <strong>neste contexto</strong>?</p></div>${botaoOuvir('Ouvir a palavra e o exemplo', c.id)}</div>`;
  const base = rev ? `<div class="ci-duplo conferir-botoes"><button class="ci-nota nota-1" data-acao="conferirResponder" data-id="nao"><b>Não sabia</b><kbd>1</kbd></button><button class="ci-nota nota-3" data-acao="conferirResponder" data-id="sim"><b>Eu sabia</b><kbd>2</kbd></button></div>`
    : `<button class="ci-virar" data-acao="conferirVirar">Mostrar a resposta <kbd>Espaço</kbd></button>`;
  return `${topo}
    <article class="cartao-ingles paleta-ingles card-shell modo-r ${rev ? 'virado' : ''}" aria-live="polite">${rev ? versoHtml(c, null, 'r') : frente}</article>
    <div class="ci-base paleta-ingles">${base}<p class="ci-teclas">Conferência opcional: "Eu sabia" vai para "Já sei"; "Não sabia" entra no estudo, na frente da fila. Não dá XP.</p></div>`;
}

/* ---------- Ajustes do curso ---------- */

function telaInglesAjustes() {
  const c = DadosIngles.config(), campo = (id, nome, ajuda, controle) => `<label class="campo"><span>${nome}</span>${controle}<small class="suave">${ajuda}</small></label>`;
  const numero = (id, min, max, passo = 1) => `<input type="number" inputmode="numeric" data-mudou="ingles" data-id="${id}" min="${min}" max="${max}" step="${passo}" value="${c[id]}">`;
  const busca = (UI.inglesBusca || '').trim().toLowerCase(), achados = busca && DeckIngles.indice ? DeckIngles.ordenados().filter(x => x.palavra.toLowerCase().startsWith(busca) && DadosIngles.registro(x.id)).slice(0, 8) : [];
  return `${tituloIngles('Ajustes do curso', 'Valem só para o Inglês e só neste navegador.')}
    <div class="grade">
      <section class="cartao c6"><h2>Ritmo</h2>
        ${campo('retencao', 'Retenção desejada', 'Chance de lembrar na revisão. Mais alta = revisões mais frequentes. De 80% a 97%; o padrão é 90%.', `<select data-mudou="ingles" data-id="retencao">${[0.8, 0.85, 0.88, 0.9, 0.92, 0.94, 0.95, 0.97].map(v => `<option value="${v}" ${Math.abs(c.retencao - v) < 0.001 ? 'selected' : ''}>${decimal(v * 100, 0)}%${v === 0.9 ? ' (padrão)' : ''}</option>`).join('')}</select>`)}
        ${campo('novosDia', 'Cartões novos por dia', 'De 0 a 50. O padrão é 10.', numero('novosDia', 0, 50))}
        ${campo('revisoesDia', 'Revisões por dia', '0 = sem limite. O padrão é 100.', numero('revisoesDia', 0, 9999))}
        ${campo('intervaloMax', 'Intervalo máximo (dias)', 'O maior espaço entre duas revisões. O padrão é 365.', numero('intervaloMax', 7, 36500))}
        ${campo('metaDia', 'Meta do dia (cartões)', 'Responder isso conta como dia de estudo na sua sequência. O padrão é 10.', numero('metaDia', 5, 50))}
      </section>
      <section class="cartao c6"><h2>Ordem</h2>
        ${campo('ordem', 'Ordem dos novos', 'Frequência: as palavras mais usadas primeiro. Nível: termina o A1 antes do A2.', `<select data-mudou="ingles" data-id="ordem"><option value="frequencia" ${c.ordem === 'frequencia' ? 'selected' : ''}>Frequência (padrão)</option><option value="nivel" ${c.ordem === 'nivel' ? 'selected' : ''}>Por nível</option></select>`)}
        <label class="liga"><span>Lembrar dos cartões<small>Junto do lembrete do seu plano se-então, só com o site aberto: avisa quantos cartões há para hoje.</small></span><input type="checkbox" role="switch" data-mudou="ingles" data-id="lembrar" ${c.lembrar ? 'checked' : ''}></label>
      </section>
      ${secaoColecoesIngles()}
      ${secaoVozIngles(c)}
      ${secaoNivelIngles()}
      <section class="cartao c6"><h2>Palavras que já sei</h2><p class="suave">As palavras marcadas com "Já sei" ficam fora da fila de novos e sem revisões. Dá para devolver qualquer uma ao estudo.</p>
        <p><a class="botao" href="#/ingles/sei">${icone('certo')}Ver as palavras que já sei</a></p></section>
      <section class="cartao c6"><h2>Reiniciar um cartão</h2><p class="suave">O cartão volta a ser novo nos dois modos. As respostas antigas continuam nas estatísticas.</p>
        <label class="campo"><span>Procurar uma palavra que você já estudou</span><input type="search" id="ingles-busca" data-digitou="inglesBusca" value="${esc(UI.inglesBusca || '')}" lang="en" autocomplete="off"></label>
        ${busca ? achados.length ? `<ul class="ingles-achados">${achados.map(x => `<li><span><b lang="en">${textoDoDeck(x.palavra)}</b> <small>${textoDoDeck(x.classe)} · ${textoDoDeck(x.pt)}</small></span><button class="botao pequeno" data-acao="inglesReiniciar" data-id="${esc(x.id)}">Reiniciar</button></li>`).join('')}</ul>` : '<p class="miudo suave">Nenhuma palavra estudada começa assim.</p>' : ''}</section>
      ${cartaoCopiasIngles()}
      <section class="cartao c6 perigo"><h2>Apagar meu progresso de Inglês</h2><p class="suave">Apaga só os cartões e as respostas do Inglês. Antes, o site baixa uma cópia para você e guarda outra no navegador. Os outros cursos não mudam.</p>
        <button class="botao perigo" data-acao="inglesApagar">${icone('lixo')}Apagar meu progresso de Inglês</button></section>
    </div>${linkCreditos()}`;
}

// As coleções: o filtro (em "O que estudar"), o limite de novos de cada uma, a regra dos irmãos e o conteúdo vulgar.
function secaoColecoesIngles() {
  const cfg = DadosIngles.colecoes(), nomes = nomesMarcados();
  const limite = col => `<label class="campo em-linha"><span>${NOMES_COLECAO[col]}</span><input type="number" inputmode="numeric" min="0" max="50" placeholder="—" aria-label="Novos por dia de ${NOMES_COLECAO[col]} (vazio = sem limite próprio)" data-mudou="inglesColecaoAjuste" data-id="limite:${col}" value="${cfg.limites[col] ?? ''}"><span class="miudo suave">por dia</span></label>`;
  return `<section class="cartao c6 ingles-colecoes-ajustes"><h2>Coleções</h2>
      <p>${nomes.length ? `Estudando: <b>${esc(nomes.join(', '))}</b>.` : 'Nenhuma coleção marcada.'}</p>
      <p><a class="botao" href="#/ingles/colecoes">${icone('lista')}O que estudar</a></p>
      <h3>Novos por dia em cada coleção</h3>
      <p class="miudo suave">Opcional. O limite "Cartões novos por dia" vale para tudo junto; aqui, vazio = sem limite próprio.</p>
      ${COLECOES_INGLES.map(limite).join('')}
      <label class="liga"><span>Separar palavras irmãs<small>Duas palavras novas com o mesmo termo (dois sentidos de "pick up", ou "cool" no vocabulário e no slang) não aparecem no mesmo dia. As revisões nunca esperam por isso.</small></span><input type="checkbox" role="switch" data-mudou="inglesColecaoAjuste" data-id="irmaos" ${cfg.irmaos ? 'checked' : ''}></label>
      <label class="liga"><span>Esconder conteúdo vulgar e ofensivo<small>Tira da fila e das contagens as ${decimal(DeckIngles.infoColecao('slang')?.vulgares?.length || 86, 0)} expressões de slang marcadas como vulgares ou ofensivas. Nada é apagado: desligando, elas voltam como estavam.</small></span><input type="checkbox" role="switch" data-mudou="inglesColecaoAjuste" data-id="esconderVulgar" ${cfg.esconderVulgar ? 'checked' : ''}></label>
      <p class="miudo suave">${REGRA_NOVOS}</p>
    </section>`;
}
// Onde os novos começam, o teste de nível (refazer, desfazer) e o histórico.
function secaoNivelIngles() {
  const nv = DadosIngles.dados().nivel, lista = n => n.length > 1 ? `${n.slice(0, -1).join(', ')} e ${n.at(-1)}` : n[0];
  const regra = nv.inicial
    ? `Os novos seguem a ordem do deck (as palavras mais usadas primeiro), começando no <b>${nv.inicial}</b>. Depois vêm os níveis abaixo que não ficaram como conhecidos e, por fim, os de cima.${nv.estimados.length ? ` O ${lista(nv.estimados)} fica${nv.estimados.length > 1 ? 'm' : ''} como conhecido${nv.estimados.length > 1 ? 's' : ''} por estimativa: só aparece${nv.estimados.length > 1 ? 'm' : ''} em "Conferir o que já sei".` : ''} Palavras devolvidas ao estudo vêm na frente.`
    : 'Os novos seguem a ordem do deck: as palavras mais usadas primeiro, do A1 ao B2 (ou nível por nível, se você escolher "Por nível").';
  return `<section class="cartao c6 ingles-nivel-ajustes"><h2>Nível e teste</h2><p>${regra}</p>
      <div class="acoes"><a class="botao" href="#/ingles/teste" data-acao="testeNovo">${icone('alvo')}${nv.testes.length ? 'Refazer o teste de nível' : 'Fazer o teste de nível'}</a>
        ${nv.aplicado ? `<button class="botao" data-acao="testeDesfazer">${icone('desfazer')}Desfazer a configuração do teste</button>` : ''}</div>
      ${nv.testes.length ? `<h3>Testes feitos</h3><ul class="ingles-testes">${nv.testes.slice(-5).reverse().map(x => `<li><span>${dataCurta(chaveDia(new Date(x.em)))}</span><b class="selo-nivel">${x.nivel}</b><small class="suave">${plural(x.perguntas, 'pergunta', 'perguntas')}</small></li>`).join('')}</ul><p class="miudo suave">Só você vê. O teste não vai ao perfil nem ao rank. No currículo, o nível aparece só como sugestão, se você quiser usar.</p>` : ''}
    </section>`;
}

// A voz: a lista real de vozes em inglês do aparelho, a velocidade e a leitura automática.
function secaoVozIngles(c) {
  const p = Voz.prefs(), melhor = Voz.vozes[0], escolhida = Voz.vozes.some(v => v.name === p.nome) ? p.nome : '';
  const liga = (id, nome, ajuda, ligado) => `<label class="liga"><span>${nome}<small>${ajuda}</small></span><input type="checkbox" role="switch" data-mudou="ingles" data-id="${id}" ${ligado ? 'checked' : ''}></label>`;
  const ajudaVoz = Voz.vozes.length ? 'A automática é a mais natural que este aparelho tem. As marcadas como "natural" soam melhor.'
    : !Voz.api() ? 'Este navegador não tem a função de voz. O botão de ouvir avisa quando não há voz.'
    : Voz.procurou ? 'Nenhuma voz em inglês apareceu neste navegador. O botão de ouvir continua lá e tenta a voz padrão.' : 'Procurando as vozes deste navegador...';
  const opcoes = `<option value="">Automática (recomendada)${melhor ? `: ${esc(melhor.name)}` : ''}</option>`
    + Voz.vozes.map(v => `<option value="${esc(v.name)}" ${v.name === escolhida ? 'selected' : ''}>${esc(v.name)} (${esc(String(v.lang).replace('_', '-'))})${Voz.natural(v) ? ' · natural' : ''}</option>`).join('');
  const velocidades = VELOCIDADES_VOZ.map(v => `<option value="${v}" ${v === p.velocidade ? 'selected' : ''}>${decimal(v, 2)}x${v === VELOCIDADE_PADRAO ? ' (padrão)' : ''}</option>`).join('');
  return `<section class="cartao c6 ingles-voz"><h2>Voz</h2>
      <label class="campo"><span>Voz</span><select data-mudou="vozIngles" data-id="nome">${opcoes}</select><small class="suave">${ajudaVoz}</small></label>
      <label class="campo"><span>Velocidade</span><select data-mudou="vozIngles" data-id="velocidade">${velocidades}</select></label>
      <p><button type="button" class="botao" data-acao="inglesTestarVoz">${SVG_OUVIR}Testar voz</button></p>
      <p class="miudo suave">As vozes vêm do seu navegador. As mais naturais estão no Microsoft Edge (vozes Natural), no Google Chrome, no Android e no iPhone. A voz e a velocidade valem só neste aparelho.</p>
      ${liga('semVoz', 'Voz desligada', 'Não lê nada sozinho. O botão de ouvir continua funcionando.', c.semVoz)}
      ${c.semVoz ? '' : `${liga('lerFrente', 'Ler a frase ao mostrar o cartão', 'Reconhecimento: lê a palavra e a frase de exemplo.', c.lerFrente)}
      ${liga('lerVerso', 'Ler a resposta ao virar', 'Reconhecimento: lê a palavra e depois a frase de exemplo.', c.lerVerso)}
      ${liga('lerProducao', 'Ler a frase completa na produção', 'Depois de conferir. A frente nunca é lida, para não entregar a resposta.', c.lerProducao)}`}
    </section>`;
}

/* ---------- Créditos do deck ---------- */

function telaInglesCreditos() {
  const v = DeckIngles.indice?.versao;
  if (!DeckIngles.colecoes) DeckIngles.abrirColecoes().then(() => { if (rota().aba === 'creditos') desenhar(); }).catch(() => {});
  return `${tituloIngles('Créditos do deck', 'De onde vêm as palavras do curso de Inglês.')}
    <section class="cartao creditos-deck">
      <p>Cartões criados por Ryan. A seleção de palavras e os níveis se baseiam em listas públicas de vocabulário, entre elas a New General Service List (NGSL, de Browne, Culligan e Phillips, licenciada em CC BY-SA 4.0) e as listas Oxford 3000/5000 (© Oxford University Press).</p>
      <p>O conteúdo do deck é compartilhado sob a licença Creative Commons Atribuição-CompartilhaIgual 4.0 Internacional (CC BY-SA 4.0): <a class="link" href="https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br" target="_blank" rel="noopener noreferrer">ler a licença${icone('externo')}</a>.</p>
      <p class="suave">Você pode copiar e adaptar o deck, desde que dê os créditos e compartilhe pela mesma licença. O seu progresso nos cartões não faz parte do deck: ele fica só no seu navegador.</p>
      <p class="miudo suave">${v ? `Versão do deck: ${v}. ` : ''}${DeckIngles.indice ? `${decimal(DeckIngles.indice.total, 0)} cartões, ${decimal(DeckIngles.indice.palavras, 0)} palavras.` : ''}</p>
      <h2>Slang e Phrasal verbs</h2>
      <p>As coleções Slang (${decimal(DeckIngles.totalColecao('slang') || 720, 0)} expressões) e Phrasal verbs (${decimal(DeckIngles.totalColecao('phrasal') || 360, 0)} cartões) são conteúdo próprio do Constante. A licença CC BY-SA 4.0 acima vale só para o vocabulário.</p>
      <p class="miudo suave">${['slang', 'phrasal'].map(c => DeckIngles.infoColecao(c)).filter(Boolean).map(i => `${esc(i.nome)}: versão ${i.versao}`).join(' · ')}</p>
      <p><a class="botao" href="#/ingles/hoje">${icone('voltar')}Voltar ao Inglês</a></p>
    </section>`;
}

// "Ver o cartão" no Caderno de erros: o verso numa janela, sem contar como revisão.
async function abrirCartaoIngles(id) {
  try { await DeckIngles.abrir(); const col = colecaoDoId(id); if (!DeckIngles.cartao(id)) await (col === 'vocab' ? Promise.all(NIVEIS_INGLES.map(n => DeckIngles.carregarNivel(n))) : DeckIngles.carregarColecao(col)); } catch { return Interface.aviso('Não consegui abrir o deck agora. Confira a internet.', 'alerta'); }
  const c = DeckIngles.cartao(id);
  if (!c) return Interface.aviso('Este cartão saiu do deck.');
  Interface.janela(`<div class="cartao-ingles paleta-ingles card-shell virado janela-cartao">${versoHtml(c, DadosIngles.registro(id), 'r')}</div><div class="acoes fim"><button class="botao" data-acao="fecharJanela">Fechar</button></div>`, { classe: 'larga' });
}

const TELAS_INGLES = { colecoes: telaInglesColecoes, hoje: telaInglesHoje, estudar: telaInglesEstudar, estatisticas: telaInglesEstatisticas, configurar: telaInglesAjustes, creditos: telaInglesCreditos, sei: telaInglesSei, teste: telaInglesTeste, conferir: telaInglesConferir };

/* ---------- card do Início e atalho no menu ---------- */

function cartaoCursoIngles() {
  const c = CursoIngles, t = DadosIngles.contar('vocab'), total = DeckIngles.indice?.total || 5200, hoje = DadosIngles.vencendoSemDeck();
  return `<a class="curso-cartao ativo curso-cartoes" href="#/ingles" style="${coresDoCartao(c)}">
    <span class="curso-fundo" aria-hidden="true">${iconeCurso(c)}</span><span class="brilho" aria-hidden="true"></span>
    <span class="curso-icone" style="view-transition-name:icone-${c.id}">${iconeCurso(c)}</span>
    <h3>${esc(c.nome)}</h3><p>${esc(c.descricao)}</p>
    <div class="curso-base"><p class="curso-atual">${hoje.revisoes ? `Hoje: <b>${plural(hoje.revisoes, 'revisão', 'revisões')}</b>${hoje.vencidas ? `, ${hoje.vencidas} atrasada${hoje.vencidas === 1 ? '' : 's'}` : ''} e ${plural(hoje.novos, 'nova', 'novas')}` : `Hoje: <b>${plural(hoje.novos, 'palavra nova', 'palavras novas')}</b>`}</p>
      <div class="linha"><span>${decimal(t.aprendidas, 0)} de ${decimal(total, 0)} cartões</span><b>${porcento(t.aprendidas / total * 100)}</b></div>${barra(t.aprendidas / total * 100, 'Progresso em Inglês', 'viva')}</div>
  </a>`;
}

// As cópias automáticas do Inglês (antes de apagar, restaurar ou juntar com outro aparelho), com "Voltar para esta".
const MOTIVOS_COPIA_INGLES = { apagar: 'antes de apagar', restaurar: 'antes de restaurar', mesclar: 'antes de juntar com outro aparelho', 'formato-1': 'formato antigo, antes da atualização' };
function cartaoCopiasIngles() {
  const lista = DadosIngles.copias();
  if (!lista.length) return '';
  const data = ms => new Date(ms).toLocaleString('pt-BR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  return `<section class="cartao c6"><h2>Cópias do Inglês</h2><p class="suave">O site guarda as 3 últimas, neste navegador. Voltar para uma delas guarda antes uma cópia do progresso de agora.</p>
    <ul class="copias">${lista.map(c => `<li><span>${esc(data(c.quando))} <small class="suave">(${esc(MOTIVOS_COPIA_INGLES[c.motivo] || c.motivo)})</small></span><button class="botao pequeno" data-acao="inglesVoltarCopia" data-id="${esc(c.chave)}" aria-label="Voltar para a cópia de ${esc(data(c.quando))}">Voltar</button></li>`).join('')}</ul></section>`;
}

// Na tela Estatísticas geral (Todos os cursos): um resumo curto, só depois de começar.
function cartaoInglesNasEstatisticas() {
  const d = DadosIngles.dados();
  if (!d.revisoes.length) return '';
  const t = DadosIngles.contar(), hoje = DadosIngles.doDia(), dias = DadosIngles.dias().filter(x => x >= somarDias(chaveDia(), -29)).length;
  return `<section class="cartao c12 ingles-nas-estatisticas"><div class="titulo-secao"><h2>Inglês</h2><a class="link" href="#/ingles/estatisticas">Ver as estatísticas do curso</a></div>
    <dl class="quarteto"><div><dt>Cartões hoje</dt><dd>${decimal(hoje.respostas, 0)}</dd></div><div><dt>Palavras aprendidas</dt><dd>${decimal(t.aprendidas, 0)}</dd></div><div><dt>Dias com cartões (30 dias)</dt><dd>${decimal(dias, 0)}</dd></div><div><dt>Respostas desde o início</dt><dd>${decimal(d.revisoes.length, 0)}</dd></div></dl></section>`;
}
// Uma frase para o lembrete do plano (só se você ligou "Lembrar dos cartões" e há cartões hoje).
function lembreteDeCartoes() {
  if (!DadosIngles.config().lembrar || !DadosIngles.dados().revisoes.length) return '';
  const r = DadosIngles.vencendoSemDeck();
  return r.revisoes ? ` Inglês: ${plural(r.revisoes, 'cartão para revisar', 'cartões para revisar')}.` : '';
}

/* ---------- ações (botões com data-acao) ---------- */

const AcoesIngles = {
  inglesTentar() { DeckIngles.erro = ''; desenhar(); },
  inglesVirar() { if (!SessaoIngles.atual || SessaoIngles.revelado) return; SessaoIngles.revelado = true; desenhar(); $('.ci-nota.nota-3')?.focus({ preventScroll: true }); },
  inglesResponder(nota) {
    const a = SessaoIngles.atual;
    if (!a || !SessaoIngles.revelado) return;
    const r = DadosIngles.responder(a.id, a.modo, Number(nota), Date.now() - SessaoIngles.inicio);
    if (!r) return;
    if (a.modo === 'r' && !DadosIngles.desfazer.existia) SessaoIngles.feitos.novos++;
    SessaoIngles.feitos.respostas++;
    SessaoIngles.limpar();
    Progresso.verificar && Interface.comemorar(Progresso.verificar());   // meta do dia, sequência e conquistas
    desenhar();
    if (!SessaoIngles.atual && typeof Sincronia === 'object') Sincronia.inglesTerminou();   // acabou a fila: o backup na nuvem vai já
  },
  // "Já sei": só em cartão novo. Sai da fila sem FSRS e sem XP, e passa ao próximo. Dá para desfazer.
  inglesJaSei() {
    const a = SessaoIngles.atual, c = a && DeckIngles.cartao(a.id);
    if (!c || a.modo !== 'r') return;
    const copia = DadosIngles.jaSei(a.id);
    if (copia === null) return Interface.aviso('Este cartão já está em estudo. "Já sei" vale só para palavras novas.');
    SessaoIngles.limpar(); desenhar();
    Interface.aviso(`"${c.palavra}" foi para Palavras que já sei.`, 'certo', { acoes: [{ texto: 'Desfazer', fazer: () => { DadosIngles.voltarRegistro(a.id, copia); Object.assign(SessaoIngles, { atual: a, revelado: false, inicio: Date.now(), digitado: '', resultado: null }); desenhar(); } }] });
  },
  // "Estudar esta": a palavra volta a ser nova (sem perder nota nem histórico).
  inglesDevolver(id) { const c = DeckIngles.cartao(id); if (DadosIngles.devolver(id)) { desenhar(); Interface.aviso(`"${c?.palavra || id}" voltou para o estudo.`, 'certo'); } },
  async inglesDevolverNivel(valor) {
    const [col, nivel] = String(valor).includes('|') ? String(valor).split('|') : ['vocab', valor];
    const ids = DadosIngles.presumidasDoNivel(nivel, col);
    if (!ids.length) return Interface.aviso(`Nenhuma palavra do ${nivel} marcada como "já sei".`);
    if (!await Interface.confirmar(`Devolver ${plural(ids.length, 'palavra', 'palavras')} do ${nivel} ao estudo?`, 'Elas voltam a ser novas e entram na fila, na ordem do deck. Nada é apagado.', 'Devolver')) return;
    DadosIngles.devolver(ids); desenhar(); Interface.aviso(`${plural(ids.length, 'palavra voltou', 'palavras voltaram')} para o estudo.`, 'certo');
  },
  inglesDesfazer() {
    const u = DadosIngles.desfazerUltima();
    if (!u) return Interface.aviso('Não há resposta para desfazer.');
    Object.assign(SessaoIngles, { atual: { id: u.id, modo: u.modo }, revelado: true, inicio: Date.now(), resultado: null, digitado: '' });
    Progresso.verificar({ silencioso: true });
    desenhar();
    Interface.aviso('Resposta desfeita. Escolha de novo.', 'certo');
  },
  // Botão ou tecla V: repete a fala do lado que está na tela. Fora da sessão (janela do Caderno), lê a palavra e o exemplo.
  inglesOuvir(id) {
    const a = SessaoIngles.atual, naSessao = a && rota().aba === 'estudar' && (!id || id === a.id), c = DeckIngles.cartao(naSessao ? a.id : id);
    if (c) Voz.falar(naSessao ? Voz.textos(c, a.modo, SessaoIngles.revelado) : Voz.textos(c, 'r', true));
  },
  inglesTestarVoz() { Voz.falar(['Hello! This is how I sound.', 'I go to school by bus.']); },
  inglesSuspender() {
    const a = SessaoIngles.atual; if (!a) return;
    const copia = JSON.parse(JSON.stringify(DadosIngles.registro(a.id) || null));
    DadosIngles.mudarSituacao(a.id, 'suspenso'); SessaoIngles.limpar(); desenhar();
    Interface.aviso('Cartão suspenso. Ele não aparece mais até você reativar.', 'certo', { acoes: [{ texto: 'Desfazer', fazer: () => { const d = DadosIngles.dados(); if (copia) d.cartoes[a.id] = copia; else delete d.cartoes[a.id]; DadosIngles.salvar(); Object.assign(SessaoIngles, { atual: a, revelado: true, inicio: Date.now() }); desenhar(); } }] });
  },
  inglesAdiar() { const a = SessaoIngles.atual; if (!a) return; DadosIngles.adiar(a.id); SessaoIngles.limpar(); desenhar(); Interface.aviso('Adiado para amanhã.', 'certo'); },
  inglesAnotar() {
    const a = SessaoIngles.atual, c = a && DeckIngles.cartao(a.id); if (!c) return;
    Interface.janela(`<form id="form-nota-ingles"><h2>Nota sobre <span lang="en">${textoDoDeck(c.palavra)}</span></h2><label class="campo"><span>Só você vê. Até 300 letras.</span><textarea name="nota" maxlength="300" rows="4">${esc(DadosIngles.registro(a.id)?.nota || '')}</textarea></label><div class="acoes"><button class="botao">Guardar</button><button class="botao" type="button" data-acao="fecharJanela">Cancelar</button></div></form>`);
    $('#form-nota-ingles textarea')?.focus();
  },
  inglesDificil() {
    const a = SessaoIngles.atual, c = a && DeckIngles.cartao(a.id); if (!c) return;
    DadosIngles.marcarDificil(a.id);
    Caderno.anotar(`ingles|c|${a.id}`, 'anotado');
    desenhar();
    Interface.aviso(`"${c.palavra}" foi para o seu Caderno de erros.`, 'certo');
  },
  // Teste de nível
  inglesSemTeste() { DadosIngles.verConvite(); desenhar(); },
  testeNovo() { SessaoTeste.limpar(); },
  testeComecar() { SessaoTeste.fim = null; SessaoTeste.e = TesteNivel.novo(DeckIngles.ordenados()); DadosIngles.verConvite(); desenhar(); },
  testeResponder(i) {
    const e = SessaoTeste.e; if (!e?.atual) return;
    TesteNivel.responder(e, Number(i));
    if (!e.atual) { const r = TesteNivel.registro(e); DadosIngles.guardarTeste(r); SessaoTeste.fim = r; SessaoTeste.e = null; }
    document.activeElement?.blur?.(); desenhar();
    if (SessaoTeste.fim) scrollTo(0, 0);
  },
  async testeAplicar(opcao) {
    const r = SessaoTeste.fim || DadosIngles.ultimoTeste(); if (!r) return;
    // Refazer o teste: as palavras marcadas por testes anteriores ficam, a não ser que a pessoa peça para devolver.
    const anteriores = Object.entries(DadosIngles.dados().cartoes).filter(([id, x]) => x.s === 'conhecido' && x.sabe === 't' && !(r.certos || []).includes(id)).map(([id]) => id);
    const devolver = anteriores.length && await Interface.confirmar(`Devolver ao estudo ${plural(anteriores.length, 'palavra marcada', 'palavras marcadas')} no teste anterior?`, 'Elas estão em "Já sei". Se você cancelar, elas continuam lá: nada muda.', 'Devolver ao estudo') ? anteriores : [];
    const extra = opcao === 'a1' ? { ordemPorNivel: Boolean($('#teste-por-nivel')?.checked) } : opcao === 'mao' ? { nivel: $('#teste-nivel-mao')?.value } : {};
    const feito = await DadosIngles.aplicarTeste(opcao, { registro: r, devolver, ...extra });
    if (!feito) return;
    SessaoTeste.limpar(); SessaoIngles.limpar();
    location.hash = '#/ingles/hoje'; desenhar();
    Interface.aviso(opcao === 'a1' ? 'Pronto: os novos começam do A1.' : `Pronto: os novos começam no ${feito.inicial}.${feito.marcadas ? ` ${plural(feito.marcadas, 'palavra foi', 'palavras foram')} para "Já sei".` : ''}`, 'certo', { tempo: 7000 });
  },
  async testeDesfazer() {
    if (!await Interface.confirmar('Desfazer a configuração do teste?', 'Os novos voltam à ordem de antes e as palavras marcadas pelo teste voltam a ser novas. Palavras que você já estudou ficam como estão. Uma cópia é guardada antes.', 'Desfazer')) return;
    const r = await DadosIngles.desfazerTeste(); SessaoIngles.limpar(); desenhar();
    if (r) Interface.aviso('Configuração do teste desfeita.', 'certo');
  },
  // Conferir o que já sei
  conferirVirar() { if (SessaoConferir.id) { SessaoConferir.revelado = true; desenhar(); $('.conferir-botoes .nota-3')?.focus({ preventScroll: true }); } },
  conferirResponder(resp) {
    if (!SessaoConferir.id || !SessaoConferir.revelado) return;
    DadosIngles.conferir(SessaoConferir.id, resp === 'sim');
    Object.assign(SessaoConferir, { id: null, revelado: false }); desenhar();
  },
  // Atalhos do filtro: os 4 fixos e os da pessoa (meu:0 ... meu:4).
  inglesAtalho(id) {
    const meu = String(id).startsWith('meu:') ? DadosIngles.colecoes().atalhos[Number(String(id).slice(4))] : null;
    DadosIngles.mudarFiltro(meu ? meu.filtro : filtroDoAtalho(id)); SessaoIngles.limpar(); desenhar();
  },
  async inglesAtalhoApagar(i) {
    const a = DadosIngles.colecoes().atalhos[Number(i)]; if (!a) return;
    if (!await Interface.confirmar(`Apagar o atalho "${a.nome}"?`, 'Só o atalho sai. O filtro de agora e os cartões não mudam.', 'Apagar')) return;
    DadosIngles.apagarAtalho(Number(i)); desenhar();
  },
  inglesEstCol(col) { UI.inglesEstCol = col; desenhar(); },
  inglesSeiMais() { UI.inglesSeiMais = (UI.inglesSeiMais || 100) + 200; desenhar(); },
  inglesMais() { DadosIngles.estudarMais(10); SessaoIngles.limpar(); location.hash = '#/ingles/estudar'; desenhar(); },
  inglesReiniciar(id) {
    const c = DeckIngles.cartao(id); if (!c) return;
    Interface.confirmar(`Reiniciar "${c.palavra}"?`, 'O cartão volta a ser novo. As respostas antigas continuam nas estatísticas.', 'Reiniciar').then(ok => { if (!ok) return; DadosIngles.reiniciar(id); desenhar(); Interface.aviso('Cartão reiniciado.', 'certo'); });
  },
  async inglesVoltarCopia(chave) {
    if (!await Interface.confirmar('Voltar para esta cópia do Inglês?', 'O progresso de Inglês de agora fica guardado numa cópia nova. Os outros cursos não mudam.', 'Voltar')) return;
    try { await DadosIngles.voltarParaCopia(chave); SessaoIngles.limpar(); trocarDados(() => {}, 'Pronto: o Inglês voltou para a cópia.'); } catch (erro) { Interface.aviso(`Não deu para voltar: ${erro.message} Nada mudou.`, 'alerta', { tempo: 9000 }); }
  },
  async inglesApagar() {
    if (!await Interface.confirmar('Apagar o progresso de Inglês?', 'Todos os cartões voltam a ser novos e as respostas saem das estatísticas. Os outros cursos não mudam.', 'Continuar')) return;
    if (!await Interface.confirmar('Tem certeza?', 'Vou baixar uma cópia antes de apagar. Isto não pode ser desfeito pelo site.', 'Apagar de vez')) return;
    baixarTexto(JSON.stringify({ app: 'constante-ingles', ...Pacote.empacotar(DadosIngles.dados()) }), `constante-ingles-antes-de-apagar-${chaveDia()}.json`);
    DadosIngles.apagarTudo(); SessaoIngles.limpar(); Progresso.verificar({ silencioso: true }); desenhar();
    Interface.aviso('Progresso de Inglês apagado. A cópia foi baixada.', 'certo');
  },
};

// Teclado na sessão de estudo. Devolve true quando a tecla foi usada aqui.
function teclaIngles(e) {
  const { curso, aba } = rota();
  if (ehCursoCartoes(curso) && aba === 'teste' && SessaoTeste.e?.atual && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const t = e.key.toLowerCase();
    if (/^[1-4]$/.test(t)) { e.preventDefault(); AcoesIngles.testeResponder(Number(t) - 1); return true; }
    if (t === 'n') { e.preventDefault(); AcoesIngles.testeResponder(-1); return true; }
    return false;
  }
  if (ehCursoCartoes(curso) && aba === 'conferir' && SessaoConferir.id && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const t = e.key.toLowerCase();
    if ((t === ' ' || t === 'enter') && !SessaoConferir.revelado && !e.target.closest?.('button, a, input, select')) { e.preventDefault(); AcoesIngles.conferirVirar(); return true; }
    if (SessaoConferir.revelado && (t === '1' || t === '2')) { e.preventDefault(); AcoesIngles.conferirResponder(t === '2' ? 'sim' : 'nao'); return true; }
    return ['1', '2'].includes(t);
  }
  if (!ehCursoCartoes(curso) || aba !== 'estudar' || !SessaoIngles.atual) return false;
  const t = e.key.toLowerCase();
  if ((t === ' ' || t === 'enter') && !SessaoIngles.revelado && SessaoIngles.atual.modo === 'r') { e.preventDefault(); AcoesIngles.inglesVirar(); return true; }
  if (/^[1-4]$/.test(t) && SessaoIngles.revelado) { e.preventDefault(); AcoesIngles.inglesResponder(t); return true; }
  if (t === 'z') { AcoesIngles.inglesDesfazer(); return true; }
  if (t === 'v') { AcoesIngles.inglesOuvir(); return true; }
  if (t === 'j' && SessaoIngles.atual.modo === 'r' && !DadosIngles.registro(SessaoIngles.atual.id)?.r) { AcoesIngles.inglesJaSei(); return true; }
  return ['1', '2', '3', '4', 'm', 's', 'n', 'p', 'j'].includes(t);   // na sessão, essas teclas não trocam de página
}

// Formulários do Inglês: conferir a lacuna e guardar a nota.
document.addEventListener('submit', e => {
  if (e.target.id === 'form-lacuna') {
    e.preventDefault();
    const a = SessaoIngles.atual, c = a && DeckIngles.cartao(a.id); if (!c) return;
    SessaoIngles.digitado = String(new FormData(e.target).get('resposta') || '').slice(0, 80);
    SessaoIngles.resultado = Lacuna.comparar(SessaoIngles.digitado, c);
    SessaoIngles.revelado = true;
    desenhar();
    $(`.ci-nota.nota-${Lacuna.sugestao[SessaoIngles.resultado.resultado]}`)?.focus({ preventScroll: true });
  } else if (e.target.id === 'form-atalho-ingles') {
    e.preventDefault();
    const nome = String(new FormData(e.target).get('nome') || '').trim();
    if (DadosIngles.salvarAtalho(nome)) { desenhar(); Interface.aviso(`Atalho "${nome}" guardado.`, 'certo'); }
    else Interface.aviso(nome ? 'Você já tem 5 atalhos. Apague um para guardar outro.' : 'Dê um nome ao atalho.');
  } else if (e.target.id === 'form-nota-ingles') {
    e.preventDefault();
    const a = SessaoIngles.atual; if (!a) return Interface.fechar();
    DadosIngles.anotar(a.id, new FormData(e.target).get('nota'));
    Interface.fechar(); desenhar();
  }
});
// Toque no cartão (fora dos botões) também vira.
document.addEventListener('click', e => {
  if (e.target.closest('.cartao-ingles.modo-r:not(.virado) .ci-frente') && !e.target.closest('button, a') && !getSelection()?.toString()) (ehCursoPlano(rota().curso) ? Acoes.cederjCardVirar : AcoesIngles.inglesVirar)();   // selecionar texto não vira
});
// Outra aba mudou o progresso de Inglês: recarrega daqui.
addEventListener('storage', e => { if (e.key === CHAVE_INGLES) { DadosIngles.carregar(); if (ehCursoCartoes(rota().curso) && !$('#janela').open) desenhar(); } });

// Campos dos ajustes do curso (data-mudou="ingles") e a busca de "Reiniciar um cartão".
// Saiu da tela de estudo: o que ficou para a nuvem vai já (durante o estudo, vai de 2 em 2 minutos).
addEventListener('hashchange', e => { if (/#\/ingles\/estudar/.test(e.oldURL) && !/#\/ingles\/estudar/.test(e.newURL)) { Voz.sair(); if (typeof Sincronia === 'object') Sincronia.inglesTerminou(); } });

const MudancasDoIngles = {
  ingles(valor, campo, el) { DadosIngles.mudarConfig(campo, el?.type === 'checkbox' ? el.checked : valor); SessaoIngles.limpar(); desenhar(); },
  vozIngles(valor, campo) { Voz.mudarPrefs(campo, valor); desenhar(); },   // voz e velocidade: só neste aparelho
  inglesSeiNivel(valor) { UI.inglesSeiNivel = valor; UI.inglesSeiMais = 0; desenhar(); },
  inglesSeiCol(valor) { UI.inglesSeiCol = valor; UI.inglesSeiNivel = ''; UI.inglesSeiMais = 0; desenhar(); },
  // "O que estudar": marcar ou desmarcar uma coleção (todos os grupos) ou um nível ou Tier. Nunca muda um cartão.
  inglesColecao(_, col, el) { const f = JSON.parse(JSON.stringify(DadosIngles.filtro())); f[col] = el?.checked ? [...gruposDaColecao(col)] : []; DadosIngles.mudarFiltro(f); SessaoIngles.limpar(); desenhar(); },
  inglesGrupo(_, id, el) { const [col, g] = String(id).split('|'), f = JSON.parse(JSON.stringify(DadosIngles.filtro())); f[col] = el?.checked ? [...new Set([...f[col], g])] : f[col].filter(x => x !== g); DadosIngles.mudarFiltro(f); SessaoIngles.limpar(); desenhar(); },
  inglesColecaoAjuste(valor, campo, el) { DadosIngles.mudarColecoes(campo, el?.type === 'checkbox' ? el.checked : valor); SessaoIngles.limpar(); desenhar(); },
};
const DigitacaoDoIngles = { inglesBusca(valor) { UI.inglesBusca = valor; desenhar(); }, inglesSeiBusca(valor) { UI.inglesSeiBusca = valor; UI.inglesSeiMais = 0; desenhar(); } };
