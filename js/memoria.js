/* =====================================================================
   MEMÓRIA E DIÁRIO: as regras do que você lembra, anota e planeja
   ---------------------------------------------------------------------
   Resumo do vídeo, revisões, vitórias do dia, semana, marcos e mensagens.
   Aqui ficam só as contas. As telas estão em telas-memoria.js.

   Nada aqui é obrigatório, e nada que espera é chamado de atraso.
   ===================================================================== */

// Quantos dias depois do resumo cada revisão aparece.
const PASSOS_REVISAO = [1, 3, 7, 21];
const MAXIMO_REVISOES = 5;   // por dia. Em Ajustes dá para diminuir, nunca aumentar
const XP_REVISAO_DESDE = '2026-12-16';   // revisões feitas antes deste dia continuam sem XP, como eram
const CAMINHO_MODULO = { 25: 'Um quarto do módulo já é seu.', 50: 'Você chegou na metade.', 75: 'Falta só um quarto.' };

Object.assign(Progresso, {

  /* ---------- resumo e revisões ---------- */

  // Tudo que está salvo de vídeos, com o vídeo do curso dono: [{ curso, video, dados }]
  videosSalvos() {
    return Object.entries(Estado.dados.cursos).flatMap(([id, ficha]) => Object.entries(ficha.videos)
      .map(([v, dados]) => {
        const video = Catalogo.cursos[id]?.porId[v], curso = video && Catalogo.cursos[Reuso.cursoDe(video)];
        // Vídeo de dois cursos: aparece uma vez, pelo curso em que foi concluído primeiro (js/reuso.js).
        return curso?.porId[v] ? { curso, video: curso.porId[v], dados } : { curso: Catalogo.cursos[id], video, dados };
      }).filter(x => x.video));
  },
  // O resumo coloca o vídeo nas revisões. Apagar o texto tira, a não ser que você tenha usado "Colocar na revisão".
  guardarResumo(video, texto) {
    const d = Estado.video(video), limpo = texto.trim();
    if (!limpo) { delete d.resumo; return; }
    d.resumo = { texto: limpo, em: d.resumo?.em || Date.now() };
    d.rev ??= { passo: 0, proxima: somarDias(chaveDia(), PASSOS_REVISAO[0]), feitas: [] };
  },
  // O botão "Colocar na revisão" aparece em vídeo assistido que não está num ciclo e ainda não fez as 4 revisões.
  podeRevisar(dados) {
    return Boolean(dados.visto) && !dados.rev?.proxima && !(dados.rev?.passo >= PASSOS_REVISAO.length);
  },
  // Começa o ciclo de 1, 3, 7 e 21 dias, mesmo sem resumo. "pedida" guarda que foi você que pediu.
  // As revisões que você já fez desse vídeo continuam contadas.
  colocarNaRevisao(video) {
    const d = Estado.video(video);
    d.rev = { passo: 0, proxima: somarDias(chaveDia(), PASSOS_REVISAO[0]), feitas: d.rev?.feitas || [], pedida: true };
  },
  // Todas as do dia: vídeos e Caderno de erros (js/caderno.js).
  revisoesDoDia(dia = chaveDia()) {
    return this.revisoesDeVideo(dia) + Caderno.revisoesDoDia(dia);
  },
  revisoesDeVideo(dia) {
    return this.videosSalvos().reduce((t, x) => t + (x.dados.rev?.feitas || []).filter(d => d === dia).length, 0);
  },
  // As de hoje, da que espera há mais tempo para a mais nova. O que passa do limite fica para outro dia, em silêncio.
  revisoesDeHoje() {
    if (!apoio().revisoes) return [];
    const hoje = chaveDia(), limite = limitar(apoio().revisoesPorDia, 1, MAXIMO_REVISOES) - this.revisoesDoDia(hoje);
    const videos = this.videosSalvos().filter(({ dados }) => dados.visto && (dados.resumo?.texto || dados.rev?.pedida) && dados.rev?.proxima && dados.rev.proxima <= hoje).map(x => ({ ...x, proxima: x.dados.rev.proxima }));
    // As do caderno entram na mesma fila (no máximo 3 por dia) e têm o campo "caderno".
    const caderno = Caderno.paraHoje(hoje), lista = [...videos, ...caderno].sort((a, b) => a.proxima.localeCompare(b.proxima)).slice(0, Math.max(0, limite));
    // Com muitos vídeos esperando, o caderno ainda tem uma vaga garantida por dia.
    if (lista.length && caderno.length && !lista.some(x => x.caderno) && !Caderno.revisoesDoDia(hoje)) lista[lista.length - 1] = caderno[0];
    return lista;
  },
  // XP das revisões: pouco, e no máximo 5 por dia. Só conta o que foi feito desde que a novidade chegou.
  xpRevisoes() {
    if (!apoio().xpRevisao) return 0;
    const porDia = {};
    for (const x of this.videosSalvos()) for (const d of x.dados.rev?.feitas || []) if (d >= XP_REVISAO_DESDE) porDia[d] = (porDia[d] || 0) + 1;
    return Object.values(porDia).reduce((t, n) => t + Math.min(n, MAXIMO_REVISOES), 0) * XP.revisao;
  },
  // Quanto XP as revisões ainda podem dar hoje.
  xpRevisaoHoje() {
    const hoje = chaveDia();
    return apoio().xpRevisao && hoje >= XP_REVISAO_DESDE ? Math.min(this.revisoesDeVideo(hoje), MAXIMO_REVISOES) * XP.revisao : 0;
  },
  // Lembrou: a próxima fica mais longe. Quis ver de novo: volta amanhã. Os dois valem como revisão feita.
  responderRevisao(video, lembrou) {
    const { rev } = Estado.video(video), hoje = chaveDia();
    rev.feitas.push(hoje);
    if (!lembrou) { rev.proxima = somarDias(hoje, 1); return; }
    rev.passo++;
    rev.proxima = rev.passo < PASSOS_REVISAO.length ? somarDias(hoje, PASSOS_REVISAO[rev.passo] - PASSOS_REVISAO[rev.passo - 1]) : '';
  },
  memoria() {
    const salvos = this.videosSalvos(), revs = salvos.map(x => x.dados.rev).filter(Boolean);
    return { resumos: salvos.filter(x => x.dados.resumo?.texto).length, revisoes: revs.reduce((t, r) => t + (r.feitas || []).length, 0), longas: revs.filter(r => r.passo >= PASSOS_REVISAO.length).length };
  },

  /* ---------- vitórias do dia ---------- */

  // Sai tudo do que já está registrado. Você não preenche nada: [[ícone, texto]]
  vitorias(dia = chaveDia()) {
    const d = Estado.dados.dias[dia] || {}, no = quando => quando && chaveDia(new Date(quando)) === dia;
    const videos = this.videosDoDia(dia), foco = this.segundosDoDia(dia), revisoes = this.revisoesDoDia(dia);
    const topicos = Reuso.temasFeitos().filter(no).length;
    const resumos = this.videosSalvos().filter(x => no(x.dados.resumo?.em)).length, conquistas = Object.values(Estado.dados.conquistas).filter(no).length;
    return [
      d.fechado && d.dificil && ['lua', 'Venceu um dia difícil'],
      d.fechado && this.foraAntes(dia) > 0 && ['sol', 'Voltou a estudar'],
      videos && ['play', plural(videos, 'vídeo', 'vídeos')],
      foco >= 60 && ['relogio', `${duracao(foco)} de foco`],
      revisoes && ['trocar', plural(revisoes, 'revisão', 'revisões')],
      Pratica.doDia(dia) && ['ferramenta', plural(Pratica.doDia(dia), 'prática', 'práticas')],
      topicos && ['mapa', plural(topicos, 'tópico', 'tópicos')],
      DadosCederj.tarefasDoDia(dia) && ['capelo', plural(DadosCederj.tarefasDoDia(dia), 'tarefa do Cederj', 'tarefas do Cederj')],
      resumos && ['ideia', plural(resumos, 'resumo', 'resumos')],
      Object.values(d.listas || {}).some(l => l.checklist) && ['lista', 'Checklist completa'],
      conquistas && ['trofeu', plural(conquistas, 'conquista', 'conquistas')],
      d.descanso && ['lua', 'Descansou como planejou'],
    ].filter(Boolean);
  },
  diasAnotados() {
    return Object.keys(Estado.dados.dias).filter(d => Estado.dados.dias[d].aprendi?.trim()).sort().reverse();
  },

  /* ---------- semana ---------- */

  // A meta fica gravada na semana em que foi cumprida: mudar em Ajustes não mexe nas que passaram.
  metaDaSemana(inicio = inicioDaSemana(chaveDia())) {
    return Estado.dados.semanas[inicio]?.meta || limitar(apoio().semanaDias, 1, 7);
  },
  semana(inicio = inicioDaSemana(chaveDia())) {
    const dentro = d => d >= inicio && d <= somarDias(inicio, 6), soma = mapa => Object.entries(mapa).reduce((t, [d, n]) => t + (dentro(d) ? n : 0), 0);
    return {
      dias: [...this.diasDeEstudo()].filter(dentro).length, foco: soma(this.segundosPorDia()), videos: soma(this.videosPorDia()),
      revisoes: Array.from({ length: 7 }, (_, i) => this.revisoesDoDia(somarDias(inicio, i))).reduce((a, b) => a + b, 0),
    };
  },
  // Semanas de antes desta novidade contam se tiveram 4 dias de estudo ou mais.
  semanasCumpridas() {
    const { semanas, regrasDesde } = Estado.dados, porSemana = {}, limite = regrasDesde ? inicioDaSemana(regrasDesde) : '';
    for (const d of this.diasDeEstudo()) { const i = inicioDaSemana(d); if (i < limite) porSemana[i] = (porSemana[i] || 0) + 1; }
    return Object.values(semanas).filter(s => s.bateu).length + Object.keys(porSemana).filter(i => porSemana[i] >= 4 && !semanas[i]?.bateu).length;
  },
  conferirSemana(eventos) {
    const inicio = inicioDaSemana(chaveDia()), { semanas, celebrados } = Estado.dados, atual = semanas[inicio];
    if (!apoio().semana) return;
    const meta = this.metaDaSemana(inicio), { dias } = this.semana(inicio);
    if (dias >= meta && !atual?.bateu) {
      semanas[inicio] = { ...atual, meta, bateu: chaveDia() };
      if (celebrados.semana !== inicio) eventos.push({ tipo: 'semana', mini: true, titulo: 'Meta da semana cumprida', texto: `${plural(dias, 'dia', 'dias')} de estudo. O que vier agora é extra.` });
      celebrados.semana = inicio;
    } else if (dias < meta && atual?.bateu) { delete atual.bateu; delete atual.meta; }
  },
  // No domingo, olha a semana que termina. Na segunda, ainda dá para olhar a que passou. Nos outros dias, nada.
  semanaParaOlhar() {
    const hoje = chaveDia(), dia = dataDaChave(hoje).getDay();
    if (!apoio().domingo || dia > 1) return '';
    const inicio = inicioDaSemana(dia === 1 ? somarDias(hoje, -1) : hoje);
    return Estado.dados.semanas[inicio]?.olhada || !this.semana(inicio).dias ? '' : inicio;
  },

  /* ---------- marcos dos módulos ---------- */

  // 25%, 50% e 75% de um módulo, e cada seção completa. Uma vez só, mesmo se você desmarcar e marcar de novo.
  conferirMarcos(eventos) {
    const marcos = Estado.dados.celebrados.marcos ??= {}, novos = [];
    for (const curso of Object.values(Catalogo.cursos)) for (const [im, m] of curso.modulos.entries()) {
      if (!m.conta.length) continue;
      const pct = this.percentualModulo(curso, m), chave = `${curso.id}-${m.id}`, marco = [75, 50, 25].find(n => pct >= n) || 0;
      if (marco > (marcos[chave] || 0)) {
        marcos[chave] = marco;
        if (pct < 100 && Reuso.andouAqui(m.videos)) novos.push({ tipo: 'marco', mini: true, titulo: `${m.nome}: ${marco}%`, texto: CAMINHO_MODULO[marco] });
      }
      for (const [is, s] of m.secoes.entries()) {
        const id = s.marco || `${curso.id}-${im}-${is}`;   // "marco": a seção mudou de lugar e guarda o nome antigo
        if (marcos[id] || s.videos.length < 2 || !s.videos.every(v => this.visto(curso, v))) continue;
        marcos[id] = 1;
        if (pct < 100 && Reuso.andouAqui(s.videos)) novos.push({ tipo: 'marco', mini: true, titulo: 'Seção completa', texto: `${s.nome}, de ${m.nome}.` });
      }
    }
    // Um aviso só por vez. O do módulo vale mais que o da seção.
    if (apoio().marcos && novos.length) eventos.push(novos.find(e => e.titulo !== 'Seção completa') || novos[0]);
  },

  /* ---------- mensagem do dia ---------- */

  // Uma frase por dia, sempre com números seus e só comparando você com você. Sem nada bom a dizer, fica quieta.
  mensagem(curso) {
    if (!apoio().mensagens) return '';
    const hoje = chaveDia(), inicio = inicioDaSemana(hoje), agora = this.semana(inicio), antes = this.semana(somarDias(inicio, -7));
    const datas = this.datasDeVideos(), ha30 = datas.filter(d => d <= somarDias(hoje, -30)).length, foco = this.totais().tudo;
    const dias = this.diasDeEstudo().size, voltas = this.voltas().length, { longas } = this.memoria();
    const prox = curso && this.proximoVideo(curso), secao = prox && curso.modulos[prox.modulo].secoes[prox.secao];
    const faltam = secao ? secao.videos.filter(v => !this.visto(curso, v)).length : 0;
    const lembranca = [7, 30, 90, 365].map(n => [n, Estado.dados.dias[somarDias(hoje, -n)]?.aprendi?.trim()]).find(x => x[1]);
    const frases = [
      antes.foco >= 600 && agora.foco > antes.foco && ['semana', `Esta semana você já focou ${duracao(agora.foco)}. Na passada inteira foram ${duracao(antes.foco)}.`],
      ha30 > 0 && datas.length > ha30 && ['ha30', `Há 30 dias você tinha visto ${plural(ha30, 'vídeo', 'vídeos')}. Hoje são ${datas.length}.`],
      faltam > 0 && faltam <= 3 && secao.videos.length > faltam && ['secao', `${faltam === 1 ? 'Falta 1 vídeo' : `Faltam ${faltam} vídeos`} para completar "${secao.nome}".`],
      foco >= 3600 && ['foco', `Você já somou ${duracao(foco)} de foco. Esse tempo é seu para sempre.`],
      dias >= 5 && ['dias', `Você já estudou em ${dias} dias diferentes.`],
      voltas > 0 && ['voltas', `Você já voltou ${voltas === 1 ? 'uma vez' : `${voltas} vezes`} depois de parar. Voltar também é constância.`],
      longas > 0 && ['longas', `${longas === 1 ? 'Um vídeo já passou' : `${longas} vídeos já passaram`} por todas as revisões. Ficou na memória.`],
      lembranca && ['lembranca', `Há ${lembranca[0]} dias você anotou: "${lembranca[1]}"`],
    ].filter(Boolean);
    // O sorteio depende só do dia: a frase não fica trocando a cada clique.
    return frases.sort((a, b) => semente(hoje + a[0]) - semente(hoje + b[0]))[0]?.[1] || '';
  },

  /* ---------- carta para o futuro ---------- */

  cartaFechada: () => Estado.dados.cartas.find(c => !c.aberta),
  cartaChegou() {
    const c = this.cartaFechada();
    return apoio().carta && c && c.abrir <= chaveDia() ? c : null;
  },
});
