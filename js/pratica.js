/* =====================================================================
   PRÁTICA OBRIGATÓRIA (exercício e desafio) E DESAFIOS PRÁTICOS
   ---------------------------------------------------------------------
   A cada N vídeos concluídos num curso (padrão 5), o próximo vídeo NOVO
   desse curso espera 1 exercício. A cada M (padrão 12), espera 1 desafio
   (um mini-projeto). Cada curso muda N e M em Ajustes (0 desliga).

   Nunca trava: revisões, aulas já vistas, anotações, histórico e Pomodoro.
   Sem exercício ou desafio liberado pelo que você já estudou, não trava.
   Válvulas: "Hoje foi difícil" suspende a trava no dia, e cada bloco
   aceita 1 "Adiar até amanhã". O site não corrige: você confere o
   "Deu certo quando…" e marca "Fiz".

   Os desafios ficam em cursos/<curso>/desafios-praticos.js (Catalogo.praticos)
   e são liberados POR ASSUNTO (campo requer), como os exercícios.
   ===================================================================== */

const PADRAO_PRATICA = { exercicio: 5, desafio: 12 };
const XP_PRATICA = { exercicio: 10, desafio: 40 };   // o desafio vale mais que o exercício

const Pratica = {
  ver: id => Estado.dados.praticas[id] || { feitos: [], adiado: null, opcoes: null },
  dados: id => Estado.dados.praticas[id] ??= { feitos: [], adiado: null, opcoes: null },
  cada(curso, tipo) {
    const f = Estado.curso(curso.id), n = tipo === 'desafio' ? f.desafioCada : f.praticaCada;
    return Number.isFinite(n) && n >= 0 ? n : PADRAO_PRATICA[tipo];
  },
  todos: () => Object.entries(Estado.dados.praticas).flatMap(([curso, p]) => (p.feitos || []).map(f => ({ ...f, curso }))),
  // Para XP, conquistas e totais: o mesmo exercício feito em dois cursos conta uma vez só (js/reuso.js).
  feitos: () => Reuso.praticas(Pratica.todos()),
  // Onde o bloco atual começou: a última prática que conta (um desafio vale também como exercício).
  inicioDoBloco(curso, tipo) {
    const fs = this.ver(curso.id).feitos.filter(f => tipo === 'exercicio' || f.tipo === 'desafio');
    return Math.max(Estado.dados.praticaDesde || 0, ...fs.map(f => f.quando));
  },
  // Vídeo concluído = marcado como assistido (90% no player ou à mão), neste curso. O que aparece feito porque foi
  // concluído no outro curso não conta aqui: nem trava, nem destrava (js/reuso.js).
  videosDesde: (curso, t) => curso.videos.filter(v => Reuso.contaNaPratica(v) > t).length,

  desafiosLiberados(curso) {
    const lib = Recomendador.liberados(curso);
    return (Catalogo.praticos[curso.id] || []).filter(d => Recomendador.livre(d, lib));
  },
  // { tipo, cada, bloco, feitos (vídeos neste bloco), faltam, devido, temLiberado }
  situacao(curso, tipo) {
    const cada = this.cada(curso, tipo), bloco = this.inicioDoBloco(curso, tipo), feitos = this.videosDesde(curso, bloco);
    const temLiberado = tipo === 'desafio' ? this.desafiosLiberados(curso).length > 0 : Recomendador.temLiberado(curso);
    return { tipo, cada, bloco, feitos, faltam: Math.max(0, cada - feitos), devido: cada > 0 && feitos >= cada, temLiberado };
  },
  // A trava que vale agora, ou null. O desafio vem antes do exercício.
  trava(curso) {
    if (!curso || Estado.dados.dias[chaveDia()]?.dificil) return null;   // "Hoje foi difícil" suspende no dia
    for (const tipo of ['desafio', 'exercicio']) {
      const s = this.situacao(curso, tipo), a = this.ver(curso.id).adiado;
      if (!s.devido || !s.temLiberado) continue;
      if (a && a.tipo === tipo && a.bloco === s.bloco && a.ate > chaveDia()) continue;   // adiado até amanhã
      return s;
    }
    return null;
  },
  // Só o próximo vídeo NOVO espera. O que já foi visto nunca trava.
  // Vídeo já começado (5 s ou mais no player) também não trava: continuar é sempre livre.
  bloqueia(curso, v) {
    const d = curso && v && Estado.verVideo(v);
    return Boolean(d && !d.visto && !((d.player?.pos || 0) >= 5) && this.trava(curso));
  },
  podeAdiar(curso, s) { const a = this.ver(curso.id).adiado; return !(a && a.tipo === s.tipo && a.bloco === s.bloco); },
  adiar(curso, s) { this.dados(curso.id).adiado = { tipo: s.tipo, bloco: s.bloco, ate: somarDias(chaveDia(), 1) }; },

  // 3 opções, as mesmas durante o dia (não mudam a cada clique).
  opcoes(curso, s) {
    const d = this.dados(curso.id), dia = chaveDia();
    if (d.opcoes?.tipo === s.tipo && d.opcoes.dia === dia && d.opcoes.bloco === s.bloco) return d.opcoes.ids;
    let ids = [];
    if (s.tipo === 'desafio') {
      const feitos = new Set(Reuso.feitas(curso).map(f => f.id)), lista = this.desafiosLiberados(curso);
      ids = [...lista.filter(x => !feitos.has(x.id)), ...lista.filter(x => feitos.has(x.id))].slice(0, 3).map(x => x.id);
    } else {
      // O recomendador de sempre, pedindo 3 diferentes (os assuntos das últimas aulas têm prioridade).
      const historico = [...(Estado.dados.exercicios[curso.id]?.historico || [])];
      for (let i = 0; i < 8 && ids.length < 3; i++) {
        const novo = Recomendador.escolher(curso, dia, historico, 20 + i);
        if (!novo) break;
        if (!ids.includes(novo.chave)) ids.push(novo.chave);
        historico.push({ ...novo });
      }
    }
    d.opcoes = { tipo: s.tipo, dia, bloco: s.bloco, ids };
    Estado.salvar();
    return ids;
  },
  desafio: (curso, id) => (Catalogo.praticos[curso.id] || []).find(x => x.id === id),

  // Registra a prática. O desafio também entra na Vitrine de projetos.
  registrar(curso, tipo, id, { texto = '', link = '', turbinada = false } = {}) {
    const d = this.dados(curso.id), agora = Date.now(), f = { tipo, id, quando: agora, dia: chaveDia() };
    if (texto) f.texto = texto;
    if (link) f.link = link;
    if (turbinada) f.turbinada = true;
    d.feitos.push(f);
    d.opcoes = null;
    d.adiado = null;
    if (tipo === 'desafio') {
      const x = this.desafio(curso, id), jaEsta = Estado.dados.projetos.some(p => p.origem === 'desafio' && p.ref === id && p.curso !== curso.id && Reuso.chaveCaderno(`${p.curso}|d`) === Reuso.chaveCaderno(`${curso.id}|d`));
      if (!jaEsta) Estado.dados.projetos.push({ id: `d-${agora}`, origem: 'desafio', curso: curso.id, ref: id, nome: x?.titulo || id, data: chaveDia(), descricao: texto, link });
    }
    mudou();
  },

  /* ---------- contas para XP, ofensiva e conquistas ---------- */
  xp() { return this.feitos().reduce((t, f) => t + (XP_PRATICA[f.tipo] || 0), 0); },
  // Praticar de novo em outro curso também é estudar: no dia, conta.
  doDia(dia) { return this.todos().filter(f => f.dia === dia).length; },
  dias() { return this.todos().map(f => f.dia); },
  // Semanas seguidas com pelo menos 1 desafio. Sem punir: a semana atual ainda vazia não quebra a conta.
  sequenciaSemanas() {
    const semanas = new Set(this.feitos().filter(f => f.tipo === 'desafio').map(f => inicioDaSemana(f.dia)));
    let s = inicioDaSemana(chaveDia()), n = 0;
    if (!semanas.has(s)) s = somarDias(s, -7);
    while (semanas.has(s)) { n++; s = somarDias(s, -7); }
    return n;
  },
  // Desafio relâmpago: um de 15 min liberado, que muda a cada dia.
  relampago(curso) {
    const lista = this.desafiosLiberados(curso).filter(x => x.tempo === '15 min');
    return lista.length ? lista[semente(curso.id + chaveDia()) % lista.length] : null;
  },
};

/* ---------- telas ---------- */

// As aulas que ensinam o que o desafio pede: "Aula #07, Aula #09".
function aulasQueEnsinam(curso, x) {
  const fontes = Recomendador.fontes(curso), nomes = [];
  for (const t of Recomendador.precisa(x)) {
    const f = fontes[t], nome = f?.video ? rotuloDoVideo(f.video) : f?.item ? `"${f.item.nome}" no mapa` : '';
    if (nome && !nomes.includes(nome)) nomes.push(nome);
  }
  return nomes.join(', ');
}

function corpoDesafio(curso, x) {
  const chave = `desafio-${x.id}`;
  return `<p>${esc(x.porque)}</p>
    <div class="etiquetas"><span class="etiqueta">${icone('relogio')}${esc(x.tempo)}</span><span class="etiqueta">${esc(x.nivel)}</span>${x.automacao ? '<span class="etiqueta">Automação</span>' : ''}</div>
    <p class="miudo">O que você precisa saber: ${esc(aulasQueEnsinam(curso, x) || 'o que já estudou')}.${x.palpite ? ' Ele pode pedir algo além das aulas: pesquise na documentação oficial quando precisar.' : ''}</p>
    <h4>Passo a passo</h4><ol class="passos-desafio">${x.passos.map(p => `<li>${esc(p)}</li>`).join('')}</ol>
    <details class="revelar" data-chave="${chave}-dica" ${UI.aberto(`${chave}-dica`)}><summary>${icone('ideia')}Ver dica${icone('abrir', 'giro')}</summary><div><p>${esc(x.dica)}</p></div></details>
    <div class="caso conferir"><h4>Deu certo quando…</h4><ul>${x.deuCerto.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div>
    ${x.turbinada ? `<details class="revelar" data-chave="${chave}-turbo" ${UI.aberto(`${chave}-turbo`)}><summary>${icone('raio')}Versão turbinada (opcional)${icone('abrir', 'giro')}</summary><div><p>${esc(x.turbinada)}</p></div></details>` : ''}
    ${Reuso.linhaDaPratica(curso, 'desafio', x.id)}${Travado.bloco(curso, x, 'd')}`;
}

// Formulário de registro do desafio: 1 ou 2 frases, link opcional.
function formularioDesafio(x) {
  return `<form class="registro-desafio plano-form" data-desafio="${esc(x.id)}">
    <label class="campo"><span>O que você fez (1 ou 2 frases)</span><textarea name="texto" rows="2" maxlength="300" required placeholder="Fiz um programa que…"></textarea></label>
    <label class="campo"><span>Link do GitHub (opcional)</span><input type="url" name="link" placeholder="https://github.com/…"></label>
    ${x.turbinada ? '<label class="liga"><span>Fiz também a versão turbinada</span><input type="checkbox" role="switch" name="turbinada"></label>' : ''}
    <div class="acoes fim"><button class="botao principal">${icone('certo')}Registrar desafio</button></div>
  </form>`;
}

// A janela da prática: primeiro as 3 opções, depois a escolhida.
function abrirPratica(curso, { escolhido = '', relampago = false } = {}) {
  const s = relampago ? { tipo: 'desafio', relampago: true } : Pratica.trava(curso) || Pratica.situacao(curso, 'exercicio');
  const desafio = s.tipo === 'desafio';
  if (escolhido) return mostrarEscolhido(curso, s, escolhido);
  const ids = relampago ? [Pratica.relampago(curso)?.id].filter(Boolean) : Pratica.opcoes(curso, s);
  const itens = ids.map(id => {
    if (desafio) { const x = Pratica.desafio(curso, id); return x && `<li><button class="opcao" data-pratica-escolher="${esc(id)}">${icone('ferramenta')}<span><strong>${esc(x.titulo)}</strong><small>${esc(x.tempo)} · ${esc(x.nivel)} · ${esc(x.porque)}</small></span></button></li>`; }
    const ex = Recomendador.obter(curso, id);
    return ex && `<li><button class="opcao" data-pratica-escolher="${esc(id)}">${icone('codigo')}<span><strong>${esc(ex.titulo)}</strong><small>${NOMES_NIVEL[ex.nivel]} · ${ex.topicos.slice(0, 3).map(t => esc(curso.nomesTopicos?.[t] || t)).join(', ')}</small></span></button></li>`;
  }).filter(Boolean).join('');
  const valvulas = s.devido && !relampago ? `<div class="acoes fim valvulas">${Pratica.podeAdiar(curso, s) ? '<button class="botao" data-pratica="adiar">Adiar até amanhã</button>' : ''}${apoio().minimo && !Estado.dados.dias[chaveDia()]?.dificil ? '<button class="botao" data-pratica="dificil">Hoje foi difícil</button>' : ''}</div>` : '';
  const titulo = relampago ? 'Desafio relâmpago: 15 min' : desafio ? 'Hora de um desafio' : 'Antes de seguir: 1 prática de 10 min';
  const texto = relampago ? 'Um mini-projeto rápido, com o que você já sabe.' : desafio ? `Você concluiu ${s.feitos} vídeos. Escolha 1 mini-projeto para mostrar o que aprendeu. Ele vai para a sua Vitrine.` : `Você concluiu ${s.feitos} vídeos. Escolha 1 exercício, faça no seu editor e confira o resultado. Depois é só tocar em "Fiz".`;
  const d = Interface.janela(`<h2>${titulo}</h2><p class="suave">${texto}</p>
    ${itens ? `<ul class="opcoes-pratica">${itens}</ul>` : '<p>Nenhuma opção liberada agora.</p>'}
    <p class="miudo">As aulas que você já viu, as revisões, as anotações e o Pomodoro continuam abertos.</p>${valvulas}`, { classe: 'larga', aoFechar: desenhar });
  ligarJanelaPratica(d, curso, s);
}

function mostrarEscolhido(curso, s, id) {
  const desafio = s.tipo === 'desafio';
  let html;
  if (desafio) {
    const x = Pratica.desafio(curso, id);
    html = `<h2>${esc(x.titulo)}</h2>${corpoDesafio(curso, x)}${formularioDesafio(x)}`;
  } else {
    const ex = Recomendador.obter(curso, id);
    html = `<h2>${esc(ex.titulo)}</h2>${etiquetasExercicio(curso, ex)}<div class="pratica">${corpoExercicio(curso, ex, 'pratica')}</div>
      <div class="acoes fim"><button class="botao principal" data-pratica-fiz="${esc(id)}">${icone('certo')}Fiz (conferi o resultado)</button></div>`;
  }
  const d = Interface.janela(`<p class="miudo"><button class="link" data-pratica="voltar">${icone('voltar', 'ic-linha')}Voltar às opções</button></p>${html}`, { classe: 'larga', aoFechar: desenhar });
  ligarJanelaPratica(d, curso, s);
}

function ligarJanelaPratica(d, curso, s) {
  d.onclick = e => {
    const b = e.target.closest('[data-pratica], [data-pratica-escolher], [data-pratica-fiz]');
    if (!b) return;
    if (b.dataset.praticaEscolher) return mostrarEscolhido(curso, s, b.dataset.praticaEscolher);
    if (b.dataset.praticaFiz) { Interface.fechar(); Pratica.registrar(curso, 'exercicio', b.dataset.praticaFiz); return Interface.aviso('Prática feita. Pode seguir para o próximo vídeo.', 'certo'); }
    if (b.dataset.pratica === 'voltar') return abrirPratica(curso, { relampago: s.relampago });
    if (b.dataset.pratica === 'adiar') { Pratica.adiar(curso, s); Estado.salvar(); Interface.fechar(); return Interface.aviso('Combinado: a prática fica para amanhã.', 'certo'); }
    if (b.dataset.pratica === 'dificil') { Caderno.diaDificil(curso); Interface.fechar(); mudou(); return Interface.aviso('Tudo bem. Hoje a prática não trava nada.', 'certo'); }
  };
  const form = $('.registro-desafio', d);
  if (form) form.onsubmit = e => {
    e.preventDefault();
    const dados = new FormData(form), link = String(dados.get('link') || '').trim();
    if (link && !/^https?:\/\//.test(link)) return Interface.aviso('O link precisa começar com https://', 'alerta');
    Interface.fechar();
    Pratica.registrar(curso, 'desafio', form.dataset.desafio, { texto: String(dados.get('texto') || '').trim(), link, turbinada: Boolean(dados.get('turbinada')) });
    Interface.aviso('Desafio registrado. Ele já está na sua Vitrine de projetos.', 'certo', { tempo: 6000 });
  };
}

// Na página do vídeo novo, enquanto a prática espera. Nada fica preso: voltar, aulas antigas e o resto seguem abertos.
function telaTrava(curso, v) {
  const s = Pratica.trava(curso), desafio = s.tipo === 'desafio';
  return `<section class="cartao assistir-vazio trava-pratica">${icone(desafio ? 'ferramenta' : 'codigo')}
    <h1>${desafio ? 'Antes de seguir: 1 desafio' : 'Antes de seguir: 1 prática de 10 min'}</h1>
    <p class="suave">Você concluiu ${s.feitos} vídeos. ${desafio ? 'Um mini-projeto agora mostra o que você aprendeu.' : 'Um exercício agora fixa o que você viu.'} Depois disso, "${esc(v.titulo)}" abre.</p>
    <div class="acoes"><button class="botao principal" data-acao="abrirPratica" data-id="${curso.id}">${icone('iniciar')}${desafio ? 'Escolher o desafio' : 'Escolher o exercício'}</button><a class="botao" href="#/${curso.id}/aulas">${icone('voltar')}Voltar às aulas</a></div>
    <p class="miudo">Aulas que você já viu, revisões, anotações e o Pomodoro continuam abertos.</p></section>`;
}

// No topo da tela de Exercícios: quanto falta, a sequência e o desafio relâmpago.
function cartaoPratica(curso) {
  const ex = Pratica.situacao(curso, 'exercicio'), de = Pratica.situacao(curso, 'desafio'), trava = Pratica.trava(curso);
  const feitos = Reuso.feitas(curso), desafios = feitos.filter(f => f.tipo === 'desafio').length, seq = Pratica.sequenciaSemanas();
  const linha = s => s.cada === 0 ? 'desligado em Ajustes' : !s.temLiberado ? 'ainda sem nada liberado pelo que você estudou' : s.devido ? 'agora' : `em ${plural(s.faltam, 'vídeo', 'vídeos')}`;
  const relampago = !trava && Pratica.relampago(curso);
  return `<section class="cartao pratica-resumo"><div class="titulo-secao"><h2>Prática</h2><span class="suave">${plural(desafios, 'desafio feito', 'desafios feitos')}${seq ? ` · ${plural(seq, 'semana seguida', 'semanas seguidas')} com desafio` : ''}</span></div>
    <dl class="quarteto"><div><dt>Próximo exercício</dt><dd>${linha(ex)}</dd></div><div><dt>Próximo desafio</dt><dd>${linha(de)}</dd></div></dl>
    ${ex.cada > 0 && ex.temLiberado ? barra(Math.min(100, ex.feitos / ex.cada * 100), 'Vídeos até o próximo exercício') : ''}
    <div class="acoes">${trava ? `<button class="botao principal" data-acao="abrirPratica" data-id="${curso.id}">${icone('iniciar')}Fazer a prática agora</button>` : ''}
      ${relampago ? `<button class="botao" data-acao="abrirRelampago" data-id="${curso.id}">${icone('raio')}Desafio relâmpago: 15 min</button>` : ''}
      <a class="botao" href="#/projetos">${icone('bandeira')}Meus projetos</a>
      ${Ambiente.itens(curso).length ? `<a class="botao" href="#/${curso.id}/ambiente">${icone('ferramenta')}Preparar ambiente</a>` : ''}</div></section>`;
}

// Todos os desafios práticos do curso, do mais fácil ao mais difícil, com o que falta para liberar.
function cartaoDesafiosPraticos(curso) {
  const lista = Catalogo.praticos[curso.id] || [];
  if (!lista.length) return '';
  const lib = Recomendador.liberados(curso), feitos = new Set(Reuso.feitas(curso).filter(f => f.tipo === 'desafio').map(f => f.id));
  return `<section class="cartao"><div class="titulo-secao"><h2>Desafios práticos</h2><span class="suave">${feitos.size} de ${lista.length} feitos</span></div>
    <ul class="banco">${lista.map(x => {
      const trava = Recomendador.bloqueio(curso, x, lib);
      return `<li>${trava ? `<div class="trancado"><span>${icone('cadeado')}${esc(x.titulo)}</span><small>${esc(trava.texto)}</small></div>`
        : `<button data-acao="abrirDesafioPratico" data-id="${esc(x.id)}"><span>${feitos.has(x.id) ? icone('certo') : icone('ferramenta')}${esc(x.titulo)}</span><small>${esc(x.tempo)} · ${esc(x.nivel)}</small></button>`}</li>`;
    }).join('')}</ul></section>`;
}

// Abrir um desafio prático qualquer, fora da trava (também conta se você registrar).
function abrirDesafioPratico(curso, id) {
  const x = Pratica.desafio(curso, id);
  if (!x || Recomendador.bloqueio(curso, x)) return;
  const d = Interface.janela(`<h2>${esc(x.titulo)}</h2>${corpoDesafio(curso, x)}${formularioDesafio(x)}`, { classe: 'larga', aoFechar: desenhar });
  ligarJanelaPratica(d, curso, { tipo: 'desafio' });
}

// Ajustes do curso: a cada quantos vídeos vem a prática.
function ajustesPratica(curso) {
  if (!Recomendador.tem(curso) && !(Catalogo.praticos[curso.id] || []).length) return '';
  const f = Estado.curso(curso.id);
  return `<section class="cartao"><h2>Prática obrigatória</h2><p class="suave">Depois de alguns vídeos concluídos, o próximo vídeo novo espera 1 prática. Aulas já vistas, revisões e o Pomodoro nunca travam.</p>
    <label class="campo em-linha"><span>1 exercício a cada</span><input type="number" min="0" max="50" value="${Pratica.cada(curso, 'exercicio')}" data-mudou="praticaCada"><span>vídeos</span></label>
    <label class="campo em-linha"><span>1 desafio a cada</span><input type="number" min="0" max="100" value="${Pratica.cada(curso, 'desafio')}" data-mudou="desafioCada"><span>vídeos</span></label>
    <p class="miudo">Use 0 para desligar. Padrão: ${PADRAO_PRATICA.exercicio} e ${PADRAO_PRATICA.desafio}.${f.praticaCada === undefined ? '' : ''}</p></section>`;
}
