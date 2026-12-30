/* =====================================================================
   REUSO: um curso feito com o conteúdo de outro, sem copiar nada
   ---------------------------------------------------------------------
   Vale para o curso que tem o campo "fonte" (hoje: cursos/python.js, que lê
   o curso Engenharia de IA). A fonte nunca é alterada.

   1. MONTAR (uma vez, ao abrir o site): cada vídeo daqui é um objeto novo que
      HERDA tudo do vídeo da fonte (título, duração, link, assuntos...). Só o
      dono, a posição e o peso são daqui. Os exercícios são os mesmos objetos.

   2. UM REGISTRO SÓ: vídeo, tópico e chefão que existem nos dois cursos ficam
      salvos uma vez, na ficha da FONTE, e os dois cursos leem de lá. Por isso
      concluir (ou desmarcar) num aparece no outro na hora, em qualquer
      aparelho, e não há cópia que possa ficar diferente.
      Exercício e desafio: cada "Fiz" fica no curso em que foi feito, e o outro
      curso enxerga (feitas).

   3. ONDE FOI DE VERDADE: o campo "em" do vídeo diz em que curso você concluiu
      e quando: { py: 1766000000000 }. Sem ele, foi no curso da fonte. Só esse
      curso conta o vídeo para a prática obrigatória, a checklist e o gráfico
      do dia. No outro ele aparece feito, e mais nada.

   4. CONTAR UMA VEZ: XP, conquistas gerais, molduras e totais contam cada
      vídeo, tópico, exercício, desafio ou chefão uma vez, na data da primeira.
   ===================================================================== */

const CHAVE_ANTES_DA_COPIA = 'constante:antes-da-copia:';   // cópias feitas pelo antigo botão "Copiar meu progresso" (continuam em Ajustes)

const Reuso = {
  derivados: () => Object.values(Catalogo.cursos).filter(c => c.fonte),
  ehDerivado: v => Boolean(v?.origem),

  /* ---------- 1. montar ---------- */

  montar(curso) {
    const fonte = Catalogo.cursos[curso.fonte];
    if (!fonte || fonte === curso || fonte.fonte) return recusarCurso(curso, `ele usa o conteúdo do curso "${curso.fonte}", que não abriu.`);
    const secoes = new Map(fonte.modulos.flatMap(m => m.secoes).map(s => [s.nome, s]));
    for (const m of curso.modulos) {
      for (const s of m.secoes) {
        const base = secoes.get(s.de);
        if (!base) Catalogo.problemas.push(`O curso ${curso.nome} procura a seção "${s.de}" em ${fonte.nome}, e ela não existe mais. Confira o campo "de".`);
        s.nome ||= s.de;
        s.videos = (base?.videos || []).map(v => Object.assign(Object.create(v), { dono: curso.id, origem: v }));
      }
      m.secoes = m.secoes.filter(s => s.videos.length);
    }
    juntarVideos(curso);
    this.montarBancos(curso, fonte);
  },

  // Só entra o que os vídeos ou o mapa deste curso ensinam, e que não fala dos assuntos deixados de fora.
  montarBancos(curso, fonte) {
    const ensina = new Set([...curso.videos.flatMap(v => v.ensina), ...(curso.roadmap?.etapas || []).flatMap(e => e.itens).flatMap(i => i.libera || [])]);
    const fora = texto => (curso.semFalarDe || []).some(r => r.test(texto)), manter = new Set(curso.manter || []);
    const daqui = e => [...(e.requer || []), ...(e.topicos || [])].every(t => ensina.has(t)), texto = ({ id, ...resto }) => JSON.stringify(resto);
    const serve = e => daqui(e) && (manter.has(e.id) || !fora(`${e.id.replace(/-/g, ' ')} ${texto(e)}`));
    const banco = tipo => Catalogo[tipo][fonte.id] || [];
    for (const tipo of ['exercicios', 'desafios', 'praticos']) Catalogo[tipo][curso.id] = banco(tipo).filter(serve);
    // Exercício com variações: sai só o cenário que não serve. O lugar dele fica vazio, porque a chave salva usa a posição.
    Catalogo.modelos[curso.id] = banco('modelos').filter(m => daqui(m) && !fora(String(m.gerar)))
      .map(m => Object.assign(Object.create(m), { cenarios: m.cenarios.map(c => fora(JSON.stringify(c)) ? null : c) })).filter(m => m.cenarios.some(Boolean));
    const ids = new Set([...Catalogo.praticos[curso.id], ...Catalogo.desafios[curso.id]].map(x => x.id));
    Catalogo.habilidades[curso.id] = banco('habilidades').filter(h => h.liga.some(id => ids.has(id)));
    Catalogo.ajuda[curso.id] = Catalogo.ajuda[fonte.id] || {};
    const chefoes = Catalogo.chefoes[curso.id] = {};
    for (const [modulo, { de, ...textos }] of Object.entries(curso.chefoes || {})) {
      const base = Catalogo.chefoes[fonte.id]?.[de];
      if (base) chefoes[modulo] = Object.assign(Object.create(base), textos);
    }
    curso.nomesTopicos = Object.fromEntries(Object.entries(fonte.nomesTopicos || {}).filter(([t]) => ensina.has(t)));
  },

  /* ---------- 2. um registro só ---------- */

  // Os outros cursos que têm conteúdo em comum com este.
  irmaos(curso) {
    const fonte = curso.fonte || curso.id;
    return [Catalogo.cursos[fonte], ...this.derivados().filter(c => c.fonte === fonte)].filter(c => c && c !== curso);
  },
  // Onde mais este vídeo aparece: os cursos, sem contar o dele.
  cursosDoVideo(v) {
    const base = v.origem || v, curso = Catalogo.cursos[v.dono];
    return curso ? this.irmaos(curso).filter(c => { const x = c.porId[base.id]; return x && (x.origem || x) === base; }) : [];
  },
  // O exercício ou desafio existe neste curso? tipo: 'exercicio' (id 'f:x' ou 'm:x:cenario'), 'desafio' ou 'projeto' (da semana).
  tem(curso, tipo, id) {
    if (tipo !== 'exercicio') return (Catalogo[tipo === 'desafio' ? 'praticos' : 'desafios'][curso.id] || []).some(x => x.id === id);
    const [letra, nome, cenario] = String(id).split(':');
    return letra === 'f' ? (Catalogo.exercicios[curso.id] || []).some(x => x.id === nome) : Boolean((Catalogo.modelos[curso.id] || []).find(x => x.id === nome)?.cenarios[Number(cenario)]);
  },
  nomes: cursos => cursos.map(c => c.nome).join(' e '),

  // Em que curso e quando este vídeo foi concluído: { ia: quando }.
  onde(v) { const d = Estado.verVideo(v); return !d.visto ? {} : d.em || { [(v.origem || v).dono]: d.visto }; },
  // Quando ele foi concluído neste curso, de verdade. 0: ainda não foi, ou só aparece feito porque foi no outro.
  // Uma data mais velha que a marca atual é de antes de você desmarcar: só vale para a prática (contaNaPratica).
  feitoAqui(v) { const q = this.onde(v)[v.dono] || 0; return q >= (Estado.verVideo(v).visto || 0) ? q : 0; },
  contaNaPratica(v) { return this.onde(v)[v.dono] || 0; },
  // O curso em que ele foi concluído primeiro: o da data que está na marca.
  cursoDe(v) { const { visto } = Estado.verVideo(v); return Object.entries(this.onde(v)).find(([, q]) => q === visto)?.[0] || v.dono; },
  // Concluído primeiro no outro curso.
  repetido(v) { return Boolean(Estado.verVideo(v).visto) && this.cursoDe(v) !== v.dono; },

  // Marca como assistido. Devolve a função que desfaz, para o botão "Desfazer".
  marcar(v, quando = Date.now()) {
    const d = Estado.video(v), { visto, em } = d, novo = { ...em, [v.dono]: quando };
    d.visto = quando;
    if (v.origem || Object.keys(novo).length > 1) d.em = novo; else delete d.em;
    return () => { if (visto) d.visto = visto; else delete d.visto; if (em) d.em = em; else delete d.em; };
  },
  // Desmarca nos dois cursos. "em" fica: marcar de novo pelo outro curso não apaga a prática que este já devia.
  desmarcar(v) {
    const d = Estado.video(v);
    if (d.visto && this.cursosDoVideo(v).length) d.em = { ...this.onde(v) };
    delete d.visto;
  },
  confirmarDesmarcar(outros) {
    return !outros.length || Interface.confirmar('Desmarcar nos dois cursos?', `Isso também desmarca no curso ${this.nomes(outros)}. Suas anotações continuam guardadas.`, 'Desmarcar');
  },

  // As marcas dos tópicos do mapa. Tópico que também existe na fonte é lido e gravado lá.
  temas(curso) {
    const meus = Estado.curso(curso.id).temas;
    if (!curso.fonte) return meus;
    const onde = id => this.temaDaFonte(curso.id, id) ? Estado.curso(curso.fonte).temas : meus;
    return new Proxy({}, { get: (_, id) => onde(id)[id], has: (_, id) => id in onde(id), set: (_, id, valor) => { onde(id)[id] = valor; return true; }, deleteProperty: (_, id) => delete onde(id)[id] });
  },
  temaDaFonte(curso, id) {
    const c = Catalogo.cursos[curso];
    if (!c?.fonte) return false;
    c.temasDaFonte ??= new Set((Catalogo.cursos[c.fonte].roadmap?.itens || []).flatMap(i => i.partes.map(p => p.id)));
    return c.temasDaFonte.has(id);
  },
  cursosDoTema(curso, id) { return this.irmaos(curso).filter(c => curso.fonte ? this.temaDaFonte(curso.id, id) : this.temaDaFonte(c.id, id) && c.roadmap?.itens.some(i => i.partes.some(p => p.id === id))); },

  // O chefão reaproveitado fica salvo com a chave da fonte: 'py|objetos' -> 'ia|python'.
  // Chefão que mudou de módulo ("salvoEm" em cursos/chefoes.js) continua na chave de antes: 'ia|poo' -> 'ia|python'.
  chaveChefao(chave) {
    const [id, modulo] = String(chave).split('|'), c = Catalogo.cursos[id], de = c?.fonte && c.chefoes?.[modulo]?.de;
    return de ? this.chaveChefao(`${c.fonte}|${de}`) : Catalogo.chefoes[id]?.[modulo]?.salvoEm || chave;
  },

  // Os "Fiz" que valem neste curso: os dele e os do outro curso, quando o exercício também existe aqui.
  base: id => id.startsWith('m:') ? id.split(':').slice(0, 3).join(':') : id,
  // Só os registros que valem: um desafio com "Ainda não fiz" depois dele não conta (Pratica.vivos).
  feitasNoOutro(curso) { return this.irmaos(curso).flatMap(c => Pratica.vivos(c.id).filter(f => this.tem(curso, f.tipo, f.id))); },
  feitas(curso) {
    const meus = Pratica.vivos(curso.id), ja = new Set(meus.map(f => `${f.tipo}|${this.base(f.id)}`));
    return [...meus, ...this.feitasNoOutro(curso).filter(f => { const k = `${f.tipo}|${this.base(f.id)}`; return !ja.has(k) && ja.add(k); })];
  },
  fez(curso, tipo, id) { return this.feitas(curso).some(f => f.tipo === tipo && this.base(f.id) === this.base(id)); },

  /* ---------- juntar o que veio separado ---------- */

  // Até a versão 12 dos dados, cada curso tinha a própria marca. Junta tudo na ficha da fonte, com a data mais antiga.
  // Roda sempre que dados entram (abrir, restaurar, nuvem) e não muda nada em dados já juntos.
  // Devolve quanto mudou em cada total (só diminui o que estava marcado duas vezes).
  unir(dados) {
    const dobrados = { 'vídeos assistidos': 0, 'tópicos do roadmap': 0, 'chefões vencidos': 0 }, data = n => Number.isFinite(n) && n > 0 ? n : 0;
    for (const c of this.derivados()) {
      const ficha = dados.cursos?.[c.id];
      if (ficha) {
        const la = dados.cursos[c.fonte] ??= {};
        la.videos ??= {}; la.temas ??= {};
        for (const [id, meu] of Object.entries(ficha.videos || {})) {
          if (!c.porId[id]) continue;
          const d = la.videos[id] ??= {}, aqui = data(meu?.visto), antes = data(d.visto);
          for (const [campo, valor] of Object.entries(meu || {})) if (campo !== 'visto' && campo !== 'em' && !(campo in d)) d[campo] = valor;
          delete ficha.videos[id];
          if (!aqui) continue;
          if (antes) dobrados['vídeos assistidos']--;
          if (antes === aqui) continue;   // veio do botão "Copiar": o estudo foi no curso da fonte
          d.em = { ...(antes ? d.em || { [c.fonte]: antes } : {}), [c.id]: aqui };
          d.visto = antes ? Math.min(antes, aqui) : aqui;
        }
        for (const [id, quando] of Object.entries(ficha.temas || {})) {
          if (!this.temaDaFonte(c.id, id)) continue;
          if (la.temas[id]) dobrados['tópicos do roadmap']--;
          la.temas[id] = Math.min(la.temas[id] || Infinity, quando);
          delete ficha.temas[id];
        }
      }
      for (const modulo of Object.keys(c.chefoes || {})) {
        const minha = `${c.id}|${modulo}`, chave = this.chaveChefao(minha), b = dados.chefoes?.[minha];
        if (!b || chave === minha) continue;
        const a = dados.chefoes[chave] || { crit: {}, vencido: 0, vezes: 0 };
        if (a.vencido && b.vencido) dobrados['chefões vencidos']--;
        dados.chefoes[chave] = { crit: { ...b.crit, ...a.crit }, vencido: a.vencido && b.vencido ? Math.min(a.vencido, b.vencido) : a.vencido || b.vencido || 0, vezes: (a.vezes || 0) + (b.vezes || 0),
          ...(b.vencido && (!a.vencido || b.vencido < a.vencido) ? { onde: minha } : a.onde ? { onde: a.onde } : {}) };
        delete dados.chefoes[minha];
      }
    }
    return dobrados;
  },
  // Módulo que saiu de dentro de outro (campo "saiuDe" no arquivo do curso). Se você tinha pesos seus nos dois,
  // o peso antigo é dividido na proporção dos vídeos de cada um: cada aula continua valendo o que valia.
  // Roda sempre que dados entram. Depois de dividido (os dois com peso gravado), não muda mais nada.
  dividirPesos(dados) {
    for (const c of Object.values(Catalogo.cursos)) for (const novo of c.modulos.filter(m => m.saiuDe)) {
      const ficha = dados.cursos?.[c.id], velho = c.modulos.find(m => m.id === novo.saiuDe), pesos = ficha?.pesos || {}, meus = ficha?.pesosModulos;
      if (!meus || !velho || Number.isFinite(meus[novo.id])) continue;
      const tem = x => Number.isFinite(pesos[x.id]);
      if (!Number.isFinite(meus[velho.id]) && ![...velho.conta, ...novo.conta].some(tem)) continue;   // pesos padrão: nada a dividir
      const soma = m => m.conta.reduce((t, x) => t + (tem(x) ? pesos[x.id] : x.peso), 0), a = soma(velho), b = soma(novo), total = meus[velho.id] ?? velho.peso + novo.peso;
      if (!(a + b > 0)) continue;
      meus[velho.id] = total * a / (a + b);
      meus[novo.id] = total * b / (a + b);
    }
  },
  // Quantos itens em comum estavam feitos num curso e não no outro. Só para o aviso da migração.
  diferentes(dados) {
    let n = 0;
    for (const c of this.derivados()) {
      const f = Catalogo.cursos[c.fonte], ve = (id, parte) => dados.cursos?.[id]?.[parte] || {}, conta = (a, b) => { if (Boolean(a) !== Boolean(b)) n++; };
      for (const v of c.videos) conta(ve(c.id, 'videos')[v.id]?.visto, ve(f.id, 'videos')[v.id]?.visto);
      for (const i of c.roadmap?.itens || []) for (const p of i.partes) if (this.temaDaFonte(c.id, p.id)) conta(ve(c.id, 'temas')[p.id], ve(f.id, 'temas')[p.id]);
      const praticas = id => new Set((dados.praticas?.[id]?.feitos || []).filter(x => this.tem(c, x.tipo, x.id) && this.tem(f, x.tipo, x.id)).map(x => `${x.tipo}|${this.base(x.id)}`)), A = praticas(c.id), B = praticas(f.id);
      for (const k of new Set([...A, ...B])) conta(A.has(k), B.has(k));
      for (const modulo of Object.keys(c.chefoes || {})) conta(dados.chefoes?.[`${c.id}|${modulo}`]?.vencido, dados.chefoes?.[this.chaveChefao(`${c.id}|${modulo}`)]?.vencido);
    }
    return n;
  },
  // Depois de juntar: as conquistas de curso que o progresso já cumpre entram com a data em que você chegou lá, sem aviso.
  darConquistas() {
    const quando = v => Estado.verVideo(v).visto || 0;
    for (const c of Object.values(Catalogo.cursos).filter(x => this.irmaos(x).length)) {
      const data = x => x.tipo === 'topico' ? this.temas(c)[x.id] || 0 : quando(x);
      let soma = 0;
      const vistos = c.videos.filter(quando).sort((a, b) => quando(a) - quando(b)), passou = vistos.map(v => [quando(v), soma += Progresso.vale(c, v)]);
      for (const q of Progresso.conquistasDoCurso(c)) {
        if (!q.atingiu || q.ganhou || !vistos.length) continue;
        const pct = q.id.match(/-pct-(\d+)$/), mod = c.modulos.find(m => m.conta.length && q.id === `${c.id}-mod-${m.id}`);
        if (q.id === `${c.id}-video-1`) Estado.dados.conquistas[q.id] = quando(vistos[0]);
        else if (pct) Estado.dados.conquistas[q.id] = (passou.find(([, s]) => s >= pct[1] - 1e-6) || passou.at(-1))[0];
        else if (mod) Estado.dados.conquistas[q.id] = Math.max(...mod.conta.map(data));
      }
    }
  },
  // Módulo que saiu de outro: na primeira abertura, o que você já tinha alcançado nos dois entra sem aviso.
  moduloSeparado() {
    const marcos = Estado.dados.celebrados.marcos ??= {};
    for (const c of Object.values(Catalogo.cursos)) for (const novo of c.modulos.filter(m => m.saiuDe && !(`${c.id}-${m.id}` in marcos))) {
      for (const m of [novo, Progresso.modulo(c, novo.saiuDe)]) {
        const pct = Progresso.percentualModulo(c, m), chave = `${c.id}-${m.id}`;
        marcos[chave] = Math.max(marcos[chave] || 0, [75, 50, 25].find(n => pct >= n) || 0);
      }
      this.darConquistas();
    }
  },
  // Arquivo importado: "em" só aceita { curso: data }.
  limpar(dados) {
    for (const f of Object.values(dados.cursos)) for (const v of Object.values(f.videos)) {
      if (!v || !('em' in v)) continue;
      const certo = Object.entries(v.em && typeof v.em === 'object' ? v.em : {}).filter(([c, q]) => /^[a-z0-9-]{1,40}$/.test(c) && Number.isFinite(q) && q > 0);
      if (certo.length) v.em = Object.fromEntries(certo); else delete v.em;
    }
  },

  /* ---------- 3. contar uma vez ---------- */

  // O nome único de um vídeo: 'ia|a01', aberto pelo curso de IA ou pelo de Python.
  chaveVideo(cursoId, id) { const c = Catalogo.cursos[cursoId]; return c?.fonte && c.porId[id]?.origem ? `${c.fonte}|${id}` : `${cursoId}|${id}`; },
  // Cada vídeo assistido uma vez só, com a data da primeira: [{ curso, id, visto, video }]
  videos() {
    const mapa = new Map();
    for (const [curso, ficha] of Object.entries(Estado.dados.cursos)) for (const [id, v] of Object.entries(ficha.videos)) {
      if (!v.visto) continue;
      const chave = this.chaveVideo(curso, id), ja = mapa.get(chave);
      if (!ja || v.visto < ja.visto) mapa.set(chave, { curso, id, visto: v.visto, video: Catalogo.cursos[curso]?.porId[id] });
    }
    return [...mapa.values()];
  },
  // Os tópicos do mapa marcados, do mesmo jeito: as datas.
  temasFeitos() {
    const mapa = new Map();
    for (const [curso, ficha] of Object.entries(Estado.dados.cursos)) for (const [id, quando] of Object.entries(ficha.temas)) {
      if (!quando) continue;
      const chave = `${this.temaDaFonte(curso, id) ? Catalogo.cursos[curso].fonte : curso}|${id}`;
      mapa.set(chave, Math.min(mapa.get(chave) || Infinity, quando));
    }
    return [...mapa.values()];
  },
  // Práticas: se o mesmo exercício ou desafio foi feito em dois cursos, valem as do curso em que ele foi feito primeiro.
  praticas(feitos) {
    if (!this.derivados().length) return feitos;
    const chave = f => `${Catalogo.cursos[f.curso]?.fonte || f.curso}|${f.tipo}|${this.base(f.id)}`, primeiro = new Map();
    for (const f of feitos) { const ja = primeiro.get(chave(f)); if (!ja || f.quando < ja.quando) primeiro.set(chave(f), f); }
    return feitos.filter(f => primeiro.get(chave(f)).curso === f.curso);
  },
  // Caderno de erros e "Para refazer": 'py|v|a01' e 'ia|v|a01' são o mesmo item.
  chaveCaderno(chave) { const i = String(chave).indexOf('|'), { fonte } = Catalogo.cursos[String(chave).slice(0, i)] || {}; return fonte ? fonte + chave.slice(i) : chave; },

  // Para o que vale na plataforma inteira (molduras, títulos, "3 módulos completos"): o que apareceu feito num curso
  // porque foi concluído no outro não conta de novo. A barra e as conquistas de cada curso usam o progresso normal.
  semRepetir: false,
  soDaqui(conta) { const antes = this.semRepetir; this.semRepetir = true; try { return conta(); } finally { this.semRepetir = antes; } },
  // Curso ou módulo completo só vale de novo se pelo menos um vídeo dele foi concluído primeiro aqui.
  valeInteiro: videos => videos.some(v => !Reuso.repetido(v)),
  percentualSemRepetir: curso => Progresso.percentual(curso) === 100 && Reuso.valeInteiro(curso.videos) ? 100 : Reuso.soDaqui(() => Progresso.percentual(curso)),
  moduloSemRepetir: (curso, m) => Progresso.percentualModulo(curso, m) === 100 && (!m.videos.length || Reuso.valeInteiro(m.videos)) ? 100 : Reuso.soDaqui(() => Progresso.percentualModulo(curso, m)),
  // Módulos completos, sem repetir: se o módulo de onde vieram os vídeos já está completo, só ele conta.
  modulosCompletos() {
    const cheio = (c, m) => m.conta.length > 0 && this.moduloSemRepetir(c, m) === 100;
    return Object.values(Catalogo.cursos).flatMap(c => c.modulos.filter(m => {
      if (!c.fonte || !cheio(c, m)) return cheio(c, m);
      const fonte = Catalogo.cursos[c.fonte];
      return ![...new Set(m.videos.map(v => v.origem.modulo))].every(i => cheio(fonte, fonte.modulos[i]));
    })).length;
  },
  // O último vídeo concluído desta lista foi concluído neste curso? Para não comemorar duas vezes o mesmo passo.
  andouAqui(videos) {
    const quando = v => Estado.verVideo(v).visto || 0, ultimo = videos.reduce((a, b) => !a || quando(b) > quando(a) ? b : a, null);
    return !ultimo || this.feitoAqui(ultimo) === quando(ultimo);
  },

  /* ---------- telas ---------- */

  // "Compartilhado com ...", numa linha pequena. Vazio quando o item é só deste curso.
  linha: (cursos, mais = '') => cursos.length ? `<p class="miudo">Compartilhado com ${esc(Reuso.nomes(cursos))}.${mais}</p>` : '',
  linhaDoVideo(v) { return this.linha(this.cursosDoVideo(v)); },
  linhaDaPratica(curso, tipo, id) {
    const feito = tipo !== 'projeto' && this.fez(curso, tipo, id) ? `${icone('certo', 'ic-linha')}Você já fez este.` : '', outros = this.irmaos(curso).filter(c => this.tem(c, tipo, id));
    return outros.length ? this.linha(outros, feito && ` ${feito}`) : feito && `<p class="miudo">${feito}</p>`;
  },
  // Na tela Aulas: em cima, se o curso inteiro é compartilhado; senão, no módulo.
  linhaDasAulas(curso, videos) {
    const outros = this.irmaos(curso).filter(c => videos.length && videos.every(v => this.cursosDoVideo(v).includes(c)));
    return outros.length ? `Compartilhado com ${esc(this.nomes(outros))}.` : '';
  },
  // Em Ajustes > Este curso.
  ajuste(curso) {
    const outros = curso ? this.irmaos(curso) : [];
    if (!outros.length) return '';
    return `<section class="cartao"><h2>Progresso compartilhado</h2><p class="suave">Este curso e ${esc(this.nomes(outros))} têm conteúdo em comum. O que você conclui em um já aparece feito no outro, junto com as anotações.</p>
      <p class="miudo">O XP conta uma vez só. A prática obrigatória e a checklist do dia valem no curso em que você estudou.</p></section>`;
  },
};
