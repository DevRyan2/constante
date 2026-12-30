/* =====================================================================
   CURRÍCULO (seção "Currículo e portfólio", dentro de Projetos)
   ---------------------------------------------------------------------
   Um gerador simples, pensado para quem está começando e para a triagem
   automática: uma coluna, texto selecionável, seções com nomes padrão,
   sem foto, sem ícones e sem barras de nível. Sem inteligência artificial:
   o site só organiza o que você escreve e nunca inventa nada.

   PRIVACIDADE: nome, telefone, e-mail e links ficam só neste navegador
   (e no seu backup particular). Nada daqui vai para o perfil público, o
   rank ou qualquer arquivo do site. Não há fogo, XP nem conquistas no
   que é gerado.

   Um caminho só para todas as saídas: Curriculo.modelo() monta o conteúdo
   e html(), texto(), markdown() e Docx.criar() só mudam o formato.

   Contatos, experiência, formação e idiomas valem para todas as versões.
   Objetivo, habilidades, projetos e o texto da vaga são de cada versão.
   ===================================================================== */

const GRUPOS_HABILIDADE = ['Linguagens', 'Ferramentas', 'Bancos de dados', 'Bibliotecas', 'Conhecimentos'];
const MAXIMO_VERSOES = 5;   // além da principal
// O que um módulo concluído permite sugerir. Você confirma, um por um.
const HABILIDADES_DO_MODULO = {
  'ia|python': [['Python', 'Linguagens']], 'ia|poo': [['Orientação a objetos', 'Conhecimentos']], 'ia|banco': [['SQL', 'Linguagens'], ['SQLite', 'Bancos de dados']],
  'ia|dados': [['Pandas', 'Bibliotecas'], ['NumPy', 'Bibliotecas']], 'ia|matematica': [['Estatística básica', 'Conhecimentos']], 'ia|llms': [['APIs de IA', 'Conhecimentos'], ['RAG', 'Conhecimentos']], 'ia|ml': [['scikit-learn', 'Bibliotecas']],
  // Curso Python: os mesmos nomes do módulo de IA, para a sugestão não vir repetida.
  'py|fundamentos': [['Lógica de programação', 'Conhecimentos']], 'py|estruturas': [['Lógica de programação', 'Conhecimentos']], 'py|funcoes': [['Python', 'Linguagens']], 'py|objetos': [['Python', 'Linguagens'], ['Orientação a objetos', 'Conhecimentos']],
  'git|git': [['Git', 'Ferramentas'], ['GitHub', 'Ferramentas'], ['Markdown', 'Linguagens']],
  'javascript|dom': [['DOM', 'Conhecimentos']], 'javascript|repeticoes': [['Lógica de programação', 'Conhecimentos']], 'javascript|avancando': [['JavaScript', 'Linguagens']],
};
const MODELOS_EXPERIENCIA = ['Operei ___, seguindo ___ (normas ou procedimentos)', 'Organizei ___, o que ajudou a equipe a ___', 'Reduzi ___ ao ___ (número só se você puder comprovar)', 'Registrei e conferi ___ usando ___', 'Atendi ___ e resolvi ___'];
const PREENCHIDO = t => Boolean(String(t || '').trim());
const linkSeguro = t => { const l = String(t || '').trim(); return /^https?:\/\/[^\s"'<>]+$/i.test(l) ? l : /^(www\.)?[\w-]+(\.[\w-]+)+(\/[^\s"'<>]*)?$/.test(l) ? `https://${l}` : ''; };
const linkCurto = t => String(t).trim().replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

const Curriculo = {
  d: () => Estado.dados.carreira,
  versoes() { const { versoes } = this.d(); return versoes.length ? versoes : [{ id: 'principal', nome: 'Principal', objetivo: '', habilidades: [], projetos: [], vaga: '' }]; },
  versao() { const l = this.versoes(); return l.find(v => v.id === this.d().ativa) || l[0]; },
  // Para gravar: cria a principal na primeira vez que você escreve algo.
  paraGravar() { const d = this.d(); if (!d.versoes.length) d.versoes = this.versoes(); return this.versao(); },
  novaVersao(nome) {
    const d = this.d(), atual = this.paraGravar(), limpo = nome.trim().slice(0, 40);
    if (!limpo || d.versoes.length > MAXIMO_VERSOES) return null;
    const nova = { ...JSON.parse(JSON.stringify(atual)), id: `v-${Date.now()}`, nome: limpo };
    d.versoes.push(nova);
    d.ativa = nova.id;
    return nova;
  },
  apagarVersao() {
    const d = this.d(), v = this.versao();
    if (d.versoes.length < 2 || v === d.versoes[0]) return false;
    d.versoes = d.versoes.filter(x => x !== v);
    d.ativa = d.versoes[0].id;
    return true;
  },

  /* ---------- de onde vêm as sugestões ---------- */

  // [{ nome, grupo, de }]: só do que você concluiu ou registrou. Nada é marcado sozinho.
  sugestoes() {
    const lista = [];
    const por = (nome, grupo, de) => { if (!lista.some(x => semAcento(x.nome) === semAcento(nome))) lista.push({ nome, grupo, de }); };
    for (const c of listaDeCursos()) for (const m of c.modulos) if (m.conta.length && Progresso.percentualModulo(c, m) === 100) for (const [nome, grupo] of HABILIDADES_DO_MODULO[`${c.id}|${m.id}`] || [[m.nome, 'Conhecimentos']]) por(nome, grupo, `módulo ${m.nome} concluído`);
    for (const h of Projetos.habilidades()) if (h.sabe) por(h.nome, 'Conhecimentos', 'você já fez em um desafio ou projeto');
    for (const h of this.d().minhas) por(h.nome, h.grupo, 'você acrescentou');
    // Marcada antes e que já não seria sugerida (ex.: um vídeo desmarcado): continua na lista.
    for (const v of this.versoes()) for (const nome of v.habilidades) por(nome, 'Conhecimentos', 'você já tinha marcado');
    return lista;
  },
  habilidades(v = this.versao()) { return this.sugestoes().filter(h => v.habilidades.includes(h.nome)); },
  projetos(v = this.versao()) {
    const { projetos } = this.d();
    return v.projetos.map(id => Projetos.lista().find(p => p.id === id)).filter(Boolean).map(p => { const x = projetos[p.id] || {}; return { id: p.id, nome: p.nome, resumo: PREENCHIDO(x.resumo) ? x.resumo : p.descricao || '', tecnologias: x.tecnologias || '', codigo: linkSeguro(p.link), noAr: linkSeguro(x.noAr) }; });
  },
  // Cursos concluídos aqui, com o período em que você assistiu.
  cursosConcluidos() {
    const ja = new Set(this.d().formacao.map(f => semAcento(f.curso))), mesAno = ms => { const x = MelhorHorario.em(ms).dia; return `${x.slice(5, 7)}/${x.slice(0, 4)}`; };
    return listaDeCursos().filter(c => Progresso.percentual(c) === 100 && !ja.has(semAcento(c.nome))).map(c => {
      const datas = c.videos.map(v => Estado.verVideo(v).visto).filter(Boolean).sort((a, b) => a - b);
      return { curso: c.nome, periodo: datas.length ? [...new Set([mesAno(datas[0]), mesAno(datas.at(-1))])].join(' a ') : '' };
    });
  },

  /* ---------- o conteúdo, igual para todos os formatos ---------- */

  modelo(v = this.versao()) {
    const { dados: c, experiencia, formacao, idiomas } = this.d(), limpo = t => String(t || '').trim().replace(/\s+/g, ' ');
    const contato = [[c.cidade], [c.telefone], [c.email, /^[^\s@]+@[^\s@]+$/.test(limpo(c.email)) ? `mailto:${limpo(c.email)}` : ''], ...[c.linkedin, c.github, c.site].map(l => [linkSeguro(l) && linkCurto(l), linkSeguro(l)])].filter(([t]) => PREENCHIDO(t)).map(([t, href = '']) => ({ texto: limpo(t), href }));
    const habilidades = this.habilidades(v), secoes = [], secao = (titulo, blocos) => { if (blocos.length) secoes.push({ titulo, blocos }); };
    const item = (titulo, sub, periodo, linhas = [], links = []) => ({ tipo: 'item', titulo: limpo(titulo), sub: limpo(sub), periodo: limpo(periodo), linhas: linhas.map(limpo).filter(Boolean), links });
    secao('Objetivo', PREENCHIDO(v.objetivo) ? [{ tipo: 'p', texto: limpo(v.objetivo) }] : []);
    secao('Habilidades técnicas', GRUPOS_HABILIDADE.map(g => ({ tipo: 'p', rotulo: g, texto: habilidades.filter(h => h.grupo === g).map(h => h.nome).join(', ') })).filter(b => b.texto));
    secao('Projetos', this.projetos(v).map(p => item(p.nome, '', '', [p.resumo, PREENCHIDO(p.tecnologias) ? `Tecnologias: ${p.tecnologias}` : ''], [p.codigo && { texto: `Código: ${linkCurto(p.codigo)}`, href: p.codigo }, p.noAr && { texto: `No ar: ${linkCurto(p.noAr)}`, href: p.noAr }].filter(Boolean))));
    secao('Experiência profissional', experiencia.filter(e => PREENCHIDO(e.cargo) || PREENCHIDO(e.empresa)).map(e => item(e.cargo || e.empresa, e.cargo ? e.empresa : '', e.periodo, String(e.pontos || '').split('\n').map(l => l.replace(/^\s*[-•*]\s*/, '')))));
    secao('Formação e cursos', formacao.filter(f => PREENCHIDO(f.curso)).map(f => item(f.curso, f.instituicao, f.periodo)));
    secao('Idiomas', idiomas.some(i => PREENCHIDO(i.idioma)) ? [{ tipo: 'p', texto: idiomas.filter(i => PREENCHIDO(i.idioma)).map(i => `${limpo(i.idioma)}${i.nivel ? ` (${i.nivel.toLowerCase()})` : ''}`).join(', ') }] : []);
    return { nome: limpo(c.nome), contato, secoes };
  },
  html(m = this.modelo()) {
    const link = l => l.href ? `<a href="${esc(l.href)}">${esc(l.texto)}</a>` : esc(l.texto);
    return `<article class="cv" lang="pt-BR"><h1>${esc(m.nome)}</h1>${m.contato.length ? `<p class="cv-contato">${m.contato.map(link).join(' | ')}</p>` : ''}
      ${m.secoes.map(s => `<section><h2>${esc(s.titulo)}</h2>${s.blocos.map(b => b.tipo === 'p' ? `<p>${b.rotulo ? `<strong>${esc(b.rotulo)}:</strong> ` : ''}${esc(b.texto)}</p>`
        : `<div class="cv-item"><h3>${esc(b.titulo)}${b.sub ? ` <span>| ${esc(b.sub)}</span>` : ''}${b.periodo ? ` <span>| ${esc(b.periodo)}</span>` : ''}</h3>${b.linhas.length ? `<ul>${b.linhas.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}${b.links.length ? `<p>${b.links.map(link).join(' | ')}</p>` : ''}</div>`).join('')}</section>`).join('')}</article>`;
  },
  texto(m = this.modelo()) {
    const bloco = b => b.tipo === 'p' ? `${b.rotulo ? `${b.rotulo}: ` : ''}${b.texto}` : [[b.titulo, b.sub, b.periodo].filter(Boolean).join(' | '), ...b.linhas.map(l => `- ${l}`), ...(b.links.length ? [b.links.map(l => l.texto).join(' | ')] : [])].join('\n');
    const separa = s => s.blocos[0].tipo === 'item' && s.blocos.some(b => b.linhas.length || b.links.length) ? '\n\n' : '\n';
    return [[m.nome, m.contato.map(l => l.texto).join(' | ')].filter(Boolean).join('\n'), ...m.secoes.map(s => `${s.titulo.toUpperCase()}\n${s.blocos.map(bloco).join(separa(s))}`)].filter(Boolean).join('\n\n') + '\n';
  },
  markdown(m = this.modelo()) {
    const e = mdSeguro, link = l => l.href ? `[${e(l.texto)}](${l.href})` : e(l.texto);
    const bloco = b => b.tipo === 'p' ? `${b.rotulo ? `**${e(b.rotulo)}:** ` : ''}${e(b.texto)}` : [`### ${[b.titulo, b.sub, b.periodo].filter(Boolean).map(e).join(' | ')}`, b.linhas.map(l => `- ${e(l)}`).join('\n'), b.links.map(link).join(' | ')].filter(Boolean).join('\n\n');
    return [`# ${e(m.nome) || 'Currículo'}`, m.contato.map(link).join(' | '), ...m.secoes.map(s => `## ${s.titulo}\n\n${s.blocos.map(bloco).join('\n\n')}`)].filter(Boolean).join('\n\n') + '\n';
  },

  /* ---------- verificador ---------- */

  // Quantas páginas A4 ocupa, medindo numa folha escondida do mesmo tamanho da impressão.
  paginas(m = this.modelo()) {
    const caixa = document.createElement('div');
    caixa.className = 'cv-medida';
    caixa.innerHTML = `<div class="cv-regua"></div>${this.html(m)}`;
    document.body.append(caixa);
    const alto = $('.cv', caixa).getBoundingClientRect().height, folha = $('.cv-regua', caixa).getBoundingClientRect().height;
    caixa.remove();
    return alto / folha;
  },
  // [{ ok, texto, dica }]. Sem nota: só uma lista para você conferir.
  conferir(v = this.versao()) {
    const { dados: c, experiencia } = this.d(), m = this.modelo(v), tudo = this.texto(m), projetos = this.projetos(v), n = this.habilidades(v).length, pag = this.paginas(m), objetivo = String(v.objetivo || '').trim();
    const cortar = [projetos.length > 4 && 'deixe de 2 a 4 projetos', experiencia.some(e => String(e.pontos || '').split('\n').filter(PREENCHIDO).length > 4) && 'use até 4 frases por experiência', objetivo.length > 400 && 'encurte o objetivo', n > 14 && 'mantenha só as habilidades que a vaga pede'].filter(Boolean);
    return [
      { ok: PREENCHIDO(c.nome), texto: 'Tem nome completo', dica: 'É a primeira linha que a pessoa lê.' },
      { ok: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim()) && Boolean(linkSeguro(c.github)), texto: 'Tem e-mail e GitHub', dica: 'Confira se o e-mail está certo e se o link do GitHub abre.' },
      { ok: PREENCHIDO(c.telefone), texto: 'Tem telefone com DDD', dica: 'Muitos recrutadores chamam por mensagem.' },
      { ok: objetivo.length >= 60 && objetivo.length <= 400, texto: 'Tem objetivo, em 2 ou 3 linhas', dica: !objetivo ? 'Diga o cargo que busca, sua base técnica e o que quer aprender.' : objetivo.length > 400 ? 'Está comprido. Corte para 2 ou 3 linhas.' : 'Está curto. Conte também a sua base técnica.' },
      { ok: n >= 3, texto: 'Tem habilidades técnicas', dica: 'Marque só as que você consegue explicar em uma conversa.' },
      { ok: projetos.length >= 2 && projetos.length <= 4 && projetos.every(p => p.codigo || p.noAr), texto: 'Tem de 2 a 4 projetos com link', dica: projetos.length && !projetos.every(p => p.codigo || p.noAr) ? `Sem link: ${projetos.filter(p => !p.codigo && !p.noAr).map(p => p.nome).join(', ')}.` : 'O link deixa a pessoa ver o seu código.' },
      { ok: pag <= 1, texto: 'Cabe em 1 página', dica: `Está com cerca de ${decimal(pag)} páginas. Para caber: ${(cortar.length ? cortar : ['corte as frases que não ajudam nesta vaga']).join('; ')}.` },
      { ok: true, texto: 'Sem foto, sem ícones e sem barras de nível', dica: '' },
      { ok: !/_{2,}/.test(tudo), texto: 'Sem lacunas "___" esquecidas', dica: 'Complete ou apague as lacunas dos modelos.' },
      ...this.portugues(tudo, experiencia),
    ];
  },
  // Dicas simples de escrita. Só aparecem quando há algo para olhar.
  portugues(tudo, experiencia) {
    const frases = experiencia.flatMap(e => String(e.pontos || '').split('\n')).map(t => t.trim()).filter(Boolean);
    return [
      /\p{Extended_Pictographic}/u.test(tudo) && 'Há um emoji no texto. No currículo, prefira só palavras.',
      /!/.test(tudo) && 'Há ponto de exclamação. Um ponto final passa mais seriedade.',
      tudo.split(/[.\n]/).some(f => f.trim().split(/\s+/).length > 35) && 'Há uma frase muito comprida. Divida em duas.',
      frases.some(f => /^(eu|fui|era|ajudava|trabalhava|fazia)\b/i.test(f)) && 'Comece as frases da experiência pela ação: "Operei…", "Organizei…", "Conferi…".',
      /\b(muito|bastante|proativ[oa]|dinâmic[oa])\b/i.test(tudo) && 'Palavras como "proativo" e "muito" dizem pouco. Troque por um exemplo do que você fez.',
      /(^|\s)(vc|pq|tb|blz)(\s|[.,]|$)/i.test(tudo) && 'Há uma abreviação de conversa. Escreva a palavra inteira.',
    ].filter(Boolean).map(t => ({ ok: false, leve: true, texto: 'Dica de escrita', dica: t }));
  },

  /* ---------- adaptar para uma vaga (comparação simples de palavras) ---------- */

  comparar(v = this.versao()) {
    const vaga = ` ${semAcento(v.vaga).replace(/[^a-z0-9+#.\s-]/g, ' ').replace(/\.(\s|$)/g, ' ').replace(/\s+/g, ' ')} `, meu = ` ${semAcento(this.texto(this.modelo(v))).replace(/[^a-z0-9+#.\s-]/g, ' ').replace(/\.(\s|$)/g, ' ').replace(/\s+/g, ' ')} `;
    const formas = termo => { const t = semAcento(termo).replace(/[^a-z0-9+#.\s-]/g, ' ').replace(/\s+/g, ' ').trim(); return [t, ...(IGUAIS_NA_VAGA.find(g => g.includes(t)) || [])]; };
    const tem = (onde, termo) => formas(termo).some(f => f && onde.includes(` ${f} `));
    const todas = this.sugestoes(), marcadas = new Set(v.habilidades);
    const aparecem = todas.filter(h => marcadas.has(h.nome) && tem(vaga, h.nome)).map(h => h.nome), naoMarcadas = todas.filter(h => !marcadas.has(h.nome) && tem(vaga, h.nome)).map(h => h.nome);
    // Primeiro os termos técnicos conhecidos, depois as palavras que a vaga repete.
    const tecnicas = TERMOS_DE_VAGA.filter(t => tem(vaga, t) && !tem(meu, t) && !naoMarcadas.some(n => formas(n).includes(semAcento(t))));
    const conta = {};
    for (const p of vaga.match(/[a-z][a-z+#-]{4,}/g) || []) if (!PALAVRAS_COMUNS.has(p)) conta[p] = (conta[p] || 0) + 1;
    const original = p => (v.vaga.match(/[\p{L}+#-]+/gu) || []).find(x => semAcento(x) === p)?.toLowerCase() || p;
    const repetidas = Object.entries(conta).filter(([p, n]) => n >= 2 && !meu.includes(` ${p} `) && !tecnicas.some(t => semAcento(t).split(' ').includes(p))).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([p]) => original(p));
    return { aparecem, naoMarcadas, faltam: [...tecnicas, ...repetidas].slice(0, 24) };
  },

  /* ---------- saídas ---------- */

  nomeDoArquivo(fim) { const n = semAcento(this.d().dados.nome).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); return `curriculo${n ? `-${n}` : ''}.${fim}`; },
  // O aviso de dados pessoais aparece uma vez só, na primeira saída.
  async avisar() {
    const d = this.d();
    if (d.avisou) return true;
    if (!await Interface.confirmar('Este arquivo tem os seus dados', 'O currículo leva o seu nome, telefone, e-mail e cidade. Envie só para quem você quer. O Constante não envia nada: os seus dados ficam neste navegador.', 'Entendi, continuar')) return false;
    d.avisou = true;
    Estado.salvar();
    return true;
  },
  vazio(m = this.modelo()) { return !m.nome && !m.contato.length && !m.secoes.length; },
  async copiar(texto, recado) {
    try { await navigator.clipboard.writeText(texto); Interface.aviso(recado, 'certo'); }
    catch { Interface.janela(`<h2>Copie daqui</h2><label class="campo"><span>Selecione tudo e copie</span><textarea rows="12" readonly>${esc(texto)}</textarea></label>`, { classe: 'larga' }); $('#janela textarea').select(); }
  },
  // Prepara uma folha só com o currículo. A impressão esconde o resto do site (css/carreira.css).
  prepararImpressao() {
    $('#cv-impressao')?.remove();
    const folha = Object.assign(document.createElement('div'), { id: 'cv-impressao', innerHTML: this.html() });
    document.body.append(folha);
    document.documentElement.classList.add('imprimindo');
    document.title = this.nomeDoArquivo('').replace(/\.$/, '');   // vira o nome sugerido do PDF
    return folha;
  },
  terminarImpressao() { $('#cv-impressao')?.remove(); document.documentElement.classList.remove('imprimindo'); atualizarTitulo(); },
  imprimir() {
    this.prepararImpressao();
    addEventListener('afterprint', () => this.terminarImpressao(), { once: true });
    print();
  },

  // Confere o que vem de um arquivo importado.
  limpar(c) {
    const t = (v, n = 300) => typeof v === 'string' ? v.slice(0, n) : '', lista = v => Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : [], objeto = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    const textos = v => Object.fromEntries(Object.entries(objeto(v)).filter(([k, x]) => /^[\w-]{1,30}$/.test(k) && typeof x === 'string').map(([k, x]) => [k, x.slice(0, 4000)])), marcas = v => Object.fromEntries(Object.entries(objeto(v)).filter(([k, x]) => /^[\w-]{1,30}$/.test(k) && x === true));
    const porProjeto = (v, f) => Object.fromEntries(Object.entries(objeto(v)).filter(([k]) => /^[\w-]{1,60}$/.test(k)).map(([k, x]) => [k, f(x)]));
    const nomes = v => (Array.isArray(v) ? v : []).filter(x => typeof x === 'string').map(x => x.slice(0, 100)).slice(0, 80);
    return {
      dados: Object.fromEntries(['nome', 'cidade', 'telefone', 'email', 'github', 'linkedin', 'site'].map(k => [k, t(c.dados[k])])),
      experiencia: lista(c.experiencia).slice(0, 15).map(e => ({ cargo: t(e.cargo), empresa: t(e.empresa), periodo: t(e.periodo), pontos: t(e.pontos, 2000) })),
      formacao: lista(c.formacao).slice(0, 20).map(f => ({ curso: t(f.curso), instituicao: t(f.instituicao), periodo: t(f.periodo) })),
      idiomas: lista(c.idiomas).slice(0, 10).map(i => ({ idioma: t(i.idioma), nivel: NIVEIS_IDIOMA.includes(i.nivel) ? i.nivel : '' })),
      minhas: lista(c.minhas).slice(0, 80).filter(h => PREENCHIDO(h.nome)).map(h => ({ nome: t(h.nome, 60), grupo: GRUPOS_HABILIDADE.includes(h.grupo) ? h.grupo : 'Conhecimentos' })),
      versoes: lista(c.versoes).slice(0, MAXIMO_VERSOES + 1).map((v, i) => ({ id: /^[\w-]{1,40}$/.test(v.id) ? v.id : `v-${i}`, nome: t(v.nome, 40) || 'Versão', objetivo: t(v.objetivo, 1200), habilidades: nomes(v.habilidades), projetos: nomes(v.projetos), vaga: t(v.vaga, 20000) })),
      ativa: t(c.ativa, 40), projetos: porProjeto(c.projetos, textos), readmes: porProjeto(c.readmes, textos), prontos: porProjeto(c.prontos, marcas),
      listas: { github: marcas(c.listas.github), linkedin: marcas(c.listas.linkedin), curriculo: marcas(c.listas.curriculo) }, semEmail: Boolean(c.semEmail), avisou: Boolean(c.avisou),
    };
  },
  // Para a nuvem saber qual aparelho está mais à frente (js/sincronia.js). Vai só no bloco particular do próprio dono.
  medidas(c, num, txt) {
    for (const [k, v] of Object.entries(c.dados)) txt(`curriculo:${k}`, v);
    for (const campo of ['experiencia', 'formacao', 'idiomas', 'minhas']) c[campo].forEach((x, i) => txt(`curriculo:${campo}:${i}`, Object.values(x).join(' | ').replace(/^[ |]+$/, '')));
    for (const v of c.versoes) { num(`curriculo-versao:${v.id}`, 1 + v.habilidades.length + v.projetos.length); txt(`curriculo-objetivo:${v.id}`, v.objetivo); txt(`curriculo-vaga:${v.id}`, v.vaga); }
    for (const grupo of ['projetos', 'readmes']) for (const [id, x] of Object.entries(c[grupo])) for (const [k, v] of Object.entries(x)) txt(`${grupo}:${id}:${k}`, v);
    for (const [id, x] of Object.entries(c.prontos)) for (const k of Object.keys(x)) num(`pronto:${id}:${k}`, 1);
    for (const [nome, x] of Object.entries(c.listas)) for (const k of Object.keys(x)) num(`carreira:${nome}:${k}`, 1);
  },
};

// Evita que um texto seu vire formatação sem querer no Markdown.
const mdSeguro = t => String(t ?? '').replace(/([\\`*_[\]<>#|])/g, '\\$1');

const NIVEIS_IDIOMA = ['Básico', 'Intermediário', 'Avançado', 'Fluente', 'Nativo'];
// Jeitos diferentes de escrever a mesma coisa (sem acento, em minúsculas).
const IGUAIS_NA_VAGA = [['javascript', 'js'], ['typescript', 'ts'], ['postgresql', 'postgres'], ['node.js', 'node', 'nodejs'], ['orientacao a objetos', 'poo', 'programacao orientada a objetos'], ['api', 'apis', 'api rest', 'apis rest'], ['ingles', 'english'], ['machine learning', 'aprendizado de maquina'], ['banco de dados', 'bancos de dados'], ['pull request', 'pull requests']];
const TERMOS_DE_VAGA = ['Python', 'Java', 'JavaScript', 'TypeScript', 'C#', 'C++', 'PHP', 'Ruby', 'Go', 'Kotlin', 'Swift', 'SQL', 'HTML', 'CSS', 'Git', 'GitHub', 'GitLab', 'Docker', 'Kubernetes', 'Linux', 'AWS', 'Azure', 'GCP', 'PostgreSQL', 'MySQL', 'SQLite', 'MongoDB', 'Redis', 'Oracle', 'SQL Server', 'Django', 'Flask', 'FastAPI', 'Spring', 'React', 'Angular', 'Vue', 'Node.js', 'Next.js', 'Pandas', 'NumPy', 'scikit-learn', 'PyTorch', 'TensorFlow', 'Power BI', 'Excel', 'Tableau', 'Looker', 'ETL', 'API', 'REST', 'JSON', 'GraphQL', 'Microsserviços', 'CI/CD', 'GitHub Actions', 'Jenkins', 'Scrum', 'Kanban', 'Metodologias ágeis', 'Jira', 'Testes unitários', 'Testes automatizados', 'pytest', 'Orientação a objetos', 'Estrutura de dados', 'Lógica de programação', 'Banco de dados', 'Machine learning', 'IA generativa', 'LLM', 'RAG', 'LangChain', 'Prompt', 'Agentes', 'Automação', 'Web scraping', 'Back-end', 'Front-end', 'Full stack', 'Inglês', 'Espanhol', 'Comunicação', 'Trabalho em equipe', 'Organização', 'Documentação', 'Code review', 'Suporte', 'Segurança da informação'];
const PALAVRAS_COMUNS = new Set('sobre para como voce nossa nosso nossas nossos empresa empresas vaga vagas requisitos desejavel desejaveis diferencial diferenciais conhecimento conhecimentos experiencia experiencias atividades responsabilidades beneficios trabalho trabalhar pessoa pessoas profissional profissionais area areas time times equipe equipes cliente clientes nivel ensino superior cursando completo completa horario local modelo regime contratacao salario remoto hibrido presencial vale refeicao alimentacao transporte saude plano odontologico seguro vida auxilio nacional estagio estagiario junior pleno senior desenvolvimento desenvolver desenvolvedor desenvolvedora buscamos busca procuramos venha fazer parte atuar apoiar ajudar criar manter garantir realizar participar colaborar junto atraves entre quando onde qual quais todos todas cada mais menos muito muita outros outras sera serao estar sendo tambem ainda alem dentro durante desde mesmo mesma seus suas dela dele deles delas este esta estes estas esse essa isso aquele aquela pelos pelas com sem por que dos das nos nas uma uns umas boa bom boas bons ambiente oportunidade oportunidades crescimento carreira processo processos seletivo projeto projetos solucoes solucao produto produtos ferramentas ferramenta tecnologia tecnologias sistema sistemas utilizando utilizar usando novas novos nova novo minimo minima anos mes meses segunda sexta feira horas disponibilidade interesse vontade aprender formacao graduacao curso cursos areas afins'.split(' '));
