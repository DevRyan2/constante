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

   "Já fiz este desafio": a frase e o link são opcionais. O desafio fica
   concluído (com a data) e nunca mais é oferecido: nem nas 3 opções, nem no
   relâmpago, nem para travar o próximo vídeo. Abrir de novo pela lista e
   registrar outra vez é "refazer": fica guardado, mas não dá XP nem conta de novo.
   Em Projetos, a lista "Desafios feitos" tem "Ainda não fiz": o desafio volta
   para os que faltam e sai do XP, das contas e da Vitrine. Nada é apagado:
   desfeitos[id] guarda QUANDO você tocou, e o registro de antes disso deixa
   de valer. Na nuvem, os registros e os desfeitos juntam por união.

   Exercício ("Fiz este exercício" e o "Fiz" da prática): grava pela chave do
   exercício ('f:id', ou 'm:modelo:cenário' sem a semente dos números), com a
   data. O +10 XP vem uma vez só por exercício: marcar de novo fica guardado
   como refeito (conta como prática do dia, sem XP e sem contar de novo).
   "Ainda não fiz" (desfeitos['exercicio|chave']) tira o exercício das contas,
   mas não tira o XP já ganho. Antes da versão 16 dos dados, cada toque dava
   XP: esse XP fica (xpExercicioAntigo guarda até quando valeu a regra antiga).
   ===================================================================== */

const PADRAO_PRATICA = { exercicio: 5, desafio: 12 };
const XP_PRATICA = { exercicio: 10, desafio: 40 };   // o desafio vale mais que o exercício

const Pratica = {
  ver: id => Estado.dados.praticas[id] || { feitos: [], adiado: null, opcoes: null, desfeitos: {} },
  dados(id) { const p = Estado.dados.praticas[id] ??= { feitos: [], adiado: null, opcoes: null, desfeitos: {} }; p.desfeitos ??= {}; return p; },
  cada(curso, tipo) {
    const f = Estado.curso(curso.id), n = tipo === 'desafio' ? f.desafioCada : f.praticaCada;
    return Number.isFinite(n) && n >= 0 ? n : PADRAO_PRATICA[tipo];
  },
  // A chave do "Ainda não fiz" em desfeitos: o id do desafio, ou 'exercicio|' + o exercício sem a semente dos números.
  chaveDesfeito: f => f.tipo === 'exercicio' ? `exercicio|${Reuso.base(f.id)}` : f.id,
  // Um registro vale enquanto não veio um "Ainda não fiz" depois dele.
  vale: (p, f) => !((f.tipo === 'desafio' || f.tipo === 'exercicio') && (p?.desfeitos?.[Pratica.chaveDesfeito(f)] || 0) >= f.quando),
  vivos(id) { const p = this.ver(id); return (p.feitos || []).filter(f => this.vale(p, f)); },
  // Todos os registros, de todos os cursos: os dias em que você praticou (fechar o dia, sequência).
  // Um "Ainda não fiz" não apaga o dia já praticado. A volta de um desfeito não conta como prática nova.
  todos: () => Object.entries(Estado.dados.praticas).flatMap(([curso, p]) => (p.feitos || []).filter(f => !f.volta).map(f => ({ ...f, curso }))),
  // Para conquistas, missões e totais: só o que vale, sem as vezes em que você refez o mesmo desafio,
  // e cada exercício uma vez só (o mesmo feito em dois cursos também: js/reuso.js).
  feitos: () => Pratica.distintos(Reuso.praticas(Object.keys(Estado.dados.praticas).flatMap(curso => Pratica.vivos(curso).filter(f => f.tipo === 'exercicio' || !f.refeito).map(f => ({ ...f, curso }))))),
  // O mesmo exercício marcado mais de uma vez conta uma vez: a primeira. Desafios passam como estão.
  distintos(lista) {
    const chave = f => `${Catalogo.cursos[f.curso]?.fonte || f.curso}|${Reuso.base(f.id)}`, primeiro = new Map();
    for (const f of lista) if (f.tipo === 'exercicio') { const ja = primeiro.get(chave(f)); if (!ja || f.quando < ja.quando) primeiro.set(chave(f), f); }
    return lista.filter(f => f.tipo !== 'exercicio' || primeiro.get(chave(f)) === f);
  },
  // O que dá XP. Desafio: o que conta (feitos). Exercício: a primeira vez de cada um, e "Ainda não fiz" não tira
  // o XP já ganho. Até Estado.dados.xpExercicioAntigo (o último "Fiz" de exercício antes da versão 16 dos dados),
  // cada toque em "Fiz" dava XP, mesmo repetido: esse XP fica como estava.
  // Dados ainda não convertidos (versão 15 ou anterior, como na conferência da migração) seguem a regra antiga inteira.
  comXP() {
    const ate = (Estado.dados.versao || 0) < 16 ? Infinity : Estado.dados.xpExercicioAntigo || 0;
    const exercicios = Reuso.praticas(Object.entries(Estado.dados.praticas).flatMap(([curso, p]) => (p.feitos || []).filter(f => f.tipo === 'exercicio' && !f.refeito && !f.volta).map(f => ({ ...f, curso }))));
    const primeiros = new Set(this.distintos(exercicios));
    return [...this.feitos().filter(f => f.tipo !== 'exercicio'), ...exercicios.filter(f => primeiros.has(f) || f.quando <= ate)];
  },
  // Já existe algum "Fiz" deste exercício (mesmo com "Ainda não fiz" depois), aqui ou no curso que tem o mesmo?
  jaRegistrado(curso, id) {
    const b = Reuso.base(id);
    return [curso, ...Reuso.irmaos(curso)].some(c => (this.ver(c.id).feitos || []).some(f => f.tipo === 'exercicio' && Reuso.base(f.id) === b && (c === curso || Reuso.tem(curso, 'exercicio', f.id))));
  },
  // O desafio está concluído (aqui ou no curso que tem o mesmo)?
  concluido: (curso, id) => Reuso.fez(curso, 'desafio', id),
  // Os liberados que você ainda não fez: os únicos que são oferecidos.
  pendentes(curso) { return this.desafiosLiberados(curso).filter(x => !this.concluido(curso, x.id)); },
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
    const temLiberado = tipo === 'desafio' ? this.pendentes(curso).length > 0 : Recomendador.temLiberado(curso);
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
    if (d.opcoes?.tipo === s.tipo && d.opcoes.dia === dia && d.opcoes.bloco === s.bloco) {
      if (s.tipo !== 'desafio') return d.opcoes.ids;
      const ainda = d.opcoes.ids.filter(id => !this.concluido(curso, id));   // um desafio concluído nunca volta como opção
      if (ainda.length) return ainda;
    }
    let ids = [];
    if (s.tipo === 'desafio') ids = this.pendentes(curso).slice(0, 3).map(x => x.id);
    else {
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

  // Registra a prática. O desafio também entra na Vitrine de projetos (uma vez só por desafio).
  // Desafio já concluído = refazer: fica guardado, sem XP e sem contar de novo.
  // Exercício que já teve um "Fiz" (mesmo desmarcado depois) = refeito: conta como prática do dia, sem XP a mais.
  registrar(curso, tipo, id, { texto = '', link = '', turbinada = false } = {}) {
    const d = this.dados(curso.id), agora = Date.now(), f = { tipo, id, quando: agora, dia: chaveDia() };
    if (texto) f.texto = texto;
    if (link) f.link = link;
    if (turbinada) f.turbinada = true;
    if (tipo === 'desafio' ? this.concluido(curso, id) : this.jaRegistrado(curso, id)) f.refeito = true;
    d.feitos.push(f);
    d.opcoes = null;
    d.adiado = null;
    if (tipo === 'desafio') {
      const x = this.desafio(curso, id), ja = this.projetoDo(curso, id);
      if (!ja) Estado.dados.projetos.push({ id: `d-${agora}`, origem: 'desafio', curso: curso.id, ref: id, nome: x?.titulo || id, data: chaveDia(), descricao: texto, link });
      else { if (texto && !ja.descricao) ja.descricao = texto; if (link && !ja.link) ja.link = link; }   // completa, sem trocar o que você escreveu
    }
    mudou();
    return f;
  },
  // O projeto da Vitrine que veio deste desafio (neste curso ou no que tem o mesmo).
  projetoDo(curso, id) {
    const familia = Reuso.chaveCaderno(`${curso.id}|d`);
    return Estado.dados.projetos.find(p => p.origem === 'desafio' && p.ref === id && Reuso.chaveCaderno(`${p.curso}|d`) === familia);
  },
  // O registro que vale de um desafio (ou exercício) concluído (o mais antigo que conta), ou null.
  registroDe(curso, id, tipo = 'desafio') {
    const vale = this.vivos(curso.id).filter(f => f.tipo === tipo && Reuso.base(f.id) === Reuso.base(id));
    const daqui = vale.length ? vale : Reuso.feitasNoOutro(curso).filter(f => f.tipo === tipo && Reuso.base(f.id) === Reuso.base(id));
    return [...daqui].sort((a, b) => Boolean(a.refeito) - Boolean(b.refeito) || String(a.dia || '').localeCompare(String(b.dia || '')) || a.quando - b.quando)[0] || null;
  },
  // A lista "Desafios feitos" (Projetos): um por desafio, com a data da primeira vez que conta.
  concluidos() {
    const lista = new Map();
    for (const cursoId of Object.keys(Estado.dados.praticas)) {
      const curso = Catalogo.cursos[cursoId];
      if (!curso) continue;
      for (const f of this.vivos(cursoId)) {
        if (f.tipo !== 'desafio') continue;
        const k = `${curso.fonte || curso.id}|${Reuso.base(f.id)}`, ja = lista.get(k);
        if (!ja) { lista.set(k, { curso, id: f.id, titulo: this.desafio(curso, f.id)?.titulo || f.id, f, cursos: [curso] }); continue; }
        if (!ja.cursos.includes(curso)) ja.cursos.push(curso);
        if (Boolean(f.refeito) < Boolean(ja.f.refeito) || (Boolean(f.refeito) === Boolean(ja.f.refeito) && f.dia < ja.f.dia)) Object.assign(ja, { curso, id: f.id, f });
      }
    }
    return [...lista.values()].sort((a, b) => String(b.f.dia || '').localeCompare(String(a.f.dia || '')) || b.f.quando - a.f.quando);
  },
  // Os exercícios feitos (tela Exercícios): um por exercício, com a data da primeira vez que conta.
  exerciciosFeitos(curso) {
    const lista = new Map();
    for (const f of Reuso.feitas(curso)) {
      if (f.tipo !== 'exercicio') continue;
      const k = Reuso.base(f.id), ja = lista.get(k);
      if (!ja || f.quando < ja.quando) lista.set(k, f);
    }
    return [...lista.values()].map(f => ({ f, ex: Recomendador.obter(curso, f.id) })).filter(x => x.ex)
      .sort((a, b) => String(b.f.dia || '').localeCompare(String(a.f.dia || '')) || b.f.quando - a.f.quando);
  },
  // "Ainda não fiz": marca a hora em todos os cursos onde o desafio (ou exercício) estava feito. Devolve o que
  // precisa para voltar atrás (Pratica.voltar). Nada é apagado. No exercício, o XP já ganho fica (comXP).
  desfazer(curso, id, tipo = 'desafio') {
    const antes = this.registroDe(curso, id, tipo), agora = Date.now();
    if (!antes) return null;
    for (const c of [curso, ...Reuso.irmaos(curso)]) for (const f of this.vivos(c.id)) if (f.tipo === tipo && Reuso.base(f.id) === Reuso.base(id)) this.dados(c.id).desfeitos[this.chaveDesfeito(f)] = agora;
    mudou();
    return antes;
  },
  // Voltar atrás de um "Ainda não fiz": um registro novo, com o dia, a frase e o link de antes.
  // Não é um dia novo de prática (volta: true) e o XP volta uma vez só (no exercício, ele nunca saiu: refeito).
  voltar(curso, id, antes, tipo = 'desafio') {
    if (!antes || Reuso.fez(curso, tipo, id)) return;
    const f = { tipo, id: tipo === 'exercicio' ? antes.id : id, quando: Date.now(), dia: antes.dia, volta: true };
    if (tipo === 'exercicio') f.refeito = true;
    for (const k of ['texto', 'link', 'turbinada']) if (antes[k]) f[k] = antes[k];
    this.dados(curso.id).feitos.push(f);
    mudou();
  },
  // A Vitrine esconde (sem apagar) o projeto de um desafio que você marcou como "Ainda não fiz".
  escondido(p) {
    if (p.origem !== 'desafio' || !p.ref) return false;
    const curso = Catalogo.cursos[p.curso];
    if (!curso || !Object.values(Estado.dados.praticas).some(x => x?.desfeitos?.[p.ref])) return false;
    return !this.concluido(curso, p.ref);
  },

  /* ---------- nuvem e backup ---------- */
  // Os dois lados juntos: vale o corte mais tarde (o XP que cada aparelho já deu por "Fiz" repetido fica).
  corteXP: (a, b) => Math.max(...[a, b].map(n => Number.isFinite(n) && n > 0 ? n : 0)),
  limparDesfeitos: x => Object.fromEntries(Object.entries(x && typeof x === 'object' && !Array.isArray(x) ? x : {}).filter(([id, q]) => typeof id === 'string' && Number.isFinite(q) && q > 0)),
  // Junta dois lados: os registros por união (tipo, id e hora) e, de cada "Ainda não fiz", o mais novo.
  // O resto (adiado, opções do dia) fica como está em "aqui".
  juntar(aqui = {}, la = {}) {
    const fora = { ...(aqui || {}) };
    for (const [curso, pl] of Object.entries(la || {})) {
      if (!pl || !Array.isArray(pl.feitos)) continue;
      const pa = fora[curso];
      if (!pa || !Array.isArray(pa.feitos)) { fora[curso] = { feitos: [...pl.feitos], adiado: pl.adiado ?? null, opcoes: pl.opcoes ?? null, desfeitos: this.limparDesfeitos(pl.desfeitos) }; continue; }
      const chave = f => `${f.tipo}|${f.id}|${f.quando}`, ja = new Set(pa.feitos.map(chave));
      const feitos = [...pa.feitos, ...pl.feitos.filter(f => f && typeof f.id === 'string' && Number.isFinite(f.quando) && !ja.has(chave(f)))].sort((a, b) => a.quando - b.quando);
      const desfeitos = this.limparDesfeitos(pa.desfeitos);
      for (const [id, q] of Object.entries(this.limparDesfeitos(pl.desfeitos))) desfeitos[id] = Math.max(desfeitos[id] || 0, q);
      fora[curso] = { ...pa, feitos, desfeitos };
    }
    return fora;
  },
  // A nuvem leu a cópia de lá (js/sincronia.js): junta aqui, sem gravar (vai na próxima gravação).
  juntarDaNuvem(la) {
    if (!la?.praticas || typeof la.praticas !== 'object' || !Estado.dados?.praticas) return;
    Estado.dados.praticas = this.juntar(Estado.dados.praticas, la.praticas);
    Estado.dados.xpExercicioAntigo = this.corteXP(Estado.dados.xpExercicioAntigo, la.xpExercicioAntigo);
  },

  /* ---------- contas para XP, ofensiva e conquistas ---------- */
  xp() { return this.comXP().reduce((t, f) => t + (XP_PRATICA[f.tipo] || 0), 0); },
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
    const lista = this.pendentes(curso).filter(x => x.tempo === '15 min');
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

// "12 dez de 2026"
const diaComAno = dia => `${dataCurta(dia)} de ${String(dia).slice(0, 4)}`;

// Formulário do desafio: "Já fiz este desafio". A frase e o link são opcionais.
// Já concluído: mostra a data, e registrar de novo é refazer (sem XP a mais).
function formularioDesafio(curso, x) {
  const antes = Pratica.concluido(curso, x.id) && Pratica.registroDe(curso, x.id);
  return `<form class="registro-desafio plano-form" data-desafio="${esc(x.id)}" novalidate>
    ${antes ? `<p class="miudo desafio-feito-linha">${icone('certo', 'ic-linha')}Feito em ${esc(diaComAno(antes.dia))}. Registrar de novo guarda o que você fez, sem XP a mais.</p>` : ''}
    <label class="campo"><span>O que você fez (opcional, 1 ou 2 frases)</span><textarea name="texto" rows="2" maxlength="300" placeholder="Fiz um programa que…"></textarea></label>
    <label class="campo"><span>Link do GitHub (opcional)</span><input type="url" name="link" placeholder="https://github.com/…"></label>
    ${x.turbinada ? '<label class="liga"><span>Fiz também a versão turbinada</span><input type="checkbox" role="switch" name="turbinada"></label>' : ''}
    <div class="acoes fim"><button class="botao principal">${icone('certo')}${antes ? 'Registrar de novo' : 'Já fiz este desafio'}</button></div>
  </form>`;
}

// A janela da prática: primeiro as 3 opções, depois a escolhida.
function abrirPratica(curso, { escolhido = '', relampago = false } = {}) {
  Contexto.abriu(curso, null, '', { janela: true });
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
    html = `<h2>${esc(x.titulo)}</h2>${corpoDesafio(curso, x)}${formularioDesafio(curso, x)}`;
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
    if (b.dataset.praticaFiz) { Interface.fechar(); const f = Pratica.registrar(curso, 'exercicio', b.dataset.praticaFiz); return Interface.aviso(f.refeito ? 'Prática feita. Você já tinha feito este exercício, então não há XP a mais. Pode seguir para o próximo vídeo.' : 'Prática feita. Pode seguir para o próximo vídeo.', 'certo'); }
    if (b.dataset.pratica === 'voltar') return abrirPratica(curso, { relampago: s.relampago });
    if (b.dataset.pratica === 'adiar') { Pratica.adiar(curso, s); Estado.salvar(); Interface.fechar(); return Interface.aviso('Combinado: a prática fica para amanhã.', 'certo'); }
    if (b.dataset.pratica === 'dificil') { Caderno.diaDificil(curso); Interface.fechar(); mudou(); return Interface.aviso('Tudo bem. Hoje a prática não trava nada.', 'certo'); }
  };
  const form = $('.registro-desafio', d);
  // "Já fiz": grava na hora, o botão vira "Feito em <data>" e a janela fecha logo depois. Sem festa.
  if (form) form.onsubmit = e => {
    e.preventDefault();
    if (form.dataset.feito) return;   // dois toques seguidos: vale um
    const dados = new FormData(form), link = String(dados.get('link') || '').trim(), id = form.dataset.desafio;
    if (link && !/^https?:\/\//.test(link)) { $('input[name=link]', form)?.focus(); return Interface.aviso('O link precisa começar com https://', 'alerta'); }
    const refazendo = Pratica.concluido(curso, id);
    form.dataset.feito = '1';
    const f = Pratica.registrar(curso, 'desafio', id, { texto: String(dados.get('texto') || '').trim(), link, turbinada: Boolean(dados.get('turbinada')) });
    const botao = $('button.principal', form);
    if (botao) { botao.disabled = true; botao.innerHTML = `${icone('certo')}Feito em ${esc(dataCurta(f.dia))}`; botao.setAttribute('aria-live', 'polite'); }   // a data curta cabe numa linha até no celular pequeno
    setTimeout(() => {
      if ($('#janela').open && $('#janela').contains(form)) Interface.fechar();
      Interface.aviso(refazendo ? 'Registrado de novo, sem XP a mais.' : 'Desafio feito. Ele já está na sua Vitrine de projetos.', 'certo', { tempo: 6000 });
    }, 900);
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
  Contexto.abriu(curso, null, '', { janela: true });
  const d = Interface.janela(`<h2>${esc(x.titulo)}</h2>${corpoDesafio(curso, x)}${formularioDesafio(curso, x)}`, { classe: 'larga', aoFechar: desenhar });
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
