/* =====================================================================
   MOLDURAS E TÍTULOS: liberar, escolher e mostrar
   ---------------------------------------------------------------------
   O catálogo (o que existe e como se ganha) fica em js/visual-catalogo.js.
   Aqui: quem já ganhou o quê, a tela #/personalizar e o desenho em volta
   da bolinha do perfil. Só enfeite: nada disto dá XP nem mexe na sequência.

   GUARDADO em Estado.dados.visual (veja js/estado.js):
     liberados -> o que você já ganhou NUNCA sai, mesmo se a sequência cair.
     Os itens sem condição não são guardados: valem para todo mundo.

   PRIMEIRA ABERTURA: o que o seu histórico já merece é liberado em
   silêncio, e uma janela só conta quantos foram. Depois disso, cada item
   novo entra nas comemorações, junto com as conquistas.

   IDS QUE VÊM DE FORA (nuvem, arquivo importado) só valem se existirem no
   catálogo. O que não existir é ignorado e vale o padrão.
   ===================================================================== */

const VISUAIS = [...MOLDURAS.map(m => ({ ...m, tipo: 'moldura' })), ...TITULOS.map(t => ({ ...t, tipo: 'titulo' })),
  ...CORES_NOME.map(c => ({ ...c, tipo: 'cor' }))];
// Onde cada escolha fica em Estado.dados.visual, e a letra da chave em "liberados" (m-…, t-… são as de sempre).
// Os estilos de letra (tipo 'estilo') entram aqui quando dados/estilos-letra.json chega (Estilos.carregar, em js/perfil-nome.js). São de todos.
const CAMPO_VISUAL = { moldura: 'moldura', titulo: 'titulo', cor: 'nomeCor', estilo: 'nomeEstilo' };
const LETRA_VISUAL = { moldura: 'm', titulo: 't', cor: 'c', tag: 'g', insignia: 'i', estilo: 'e' };
const NOVO_VISUAL = { moldura: 'Nova moldura', titulo: 'Novo título', cor: 'Nova cor de nome', tag: 'Nova tag', insignia: 'Nova insígnia', estilo: 'Novo estilo de letra' };
// Suba quando o catálogo ganhar itens: na primeira abertura depois disso, o que você já merecia entra numa janela só, sem comemoração por item.
const VERSAO_CATALOGO_VISUAL = 5;   // 2: fontes e cores do nome. 3: 36 molduras novas. 4: tags. 5: insígnias

const Visual = {
  achar: (tipo, id) => (typeof id === 'string' && id && VISUAIS.find(x => x.tipo === tipo && x.id === id)) || null,
  // Um item de um curso que não existe mais some da lista, a não ser que você já o tenha.
  // Exclusivo (js/exclusivos.js) só aparece para quem ganhou de presente.
  lista(tipo) { return VISUAIS.filter(x => x.tipo === tipo && (!x.exclusivo || this.tem(x)) && (!x.curso || Catalogo.cursos[x.curso] || this.tem(x))); },
  chave: x => `${LETRA_VISUAL[x.tipo]}-${x.id}`,
  tem(x) { return x.exclusivo ? Concessoes.tem(x.id) : !x.quando || Boolean(Estado.dados.visual.liberados[this.chave(x)]); },
  // Só o que está escolhido e existe mesmo.
  meu(tipo) { const x = this.achar(tipo, Estado.dados.visual[CAMPO_VISUAL[tipo]]); return x && (!x.exclusivo || this.tem(x)) ? x.id : ''; },
  // { valor, meta, texto } da condição. "contas" guarda cada medida, para não calcular duas vezes.
  condicao(x, contas = {}) {
    const [medida, meta] = x.quando, [medir, frase] = MEDIDAS[medida];
    return { valor: Math.min(meta, contas[medida] ??= medir() || 0), meta, texto: frase(meta) };
  },

  /* ---------- liberar ---------- */
  // Chamado por Progresso.verificar. Devolve as comemorações do que acabou de sair.
  conferir({ silencioso = false } = {}) {
    const v = Estado.dados.visual, contas = {}, novos = [];
    for (const x of VISUAIS) {
      if (x.exclusivo || this.tem(x) || (x.curso && !Catalogo.cursos[x.curso])) continue;   // exclusivo: só por presente, nunca por aqui
      const c = this.condicao(x, contas);
      if (c.valor < c.meta) continue;
      v.liberados[this.chave(x)] = Date.now();
      novos.push({ x, texto: c.texto });
    }
    const catalogoNovo = v.catalogo < VERSAO_CATALOGO_VISUAL;
    v.catalogo = VERSAO_CATALOGO_VISUAL;
    if (silencioso || !v.calculadoEm || catalogoNovo) {   // primeira abertura, backup restaurado ou catálogo novo: uma janela só, com todos
      v.aviso += novos.length;
      if (v.aviso) Adiados.chamar();
      return [];
    }
    return novos.map(({ x, texto }) => ({ tipo: 'conquista', grande: true, visual: true, raridade: x.nivel, figura: this.amostra(x, 'enorme'), titulo: `${NOVO_VISUAL[x.tipo]}: ${x.nome}`, texto: `${texto}.` }));
  },
  avisoPendente: () => Estado.dados.visual.aviso,
  abrirAviso() {
    const v = Estado.dados.visual, n = v.aviso, ultimos = VISUAIS.filter(x => v.liberados[this.chave(x)]).sort((a, b) => v.liberados[this.chave(b)] - v.liberados[this.chave(a)] || b.nivel - a.nivel).slice(0, n);
    const molduras = ultimos.filter(x => x.tipo === 'moldura').slice(0, 4), outros = ultimos.filter(x => x.tipo !== 'moldura').slice(0, 6);
    Interface.janela(`<h2>Você já liberou ${plural(n, 'item', 'itens')}</h2><p class="suave">Enfeites para o seu perfil, pelo que você já estudou.</p>
      ${molduras.length ? `<div class="vis-ganhos">${molduras.map(x => this.amostra(x, 'media')).join('')}</div>` : ''}
      ${outros.length ? `<div class="vis-ganhos">${outros.map(x => this.amostra(x, 'pequena')).join('')}</div>` : ''}
      <div class="acoes fim"><button class="botao" data-acao="fecharJanela">Agora não</button><button class="botao principal" data-acao="personalizar">Ver e escolher</button></div>`, { classe: 'estreita janela-visual', aoFechar: como => {
      // "Agora não", o X e "Ver e escolher" encerram o aviso. Esc ou clicar fora: volta amanhã.
      if (como === 'botao') { Estado.dados.visual.aviso = 0; Estado.salvar(); SemEscolha.limpar('avisoVisual'); } else SemEscolha.marcar('avisoVisual');
    } });
  },

  /* ---------- escolher ---------- */
  escolher(tipo, id) {
    const x = this.achar(tipo, id);
    if (id && !(x && this.tem(x))) return false;
    Estado.dados.visual[CAMPO_VISUAL[tipo]] = id;
    Estado.salvar();
    this.enviarJa();
    return true;
  },

  /* ---------- tags: até 2 ao mesmo tempo ---------- */
  MAX_TAGS: 2,
  // As minhas tags em uso: só as que existem e que eu tenho, na ordem em que pus.
  minhasTags() { return [...new Set(Estado.dados.visual.tags)].map(id => this.achar('tag', id)).filter(x => x && this.tem(x)).slice(0, this.MAX_TAGS).map(x => x.id); },
  // Põe ou tira. Devolve 'pos', 'tirou', 'cheio' (já tem 2) ou false (não tem a tag).
  alternarTag(id) {
    const x = this.achar('tag', id);
    if (!x || !this.tem(x)) return false;
    const atuais = this.minhasTags();
    if (atuais.includes(id)) Estado.dados.visual.tags = atuais.filter(i => i !== id);
    else if (atuais.length >= this.MAX_TAGS) return 'cheio';
    else Estado.dados.visual.tags = [...atuais, id];
    Estado.salvar();
    this.enviarJa();
    return atuais.includes(id) ? 'tirou' : 'pos';
  },
  // As tags de alguém (de mim ou da nuvem): só ids conhecidos, no máximo 2. Nunca texto de fora.
  tagsHtml(quem) {
    const ids = Array.isArray(quem?.tags_equipadas) ? quem.tags_equipadas.slice(0, 20) : [];   // de fora: no máximo 20 olhados, 2 desenhados
    return [...new Set(ids)].map(id => this.achar('tag', id)).filter(Boolean).slice(0, this.MAX_TAGS).map(Selos.tagHtml).join('');
  },

  /* ---------- insígnias: destacar até 3 ---------- */
  MAX_INSIGNIAS: 3,
  minhasInsignias() { return [...new Set(Estado.dados.visual.insignias)].map(id => this.achar('insignia', id)).filter(x => x && this.tem(x)).slice(0, this.MAX_INSIGNIAS).map(x => x.id); },
  alternarInsignia(id) {
    const x = this.achar('insignia', id);
    if (!x || !this.tem(x)) return false;
    const atuais = this.minhasInsignias();
    if (atuais.includes(id)) Estado.dados.visual.insignias = atuais.filter(i => i !== id);
    else if (atuais.length >= this.MAX_INSIGNIAS) return 'cheio';
    else Estado.dados.visual.insignias = [...atuais, id];
    Estado.salvar();
    this.enviarJa();
    Comunidade.cache = {};   // a vitrine pública muda (Inglês destacado passa a aparecer)
    return atuais.includes(id) ? 'tirou' : 'pos';
  },
  // As destacadas de alguém, pequenas, ao lado do nome: só ids conhecidos, no máximo 3.
  insigniasHtml(quem) {
    const ids = Array.isArray(quem?.insignias_destaque) ? quem.insignias_destaque.slice(0, 20) : [];
    const lista = [...new Set(ids)].map(id => this.achar('insignia', id)).filter(Boolean).slice(0, this.MAX_INSIGNIAS);
    return lista.length ? `<span class="ins-mini-grupo">${lista.map(Selos.insigniaMini).join('')}</span>` : '';
  },

  /* ---------- nuvem (só com conta e perfil público) ---------- */
  // O banco já tem as colunas novas? Sem nuvem/migracao-visual.sql, tudo fica só neste aparelho.
  bancoPronto: () => Boolean(Conta.perfil && 'moldura_id' in Conta.perfil),
  // E as colunas de nuvem/migracao-visual-2.sql (estilo e cor do nome, tags e insígnias destacadas)?
  // Um banco com a versão antiga do arquivo (nome_fonte) conta como "sem": só moldura e título vão, até rodar a nova.
  bancoPronto2: () => Boolean(Conta.perfil && 'nome_estilo' in Conta.perfil),
  // Só envia quando a escolha muda neste aparelho. Aparelho novo, sem escolha nenhuma, não apaga a que está lá.
  async enviar() {
    if (!Comunidade.visivel() || !Conta.perfil.publico || !this.bancoPronto()) return;
    const moldura = this.meu('moldura'), titulo = this.meu('titulo'), eu = Nuvem.usuarioId(), antes = Perfil.ler().visualEnviado;
    // Sem nuvem/migracao-visual-2.sql, só moldura e título (o resto fica neste aparelho). Com ela, tudo junto.
    // O estilo só depois de o catálogo de estilos carregar. Se ele não carregou (sem internet), o estilo não vai: assim não apaga o que está no banco.
    if (this.bancoPronto2() && !Estilos.pronto) await Estilos.espera;
    const extra = this.bancoPronto2() ? { estilo: Estilos.lista.length ? this.meu('estilo') : undefined, cor: this.meu('cor'), tags: this.minhasTags(), insignias: this.minhasInsignias() } : null;
    const marca = [eu, moldura, titulo, ...(extra ? [extra.estilo ?? '?', extra.cor, extra.tags.join(','), extra.insignias.join(',')] : [])].join(':');
    const vazio = !moldura && !titulo && !(extra && (extra.estilo || extra.cor || extra.tags.length || extra.insignias.length));
    if (marca === antes || (vazio && !antes?.startsWith(eu))) return;
    const r = await Nuvem.mudarVisual({ moldura, titulo, extra });
    if (!r.ok) return;   // é só enfeite: tenta de novo na próxima vez, sem incomodar
    Perfil.gravar({ visualEnviado: marca });
    if (r.dados?.[0]) Conta.guardarPerfil(r.dados[0]);
    Comunidade.cache = {}; Perfil.publicos = {};
  },
  relogio: null,
  enviarJa() { clearTimeout(this.relogio); this.relogio = setTimeout(() => this.enviar(), 1200); },   // espera você parar de experimentar

  /* ---------- desenhar ---------- */
  // A moldura fica POR FORA da foto, numa camada à parte: a foto não é cortada nem coberta.
  // O desenho vem da família (decoracoes/<fam>.svg, js/decoracoes.js). Só se mexe grande (perfil aberto e prévia).
  comMoldura(html, id, classe = '') {
    const m = this.achar('moldura', id);
    return m?.fam ? Decoracoes.html(html, m, classe, { viva: /(^|\s)enorme(\s|$)/.test(classe) }) : html;
  },
  tituloHtml(id) {
    const t = this.achar('titulo', id);
    return t ? `<span class="titulo-enfeite rar-${t.nivel}">${esc(t.nome)}</span>` : '';
  },
  // Uma moldura na minha bolinha, o título escrito, ou o meu nome com a cor.
  amostra(x, classe = 'media') {
    if (x.tipo === 'titulo') return `<span class="titulo-grande">${this.tituloHtml(x.id)}</span>`;
    if (x.tipo === 'tag') return `<span class="tag-amostra ${classe}">${Selos.tagHtml(x)}</span>`;
    if (x.tipo === 'insignia') return `<span class="ins-amostra ${classe}">${desenhoInsignia(x, { travada: !this.tem(x) && classe !== 'enorme' })}</span>`;
    if (x.tipo === 'cor') return `<span class="nome-amostra ${classe}">${desenharNome({ ...Perfil.eu(), nome_cor: x.id }, { tags: false, viva: classe === 'enorme' })}</span>`;
    return bolinha({ ...Perfil.eu(), moldura_id: x.id }, classe);
  },
};

/* ---------- tela: Personalizar perfil (#/personalizar) ---------- */

// A raridade aparece com texto e com um ícone (não só com a cor): círculo, losango, estrela, coroa e (Única, só dos exclusivos) estrela com ponto.
const nomeRaridade = n => n === 4 ? 'Única' : RARIDADES[n] || RARIDADES[0];
const ICONES_RARIDADE = ['<circle cx="8" cy="8" r="4.500"/>', '<path d="M8 2.500l5.500 5.500L8 13.500 2.500 8z"/>', '<path d="M8 1.800l1.900 4 4.300.5-3.200 3 .9 4.300L8 11.400l-3.900 2.200.9-4.300-3.200-3 4.300-.5z"/>', '<path d="M2 13h12l1-8.500-4 3-3-5.500-3 5.500-4-3z"/>', '<path d="M8 1.500l1.700 3.300 3.600.4-2.700 2.400.8 3.600L8 9.400l-3.400 1.800.8-3.600-2.700-2.400 3.600-.4z"/><circle cx="8" cy="13.200" r="1.600"/>'];
const seloRaridade = nivel => `<svg class="rar-icone" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">${ICONES_RARIDADE[nivel] || ICONES_RARIDADE[0]}</svg>`;

function cartaoVisual(x, contas, escolhido, vendo) {
  const tem = Visual.tem(x), secreto = x.secreto && !tem, c = x.quando ? Visual.condicao(x, contas) : null, fem = ['moldura', 'cor', 'tag', 'insignia'].includes(x.tipo);
  const nivel = secreto ? 'Secreta' : nomeRaridade(x.nivel), tag = secreto && !fem ? 'Secreto' : nivel;
  const figura = secreto ? `<span class="vis-segredo">${icone('cadeado')}</span>` : x.tipo !== 'titulo' ? Visual.amostra(x, 'media') : '';
  const nome = secreto ? '???' : esc(x.nome), estado = escolhido ? 'Em uso' : tem ? 'Liberad' + (fem ? 'a' : 'o') : 'Bloquead' + (fem ? 'a' : 'o');
  return `<li><button class="vis-item rar-${x.nivel} ${secreto ? 'secreto' : ''} ${tem ? 'tem' : 'falta'} ${vendo ? 'vendo' : ''}" data-acao="verVisual" data-id="${x.tipo}|${secreto ? 'secreto' : x.id}" aria-pressed="${escolhido}">
    ${figura}<strong>${nome}</strong><span class="raridade">${seloRaridade(x.nivel)}${tag}</span>
    <small class="vis-estado">${escolhido ? icone('certo') : tem ? '' : icone('cadeado')}${estado}</small>
    ${x.exclusivo ? '<small class="vis-exclusivo">Presente exclusivo</small>' : ''}${tem ? '' : secreto ? '<small>Continue estudando para descobrir</small>' : `<small>${esc(c.texto)}</small>${barra(c.valor / c.meta * 100, `Progresso: ${x.nome}`)}<small class="vis-conta">${decimal(c.valor, 0)} de ${decimal(c.meta, 0)}</small>`}
  </button></li>`;
}

// Um item "Padrão" no começo da grade (sem cor própria).
const cartaoPadrao = (tipo, escolhido, eu) => `<li><button class="vis-item rar-0 tem" data-acao="tirarVisual" data-id="${tipo}" aria-pressed="${escolhido}">
    <span class="nome-amostra media">${desenharNome({ ...eu, nome_cor: '' }, { tags: false })}</span><strong>Padrão</strong><span class="raridade">${seloRaridade(0)}Comum</span>
    <small class="vis-estado">${escolhido ? `${icone('certo')}Em uso` : 'Liberada'}</small></button></li>`;
// Um estilo de letra: o SEU apelido já convertido. Os que este aparelho talvez não desenhe ficam com aviso (e nunca são o padrão).
function cartaoEstilo(x, escolhido, pessoa) {
  const ok = Estilos.suportado(x.id);
  return `<li><button class="vis-item rar-0 tem de-estilo ${ok ? '' : 'sem-suporte'}" data-acao="verVisual" data-id="estilo|${x.id}" aria-pressed="${escolhido}">
    <span class="nome-amostra media">${desenharNome({ ...pessoa, nome_estilo: x.id }, { tags: false, forcarEstilo: true })}</span><strong>${esc(x.nome)}</strong>
    <small class="vis-estado">${escolhido ? `${icone('certo')}Em uso` : 'Liberado'}</small>${ok ? '' : '<small class="estilo-aviso">Pode não aparecer neste aparelho</small>'}</button></li>`;
}
const GRUPOS_FILTRO_ESTILO = [['todos', 'Todos'], ...Object.entries(NOMES_GRUPO_ESTILO)];
function secaoEstilos(meu, pessoa) {
  const g = GRUPOS_FILTRO_ESTILO.some(([id]) => id === UI.visEstilo) ? UI.visEstilo : 'todos', todos = Visual.lista('estilo'), lista = todos.filter(x => g === 'todos' || x.grupo === g);
  const normal = `<li><button class="vis-item rar-0 tem de-estilo" data-acao="tirarVisual" data-id="estilo" aria-pressed="${!meu}"><span class="nome-amostra media">${desenharNome({ ...pessoa, nome_estilo: '' }, { tags: false })}</span><strong>Normal</strong><small class="vis-estado">${!meu ? `${icone('certo')}Em uso` : 'Liberado'}</small></button></li>`;
  return `<h2 class="solto">Estilo das letras</h2><p class="suave">Letras especiais para o seu apelido. Só o desenho muda: o apelido de verdade (o do seu link e o que os leitores de tela leem) continua o mesmo. Em aparelhos que não têm essas letras, aparece o apelido normal.</p>
    ${!Estilos.pronto ? '<p class="suave" role="status">Carregando os estilos…</p>' : !todos.length ? '<p class="suave">Os estilos não carregaram agora. Tente de novo mais tarde.</p>' : `<div class="grupo filtro-estilo" role="group" aria-label="Filtrar estilos">${GRUPOS_FILTRO_ESTILO.map(([id, nome]) => `<button data-acao="grupoEstilo" data-id="${id}" aria-pressed="${g === id}">${nome} <small>${id === 'todos' ? todos.length : todos.filter(x => x.grupo === id).length}</small></button>`).join('')}</div>
    <ul class="vis-grade de-nomes de-estilos">${normal}${lista.map(x => cartaoEstilo(x, meu === x.id, pessoa)).join('')}</ul>`}`;
}
const ordenarVisuais = itens => [...itens].sort((a, b) => (a.secreto && !Visual.tem(a) ? 1 : 0) - (b.secreto && !Visual.tem(b) ? 1 : 0) || a.nivel - b.nivel);

// A prévia ao vivo: as MESMAS funções das telas de verdade (Perfil.fichaTopo, linhaDoRank e bolinha), para ficar igual.
function previaDoPerfil(pessoa) {
  const ficha = { ...Perfil.minhaFicha(), ...pessoa }, s = Progresso.sequencia();
  const rank = { ...pessoa, posicao: 1, sou_eu: true, xp_semana: Comunidade.xpDaSemana(), sequencia_atual: s.atual };
  return `<div class="previa-vistas">
      <div class="previa-vista previa-ficha"><small class="previa-rotulo">No Meu perfil e no perfil público</small><div class="ficha">${Perfil.fichaTopo(ficha)}</div></div>
      <div class="previa-vista previa-rank" inert><small class="previa-rotulo">No rank e na lista de pessoas</small><ol class="rank">${linhaDoRank(rank, `${decimal(rank.xp_semana, 0)} XP`)}</ol></div>
      <div class="previa-vista previa-topo" inert><small class="previa-rotulo">No topo</small>${bolinha(pessoa, 'bol-topo')}</div>
    </div>`;
}

// Filtro por raridade (vale para todas as abas). 'todas' ou '0' a '3'.
const passaRaridade = x => !UI.visRaridade || UI.visRaridade === 'todas' || String(x.nivel) === UI.visRaridade;
function filtroRaridade(itens) {
  const r = UI.visRaridade || 'todas', n = f => itens.filter(f).length;
  return `<div class="grupo filtro-raridade" role="group" aria-label="Filtrar por raridade">${[['todas', 'Todas', n(() => true)], ...RARIDADES.map((nome, i) => [String(i), nome, n(x => x.nivel === i)]), ...(itens.some(x => x.nivel === 4) ? [['4', 'Única', n(x => x.nivel === 4)]] : [])]
    .map(([id, nome, total]) => `<button class="${id === 'todas' ? '' : `rar-${id}`}" data-acao="raridadeVisual" data-id="${id}" aria-pressed="${r === id}">${id === 'todas' ? '' : seloRaridade(Number(id))}${nome} <small>${total}</small></button>`).join('')}</div>`;
}

// Filtro por família de desenho (só na aba Moldura). Toda família de MOLDURAS cai num grupo; os exclusivos ficam em "Presentes".
const GRUPOS_FAMILIA = [
  ['bichos', 'Bichos', ['gato', 'coelho', 'raposa', 'morcego', 'borboleta', 'fenix', 'dragao']],
  ['ceu', 'Céu', ['aureola', 'asas', 'lua', 'sol', 'estrelas', 'planeta', 'nuvem']],
  ['natureza', 'Natureza', ['louros', 'flores', 'agua', 'gelo', 'chamas', 'cristal']],
  ['coisas', 'Coisas e festa', ['coroa', 'festa', 'capelo', 'fones', 'pixels', 'maquina']],
];
const grupoDaFamilia = x => x.exclusivo ? 'presentes' : GRUPOS_FAMILIA.find(([, , fams]) => fams.includes(x.fam))?.[0] || 'coisas';
const passaFamilia = x => x.tipo !== 'moldura' || !UI.visFamilia || UI.visFamilia === 'todas' || grupoDaFamilia(x) === UI.visFamilia;
function filtroFamilia(itens) {
  const f = UI.visFamilia || 'todas', n = id => itens.filter(x => grupoDaFamilia(x) === id).length;
  const grupos = [['todas', 'Todas'], ...GRUPOS_FAMILIA, ...(itens.some(x => x.exclusivo) ? [['presentes', 'Presentes']] : [])];
  return `<div class="grupo filtro-familia" role="group" aria-label="Filtrar por tipo de desenho">${grupos.map(([id, nome]) => `<button data-acao="familiaVisual" data-id="${id}" aria-pressed="${f === id}">${nome} <small>${id === 'todas' ? itens.length : n(id)}</small></button>`).join('')}</div>`;
}

function telaPersonalizar() {
  const aba = ['nome', 'moldura', 'tag', 'insignia', 'titulo'].includes(UI.visAba) ? UI.visAba : 'nome', eu = Perfil.eu(), contas = {};
  const meus = { moldura: Visual.meu('moldura'), titulo: Visual.meu('titulo'), cor: Visual.meu('cor'), estilo: Estado.dados.visual.nomeEstilo || '' }, achado = UI.visProva && Visual.achar(UI.visProva.tipo, UI.visProva.id), prova = achado && !Visual.tem(achado) ? achado : null;
  const tags = Visual.minhasTags(), insignias = Visual.minhasInsignias();
  // O que você está experimentando e ainda não tem aparece só na prévia (uma tag ou insígnia em prova entra no lugar da última).
  const ver = { ...meus, ...(prova && !['tag', 'insignia'].includes(prova.tipo) ? { [prova.tipo]: prova.id } : {}) }, verTags = prova?.tipo === 'tag' ? [...tags.slice(0, Visual.MAX_TAGS - 1), prova.id] : tags;
  const verInsignias = prova?.tipo === 'insignia' ? [...insignias.slice(0, Visual.MAX_INSIGNIAS - 1), prova.id] : insignias;
  const pessoa = { ...eu, moldura_id: ver.moldura, titulo_id: ver.titulo, nome_cor: ver.cor, nome_estilo: ver.estilo, tags_equipadas: verTags, insignias_destaque: verInsignias };
  const todosDaAba = aba === 'nome' ? Visual.lista('cor') : Visual.lista(aba), itens = aba === 'nome' ? [] : Visual.lista(aba).filter(passaRaridade).filter(passaFamilia), ordenados = aba === 'insignia' ? itens : ordenarVisuais(itens);
  // As contagens da coleção não incluem os exclusivos (são presente, não coleção).
  const contagem = tipo => { const l = Visual.lista(tipo).filter(x => !x.exclusivo); return `${l.filter(x => Visual.tem(x)).length} de ${l.length}`; };
  const falta = prova && Visual.condicao(prova, contas), mexeu = meus.moldura || meus.titulo || meus.cor || meus.estilo || tags.length || insignias.length;
  const vazio = `<p class="suave">Nada ${aba === 'moldura' ? 'com estes filtros' : 'nesta raridade'}. Escolha "Todas" no filtro.</p>`;
  const grade = (lista, classe, escolhido) => lista.length ? `<ul class="vis-grade ${classe}">${lista.map(x => cartaoVisual(x, contas, escolhido(x), prova === x)).join('')}</ul>` : vazio;
  const tirar = (cond, acao, id, texto) => cond ? `<div class="acoes vis-tirar"><button class="botao pequeno" data-acao="${acao}" ${id ? `data-id="${id}"` : ''}>${texto}</button></div>` : '';
  const padraoVisivel = passaRaridade({ nivel: 0 });
  return `<div class="titulo-tela"><div><h1>Personalizar perfil</h1><p class="suave">Estilo e cor do nome, moldura, tags, insígnias e título. Os melhores se ganham estudando.</p></div>
      <a class="botao" href="#/perfil">${icone('voltar')}Meu perfil</a></div>
    <section class="cartao vis-previa" aria-label="Prévia ao vivo">
      <h2 class="previa-titulo">Prévia ao vivo</h2>
      ${previaDoPerfil(pessoa)}
      <p class="miudo" role="status">${prova ? `<b>Só prévia.</b> ${esc(falta.texto)} (${decimal(falta.valor, 0)} de ${decimal(falta.meta, 0)}).` : eu.publico && !Visual.bancoPronto() ? 'Por enquanto só você vê: falta o dono do site atualizar o banco.' : eu.publico && !Visual.bancoPronto2() ? 'Moldura e título os outros já veem. Estilo e cor do nome, tags e insígnias destacadas, por enquanto, só você: falta o dono do site atualizar o banco.' : 'É assim que o seu perfil aparece. Tudo é salvo na hora.'}</p>
      <div class="acoes">${prova ? '<button class="botao pequeno" data-acao="fimDaProva">Voltar ao meu</button>' : ''}${mexeu ? '<button class="botao pequeno" data-acao="padraoVisual">Restaurar padrão</button>' : ''}</div>
    </section>
    <div class="grupo abas-visual" role="group" aria-label="O que personalizar">${[['nome', 'Nome', `${Visual.lista('cor').filter(x => !x.exclusivo && Visual.tem(x)).length + 1} de ${CORES_NOME.filter(x => !x.exclusivo).length + 1}`], ['moldura', 'Moldura', contagem('moldura')], ['tag', 'Tags', contagem('tag')], ['insignia', 'Insígnias', contagem('insignia')], ['titulo', 'Título', contagem('titulo')]].map(([id, nome, n]) => `<button data-acao="abaVisual" data-id="${id}" aria-pressed="${aba === id}">${nome} <small>${n}</small></button>`).join('')}</div>
    ${filtroRaridade(todosDaAba)}
    ${aba === 'moldura' ? filtroFamilia(Visual.lista('moldura').filter(passaRaridade)) : ''}
    ${aba === 'nome' ? `${tirar(meus.cor || meus.estilo, 'nomePadrao', '', 'Nome no padrão')}
      ${padraoVisivel ? secaoEstilos(meus.estilo, { ...pessoa, nome_cor: ver.cor }) : ''}
      <h2 class="solto">Cor do nome</h2><p class="suave">As cores sólidas são de todos. Os degradês e os efeitos se ganham estudando. Todas são fáceis de ler no tema claro e no escuro.</p>
      ${(padraoVisivel || Visual.lista('cor').some(passaRaridade)) ? `<ul class="vis-grade de-nomes">${padraoVisivel ? cartaoPadrao('cor', !meus.cor, eu) : ''}${ordenarVisuais(Visual.lista('cor').filter(passaRaridade)).map(x => cartaoVisual(x, contas, meus.cor === x.id, prova === x)).join('')}</ul>` : vazio}`
    : aba === 'tag' ? `<p class="suave">Selos curtos ao lado do seu nome. Use até ${Visual.MAX_TAGS} ao mesmo tempo (${tags.length} de ${Visual.MAX_TAGS} em uso). Cada curso tem a sua, com 10% do curso.</p>${tirar(tags.length, 'tirarVisual', 'tag', 'Tirar as tags')}
      ${grade(ordenados, 'de-tags', x => tags.includes(x.id))}`
    : aba === 'insignia' ? `<p class="suave">Cada curso tem 5: Bronze (10%), Prata (25%), Ouro (50%), Platina (75%) e Diamante (100%), pelo seu progresso de verdade. Todas as que você ganhou aparecem no seu perfil; destaque até ${Visual.MAX_INSIGNIAS} para irem ao lado do nome (${insignias.length} de ${Visual.MAX_INSIGNIAS}).</p>${tirar(insignias.length, 'tirarVisual', 'insignia', 'Tirar os destaques')}
      ${grade(ordenados, 'de-insignias', x => insignias.includes(x.id))}`
    : `${tirar(meus[aba], 'tirarVisual', aba, aba === 'moldura' ? 'Remover moldura' : 'Remover título')}${grade(ordenados, aba === 'titulo' ? 'de-titulos' : '', x => meus[aba] === x.id)}`}`;
}
