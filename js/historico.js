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
      if (!a || !cursos.includes(a.curso) || vistos.has(`${h.curso}|${h.video}`)) continue;
      const d = Estado.verVideo(a.video), p = d.player;
      if (d.visto || !p || p.pos < 5 || (p.dur && p.pos > p.dur - 10)) continue;
      vistos.set(`${h.curso}|${h.video}`, { ...a, pos: p.pos });
    }
    return [...vistos.values()].slice(0, 8);
  },
};

/* ---------- a tela ---------- */

// "Hoje", "Ontem" ou "Segunda, 15 dez".
function nomeDoDia(dia) {
  const hoje = chaveDia();
  if (dia === hoje) return 'Hoje';
  if (dia === somarDias(hoje, -1)) return 'Ontem';
  const semana = dataDaChave(dia).toLocaleDateString('pt-BR', { weekday: 'long' }).replace('-feira', '');
  return `${semana[0].toUpperCase()}${semana.slice(1)}, ${dataCurta(dia)}${dia.slice(0, 4) === hoje.slice(0, 4) ? '' : ` de ${dia.slice(0, 4)}`}`;
}

// Miniatura com a barrinha fina de quanto você já viu, embaixo.
function miniHistorico(curso, v) {
  const { pct } = Historico.visto(curso, v);
  return `<div class="hist-mini">${miniatura(curso, v)}<span class="hist-barra" aria-hidden="true"><i style="width:${pct}%"></i></span></div>`;
}

function linhaHistorico(h, a) {
  const { curso, video: v } = a, { seg, dur } = Historico.visto(curso, v);
  const quando = h.origem === 'antigo' ? 'marcada como assistida' : h.origem === 'marcado' ? `marcada às ${hora(h.quando)}` : `às ${hora(h.quando)}`;
  return `<li class="hist-linha">
    ${miniHistorico(curso, v)}
    <div class="hist-texto">${nomeDaAula(curso, v, `<span>${esc(v.titulo)}</span>`, 'hist-titulo')}
      <small>${esc(curso.nome)}</small>
      <small>${Estado.verVideo(v).visto && !seg ? `${dur ? `${minuto(dur)} · ` : ''}aula assistida` : `${dur ? `${minuto(seg)} de ${minuto(dur)}` : `${minuto(seg)} assistidos`}${Estado.verVideo(v).visto ? ' · aula assistida' : ''}`} · ${quando}</small></div>
    <button class="botao-icone" data-acao="removerHistorico" data-id="${esc(h.id)}" aria-label="Tirar do histórico: ${esc(v.titulo)}" data-dica="Tirar do histórico">${icone('fechar')}</button>
  </li>`;
}

// Aulas | Histórico, no topo das duas telas.
const abasDeAulas = (curso, ativa) => `<div class="grupo" role="group" aria-label="Ver">${[['aulas', 'Aulas'], ['historico', 'Histórico']].map(([id, nome]) => `<a class="botao-grupo" href="#/${curso.id}/${id}" aria-current="${ativa === id ? 'page' : 'false'}">${nome}</a>`).join('')}</div>`;

function telaHistorico(curso) {
  UI.cursoHistorico ??= curso.id;
  const busca = (UI.buscaHistorico || '').trim().toLowerCase();
  const cursos = UI.cursoHistorico === 'todos' ? listaDeCursos() : [Catalogo.cursos[UI.cursoHistorico] || curso];
  const linhas = [...Historico.lista()].reverse().map(h => [h, Historico.achar(h)])
    .filter(([, a]) => a && cursos.includes(a.curso) && (!busca || a.video.titulo.toLowerCase().includes(busca)));
  const porDia = new Map();
  for (const [h, a] of linhas) { const d = chaveDia(new Date(h.quando)); if (!porDia.has(d)) porDia.set(d, []); porDia.get(d).push(linhaHistorico(h, a)); }
  const continuar = busca ? [] : Historico.continuar(cursos);
  const vazio = !Historico.lista().length;
  return `<div class="titulo-tela"><div><h1>Histórico</h1><p class="suave">O que você assistiu, do mais recente para o mais antigo. Fica só neste navegador.</p></div>${abasDeAulas(curso, 'historico')}</div>
    ${continuar.length ? `<section class="cartao hist-continuar"><h2>Continuar assistindo</h2><ul class="hist-cartoes">${continuar.map(({ curso: c, video: v, pos }) => `<li>${miniHistorico(c, v)}<strong>${esc(v.titulo)}</strong><small>${esc(c.nome)}</small><a class="botao principal pequeno" href="${esc(linkAssistir(c, v))}" ${abreFora(c, v)}>${icone('iniciar')}Continuar de ${minuto(pos)}</a></li>`).join('')}</ul></section>` : ''}
    <div class="filtros"><input type="search" id="busca-historico" placeholder="Buscar no histórico" aria-label="Buscar no histórico" value="${esc(UI.buscaHistorico || '')}" data-digitou="buscaHistorico">
      <label class="campo em-linha-curto"><span class="so-leitor">Curso</span><select data-mudou="cursoHistorico" aria-label="Curso"><option value="todos" ${UI.cursoHistorico === 'todos' ? 'selected' : ''}>Todos os cursos</option>${listaDeCursos().map(c => `<option value="${c.id}" ${UI.cursoHistorico === c.id ? 'selected' : ''}>${esc(c.nome)}</option>`).join('')}</select></label>
      ${vazio ? '' : '<button class="botao" data-acao="limparHistorico">Limpar histórico</button>'}</div>
    ${porDia.size ? [...porDia].map(([dia, itens]) => `<section class="hist-dia"><h2 class="solto">${esc(nomeDoDia(dia))}</h2><ul class="cartao hist-lista">${itens.join('')}</ul></section>`).join('')
      : `<section class="cartao hist-vazio">${icone('play')}<h2>Nada por aqui ainda</h2><p class="suave">${vazio ? 'Os vídeos que você assistir ou marcar como assistidos aparecem aqui.' : 'Nada com essa busca ou nesse curso.'}</p></section>`}`;
}
