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

const VISUAIS = [...MOLDURAS.map(m => ({ ...m, tipo: 'moldura' })), ...TITULOS.map(t => ({ ...t, tipo: 'titulo' }))];

const Visual = {
  achar: (tipo, id) => (typeof id === 'string' && id && VISUAIS.find(x => x.tipo === tipo && x.id === id)) || null,
  // Um item de um curso que não existe mais some da lista, a não ser que você já o tenha.
  lista(tipo) { return VISUAIS.filter(x => x.tipo === tipo && (!x.curso || Catalogo.cursos[x.curso] || this.tem(x))); },
  chave: x => `${x.tipo === 'titulo' ? 't' : 'm'}-${x.id}`,
  tem(x) { return !x.quando || Boolean(Estado.dados.visual.liberados[this.chave(x)]); },
  // Só o que está escolhido e existe mesmo.
  meu(tipo) { return this.achar(tipo, Estado.dados.visual[tipo])?.id || ''; },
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
      if (this.tem(x) || (x.curso && !Catalogo.cursos[x.curso])) continue;
      const c = this.condicao(x, contas);
      if (c.valor < c.meta) continue;
      v.liberados[this.chave(x)] = Date.now();
      novos.push({ x, texto: c.texto });
    }
    if (silencioso || !v.calculadoEm) {   // primeira abertura, backup restaurado: uma janela só, com todos
      v.aviso += novos.length;
      if (v.aviso) Adiados.chamar();
      return [];
    }
    return novos.map(({ x, texto }) => ({ tipo: 'conquista', grande: true, visual: true, raridade: x.nivel, figura: this.amostra(x, 'enorme'), titulo: `${x.tipo === 'titulo' ? 'Novo título' : 'Nova moldura'}: ${x.nome}`, texto: `${texto}.` }));
  },
  avisoPendente: () => Estado.dados.visual.aviso,
  abrirAviso() {
    const v = Estado.dados.visual, n = v.aviso, ultimos = VISUAIS.filter(x => v.liberados[this.chave(x)]).sort((a, b) => v.liberados[this.chave(b)] - v.liberados[this.chave(a)] || b.nivel - a.nivel).slice(0, n);
    v.aviso = 0;
    Estado.salvar();
    const molduras = ultimos.filter(x => x.tipo === 'moldura').slice(0, 4), titulos = ultimos.filter(x => x.tipo === 'titulo').slice(0, 4);
    Interface.janela(`<h2>Você já liberou ${plural(n, 'item', 'itens')}</h2><p class="suave">Molduras e títulos para o seu perfil, pelo que você já estudou.</p>
      ${molduras.length ? `<div class="vis-ganhos">${molduras.map(x => this.amostra(x, 'media')).join('')}</div>` : ''}
      ${titulos.length ? `<div class="vis-ganhos">${titulos.map(x => this.tituloHtml(x.id)).join('')}</div>` : ''}
      <div class="acoes fim"><button class="botao" data-acao="fecharJanela">Agora não</button><button class="botao principal" data-acao="personalizar">Ver e escolher</button></div>`, { classe: 'estreita janela-visual' });
  },

  /* ---------- escolher ---------- */
  escolher(tipo, id) {
    const x = this.achar(tipo, id);
    if (id && !(x && this.tem(x))) return false;
    Estado.dados.visual[tipo] = id;
    Estado.salvar();
    this.enviarJa();
    return true;
  },

  /* ---------- nuvem (só com conta e perfil público) ---------- */
  // O banco já tem as colunas novas? Sem nuvem/migracao-visual.sql, tudo fica só neste aparelho.
  bancoPronto: () => Boolean(Conta.perfil && 'moldura_id' in Conta.perfil),
  // Só envia quando a escolha muda neste aparelho. Aparelho novo, sem escolha nenhuma, não apaga a que está lá.
  async enviar() {
    if (!Comunidade.visivel() || !Conta.perfil.publico || !this.bancoPronto()) return;
    const moldura = this.meu('moldura'), titulo = this.meu('titulo'), eu = Nuvem.usuarioId(), marca = `${eu}:${moldura}:${titulo}`, antes = Perfil.ler().visualEnviado;
    if (marca === antes || (!moldura && !titulo && !antes?.startsWith(eu))) return;
    const r = await Nuvem.mudarVisual({ moldura, titulo });
    if (!r.ok) return;   // é só enfeite: tenta de novo na próxima vez, sem incomodar
    Perfil.gravar({ visualEnviado: marca });
    if (r.dados?.[0]) Conta.guardarPerfil(r.dados[0]);
    Comunidade.cache = {}; Perfil.publicos = {};
  },
  relogio: null,
  enviarJa() { clearTimeout(this.relogio); this.relogio = setTimeout(() => this.enviar(), 1200); },   // espera você parar de experimentar

  /* ---------- desenhar ---------- */
  // A moldura fica POR FORA da foto, numa camada à parte: a foto não é cortada nem coberta.
  contador: 0,
  comMoldura(html, id, classe = '') {
    const m = this.achar('moldura', id);
    if (!m) return html;
    const g = `mol${this.contador++}`, ouro = m.nivel === 3;
    return `<span class="com-moldura ${classe}">${html}<svg class="moldura" viewBox="0 0 120 120" aria-hidden="true">${ouro ? `<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE48A"/><stop offset=".4" stop-color="#E79A12"/><stop offset=".6" stop-color="#FFD95A"/><stop offset="1" stop-color="#B86E00"/></linearGradient></defs>` : ''}${m.desenho(`url(#${g})`)}</svg></span>`;
  },
  tituloHtml(id) {
    const t = this.achar('titulo', id);
    return t ? `<span class="titulo-enfeite rar-${t.nivel}">${esc(t.nome)}</span>` : '';
  },
  // Uma moldura na minha bolinha, ou o título escrito.
  amostra(x, classe = 'media') {
    return x.tipo === 'titulo' ? `<span class="titulo-grande">${this.tituloHtml(x.id)}</span>` : bolinha({ ...Perfil.eu(), moldura_id: x.id }, classe);
  },
};

/* ---------- tela: Personalizar (#/personalizar) ---------- */

function cartaoVisual(x, contas, escolhido, vendo) {
  const tem = Visual.tem(x), secreto = x.secreto && !tem, c = x.quando ? Visual.condicao(x, contas) : null;
  const nivel = secreto ? 'Secreta' : RARIDADES[x.nivel], tag = secreto && x.tipo === 'titulo' ? 'Secreto' : nivel;
  const figura = secreto ? `<span class="vis-segredo">${icone('cadeado')}</span>` : x.tipo === 'moldura' ? Visual.amostra(x, 'media') : '';
  const nome = secreto ? '???' : esc(x.nome), estado = escolhido ? 'Em uso' : tem ? 'Liberad' + (x.tipo === 'moldura' ? 'a' : 'o') : 'Bloquead' + (x.tipo === 'moldura' ? 'a' : 'o');
  return `<li><button class="vis-item rar-${x.nivel} ${secreto ? 'secreto' : ''} ${tem ? 'tem' : 'falta'} ${vendo ? 'vendo' : ''}" data-acao="verVisual" data-id="${x.tipo}|${secreto ? 'secreto' : x.id}" aria-pressed="${escolhido}">
    ${figura}<strong>${nome}</strong><span class="raridade">${tag}</span>
    <small class="vis-estado">${escolhido ? icone('certo') : tem ? '' : icone('cadeado')}${estado}</small>
    ${tem ? '' : secreto ? '<small>Continue estudando para descobrir</small>' : `<small>${esc(c.texto)}</small>${barra(c.valor / c.meta * 100, `Progresso: ${x.nome}`)}<small class="vis-conta">${decimal(c.valor, 0)} de ${decimal(c.meta, 0)}</small>`}
  </button></li>`;
}

function telaPersonalizar() {
  const aba = UI.visAba === 'titulo' ? 'titulo' : 'moldura', eu = Perfil.eu(), contas = {};
  const meus = { moldura: Visual.meu('moldura'), titulo: Visual.meu('titulo') }, achado = UI.visProva && Visual.achar(UI.visProva.tipo, UI.visProva.id), prova = achado && !Visual.tem(achado) ? achado : null;
  // O que você está experimentando e ainda não tem aparece só na prévia.
  const ver = { ...meus, ...(prova ? { [prova.tipo]: prova.id } : {}) }, pessoa = { ...eu, moldura_id: ver.moldura, titulo_id: ver.titulo };
  const itens = Visual.lista(aba), ordenados = [...itens].sort((a, b) => (a.secreto && !Visual.tem(a) ? 1 : 0) - (b.secreto && !Visual.tem(b) ? 1 : 0) || a.nivel - b.nivel);
  const contagem = tipo => { const l = Visual.lista(tipo); return `${l.filter(x => Visual.tem(x)).length} de ${l.length}`; };
  const falta = prova && Visual.condicao(prova, contas);
  return `<div class="titulo-tela"><div><h1>Personalizar</h1><p class="suave">Molduras e títulos para o seu perfil. Os melhores se ganham estudando.</p></div>
      <a class="botao" href="#/perfil">${icone('voltar')}Meu perfil</a></div>
    <section class="cartao vis-previa" aria-label="Prévia">
      ${bolinha(pessoa, 'enorme')}
      <div class="vis-quem"><h2>${esc(eu.apelido || 'Você')}</h2>${Visual.tituloHtml(ver.titulo) || '<span class="suave">Sem título</span>'}
        <p class="miudo" role="status">${prova ? `<b>Só prévia.</b> ${esc(falta.texto)} (${decimal(falta.valor, 0)} de ${decimal(falta.meta, 0)}).` : eu.publico && !Visual.bancoPronto() ? 'Por enquanto só você vê: falta o dono do site atualizar o banco.' : 'É assim que o seu perfil aparece.'}</p></div>
      <div class="vis-mini"><span>${bolinha(pessoa)}<small>No topo</small></span></div>
      <div class="acoes">${prova ? '<button class="botao pequeno" data-acao="fimDaProva">Voltar ao meu</button>' : ''}${meus.moldura ? '<button class="botao pequeno" data-acao="tirarVisual" data-id="moldura">Remover moldura</button>' : ''}${meus.titulo ? '<button class="botao pequeno" data-acao="tirarVisual" data-id="titulo">Remover título</button>' : ''}</div>
    </section>
    <div class="grupo" role="group" aria-label="O que mostrar">${[['moldura', 'Molduras'], ['titulo', 'Títulos']].map(([id, nome]) => `<button data-acao="abaVisual" data-id="${id}" aria-pressed="${aba === id}">${nome} <small>${contagem(id)}</small></button>`).join('')}</div>
    <ul class="vis-grade ${aba === 'titulo' ? 'de-titulos' : ''}">${ordenados.map(x => cartaoVisual(x, contas, meus[aba] === x.id, prova === x)).join('')}</ul>`;
}
