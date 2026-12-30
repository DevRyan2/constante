/* =====================================================================
   TELA DO MAPA: a página principal de um curso com roadmap
   ---------------------------------------------------------------------
   Em cima, o mapa: um cartão por módulo, ligados por linhas.
   Embaixo, o módulo escolhido, com as fases e os itens para marcar.
   ===================================================================== */

const NOMES_TOPICO = { E: 'Essencial', L: 'Leitura rápida', O: 'Opcional', C: 'Cortado' };
const NOMES_SITUACAO = { feito: 'Concluído', atual: 'Você está aqui', aberto: 'Em aberto', futuro: 'Mais à frente' };

/* ---------- aviso: por que a porcentagem caiu ---------- */

// Aparece até você clicar em "Entendi". O valor de antes foi guardado na migração.
function avisoEscala(curso) {
  const { escala, escalaLida } = Estado.dados.avisos, semVideo = curso?.modulos.filter(m => !contaVideos(m) && m.conta.length) || [];
  if (!escala || escalaLida || !semVideo.length) return '';
  const comVideo = curso.modulos.filter(contaVideos), vistos = curso.videos.filter(v => !v.item && Progresso.visto(curso, v)).length;
  const fatia = comVideo.reduce((t, m) => t + Progresso.pesoModulo(curso, m), 0), agora = Progresso.percentual(curso);
  const caiu = vistos > 0 && escala.antes > agora;
  return `<div class="faixa escala" role="status"><span class="faixa-icone">${icone('grafico')}</span><div>
      <strong>${caiu ? 'A porcentagem caiu, mas você não perdeu nada' : 'A barra deste curso agora mede mais coisas'}</strong>
      <span>${caiu ? `Antes a barra mostrava ${porcento(escala.antes)}. Agora mostra ${porcento(agora)}. ` : ''}O curso ganhou ${plural(semVideo.length, 'módulo novo', 'módulos novos')}, então os vídeos, que valiam 100%, agora valem ${decimal(fatia)}%. ${vistos ? `${vistos === 1 ? 'O vídeo que você viu continua marcado' : `Os ${vistos} vídeos que você viu continuam marcados`}:` : 'O resto vem dos tópicos que você marca no mapa.'}</span>
      ${vistos ? `<ul class="escala-modulos">${comVideo.map(m => `<li>${icone(m.icone)}<span>${esc(m.nome)}</span><b>${porcento(Progresso.percentualModulo(curso, m))}</b></li>`).join('')}</ul>` : ''}</div>
    <button class="botao principal" data-acao="entendiEscala">Entendi</button></div>`;
}

/* ---------- progresso de cada módulo, em destaque ---------- */

function faixaModulos(curso) {
  if (curso.modulos.length < 2) return '';
  return `<section class="faixa-modulos" aria-label="Progresso de cada módulo">${curso.modulos.map(m => {
    const pct = Progresso.percentualModulo(curso, m), situacao = Progresso.situacaoModulo(curso, m);
    return `<button class="ficha-modulo ${situacao}" data-acao="abrirModulo" data-id="${m.id}"><span>${icone(m.icone)}${esc(m.nome)}</span><b>${contar(pct, 'porcento', `modulo-${curso.id}-${m.id}`)}</b>${barra(pct, `Progresso em ${m.nome}`, apoio().marcos ? 'marcos' : '')}</button>`;
  }).join('')}</section>`;
}

/* ---------- o mapa ---------- */

// Um cartão da trilha. Serve para os módulos dos cursos e para as fases do Cederj (js/telas-cederj.js).
// As linhas vão e voltam: a primeira fila da esquerda para a direita, a segunda ao contrário.
function noDaTrilha({ i, total, situacao, escolhido, acao, id, icone: ic, nome, pct, chave, rodape = '' }) {
  const fila = Math.floor(i / 3), volta = fila % 2, ultimo = i === total - 1, sentido = i % 3 === 2 ? 'baixo' : volta ? 'esquerda' : 'direita';
  return `<li class="no ${situacao} ${escolhido ? 'escolhido' : ''}" style="--coluna:${volta ? 3 - i % 3 : i % 3 + 1};--fila:${fila + 1}">
    ${ultimo ? '' : `<span class="linha-mapa ${sentido} ${situacao === 'feito' ? 'cheia' : ''}" aria-hidden="true"><i></i></span>`}
    ${situacao === 'atual' ? '<span class="pulso" aria-hidden="true"></span>' : ''}
    <button data-acao="${acao}" data-id="${id}" aria-pressed="${escolhido}">
      <span class="no-topo"><span class="no-icone">${icone(situacao === 'feito' ? 'certo' : ic)}</span><span class="no-situacao">${NOMES_SITUACAO[situacao]}</span></span>
      <strong>${i + 1}. ${esc(nome)}</strong>
      <span class="no-numero">${contar(pct, 'porcento', `no-${chave}`)}</span>
      ${barra(pct, `${nome} no mapa`, situacao === 'atual' ? 'viva' : '')}
      ${rodape}
    </button></li>`;
}
const noDoMapa = (curso, m, i, escolhido) => noDaTrilha({ i, total: curso.modulos.length, situacao: Progresso.situacaoModulo(curso, m), escolhido: m === escolhido, acao: 'escolherModulo', id: m.id, icone: m.icone, nome: m.nome, pct: Progresso.percentualModulo(curso, m), chave: `${curso.id}-${m.id}`,
  rodape: `<small>Parte do curso: ${decimal(Progresso.pesoModulo(curso, m))}%</small>${seloChefao(curso, m)}` });

const extrasDe = curso => Progresso.itensRoadmap(curso).filter(i => i.opcional);
const nomesDosExtras = curso => extrasDe(curso).map(i => esc(i.nome.split(/[:,]/)[0])).join(', ');

function mapaDoCurso(curso) {
  const atual = Progresso.passoAtual(curso), extras = extrasDe(curso);
  const escolhido = Progresso.modulo(curso, UI.modulo[curso.id]) || Progresso.modulo(curso, atual?.modulo) || curso.modulos[0];
  return `<ol class="mapa">${curso.modulos.map((m, i) => noDoMapa(curso, m, i, escolhido)).join('')}</ol>
    ${detalheDoModulo(curso, escolhido)}
    ${extras.length ? `<details class="cartao extras" data-chave="extras-${curso.id}" ${UI.aberto(`extras-${curso.id}`)}><summary><div><h2>Extras, fora dos 100%</h2><p class="suave">${nomesDosExtras(curso)}. Dá para marcar, mas não mexem em nenhuma porcentagem.</p></div>${icone('abrir', 'giro')}</summary><div class="temas">${extras.map(i => itemDaRota(curso, i)).join('')}</div></details>` : ''}`;
}

/* ---------- o módulo escolhido ---------- */

function detalheDoModulo(curso, m) {
  const pct = Progresso.percentualModulo(curso, m), feitos = m.conta.filter(x => Progresso.feito(curso, x)).length, temVideo = contaVideos(m);
  const etapas = [...new Set(Progresso.itensDoModulo(m).map(i => i.etapa))];
  return `<section class="cartao modulo-aberto" id="modulo-aberto">
    <header><span class="no-icone">${icone(m.icone)}</span><div><h2>${esc(m.nome)}: ${contar(pct, 'porcento', `aberto-${curso.id}-${m.id}`)}</h2><p class="suave">${esc(m.descricao || '')}</p></div></header>
    ${barra(pct, `${m.nome} em detalhe`, apoio().marcos ? 'viva marcos' : 'viva')}
    <p class="suave">${temVideo ? `${feitos} de ${plural(m.conta.length, 'vídeo assistido', 'vídeos assistidos')}. Marque cada vídeo quando assistir.` : m.conta.length ? `${feitos} de ${plural(m.conta.length, 'parte estudada', 'partes estudadas')}. Este módulo você estuda pelo mapa: marque cada item quando terminar.` : 'Este módulo ainda não tem conteúdo.'}</p>
    ${temVideo ? secoesNoMapa(curso, m) + cartaoChefao(curso, m) : ''}
    ${etapas.map(e => faseDoMapa(curso, m, e, etapas.length === 1)).join('')}
  </section>`;
}

// As seções de vídeo do módulo. Clicar abre a lista de aulas já naquele ponto.
function secoesNoMapa(curso, m) {
  return `<ul class="secoes-mapa">${m.secoes.filter(s => s.videos.some(v => !v.item)).map(s => {
    const feitos = s.videos.filter(v => Progresso.visto(curso, v)).length, pronto = feitos === s.videos.length;
    return `<li><button data-acao="abrirSecao" data-id="${s.videos[0].id}" class="${pronto ? 'visto' : ''}"><span class="sinal">${icone(pronto ? 'certo' : 'play')}</span><span><strong>${esc(s.nome)}</strong><small>${feitos} de ${s.videos.length}, ${duracao(Progresso.tempoDeVideo(curso, s.videos))}</small></span></button></li>`;
  }).join('')}</ul>`;
}

// Um bloco que abre e fecha embaixo da trilha: uma fase do módulo, ou uma semana do Cederj.
function blocoDaFase({ chave, aberta, situacao, numero, titulo, legenda, conta, corpo }) {
  return `<details class="fase ${situacao}" data-chave="${chave}" ${UI.aberto(chave, aberta)}>
    <summary><span class="fase-numero">${situacao === 'feito' ? icone('certo') : numero}</span><div><h3>${esc(titulo)}</h3><p class="suave">${esc(legenda)}</p></div>${situacao === 'atual' ? `<span class="etiqueta alto">${NOMES_SITUACAO.atual}</span>` : ''}<em>${conta}</em>${icone('abrir', 'giro')}</summary>
    <div class="fase-corpo">${corpo}</div></details>`;
}
// Uma fase dentro do módulo: itens para marcar e o mini-projeto que fecha.
function faseDoMapa(curso, m, e, unica) {
  const itens = Progresso.itensDoModulo(m, [e.fase]), situacao = Progresso.situacaoFase(curso, m, e), chave = `fase-${curso.id}-${m.id}-${e.fase}`;
  const feitos = itens.filter(i => Progresso.itemFeitoEm(curso, i)).length, projeto = e.projeto && (Catalogo.desafios[curso.id].find(d => d.id === e.projeto) || Pratica.desafio(curso, e.projeto));
  const dona = e.modulo === m.id;   // o projeto aparece uma vez só, no módulo principal da fase
  const trava = projeto && Recomendador.bloqueio(curso, projeto);   // só abre depois dos vídeos e itens que ele pede
  const abrir = !projeto ? '' : trava ? ` <span class="trava">${icone('cadeado')}${esc(trava.texto)}</span>` : ` <button class="link" data-acao="abrirProjeto" data-id="${projeto.id}">Abrir o projeto</button>`;
  const nome = Progresso.nomeDaEtapa(curso, m, e), legenda = contaVideos(m) ? 'Para estudar junto com os vídeos. Conta na barra do mapa.' : dona ? e.quando : 'Prepara você para a busca por significado.';
  return blocoDaFase({ chave, aberta: situacao === 'atual' || unica, situacao, numero: nome.numero, titulo: nome.titulo, legenda, conta: `${feitos}/${itens.length}`,
    corpo: `<div class="temas">${itens.map(i => itemDaRota(curso, i)).join('')}</div>
      ${dona && e.meta ? `<p class="etapa-meta">${icone('bandeira')}<span><strong>${projeto ? 'Mini-projeto:' : 'Termine com:'}</strong> ${esc(e.meta)}${abrir}</span></p>` : ''}` });
}

function linhaTopico(curso, p) {
  const ok = Progresso.topicoFeito(curso, p), vale = Progresso.vale(curso, p);
  return `<li class="${ok ? 'visto' : ''}">${marcador('topicoRoadmap', p.id, ok, `Estudado: ${p.nome}`)}<div><strong>${esc(p.nome)}</strong><small>${esc(p.motivo)}</small></div><span class="etiqueta ${p.nivel === 'E' ? 'alto' : ''}">${NOMES_TOPICO[p.nivel]}${vale ? `, ${decimal(vale, 2)}%` : ''}</span></li>`;
}

// Os vídeos que explicam o item, para assistir aqui no site.
function linhaVideosDoItem(curso, item) {
  if (!item.videos?.length) return '';
  return `<div class="onde videos-do-item">${item.videos.map(v => { const visto = Progresso.visto(curso, v); return `<a class="${visto ? 'visto' : ''}" href="${esc(linkAssistir(curso, v))}" ${abreFora(curso, v)} data-abriu="${v.id}" data-do-curso="${curso.id}">${icone(visto ? 'certo' : 'play')}<span>${esc(v.titulo)} <small>${esc([v.canal, Progresso.duracaoTexto(curso, v)].filter(Boolean).join(', '))}</small></span></a>`; }).join('')}</div>`;
}

function itemDaRota(curso, item) {
  const feito = Boolean(Progresso.itemFeitoEm(curso, item)), n = item.partes.filter(p => Progresso.topicoFeito(curso, p)).length, chave = `item-${item.id}`;
  const vale = item.partes.reduce((t, p) => t + Progresso.vale(curso, p), 0), outro = Catalogo.cursos[item.curso];
  const link = x => `<a href="${esc(x.link)}" target="_blank" rel="noopener">${esc(x.onde)}${icone('externo')}</a>`;
  return `<article class="tema ${feito ? 'visto' : ''}" data-item="${item.id}">${marcador('itemRoadmap', item.id, feito, `Estudado: ${item.nome}`)}<div>
    <h4>${esc(item.nome)}</h4><p>${esc(item.porque)}</p>
    ${item.opcional ? '<span class="etiqueta">Opcional, fora do curso</span>' : vale ? `<span class="etiqueta">Parte do curso: ${decimal(vale, 2)}%</span>` : ''}
    ${linhaVideosDoItem(curso, item)}
    <div class="onde">${[item, ...(item.mais || [])].map(link).join('')}${outro ? `<a href="#/${outro.id}">Curso ${esc(outro.nome)}${icone('seta')}</a>` : ''}</div>
    ${item.partes.length > 1 ? `<details class="partes" data-chave="${chave}" ${UI.aberto(chave)}><summary>${icone('abrir', 'giro')}${plural(item.partes.length, 'parte', 'partes')}, ${n} ${n === 1 ? 'estudada' : 'estudadas'}</summary><ul class="topicos-mapa">${item.partes.map(p => linhaTopico(curso, p)).join('')}</ul></details>` : ''}
  </div></article>`;
}

/* ---------- todos os tópicos do PDF, por situação ---------- */

function topicosRoadmap(curso) {
  const mapa = curso.roadmap, porId = Object.fromEntries(mapa.itens.map(i => [i.id, i]));
  // Essencial e leitura rápida são "falta aprender". Backend não tem item: metade dele é o próprio curso.
  const situacao = t => ({ O: 'opcional', C: 'cortado' }[t[2]] || (t[3] ? 'falta' : 'coberto'));
  const grupos = mapa.topicos || [], cobertura = mapa.coberto || [], opcionais = mapa.opcionais || [];
  const soltos = mapa.itens.filter(i => i.lacuna || !grupos.length), lacunas = soltos.filter(i => !i.opcional), extras = soltos.filter(i => i.opcional);
  const conta = { coberto: cobertura.length, falta: lacunas.length, opcional: extras.length + opcionais.length, cortado: 0 };
  for (const t of grupos.flatMap(g => g.lista)) conta[situacao(t)]++;
  conta.todos = Object.values(conta).reduce((a, b) => a + b, 0);
  const f = UI.situacao, mostra = s => f === 'todos' || f === s;
  const grupo = (nome, linhas) => linhas.length ? `<section class="cartao"><h2>${esc(nome)}</h2><ul class="topicos-mapa">${linhas.join('')}</ul></section>` : '';
  const nomes = { falta: 'Falta aprender', coberto: 'Coberto em parte', opcional: 'Opcional', cortado: 'Cortado' };
  const ok = id => Progresso.topicoFeito(curso, { id });
  const linha = (id, nome, motivo, s, item) => `<li class="${s} ${s === 'falta' && ok(id) ? 'visto' : ''}">${s === 'falta' ? marcador('topicoRoadmap', id, ok(id), `Estudado: ${nome}`) : `<span class="sinal">${icone({ coberto: 'play', opcional: 'relogio', cortado: 'fechar' }[s])}</span>`}
    <div><strong>${esc(nome)}</strong><small>${esc(motivo)}</small>${item ? `<a href="${esc(item.link)}" target="_blank" rel="noopener">Fase ${Progresso.faseNoMapa(curso, item.modulo)}: ${esc(item.onde)}${icone('externo')}</a>` : ''}</div><span class="etiqueta ${s === 'falta' ? 'alto' : ''}">${s === 'falta' && ok(id) ? 'Estudado' : nomes[s]}</span></li>`;
  const cobertos = mostra('coberto') ? cobertura.map(c => {
    const vs = c.videos.map(id => curso.porId[id]), n = vs.filter(v => Progresso.visto(curso, v)).length;
    return `<li class="coberto"><span class="sinal">${icone('play')}</span><div><strong>${esc(c.nome)}</strong><small>${n} de ${plural(vs.length, 'vídeo visto', 'vídeos vistos')}. ${esc(c.parcial || '')}</small>
      <div class="ligados">${vs.filter(v => v.tipo === 'aula' && v.nivel !== 'minimo' || vs.length < 5).map(v => nomeDaAula(curso, v, esc(v.titulo.match(/^(Aula|Desafio)? ?#?\d+/)?.[0] || 'Aula'), Progresso.visto(curso, v) ? 'visto' : '')).join('')}</div></div><span class="etiqueta">${c.parcial ? 'Coberto em parte' : 'Coberto'}</span></li>`;
  }) : [];
  const deItem = s => i => linha(i.id, i.nome, i.porque, s, i);
  return `<div class="filtros"><div class="grupo" role="group" aria-label="Situação">${[['todos', 'Todos'], ['coberto', 'Coberto pelos meus vídeos'], ['falta', 'Falta aprender'], ['opcional', 'Opcional'], ['cortado', 'Cortado']].map(([id, n]) => `<button data-acao="situacao" data-id="${id}" aria-pressed="${f === id}">${n} (${conta[id]})</button>`).join('')}</div></div>
    ${grupo('O que os seus vídeos já cobrem', cobertos)}
    ${grupo(mapa.nomeLacunas || 'Itens do mapa', mostra('falta') ? lacunas.map(deItem('falta')) : [])}
    ${grupos.map(g => grupo(g.grupo, g.lista.filter(t => mostra(situacao(t))).map(t => linha(t[0], t[1], t[4], situacao(t), porId[t[3]])))).join('')}
    ${mostra('opcional') ? grupo('Outros opcionais', [...extras.map(deItem('opcional')), ...opcionais.map(([nome, motivo]) => linha('', nome, motivo, 'opcional'))]) : ''}`;
}

/* ---------- a tela ---------- */

function telaRoadmap(curso) {
  const contam = Progresso.itensRoadmap(curso).flatMap(i => i.partes).filter(p => PESOS_ROADMAP[p.nivel]), feitos = contam.filter(p => Progresso.feito(curso, p)).length;
  // Mapa só com os módulos (sem tópicos para marcar, como no JavaScript): a segunda barra conta os módulos concluídos.
  const temTopicos = contam.length > 0, modulos = curso.modulos.filter(m => m.conta.length), prontos = modulos.filter(m => Progresso.situacaoModulo(curso, m) === 'feito').length;
  const pct = Progresso.percentual(curso), mapa = Progresso.percentualRoadmap(curso), vista = temTopicos ? UI.vistaRoadmap : 'mapa', extras = nomesDosExtras(curso);
  const fatia = teste => decimal(curso.modulos.filter(m => m.conta.length && teste(m)).reduce((t, m) => t + Progresso.pesoModulo(curso, m), 0));
  const comVideo = fatia(contaVideos), semVideo = fatia(m => !contaVideos(m));
  return `${avisoEscala(curso)}
    <div class="titulo-tela"><div><h1>${esc(curso.nome)}</h1><p class="suave">${esc(curso.roadmap.descricao || 'O caminho do curso, na ordem de estudo.')}</p></div>
      ${vista === 'topicos' ? '<button class="botao" data-acao="vistaRoadmap" data-id="mapa">Voltar ao mapa</button>' : ''}</div>
    <section class="cartao roadmap-resumo">
      <div><div class="linha"><h2>Progresso do curso</h2><b>${contar(pct, 'porcento', 'mapa-curso')}</b></div>${barra(pct, 'Progresso do curso no mapa', 'viva')}</div>
      ${temTopicos ? `<div><div class="linha"><h2>Progresso no mapa</h2><b>${contar(mapa, 'porcento', 'roadmap')}</b></div>${barra(mapa, 'Progresso no mapa')}<p class="miudo">${feitos} de ${plural(contam.length, 'tópico estudado', 'tópicos estudados')}.</p></div>`
        : `<div><div class="linha"><h2>Módulos concluídos</h2><b>${prontos} de ${modulos.length}</b></div>${barra(modulos.length ? prontos / modulos.length * 100 : 0, 'Módulos concluídos')}<p class="miudo">Escolha um módulo no mapa para ver as aulas dele.</p></div>`}
      <details class="como-conta" data-chave="como-${curso.id}" ${UI.aberto(`como-${curso.id}`)}><summary>${icone('abrir', 'giro')}Como as porcentagens são calculadas</summary>
        <ul><li>Cada módulo vai de 0 a 100% e vale uma fatia do curso. Somadas, as fatias dão 100%.</li>
          ${semVideo === '0' ? '' : `<li>Os módulos que andam pelas aulas em vídeo valem ${comVideo}%. Os que andam pelos itens do mapa valem ${semVideo}%: neles o vídeo ajuda, e o que conta é o item marcado.</li>`}
          ${extras ? `<li>Os extras não contam em nenhuma barra: ${extras}.</li>` : ''}
          ${temTopicos ? '<li>A barra do mapa mede só os tópicos que você marca, sem os vídeos.</li>' : '<li>Um módulo conta como concluído quando chega a 100%.</li>'}</ul></details>
    </section>
    ${vista === 'mapa' ? mapaDoCurso(curso) : topicosRoadmap(curso)}`;
}
