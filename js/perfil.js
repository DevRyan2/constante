/* =====================================================================
   PERFIL: a bolinha do canto, o menu do perfil, a foto, "Meu perfil",
   "Editar perfil" e a página pública #/u/APELIDO
   ---------------------------------------------------------------------
   FOTO: você escolhe uma imagem (JPEG, PNG ou WebP; nunca SVG). O site
   recorta no centro, reduz para 128x128, refaz a imagem (o que tira a
   localização e outros dados escondidos dela) e guarda só neste
   navegador, em 'constante:perfil', FORA dos dados de estudo: ela não
   vai no backup nem no arquivo exportado. Só sai do aparelho se você
   estiver logado E com "Perfil público" ligado.

   PÁGINA PÚBLICA: usa a função ver_perfil do banco, que devolve só os
   campos da ficha. Tudo o que vem de lá aparece como texto (esc), e a
   foto só entra num <img> depois de conferida (fotoValida).
   ===================================================================== */

const CHAVE_PERFIL = 'constante:perfil';
const LADO_FOTO = 128, LIMITE_FOTO = 24000;   // o banco aceita até 24576
const FOTO_OK = /^data:image\/(?:jpeg;base64,\/9j\/|webp;base64,UklGR)[A-Za-z0-9+/]+={0,2}$/;
const fotoValida = f => typeof f === 'string' && f.length <= 24576 && FOTO_OK.test(f) ? f : '';

/* ---------- a bolinha: foto, ou avatar, ou iniciais, ou o ícone de pessoa ---------- */
const iniciais = apelido => { const p = String(apelido || '').replace(/([a-z])([A-Z])/g, '$1_$2').split(/[_\d\s]+/).filter(Boolean); return ((p[0] || String(apelido || '').replace(/_/g, ''))[0] || '') + (p[1]?.[0] || ''); };
// Com moldura_id do catálogo, a moldura entra em volta (js/visual.js). Id que não existe é ignorado.
const bolinha = (quem = {}, classe = '') => Visual.comMoldura(bolinhaSemMoldura(quem, classe), quem?.moldura_id, classe);
// Usa algum enfeite que o dono pode voltar ao padrão? (moldura, título, cor, tags ou insígnias destacadas)
const temVisual = x => Boolean(x && (x.moldura_id || x.titulo_id || x.nome_cor || x.nome_estilo || (Array.isArray(x.tags_equipadas) && x.tags_equipadas.length) || (Array.isArray(x.insignias_destaque) && x.insignias_destaque.length)));
function bolinhaSemMoldura({ foto, avatar: av, apelido } = {}, classe = '') {
  const letras = iniciais(apelido).toUpperCase(), reserva = letras ? `<b>${esc(letras)}</b>` : icone('pessoa');
  if (fotoValida(foto)) return `<span class="bolinha ${classe}" aria-hidden="true"><span class="bolinha-reserva">${reserva}</span><img src="${esc(foto)}" alt="" width="${LADO_FOTO}" height="${LADO_FOTO}"></span>`;
  if (av && AVATARES.includes(av)) return `<span class="bolinha com-avatar ${classe}" aria-hidden="true">${avatar(av)}</span>`;
  return `<span class="bolinha ${classe}" aria-hidden="true"><span class="bolinha-reserva">${reserva}</span></span>`;
}

/* ---------- folha: menu suspenso no computador, folha de baixo no celular ---------- */
const Folha = {
  // Fecha com Esc, clique fora, em qualquer item e no botão voltar do celular.
  abrir(html, { nome = '', rotulo = '', ancora = null } = {}) {
    const d = $('#folha');
    if (d.open) return this.fechar();
    const r = ancora?.getBoundingClientRect();
    d.style.setProperty('--folha-topo', `${Math.round((r?.bottom || 56) + 8)}px`);
    d.style.setProperty('--folha-direita', `${Math.max(12, Math.round(document.documentElement.clientWidth - (r?.right || innerWidth - 12)))}px`);
    d.className = `folha ${nome}`;
    d.setAttribute('aria-label', rotulo);
    d.innerHTML = `<div class="folha-corpo"><span class="folha-puxador" aria-hidden="true"></span>${html}</div>`;
    history.pushState({ ...history.state, folha: true }, '');   // o "voltar" do celular fecha a folha, e não a página
    d.onclick = e => {
      const link = e.target.closest('a[href^="#"]');
      if (link) { e.preventDefault(); this.ir(link.getAttribute('href')); } else if (e.target.closest('button[data-acao]') && !e.target.closest('[data-sync-status]')) this.fechar();
    };
    // Setas do teclado andam pelos itens, como num menu.
    d.onkeydown = e => {
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
      const itens = $$('.folha-item, .folha-topo', d), i = itens.indexOf(document.activeElement), n = itens.length;
      e.preventDefault();
      itens[e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : (i + (e.key === 'ArrowDown' ? 1 : -1) + n) % n]?.focus();
    };
    d.onclose = () => { d.innerHTML = ''; ancora?.setAttribute('aria-expanded', 'false'); if (history.state?.folha) history.back(); };
    ancora?.setAttribute('aria-expanded', 'true');
    fecharAoClicarFora(d, d, () => this.fechar());
    d.showModal();
    $('.folha-item, .folha-topo', d)?.focus({ preventScroll: true });
  },
  fechar() { const d = $('#folha'); if (d.open) d.close(); },
  // Vai para uma tela trocando o passo da folha no histórico do navegador (o "voltar" volta para a tela de antes).
  ir(endereco) {
    if (history.state?.folha) history.replaceState({ ...history.state, folha: false }, '');
    this.fechar();
    if (location.hash === endereco || (endereco === '#/' && !location.hash)) { desenhar(); if (rota().aba === 'ajustes' && rota().id) abrirAjuste(rota().id); return; }
    location.replace(endereco);
  },
};
addEventListener('popstate', () => { const d = $('#folha'); if (d?.open && !history.state?.folha) d.close(); });
const itemFolha = (nome, ic, { ir, acao, id, extra = '', ponto = false, atual = false } = {}) => ir
  ? `<a class="folha-item" href="${esc(ir)}" ${atual ? 'aria-current="page"' : ''}>${icone(ic)}<span>${esc(nome)}</span>${extra}${ponto ? '<i class="ponto-novo" aria-label="tem novidade"></i>' : ''}</a>`
  : `<button class="folha-item" data-acao="${acao}" ${id ? `data-id="${esc(id)}"` : ''}>${icone(ic)}<span>${esc(nome)}</span>${extra}</button>`;

const Perfil = {
  ler() { try { return JSON.parse(localStorage.getItem(CHAVE_PERFIL) || '{}') || {}; } catch { return {}; } },
  gravar(mais) { try { localStorage.setItem(CHAVE_PERFIL, JSON.stringify({ ...this.ler(), ...mais })); return true; } catch { return false; } },
  fotoOculta: false,   // o dono do site escondeu a minha foto para os outros

  // Quem sou eu, com ou sem conta.
  eu() {
    const l = this.ler(), p = Nuvem.logado() ? Conta.perfil : null;
    return { apelido: p?.apelido || l.apelido || '', avatar: p?.avatar || l.avatar || '', foto: fotoValida(l.foto), publico: Boolean(p?.publico), rank: Boolean(p?.publico && p?.participa_rank), conta: Boolean(p), mostrarProjetos: l.mostrarProjetos === true, mostrarConquistas: l.mostrarConquistas !== false, moldura_id: Visual.meu('moldura'), titulo_id: Visual.meu('titulo'), nome_cor: Visual.meu('cor'), nome_estilo: /^[a-z0-9_-]{1,40}$/.test(Estado.dados.visual.nomeEstilo) ? Estado.dados.visual.nomeEstilo : '', tags_equipadas: Visual.minhasTags(), insignias_destaque: Visual.minhasInsignias() };
  },

  /* ---------- a bolinha no topo e o menu ---------- */
  botao(classe = '') {
    const eu = this.eu(), nova = Novidades.temNova();
    return `<button class="botao-perfil ${classe}" data-acao="menuPerfil" aria-haspopup="dialog" aria-expanded="false" aria-label="Abrir o menu do perfil${nova ? ' (tem novidade)' : ''}">${bolinha(eu, 'bol-topo')}${nova ? '<i class="ponto-novo"></i>' : ''}</button>`;
  },
  abrirMenu(el) {
    const eu = this.eu(), n = Progresso.nivel(), seq = Progresso.sequencia(), { curso, aba } = rota(), nuvem = Nuvem.configurada(), logado = Nuvem.logado();
    Folha.abrir(`<a class="folha-topo" href="#/perfil">${bolinha(eu, 'media')}<span><strong>${desenharNome(eu, { vazio: 'Meu perfil' })}</strong>${Visual.tituloHtml(eu.titulo_id)}<small>${esc(Projetos.titulo().nome)} · Nível ${n.n}</small><small>${Fogo.meu()} ${plural(seq.atual, 'dia seguido', 'dias seguidos')}</small></span></a>
      ${logado ? `<div class="sync-linha" data-sync-status aria-live="polite">${Sincronia.statusHtml()}</div>` : ''}
      <nav aria-label="Menu do perfil">
        ${nuvem && !logado ? itemFolha('Entrar', 'enviar', { ir: '#/ajustes/conta', extra: '<small>grátis e opcional</small>' }) : ''}
        ${itemFolha('Meu perfil', 'pessoa', { ir: '#/perfil', atual: aba === 'perfil' })}
        ${itemFolha('Editar perfil', 'lapis', { acao: 'editarPerfil' })}
        <hr>
        ${Modo.simples() ? itensDoMenu('perfil').map(([id, nome, ic, ir]) => itemFolha(nome, ic, { ir, atual: aba === (id === 'curriculo' ? 'carreira' : id === 'moldura' ? 'personalizar' : id), ponto: id === 'novidades' && Novidades.temNova() })).join('') : `
        ${itemFolha('Diário', 'nota', { ir: '#/diario', atual: aba === 'diario' })}
        ${itemFolha('Caderno de erros', 'caderno', { ir: '#/caderno', atual: aba === 'caderno' })}
        ${itemFolha('Retrospectiva do mês', 'agenda', { ir: '#/retrospectiva', atual: aba === 'retrospectiva' })}
        ${Comunidade.visivel() ? itemFolha('Comunidade e rank', 'pessoas', { ir: '#/comunidade', atual: aba === 'comunidade' }) : ''}
        ${itemFolha('Novidades', 'faisca', { ir: '#/novidades', ponto: Novidades.temNova(), atual: aba === 'novidades' })}
        ${itemFolha('O que ele faz', 'ideia', { ir: '#/funcoes', atual: aba === 'funcoes' })}`}
        <hr>
        ${curso ? itemFolha(`Ajustes de ${curso.nome}`, 'ajustes', { ir: `#/${curso.id}/ajustes`, atual: aba === 'ajustes' }) : ''}
        ${itemFolha('Ajustes', 'ajustes', { ir: '#/ajustes', atual: !curso && aba === 'ajustes' })}
        ${nuvem ? itemFolha('Conta e nuvem', 'cadeado', { ir: '#/ajustes/conta' }) : ''}
        ${itemFolha('Cópia de segurança', 'baixar', { ir: '#/ajustes/copia' })}
        ${Nuvem.dono || Dono.ligado() ? itemFolha('Dono', 'ferramenta', { ir: '#/dono', atual: aba === 'dono' }) : ''}
        ${itemFolha(`Tema ${Estado.dados.config.tema === 'escuro' ? 'claro' : 'escuro'}`, Estado.dados.config.tema === 'escuro' ? 'sol' : 'lua', { acao: 'tema' })}
        ${logado ? `<hr>${itemFolha('Sair', 'voltar', { acao: 'sairConta' })}` : ''}
      </nav>`, { nome: 'menu-perfil', rotulo: 'Menu do perfil', ancora: el });
  },

  /* ---------- foto local ---------- */
  // Confere pelos primeiros bytes do arquivo (o nome e o tipo podem mentir). SVG e o resto são recusados.
  async tipoReal(arquivo) {
    const b = new Uint8Array(await arquivo.slice(0, 12).arrayBuffer()), txt = (i, n) => String.fromCharCode(...b.slice(i, i + n));
    return b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF ? 'jpeg' : b[0] === 0x89 && txt(1, 3) === 'PNG' ? 'png' : txt(0, 4) === 'RIFF' && txt(8, 4) === 'WEBP' ? 'webp' : '';
  },
  async prepararFoto(arquivo) {
    if (!arquivo) throw new Error('Nenhuma imagem escolhida.');
    if (arquivo.size > 25 * 1024 * 1024) throw new Error('A imagem é grande demais (mais de 25 MB). Escolha outra.');
    if (!await this.tipoReal(arquivo)) throw new Error('Use uma imagem JPEG, PNG ou WebP.');
    let img;
    try { img = await createImageBitmap(arquivo); } catch { throw new Error('Não consegui abrir esta imagem. Escolha outra.'); }
    const lado = Math.min(img.width, img.height), tela = Object.assign(document.createElement('canvas'), { width: LADO_FOTO, height: LADO_FOTO }), c = tela.getContext('2d');
    c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, LADO_FOTO, LADO_FOTO);   // PNG transparente ganha fundo branco
    c.imageSmoothingQuality = 'high';
    c.drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, LADO_FOTO, LADO_FOTO);
    img.close?.();
    for (const tipo of ['image/webp', 'image/jpeg']) for (const q of [.85, .7, .5, .3]) {   // navegador sem WebP devolve PNG: cai no JPEG
      const foto = tela.toDataURL(tipo, q);
      if (foto.startsWith(`data:${tipo}`) && foto.length <= LIMITE_FOTO && fotoValida(foto)) return foto;
    }
    throw new Error('Não consegui reduzir esta imagem. Escolha outra.');
  },

  /* ---------- editar ---------- */
  editar() {
    const eu = this.eu(), nuvem = Nuvem.configurada();
    let foto = eu.foto;   // rascunho: só vale ao salvar
    const chave = (nome, campo, ligado, ajuda, travado = false) => `<label class="liga"><span>${nome}<small>${ajuda}</small></span><input type="checkbox" role="switch" name="${campo}" ${ligado ? 'checked' : ''} ${travado ? 'disabled' : ''}></label>`;
    const d = Interface.janela(`<h2>Editar perfil</h2>
      <form class="plano-form editar-perfil" id="form-perfil" novalidate>
        <div class="foto-editar"><span id="foto-agora">${bolinha(eu, 'grande')}</span>
          <div><div class="acoes"><label class="botao pequeno foto-botao">${icone('enviar')}Escolher foto<input type="file" id="foto-arquivo" class="so-leitor" accept="image/jpeg,image/png,image/webp"></label><button type="button" class="botao pequeno" id="foto-tirar" ${foto ? '' : 'hidden'}>Remover foto</button></div>
          <p class="miudo">JPEG, PNG ou WebP. O site corta em quadrado e reduz. ${eu.publico ? 'Com o perfil público ligado, os outros veem a foto.' : 'Fica só neste aparelho.'}</p></div></div>
        ${this.fotoOculta && eu.publico ? `<p class="recado">${icone('alerta')}<span>O dono do site escondeu a sua foto para os outros. Eles veem as suas iniciais.</span></p>` : ''}
        <label class="campo"><span>Apelido</span><input type="text" name="apelido" maxlength="20" value="${esc(eu.apelido)}" autocomplete="off" spellcheck="false" placeholder="ex.: estudante_42"></label>
        <p class="miudo">De 3 a 20 caracteres: letras sem acento, números e _. Não use o seu nome real.</p>
        <details class="revelar" ${eu.foto ? '' : 'open'}><summary>${icone('estrela')}Desenho no lugar da foto${icone('abrir', 'giro')}</summary><div>
          <fieldset class="avatares"><legend class="so-leitor">Avatar</legend>${eu.conta ? '' : `<label class="avatar-opcao"><input type="radio" name="avatar" value="" ${eu.avatar ? '' : 'checked'}>${bolinha({ apelido: eu.apelido })}<span class="so-leitor">Só as iniciais</span></label>`}${AVATARES.map(a => `<label class="avatar-opcao"><input type="radio" name="avatar" value="${a}" ${a === eu.avatar ? 'checked' : ''}>${avatar(a)}<span class="so-leitor">${a}</span></label>`).join('')}</fieldset></div></details>
        <button type="button" class="botao visual-abrir" id="abrir-visual">${icone('estrela')}Personalizar perfil</button>
        ${nuvem ? `<div class="editar-chaves"><h3>O que os outros veem</h3>
          ${eu.conta ? '' : '<p class="miudo">Para ter um perfil público, <a href="#/ajustes/conta" data-acao="fecharJanela">entre na sua conta</a>. A foto e o apelido daqui funcionam sem ela.</p>'}
          ${chave('Perfil público', 'publico', eu.publico, 'Qualquer pessoa com o link vê a ficha, mesmo sem conta. Nunca o e-mail, as anotações, o diário nem as horas.', !eu.conta)}
          ${chave('Participar do rank', 'rank', eu.rank, 'Precisa do perfil público ligado.', !eu.conta || !eu.publico)}
          ${chave('Mostrar projetos no perfil', 'mostrarProjetos', eu.mostrarProjetos, 'Só o nome e a data de cada um.', !eu.conta)}
          ${chave('Mostrar conquistas', 'mostrarConquistas', eu.mostrarConquistas, 'As medalhas que você ganhou.', !eu.conta)}</div>` : ''}
        <p class="erro-form" role="alert"></p>
        <div class="acoes fim"><button type="button" class="botao" data-acao="fecharJanela">Cancelar</button><button class="botao principal">Salvar</button></div>
      </form>`, { classe: 'larga' });
    const form = $('#form-perfil', d), erro = $('.erro-form', d), arquivo = $('#foto-arquivo', d);
    const rever = () => { $('#foto-agora', d).innerHTML = bolinha({ moldura_id: eu.moldura_id, foto, avatar: form.elements.avatar?.value, apelido: form.elements.apelido.value }, 'grande'); $('#foto-tirar', d).hidden = !foto; };
    arquivo.onchange = async () => {
      erro.textContent = '';
      try { foto = await this.prepararFoto(arquivo.files[0]); } catch (e) { erro.textContent = e.message; }
      arquivo.value = '';
      rever();
    };
    // Salva o que já foi mexido e só então abre a tela Personalizar.
    let depois = '';
    $('#abrir-visual', d).onclick = () => { depois = 'personalizar'; form.requestSubmit(); };
    $('.acoes.fim .principal', d).onclick = () => { depois = ''; };
    $('#foto-tirar', d).onclick = () => { foto = ''; rever(); };
    form.onchange = e => {
      if (e.target.name === 'avatar') rever();
      if (e.target.name === 'publico') { form.elements.rank.disabled = !e.target.checked; if (!e.target.checked) form.elements.rank.checked = false; }
    };
    form.onsubmit = async e => {
      e.preventDefault();
      const f = form.elements, apelido = f.apelido.value.trim(), novo = { apelido, avatar: f.avatar?.value || '', foto };
      const problema = apelido === eu.apelido || (!apelido && !eu.conta) ? '' : apelidoProblema(apelido);   // sem conta, o apelido pode ficar vazio
      if (problema) { erro.textContent = problema; f.apelido.focus(); return; }
      erro.textContent = '';
      if (eu.conta) {
        Object.assign(novo, { mostrarProjetos: f.mostrarProjetos.checked, mostrarConquistas: f.mostrarConquistas.checked });
        const quer = { apelido, avatar: novo.avatar || 'chama', publico: f.publico.checked, participa_rank: f.publico.checked && f.rank.checked }, p = Conta.perfil;
        const mudou = Object.fromEntries(Object.entries(quer).filter(([k, v]) => p[k] !== v));
        const botao = $('.acoes.fim .principal', d);
        botao.disabled = true; botao.textContent = 'Salvando…';
        const r = Object.keys(mudou).length ? await Nuvem.mudarPerfil(mudou) : { ok: true };
        botao.disabled = false; botao.textContent = 'Salvar';
        if (!r.ok) { erro.textContent = r.erro || 'Não consegui salvar agora. Tente de novo.'; return; }
        if (r.dados?.[0]) Conta.guardarPerfil(r.dados[0]);
      }
      if (!this.gravar(novo)) { erro.textContent = 'O navegador está sem espaço para guardar a foto.'; return; }
      Interface.fechar();
      Interface.aviso('Perfil salvo.', 'certo');
      if (eu.conta) { await this.enviarExtra({ forcar: true }); Comunidade.cache = {}; Comunidade.enviarResumo({ forcar: true }); }
      if (depois === 'personalizar') Acoes.personalizar(); else desenhar();
    };
  },

  /* ---------- foto e escolhas na nuvem (só com conta; a foto, só com perfil público) ---------- */
  projetosPublicos: () => [...Projetos.lista()].reverse().filter(p => p.nome && /^\d{4}-\d{2}-\d{2}$/.test(p.data)).slice(0, 50).map(p => ({ nome: p.nome.slice(0, 60), data: p.data })),
  async enviarExtra({ forcar = false } = {}) {
    if (!Comunidade.visivel()) return;
    const eu = this.eu(), x = { foto: eu.publico ? eu.foto : '', mostrarProjetos: eu.mostrarProjetos, mostrarConquistas: eu.mostrarConquistas, projetos: eu.publico && eu.mostrarProjetos ? this.projetosPublicos() : [] };
    const marca = `${Nuvem.usuarioId()}:${eu.publico}:${await Sincronia.impressao(JSON.stringify(x))}`;
    if (marca === this.ler().enviado) return;
    const r = await Nuvem.salvarExtra(x);
    if (r.ok) return void this.gravar({ enviado: marca });
    if (!forcar) return;
    if (!Nuvem.faltaMigracao(r)) Interface.aviso(`A foto e as escolhas do perfil não foram para a nuvem. ${r.erro}`, 'alerta');
    else if (eu.publico) Interface.aviso('Salvo neste aparelho. A foto só aparece para os outros depois que o dono do site atualizar o banco.', '', { tempo: 8000 });
  },
  // Ao entrar num aparelho novo: traz a minha foto e as escolhas que já estão na nuvem.
  async carregarExtra() {
    const r = await Nuvem.meuExtra(), l = this.ler();
    if (!r.ok || !r.dados) return;
    this.fotoOculta = Boolean(r.dados.foto_oculta);
    if (l.enviado?.startsWith(Nuvem.usuarioId())) return;   // este aparelho já mandou as dele: valem as daqui
    const mais = { mostrarProjetos: r.dados.mostrar_projetos, mostrarConquistas: r.dados.mostrar_conquistas };
    if (!fotoValida(l.foto) && fotoValida(r.dados.foto)) mais.foto = r.dados.foto;
    this.gravar(mais);
  },

  /* ---------- a ficha (usada no Meu perfil e na página pública) ---------- */
  // O alto da ficha: foto com moldura, nome (cor, tags e insígnias), título, nível e curso. A prévia de Personalizar perfil usa esta mesma função.
  fichaTopo(x) {
    const curso = nomeDoCursoPublico(x.curso_atual);
    return `<div class="ficha-topo">${bolinha(x, 'enorme')}<div><h2>${desenharNome(x, { viva: true })}</h2>${Visual.tituloHtml(x.titulo_id)}<p class="suave">${x.titulo ? `${esc(x.titulo)} · ` : ''}Nível ${Number(x.nivel) || 1}${curso ? `<br>Estudando ${esc(curso)}` : ''}</p></div></div>`;
  },
  ficha(x, { extras = '', todas = 12 } = {}) {
    const ganhas = new Set(Array.isArray(x.conquistas) ? x.conquistas.map(String) : []), lista = Progresso.listaConquistas().filter(c => ganhas.has(c.id)).sort((a, b) => b.raridade - a.raridade);
    const projetos = (Array.isArray(x.projetos) ? x.projetos : []).filter(p => p && typeof p.nome === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.data));
    const insignias = Selos.daLista(x.conquistas);   // vêm junto com as conquistas ("Mostrar conquistas")
    const num = (nome, valor) => `<div><dt>${nome}</dt><dd>${valor}</dd></div>`, atual = Number(x.sequencia_atual) || 0;
    return `<div class="ficha">
      ${this.fichaTopo(x)}
      <dl class="ficha-numeros">${num('XP total', decimal(Number(x.xp_total) || 0, 0))}${num('Sequência atual', plural(atual, 'dia', 'dias'))}${num('Maior sequência', plural(Math.max(Number(x.sequencia_maxima) || 0, atual), 'dia', 'dias'))}${extras}</dl>
      <div class="ficha-fogo"><span class="ficha-chama">${x.meu ? Fogo.meu() : fogo({ dias: atual })}</span>
        <div><b>${esc(x.meu ? Fogo.nomeAgora() : atual ? Fogo.estagio(atual).nome : 'Brasa, pronta para acender')}</b>${x.meu ? Fogo.proximoHtml(atual) : ''}</div>${Fogo.selo(x.meu ? Fogo.maior() : Fogo.indice(Math.max(Number(x.sequencia_maxima) || 0, atual)))}</div>
      ${insignias.length ? `<div class="titulo-secao"><h3>Insígnias <small class="suave">${insignias.length}</small></h3>${x.meu ? '<a class="link" href="#/conquistas">Ver todas</a>' : ''}</div>${Selos.vitrine(insignias, x.insignias_destaque)}` : ''}
      ${x.conquistas ? `<div class="titulo-secao"><h3>Conquistas <small class="suave">${lista.length}</small></h3>${x.meu && lista.length > todas ? '<a class="link" href="#/conquistas">Ver todas</a>' : ''}</div>
        ${lista.length ? `<ul class="ficha-conquistas">${lista.slice(0, todas).map(c => `<li class="rar-${c.raridade}" title="${esc(c.nome)}"><span class="selo-desenho">${desenhoConquista({ ...c, ganhou: true })}</span><small>${esc(c.nome)}</small></li>`).join('')}</ul>${!x.meu && lista.length > todas ? `<details class="revelar ficha-mais"><summary>Ver todas${icone('abrir', 'giro')}</summary><div><ul class="ficha-conquistas">${lista.slice(todas).map(c => `<li class="rar-${c.raridade}"><span class="selo-desenho">${desenhoConquista({ ...c, ganhou: true })}</span><small>${esc(c.nome)}</small></li>`).join('')}</ul></div></details>` : ''}` : '<p class="suave">Nenhuma ainda.</p>'}` : ''}
      ${x.projetos ? `<h3>Projetos concluídos <small class="suave">${projetos.length}</small></h3>${projetos.length ? `<ul class="ficha-projetos">${projetos.map(p => `<li>${icone('bandeira')}<span>${esc(p.nome)}</span><small>${esc(dataCurta(p.data))} de ${esc(p.data.slice(0, 4))}</small></li>`).join('')}</ul>` : '<p class="suave">Nenhum ainda.</p>'}` : ''}
    </div>`;
  },
  minhaFicha() {
    const r = Comunidade.meuResumo({ completo: true }), eu = this.eu();
    return { ...eu, meu: true, nivel: r.nivel, titulo: r.titulo, curso_atual: r.curso, sequencia_atual: r.sequencia, sequencia_maxima: r.sequenciaMax, xp_total: r.xpTotal, conquistas: r.conquistas, projetos: [...Projetos.lista()].reverse().map(p => ({ nome: p.nome, data: p.data })) };
  },
  link: apelido => `https://devryan2.github.io/constante/#/u/${encodeURIComponent(apelido)}`,
  async copiarLink() {
    const link = this.link(this.eu().apelido);
    try { await navigator.clipboard.writeText(link); Interface.aviso('Link do perfil copiado.', 'certo'); }
    catch { Interface.janela(`<h2>Link do meu perfil</h2><label class="campo"><span>Copie daqui</span><input type="text" readonly value="${esc(link)}"></label>`, { classe: 'estreita' }); $('#janela input').select(); }
  },

  /* ---------- página pública ---------- */
  publicos: {},   // { apelido em minúsculas: { em, dados, erro } }
  async buscar(apelido) {
    const k = apelido.toLowerCase(), guardado = this.publicos[k];
    if (guardado && Date.now() - guardado.em < 60000) return guardado;
    let r = await Nuvem.verPerfil(apelido);
    if (Nuvem.faltaMigracao(r)) r = Nuvem.logado() ? await Nuvem.perfilPorApelido(apelido) : { ok: true, dados: null };   // banco antigo: só quem tem conta vê
    return this.publicos[k] = r.ok ? { em: Date.now(), dados: r.dados } : { em: 0, erro: r.erro };
  },
  async carregarPublico(apelido) {
    if (this.buscando === apelido) return;
    this.buscando = apelido;
    await this.buscar(apelido);
    this.buscando = '';
    if (rota().aba === 'u' && rota().id === apelido && !$('#janela').open) desenhar();
  },
};

/* ---------- tela: Meu perfil ---------- */
function telaPerfil() {
  const eu = Perfil.eu(), f = Perfil.minhaFicha(), sabe = Projetos.habilidades().filter(h => h.sabe), seg = inicioDaSemana(chaveDia());
  const dias = Object.entries(Estado.dados.dias).filter(([dia, r]) => dia >= seg && r.fechado).length, desde = Math.max(0, diasEntre(chaveDia(new Date(Estado.dados.criadoEm)), chaveDia()));
  const tempo = desde < 1 ? 'começou hoje' : desde < 60 ? plural(desde, 'dia', 'dias') : plural(Math.floor(desde / 30), 'mês', 'meses');
  return `<div class="titulo-tela"><div><h1>Meu perfil</h1><p class="suave">${eu.publico ? 'O seu perfil está público: quem tem o link vê a ficha.' : 'Só você vê esta página.'}</p></div>
      <div class="acoes"><button class="botao principal" data-acao="editarPerfil">${icone('lapis')}Editar perfil</button><button class="botao" data-acao="personalizar">${icone('estrela')}Personalizar perfil</button>${eu.publico ? `<button class="botao" data-acao="copiarLinkPerfil">${icone('link')}Copiar link do meu perfil</button>` : ''}</div></div>
    <section class="cartao">${Perfil.ficha(f, { extras: `<div><dt>Estudei nesta semana</dt><dd>${plural(dias, 'dia', 'dias')}</dd></div><div><dt>No Constante há</dt><dd>${tempo}</dd></div>` })}${linhaPrevisaoPerfil()}</section>
    <section class="cartao"><div class="titulo-secao"><h2>O que eu já sei fazer</h2><a class="link" href="#/projetos">Ver projetos</a></div>
      ${sabe.length ? `<ul class="habilidades">${sabe.map(h => `<li class="sabe">${icone('certo')}<span>${esc(h.nome)}</span><small>${esc(h.de)}</small></li>`).join('')}</ul>` : '<p class="suave">Registre um desafio ou projeto e as suas habilidades aparecem aqui.</p>'}</section>
    ${Nuvem.configurada() && !eu.conta ? '<p class="miudo">Quer mostrar o seu perfil para os amigos? <a href="#/ajustes/conta">Entre com uma conta grátis</a> e ligue "Perfil público".</p>' : ''}`;
}

/* ---------- tela: perfil público (#/u/APELIDO) ---------- */
function telaPerfilPublico() {
  const apelido = rota().id || '', valido = /^[A-Za-z0-9_]{3,20}$/.test(apelido), eu = Perfil.eu(), meu = eu.conta && eu.apelido.toLowerCase() === apelido.toLowerCase();
  const nada = extra => `<section class="cartao hist-vazio">${icone('pessoa')}<h2>Este perfil não está disponível</h2>${extra || '<p class="suave">Confira se o link está certo.</p>'}<a class="botao" href="#/">Ir para o início</a></section>`;
  if (!valido || !Nuvem.configurada()) return nada();
  const g = Perfil.publicos[apelido.toLowerCase()];
  if (!g || (g.dados === undefined && !g.erro)) { Perfil.carregarPublico(apelido); return '<p class="suave">Carregando o perfil…</p>'; }
  if (g.erro) return `<section class="cartao hist-vazio">${icone('alerta')}<h2>Não consegui carregar agora</h2><p class="suave">A nuvem não respondeu. Tente de novo em instantes.</p><button class="botao" data-acao="recarregarPublico">Tentar de novo</button></section>`;
  if (!g.dados) return nada(meu ? '<p class="suave">Este é o seu apelido. Para os outros verem, ligue "Perfil público".</p><button class="botao principal" data-acao="editarPerfil">Editar perfil</button>' : '');
  const x = g.dados, logado = Nuvem.logado();
  return `<section class="cartao">${Perfil.ficha(x)}
      <div class="acoes ficha-acoes">${meu ? `<a class="botao" href="#/perfil">Ver o meu perfil completo</a><button class="botao" data-acao="copiarLinkPerfil">${icone('link')}Copiar link</button>` : logado ? `<button class="botao pequeno" data-acao="denunciarPublico" data-id="${esc(x.apelido)}">${icone('alerta')}Denunciar</button>` : ''}
      ${Nuvem.dono && !meu ? `<button class="botao pequeno" data-acao="donoEsconder" data-id="foto|${esc(x.apelido)}">Esconder a foto</button><button class="botao pequeno" data-acao="donoEsconder" data-id="perfil|${esc(x.apelido)}">Esconder o perfil</button>${temVisual(x) ? `<button class="botao pequeno" data-acao="donoEsconder" data-id="visual|${esc(x.apelido)}">Voltar o visual ao padrão</button>` : ''}` : ''}</div></section>
    ${logado ? '' : '<p class="miudo convite">Também quer estudar com constância? O Constante é grátis. <a href="#/">Conhecer</a> ou <a href="#/ajustes/conta">entrar</a>.</p>'}`;
}
