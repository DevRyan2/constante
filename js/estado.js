/* =====================================================================
   ESTADO: tudo que é salvo no navegador (localStorage)
   ---------------------------------------------------------------------
   Estado.dados  -> objeto com todo o progresso
   Estado.salvar() -> grava no navegador (chame sempre que mudar algo)
   ===================================================================== */

const CHAVE = 'constante:plataforma';
const CHAVE_VIDEO = 'constante:video-agora';     // só o vídeo que está tocando: gravação leve, entre duas gravações completas
const CHAVE_COPIA = 'constante:plataforma-copia:';   // cópias automáticas dos últimos dias

const CHAVE_ANTES = 'constante:antes-da-v';          // cópia feita antes de cada atualização dos dados. Nunca é apagada

// Gavetas da primeira versão, de quando só existia o curso de Python. Só são lidas, nunca alteradas.
const CHAVE_ANTIGA = 'constante:dados';
const CHAVE_COPIA_ANTIGA = 'constante:copia:';

// Checklist de um curso que ainda não tem a própria.
const TAREFAS_PADRAO = () => [
  { id: 'tarefa-1', tipo: 'videos', meta: 1 },
  { id: 'tarefa-2', tipo: 'pomodoros', meta: 1 },
  { id: 'tarefa-3', tipo: 'exercicio', meta: 1 },
  { id: 'tarefa-4', tipo: 'manual', texto: 'Escrever uma anotação do que aprendi' },
];
// Ficha vazia de um curso.
// pesos -> de vídeos e tópicos. pesosModulos -> dos módulos. nivel -> null até você responder na tela de exercícios.
// praticaCada / desafioCada -> a cada quantos vídeos concluídos vem 1 exercício / 1 desafio obrigatório (0 desliga).
const fichaCurso = () => ({ videos: {}, pesos: {}, pesosModulos: {}, temas: {}, canal: '', ajuste: 0, nivel: null, tarefas: TAREFAS_PADRAO(), praticaCada: 5, desafioCada: 12 });

// Como o site aparece (js/descoberta.js). Vai no backup e na nuvem, junto dos ajustes.
// modo: 'simples' (instalação nova) ou 'tudo' (o site como na v116). menu: funções que o prompt H pôs no menu
// do modo simples (junta por UNIÃO entre aparelhos). vistas, dicas, hoje, comeco e preparar são dos cartões
// de descoberta do prompt H, que saíram no H4: ficam guardados para nenhum dado se perder.
const interfacePadrao = () => ({ modo: 'simples', vistas: [], menu: [], dicas: true, hoje: { dia: '', id: '' }, comeco: '', preparar: false });

function estadoInicial() {
  return {
    versao: 14,
    criadoEm: Date.now(),
    xpDesde: Date.now(),   // a partir daqui vale a tabela nova de XP (veja XP em progresso.js)
    regrasDesde: '',       // dia em que os dados viraram versão 5. Vazio para quem começou nela
    playerDesde: '',       // dia em que os dados viraram versão 6 (player dentro do site). Vazio para quem começou nela
    config: {
      nuvemBackup: false,       // backup na nuvem (js/sincronia.js): só com conta, e começa desligado
      mostrarNovidades: true,   // a janela de Novidades ao abrir o site (js/novidades.js; só no "Mostrar tudo")
      dicaDoDia: true,          // a Dica do dia na tela Hoje (js/funcoes.js; só no "Mostrar tudo")
      miniCheck: true,          // a pergunta rápida depois de concluir um vídeo (js/mini-check.js)
      interface: interfacePadrao(),   // modo simples ou "Mostrar tudo" (js/descoberta.js)
      tema: 'escuro',
      efeitos: 'auto',   // 'auto' segue o sistema, 'ligados' ou 'desligados'
      metaMinutos: 45,
      // O dia "fecha" quando a regra é cumprida. Valor 0 = essa condição não conta.
      regra: { modo: 'qualquer', pomodoros: 1, videos: 1, minutos: 0 },
      congelador: { ativo: true, porMes: 2, ganhos: true, guardar: 2 },   // ganhos: 1 a cada 7 dias seguidos
      // Cada ajuda para não desistir pode ser desligada em Ajustes.
      apoio: { minimo: true, minimoMinutos: 10, gentil: true, retorno: true, retornoDias: 3, retornoMinutos: 10, cinco: true, cincoMinutos: 5, perguntarVideo: true, consistencia: true, plano: true, porque: true, descanso: true,
        resumo: true, revisoes: true, revisoesPorDia: 5, vitorias: true, mensagens: true, marcos: true, semana: true, semanaDias: 4, domingo: true, carta: true,
        passoDepois: true, xpRevisao: true },   // passoDepois: o "Próximo passo" da tela inicial só aparece depois do primeiro vídeo
      descanso: { dia: '', desde: '' },   // dia da semana (0 = domingo) e desde quando vale. Vazio = sem descanso
      // escurecer -> no fim do foco, a pausa começa sozinha e aparece no meio da tela (js/pausa.js)
      pomodoro: { foco: 25, curta: 5, longa: 15, ciclos: 4, autoPausa: false, autoFoco: false, som: 'sino', volume: 60, notificar: false, escurecer: true },
      lembrarBackupDias: 7,
      // Vídeos dentro do site (js/player.js). Cada coisa pode ser desligada em Ajustes.
      player: { dentro: true, concluir: true, perguntarPomodoro: true, cinema: false },
    },
    // Conteúdo que existe em dois cursos fica salvo só no curso de origem; "em" diz onde cada vídeo foi concluído (js/reuso.js).
    // por curso: vídeos, pesos, temas e tarefas. Em cada vídeo: visto, em, nota, resumo { texto, em }, rev { passo, proxima, feitas }
    // e player { pos, dur, vistos: [[início, fim]], conc } (o que você viu de verdade no player do site)
    cursos: {},
    sessoes: [],        // cada trecho de foco: { id, dia, seg, curso, modulo, video, completo }. Um foco com dois cursos tem duas linhas com o mesmo id. curso null: foco livre
    dias: {},           // por dia: { fechado, congelado (true ou 'ganho'), descanso, dificil, plano, aprendi, listas: { ia: { tarefas, exercicio, checklist } } }
    // Plano se-então: Se [gatilho], então eu estudo [minutos] em [local].
    plano: { gatilho: '', hora: '', minutos: 25, local: '', obstaculo: '', saida: '', lembrar: false, criadoEm: null },
    porque: { texto: '', em: null },
    semanas: {},        // por segunda-feira: { meta, bateu, olhada, texto }
    cartas: [],         // para o futuro: { id, texto, criada, abrir, aberta }
    exercicios: {},     // por curso: exercício do dia e histórico
    desafios: {},       // por curso: desafio da semana e histórico
    conquistas: {},     // id -> quando ganhou
    celebrados: {},     // para não repetir a mesma comemoração
    avisos: {},         // explicações que você já leu, e o que elas precisam mostrar
    pomo: null,         // estado do cronômetro (veja pomodoro.js)
    ultimoCurso: null,  // o último curso de vídeos aberto (o "Próximo passo" usa a última atividade: Historico.atividades)
    // Histórico de vídeos (js/historico.js): { id, curso, video, quando, origem ('aberto', 'player', 'marcado' ou 'antigo'), seg, pos, ate, tarefa (Cederj) }
    historico: [],
    // Prática obrigatória (js/pratica.js), por curso: { feitos: [{ tipo, id, quando, dia, texto, link, turbinada, refeito }], adiado, opcoes,
    // desfeitos: { id do desafio, ou 'exercicio|chave': quando tocou em "Ainda não fiz" } } (o registro de antes disso deixa de contar)
    praticas: {},
    xpExercicioAntigo: 0,   // até esta hora, cada "Fiz" de exercício deu XP, mesmo repetido (versão 16 dos dados: js/pratica.js)
    projetos: [],       // Vitrine (js/projetos.js): { id, origem, curso, ref, nome, data, descricao, link }
    praticaDesde: 0,    // os vídeos vistos antes disto não contam para a prática obrigatória
    refazer: [],        // "Estou travado" (js/travado.js): soluções vistas, para refazer depois: { chave, curso, tipo, id, dia }
    ambiente: {},       // "Preparar ambiente" (js/ambiente.js): id do item -> dia em que marcou "já instalei"
    versaoVista: 0,     // o build do site (VERSAO.site) na primeira visita; não é a versão dos dados (js/novidades.js)
    boasVindas: null,   // boas-vindas de 3 passos (js/boas-vindas.js): 'pendente' na primeira visita, depois 'feito'
    escolhaEm: 0,       // quando você escolheu "Qual manter?" ou voltou a uma versão da nuvem: vale mais que a pontuação (js/sincronia.js)
    // Fogo, molduras e títulos (js/fogo.js e js/visual.js). Só enfeite: nada aqui entra em conta de XP ou sequência.
    // moldura e titulo -> o que você escolheu. liberados -> id: quando ganhou (nunca sai). fogoMaior -> o maior estágio já alcançado.
    // fogoVisto -> até qual estágio já comemorou. calculadoEm -> quando o que você já merecia foi calculado.
    // aviso -> quantos foram liberados nessa conta, esperando a janela. destravou -> exercícios refeitos depois de travar.
    visual: { moldura: '', titulo: '', liberados: {}, fogoMaior: 0, fogoVisto: 0, calculadoEm: 0, aviso: 0, destravou: 0,
      // O nome (cor), as tags ao lado do nome (até 2) e as insígnias em destaque (até 3): só ids do catálogo. catalogo: a versão do catálogo já conferida.
      nomeCor: '', nomeEstilo: '', tags: [], insignias: [], catalogo: 0 },
    // Caderno de erros (js/caderno.js): o que ficou confuso e volta em 2, 7 e 21 dias
    caderno: { itens: [], feitas: [], dominados: {} },
    // Missões da semana (js/missoes.js), por segunda-feira: { lista: [{ id, base, feita }], trocou }
    missoes: { semanas: {} },
    // Chefão de cada módulo (js/chefao.js): { 'curso|modulo': { crit: { '0': true }, vencido, vezes, onde } }
    chefoes: {},
    // Retrospectivas (js/retrospectiva.js): os meses já fechados e quais você já abriu
    retros: { meses: {}, vistas: {} },
    // Currículo e portfólio (js/carreira.js e vizinhos). DADOS PESSOAIS: só neste navegador e no seu backup.
    // Nunca vão para o perfil público, o rank ou qualquer arquivo do site.
    carreira: {
      dados: { nome: '', cidade: '', telefone: '', email: '', github: '', linkedin: '', site: '' },
      experiencia: [], formacao: [], idiomas: [],
      minhas: [],          // habilidades que você escreveu: { nome, grupo }
      versoes: [],         // { id, nome, objetivo, habilidades: [nomes], projetos: [ids], vaga }. A primeira é a principal
      ativa: '',
      projetos: {},        // por projeto: { tecnologias, noAr, resumo }
      readmes: {}, prontos: {}, listas: { github: {}, linkedin: {}, curriculo: {} },
      semEmail: false,     // tirar o e-mail do portfólio em HTML
      avisou: false,       // o aviso de dados pessoais, mostrado uma vez ao exportar
    },
    ultimoBackup: null,
    adiarBackup: null,
  };
}

// Completa um objeto salvo com os campos que faltarem (útil quando o site ganha novidades).
function completar(padrao, salvo) {
  if (Array.isArray(padrao)) return Array.isArray(salvo) ? salvo : padrao;
  if (padrao && typeof padrao === 'object') {
    const valido = salvo && typeof salvo === 'object' && !Array.isArray(salvo) ? salvo : {};
    const saida = { ...valido };
    for (const k in padrao) saida[k] = completar(padrao[k], valido[k]);
    return saida;
  }
  if (padrao === null) return salvo ?? null;
  return typeof salvo === typeof padrao ? salvo : padrao;
}

const Estado = {
  dados: estadoInicial(),
  falhou: false,
  migrou: null,      // contagem do que veio da versão antiga, só na primeira abertura
  sincronizados: 0,  // quantos itens em comum entre dois cursos foram juntados nesta abertura (js/reuso.js)
  bloqueado: '',     // motivo para não salvar nada: protege os dados se a migração falhar

  carregar() {
    try {
      const texto = localStorage.getItem(CHAVE) || localStorage.getItem(CHAVE_ANTIGA);
      this.primeiraVez = !texto;   // ninguém estudou neste navegador ainda (boas-vindas, e sem "Novidades")
      if (!texto) return;
      const dados = JSON.parse(texto);
      this.tirarFonteAntiga(dados, texto);
      if (dados.versao < Migracao.ATUAL) this.migrar(dados, texto);
      else this.dados = this.ajeitar(dados);
      this.juntarVideo();
      if (!this.bloqueado) Reuso.moduloSeparado();
    } catch (erro) {
      // Se os dados estiverem corrompidos, guarda o texto original antes de recomeçar.
      console.error('Não consegui ler o progresso salvo:', erro);
      try { localStorage.setItem('constante:corrompido', localStorage.getItem(CHAVE) || localStorage.getItem(CHAVE_ANTIGA)); } catch { /* sem espaço */ }
    }
  },

  // Prompt G: as fontes de arquivo do nome saíram. Quem tinha uma escolhida volta ao nome normal ("Normal").
  // Antes, guarda o texto original numa gaveta de cópia (aparece em Ajustes > Cópia de segurança). Depois confere:
  // tirando o campo antigo, todo o resto tem de ficar igual; se não ficar, nada muda.
  tirarFonteAntiga(dados, texto) {
    const v = dados?.visual;
    if (!v || typeof v !== 'object' || !('nomeFonte' in v)) return;
    const antes = JSON.stringify({ ...dados, visual: { ...v, nomeFonte: undefined } });
    if (v.nomeFonte) try { const gaveta = `${CHAVE_ANTES}${dados.versao}-fonte:${chaveDia()}`; if (!localStorage.getItem(gaveta)) localStorage.setItem(gaveta, texto); } catch { /* sem espaço: segue, o campo é só enfeite */ }
    const fonte = v.nomeFonte;
    delete v.nomeFonte;
    if (JSON.stringify(dados) !== antes) v.nomeFonte = fonte;   // a conferência não bateu: deixa como estava
  },
  // Preenche o que faltar, para dados salvos por uma versão anterior continuarem servindo.
  ajeitar(dados, { unir = true } = {}) {
    const d = completar(estadoInicial(), dados);
    if (unir) { Reuso.unir(d); Reuso.dividirPesos(d); }   // o que é igual em dois cursos tem um registro só; módulo separado divide o peso
    for (const id in d.cursos) {
      const { videos } = d.cursos[id] = completar(fichaCurso(), d.cursos[id]);
      for (const v in videos) if (!videos[v] || typeof videos[v] !== 'object') delete videos[v];   // entrada vazia em um arquivo estranho
    }
    return d;
  },
  // Os números que não podem mudar ao juntar o progresso de dois cursos.
  medir(dados) {
    const atual = this.dados;
    this.dados = dados;
    try {
      const s = Progresso.sequencia();
      return { XP: Progresso.xp(), 'sequência': s.atual, recorde: s.recorde, 'vídeos diferentes': Reuso.videos().length, 'tópicos diferentes': Reuso.temasFeitos().length, 'práticas': Pratica.feitos().length, 'linhas do histórico': dados.historico.length };
    } finally { this.dados = atual; }
  },
  // Guarda o texto original em uma gaveta só dele, converte e confere. Se algo falhar, nada é trocado.
  migrar(antigo, texto) {
    try {
      const gaveta = `${CHAVE_ANTES}${Migracao.ATUAL}:${chaveDia()}`;
      if (!localStorage.getItem(gaveta)) localStorage.setItem(gaveta, texto);
      let cederj; try { cederj = JSON.parse(localStorage.getItem(CHAVE_CEDERJ)) || undefined; } catch { /* ilegível: segue sem ele */ }
      const novo = this.ajeitar(Migracao.executar({ ...antigo, cederj }));   // a gaveta do Cederj só é lida (versão 17)
      delete novo.cederj;
      if (antigo.versao >= 11) {   // antes disso, a própria conta de XP era outra
        const antes = this.medir(this.ajeitar(JSON.parse(texto), { unir: false })), depois = this.medir(novo);
        depois['linhas do histórico'] -= Migracao.linhasNovas;
        const errado = Object.keys(antes).filter(k => antes[k] !== depois[k]);
        if (errado.length) throw new Error(`A conferência não bateu em: ${errado.map(k => `${k} (${antes[k]} antes, ${depois[k]} depois)`).join(', ')}.`);
      }
      this.dados = novo;
      this.migrou = Migracao.contar(antigo);
      this.sincronizados = Migracao.sincronizados;
      if (this.sincronizados) Reuso.darConquistas();
    } catch (erro) {
      console.error('A migração falhou:', erro);
      this.bloqueado = erro.message;
    }
  },

  salvar() {
    if (this.bloqueado) return;
    if (typeof Planos === 'object') for (const p of Planos.lista()) p.dados.salvarSeMudou();   // a posição de um vídeo do Cederj ou do Química e Física
    try {
      localStorage.setItem(CHAVE, JSON.stringify(this.dados));
      localStorage.removeItem(CHAVE_VIDEO);   // o que estava na gravação leve já foi junto
      this.falhou = false;
      if (typeof Sincronia === 'object') Sincronia.mudou();   // backup na nuvem (só se estiver ligado)
    } catch (erro) {
      console.error('Não consegui salvar:', erro);
      if (!this.falhou && typeof Interface !== 'undefined') Interface.aviso('O navegador não deixou salvar. Exporte um backup agora em Ajustes.', 'alerta');
      this.falhou = true;
    }
  },

  // O vídeo que está tocando, a cada poucos segundos: grava só a posição e os trechos dele, sem regravar o progresso inteiro.
  // linha: a linha dele no Histórico. A próxima gravação completa leva tudo e apaga esta.
  salvarVideo(video, linha) {
    if (this.bloqueado) return;
    const { dono, idDono } = video.plano ? video : video.origem || video, { player } = this.verVideo(video);
    try { localStorage.setItem(CHAVE_VIDEO, JSON.stringify({ plano: Boolean(video.plano), dono, id: idDono, player, linha })); }
    catch { /* sem espaço: o vídeo segue, e a gravação completa avisa */ }
  },
  // O navegador fechou de repente, ou o vídeo está tocando em outra aba: junta a gravação leve ao progresso. Devolve true se juntou.
  juntarVideo() {
    let x; try { x = JSON.parse(localStorage.getItem(CHAVE_VIDEO)); } catch { return false; }
    const p = x?.player, numero = n => Number.isFinite(n) && n >= 0, h = x?.linha;
    if (this.bloqueado || !p || typeof x.id !== 'string' || typeof x.dono !== 'string' || !numero(p.pos) || !numero(p.dur) || !Array.isArray(p.vistos)) return false;
    if (x.plano && !Planos.tem(x.dono)) return false;
    const registro = this.video({ plano: x.plano, dono: x.dono, idDono: x.id }), antes = registro.player || {};
    registro.player = { ...antes, ...p, vistos: [...(antes.vistos || []), ...p.vistos].reduce((l, [a, b]) => Trechos.juntar(l, a, b), []) };
    if (h && typeof h.id === 'string' && Number.isFinite(h.quando)) {
      const lista = this.dados.historico, i = lista.findIndex(y => y.id === h.id);
      if (i < 0) Historico.por(h); else lista[i] = h;
    }
    return true;
  },

  // Dados de um curso. Cria a ficha vazia na primeira vez.
  curso(id) {
    return this.dados.cursos[id] ??= fichaCurso();
  },
  // O que está salvo de um vídeo. Um vídeo que vem de outro curso (emprestado ou com "fonte") fica salvo lá, um registro só.
  verVideo(video) {
    if (video.plano) return Planos.por[video.dono].dados.verVideo(video.idDono);   // vídeo do Cederj ou do Química e Física: na gaveta do curso
    const { dono, idDono } = video.origem || video;
    return this.curso(dono).videos[idDono] || {};
  },
  // Igual, mas cria o registro se não existir. Use para gravar. Para marcar e desmarcar: Reuso.marcar e Reuso.desmarcar.
  video(video) {
    if (video.plano) return Planos.por[video.dono].dados.video(video.idDono);
    const { dono, idDono } = video.origem || video;
    return this.curso(dono).videos[idDono] ??= {};
  },
  dia(chave = chaveDia()) {
    return this.dados.dias[chave] ??= {};
  },
  // O que foi marcado na checklist de um curso em um dia. Cria o registro se não existir.
  lista(cursoId, chave = chaveDia()) {
    return (this.dia(chave).listas ??= {})[cursoId] ??= {};
  },
  verLista(cursoId, chave = chaveDia()) {
    return this.dados.dias[chave]?.listas?.[cursoId] || {};
  },

  /* ---------- cópias automáticas ---------- */

  // Uma vez por dia guarda uma cópia do progresso e mantém só as 5 últimas.
  copiaDoDia() {
    try {
      const hoje = CHAVE_COPIA + chaveDia();
      const atual = localStorage.getItem(CHAVE);
      if (!atual || localStorage.getItem(hoje)) return;
      localStorage.setItem(hoje, atual);
      this.copias().filter(c => !c.antiga).slice(5).forEach(c => localStorage.removeItem(c.chave));
    } catch { /* sem espaço: segue sem a cópia */ }
  },
  // Da mais nova para a mais velha: [{ chave, dia, antiga }]
  copias() {
    const achar = (inicio, antiga) => Object.keys(localStorage).filter(k => k.startsWith(inicio)).map(chave => ({ chave, dia: chave.slice(-10), antiga }));
    return [...achar(CHAVE_COPIA, false), ...achar(CHAVE_ANTES, true), ...achar(CHAVE_COPIA_ANTIGA, true), ...achar('constante:antes-da-nuvem:', true), ...achar(CHAVE_ANTES_DA_COPIA, true)].sort((a, b) => b.dia.localeCompare(a.dia) || a.antiga - b.antiga);
  },
  restaurarCopia(chave) {
    this.importar(localStorage.getItem(chave));
  },

  /* ---------- exportar e importar ---------- */

  // O Inglês vai num bloco separado e comprimido (só o seu progresso; o deck não vai).
  async exportar() {
    this.dados.ultimoBackup = Date.now();
    this.dados.adiarBackup = null;
    this.salvar();
    let ingles = null;
    try { if (Object.keys(DadosIngles.dados().cartoes).length || DadosIngles.dados().revisoes.length) ingles = await DadosIngles.comprimido(); } catch (erro) { console.error('Inglês fora do backup:', erro); }
    baixarTexto(JSON.stringify({ app: 'constante', ...this.dados, ...(ingles ? { ingles } : {}), ...Planos.blocos() }, null, 1), `constante-backup-${chaveDia()}.json`);
  },

  // Recebe o texto do arquivo. Lança um erro claro se não for um backup válido.
  // ingles: 'trocar' (arquivo importado: o Inglês do arquivo substitui o daqui, com cópia antes) ou
  // 'mesclar' (veio da nuvem: junta por cartão, nada é apagado). Backup sem Inglês não mexe no Inglês.
  // praticas: 'juntar' (vindo da nuvem) une os desafios feitos e os "Ainda não fiz" daqui e de lá.
  importar(texto, { ingles: modoIngles = 'trocar', praticas: modoPraticas = 'trocar' } = {}) {
    const juntarPraticas = modoPraticas === 'juntar';
    let novo;
    try { novo = JSON.parse(texto); } catch { throw new Error('Este arquivo não é um JSON válido.'); }
    if (!novo || typeof novo !== 'object' || !(Number.isInteger(novo.versao) && novo.versao >= 1 && novo.versao <= Migracao.ATUAL) || !novo.cursos || typeof novo.cursos !== 'object' || !Array.isArray(novo.sessoes)) {
      throw new Error('Este arquivo não parece ser um backup do Constante.');
    }
    delete novo.app;
    const blocoIngles = novo.ingles;
    delete novo.ingles;
    const blocos = Object.fromEntries(Planos.lista().map(p => [p.curso.id, novo[p.curso.id]]));   // Cederj e Química e Física: como o Inglês, ficam na gaveta deles, e um arquivo sem o curso não mexe no daqui. A conversão ainda lê o do Cederj (versão 17)
    const juntar = novo.versao < 13, limpo = this.ajeitar(Migracao.executar(novo));   // backup de uma versão anterior é convertido aqui
    for (const id of Object.keys(blocos)) delete limpo[id];
    // Só aceita o que tem o formato esperado, para um arquivo estranho não quebrar as telas.
    const diaOk = d => /^\d{4}-\d{2}-\d{2}$/.test(d);
    limpo.sessoes = limpo.sessoes.filter(s => s && diaOk(s.dia) && Number.isFinite(s.seg) && s.seg > 0);
    limpo.dias = Object.fromEntries(Object.entries(limpo.dias).filter(([d, v]) => diaOk(d) && v && typeof v === 'object'));
    if (!/^\d{2}:\d{2}$/.test(limpo.plano.hora)) limpo.plano.hora = '';
    const ehTexto = t => typeof t === 'string';
    for (const d of Object.values(limpo.dias)) if ('aprendi' in d && !ehTexto(d.aprendi)) delete d.aprendi;
    limpo.cartas = limpo.cartas.filter(c => c && ehTexto(c.texto) && diaOk(c.criada) && diaOk(c.abrir));
    limpo.semanas = Object.fromEntries(Object.entries(limpo.semanas).filter(([d, v]) => diaOk(d) && v && typeof v === 'object'));
    for (const v of Object.values(limpo.cursos).flatMap(f => Object.values(f.videos))) {
      if (v.resumo && !ehTexto(v.resumo.texto)) delete v.resumo;
      if (v.rev && !(Array.isArray(v.rev.feitas) && Number.isInteger(v.rev.passo) && ehTexto(v.rev.proxima))) delete v.rev;
      if (v.check && !(Number.isFinite(v.check.em) && ['', 'tudo', 'meio', 'nao'].includes(v.check.r))) delete v.check;
      if (v.player) {   // (o Histórico é conferido logo abaixo, fora deste laço)
        const p = v.player, numero = n => Number.isFinite(n) && n >= 0;
        if (!p || typeof p !== 'object' || !numero(p.pos) || !numero(p.dur) || !Array.isArray(p.vistos)) delete v.player;
        else p.vistos = p.vistos.filter(t => Array.isArray(t) && numero(t[0]) && numero(t[1]) && t[1] >= t[0]);
      }
    }
    Reuso.limpar(limpo);
    if (!/^[0-6]$/.test(limpo.config.descanso.dia)) limpo.config.descanso = { dia: '', desde: '' };
    limpo.historico = limpo.historico.filter(h => h && typeof h.curso === 'string' && typeof h.video === 'string' && Number.isFinite(h.quando));
    for (const h of limpo.historico) if ('tarefa' in h && !/^[\w-]{1,40}$/.test(h.tarefa)) delete h.tarefa;
    limpo.historico = Historico.juntarPlanos(limpo.historico, this.dados.historico, Object.keys(blocos).filter(id => !blocos[id] || modoIngles === 'mesclar'));   // o curso que não veio no arquivo fica como está aqui: as linhas dele também
    limpo.projetos = limpo.projetos.filter(p => p && typeof p.nome === 'string');
    limpo.refazer = Array.isArray(limpo.refazer) ? limpo.refazer.filter(r => r && typeof r.chave === 'string') : [];
    if (!limpo.ambiente || typeof limpo.ambiente !== 'object' || Array.isArray(limpo.ambiente)) limpo.ambiente = {};
    for (const [id, p] of Object.entries(limpo.praticas)) if (!p || !Array.isArray(p.feitos)) delete limpo.praticas[id]; else p.feitos = p.feitos.filter(f => f && typeof f.id === 'string' && Number.isFinite(f.quando));
    for (const p of Object.values(limpo.praticas)) p.desfeitos = Pratica.limparDesfeitos(p.desfeitos);
    if (juntarPraticas) limpo.praticas = Pratica.juntar(limpo.praticas, this.dados.praticas);   // nuvem: os desafios feitos juntam por união (js/pratica.js)
    limpo.xpExercicioAntigo = Pratica.corteXP(limpo.xpExercicioAntigo, juntarPraticas ? this.dados.xpExercicioAntigo : 0);
    limpo.caderno = Caderno.limpar(limpo.caderno);
    limpo.missoes = Missoes.limpar(limpo.missoes);
    limpo.chefoes = Chefao.limpar(limpo.chefoes);
    limpo.retros = Retro.limpar(limpo.retros);
    limpo.carreira = Curriculo.limpar(limpo.carreira);
    const vis = limpo.visual, inteiro = n => Math.max(0, Math.floor(Number(n)) || 0);
    for (const campo of ['fogoMaior', 'fogoVisto', 'calculadoEm', 'aviso', 'destravou', 'catalogo']) vis[campo] = inteiro(vis[campo]);
    const idOk = x => typeof x === 'string' && /^[a-z0-9_-]{1,40}$/.test(x);
    delete vis.nomeFonte;   // as fontes de arquivo saíram (prompt G): quem tinha uma volta ao nome normal
    for (const campo of ['moldura', 'titulo', 'nomeCor', 'nomeEstilo']) if (!idOk(vis[campo])) vis[campo] = '';   // nomeEstilo: só o id (o apelido nunca é guardado convertido)
    vis.tags = [...new Set(vis.tags.filter(idOk))].slice(0, 2); vis.insignias = [...new Set(vis.insignias.filter(idOk))].slice(0, 3);
    vis.fogoMaior = Math.min(vis.fogoMaior, 6); vis.fogoVisto = Math.min(vis.fogoVisto, 6);
    vis.liberados = Object.fromEntries(Object.entries(vis.liberados).filter(([id, quando]) => /^[a-z0-9_-]{1,44}$/.test(id) && Number.isFinite(quando)));
    for (const ficha of Object.values(limpo.cursos)) ficha.tarefas = ficha.tarefas.filter(t => t && typeof t.id === 'string' && typeof t.tipo === 'string');
    // Modo simples ou "Mostrar tudo": "tudo" vence (nunca volta para o simples sozinho) e o menu junta por união.
    limpo.config.interface = Modo.juntar(this.dados.config.interface, Modo.limpar(limpo.config.interface));
    this.dados = limpo;
    if (juntar) Reuso.darConquistas();
    this.bloqueado = '';
    this.salvar();
    for (const [id, bloco] of Object.entries(blocos)) if (bloco) Planos.por[id].dados.importar(bloco, modoIngles);
    if (blocoIngles) this.inglesImportado = this.importarIngles(blocoIngles, modoIngles);
  },
  // Depois da troca (a descompressão é assíncrona). Erro aqui não desfaz o resto: só avisa.
  async importarIngles(bloco, modo) {
    try {
      if (modo === 'mesclar') DadosIngles.mesclar(await DadosIngles.abrirQualquer(bloco));
      else { const novo = await DadosIngles.abrirQualquer(bloco); await DadosIngles.copiar('restaurar'); DadosIngles.d = novo; DadosIngles.desfazer = null; DadosIngles.salvar(); }
      Progresso.verificar({ silencioso: true });
      if (typeof desenhar === 'function') desenhar();
      return true;
    } catch (erro) {
      console.error('Inglês do backup:', erro);
      Interface.aviso(`O resto do progresso entrou, mas o Inglês não: ${erro.message} O seu Inglês daqui ficou como estava.`, 'alerta', { tempo: 10000 });
      return false;
    }
  },

  diasSemBackup() {
    const base = this.dados.ultimoBackup ?? this.dados.criadoEm;
    return diasEntre(chaveDia(new Date(base)), chaveDia());
  },
  // O lembrete aparece quando a última cópia exportada passou do limite (7 dias, se você não mudou).
  precisaBackup() {
    const { lembrarBackupDias } = this.dados.config;
    if (!lembrarBackupDias || this.dados.adiarBackup === chaveDia()) return false;
    return this.diasSemBackup() > lembrarBackupDias;
  },
};
