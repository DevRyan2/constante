/* =====================================================================
   MIGRAÇÃO: leva o progresso das versões antigas para a atual
   ---------------------------------------------------------------------
   Versão 1: o único curso se chamava 'python' e a checklist era geral.
   Versão 2: ele virou 'ia', e cada curso ganhou a própria checklist.
   Versão 3: o curso de IA passou a ter 6 módulos, cada um com o seu peso.
   Versão 4: o minuto de foco vale mais XP. O que já estava marcado mantém o valor antigo.
   Versão 5: chegaram resumos, revisões, diário, cartas e semanas. O bônus de volta passa a ter limite.
   Versão 6: os vídeos tocam dentro do site. Só acrescenta: nada antigo muda.
   Versão 7: chegou o Histórico. Os vídeos já marcados entram nele com a data salva (sem inventar hora).
   Versão 8: prática obrigatória, desafios práticos e Vitrine de projetos. Só acrescenta.
   Versão 9: fogo evolutivo, molduras e títulos. Só acrescenta.
   Versão 10: Caderno de erros e mini-check. Só acrescenta.
   Versão 11: missões, chefões, retrospectivas e currículo. Só acrescenta.
   Versão 12: curso Python, com o conteúdo do curso de IA. Nada antigo muda.
   Versão 13: o que existe nos dois cursos passa a ter um registro só. Feito em um, feito no outro.
   Versão 14: modo simples ou "Mostrar tudo" (config.interface). Quem já usava fica em "Mostrar tudo". Só acrescenta.
   Versão 15: desafios práticos com "Ainda não fiz" (praticas[curso].desfeitos). Só acrescenta: nada antigo muda.
   Versão 16: "Fiz este exercício" dá XP uma vez por exercício. O XP dos toques repetidos de antes fica (xpExercicioAntigo).
   Versão 17: o Cederj entra no Histórico. Os vídeos dele já concluídos entram com a data salva (sem inventar hora). Só acrescenta.

   Cada passo recebe uma cópia dos dados e devolve na versão seguinte.
   Depois de cada passo tudo é contado de novo: se algum número não bater,
   dá erro e nada é gravado. Backups antigos também passam por aqui.
   ===================================================================== */

removeEventListener('error', errosDeCurso);   // os cursos já carregaram

const Migracao = {
  ATUAL: 17,
  linhasNovas: 0,     // linhas que a última conversão pôs no Histórico (o Cederj, na 17)
  sincronizados: 0,   // itens em comum juntados na última conversão
  DE: 'python', PARA: 'ia',

  passos: {
    // 1 -> 2
    1(d) {
      const { DE, PARA } = Migracao;
      for (const parte of ['cursos', 'exercicios', 'desafios']) {
        if (!d[parte]?.[DE]) continue;
        d[parte][PARA] = d[parte][DE];
        delete d[parte][DE];
      }
      (d.sessoes || []).forEach(s => { if (s.curso === DE) s.curso = PARA; });
      if (d.pomo?.curso === DE) d.pomo.curso = PARA;
      d.conquistas = Object.fromEntries(Object.entries(d.conquistas || {}).map(([id, quando]) => [id.startsWith(`${DE}-`) ? PARA + id.slice(DE.length) : id, quando]));

      // A checklist passa a ser do curso: a lista de tarefas e o que foi marcado em cada dia.
      if (Array.isArray(d.config?.tarefas)) {
        (d.cursos ??= {})[PARA] ??= {};
        d.cursos[PARA].tarefas = d.config.tarefas;
        delete d.config.tarefas;
      }
      for (const dia of Object.values(d.dias || {})) {
        const lista = {};
        for (const campo of ['tarefas', 'exercicio', 'checklist']) if (campo in dia) { lista[campo] = dia[campo]; delete dia[campo]; }
        if (Object.keys(lista).length) dia.listas = { ...dia.listas, [PARA]: lista };
      }
      if (d.celebrados?.checklist) { d.celebrados[`checklist-${PARA}`] = d.celebrados.checklist; delete d.celebrados.checklist; }
      return {};
    },

    // 2 -> 3
    2(d) {
      const curso = Catalogo.cursos.ia, ficha = d.cursos?.ia, extras = {};
      if (!curso) throw new Error('o arquivo do curso Engenharia de IA não abriu. Confira a pasta cursos.');
      const velho = v => PESOS_PADRAO[v.tipo][v.nivel];   // na versão 2, isto já era a % do curso
      if (ficha) {
        // A barra mostrava isto antes. Fica guardado para o aviso explicar a mudança.
        const peso = v => ficha.pesos?.[v.id] ?? velho(v), visto = v => ficha.videos?.[v.id]?.visto;
        const total = curso.videos.reduce((t, v) => t + peso(v), 0), feitos = curso.videos.filter(visto);
        d.avisos = { ...d.avisos, escala: { antes: total ? feitos.reduce((t, v) => t + peso(v), 0) / total * 100 : 0 } };

        // Peso que você editou: continua com a mesma força em relação aos outros vídeos do módulo.
        for (const [id, valor] of Object.entries(ficha.pesos || {})) {
          const v = curso.porId[id];
          if (v) ficha.pesos[id] = valor * v.peso / velho(v);
        }
        // "Vetores e similaridade de cosseno" virou dois tópicos. Quem marcou um, marcou os dois.
        if (ficha.temas?.['t-algebra'] && !ficha.temas['t-cosseno']) {
          ficha.temas['t-cosseno'] = ficha.temas['t-algebra'];
          extras['tópicos do roadmap'] = 1;
        }
      }
      // O tempo de foco agora também é separado por módulo.
      const modulo = (cursoId, video) => { const c = Catalogo.cursos[cursoId]; return c?.modulos[c.porId[video]?.modulo]?.id || null; };
      (d.sessoes || []).forEach(s => { s.modulo = modulo(s.curso, s.video); });
      if (d.pomo) d.pomo.modulo = modulo(d.pomo.curso, d.pomo.video);
      return extras;
    },

    // 3 -> 4: vídeos e tópicos marcados antes desta hora continuam com o XP de antes.
    3(d) {
      d.xpDesde = Date.now();
      return {};
    },

    // 4 -> 5: só acrescenta. Os bônus de volta ganhos até hoje continuam valendo.
    4(d) {
      d.regrasDesde = chaveDia();
      return {};
    },

    // 5 -> 6: só acrescenta a data. O progresso do player (pos, vistos) entra em cada vídeo quando você assiste.
    // Vídeos, anotações, sessões, sequência, XP e conquistas ficam exatamente como estão.
    5(d) {
      d.playerDesde = chaveDia();
      return {};
    },

    // 6 -> 7: monta o Histórico com os vídeos já marcados, usando a data que já estava salva.
    // "antigo" quer dizer que a hora exata em que você assistiu não é conhecida: o Histórico mostra só o dia.
    // Nada é tirado de lugar nenhum: os vídeos continuam marcados do mesmo jeito.
    6(d) {
      d.historico = Array.isArray(d.historico) ? d.historico : [];
      for (const [curso, ficha] of Object.entries(d.cursos || {})) {
        for (const [video, v] of Object.entries(ficha.videos || {})) {
          if (!v.visto) continue;
          const seg = (v.player?.vistos || []).reduce((t, [a, b]) => t + Math.max(0, b - a), 0);
          d.historico.push({ id: `antigo-${curso}-${video}`, curso, video, quando: v.visto, origem: 'antigo', seg: Math.round(seg), pos: v.player?.pos || 0 });
        }
      }
      d.historico.sort((a, b) => a.quando - b.quando);
      return {};
    },

    // 7 -> 8: a prática obrigatória começa a contar a partir de agora. Os vídeos que você já viu antes
    // não geram uma trava logo de cara. Projetos e práticas começam vazios.
    7(d) {
      d.praticas = d.praticas && typeof d.praticas === 'object' ? d.praticas : {};
      d.projetos = Array.isArray(d.projetos) ? d.projetos : [];
      d.praticaDesde = Date.now();
      return {};
    },

    // 8 -> 9: um lugar novo para o fogo, as molduras e os títulos. O que você já merece é calculado
    // na primeira abertura (Visual.conferir), a partir do histórico. Nada antigo muda.
    8(d) {
      if (!d.visual || typeof d.visual !== 'object' || Array.isArray(d.visual)) d.visual = {};
      return {};
    },

    // 9 -> 10: um lugar novo para o Caderno de erros (js/caderno.js), que começa em branco. Nada antigo muda.
    9(d) {
      if (!d.caderno || typeof d.caderno !== 'object' || Array.isArray(d.caderno)) d.caderno = { itens: [], feitas: [], dominados: {} };
      return {};
    },

    // 10 -> 11: lugares novos, vazios, para as missões da semana, os chefões, as retrospectivas e a seção
    // "Currículo e portfólio". Nada antigo muda. O resto dos campos nasce em estadoInicial (js/estado.js).
    10(d) {
      const objeto = x => x && typeof x === 'object' && !Array.isArray(x);
      for (const campo of ['missoes', 'chefoes', 'retros', 'carreira']) if (!objeto(d[campo])) d[campo] = {};
      return {};
    },

    // 11 -> 12: chegou o curso Python (id 'py'), que nasce vazio. Nada é copiado nem movido.
    11() { return {}; },

    // 12 -> 13: as marcas de vídeo, tópico e chefão em comum saem do curso Python e entram na ficha do curso de
    // origem, com a data mais antiga. Nada é desmarcado. Um total só diminui se o item estava marcado nos dois.
    // Estado.migrar ainda confere XP, sequência e vídeos diferentes, antes e depois.
    12(d) {
      Migracao.sincronizados = Reuso.diferentes(d);
      return Reuso.unir(d);
    },

    // 13 -> 14: só acrescenta config.interface. Qualquer sinal de uso (progresso, XP, histórico, cartões,
    // conquistas, conta na nuvem, ajustes mudados) põe em "tudo": quem já usava não perde nada da tela.
    // "preparar": na primeira abertura, o que já aconteceu conta como apresentado (sem fila de cartões antigos).
    13(d) {
      const uso = Migracao.temUso(d);
      d.config = { ...d.config, interface: { ...interfacePadrao(), modo: uso ? 'tudo' : 'simples', preparar: uso } };
      return {};
    },

    // 14 -> 15: cada curso com prática ganha "desfeitos" ({ id do desafio: quando }), vazio. Serve para o
    // "Ainda não fiz" da lista Desafios feitos (js/pratica.js). Nenhum desafio, XP ou projeto muda.
    14(d) {
      for (const p of Object.values(d.praticas || {})) if (p && typeof p === 'object' && !(p.desfeitos && typeof p.desfeitos === 'object' && !Array.isArray(p.desfeitos))) p.desfeitos = {};
      return {};
    },

    // 15 -> 16: só acrescenta xpExercicioAntigo, a hora do último "Fiz" de exercício que já existia. Até ela, cada
    // toque deu XP (mesmo repetido) e esse XP fica. Depois, só o primeiro de cada exercício dá XP (js/pratica.js).
    // Vem dos próprios registros (não da hora de agora): converter a mesma cópia duas vezes dá o mesmo resultado.
    // Nenhum registro, XP, conquista ou contagem muda.
    15(d) {
      const horas = Object.values(d.praticas || {}).flatMap(p => Array.isArray(p?.feitos) ? p.feitos : []).filter(f => f?.tipo === 'exercicio' && Number.isFinite(f.quando)).map(f => f.quando);
      d.xpExercicioAntigo = horas.reduce((a, b) => Math.max(a, b), 0);
      return {};
    },

    // 16 -> 17: os vídeos do Cederj já concluídos entram no Histórico com a data da conclusão, como na versão 7 ("antigo":
    // a hora em que você assistiu não é conhecida). Vídeo só começado não tem data guardada: não entra, e nada é inventado.
    // d.cederj: a gaveta do curso, que quem chama põe junto (Estado.migrar) ou que já vem no arquivo e na nuvem. Aqui ela só é lida.
    // O id é sempre o mesmo para o mesmo vídeo: converter em dois aparelhos não duplica.
    16(d) {
      const linhas = d.historico = Array.isArray(d.historico) ? d.historico : [], curso = CursoCederj.id, tem = new Set(linhas.filter(h => h?.curso === curso).map(h => h.video));
      const cabem = Math.max(0, LIMITE_HISTORICO - linhas.length), { videos, desfeitas } = d.cederj && typeof d.cederj === 'object' ? d.cederj : {};
      const novas = Object.entries(videos && typeof videos === 'object' ? videos : {})
        .filter(([id, v]) => /^[\w-]{1,40}$/.test(id) && !/^[a-z]\d\d$/.test(id) && !tem.has(id) && Number.isFinite(v?.visto) && v.visto > (desfeitas?.[`video-${id}`] || 0))   // m01, h31...: mini-aula, não é vídeo
        .map(([video, v]) => ({ id: `antigo-${curso}-${video}`, curso, video, quando: v.visto, origem: 'antigo', seg: 0, pos: 0 })).sort((a, b) => b.quando - a.quando).slice(0, cabem);
      if (novas.length) d.historico = [...linhas, ...novas].sort((a, b) => a.quando - b.quando);
      Migracao.linhasNovas = novas.length;
      return {};
    },
  },

  // Tem algum dado de uso? Na dúvida, sim (fica em "tudo", que mostra tudo como antes).
  temUso(d) {
    try {
      const cheio = o => Boolean(o && typeof o === 'object' && Object.keys(o).length);
      const cursos = Object.values(d.cursos || {});
      if (cursos.some(c => cheio(c.temas) || cheio(c.pesos) || cheio(c.pesosModulos) || Object.values(c.videos || {}).some(v => v && (v.visto || v.nota || v.player || v.resumo || v.check)))) return true;
      // Abrir o site já cria o dia de hoje vazio: só conta dia com algum conteúdo (fechado, descanso, aprendi, tarefa marcada...).
      const temAlgo = x => x && typeof x === 'object' ? Object.values(x).some(temAlgo) : Boolean(x);
      if ((d.sessoes || []).length || (d.historico || []).length || cheio(d.conquistas) || temAlgo(d.dias) || (d.cartas || []).length || (d.projetos || []).length) return true;
      // Exercício do dia, desafio da semana e semanas são sorteados/criados só de abrir a tela: conta o que foi FEITO.
      const feitos = o => Object.values(o || {}).some(x => (x?.historico || x?.feitos || []).length);
      if ((d.caderno?.itens || []).length || feitos(d.praticas) || feitos(d.exercicios) || feitos(d.desafios) || Object.values(d.semanas || {}).some(x => x?.texto || x?.olhada || x?.bateu) || d.plano?.criadoEm || d.porque?.texto || d.ultimoBackup) return true;
      if (cheio(d.visual?.liberados) || d.visual?.moldura || d.visual?.nomeCor) return true;
      // Ajustes mudados: compara com o padrão (o que faltar é completado antes).
      const ordem = v => Array.isArray(v) ? v.map(ordem) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, ordem(v[k])])) : v;
      const padrao = estadoInicial().config, { interface: _, ...conf } = completar(padrao, d.config || {}), { interface: __, ...base } = padrao;
      if (JSON.stringify(ordem(conf)) !== JSON.stringify(ordem(base))) return true;
      // Fora dos dados principais: Inglês, conta na nuvem e perfil deste aparelho.
      const ingles = JSON.parse(localStorage.getItem('constante:ingles') || 'null');
      if (ingles && (cheio(ingles.cartoes) || (ingles.revisoes || []).length || ingles.linhas)) return true;
      for (const gaveta of ['constante:cederj', 'constante:quimfis']) {
        const x = JSON.parse(localStorage.getItem(gaveta) || 'null');
        if (x && (cheio(x.tarefas) || cheio(x.ex) || cheio(x.cartoes) || cheio(x.redacoes) || x.config?.em)) return true;
      }
      if (['constante:sessao', 'constante:nuvem-sync'].some(k => localStorage.getItem(k))) return true;
      const perfil = JSON.parse(localStorage.getItem('constante:perfil') || 'null');
      if (perfil && (perfil.apelido || perfil.foto || perfil.avatar)) return true;
      return false;
    } catch { return true; }
  },

  // Conta tudo que existe nos dados, em qualquer versão. Serve para comparar antes e depois.
  contar(d) {
    const cursos = Object.values(d.cursos || {}), videos = cursos.flatMap(c => Object.values(c.videos || {})), dias = Object.values(d.dias || {}), sessoes = d.sessoes || [];
    const tamanho = o => Object.keys(o || {}).length, soma = (lista, f) => lista.reduce((t, x) => t + f(x), 0);
    const listas = dias.flatMap(x => [x, ...Object.values(x.listas || {})]);
    return {
      'vídeos assistidos': videos.filter(v => v.visto).length,
      'anotações': videos.filter(v => v.nota).length,
      'letras nas anotações': soma(videos, v => (v.nota || '').length),
      'links e durações': videos.filter(v => v.link).length + videos.filter(v => v.duracao).length,
      'pesos editados': soma(cursos, c => tamanho(c.pesos)),
      'tópicos do roadmap': soma(cursos, c => tamanho(c.temas)),
      'sessões de foco': sessoes.length,
      'segundos de foco': Math.round(soma(sessoes, s => Number(s.seg) || 0)),
      'dias registrados': dias.length,
      'dias fechados': dias.filter(x => x.fechado).length,
      'dias congelados': dias.filter(x => x.congelado).length,
      'tarefas marcadas': soma(listas, x => Object.values(x.tarefas || {}).filter(Boolean).length),
      'dias com exercício': listas.filter(x => x.exercicio).length,
      'checklists completas': listas.filter(x => x.checklist).length,
      'tarefas da checklist': (d.config?.tarefas || []).length + soma(cursos, c => (c.tarefas || []).length),
      'exercícios no histórico': soma(Object.values(d.exercicios || {}), x => (x.historico || []).length),
      'desafios no histórico': soma(Object.values(d.desafios || {}), x => (x.historico || []).length),
      'conquistas': tamanho(d.conquistas),
      'dias de descanso': dias.filter(x => x.descanso).length,
      'letras do plano e do porquê': [d.porque?.texto, d.plano?.gatilho, d.plano?.local, d.plano?.obstaculo, d.plano?.saida].join('').length,
      'resumos': videos.filter(v => v.resumo).length,
      'revisões feitas': soma(videos, v => (v.rev?.feitas || []).length),
      'letras dos resumos, do diário e das cartas': soma(videos, v => (v.resumo?.texto || '').length) + soma(dias, x => (x.aprendi || '').length) + soma(d.cartas || [], c => (c.texto || '').length),
      'cartas': (d.cartas || []).length,
      'semanas registradas': tamanho(d.semanas),
      'itens do caderno': (d.caderno?.itens || []).length + tamanho(d.caderno?.dominados),
      'missões cumpridas': soma(Object.values(d.missoes?.semanas || {}), s => (s.lista || []).filter(m => m.feita).length),
      'chefões vencidos': Object.values(d.chefoes || {}).filter(x => x?.vencido).length,
      'retrospectivas guardadas': tamanho(d.retros?.meses),
      'itens do currículo': ['experiencia', 'formacao', 'idiomas', 'versoes'].reduce((t, k) => t + (d.carreira?.[k] || []).length, 0) + tamanho(d.carreira?.readmes),
      'vídeos com progresso no player': videos.filter(v => v.player).length,
      'segundos vistos no player': Math.round(soma(videos, v => soma(v.player?.vistos || [], ([a, b]) => b - a))),
      'práticas registradas': soma(Object.values(d.praticas || {}), p => (p?.feitos || []).length),
      'projetos na vitrine': (d.projetos || []).length,
    };
  },

  // Converte passo a passo e confere cada um. Não mexe no original.
  executar(antigo) {
    this.linhasNovas = 0;
    const d = JSON.parse(JSON.stringify(antigo));
    while (d.versao < this.ATUAL) {
      const antes = this.contar(d), extras = this.passos[d.versao](d), depois = this.contar(d);
      const diferente = Object.keys(antes).filter(k => antes[k] + (extras[k] || 0) !== depois[k]);
      if (diferente.length) throw new Error(`A conferência não bateu em: ${diferente.map(k => `${k} (${antes[k]} antes, ${depois[k]} depois)`).join(', ')}.`);
      d.versao++;
    }
    return d;
  },
};
