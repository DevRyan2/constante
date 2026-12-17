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

   Toda resposta: { ok, dados, erro, status }.
   ===================================================================== */

const CHAVE_SESSAO = 'constante:sessao';
const CHAVE_PKCE = 'constante:pkce';
const ESPERA_NUVEM = 10000;   // ms: passou disso, desiste (nuvem indisponível)

const Nuvem = {
  indisponivel: false,   // a última chamada falhou por rede ou servidor
  sessao: null,          // { access_token, refresh_token, expira, id }
  dono: false,           // verificado na tabela donos (Etapa 5)

  simulada() { try { return localStorage.getItem('constante:nuvem-simulada') === '1' && typeof NuvemSimulada === 'object'; } catch { return false; } },
  config() { return this.simulada() ? NuvemSimulada.config : NUVEM_CONFIG; },
  configurada() { const c = this.config(); return Boolean(c?.url && c?.chavePublica && /^https:\/\//.test(c.url)); },
  logado() { return Boolean(this.configurada() && this.sessao?.access_token && this.sessao?.id); },
  usuarioId() { return this.sessao?.id || ''; },
  // Endereço do site para voltar do login (sem # e sem ?): https://devryan2.github.io/constante/
  enderecoDoSite: () => location.origin + location.pathname,

  /* ---------- HTTP ---------- */
  async pedir(caminho, { metodo = 'GET', corpo, prefer, anonimo = false, keepalive = false } = {}) {
    if (!this.configurada()) return { ok: false, erro: 'nuvem não configurada' };
    const c = this.config();
    if (!anonimo && this.sessao) await this.renovarSePreciso();
    const cab = { apikey: c.chavePublica, 'Content-Type': 'application/json', Accept: 'application/json' };
    cab.Authorization = `Bearer ${!anonimo && this.sessao?.access_token ? this.sessao.access_token : c.chavePublica}`;
    if (prefer) cab.Prefer = prefer;
    const parar = new AbortController(), relogio = setTimeout(() => parar.abort(), ESPERA_NUVEM);
    try {
      const buscar = this.simulada() ? NuvemSimulada.fetch.bind(NuvemSimulada) : fetch.bind(window);
      const r = await buscar(c.url.replace(/\/$/, '') + caminho, { method: metodo, headers: cab, body: corpo === undefined ? undefined : JSON.stringify(corpo), signal: parar.signal, keepalive, credentials: 'omit', cache: 'no-store' });
      const texto = await r.text();
      let dados = null;
      try { dados = texto ? JSON.parse(texto) : null; } catch { dados = texto; }
      this.indisponivel = r.status >= 500 || r.status === 0;
      if (r.status === 401 && !anonimo && this.sessao) this.esquecerSessao();   // sessão vencida ou apagada
      return r.ok ? { ok: true, dados, status: r.status } : { ok: false, status: r.status, dados, erro: this.mensagem(dados, r.status) };
    } catch (e) {
      this.indisponivel = true;
      return { ok: false, status: 0, erro: 'Nuvem indisponível agora.' };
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
    this.sessao = { access_token: t.access_token, refresh_token: t.refresh_token, expira: Date.now() + (Number(t.expires_in) || 3600) * 1000, id: t.user.id };
    try { localStorage.setItem(CHAVE_SESSAO, JSON.stringify(this.sessao)); } catch { /* sem espaço */ }
    return true;
  },
  esquecerSessao() {
    this.sessao = null; this.dono = false;
    try { localStorage.removeItem(CHAVE_SESSAO); localStorage.removeItem('constante:dono-verificado'); } catch { /* nada */ }
  },
  async renovarSePreciso() {
    const s = this.sessao;
    if (!s?.refresh_token || s.expira - Date.now() > 60000 || this.renovando) return;
    this.renovando = true;
    try {
      const r = await this.pedir('/auth/v1/token?grant_type=refresh_token', { metodo: 'POST', corpo: { refresh_token: s.refresh_token }, anonimo: true });
      if (r.ok) this.guardarSessao(r.dados);
      else if (r.status >= 400 && r.status < 500) this.esquecerSessao();   // não renova: precisa entrar de novo
    } finally { this.renovando = false; }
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
    const voltar = guardado?.voltar && /^#\/[\w/-]*$/.test(guardado.voltar) ? guardado.voltar : '#/ajustes';
    history.replaceState(null, '', location.pathname + voltar);   // tira o ?code= do endereço na hora
    if (erro) return { ok: false, erro: `O login não terminou: ${String(erro).slice(0, 120)}` };
    if (!guardado?.verificador || Date.now() - guardado.criado > 30 * 60000) return { ok: false, erro: 'O link de login venceu ou foi aberto em outro navegador. Peça um novo.' };
    const r = await this.pedir('/auth/v1/token?grant_type=pkce', { metodo: 'POST', anonimo: true, corpo: { auth_code: codigo, code_verifier: guardado.verificador } });
    if (!r.ok || !this.guardarSessao(r.dados)) return { ok: false, erro: r.erro || 'Não consegui terminar o login.' };
    return { ok: true, entrou: true };
  },
  async sair() {
    if (this.sessao) await this.pedir('/auth/v1/logout', { metodo: 'POST' });
    this.esquecerSessao();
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
  async pessoas() { return this.pedir(this.rest('perfis', 'select=id,apelido,avatar&publico=eq.true&oculto=eq.false&order=apelido.asc&limit=100')); },
  async perfilDe(id) {
    if (!/^[0-9a-f-]{36}$/i.test(id)) return { ok: false, erro: 'perfil inválido' };
    const [p, r] = await Promise.all([this.pedir(this.rest('perfis', `select=id,apelido,avatar,publico,participa_rank&id=eq.${id}`)), this.pedir(this.rest('resumos_publicos', `select=*&id=eq.${id}`))]);
    if (!p.ok) return p;
    return { ok: true, dados: p.dados?.[0] ? { ...p.dados[0], resumo: r.ok ? r.dados?.[0] || null : null } : null };
  },

  /* ---------- dados privados (backup na nuvem) ---------- */
  async lerDados() {
    const r = await this.pedir(this.rest('dados_privados', `select=conteudo,versao,revisao,atualizado_em&id=eq.${this.usuarioId()}`));
    return r.ok ? { ok: true, dados: r.dados?.[0] || null } : r;
  },
  // revisao: a que eu vi por último. Se a nuvem mudou depois (outro aparelho), não grava: devolve conflito.
  async gravarDados(conteudo, versao, revisao, { keepalive = false } = {}) {
    if (!revisao) {
      const r = await this.pedir(this.rest('dados_privados'), { metodo: 'POST', corpo: { id: this.usuarioId(), conteudo, versao }, prefer: 'return=representation', keepalive });
      if (r.status === 409) return { ok: false, conflito: true, erro: 'A nuvem já tem dados.' };
      return r.ok ? { ok: true, dados: r.dados?.[0] } : r;
    }
    const r = await this.pedir(this.rest('dados_privados', `id=eq.${this.usuarioId()}&revisao=eq.${Number(revisao)}`), { metodo: 'PATCH', corpo: { conteudo, versao }, prefer: 'return=representation', keepalive });
    if (r.ok && !r.dados?.length) return { ok: false, conflito: true, erro: 'A nuvem mudou em outro aparelho.' };
    return r.ok ? { ok: true, dados: r.dados[0] } : r;
  },

  /* ---------- resumo público e rank ---------- */
  enviarResumo(x) {
    return this.rpc('enviar_resumo', { p_curso: x.curso, p_xp_total: x.xpTotal, p_xp_semana: x.xpSemana, p_dias: x.dias, p_sequencia: x.sequencia, p_sequencia_max: x.sequenciaMax, p_conquistas: x.conquistas, p_nivel: x.nivel, p_titulo: x.titulo });
  },
  rank(tipo) { return this.rpc('rank_semanal', { p_tipo: tipo === 'constancia' ? 'constancia' : 'xp' }); },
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
