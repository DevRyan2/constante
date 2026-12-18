/* =====================================================================
   HISTÓRICO DE VÍDEOS (como o do YouTube)
   ---------------------------------------------------------------------
   Cada vez que você assiste a um vídeo no player do site, ou marca uma
   aula como assistida, entra uma linha em Estado.dados.historico:
     { id, curso, video, quando, origem, seg, pos }
     origem -> 'player' (assistiu aqui), 'marcado' (marcou à mão) ou
               'antigo' (veio dos vídeos marcados antes do Histórico existir:
               só a data é conhecida, a hora não é mostrada)
     seg    -> segundos vistos de verdade nessa vez. pos -> onde parou.
   Remover do Histórico NÃO desmarca a aula nem tira progresso ou XP.
   Fica tudo só neste navegador.
   ===================================================================== */

const LIMITE_HISTORICO = 1000;   // as mais antigas saem quando passar disso

const Historico = {
  lista: () => Estado.dados.historico,
  achar(h) { const c = Catalogo.cursos[h.curso]; return c && c.porId[h.video] ? { curso: c, video: c.porId[h.video] } : null; },

  // O player chama a cada trecho visto. Continua a mesma linha se for o mesmo vídeo há menos de 30 min.
  assistiu(curso, v, segundos, pos) {
    const lista = this.lista(), agora = Date.now(), ultima = lista.at(-1);
    let linha = ultima && ultima.origem === 'player' && ultima.curso === curso.id && ultima.video === v.id && agora - (ultima.ate || ultima.quando) < 30 * 60000 ? ultima : null;
    if (!linha) {
      linha = { id: `p-${agora}`, curso: curso.id, video: v.id, quando: agora, origem: 'player', seg: 0, pos: 0 };
      lista.push(linha);
      if (lista.length > LIMITE_HISTORICO) lista.splice(0, lista.length - LIMITE_HISTORICO);
    }
    linha.seg = Math.round((linha.seg || 0) + segundos);
    linha.pos = Math.round(pos);
    linha.ate = agora;
  },
  // Marcou à mão: entra uma linha, a não ser que o vídeo já tenha uma de hoje.
  marcou(curso, v) {
    const hoje = chaveDia(), lista = this.lista();
    if (lista.some(h => h.curso === curso.id && h.video === v.id && chaveDia(new Date(h.quando)) === hoje)) return;
    lista.push({ id: `m-${Date.now()}`, curso: curso.id, video: v.id, quando: Date.now(), origem: 'marcado', seg: 0, pos: 0 });
    if (lista.length > LIMITE_HISTORICO) lista.splice(0, lista.length - LIMITE_HISTORICO);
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
      vistos.set(chave, { ...a, pos: p.pos });
    }
    return [...vistos.values()].slice(0, 8);
  },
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
  const verbo = h.origem === 'marcado' ? 'Marquei' : 'Assisti', min = Math.floor((Date.now() - (h.ate || h.quando)) / 60000);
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
  const modulo = curso.modulos.length > 1 ? curso.modulos[v.modulo]?.nome : '', link = linkAssistir(curso, v);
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
  const filtro = UI.cursoHistorico && UI.cursoHistorico !== 'todos' ? Catalogo.cursos[UI.cursoHistorico] : null;
  const busca = (UI.buscaHistorico || '').trim().toLowerCase(), cursos = filtro ? [filtro] : listaDeCursos();
  const linhas = [...Historico.lista()].reverse().map(h => [h, Historico.achar(h)])
    .filter(([, a]) => a && cursos.includes(a.curso) && (!busca || a.video.titulo.toLowerCase().includes(busca)));
  const mostrar = linhas.slice(0, UI.histLinhas || HIST_POR_VEZ), porDia = new Map();
  for (const [h, a] of mostrar) { const d = chaveDia(new Date(h.quando)); if (!porDia.has(d)) porDia.set(d, []); porDia.get(d).push(linhaHistorico(h, a)); }
  const continuar = busca ? [] : Historico.continuar(cursos), vazio = !Historico.lista().length;
  const lado = `<aside class="hist-lado" aria-label="Buscar e filtrar">
      <label class="hist-busca">${icone('lupa')}<input type="search" id="busca-historico" placeholder="Buscar no histórico" aria-label="Buscar no histórico pelo título" value="${esc(UI.buscaHistorico || '')}" data-digitou="buscaHistorico"></label>
      <label class="campo"><span>Curso</span><select data-mudou="cursoHistorico"><option value="todos" ${filtro ? '' : 'selected'}>Todos os cursos</option>${listaDeCursos().map(c => `<option value="${c.id}" ${filtro === c ? 'selected' : ''}>${esc(c.nome)}</option>`).join('')}</select></label>
      ${vazio ? '' : `<button class="botao" data-acao="limparHistorico">${icone('lixo')}Limpar histórico</button>`}
      <p class="miudo">Tirar do histórico não desmarca a aula nem tira progresso ou XP. Fica só neste navegador.</p>
    </aside>`;
  const lista = porDia.size ? [...porDia].map(([dia, itens]) => `<section class="hist-dia"><h2 class="solto">${esc(nomeDoDia(dia))}</h2><ul class="hist-lista">${itens.join('')}</ul></section>`).join('')
    + (linhas.length > mostrar.length ? `<div class="hist-mais"><button class="botao" data-acao="maisLinhasHistorico" id="hist-mais">Mostrar mais</button></div>` : '')
    : `<section class="cartao hist-vazio">${icone('play')}<h2>${vazio ? 'Seu histórico está vazio' : 'Nada encontrado'}</h2><p class="suave">${vazio ? 'Os vídeos que você assistir aqui no site, ou marcar como assistidos, aparecem nesta página, do mais recente para o mais antigo.' : 'Nenhum vídeo com essa busca ou nesse curso. Tente outra palavra ou "Todos os cursos".'}</p>${vazio ? `<a class="botao principal" href="#/">${icone('iniciar')}Escolher um vídeo</a>` : ''}</section>`;
  return `<div class="titulo-tela"><div><h1>Histórico</h1><p class="suave">O que você assistiu, do mais recente para o mais antigo.</p></div></div>
    ${continuar.length ? `<section class="hist-continuar"><h2 class="solto">Continuar assistindo</h2><ul class="hist-cartoes">${continuar.map(({ curso: c, video: v, pos }) => `<li>${miniHistorico(c, v)}<strong>${esc(v.titulo)}</strong><small>${esc(c.nome)}</small><a class="botao principal pequeno" href="${esc(linkAssistir(c, v))}" ${abreFora(c, v)}>${icone('iniciar')}Retomar de ${minuto(pos)}</a></li>`).join('')}</ul></section>` : ''}
    <div class="hist-corpo">${lado}<div class="hist-coluna">${lista}</div></div>`;
}

// Carrega mais linhas sozinho quando o fim da lista aparece na tela.
function ligarHistorico() {
  const botao = $('#hist-mais');
  if (!botao || !('IntersectionObserver' in window)) return;
  const olho = new IntersectionObserver(([e]) => { if (e.isIntersecting) { olho.disconnect(); Acoes.maisLinhasHistorico(); } }, { rootMargin: '400px' });
  olho.observe(botao);
}
