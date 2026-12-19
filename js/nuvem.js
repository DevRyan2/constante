/* =====================================================================
   NUVEM: a única porta do site para o Supabase
   ---------------------------------------------------------------------
   O resto do site só fala com este objeto (Nuvem). Ele chama a API REST
   do Supabase com fetch, sem biblioteca de fora. Sem configuração
   (js/nuvem-config.js vazio), Nuvem.configurada() é falso e nada de
   conta aparece. Se a nuvem falhar ou demorar, nada trava: a resposta
   vem com ok: false e o site segue local.

   Login: só com Google ou link por e-mail, no fluxo PKCE (o retorno vem
   com ?code= no endereço, nunca com tokens no #). A sessão fica neste
   navegador ('constante:sessao'), fora dos dados de estudo e do backup.

   MODO SIMULADO (só para testes): js/nuvem-simulada.js imita o Supabase
   em memória, com as mesmas regras de acesso. Liga com
   localStorage 'constante:nuvem-simulada' = '1'.

   Toda resposta: { ok, dados, erro, status } e, se o pedido nem chegou, { tipo, detalhe }.
   ===================================================================== */

const CHAVE_SESSAO = 'constante:sessao';
const CHAVE_PKCE = 'constante:pkce';
const ESPERA_NUVEM = 10000;   // ms: passou disso, desiste (nuvem indisponível)
const ESPERA_DADOS = 25000;   // o bloco do progresso é maior: mais tempo em internet lenta

const Nuvem = {
  indisponivel: false,   // a última chamada falhou por rede ou servidor
  sessao: null,          // { access_token, refresh_token, expira, id }
  venceu: false,         // o login venceu e não deu para renovar sozinho
  dono: false,           // verificado na tabela donos (Etapa 5)

  simulada() { try { return localStorage.getItem('constante:nuvem-simulada') === '1' && typeof NuvemSimulada === 'object'; } catch { return false; } },
  config() { return this.simulada() ? NuvemSimulada.config : NUVEM_CONFIG; },
  configurada() { const c = this.config(); return Boolean(c?.url && c?.chavePublica && /^https:\/\//.test(c.url)); },
  logado() { return Boolean(this.configurada() && this.sessao?.access_token && this.sessao?.id); },
  usuarioId() { return this.sessao?.id || ''; },
  // Endereço do site para voltar do login (sem # e sem ?): https://devryan2.github.io/constante/
  enderecoDoSite: () => location.origin + location.pathname,

  /* ---------- HTTP ---------- */
  // Login vencido: renova sozinho e tenta de novo (uma vez). Cada falha volta com "tipo", para a tela dizer a causa certa:
  // 'sem-conexao' (o aparelho está sem internet), 'rede' (há internet, mas o pedido não chegou), 'tempo' (demorou demais).
  async pedir(caminho, opcoes = {}) {
    if (!this.configurada()) return { ok: false, erro: 'nuvem não configurada' };
    const comConta = !opcoes.anonimo && this.sessao;
    if (comConta) await this.renovarSePreciso();
    const token = this.sessao?.access_token, r = await this.pedirUmaVez(caminho, opcoes);
    if (r.status !== 401 || !comConta || !token) return r;
    await this.renovarSePreciso(token);   // o servidor não aceitou este token: troca e repete
    if (this.sessao && this.sessao.access_token !== token) return this.pedirUmaVez(caminho, opcoes);
    return r;
  },
  async pedirUmaVez(caminho, { metodo = 'GET', corpo, prefer, anonimo = false, keepalive = false, limite = ESPERA_NUVEM } = {}) {
    const c = this.config();
    const cab = { apikey: c.chavePublica, 'Content-Type': 'application/json', Accept: 'application/json' };
    cab.Authorization = `Bearer ${!anonimo && this.sessao?.access_token ? this.sessao.access_token : c.chavePublica}`;
    if (prefer) cab.Prefer = prefer;
    const parar = new AbortController(), relogio = setTimeout(() => parar.abort(), limite);
    try {
      const buscar = this.simulada() ? NuvemSimulada.fetch.bind(NuvemSimulada) : fetch.bind(window);
      const r = await buscar(c.url.replace(/\/$/, '') + caminho, { method: metodo, headers: cab, body: corpo === undefined ? undefined : JSON.stringify(corpo), signal: parar.signal, keepalive, credentials: 'omit', cache: 'no-store' });
      const texto = await r.text();
      let dados = null;
      try { dados = texto ? JSON.parse(texto) : null; } catch { dados = texto; }
      this.indisponivel = r.status >= 500 || r.status === 0;
      return r.ok ? { ok: true, dados, status: r.status } : { ok: false, status: r.status, dados, erro: this.mensagem(dados, r.status) };
    } catch (e) {
      this.indisponivel = true;
      const tipo = navigator.onLine === false ? 'sem-conexao' : e?.name === 'AbortError' ? 'tempo' : 'rede';
      return { ok: false, status: 0, tipo, detalhe: String(e?.message || e).slice(0, 160), erro: 'Nuvem indisponível agora.' };
    } finally { clearTimeout(relogio); }
  },
  mensagem(d, status) {
    if (status >= 500 || status === 0) return 'Nuvem indisponível agora.';
    if (d?.code === '23505') return 'Esse apelido já está em uso. Escolha outro.';
    return String(d?.message || d?.msg || d?.error_description || d?.error || `Erro ${status}`).slice(0, 200);
  },
  rest: (tabela, consulta = '') => `/rest/v1/${tabela}${consulta ? `?${consulta}` : ''}`,
  rpc(nome, corpo = {}) { return this.pedir(`/rest/v1/rpc/${nome}`, { metodo: 'POST', corpo }); },

  /* ---------- sessão ---------- */
  carregarSessao() { try { this.sessao = JSON.parse(localStorage.getItem(CHAVE_SESSAO) || 'null'); } catch { this.sessao = null; } },
  guardarSessao(t) {
    if (!t?.access_token || !t?.user?.id) return false;
    this.venceu = false;
    this.sessao = { access_token: t.access_token, refresh_token: t.refresh_token, expira: Date.now() + (Number(t.expires_in) || 3600) * 1000, id: t.user.id };
    try { localStorage.setItem(CHAVE_SESSAO, JSON.stringify(this.sessao)); } catch { /* sem espaço */ }
    return true;
  },
  esquecerSessao() {
    this.sessao = null; this.dono = false;
    try { localStorage.removeItem(CHAVE_SESSAO); localStorage.removeItem('constante:dono-verificado'); } catch { /* nada */ }
  },
  // Uma renovação por vez: quem chegar enquanto ela corre espera por ela (antes, seguia com o token vencido e caía).
  // recusado: o token que o servidor acabou de negar (renova mesmo que o relógio diga que ainda vale).
  renovarSePreciso(recusado = '') {
    const s = this.sessao;
    if (!s?.refresh_token || (s.expira - Date.now() > 60000 && s.access_token !== recusado)) return Promise.resolve();
    this.renovando ||= (async () => {
      const trocar = async () => {
        // Outra aba pode ter renovado há pouco: o código de renovação só vale uma vez, então usa o que ela guardou.
        let guardada = null;
        try { guardada = JSON.parse(localStorage.getItem(CHAVE_SESSAO) || 'null'); } catch { /* usa a da memória */ }
        if (guardada?.id === s.id && guardada.access_token !== s.access_token && guardada.expira - Date.now() > 60000) { this.sessao = guardada; return; }
        const r = await this.pedirUmaVez('/auth/v1/token?grant_type=refresh_token', { metodo: 'POST', corpo: { refresh_token: (guardada?.id === s.id && guardada.refresh_token) || s.refresh_token }, anonimo: true });
        if (r.ok) this.guardarSessao(r.dados);
        else if ([400, 401, 403].includes(r.status)) { this.esquecerSessao(); this.venceu = true; }   // recusado de vez: precisa entrar de novo
      };
      try { await (navigator.locks ? navigator.locks.request('constante-login', trocar) : trocar()); } finally { this.renovando = null; }
    })();
    return this.renovando;
  },

  /* ---------- login (PKCE) ---------- */
  base64url(bytes) { return btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
  async novoPkce() {
    const verificador = this.base64url(crypto.getRandomValues(new Uint8Array(48)));
    const desafio = this.base64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verificador)));
    // Guarda o verificador e a tela em que a pessoa estava, para voltar depois.
    try { localStorage.setItem(CHAVE_PKCE, JSON.stringify({ verificador, voltar: location.hash || '#/', criado: Date.now() })); } catch { /* sem espaço */ }
    return desafio;
  },
  async entrarComGoogle() {
    if (!this.configurada()) return { ok: false, erro: 'nuvem não configurada' };
    const desafio = await this.novoPkce();
    const url = `${this.config().url.replace(/\/$/, '')}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(this.enderecoDoSite())}&code_challenge=${desafio}&code_challenge_method=s256`;
    if (this.simulada()) NuvemSimulada.navegar(url); else location.assign(url);
    return { ok: true };
  },
  async enviarLink(email) {
    const limpo = String(email || '').trim();
    if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(limpo)) return { ok: false, erro: 'Confira o e-mail.' };
    const desafio = await this.novoPkce();
    // O e-mail vai só no corpo do pedido ao Supabase. Nunca fica no endereço nem no site.
    return this.pedir(`/auth/v1/otp?redirect_to=${encodeURIComponent(this.enderecoDoSite())}`, { metodo: 'POST', anonimo: true, corpo: { email: limpo, create_user: true, code_challenge: desafio, code_challenge_method: 's256' } });
  },
  // Volta do login: ?code=... no endereço. Troca pelo token, limpa o endereço e volta à tela de antes.
  async tratarRetorno() {
    const busca = new URLSearchParams(location.search);
    const codigo = busca.get('code'), erro = busca.get('error_description') || busca.get('error');
    if (!codigo && !erro) return null;
    let guardado = null;
    try { guardado = JSON.parse(localStorage.getItem(CHAVE_PKCE) || 'null'); localStorage.removeItem(CHAVE_PKCE); } catch { /* nada */ }
    const voltar = guardado?.voltar && /^#\/[\w/-]*$/.test(guardado.voltar) ? guardado.voltar : '#/ajustes/conta';
    history.replaceState(null, '', location.pathname + voltar);   // tira o ?code= do endereço na hora
    if (erro) return { ok: false, erro: `O login não terminou: ${String(erro).slice(0, 120)}` };
    if (!guardado?.verificador || Date.now() - guardado.criado > 30 * 60000) return { ok: false, erro: 'O link de login venceu ou foi aberto em outro navegador. Peça um novo.' };
    const r = await this.pedir('/auth/v1/token?grant_type=pkce', { metodo: 'POST', anonimo: true, corpo: { auth_code: codigo, code_verifier: guardado.verificador } });
    if (!r.ok || !this.guardarSessao(r.dados)) return { ok: false, erro: r.erro || 'Não consegui terminar o login.' };
    return { ok: true, entrou: true };
  },
  async sair() {
    if (this.sessao) await this.pedir('/auth/v1/logout', { metodo: 'POST' });
    this.esquecerSessao(); this.venceu = false;
  },
  // Abre o site: carrega a sessão guardada e trata a volta do login.
  async iniciar() {
    if (!this.configurada()) return null;
    this.carregarSessao();
    const retorno = await this.tratarRetorno();
    if (this.sessao) await this.renovarSePreciso();
    return retorno;
  },

  /* ---------- perfil ---------- */
  async meuPerfil() {
    const r = await this.pedir(this.rest('perfis', `select=*&id=eq.${this.usuarioId()}`));
    return r.ok ? { ok: true, dados: r.dados?.[0] || null } : r;
  },
  criarPerfil({ apelido, avatar }) {
    return this.pedir(this.rest('perfis'), { metodo: 'POST', corpo: { id: this.usuarioId(), apelido, avatar, publico: false, participa_rank: false }, prefer: 'return=representation' });
  },
  mudarPerfil(campos) {
    const ok = ['apelido', 'avatar', 'publico', 'participa_rank'], corpo = Object.fromEntries(Object.entries(campos).filter(([k]) => ok.includes(k)));
    return this.pedir(this.rest('perfis', `id=eq.${this.usuarioId()}`), { metodo: 'PATCH', corpo, prefer: 'return=representation' });
  },
  // Moldura e título (nuvem/migracao-visual.sql): um pedido à parte, para nunca atrapalhar o resto do perfil.
  // Com nuvem/migracao-visual-2.sql (extra), vão juntos o estilo e a cor do nome, as tags e as insígnias destacadas.
  // Estilo "undefined" (o catálogo não carregou): fica fora do pedido, e o banco guarda o que já tinha.
  mudarVisual({ moldura, titulo, extra = null }) {
    const corpo = { moldura_id: moldura || null, titulo_id: titulo || null };
    if (extra) Object.assign(corpo, extra.estilo === undefined ? {} : { nome_estilo: extra.estilo || null }, { nome_cor: extra.cor || null, tags_equipadas: [...extra.tags], insignias_destaque: [...extra.insignias] });
    return this.pedir(this.rest('perfis', `id=eq.${this.usuarioId()}`), { metodo: 'PATCH', corpo, prefer: 'return=representation' });
  },
  restaurarVisual(id) { return this.rpc('restaurar_visual', { p_alvo: id }); },
  // Dono: quem, entre estes perfis, usa algum enfeite (as colunas de nuvem/migracao-visual-2.sql só se o banco já as tem).
  visuaisPorIds(ids) {
    const lista = ids.filter(i => /^[0-9a-f-]{36}$/i.test(i)), colunas = ['id', 'moldura_id', 'titulo_id', ...(Visual.bancoPronto2() ? ['nome_estilo', 'nome_cor', 'tags_equipadas', 'insignias_destaque'] : [])];
    return lista.length ? this.pedir(this.rest('perfis', `select=${colunas.join(',')}&id=in.(${lista.join(',')})`)) : Promise.resolve({ ok: true, dados: [] });
  },
  // Pede as colunas do visual só se o banco já as tem (conferido no meu próprio perfil): sem a migração, pedir uma coluna que não existe dá erro.
  async pessoas() {
    const colunas = ['id', 'apelido', 'avatar', ...(Visual.bancoPronto() ? ['moldura_id', 'titulo_id'] : []), ...(Visual.bancoPronto2() ? ['nome_estilo', 'nome_cor', 'tags_equipadas', 'insignias_destaque'] : [])];
    return this.pedir(this.rest('perfis', `select=${colunas.join(',')}&publico=eq.true&oculto=eq.false&order=apelido.asc&limit=100`));
  },
  // Banco sem a migração: a ficha pública montada do jeito antigo (só para quem tem conta).
  async perfilPorApelido(apelido) {
    const p = await this.pedir(this.rest('perfis', `select=id,apelido,avatar&apelido=eq.${encodeURIComponent(apelido)}&publico=eq.true&oculto=eq.false`));
    if (!p.ok || !p.dados?.[0]) return p.ok ? { ok: true, dados: null } : p;
    const r = await this.pedir(this.rest('resumos_publicos', `select=*&id=eq.${p.dados[0].id}`)), { id, ...quem } = p.dados[0];
    return { ok: true, dados: { ...quem, ...(r.ok ? r.dados?.[0] : null), conquistas: (r.ok && r.dados?.[0]?.conquistas) || [] } };
  },
  // Dono: acha o id de um perfil pelo apelido (a política deixa o dono ver todos).
  async idDoApelido(apelido) { const r = await this.pedir(this.rest('perfis', `select=id&apelido=eq.${encodeURIComponent(apelido)}`)); return r.ok ? r.dados?.[0]?.id || '' : ''; },
  async perfilDe(id) {
    if (!/^[0-9a-f-]{36}$/i.test(id)) return { ok: false, erro: 'perfil inválido' };
    const [p, r] = await Promise.all([this.pedir(this.rest('perfis', `select=id,apelido,avatar,publico,participa_rank&id=eq.${id}`)), this.pedir(this.rest('resumos_publicos', `select=*&id=eq.${id}`))]);
    if (!p.ok) return p;
    return { ok: true, dados: p.dados?.[0] ? { ...p.dados[0], resumo: r.ok ? r.dados?.[0] || null : null } : null };
  },

  /* ---------- dados privados (backup na nuvem) ---------- */
  async lerDados() {
    const r = await this.pedir(this.rest('dados_privados', `select=conteudo,versao,revisao,atualizado_em&id=eq.${this.usuarioId()}`), { limite: ESPERA_DADOS });
    return r.ok ? { ok: true, dados: r.dados?.[0] || null } : r;
  },
  // Só a revisão e a data (uns 80 bytes): para saber se a nuvem mudou sem baixar tudo.
  async lerRevisao() {
    const r = await this.pedir(this.rest('dados_privados', `select=revisao,atualizado_em&id=eq.${this.usuarioId()}`));
    return r.ok ? { ok: true, dados: r.dados?.[0] || null } : r;
  },
  // revisao: a que eu vi por último. Se a nuvem mudou depois (outro aparelho), não grava: devolve conflito.
  // A resposta traz só a revisão e a data, nunca o bloco de volta (economiza a saída do plano grátis).
  async gravarDados(conteudo, versao, revisao, { keepalive = false } = {}) {
    const volta = 'select=revisao,atualizado_em', opcoes = { prefer: 'return=representation', keepalive, limite: ESPERA_DADOS };
    if (!revisao) {
      const r = await this.pedir(this.rest('dados_privados', volta), { ...opcoes, metodo: 'POST', corpo: { id: this.usuarioId(), conteudo, versao } });
      if (r.status === 409) return { ok: false, conflito: true, erro: 'A nuvem já tem dados.' };
      return r.ok ? { ok: true, dados: r.dados?.[0] } : r;
    }
    const r = await this.pedir(this.rest('dados_privados', `id=eq.${this.usuarioId()}&revisao=eq.${Number(revisao)}&${volta}`), { ...opcoes, metodo: 'PATCH', corpo: { conteudo, versao } });
    if (r.ok && !r.dados?.length) return { ok: false, conflito: true, erro: 'A nuvem mudou em outro aparelho.' };
    return r.ok ? { ok: true, dados: r.dados[0] } : r;
  },
  // A página está fechando: o pedido sai na hora, sem esperar nada antes (o navegador deixa terminar se couber em 64 KB).
  gravarSaindo(conteudo, versao, revisao) {
    if (!this.logado() || !revisao || this.sessao.expira - Date.now() < 5000) return null;
    return this.pedirUmaVez(this.rest('dados_privados', `id=eq.${this.usuarioId()}&revisao=eq.${Number(revisao)}&select=revisao,atualizado_em`), { metodo: 'PATCH', corpo: { conteudo, versao }, prefer: 'return=representation', keepalive: true });
  },

  /* ---------- o que veio na migração (nuvem/migracao-perfil.sql) ----------
     Se ela ainda não rodou, o banco responde "não existe": faltaMigracao() reconhece,
     e quem chamou usa o jeito antigo. Nada quebra. */
  faltaMigracao: r => !r.ok && (r.status === 404 || ['42P01', '42703', '42883', 'PGRST202', 'PGRST204', 'PGRST205'].includes(r.dados?.code)),
  guardarVersaoAtual() { return this.rpc('guardar_versao_atual'); },
  versoes() { return this.pedir(this.rest('dados_privados_versoes', `select=id,versao,revisao,atualizado_em&dono=eq.${this.usuarioId()}&order=id.desc&limit=3`)); },
  async lerVersao(id) {
    const r = await this.pedir(this.rest('dados_privados_versoes', `select=conteudo,versao,revisao,atualizado_em&dono=eq.${this.usuarioId()}&id=eq.${Number(id)}`), { limite: ESPERA_DADOS });
    return r.ok ? { ok: true, dados: r.dados?.[0] || null } : r;
  },
  async meuExtra() {
    const r = await this.pedir(this.rest('perfis_extra', `select=foto,foto_oculta,mostrar_projetos,mostrar_conquistas,projetos&id=eq.${this.usuarioId()}`));
    return r.ok ? { ok: true, dados: r.dados?.[0] || null } : r;
  },
  salvarExtra({ foto, mostrarProjetos, mostrarConquistas, projetos }) {
    return this.rpc('salvar_perfil_extra', { p_foto: foto || null, p_mostrar_projetos: Boolean(mostrarProjetos), p_mostrar_conquistas: mostrarConquistas !== false, p_projetos: projetos || [] });
  },
  // Qualquer pessoa, com ou sem conta: devolve a ficha ou null (inexistente, privado e escondido são iguais).
  verPerfil(apelido) { return this.pedir('/rest/v1/rpc/ver_perfil', { metodo: 'POST', corpo: { p_apelido: String(apelido) }, anonimo: !this.logado() }); },
  denunciarApelido(apelido, motivo) { return this.rpc('denunciar_apelido', { p_apelido: String(apelido), p_motivo: String(motivo || '').slice(0, 300) }); },
  marcarFotoOculta(id, oculta) { return this.rpc('marcar_foto_oculta', { p_alvo: id, p_oculta: Boolean(oculta) }); },
  // Dono: as fotos dos perfis denunciados ou escondidos (a política só deixa o dono ler as dos outros).
  fotosPorIds(ids) {
    const lista = ids.filter(i => /^[0-9a-f-]{36}$/i.test(i));
    return lista.length ? this.pedir(this.rest('perfis_extra', `select=id,foto,foto_oculta&id=in.(${lista.join(',')})`)) : Promise.resolve({ ok: true, dados: [] });
  },

  /* ---------- resumo público e rank ---------- */
  enviarResumo(x) {
    return this.rpc('enviar_resumo', { p_curso: x.curso, p_xp_total: x.xpTotal, p_xp_semana: x.xpSemana, p_dias: x.dias, p_sequencia: x.sequencia, p_sequencia_max: x.sequenciaMax, p_conquistas: x.conquistas, p_nivel: x.nivel, p_titulo: x.titulo });
  },
  // A forma mais completa que o banco tiver: com fonte, cor, tags e insígnias; com moldura e título; só com a foto; ou o rank de sempre (avatares).
  async rank(tipo) {
    const corpo = { p_tipo: tipo === 'constancia' ? 'constancia' : 'xp' };
    for (const nome of [...(Visual.bancoPronto2() ? ['rank_semanal_visual2'] : []), 'rank_semanal_visual', 'rank_semanal_foto']) {
      const r = await this.rpc(nome, corpo);
      if (!this.faltaMigracao(r)) return r;
    }
    return this.rpc('rank_semanal', corpo);
  },
  denunciar(alvo, motivo) { return this.rpc('denunciar', { p_alvo: alvo, p_motivo: String(motivo || '').slice(0, 300) }); },

  /* ---------- dono (verificado pelo banco) ---------- */
  async souDono() {
    if (!this.logado()) { this.dono = false; return false; }
    const r = await this.pedir(this.rest('donos', `select=id&id=eq.${this.usuarioId()}`));
    // Sem internet, vale o último resultado desta mesma conta (só mostra menus; o banco confere cada gravação).
    try {
      if (r.ok) { this.dono = Boolean(r.dados?.length); localStorage.setItem('constante:dono-verificado', this.dono ? this.usuarioId() : ''); }
      else this.dono = localStorage.getItem('constante:dono-verificado') === this.usuarioId();
    } catch { /* sem armazenamento */ }
    return this.dono;
  },
  // Os enfeites exclusivos que o dono deu para esta conta (js/exclusivos.js). A RLS só mostra as linhas da própria pessoa.
  concessoes() { return this.pedir(this.rest('enfeites_concedidos', 'select=enfeite&limit=100')); },
  denuncias() { return this.pedir(this.rest('denuncias', 'select=id,alvo,motivo,criado_em&order=criado_em.desc&limit=200')); },
  apagarDenuncia(id) { return this.pedir(this.rest('denuncias', `id=eq.${Number(id)}`), { metodo: 'DELETE' }); },
  perfisPorIds(ids) {
    const lista = ids.filter(i => /^[0-9a-f-]{36}$/i.test(i));
    return lista.length ? this.pedir(this.rest('perfis', `select=id,apelido,avatar,publico,oculto&id=in.(${lista.join(',')})`)) : Promise.resolve({ ok: true, dados: [] });
  },
  marcarOculto(id, oculto) { return this.rpc('marcar_oculto', { p_alvo: id, p_oculto: Boolean(oculto) }); },

  /* ---------- configuração dos cursos (Etapa 6) ---------- */
  lerConfigCursos() { return this.pedir(this.rest('configuracao_curso', 'select=curso,video,campo,valor'), { anonimo: !this.logado() }); },
  gravarConfigCurso(curso, video, campo, valor) {
    return this.pedir(this.rest('configuracao_curso', 'on_conflict=curso,video,campo'), { metodo: 'POST', corpo: { curso, video, campo, valor: String(valor) }, prefer: 'resolution=merge-duplicates,return=minimal' });
  },

  /* ---------- conta ---------- */
  async apagarConta() {
    const r = await this.rpc('apagar_minha_conta');
    if (r.ok) this.esquecerSessao();
    return r;
  },
};

/* ---------- compressão do bloco de dados (cabe melhor no plano grátis) ---------- */
const Compactar = {
  async texto(t) {
    if (typeof CompressionStream !== 'function') return 'txt:' + t;
    const fluxo = new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'));
    const bytes = new Uint8Array(await new Response(fluxo).arrayBuffer());
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return 'gz:' + btoa(bin);
  },
  async abrir(t) {
    if (t.startsWith('txt:')) return t.slice(4);
    if (!t.startsWith('gz:')) throw new Error('Formato desconhecido na nuvem.');
    const bin = atob(t.slice(3)), bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
    const fluxo = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(fluxo).text();
  },
};
