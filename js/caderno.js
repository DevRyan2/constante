/* =====================================================================
   CADERNO DE ERROS: o que ficou confuso e volta até ficar fácil
   ---------------------------------------------------------------------
   Quase tudo entra sozinho: "Estou travado", "Hoje foi difícil" e o
   mini-check ("Mais ou menos" e "Não entendi"). Também dá para tocar em
   "Anotar no caderno" em qualquer vídeo ou exercício. Escrever é opcional.

   Revisão: usa o mesmo cartão das revisões de vídeo (js/memoria.js). Volta
   em 2, 7 e 21 dias. "Já domino" avança; "Ainda erro" volta ao começo. Na
   terceira vez, vai para "Dominados". No máximo 3 do caderno por dia, e
   dentro do limite de revisões que já existe.

   XP: só ao dominar, pouco, até 3 por dia e uma vez por item. Não entra no
   XP do rank da semana. Nada do caderno vai para o perfil público.

   Questões do Cederj: entram sozinhas quando erradas, têm a fila delas (dentro do
   curso, sem gastar as 3 vagas do dia) e saem depois de 2 acertos em dias
   diferentes. Não dão XP aqui: a questão já deu o dela no curso. Questão de prova
   ('cederj|q|2023-2-q31') entra só como referência, quando a pessoa manda: o enunciado
   está no PDF, e ela sai pelo treino da prova (js/cederj-provas.js).

   Estado.dados.caderno:
     itens     -> [{ chave, dia, quando, motivo, vezes, erro, solucao, passo, proxima, n, dominadoEm }]
                  chave: 'curso|tipo|id'. tipo: v (vídeo), e (exercício), d (desafio prático), s (projeto da semana),
                  c (cartão de Inglês), q (questão do Cederj, que tem também acertos: os dias em que foi acertada)
                  n -> quantas revisões já teve (só cresce)
     feitas    -> o dia de cada revisão do caderno
     dominados -> { chave: dia } da primeira vez que dominou. Nunca sai: guarda o XP e as conquistas
   ===================================================================== */

const CADERNO = { passos: [2, 7, 21], porDia: 3, xp: 5, xpPorDia: 3, revisoesEmDia: 5 };
const MOTIVOS_CADERNO = { travado: 'Pediu uma ajudinha', dificil: 'Dia difícil', maisoumenos: 'Entendi mais ou menos', naoentendi: 'Ainda não entendi', anotado: 'Guardei para rever', errei: 'Errei a questão', naosei: 'Marquei "Não sei"', branco: 'Deixei em branco' };
const TIPOS_CADERNO = { q: ['capelo', 'Questão', 'Refazer a questão'], c: ['idioma', 'Cartão de Inglês', 'Ver o cartão'], v: ['play', 'Vídeo', 'Abrir a aula'], e: ['codigo', 'Exercício', 'Abrir o exercício'], d: ['ferramenta', 'Desafio prático', 'Abrir o desafio'], s: ['bandeira', 'Projeto da semana', 'Abrir o projeto'] };
// As conquistas do caderno são só suas: nunca vão para a nuvem pública nem para a ficha que os outros veem.
// Inglês: o seu ritmo de palavras fica só com você. Insígnias: as do Inglês só se você destacar (js/perfil-selos.js).
const conquistaPublica = id => String(id).startsWith(INSIGNIA_PREFIXO) ? Selos.publica(String(id).slice(INSIGNIA_PREFIXO.length)) : !/^(caderno|carreira|ingles|cederj|quimfis)-/.test(String(id));

const Caderno = {
  dados: () => Estado.dados.caderno,
  chaveDoVideo: v => `${v.dono}|v|${v.idDono}`,
  // O mesmo vídeo ou exercício em dois cursos é um item só, guardado no curso em que entrou primeiro (js/reuso.js).
  item: chave => Estado.dados.caderno.itens.find(i => Caderno.mesma(i.chave, chave)),
  mesma: (a, b) => a === b || Reuso.chaveCaderno(a) === Reuso.chaveCaderno(b),
  aberto(chave) { const i = this.item(chave); return i && !i.dominadoEm ? i : null; },
  // Os títulos do Cederj e do Química e Física vêm do conteúdo do curso, que só carrega quando precisa.
  buscarPlano(plano) { if (!plano.erro) plano.carregar().then(() => { if (rota().aba === 'caderno' && !$('dialog[open]')) desenhar(); }).catch(() => {}); },
  // O vídeo ou exercício de um item: { curso, tipo, id, x, titulo }. x vazio: saiu da lista do curso.
  achar(chave) {
    const [cursoId, tipo, ...resto] = chave.split('|'), id = resto.join('|');
    // Cartão de Inglês ('ingles|c|ENG-000123'): o nome vem do deck ou, sem ele carregado, do seu registro do cartão.
    if (cursoId === CursoIngles.id && tipo === 'c') { const c = DeckIngles.cartao(id), reg = DadosIngles.registro(id), palavra = c?.palavra || reg?.w; return { curso: CursoIngles, tipo, id, x: palavra && !DadosIngles.removido(id) ? { id, titulo: palavra } : null, titulo: palavra || 'Cartão que saiu do deck' }; }
    const { curso: doPlano, plano } = Planos.por[cursoId] || {};
    // Questão do Cederj ou do Química e Física ('cederj|q|m01-02'): o texto vem do conteúdo do curso, que só carrega quando precisa.
    if (plano && tipo === 'q') {
      if (!plano.pronto) { this.buscarPlano(plano); return { curso: doPlano, tipo, id, x: { id }, titulo: `Questão ${doPlano.doCurso}`, aula: '' }; }
      const daProva = doPlano.vestibular && questaoDeProva(id);
      if (daProva) return { curso: doPlano, tipo, id, x: daProva, titulo: nomeDaQuestao(daProva), aula: '', daProva };
      const q = plano.questoes[id];
      return { curso: doPlano, tipo, id, x: q || null, titulo: q?.enunciado || 'Questão que saiu do curso', aula: q ? plano.porAula[q.aula]?.titulo || plano.testes[q.teste]?.titulo || '' : '' };
    }
    // Vídeo ou mini-aula ('cederj|v|gis_eq1', 'cederj|v|m01').
    if (plano && tipo === 'v') {
      if (!plano.pronto) { this.buscarPlano(plano); return { curso: doPlano, tipo, id, x: { id }, titulo: `Aula ${doPlano.doCurso}` }; }
      const x = Cederj.itemDe(cursoId, id);
      return { curso: doPlano, tipo, id, x, titulo: x?.titulo || 'Aula que saiu do curso', rotulo: plano.porAula[id] ? 'Mini-aula' : '' };
    }
    const curso = Catalogo.cursos[cursoId];
    const x = !curso ? null : tipo === 'v' ? curso.porId[id] : Travado.achar(chave).x;
    return { curso, tipo, id, x: x || null, titulo: x?.titulo || 'Item que saiu do curso' };
  },

  /* ---------- guardar e tirar ---------- */

  // Um item por vídeo ou exercício. Se já estava dominado, volta a ficar em aberto.
  anotar(chave, motivo) {
    const hoje = chaveDia(), d = this.dados();
    let i = this.item(chave);
    if (i && !i.dominadoEm) {
      if (i.dia !== hoje) i.vezes++;
      Object.assign(i, { dia: hoje, quando: Date.now(), motivo: motivo === 'anotado' ? i.motivo : motivo });
    } else if (i) Object.assign(i, { dia: hoje, quando: Date.now(), motivo, vezes: i.vezes + 1, passo: 0, proxima: somarDias(hoje, CADERNO.passos[0]), dominadoEm: '' });
    else d.itens.push(i = { chave, dia: hoje, quando: Date.now(), motivo, vezes: 1, erro: '', solucao: '', passo: 0, proxima: somarDias(hoje, CADERNO.passos[0]), n: 0, dominadoEm: '' });
    Estado.salvar();
    this.redesenhar(chave);
    return i;
  },

  /* ---------- questões do Cederj e do Química e Física: a regra dos 2 dias ---------- */

  // curso: o id do curso da questão. Sem ele, o que está aberto (ou o Cederj, fora de um curso).
  ehQuestao: i => Planos.tem(i.chave.split('|')[0]) && i.chave.split('|')[1] === 'q',
  questaoAberta: (id, curso = Planos.id) => Estado.dados.caderno.itens.find(i => i.chave === `${curso}|q|${id}` && !i.dominadoEm) || null,
  // As que ainda não saíram: primeiro as que já dá para refazer hoje, das mais antigas para as mais novas.
  questoesAbertas(curso = Planos.id) { return this.dados().itens.filter(i => i.chave.startsWith(`${curso}|q|`) && !i.dominadoEm).sort((a, b) => a.proxima.localeCompare(b.proxima) || a.quando - b.quando); },
  questoesParaHoje(curso = Planos.id) { const hoje = chaveDia(); return this.questoesAbertas(curso).filter(i => i.proxima <= hoje && !(i.acertos || []).includes(hoje)); },
  errouQuestao(id, motivo, curso = Planos.id) {
    const i = this.anotar(`${curso}|q|${id}`, motivo);
    Object.assign(i, { acertos: [], passo: 0, proxima: somarDias(chaveDia(), 1) });   // errou de novo: a conta recomeça
    Estado.salvar();
  },
  acertouQuestao(id, curso = Planos.id) {
    const i = this.questaoAberta(id, curso), hoje = chaveDia();
    if (!i || (i.acertos ||= []).includes(hoje)) return;   // dois acertos no mesmo dia valem um
    i.acertos.push(hoje); i.n++; i.passo = i.acertos.length;
    if (i.acertos.length >= ACERTOS_CEDERJ) { i.dominadoEm = hoje; i.proxima = ''; this.dados().dominados[i.chave] ??= hoje; } else i.proxima = somarDias(hoje, 2);
    Estado.salvar();
  },

  // Só desfaz o que entrou sozinho hoje e ninguém mexeu.
  desfazer(chave, motivos) {
    const i = this.aberto(chave);
    if (i && motivos.includes(i.motivo) && i.dia === chaveDia() && i.vezes === 1 && !i.n && !i.erro && !i.solucao) this.tirar(chave);
  },
  tirar(chave) {
    const d = this.dados();
    d.itens = d.itens.filter(i => !this.mesma(i.chave, chave));
    Estado.salvar();
    this.redesenhar(chave);
  },
  // "Hoje foi difícil": guarda o vídeo em que você estava (parado no meio, ou o último da semana).
  diaDificil(curso = listaDeCursos().includes(rota().curso) ? rota().curso : cursoDaVez()) {
    const dia = Estado.dia();
    if (dia.dificil) return;
    dia.dificil = true;
    const recente = Estado.dados.historico.filter(h => h.curso === curso.id && h.quando > Date.now() - 7 * 864e5).at(-1);
    const v = videoDaVez(curso)?.video || (recente && Historico.achar(recente)?.video);
    if (!v || this.aberto(this.chaveDoVideo(v))) return;
    const chave = this.chaveDoVideo(v);
    this.anotar(chave, 'dificil');
    Interface.aviso(`Guardei "${v.titulo}" no seu Caderno de erros, para rever com calma outro dia.`, 'certo', { tempo: 7000, acoes: [{ texto: 'Não guardar', fazer: () => this.desfazer(chave, ['dificil']) }] });
  },
  diaNormal() {
    delete Estado.dia().dificil;
    this.dados().itens.filter(i => i.motivo === 'dificil').forEach(i => this.desfazer(i.chave, ['dificil']));
  },
  // id: 'erro:chave' ou 'solucao:chave'
  escrever(id, valor) {
    const corte = id.indexOf(':'), campo = id.slice(0, corte), i = this.item(id.slice(corte + 1));
    if (i && ['erro', 'solucao'].includes(campo)) i[campo] = valor.slice(0, 600);
  },

  /* ---------- revisão ---------- */

  // Os de hoje, no formato que as revisões usam. O que passa do limite fica para outro dia, em silêncio.
  paraHoje(hoje = chaveDia()) {
    const cabem = Math.max(0, CADERNO.porDia - this.revisoesDoDia(hoje));
    return this.dados().itens.filter(i => !i.dominadoEm && i.proxima <= hoje && !this.ehQuestao(i)).sort((a, b) => a.proxima.localeCompare(b.proxima))
      .map(i => ({ caderno: i, proxima: i.proxima, ...this.achar(i.chave) })).filter(r => r.x).slice(0, cabem);
  },
  esperando: () => Estado.dados.caderno.itens.filter(i => !i.dominadoEm && i.proxima <= chaveDia() && !Caderno.ehQuestao(i) && Caderno.achar(i.chave).x).length,
  revisoesDoDia: dia => Estado.dados.caderno.feitas.filter(d => d === dia).length,
  // Devolve { dominou, xp }.
  responder(i, domino) {
    const hoje = chaveDia(), d = this.dados();
    d.feitas.push(hoje);
    i.n++;
    i.passo = domino ? i.passo + 1 : 0;
    if (i.passo < CADERNO.passos.length) { i.proxima = somarDias(hoje, CADERNO.passos[i.passo]); return { dominou: false, xp: 0 }; }
    i.dominadoEm = hoje;
    i.proxima = '';
    const antes = this.xp();
    d.dominados[Reuso.chaveCaderno(i.chave)] ??= hoje;   // dominar de novo o mesmo item não soma outra vez
    return { dominou: true, xp: this.xp() - antes };
  },
  dominadosComXP() { return Object.entries(this.dados().dominados).filter(([chave]) => !this.ehQuestao({ chave })).map(([, dia]) => dia); },   // as questões do Cederj e do Química e Física já deram o XP delas
  xp() {
    const porDia = {};
    for (const dia of this.dominadosComXP()) porDia[dia] = (porDia[dia] || 0) + 1;
    return Object.values(porDia).reduce((t, n) => t + Math.min(n, CADERNO.xpPorDia), 0) * CADERNO.xp;
  },
  conquistas(c, unica) {
    const n = Object.keys(this.dados().dominados).length;
    return [
      c('caderno-1', 'Memória', 'Primeiro erro vencido', 'caderno', n, 1, 'item do caderno dominado'),
      c('caderno-10', 'Memória', '10 erros dominados', 'caderno', n, 10, 'itens do caderno dominados', 2),
      unica('caderno-em-dia', 'Memória', 'Caderno em dia', 'caderno', this.dados().feitas.length >= CADERNO.revisoesEmDia && !this.esperando(), `Fazer ${CADERNO.revisoesEmDia} revisões do caderno e não deixar nenhuma esperando`, 1),
    ];
  },

  // Confere o que vem de um arquivo importado.
  limpar(c) {
    const texto = t => typeof t === 'string' ? t.slice(0, 600) : '', dia = d => /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : '', inteiro = (n, max) => limitar(Math.floor(Number(n)) || 0, 0, max);
    const vistos = new Set();
    const itens = c.itens.filter(i => i && typeof i.chave === 'string' && /^[\w-]+\|[vedscq]\|.{1,200}$/.test(i.chave) && dia(i.dia) && !vistos.has(i.chave) && vistos.add(i.chave)).map(i => {
      const dominadoEm = dia(i.dominadoEm);
      return { chave: i.chave, dia: i.dia, quando: Number(i.quando) || dataDaChave(i.dia).getTime(), motivo: MOTIVOS_CADERNO[i.motivo] ? i.motivo : 'anotado', vezes: Math.max(1, inteiro(i.vezes, 9999)), erro: texto(i.erro), solucao: texto(i.solucao),
        passo: inteiro(i.passo, CADERNO.passos.length - (dominadoEm ? 0 : 1)), proxima: dominadoEm ? '' : dia(i.proxima) || chaveDia(), n: inteiro(i.n, 9999), dominadoEm, ...(Array.isArray(i.acertos) ? { acertos: [...new Set(i.acertos.filter(dia))].slice(0, ACERTOS_CEDERJ) } : {}) };
    });
    return { itens, feitas: c.feitas.filter(dia), dominados: Object.fromEntries(Object.entries(c.dominados).filter(([, d]) => dia(d))) };
  },

  /* ---------- "Anotar no caderno", em vídeos e exercícios ---------- */

  botao(chave) { return `<div class="no-caderno" data-caderno="${esc(chave)}">${this.conteudoBotao(chave)}</div>`; },
  conteudoBotao(chave) {
    const i = this.aberto(chave);
    if (!i) return `<button class="link" data-acao="anotarCaderno" data-id="${esc(chave)}">${icone('caderno')}Anotar no caderno</button>`;
    const campo = UI.notaCaderno && this.mesma(UI.notaCaderno, chave) ? `<label class="campo"><span>O que eu errei (opcional)</span><input type="text" maxlength="300" autocomplete="off" data-digitou="caderno" data-id="${esc(`erro:${chave}`)}" value="${esc(i.erro)}" placeholder="Uma linha já ajuda"></label>` : '';
    return `<p class="miudo">${icone('certo', 'ic-linha')}No seu caderno. ${campo ? '' : `<button class="link" data-acao="notaCaderno" data-id="${esc(chave)}">Escrever uma nota</button> · `}<button class="link" data-acao="irCaderno">Ver o caderno</button></p>${campo}`;
  },
  redesenhar(chave) {
    for (const el of $$('.no-caderno')) if (this.mesma(el.dataset.caderno, chave)) el.innerHTML = this.conteudoBotao(el.dataset.caderno);
  },

  /* ---------- abrir a aula ou o exercício ---------- */

  abrir(chave) {
    const { curso, tipo, id, x } = this.achar(chave);
    if (!x) return Interface.aviso('Este item saiu da lista do curso.');
    Interface.fechar();
    if (tipo === 'c') return abrirCartaoIngles(id);   // js/telas-ingles.js
    if (tipo === 'q') return irPara(`#/${curso.id}/${ehDeProva(id) ? 'treinoprova' : 'erros'}/${id}`);   // js/telas-cederj.js
    if (tipo === 'v' && ehCursoPlano(curso)) return irPara(Planos.com(curso.id, () => Cederj.linkDoItem(id)));
    if (tipo === 'v') {
      const link = linkAssistir(curso, x);
      if (link?.startsWith('#')) return irPara(link);
      if (link) return open(link, '_blank', 'noopener');
      return this.naTela(curso, 'aulas', () => Acoes.abrirVideo(x.id));
    }
    this.naTela(curso, 'exercicios', () => {
      const trava = Recomendador.bloqueio(curso, x);
      if (trava) return Interface.aviso(`${trava.texto}.`, 'alerta');
      if (tipo === 'e') return Acoes.abrirExercicio(id);
      if (tipo === 'd') return abrirDesafioPratico(curso, id);
      Interface.janela(`<h2>${esc(x.titulo)}</h2>${etiquetasExercicio(curso, x)}<div class="pratica">${corpoExercicio(curso, x, 'semana')}</div>`, { classe: 'larga' });
    });
  },
  // Vai para uma tela do curso e, com ela pronta, continua.
  naTela(curso, aba, fazer) {
    const alvo = `#/${curso.id}/${aba}`;
    if (location.hash === alvo) return fazer();
    addEventListener('hashchange', () => setTimeout(() => { if (location.hash === alvo) fazer(); }, 350), { once: true });
    location.hash = alvo;
  },
};

// Botões do caderno (entram em Acoes, no app.js).
const AcoesDoCaderno = {
  anotarCaderno(chave) { UI.notaCaderno = chave; Caderno.anotar(chave, 'anotado'); Interface.aviso('Guardado no caderno. Ele volta em 2 dias.', 'certo', { tempo: 3000 }); },
  notaCaderno(chave) { UI.notaCaderno = chave; Caderno.redesenhar(chave); $('.no-caderno input')?.focus(); },
  irCaderno() { Interface.fechar(); irPara('#/caderno'); },
  filtroCaderno(id) { UI.filtroCaderno = id; desenhar(); },
  cursoCaderno(id) { UI.cursoCaderno = id; desenhar(); },
  verCaderno(chave) { janelaCaderno(chave); },
  abrirDoCaderno(chave) { Caderno.abrir(chave); },
  async tirarCaderno(chave) {
    if (!await Interface.confirmar('Tirar do caderno?', 'Este item e as notas dele saem da lista. A aula, o XP e as conquistas continuam iguais.', 'Tirar')) return;
    Caderno.tirar(chave);
    desenhar();
  },
};

/* ---------- a tela ---------- */

function telaCaderno() {
  const nomeDe = id => Planos.por[id]?.curso.nome || Catalogo.cursos[id]?.nome;
  const todos = [...Caderno.dados().itens].sort((a, b) => b.quando - a.quando), filtro = UI.filtroCaderno === 'dominados' ? 'dominados' : 'abertos';
  const cursos = [...new Set(todos.map(i => i.chave.split('|')[0]))].filter(nomeDe), doCurso = cursos.includes(UI.cursoCaderno) ? UI.cursoCaderno : 'todos';
  const noCurso = todos.filter(i => doCurso === 'todos' || i.chave.startsWith(`${doCurso}|`)), abertos = noCurso.filter(i => !i.dominadoEm), dominados = noCurso.filter(i => i.dominadoEm);
  const lista = filtro === 'dominados' ? dominados : abertos, hoje = Progresso.revisoesDeHoje().filter(r => r.caderno).length;
  const grupo = (acao, rotulo, atual, itens) => `<div class="grupo" role="group" aria-label="${rotulo}">${itens.map(([id, nome]) => `<button data-acao="${acao}" data-id="${esc(id)}" aria-pressed="${atual === id}">${esc(nome)}</button>`).join('')}</div>`;
  const vazio = !todos.length ? ['Seu caderno está em branco', 'Quando algo ficar confuso, ele guarda para você sozinho: em "Estou travado", em "Hoje foi difícil" ou na pergunta depois do vídeo. Também dá para tocar em "Anotar no caderno".']
    : filtro === 'dominados' ? ['Os dominados aparecem aqui', 'Depois de três "Já domino", o item vem para cá.'] : ['Nada em aberto', 'Tudo em dia por aqui. Bom trabalho!'];
  return `<div class="titulo-tela"><div><h1>Caderno de erros</h1><p class="suave">O que ficou confuso volta em 2, 7 e 21 dias, até ficar fácil. Só você vê.</p></div>
      ${hoje ? `<button class="botao principal" data-acao="revisar">${icone('ideia')}Rever ${hoje === 1 ? '1 item' : `${hoje} itens`} hoje</button>` : ''}</div>
    ${todos.length ? `<div class="filtros-caderno">${grupo('filtroCaderno', 'Situação', filtro, [['abertos', `Em aberto (${abertos.length})`], ['dominados', `Dominados (${dominados.length})`]])}
      ${cursos.length > 1 ? grupo('cursoCaderno', 'Curso', doCurso, [['todos', 'Todos'], ...cursos.map(id => [id, nomeDe(id)])]) : ''}</div>` : ''}
    ${!apoio().revisoes && abertos.length ? `<p class="recado">${icone('ideia')}<span>As revisões estão desligadas em Ajustes > Avançado, então estes itens não voltam sozinhos.</span></p>` : ''}
    ${lista.length ? `<ul class="lista-caderno">${lista.map(i => {
      const { curso, tipo, titulo, aula } = Caderno.achar(i.chave);
      return `<li><button class="cartao" data-acao="verCaderno" data-id="${esc(i.chave)}"><span class="funcao-icone">${icone(i.dominadoEm ? 'certo' : TIPOS_CADERNO[tipo]?.[0] || 'nota')}</span><span><strong>${esc(titulo)}</strong>
        <small>${esc(tipo === 'q' ? `${curso.curto || curso.sigla}${aula ? `: ${aula}` : ''}` : curso?.nome || '')} · ${MOTIVOS_CADERNO[i.motivo]} · ${dataCurta(i.dia)}</small>${i.erro.trim() ? `<small class="nota-caderno">${esc(i.erro)}</small>` : ''}
        <small>${i.dominadoEm ? `Dominado em ${dataCurta(i.dominadoEm)}!` : quandoVolta(i)}</small></span></button></li>`;
    }).join('')}</ul>` : `<section class="cartao hist-vazio">${icone('caderno')}<h2>${vazio[0]}</h2><p class="suave">${vazio[1]}</p></section>`}`;
}
const quandoVolta = i => Caderno.ehQuestao(i) ? `Acertos em dias diferentes: ${(i.acertos || []).length} de ${ACERTOS_CEDERJ}. ${i.proxima <= chaveDia() ? 'Pronta para refazer.' : `Volta em ${dataCurta(i.proxima)}.`}` : `${i.passo ? `"Já domino": ${i.passo} de ${CADERNO.passos.length}. ` : ''}${i.proxima <= chaveDia() ? 'Pronto para rever.' : `Volta em ${dataCurta(i.proxima)}.`}`;

function janelaCaderno(chave) {
  const i = Caderno.item(chave);
  if (!i) return;
  const { curso, tipo, x, titulo, aula, rotulo, daProva } = Caderno.achar(chave), [, nomeTipo, abrir] = TIPOS_CADERNO[tipo] || ['', '', 'Abrir'], virar = tipo === 'q' && Planos.com(curso.id, () => botaoVirarCard(chave.split('|')[2]));
  const campo = (nome, rotulo, dica) => `<label class="campo"><span>${rotulo}</span><textarea rows="2" maxlength="600" data-digitou="caderno" data-id="${esc(`${nome}:${chave}`)}" placeholder="${dica}">${esc(i[nome])}</textarea></label>`;
  Interface.janela(`<div class="item-caderno"><div><p class="suave">${esc(tipo === 'q' ? `${curso.curto || curso.sigla}${aula ? `: ${aula}` : ''}` : curso?.nome || '')} · ${rotulo || nomeTipo}</p><h2>${esc(titulo)}</h2></div>
    <div class="etiquetas"><span class="etiqueta">${MOTIVOS_CADERNO[i.motivo]}</span><span class="etiqueta">${dataCurta(i.dia)}</span>${i.n ? `<span class="etiqueta">${plural(i.n, 'revisão', 'revisões')}</span>` : ''}</div>
    <p class="miudo">${i.dominadoEm ? `${icone('certo', 'ic-linha')}Dominado em ${dataCurta(i.dominadoEm)}!` : quandoVolta(i)}</p>
    ${virar ? `<p>${virar}</p>` : ''}
    ${daProva ? `${daProva.q.aulasParaRevisar.length ? `<p>Rever: ${linksDasAulas(daProva.q.aulasParaRevisar)}</p>` : ''}${i.dominadoEm ? '' : '<p class="miudo">Sai daqui quando você abrir o PDF de novo e acertar no treino, em 2 dias diferentes.</p>'}` : ''}
    ${campo('erro', 'O que eu errei (opcional)', 'Ex.: confundi a ordem dos passos')}${campo('solucao', 'Como eu resolvi (opcional)', 'Ex.: fiz um exemplo pequeno no papel')}
    <div class="acoes fim"><button class="link" data-acao="tirarCaderno" data-id="${esc(chave)}">Tirar do caderno</button>${x ? `<button class="botao principal" data-acao="abrirDoCaderno" data-id="${esc(chave)}">${icone('seta')}${abrir}</button>` : ''}</div></div>`, { classe: 'estreita', aoFechar: () => { Estado.salvar(); if (rota().aba === 'caderno') desenhar(); } });
}

/* ---------- dentro das revisões (telas-memoria.js) ---------- */

// Mostra um item do caderno na janela de revisão. seguir(respondeu): passa para o próximo.
function revisarDoCaderno(caixa, r, topo, seguir) {
  const i = r.caderno, nota = i.erro.trim(), solucao = i.solucao.trim();
  caixa.innerHTML = `<p class="suave">${topo}${esc(r.curso.nome)} · do seu caderno</p><h2>${esc(r.titulo)}</h2>
    <p>${r.tipo === 'c' ? `Lembra o que <b lang="en">${esc(r.x.titulo)}</b> significa e como se usa?` : r.tipo === 'v' ? 'Tente explicar a ideia com as suas palavras.' : 'Pense em como você faria hoje, passo a passo.'} Como está agora?</p>
    ${nota ? `<blockquote class="resumo-escrito">${esc(nota)}</blockquote>` : ''}
    ${solucao ? `<details class="revelar"><summary>${icone('ideia')}Como eu resolvi${icone('abrir', 'giro')}</summary><div><p>${esc(solucao)}</p></div></details>` : ''}
    <div class="acoes"><button class="botao principal" data-r="domino">${icone('certo')}Já domino</button><button class="botao" data-r="ainda">Ainda erro</button></div>
    <p class="miudo"><button class="link" data-r="abrir">${TIPOS_CADERNO[r.tipo][2]}</button> · <button class="link" data-r="tirar">Tirar do caderno</button></p>`;
  $$('[data-r]', caixa).forEach(b => {
    b.onclick = () => {
      const acao = b.dataset.r;
      if (acao === 'abrir') return Caderno.abrir(i.chave);
      if (acao === 'tirar') { Caderno.tirar(i.chave); return seguir(false); }
      const { dominou, xp } = Caderno.responder(i, acao === 'domino');
      Estado.salvar();
      Interface.aviso(dominou ? `Dominado!${xp ? ` +${xp} XP.` : ''} Você insistiu, e agora é seu.` : acao === 'domino' ? `Boa! Volta em ${dataCurta(i.proxima)}, só para confirmar.` : `Tudo bem. Volta em ${dataCurta(i.proxima)}, com calma.`, 'certo', { tempo: 4000 });
      seguir(true);
    };
  });
  $('[data-r="domino"]', caixa).focus();
}
