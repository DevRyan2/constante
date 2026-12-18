/* =====================================================================
   RECOMENDADOR DE EXERCÍCIOS (por regras, sem IA)
   ---------------------------------------------------------------------
   1. Junta os tópicos liberados pelos vídeos assistidos e pelo Mapa do Roadmap.
      Só libera o vídeo que ENSINA o tópico (o último campo da linha em curso.js).
      Um vídeo de exercício não libera o assunto da aula que veio antes dele.
   2. Descarta exercícios que pedem algo que você ainda não viu
      (tudo do "requer" e do "topicos" precisa estar liberado).
      Antes do primeiro vídeo, nenhum exercício aparece.
   3. Dá uma nota para cada um que sobrou:
        + dificuldade perto do seu nível atual
        + assunto novo (2 dias) ou revisão (1 dia), alternando
        + assunto que não aparece há muito tempo
        - já apareceu antes, ou é parecido com um recente
   4. Fica com o de maior nota.

   Cada exercício tem uma "chave":
     fixo   -> 'f:montador-de-prompt'
     modelo -> 'm:m-ficha:2:81273'  (modelo, cenário e semente dos números)
   ===================================================================== */

const NOMES_NIVEL = ['', 'Aquecimento', 'Básico', 'Intermediário', 'Desafiador', 'Difícil'];
const NOMES_TIPO = { criar: 'Escrever código', corrigir: 'Achar o erro', prever: 'Prever a saída', ia: 'Com IA de verdade', git: 'Prática no GitHub' };

// Ponto de partida da dificuldade, de 1 a 5. Você escolhe na tela de exercícios.
const NIVEIS_INICIAIS = [['zero', 'Começando do zero', 1], ['basico', 'Básico', 1.4], ['medio', 'Intermediário', 2.4], ['avancado', 'Avançado', 3.2]];

const Recomendador = {

  /* ---------- nível e tópicos ---------- */

  // Datas em que cada tópico foi liberado: { strings: 1765838000000, ... }
  liberados(curso) {
    const mapa = {};
    const liberar = (topicos, quando) => topicos.forEach(t => { mapa[t] = Math.max(mapa[t] || 0, quando); });
    for (const v of curso.videos) { const { visto } = Estado.verVideo(v); if (visto) liberar(v.ensina, visto); }
    for (const i of Progresso.itensRoadmap(curso)) { const quando = Progresso.itemFeitoEm(curso, i); if (quando) liberar(i.libera, quando); }
    return mapa;
  },

  /* ---------- o que falta para desbloquear ---------- */

  // Tudo que o exercício pede: o "requer" e os assuntos dele.
  precisa: ex => [...new Set([...(ex.requer || []), ...(ex.topicos || [])])],
  livre(ex, liberados) { return this.precisa(ex).every(t => t in liberados); },
  // Quem ensina cada tópico: o primeiro vídeo do curso que ensina, ou o item do mapa que libera.
  fontes(curso) {
    if (curso.fontesDeTopicos) return curso.fontesDeTopicos;
    const mapa = {};
    for (const v of curso.videos) for (const t of v.ensina) mapa[t] ??= { video: v };
    for (const i of Progresso.itensRoadmap(curso)) for (const t of i.libera) mapa[t] ??= { item: i };
    return (curso.fontesDeTopicos = mapa);
  },
  // null quando está liberado. Senão: { texto, ordem, semFonte }. ordem serve para achar o próximo a abrir.
  bloqueio(curso, ex, liberados = this.liberados(curso)) {
    const falta = this.precisa(ex).filter(t => !(t in liberados));
    if (!falta.length) return null;
    const fontes = this.fontes(curso), videos = [], itens = [], semFonte = [];
    for (const t of falta) { const f = fontes[t]; if (f?.video) videos.push(f.video); else if (f?.item) itens.push(f.item); else semFonte.push(t); }
    const video = videos.sort((a, b) => b.ordem - a.ordem)[0], item = itens[0], rotulo = video && rotuloDoVideo(video);
    const doVideo = !video ? '' : /^Aula/.test(rotulo) ? `da ${rotulo}` : /^(Desafio|Exercício)/.test(rotulo) ? `do ${rotulo}` : `do vídeo "${rotulo}"`;
    const partes = [video && `depois ${doVideo}`, item && `${video ? 'e ' : 'depois '}de marcar "${item.nome}" no mapa`].filter(Boolean);
    return {
      texto: semFonte.length ? 'Ainda sem vídeo ligado a este assunto' : `Desbloqueia ${partes.join(' ')}`,
      ordem: semFonte.length ? Infinity : item ? 1e6 + (video?.ordem || 0) : video.ordem, semFonte,
    };
  },
  // O exercício que vai abrir primeiro, para a tela dizer o que falta: { texto } ou null.
  proximoDesbloqueio(curso) {
    const liberados = this.liberados(curso);
    return [...this.fixos(curso), ...this.modelos(curso)].map(ex => this.bloqueio(curso, ex, liberados)).filter(Boolean).sort((a, b) => a.ordem - b.ordem)[0] || null;
  },
  temLiberado(curso) { return this.candidatos(curso, this.liberados(curso)).length > 0; },
  // Vai de 1 a 5: começa no nível que você escolheu (Básico, até responder) e sobe com os vídeos vistos.
  nivelAlvo(curso) {
    const p = Progresso.percentualVideos(curso) / 100, ficha = Estado.curso(curso.id);
    const [, , inicio] = NIVEIS_INICIAIS.find(([id]) => id === ficha.nivel) || NIVEIS_INICIAIS[1];
    return limitar(inicio + (4.8 - inicio) * p ** 0.7 + ficha.ajuste, 1, 5);
  },
  // Assuntos das 3 últimas aulas vistas contam como "novos".
  topicosNovos(curso) {
    const visto = v => Estado.verVideo(v).visto;
    const aulas = curso.videos.filter(v => v.tipo === 'aula' && v.topicos.length && visto(v))
      .sort((a, b) => visto(b) - visto(a) || b.ordem - a.ordem).slice(0, 3).flatMap(v => v.topicos);
    const mapa = Progresso.itensRoadmap(curso).filter(i => Date.now() - Progresso.itemFeitoEm(curso, i) < 7 * 86400000).flatMap(i => i.libera);
    return new Set([...aulas, ...mapa]);
  },

  /* ---------- banco ---------- */

  fixos: curso => Catalogo.exercicios[curso.id] || [],
  modelos: curso => Catalogo.modelos[curso.id] || [],

  candidatos(curso, liberados) {
    const pode = ex => this.livre(ex, liberados);
    return [
      ...this.fixos(curso).filter(pode).map(e => ({ base: `f:${e.id}`, grupo: `f:${e.id}`, nivel: e.nivel, topicos: e.topicos })),
      ...this.modelos(curso).filter(pode).flatMap(m => m.cenarios.map((c, i) => c && { base: `m:${m.id}:${i}`, grupo: `m:${m.id}`, nivel: m.nivel, topicos: m.topicos }).filter(Boolean)),
    ];
  },
  // Curso sem nenhum exercício cadastrado não mostra a aba Exercícios.
  tem: curso => Boolean([Catalogo.exercicios, Catalogo.modelos, Catalogo.desafios].some(banco => banco[curso.id]?.length)),
  contagem(curso) {
    const liberados = this.liberados(curso), fixos = this.fixos(curso), modelos = this.modelos(curso);
    return {
      fixos: fixos.length, modelos: modelos.length, cenarios: modelos.reduce((n, m) => n + m.cenarios.filter(Boolean).length, 0),
      desafios: (Catalogo.desafios[curso.id] || []).length, liberados: this.candidatos(curso, liberados).length,
    };
  },
  // Transforma a chave no exercício completo, pronto para mostrar.
  obter(curso, chave) {
    if (!chave) return null;
    const [tipo, id, cenario, s] = chave.split(':');
    if (tipo === 'f') { const e = this.fixos(curso).find(x => x.id === id); return e ? { ...e, chave } : null; }
    const m = this.modelos(curso).find(x => x.id === id), c = m?.cenarios[Number(cenario)];
    return c ? { tipo: 'criar', nivel: m.nivel, topicos: m.topicos, requer: m.requer, ...m.gerar(c, sorteador(Number(s))), chave } : null;
  },

  /* ---------- escolha ---------- */

  escolher(curso, dia, historico, tentativa) {
    const liberados = this.liberados(curso), novos = this.topicosNovos(curso), alvo = this.nivelAlvo(curso);
    const r = sorteador(semente(`${curso.id}${dia}${tentativa}`));
    // Ritmo: novo, novo, revisão, novo, novo, revisão...
    const diasUnicos = new Set(historico.map(h => h.dia).filter(d => d !== dia)).size;
    const querRevisao = diasUnicos % 3 === 2;
    const base = chave => chave.split(':').slice(0, chave[0] === 'f' ? 2 : 3).join(':');
    const ultimaVez = {}, ultimoTopico = {}, ultimoGrupo = {};
    for (const h of historico) {
      ultimaVez[base(h.chave)] = h.dia;
      ultimoGrupo[h.chave.split(':').slice(0, 2).join(':')] = h.dia;
      (h.topicos || []).forEach(t => { ultimoTopico[t] = h.dia; });
    }
    // Feito no outro curso que tem o mesmo exercício (js/reuso.js): também fica para depois.
    for (const f of Reuso.feitasNoOutro(curso)) if (f.tipo === 'exercicio' && !(ultimaVez[base(f.id)] > f.dia)) ultimaVez[base(f.id)] = f.dia;
    const ha = quando => (quando ? diasEntre(quando, dia) : Infinity);

    let melhor = null;
    for (const c of this.candidatos(curso, liberados)) {
      const ehNovo = c.topicos.some(t => novos.has(t));
      let nota = -1.8 * Math.abs(c.nivel - alvo) + r.prox() * 1.5;
      if (ehNovo !== querRevisao) nota += 3;
      nota += Math.min(2, Math.min(14, ...c.topicos.map(t => ha(ultimoTopico[t]))) / 7);
      const vezes = ha(ultimaVez[c.base]);
      if (vezes <= 45) nota -= 12 - vezes / 6; else if (vezes < Infinity) nota -= 2;
      if (ha(ultimoGrupo[c.grupo]) <= 5) nota -= 4;
      if (!melhor || nota > melhor.nota) melhor = { ...c, nota, motivo: querRevisao && !ehNovo ? 'revisao' : 'novo' };
    }
    if (!melhor) return null;
    const chave = melhor.base[0] === 'm' ? `${melhor.base}:${r.int(1, 999999)}` : melhor.base;
    return { dia, chave, topicos: melhor.topicos, motivo: melhor.motivo };
  },

  // Devolve o exercício de hoje. Só sorteia um novo quando o dia muda ou você pede outro.
  doDia(curso, { trocar = false } = {}) {
    const dia = chaveDia(), reg = Estado.dados.exercicios[curso.id] ??= { historico: [] };
    // O de hoje só continua se ainda estiver liberado (por exemplo, se você desmarcou o vídeo).
    const guardado = reg.atual?.dia === dia && this.obter(curso, reg.atual.chave), valido = guardado && this.livre(guardado, this.liberados(curso));
    if (!valido || trocar) {
      reg.trocas = reg.atual?.dia === dia ? (reg.trocas || 0) + 1 : 0;
      const novo = this.escolher(curso, dia, reg.historico, reg.trocas);
      if (!novo) return null;
      reg.atual = novo;
      reg.historico.push(novo);
      if (reg.historico.length > 400) reg.historico.splice(0, reg.historico.length - 400);
      Estado.salvar();
    }
    return { ...this.obter(curso, reg.atual.chave), motivo: reg.atual.motivo, trocas: reg.trocas || 0 };
  },
  // Opinião opcional: fácil sobe o nível aos poucos, difícil desce.
  opinar(curso, opiniao) {
    const dados = Estado.curso(curso.id), reg = Estado.dados.exercicios[curso.id];
    const passo = { facil: 0.2, certo: 0, dificil: -0.25 };
    if (reg.atual.opiniao) dados.ajuste -= passo[reg.atual.opiniao];
    reg.atual.opiniao = opiniao;
    dados.ajuste = Math.round(limitar(dados.ajuste + passo[opiniao], -1, 1) * 100) / 100;
    Estado.salvar();
  },

  /* ---------- desafio da semana ---------- */

  daSemana(curso, { trocar = false } = {}) {
    const semana = inicioDaSemana(chaveDia()), reg = Estado.dados.desafios[curso.id] ??= { historico: [] };
    const todos = Catalogo.desafios[curso.id] || [];
    const atual = todos.find(d => d.id === reg.id), liberados = this.liberados(curso);
    if (reg.semana === semana && atual && this.livre(atual, liberados) && !trocar) return atual;
    const alvo = this.nivelAlvo(curso) + 1;
    const podem = todos.filter(d => this.livre(d, liberados));
    if (!podem.length) return null;
    // Primeiro os que você viu há mais tempo (ou nunca). Depois, os mais perto do nível.
    const ordem = d => reg.historico.lastIndexOf(d.id);
    const [escolhido] = [...podem].sort((a, b) => ordem(a) - ordem(b) || Math.abs(a.nivel - alvo) - Math.abs(b.nivel - alvo));
    Object.assign(reg, { semana, id: escolhido.id });
    reg.historico.push(escolhido.id);
    Estado.salvar();
    return escolhido;
  },
};
