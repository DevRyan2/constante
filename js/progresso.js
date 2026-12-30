/* =====================================================================
   PROGRESSO: barra do curso, foguinho, checklist, estatísticas e conquistas
   Aqui ficam só as contas. Quem desenha a tela são os arquivos telas-*.js
   Descanso, congeladores, consistência e volta ficam em constancia.js.
   ===================================================================== */

// Quanto cada coisa vale em XP. O principal são os minutos de foco.
// revisao -> pouco de propósito, e só as 5 primeiras de cada dia contam (veja xpRevisoes em memoria.js).
const XP = { minuto: 2, video: { alto: 20, medio: 10, minimo: 5 }, topico: 10, dia: 20, volta: 50, revisao: 3 };
// O que foi marcado antes da versão 4 continua valendo isto, para o seu nível nunca cair.
const XP_ANTIGO = { video: { alto: 60, medio: 30, minimo: 10 }, topico: 30 };

const Progresso = {

  /* ---------- barra de progresso (por peso) ---------- */

  // "x" é tudo que conta no progresso: um vídeo ou, em módulo sem vídeos, um tópico do roadmap.
  peso(curso, x) {
    return Estado.curso(curso.id).pesos[x.id] ?? x.peso;
  },
  // Vídeo de um item do mapa não move a barra: quem move é o item.
  ganho(curso, v) { return v.item ? '' : `+${decimal(this.vale(curso, v), 2)}%`; },
  pesoModulo(curso, modulo) {
    return Estado.curso(curso.id).pesosModulos[modulo.id] ?? modulo.peso;
  },
  visto(curso, video) {
    return Boolean(Estado.verVideo(video).visto) && !(Reuso.semRepetir && Reuso.repetido(video));
  },
  feito(curso, x) {
    return x.tipo === 'topico' ? this.topicoFeito(curso, x) : this.visto(curso, x);
  },
  soma(curso, lista) {
    return lista.reduce((t, x) => t + this.peso(curso, x), 0);
  },
  // Progresso de um módulo, de 0 a 100.
  percentualModulo(curso, modulo) {
    const { conta } = modulo, feitos = conta.filter(x => this.feito(curso, x));
    if (!conta.length) return 0;
    if (feitos.length === conta.length) return 100;
    // Evita mostrar 100% por arredondamento quando ainda falta uma parte leve.
    return Math.min(99.9, this.soma(curso, feitos) / (this.soma(curso, conta) || 1) * 100);
  },
  // Progresso do curso: cada módulo entra com o próprio peso. Os opcionais nem chegam aqui.
  percentual(curso) {
    const modulos = curso.modulos.filter(m => m.conta.length), partes = modulos.map(m => [this.pesoModulo(curso, m), this.percentualModulo(curso, m)]);
    if (!modulos.length) return 0;
    if (partes.every(([, pct]) => pct === 100)) return 100;
    const total = partes.reduce((t, [peso]) => t + peso, 0) || 1;
    return Math.min(99.9, partes.reduce((t, [peso, pct]) => t + peso * pct, 0) / total);
  },
  // Quanto um vídeo ou tópico faz a barra do curso andar, de verdade, em %.
  vale(curso, x) {
    const modulo = curso.modulos.find(m => m.conta.includes(x));
    if (!modulo) return 0;
    const total = curso.modulos.filter(m => m.conta.length).reduce((t, m) => t + this.pesoModulo(curso, m), 0) || 1;
    return this.peso(curso, x) / (this.soma(curso, modulo.conta) || 1) * this.pesoModulo(curso, modulo) / total * 100;
  },
  // Só os vídeos, sem os tópicos. Serve para medir o seu nível nos exercícios.
  percentualVideos(curso) {
    const total = this.soma(curso, curso.videos);
    return total ? this.soma(curso, curso.videos.filter(v => this.visto(curso, v))) / total * 100 : 0;
  },
  proximoVideo(curso) {
    const itens = this.itensRoadmap(curso), jaSabe = v => v.item && this.itemFeitoEm(curso, itens.find(i => i.id === v.item));   // item já marcado não pede o vídeo dele
    return curso.videos.find(v => !this.visto(curso, v) && !jaSabe(v)) || null;
  },
  // A duração que você digitou vale mais que a da lista.
  duracaoVideo(curso, video) {
    return Estado.verVideo(video).duracao || video.duracao || '';
  },
  // O link que você colou vale mais que o da lista.
  linkVideo(curso, video) {
    const seu = Estado.verVideo(video).link;
    if (/^https?:\/\//.test(seu || '')) return seu;
    // Sem o id do vídeo, leva para a playlist do curso (campo "playlist" no arquivo do curso).
    return video.youtube ? `https://www.youtube.com/watch?v=${video.youtube}` : Catalogo.cursos[video.dono]?.playlist || '';
  },
  // Para mostrar na tela: sem duração conhecida, avisa em vez de ficar em branco.
  duracaoTexto(curso, video) {
    return this.duracaoVideo(curso, video) || 'duração a confirmar';
  },
  tempoDeVideo(curso, videos) {
    return videos.reduce((t, v) => t + segundosDe(this.duracaoVideo(curso, v)), 0);
  },

  /* ---------- mapa do roadmap ---------- */

  itensRoadmap: curso => curso.roadmap?.itens || [],
  topicoFeito(curso, topico) {
    return Boolean(Reuso.temas(curso)[topico.id]);
  },
  // Quando o item ficou completo (todas as partes marcadas), ou 0.
  // Um item ligado a outro curso também fica completo quando aquele curso chega a 100%.
  itemFeitoEm(curso, item) {
    const temas = Reuso.temas(curso), marcas = item.partes.map(p => temas[p.id] || 0);
    if (marcas.every(Boolean)) return Math.max(...marcas);
    const outro = Catalogo.cursos[item.curso];
    return outro && this.percentual(outro) === 100 ? Math.max(1, ...outro.videos.map(v => Estado.verVideo(v).visto || 0)) : 0;
  },
  // "Falta aprender" de um curso sem roadmap (campo faltaAprender). Fica fora dos 100%.
  // Com "liga", a marca é guardada uma vez só, no item do mapa do outro curso, e aparece nos dois.
  itemLigado(t) {
    const outro = t.liga && Catalogo.cursos[t.liga.curso];
    return outro ? { curso: outro, item: this.itensRoadmap(outro).find(i => i.id === t.liga.item) } : null;
  },
  faltaFeito(curso, t) {
    const ligado = this.itemLigado(t);
    return ligado?.item ? Boolean(this.itemFeitoEm(ligado.curso, ligado.item)) : Boolean(Estado.curso(curso.id).temas[t.id]);
  },
  // Barra "Progresso no Roadmap": todos os tópicos que você marca, menos os opcionais.
  percentualRoadmap(curso) {
    let total = 0, feito = 0, falta = false;
    for (const item of this.itensRoadmap(curso)) {
      const pronto = this.itemFeitoEm(curso, item);
      for (const p of item.partes) {
        const peso = PESOS_ROADMAP[p.nivel];
        total += peso;
        if (pronto || this.topicoFeito(curso, p)) feito += peso; else if (peso) falta = true;
      }
    }
    return !total ? 0 : falta ? Math.min(99.9, feito / total * 100) : 100;
  },

  /* ---------- onde você está no mapa ---------- */

  modulo: (curso, id) => curso.modulos.find(m => m.id === id),
  // "Fase N" na tela é sempre a posição do módulo no mapa.
  faseNoMapa: (curso, moduloId) => curso.modulos.findIndex(m => m.id === moduloId) + 1,
  // Um bloco dentro do módulo: { numero, titulo }. Com "nomeEtapa" no mapa, conta dentro do módulo ("Etapa 2: ..."); sem ele, é "Fase N: ...".
  nomeDaEtapa(curso, modulo, e) {
    const palavra = curso.roadmap.nomeEtapa;
    if (!palavra) return { numero: e.fase, titulo: `Fase ${e.fase}: ${e.nome}` };
    const lista = [...new Set(this.itensDoModulo(modulo).map(i => i.etapa))], numero = lista.indexOf(e) + 1;
    return { numero: numero || 1, titulo: lista.length > 1 && numero ? `${palavra} ${numero}: ${e.nome}` : e.nome };
  },
  // O primeiro vídeo deste item que você ainda não viu.
  videoDoItem(curso, item) { return (item.videos || []).find(v => !this.visto(curso, v)) || null; },
  // Itens obrigatórios de um módulo em certas fases. Sem fases, todos.
  itensDoModulo: (modulo, fases) => modulo.itens.filter(i => !i.opcional && (!fases || fases.includes(i.etapa.fase))),

  // A ordem recomendada vem do roadmap. Sem ela, é um módulo depois do outro.
  passos(curso) {
    return (curso.roadmap?.rota || curso.modulos.map(m => ({ modulo: m.id }))).filter(p => this.modulo(curso, p.modulo)?.conta.length);
  },
  passoFeito(curso, passo) {
    const modulo = this.modulo(curso, passo.modulo);
    if (passo.fases) return this.itensDoModulo(modulo, passo.fases).every(i => this.itemFeitoEm(curso, i));
    return this.percentualModulo(curso, modulo) === 100 || Boolean(curso.porId[passo.ate] && this.visto(curso, curso.porId[passo.ate]));
  },
  // O primeiro passo que falta: { n, modulo, fases }. No fim do curso, null.
  passoAtual(curso) {
    const passos = this.passos(curso), n = passos.findIndex(p => !this.passoFeito(curso, p));
    return n < 0 ? null : { ...passos[n], n };
  },
  // 'feito', 'atual', 'aberto' ou 'futuro' (aparece esmaecido, mas dá para abrir).
  situacaoModulo(curso, modulo) {
    const pct = this.percentualModulo(curso, modulo), atual = this.passoAtual(curso);
    if (pct === 100) return 'feito';
    if (!atual || atual.modulo === modulo.id) return atual ? 'atual' : 'aberto';
    return pct > 0 || this.passos(curso).slice(0, atual.n).some(p => p.modulo === modulo.id) ? 'aberto' : 'futuro';
  },
  // O mesmo para uma fase dentro de um módulo.
  situacaoFase(curso, modulo, etapa) {
    const itens = this.itensDoModulo(modulo, [etapa.fase]);
    if (itens.every(i => this.itemFeitoEm(curso, i))) return 'feito';
    const atual = this.passoAtual(curso);
    if (contaVideos(modulo) && !(atual?.modulo === modulo.id && atual.fases)) return this.situacaoModulo(curso, modulo) === 'futuro' ? 'futuro' : 'aberto';
    if (atual?.modulo === modulo.id && (!atual.fases || atual.fases.includes(etapa.fase))) {
      const primeira = modulo.itens.find(i => !i.opcional && !this.itemFeitoEm(curso, i) && (!atual.fases || atual.fases.includes(i.etapa.fase)));
      if (primeira?.etapa === etapa) return 'atual';
    }
    return itens.some(i => this.itemFeitoEm(curso, i)) ? 'aberto' : 'futuro';
  },
  // O que estudar agora: { video } ou { item }. Segue a rota, e não só a lista de vídeos.
  proximo(curso) {
    const atual = this.passoAtual(curso);
    if (!atual) return null;
    const modulo = this.modulo(curso, atual.modulo);
    if (contaVideos(modulo) && !atual.fases) return { modulo, video: modulo.conta.find(v => !this.visto(curso, v)) };
    const itens = this.itensDoModulo(modulo, atual.fases);
    return { modulo, item: itens.find(i => !this.itemFeitoEm(curso, i)) || itens[0] };
  },
  // Nome do que foi estudado em uma sessão de foco: um vídeo ou um item do roadmap.
  nomeDoEstudo(curso, id) {
    return curso?.porId[id]?.titulo || this.itensRoadmap(curso || {}).find(i => i.id === id)?.nome || 'Estudo livre';
  },

  /* ---------- o que aconteceu em cada dia ---------- */
  // Em todas estas contas o curso é opcional: sem ele, soma a plataforma inteira.

  fichas(cursoId) {
    return cursoId ? [Estado.curso(cursoId)] : Object.values(Estado.dados.cursos);
  },
  sessoes(cursoId) {
    return cursoId ? Estado.dados.sessoes.filter(s => s.curso === cursoId) : Estado.dados.sessoes;
  },
  // Datas dos vídeos vistos. Sem curso, cada vídeo conta uma vez. Com curso, só os concluídos de verdade nele:
  // o que aparece feito porque foi visto no outro curso não é atividade deste (js/reuso.js).
  datasDeVideos(cursoId) {
    const curso = Catalogo.cursos[cursoId];
    const datas = curso ? curso.videos.map(v => Reuso.feitoAqui(v)) : Reuso.videos().map(v => v.visto);
    return datas.filter(Boolean).map(quando => chaveDia(new Date(quando)));
  },
  videosDoDia(dia, cursoId) {
    return this.datasDeVideos(cursoId).filter(d => d === dia).length;
  },
  segundosDoDia(dia, cursoId) {
    return this.sessoes(cursoId).filter(s => s.dia === dia).reduce((t, s) => t + s.seg, 0);
  },
  pomodorosDoDia(dia, cursoId) {
    return this.sessoes(cursoId).filter(s => s.dia === dia && s.completo).length;
  },
  // { '2026-12-15': 3000, ... } para não percorrer a lista a cada dia do gráfico.
  segundosPorDia(cursoId) {
    const mapa = {};
    for (const s of this.sessoes(cursoId)) mapa[s.dia] = (mapa[s.dia] || 0) + s.seg;
    return mapa;
  },
  videosPorDia(cursoId) {
    const mapa = {};
    for (const d of this.datasDeVideos(cursoId)) mapa[d] = (mapa[d] || 0) + 1;
    return mapa;
  },

  /* ---------- foguinho ---------- */

  // Lista as condições da regra, com quanto já foi feito no dia.
  condicoes(dia = chaveDia()) {
    const r = Estado.dados.config.regra;
    return [
      { tipo: 'pomodoros', meta: r.pomodoros, feito: this.pomodorosDoDia(dia), texto: plural(r.pomodoros, 'Pomodoro completo', 'Pomodoros completos') },
      { tipo: 'videos', meta: r.videos, feito: this.videosDoDia(dia), texto: plural(r.videos, 'vídeo assistido', 'vídeos assistidos') },
      { tipo: 'minutos', meta: r.minutos, feito: Math.floor(this.segundosDoDia(dia) / 60), texto: `${r.minutos} min de foco` },
    ].filter(c => c.meta > 0).map(c => ({ ...c, ok: c.feito >= c.meta }));
  },
  // Atualiza se o dia fechou. Dias passados nunca são reabertos: mudar a regra não apaga o histórico.
  avaliarDia(dia = chaveDia()) {
    const condicoes = this.condicoes(dia);
    const cumpriu = condicoes.length > 0 && (Estado.dados.config.regra.modo === 'todas' ? condicoes.every(c => c.ok) : condicoes.some(c => c.ok))
      || this.diaPequeno(dia) && this.condicoesMinimas(dia).some(c => c.ok)
      || Pratica.doDia(dia) > 0   // uma prática feita (exercício ou desafio) também fecha o dia
      || DadosIngles.cumpriuMeta(dia)   // a meta de cartões de Inglês do dia (padrão: 10) também
      || DadosCederj.fechaODia(dia);   // e uma tarefa do plano do Cederj
    // Estudou em um dia congelado ou de descanso? O congelador e o descanso voltam para você.
    if (cumpriu) { const d = Estado.dia(dia); d.fechado = true; delete d.congelado; delete d.descanso; }
    else if (dia === chaveDia()) delete Estado.dia(dia).fechado;
    return cumpriu;
  },
  // Percorre os dias e devolve cada sequência encontrada: [{ tamanho, fim }]
  sequencias() {
    const dias = Object.keys(Estado.dados.dias).filter(d => { const x = Estado.dados.dias[d]; return x.fechado || x.congelado || x.descanso; }).sort();
    const lista = [];
    let anterior = null;
    for (const dia of dias) {
      if (!anterior || somarDias(anterior, 1) !== dia) lista.push({ tamanho: 0, fim: dia });
      const atual = lista.at(-1);
      if (Estado.dados.dias[dia].fechado) atual.tamanho++;   // dia congelado ou de descanso segura, mas não soma
      atual.fim = dia;
      anterior = dia;
    }
    return lista;
  },
  sequencia() {
    const hoje = chaveDia(), lista = this.sequencias(), ultima = lista.at(-1);
    const viva = ultima && (ultima.fim === hoje || ultima.fim === somarDias(hoje, -1));
    const fechouHoje = Boolean(Estado.dados.dias[hoje]?.fechado);
    const atual = viva ? ultima.tamanho : 0;
    return {
      atual, fechouHoje,
      recorde: Math.max(0, ...lista.map(s => s.tamanho)),
      recordeAnterior: Math.max(0, ...lista.slice(0, viva ? -1 : undefined).map(s => s.tamanho)),
    };
  },
  // Roda ao abrir o site: cobre os dias perdidos se der para cobrir TODOS eles.
  // A ordem é: descanso da semana, congelador do mês e, por último, congelador ganho.
  aplicarCongelador() {
    const hoje = chaveDia(), ultima = this.sequencias().at(-1);
    if (!ultima || !ultima.tamanho) return null;
    const perdidos = [];
    for (let d = somarDias(ultima.fim, 1); d < hoje; d = somarDias(d, 1)) perdidos.push(d);
    if (!perdidos.length) return null;
    const { ativo, porMes } = Estado.dados.config.congelador, usados = {}, cobertos = [];
    let guardados = this.congeladoresGuardados();
    for (const d of perdidos) {
      const mes = d.slice(0, 7);
      usados[mes] ??= this.congeladoresUsados(mes);
      if (this.descansoPlanejado(d)) cobertos.push([d, 'descanso', true]);
      else if (ativo && usados[mes] < porMes) { usados[mes]++; cobertos.push([d, 'congelado', true]); }
      else if (ativo && guardados > 0) { guardados--; cobertos.push([d, 'congelado', 'ganho']); }
      else return { salvou: false, dias: perdidos.length, tamanho: ultima.tamanho, desde: ultima.fim };
    }
    for (const [d, campo, valor] of cobertos) Estado.dia(d)[campo] = valor;
    Estado.salvar();
    return { salvou: true, dias: perdidos.length, tamanho: ultima.tamanho, desde: ultima.fim };
  },

  /* ---------- checklist do dia (cada curso tem a sua) ---------- */

  tarefas(curso, dia = chaveDia()) {
    const registro = Estado.verLista(curso.id, dia);
    // Sem nenhum exercício liberado ainda, não dá para cobrar "Abrir o exercício do dia".
    return Estado.curso(curso.id).tarefas.filter(t => t.tipo !== 'exercicio' || Recomendador.temLiberado(curso)).map(t => {
      const meta = Math.max(1, t.meta || 1);
      const automatica = {
        videos: [`Assistir ${plural(meta, 'vídeo', 'vídeos')}`, () => this.videosDoDia(dia, curso.id)],
        pomodoros: [`Completar ${plural(meta, 'Pomodoro', 'Pomodoros')}`, () => this.pomodorosDoDia(dia, curso.id)],
        minutos: [`Estudar ${meta} minutos com foco`, () => Math.floor(this.segundosDoDia(dia, curso.id) / 60)],
        exercicio: ['Abrir o exercício do dia', () => (registro.exercicio ? 1 : 0)],
      }[t.tipo];
      if (!automatica) return { ...t, texto: t.texto || 'Tarefa', auto: false, meta: 1, feito: registro.tarefas?.[t.id] ? 1 : 0, ok: Boolean(registro.tarefas?.[t.id]) };
      const feito = automatica[1]();
      const alvo = t.tipo === 'exercicio' ? 1 : meta;
      return { ...t, texto: automatica[0], auto: true, meta: alvo, feito, ok: feito >= alvo };
    });
  },

  /* ---------- estatísticas ---------- */

  totais(cursoId) {
    const porDia = this.segundosPorDia(cursoId), hoje = chaveDia(), semana = inicioDaSemana(hoje), mes = hoje.slice(0, 7), ano = hoje.slice(0, 4);
    const t = { hoje: porDia[hoje] || 0, semana: 0, mes: 0, ano: 0, tudo: 0, diasAtivos: Object.keys(porDia).length };
    for (const [dia, seg] of Object.entries(porDia)) {
      if (dia >= semana && dia <= hoje) t.semana += seg;
      if (dia.startsWith(mes)) t.mes += seg;
      if (dia.startsWith(ano)) t.ano += seg;
      t.tudo += seg;
    }
    return t;
  },
  // Intensidade do dia no calendário, de 0 a 4. Cada vídeo vale como 10 minutos de foco.
  intensidade(segundos, videos) {
    const pontos = segundos / 60 + videos * 10, meta = Math.max(1, Estado.dados.config.metaMinutos);
    if (!pontos) return 0;
    const r = pontos / meta;
    return r < 0.5 ? 1 : r < 1 ? 2 : r < 1.5 ? 3 : 4;
  },
  tempoPorCurso() {
    const mapa = {};
    for (const s of Estado.dados.sessoes) mapa[s.curso || 'livre'] = (mapa[s.curso || 'livre'] || 0) + s.seg;
    return Object.entries(mapa).sort((a, b) => b[1] - a[1]);
  },
  // Segundos de foco em cada módulo de um curso: [[moduloId, segundos]]
  tempoPorModulo(cursoId) {
    const mapa = {};
    // Vale o módulo em que o vídeo está hoje: ele pode ter mudado de módulo depois do foco.
    const curso = Catalogo.cursos[cursoId], onde = s => curso?.modulos[curso.porId[s.video]?.modulo]?.id || s.modulo || '';
    for (const s of this.sessoes(cursoId)) mapa[onde(s)] = (mapa[onde(s)] || 0) + s.seg;
    return Object.entries(mapa).sort((a, b) => b[1] - a[1]);
  },
  // Os vídeos mais estudados, de um curso ou de todos: [[cursoId, videoId, segundos]]
  rankingVideos(cursoId) {
    const mapa = {};
    for (const s of this.sessoes(cursoId)) { const k = `${s.curso || ''}|${s.video || ''}`; mapa[k] = (mapa[k] || 0) + s.seg; }
    return Object.entries(mapa).sort((a, b) => b[1] - a[1]).map(([k, seg]) => [...k.split('|'), seg]);
  },
  tempoPorVideo(cursoId) {
    const mapa = {};
    for (const s of Estado.dados.sessoes) if (s.curso === cursoId) mapa[s.video || ''] = (mapa[s.video || ''] || 0) + s.seg;
    return Object.entries(mapa).sort((a, b) => b[1] - a[1]);
  },

  /* ---------- nível e XP (somam todos os cursos) ---------- */

  // Nada disto é salvo: a conta é refeita a partir do histórico, então o que você já fez conta.
  xp() {
    let total = Math.floor(this.totais().tudo / 60) * XP.minuto;
    const tabela = quando => quando < Estado.dados.xpDesde ? XP_ANTIGO : XP;
    for (const v of Reuso.videos()) total += tabela(v.visto).video[nivelParaXp(v.video) || 'minimo'];
    for (const quando of Reuso.temasFeitos()) total += tabela(quando).topico;
    return total + Object.values(Estado.dados.dias).filter(d => d.fechado).length * XP.dia + this.voltasPremiadas().length * XP.volta + this.xpRevisoes() + Pratica.xp() + Caderno.xp() + Missoes.xp() + DadosIngles.xp() + DadosCederj.xp();
  },
  // Cada nível pede 100 XP a mais que o anterior: 100, 200, 300...
  nivel(xp = this.xp()) {
    const inicio = n => 50 * n * (n - 1), n = Math.floor((1 + Math.sqrt(1 + xp * 0.08)) / 2 + 1e-9);
    return { n, xp, falta: inicio(n + 1) - xp, pct: (xp - inicio(n)) / (inicio(n + 1) - inicio(n)) * 100 };
  },

  /* ---------- conquistas ---------- */

  // raridade (o nível da conquista, pela dificuldade real): 0 comum (bronze), 1 rara (prata), 2 épica (roxo), 3 lendária (dourado).
  // Não é salvo nos dados e não muda o XP: só a cor e a ordem. texto: como se ganha (sem ele, usa a meta e a unidade).
  // surpresa: não aparece em "próxima conquista", porque depende de um dia difícil ou de uma falta.
  // desenho -> um nome de js/desenhos.js. Sem ele, vale DESENHO_DA_CONQUISTA (uma linha por conquista).
  conquista(id, grupo, nome, icone, valor, meta, unidade, raridade = 0, { texto, surpresa = false, desenho = '' } = {}) {
    texto ||= `${decimal(meta, 0)}${unidade.startsWith('%') ? '' : ' '}${unidade}`;
    return { id, grupo, nome, icone, valor, meta, unidade, raridade, texto, surpresa, desenho, ganhou: Boolean(Estado.dados.conquistas[id]), atingiu: valor >= meta };
  },
  // As que valem para a plataforma inteira, somando todos os cursos.
  conquistasGerais() {
    const seq = this.sequencia(), horas = this.totais().tudo / 3600, c = this.conquista, { sessoes, dias: porDia, plano, porque } = Estado.dados;
    const completos = sessoes.filter(s => s.completo), dias = Object.values(porDia), voltas = this.voltas();
    const listas = dias.filter(d => Object.values(d.listas || {}).some(l => l.checklist)).length;
    const doDia = {};
    for (const s of completos) doDia[s.dia] = (doDia[s.dia] || 0) + 1;
    const videos = this.datasDeVideos().length, modulos = Reuso.modulosCompletos();
    const voltei = voltas.some(v => v.fora >= Estado.dados.config.apoio.retornoDias);
    const { resumos, revisoes, longas } = this.memoria(), anotados = this.diasAnotados().length, semanas = this.semanasCumpridas(), olhadas = Object.values(Estado.dados.semanas).filter(s => s.olhada && s.olhada !== 'pulou').length;
    // De um recurso desligado em Ajustes só aparecem as que você já ganhou.
    const seLigado = (recurso, lista) => lista.filter(x => x.ganhou || apoio()[recurso]);
    const unica = (id, grupo, nome, icone, valor, texto, raridade = 0, surpresa = false) => c(id, grupo, nome, icone, valor ? 1 : 0, 1, '', raridade, { texto, surpresa });
    return [
      ...[[1, 'Primeira Faísca', 0], [3, 'Chama Acesa', 0], [7, 'Semana de Fogo', 1], [14, 'Fogueira', 1], [21, 'Hábito em Formação', 1], [30, 'Mês Imparável', 2], [60, 'Dois meses', 2], [66, 'Hábito Automático', 2], [100, 'Centurião', 3], [365, 'Um Ano de Fogo', 3]]
        .map(([n, nome, r]) => c(`seq-${n}`, 'Constância', nome, 'fogo', seq.recorde, n, n === 1 ? 'dia de estudo' : 'dias seguidos', r, n === 66 ? { texto: '66 dias seguidos, a média para um hábito pegar' } : {})),
      c('listas-7', 'Constância', 'Sete checklists', 'lista', listas, 7, 'checklists completas'),
      c('listas-30', 'Constância', 'Trinta checklists', 'lista', listas, 30, 'checklists completas', 1),
      unica('descanso-saudavel', 'Constância', 'Dia de Descanso Saudável', 'lua', this.segurou('descanso'), 'Descansar no dia planejado e seguir com a sequência', 0, true),
      ...seLigado('semana', [[1, 'Semana Cumprida', 0], [4, 'Quatro Semanas', 1], [12, 'Doze Semanas', 2]].map(([n, nome, r]) => c(`semana-${n}`, 'Constância', nome, 'agenda', semanas, n, n === 1 ? 'semana com a meta cumprida' : 'semanas com a meta cumprida, seguidas ou não', r))),

      unica('nunca-duas-vezes', 'Volta por cima', 'Nunca Duas Vezes', 'trocar', voltas.some(v => v.fora === 1), 'Faltar um dia e voltar no seguinte', 0, true),
      unica('volta-por-cima', 'Volta por cima', 'Volta por Cima', 'enviar', voltei, 'Voltar a estudar depois de uma pausa', 1, true),
      unica('fenix', 'Volta por cima', 'Fênix', 'fogo', voltas.some(v => v.fora >= 7 && [1, 2].every(n => porDia[somarDias(v.dia, n)]?.fechado)), 'Voltar depois de 7 dias ou mais e estudar 3 dias seguidos', 2, true),
      unica('dia-dificil', 'Volta por cima', 'Dia Difícil Vencido', 'sol', dias.some(d => d.dificil && d.fechado), 'Cumprir o dia mínimo em um dia difícil', 0, true),
      unica('sobrevivente', 'Volta por cima', 'Sobrevivente', 'gelo', this.segurou('congelado'), 'Usar um congelador e continuar', 0, true),

      c('pomo-1', 'Foco', 'Primeiro Foco', 'alvo', completos.length, 1, 'Pomodoro completo'),
      c('pomo-100', 'Foco', 'Cem Pomodoros', 'alvo', completos.length, 100, 'Pomodoros completos', 1),
      c('foco-profundo', 'Foco', 'Foco Profundo', 'alvo', Math.max(0, ...Object.values(doDia)), 4, 'Pomodoros em um dia', 1),
      unica('sem-distracao', 'Foco', 'Sem Distração', 'alvo', completos.some(s => s.direto), 'Completar um Pomodoro sem pausar'),
      c('hora-marcada', 'Foco', 'Hora Marcada', 'relogio', this.planoSeguido(), 7, 'dias seguidos no horário do seu plano', 1),
      ...[[1, 'Primeira hora', 0], [10, 'Dez horas', 0], [50, 'Cinquenta horas', 1], [100, 'Cem horas', 2], [250, 'Duzentas e cinquenta horas', 2], [500, 'Quinhentas horas', 3], [1000, 'Mil horas', 3]]
        .map(([n, nome, r]) => c(`horas-${n}`, 'Foco', nome, 'relogio', horas, n, n === 1 ? 'hora de foco' : 'horas de foco', r)),

      ...[[10, 'Dez vídeos', 0], [50, 'Cinquenta vídeos', 1], [100, 'Cem vídeos', 2]].map(([n, nome, r]) => c(`videos-${n}`, 'Progresso', nome, 'play', videos, n, 'vídeos assistidos', r)),
      c('modulos-3', 'Progresso', 'Colecionador de Módulos', 'mapa', modulos, 3, 'módulos completos', 2),

      // Projetos e desafios práticos (js/pratica.js e js/projetos.js). Contam o que você construiu, nunca horas a mais.
      ...this.conquistasDeProjetos(c, unica),
      ...Chefao.conquistas(c),
      ...this.conquistasDeIngles(c),

      ...seLigado('resumo', [c('resumo-1', 'Memória', 'Com Minhas Palavras', 'ideia', resumos, 1, 'resumo de vídeo'), c('resumo-20', 'Memória', 'Caderno da Memória', 'ideia', resumos, 20, 'resumos de vídeos', 1)]),
      ...seLigado('revisoes', [
        c('revisao-1', 'Memória', 'Puxando da Memória', 'trocar', revisoes, 1, 'revisão feita'),
        c('revisao-50', 'Memória', 'Memória Treinada', 'trocar', revisoes, 50, 'revisões feitas', 1),
        c('memoria-longa', 'Memória', 'Longo Prazo', 'ideia', longas, 1, '', 1, { texto: 'Lembrar do mesmo vídeo nas 4 revisões' }),
        c('memoria-longa-20', 'Memória', 'Memória de Elefante', 'ideia', longas, 20, 'vídeos lembrados nas 4 revisões', 2),
        ...Caderno.conquistas(c, unica),
      ]),

      unica('planejador', 'Reflexão', 'Planejador', 'lista', plano.criadoEm, 'Montar o seu plano se-então'),
      unica('meu-porque', 'Reflexão', 'Meu Porquê', 'ideia', porque.em, 'Escrever por que você estuda'),
      ...seLigado('vitorias', [c('aprendi-7', 'Reflexão', 'Uma Linha por Dia', 'nota', anotados, 7, 'dias com algo anotado'), c('aprendi-30', 'Reflexão', 'Diário de Bordo', 'nota', anotados, 30, 'dias com algo anotado', 1)]),
      ...seLigado('domingo', [c('domingo-4', 'Reflexão', 'Olhar a Semana', 'agenda', olhadas, 4, 'semanas revisadas', 1)]),
      ...seLigado('carta', [
        unica('carta', 'Reflexão', 'Carta para o Futuro', 'enviar', Estado.dados.cartas.length, 'Escrever uma carta para você ler depois'),
        unica('carta-aberta', 'Reflexão', 'Cápsula do Tempo', 'enviar', Estado.dados.cartas.some(x => x.aberta), 'Abrir uma carta que você escreveu', 1, true),
      ]),
    ];
  },
  // Curso de Inglês (cartões). Ficam só no seu Constante: não vão para o perfil público (conquistaPublica).
  conquistasDeIngles(c) {
    const t = DadosIngles.contar(), dias = DadosIngles.diasSeguidos(), respondidos = DadosIngles.dados().revisoes.length;
    const a1 = DeckIngles.indice ? Math.max(1, DeckIngles.total('A1') - DadosIngles.suspensosDoNivel('A1')) : 1225;
    return [
      c('ingles-cartao-1', 'Inglês', 'Primeiro Cartão', 'cartas', respondidos, 1, 'cartão respondido'),
      ...[[100, 'Cem Palavras', 1], [500, 'Quinhentas Palavras', 2], [1000, 'Mil Palavras', 3]].map(([n, nome, r]) => c(`ingles-palavras-${n}`, 'Inglês', nome, 'idioma', t.aprendidas, n, 'palavras aprendidas', r)),
      c('ingles-dias-7', 'Inglês', 'Semana de Cartões', 'cartas', dias, 7, 'dias seguidos com cartões', 1),
      c('ingles-a1', 'Inglês', 'A1 Dominado', 'idioma', t.dominadas.A1 || 0, a1, '', 2, { texto: 'Dominar todos os cartões do nível A1 (lembrados com intervalo de 21 dias ou mais)' }),
    ];
  },
  // Vestibular Cederj: as 11 da ficha do curso. Só aparecem para quem usa o curso, e também ficam só no seu Constante.
  // Depois de ganha, a regra não é mais conferida (a conta das provas é a parte cara).
  conquistasDoCederj() {
    if (!DadosCederj.usado()) return [];
    return CursoCederj.conquistas.map(x => {
      const id = `${CursoCederj.id}-${x.id}`, { medida, numero } = RegrasCederj.ler(x.regra), pct = medida === 'aula' ? 100 : 1;
      const { valor, cumpriu } = Estado.dados.conquistas[id] ? { valor: numero, cumpriu: true } : RegrasCederj.conferir(x.regra);
      return { ...this.conquista(id, CursoCederj.nome, x.nome, 'capelo', valor * pct, numero * pct, pct > 1 ? '% de acerto' : '', x.nivel, { texto: x.texto, desenho: x.desenho }), atingiu: cumpriu };
    });
  },
  conquistasDeProjetos(c, unica) {
    const feitos = Pratica.feitos(), desafios = feitos.filter(f => f.tipo === 'desafio'), exercicios = feitos.filter(f => f.tipo === 'exercicio');
    const projetos = Projetos.lista(), dados = f => (Catalogo.praticos[f.curso] || []).find(x => x.id === f.id);
    return [
      c('maos-na-massa', 'Projetos', 'Mãos na Massa', 'ferramenta', desafios.length, 1, 'desafio prático feito'),
      c('construtor', 'Projetos', 'Construtor', 'ferramenta', desafios.length, 5, 'desafios práticos feitos', 1),
      c('obra-completa', 'Projetos', 'Obra Completa', 'ferramenta', desafios.length, 15, 'desafios práticos feitos', 2),
      c('praticante', 'Projetos', 'Praticante', 'alvo', exercicios.length, 10, 'exercícios feitos na prática'),
      c('relampago', 'Projetos', 'Relâmpago', 'raio', desafios.filter(f => dados(f)?.tempo === '15 min').length, 3, 'desafios de 15 minutos'),
      unica('automatizador', 'Projetos', 'Automatizador', 'ferramenta', desafios.some(f => dados(f)?.automacao), 'Fazer um desafio que automatiza algo do computador', 1),
      c('portfolio-vivo', 'Projetos', 'Portfólio Vivo', 'estrela', projetos.filter(p => p.link).length, 3, 'projetos com link na vitrine', 1),
      unica('projeto-de-fase', 'Projetos', 'Projeto de Fase', 'bandeira', projetos.some(p => p.origem === 'fase'), 'Registrar um projeto de fase do mapa', 2),
      c('vitrine-cheia', 'Projetos', 'Vitrine Cheia', 'coroa', projetos.length, 10, 'projetos na vitrine', 3),
      unica('turbinado', 'Projetos', 'Turbinado', 'raio', desafios.some(f => f.turbinada), 'Fazer a versão turbinada de um desafio', 2, true),
      ...ChecklistCarreira.conquistas(unica),   // js/checklist-carreira.js
    ];
  },
  // As de um curso. O roadmap só entra se o curso tiver um. Curso ainda vazio não tem nenhuma.
  conquistasDoCurso(curso) {
    if (!curso.modulos.some(m => m.conta.length)) return [];
    // "repetida": atingida só porque o conteúdo em comum foi feito no outro curso. A conquista é sua do mesmo jeito,
    // mas não conta de novo para as molduras e os títulos (js/visual-catalogo.js).
    const c = (...x) => this.conquista(...x), com = (x, real) => Object.assign(x, { repetida: x.atingiu && real < x.meta });
    const pct = this.percentual(curso), pctReal = Reuso.percentualSemRepetir(curso), mapa = this.percentualRoadmap(curso);
    const notas = curso.videos.filter(v => Estado.verVideo(v).nota?.trim()).length;
    const vistos = curso.videos.filter(v => this.visto(curso, v)).length, vistosReais = curso.videos.filter(v => this.visto(curso, v) && !Reuso.repetido(v)).length;
    return [
      com(c(`${curso.id}-video-1`, curso.nome, 'Primeiro Vídeo', 'play', vistos, 1, 'vídeo assistido'), vistosReais),
      ...[[25, 1], [50, 2], [75, 2], [100, 3]].map(([n, r]) => com(c(`${curso.id}-pct-${n}`, curso.nome, n === 100 ? 'Curso completo' : `${n}% do curso`, 'bandeira', pct, n, '% concluído', r), pctReal)),
      ...(curso.modulos.length > 1 ? curso.modulos.filter(m => m.conta.length).map(m => com(c(`${curso.id}-mod-${m.id}`, curso.nome, `${m.nome}: completo`, m.icone || 'bandeira', this.percentualModulo(curso, m), 100, '% do módulo', 1), Reuso.moduloSemRepetir(curso, m))) : []),
      // Curso feito com o conteúdo de outro: anotação e mapa já têm conquista no curso de onde o conteúdo vem.
      // Mapa sem itens para marcar (só os módulos, como no JavaScript): sem conquista de mapa, que nunca andaria.
      ...(this.itensRoadmap(curso).length && !curso.fonte ? [
        c(`${curso.id}-trilha-25`, curso.nome, 'Além do curso', 'mapa', mapa, 25, '% do mapa', 1),
        c(`${curso.id}-trilha-100`, curso.nome, 'Mapa completo', 'mapa', mapa, 100, '% do mapa', 3),
      ] : []),
      ...(curso.fonte ? [] : [c(`${curso.id}-notas-10`, curso.nome, 'Caderno cheio', 'nota', notas, 10, 'vídeos com anotação')]),
    ];
  },
  // Sem curso: a central completa. Com curso: as gerais mais as dele (as do Cederj só na central).
  listaConquistas(curso) {
    return [...this.conquistasGerais(), ...(curso ? [] : this.conquistasDoCederj()), ...(curso ? [curso] : Object.values(Catalogo.cursos)).flatMap(c => this.conquistasDoCurso(c))];
  },
  // As mais perto de sair. No empate, a mais comum vem antes.
  proximasConquistas(curso, quantas = 3) {
    const falta = c => c.valor / c.meta;
    return this.listaConquistas(curso).filter(c => !c.ganhou && !c.atingiu && !c.surpresa).sort((a, b) => falta(b) - falta(a) || a.raridade - b.raridade || a.meta - b.meta).slice(0, quantas);
  },

  /* ---------- verificação geral ---------- */

  // Chame depois de qualquer mudança. Atualiza o dia e devolve o que merece comemoração.
  verificar({ silencioso = false } = {}) {
    const hoje = chaveDia(), eventos = [], cel = Estado.dados.celebrados;
    this.avaliarDia(hoje);
    Missoes.conferir({ silencioso });   // missões da semana (js/missoes.js). Antes do nível e das molduras, que dependem delas
    const seq = this.sequencia();

    if (seq.fechouHoje && cel.dia !== hoje) {
      cel.dia = hoje;
      eventos.push({ tipo: 'dia', ...this.mensagemDoDia(seq, this.congeladoresGuardados() > this.congeladoresGuardados(hoje)) });
    }
    if (seq.fechouHoje && seq.recordeAnterior > 0 && seq.atual === seq.recordeAnterior + 1 && cel.recorde !== hoje) {
      cel.recorde = hoje;
      eventos.push({ tipo: 'recorde', grande: true, titulo: 'Novo recorde!', texto: `Você nunca tinha chegado a ${seq.atual} dias seguidos.` });
    }
    this.conferirSemana(eventos);
    this.conferirMarcos(eventos);
    for (const curso of Object.values(Catalogo.cursos)) {
      const tarefas = this.tarefas(curso), chave = `checklist-${curso.id}`;
      if (tarefas.length && tarefas.every(t => t.ok)) {
        Estado.lista(curso.id, hoje).checklist = true;
        if (cel[chave] !== hoje) {
          cel[chave] = hoje;
          eventos.push({ tipo: 'checklist', grande: true, titulo: 'Checklist completa', texto: `Tudo que você planejou para hoje em ${curso.nome} está feito.` });
        }
      } else if (Estado.verLista(curso.id, hoje).checklist) delete Estado.lista(curso.id, hoje).checklist;
    }

    for (const c of this.listaConquistas()) {
      if (!c.atingiu || c.ganhou) continue;
      Estado.dados.conquistas[c.id] = Date.now();
      if (c.id.endsWith('-pct-100')) eventos.push({ tipo: 'curso', grande: true, icone: 'trofeu', conquista: c, titulo: `${c.grupo}: curso completo!`, texto: 'Você passou por tudo. Que jornada.' });
      else if (c.id.includes('-mod-')) eventos.push({ tipo: 'modulo', grande: true, icone: c.icone, conquista: c, titulo: c.nome, texto: `Mais um módulo de ${c.grupo} concluído.` });
      else eventos.push({ tipo: 'conquista', grande: true, icone: c.icone, conquista: c, titulo: c.nome, texto: `${c.texto}.`, raridade: c.raridade });
    }
    const { n } = this.nivel();
    if (n > (cel.nivel || 1)) {
      cel.nivel = n;
      eventos.push({ tipo: 'nivel', grande: true, icone: 'faisca', titulo: `Nível ${n}`, texto: 'Todo o seu estudo, em qualquer curso, soma aqui.' });
    }
    eventos.push(...Visual.conferir({ silencioso }));   // molduras e títulos novos (js/visual.js). Antes do fogo: é ele quem marca a primeira conta como feita
    Fogo.conferir();   // guarda o maior estágio do fogo e marca a comemoração de um estágio novo (js/fogo.js)
    Estado.salvar();
    return silencioso ? [] : eventos;
  },
};
