/* =====================================================================
   NUVEM SIMULADA (só para testes, sem internet)
   ---------------------------------------------------------------------
   Imita o pedaço do Supabase que o site usa (login PKCE, tabelas e
   funções de nuvem/esquema.sql), com as MESMAS regras de acesso:
   cada pessoa só lê os próprios dados privados, o resumo público só
   muda pela função enviar_resumo, só o dono lê denúncias, etc.
   Assim os testes passam pelo mesmo código que fala com o banco real.

   Fica desligada. Liga só com localStorage 'constante:nuvem-simulada' = '1'
   (feito pelos testes). Os "dados do servidor" ficam neste navegador,
   em 'constante:nuvem-simulada-banco'. Não fala com nenhum servidor.

   'constante:nuvem-simulada-fora' = '1' imita a nuvem fora do ar.
   'constante:nuvem-simulada-quem' = e-mail de quem "entra com Google".
   'constante:nuvem-simulada-sem-migracao' = '1' imita o banco sem nuvem/migracao-perfil.sql.
   'constante:nuvem-simulada-sem-visual' = '1' imita o banco sem nuvem/migracao-visual.sql.
   'constante:nuvem-simulada-sem-visual2' = '1' imita o banco sem nuvem/migracao-visual-2.sql.
   'constante:nuvem-simulada-sem-exclusivos' = '1' imita o banco sem nuvem/migracao-exclusivos.sql.
   'constante:nuvem-simulada-falhas' = '503,429' responde esses erros nas próximas gravações de dados.
   NuvemSimulada.gravacoes() conta as gravações de dados aceitas e recusadas.
   ===================================================================== */

const NuvemSimulada = {
  config: { url: 'https://simulada.invalid', chavePublica: 'chave-publica-de-teste' },
  CHAVE: 'constante:nuvem-simulada-banco',
  TETO_XP_DIA: 1500,

  banco() {
    let b = null;
    try { b = JSON.parse(localStorage.getItem(this.CHAVE) || 'null'); } catch { /* recomeça */ }
    if (b) { b.versoes ??= []; b.extras ??= []; b.concessoes ??= []; }
    return b || { usuarios: {}, codigos: {}, tokens: {}, renovar: {}, perfis: [], dados: [], versoes: [], extras: [], resumos: [], donos: [], denuncias: [], config: [], concessoes: [], ultimoLink: '', proximaDenuncia: 1 };
  },
  guardar(b) { localStorage.setItem(this.CHAVE, JSON.stringify(b)); },
  limpar() { localStorage.removeItem(this.CHAVE); },
  aleatorio: () => Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join(''),
  uuid() { const h = this.aleatorio(); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`; },
  usuario(b, email) {
    const achado = Object.entries(b.usuarios).find(([, u]) => u.email === email);
    if (achado) return achado[0];
    const id = this.uuid();
    b.usuarios[id] = { email, criado: Date.now() };
    return id;
  },
  async base64urlSha(t) { return Nuvem.base64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))); },

  /* ---------- ajudantes dos testes ---------- */
  // Cria outra pessoa já com perfil e resumo (ex.: um amigo).
  // Os campos do visual entram direto no "banco", sem conferência: assim dá para imitar um servidor que manda nomes estranhos.
  semear({ email, apelido, avatar = 'estrela', publico = true, rank = true, resumo = null, criadoHa = 30, moldura_id = null, titulo_id = null, nome_estilo = null, nome_cor = null, tags_equipadas = [], insignias_destaque = [] }) {
    const b = this.banco(), id = this.usuario(b, email);
    b.perfis = b.perfis.filter(p => p.id !== id);
    b.perfis.push({ id, apelido, avatar, publico, participa_rank: rank, moldura_id, titulo_id, nome_estilo, nome_cor, tags_equipadas, insignias_destaque, oculto: false, criado_em: new Date(Date.now() - criadoHa * 864e5).toISOString() });
    if (resumo) { b.resumos = b.resumos.filter(r => r.id !== id); b.resumos.push({ id, semana: this.segunda(), conquistas: [], nivel: 1, titulo: '', curso_atual: 'ia', xp_total: 0, xp_semana: 0, dias_semana: 0, sequencia_atual: 0, sequencia_maxima: 0, ...resumo, atualizado_em: new Date(Date.now() - 3600e3).toISOString() }); }
    b.dados = b.dados.filter(d => d.id !== id);
    b.dados.push({ id, conteudo: 'txt:{"segredo":"dados privados de ' + apelido + '"}', versao: 8, revisao: 1, atualizado_em: new Date().toISOString() });
    this.guardar(b);
    return id;
  },
  // O dono concede ou revoga um exclusivo (como nuvem/conceder-exclusivo.sql no SQL Editor). Revogar já tira do perfil.
  conceder(email, enfeite) { const b = this.banco(), id = this.usuario(b, email); if (!b.concessoes.some(c => c.usuario === id && c.enfeite === enfeite)) b.concessoes.push({ usuario: id, enfeite }); this.guardar(b); return id; },
  revogar(email, enfeite) { const b = this.banco(), id = this.usuario(b, email); b.concessoes = b.concessoes.filter(c => !(c.usuario === id && c.enfeite === enfeite)); b.perfis.filter(p => p.id === id).forEach(p => this.tirarExclusivos(b, p)); this.guardar(b); return id; },
  // A mesma conferência de nuvem/migracao-exclusivos.sql: um "exclusivo-..." sem concessão sai do perfil ao gravar.
  tirarExclusivos(b, p) {
    if (!this.exclusivos()) return;
    const tem = x => !(typeof x === 'string' && x.startsWith('exclusivo-')) || b.concessoes.some(c => c.usuario === p.id && c.enfeite === x);
    for (const k of ['moldura_id', 'titulo_id', 'nome_cor', 'nome_estilo', 'nome_fonte']) if (k in p && !tem(p[k])) p[k] = null;
    for (const k of ['tags_equipadas', 'insignias_destaque']) if (Array.isArray(p[k])) p[k] = p[k].filter(tem);
  },
  tornarDono(email) { const b = this.banco(), id = this.usuario(b, email); if (!b.donos.some(d => d.id === id)) b.donos.push({ id }); this.guardar(b); return id; },
  gravacoes() { const { aceitas = 0, recusadas = 0 } = JSON.parse(localStorage.getItem('constante:nuvem-simulada-conta') || '{}'); return { aceitas, recusadas }; },
  contar(qual) { const c = this.gravacoes(); c[qual]++; localStorage.setItem('constante:nuvem-simulada-conta', JSON.stringify(c)); },
  // Faz todos os logins desta nuvem vencerem (só o token curto; a renovação continua valendo).
  vencerLogins() { const b = this.banco(); for (const k of Object.keys(b.tokens)) b.tokens[k].expira = 0; this.guardar(b); },
  migrada: () => localStorage.getItem('constante:nuvem-simulada-sem-migracao') !== '1',
  visual: () => NuvemSimulada.migrada() && localStorage.getItem('constante:nuvem-simulada-sem-visual') !== '1',
  visual2: () => NuvemSimulada.visual() && localStorage.getItem('constante:nuvem-simulada-sem-visual2') !== '1',
  exclusivos: () => NuvemSimulada.visual() && localStorage.getItem('constante:nuvem-simulada-sem-exclusivos') !== '1',
  // "-visual2-antigo": o banco rodou a versão ANTIGA de nuvem/migracao-visual-2.sql, que tinha nome_fonte no lugar de nome_estilo.
  // Por dentro, o valor fica sempre em nome_estilo; só o nome da coluna que o site vê muda.
  antigo: () => localStorage.getItem('constante:nuvem-simulada-visual2-antigo') === '1',
  colunaEstilo() { return this.antigo() ? 'nome_fonte' : 'nome_estilo'; },
  get COLUNAS_VISUAL2() { return [this.colunaEstilo(), 'nome_cor', 'tags_equipadas', 'insignias_destaque']; },
  // Uma linha de "perfis" como o banco a mostra: moldura e título só com nuvem/migracao-visual.sql; estilo, cor, tags e insígnias só com nuvem/migracao-visual-2.sql.
  linhaPerfil(p) {
    const { moldura_id = null, titulo_id = null, nome_estilo = null, nome_cor = null, tags_equipadas = [], insignias_destaque = [], ...resto } = p;
    return { ...resto, ...(this.visual() ? { moldura_id, titulo_id } : {}), ...(this.visual2() ? { [this.colunaEstilo()]: nome_estilo, nome_cor, tags_equipadas, insignias_destaque } : {}) };
  },
  // Os mesmos CHECK de nuvem/migracao-visual-2.sql: um nome no formato, ou uma lista de 1 dimensão com até "max" nomes.
  ID_VISUAL2: /^[a-z0-9_-]{1,40}$/,
  nomeOk(x) { return x === null || (typeof x === 'string' && this.ID_VISUAL2.test(x)); },
  listaOk(x, max) { return x === null || (Array.isArray(x) && x.length <= max && x.every(i => typeof i === 'string' && this.ID_VISUAL2.test(i))); },
  extrasVisual2(p) { return this.visual2() ? { [this.colunaEstilo()]: p.nome_estilo || null, nome_cor: p.nome_cor || null, tags_equipadas: p.tags_equipadas || [], insignias_destaque: p.insignias_destaque || [] } : {}; },
  FOTO_OK: /^data:image\/(jpeg;base64,\/9j\/|webp;base64,UklGR)[A-Za-z0-9+/]+={0,2}$/,
  // As mesmas contas de guardar_versao (nuvem/migracao-perfil.sql): sem repetir e só as 3 últimas de cada pessoa.
  guardarVersao(b, linha) {
    if (b.versoes.some(v => v.dono === linha.id && v.revisao === linha.revisao)) return;
    b.versoes.push({ id: (b.versoes.at(-1)?.id || 0) + 1, dono: linha.id, conteudo: linha.conteudo, versao: linha.versao, revisao: linha.revisao, atualizado_em: linha.atualizado_em, guardado_em: new Date().toISOString() });
    const ficam = b.versoes.filter(v => v.dono === linha.id).slice(-3);
    b.versoes = b.versoes.filter(v => v.dono !== linha.id || ficam.includes(v));
  },
  verPerfil(b, apelido) {
    const p = b.perfis.find(x => x.apelido.toLowerCase() === String(apelido).toLowerCase() && x.publico && !x.oculto);
    if (!p) return null;
    const r = b.resumos.find(x => x.id === p.id), e = b.extras.find(x => x.id === p.id);
    return { apelido: p.apelido, avatar: e?.foto_oculta ? null : p.avatar, foto: e?.foto_oculta ? null : e?.foto || null, nivel: r?.nivel || 1, titulo: r?.titulo || null, curso_atual: r?.curso_atual || null, sequencia_atual: r?.sequencia_atual || 0, sequencia_maxima: r?.sequencia_maxima || 0, xp_total: r?.xp_total || 0,
      ...(this.visual() ? { moldura_id: p.moldura_id || null, titulo_id: p.titulo_id || null } : {}), ...this.extrasVisual2(p), conquistas: e && !e.mostrar_conquistas ? null : r?.conquistas || [], projetos: e?.mostrar_projetos ? e.projetos : null };
  },
  ultimoLink() { return this.banco().ultimoLink; },
  segunda() { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return chaveDia(d); },

  // "Entrar com Google" simulado: o Google devolve para o site com ?code=.
  navegar(url) {
    const u = new URL(url), b = this.banco(), email = localStorage.getItem('constante:nuvem-simulada-quem') || 'voce@teste.local';
    const id = this.usuario(b, email), codigo = 'cod-' + this.aleatorio();
    b.codigos[codigo] = { id, desafio: u.searchParams.get('code_challenge') };
    this.guardar(b);
    location.assign(`${u.searchParams.get('redirect_to')}?code=${codigo}`);
  },

  /* ---------- o "servidor" ---------- */
  async fetch(endereco, opcoes = {}) {
    if (localStorage.getItem('constante:nuvem-simulada-fora') === '1') throw new TypeError('Failed to fetch');
    const u = new URL(endereco), metodo = (opcoes.method || 'GET').toUpperCase(), b = this.banco();
    const token = String(opcoes.headers?.Authorization || '').replace(/^Bearer /, ''), sessao = b.tokens[token];
    const eu = sessao && sessao.expira > Date.now() ? sessao.id : null;
    const corpo = opcoes.body ? JSON.parse(opcoes.body) : null;
    const resposta = (status, dados) => { this.guardar(b); return new Response(dados === undefined || status === 204 ? null : JSON.stringify(dados), { status, headers: { 'Content-Type': 'application/json' } }); };
    const proibido = () => resposta(403, { code: '42501', message: 'permission denied' });
    const ehDono = id => b.donos.some(d => d.id === id);
    const caminho = u.pathname;

    // ---- login ----
    if (caminho === '/auth/v1/token') {
      const tipo = u.searchParams.get('grant_type');
      let id = null;
      if (tipo === 'pkce') {
        const c = b.codigos[corpo?.auth_code];
        delete b.codigos[corpo?.auth_code];
        if (!c || await this.base64urlSha(corpo.code_verifier || '') !== c.desafio) return resposta(400, { error: 'invalid_grant', error_description: 'código inválido' });
        id = c.id;
      } else if (tipo === 'refresh_token') {
        id = b.renovar[corpo?.refresh_token];
        delete b.renovar[corpo?.refresh_token];
        if (!id || !b.usuarios[id]) return resposta(400, { error: 'invalid_grant' });
      } else return resposta(400, { error: 'unsupported_grant_type' });
      const at = 'at-' + this.aleatorio(), rt = 'rt-' + this.aleatorio();
      b.tokens[at] = { id, expira: Date.now() + 3600e3 };
      b.renovar[rt] = id;
      return resposta(200, { access_token: at, refresh_token: rt, expires_in: 3600, token_type: 'bearer', user: { id } });
    }
    if (caminho === '/auth/v1/logout') { delete b.tokens[token]; return resposta(204); }
    if (caminho === '/auth/v1/otp') {
      const id = this.usuario(b, corpo.email), codigo = 'cod-' + this.aleatorio();
      b.codigos[codigo] = { id, desafio: corpo.code_challenge };
      b.ultimoLink = `${u.searchParams.get('redirect_to')}?code=${codigo}`;
      return resposta(200, {});
    }

    // ---- funções (rpc) ----
    if (caminho.startsWith('/rest/v1/rpc/')) {
      const nome = caminho.slice('/rest/v1/rpc/'.length);
      const daMigracao = ['ver_perfil', 'guardar_versao_atual', 'salvar_perfil_extra', 'rank_semanal_foto', 'denunciar_apelido', 'marcar_foto_oculta'].includes(nome);
      if (daMigracao && !this.migrada()) return resposta(404, { code: 'PGRST202', message: 'Could not find the function in the schema cache' });
      if (['rank_semanal_visual', 'restaurar_visual'].includes(nome) && !this.visual()) return resposta(404, { code: 'PGRST202', message: 'Could not find the function in the schema cache' });
      if (nome === 'rank_semanal_visual2' && !this.visual2()) return resposta(404, { code: 'PGRST202', message: 'Could not find the function in the schema cache' });
      if (['conceder_enfeite', 'revogar_enfeite'].includes(nome) && !this.exclusivos()) return resposta(404, { code: 'PGRST202', message: 'Could not find the function in the schema cache' });
      if (sessao && !eu) return resposta(401, { code: 'PGRST301', message: 'JWT expired' });
      if (nome === 'ver_perfil') return resposta(200, this.verPerfil(b, corpo.p_apelido));
      if (!eu) return resposta(401, { code: '42501', message: 'permission denied for function' });
      if (['conceder_enfeite', 'revogar_enfeite'].includes(nome)) {
        if (!ehDono(eu)) return resposta(400, { code: 'P0001', message: 'só o dono do site pode conceder enfeites' });
        if (!/^exclusivo-[a-z0-9-]{1,40}$/.test(corpo.p_enfeite || '')) return resposta(400, { code: 'P0001', message: 'id inválido' });
        const alvo = Object.entries(b.usuarios).find(([, u]) => u.email.toLowerCase() === String(corpo.p_email || '').trim().toLowerCase())?.[0];
        if (!alvo) return resposta(400, { code: 'P0001', message: 'nenhuma conta com este e-mail' });
        if (nome === 'conceder_enfeite') { if (!b.concessoes.some(c => c.usuario === alvo && c.enfeite === corpo.p_enfeite)) b.concessoes.push({ usuario: alvo, enfeite: corpo.p_enfeite }); }
        else { b.concessoes = b.concessoes.filter(c => !(c.usuario === alvo && c.enfeite === corpo.p_enfeite)); b.perfis.filter(x => x.id === alvo).forEach(x => this.tirarExclusivos(b, x)); }
        return resposta(200, `${nome === 'conceder_enfeite' ? 'concedido' : 'revogado'}: ${corpo.p_enfeite}`);
      }
      if (nome === 'guardar_versao_atual') { const l = b.dados.find(x => x.id === eu); if (l) this.guardarVersao(b, l); return resposta(204); }
      if (nome === 'salvar_perfil_extra') {
        const eu_ = b.perfis.find(x => x.id === eu);
        if (!eu_) return resposta(400, { code: 'P0001', message: 'crie o seu perfil primeiro' });
        const foto = eu_.publico ? corpo.p_foto || null : null;
        if (foto && (foto.length > 24576 || !this.FOTO_OK.test(foto))) return resposta(400, { code: 'P0001', message: 'foto inválida: use JPEG ou WebP de até 24 KB' });
        const projetos = eu_.publico && corpo.p_mostrar_projetos && Array.isArray(corpo.p_projetos) ? corpo.p_projetos.filter(x => x && String(x.nome || '').trim() && /^\d{4}-\d{2}-\d{2}$/.test(x.data || '')).slice(0, 50).map(x => ({ nome: String(x.nome).replace(/[<>\x00-\x1f]/g, '').trim().slice(0, 60), data: x.data })) : [];
        const antes = b.extras.find(x => x.id === eu);
        b.extras = b.extras.filter(x => x.id !== eu);
        b.extras.push({ id: eu, foto, foto_oculta: antes?.foto_oculta || false, mostrar_projetos: Boolean(corpo.p_mostrar_projetos), mostrar_conquistas: corpo.p_mostrar_conquistas !== false, projetos });
        return resposta(204);
      }
      if (nome === 'restaurar_visual') {
        if (!ehDono(eu)) return resposta(400, { code: 'P0001', message: 'só o dono do site pode fazer isso' });
        b.perfis.filter(x => x.id === corpo.p_alvo).forEach(x => Object.assign(x, { moldura_id: null, titulo_id: null }, this.visual2() ? { nome_estilo: null, nome_cor: null, tags_equipadas: [], insignias_destaque: [] } : {}));
        return resposta(204);
      }
      if (['rank_semanal_foto', 'rank_semanal_visual', 'rank_semanal_visual2'].includes(nome)) return resposta(200, this.rankSemanal(b, eu, corpo.p_tipo).map(x => { const e = b.extras.find(y => y.id === x.id), pf = b.perfis.find(y => y.id === x.id); return { ...x, ...(nome !== 'rank_semanal_foto' ? { moldura_id: pf.moldura_id || null, titulo_id: pf.titulo_id || null } : {}), ...(nome === 'rank_semanal_visual2' ? this.extrasVisual2(pf) : {}), avatar: e?.foto_oculta ? null : x.avatar, foto: e?.foto_oculta ? null : e?.foto || null }; }));
      if (nome === 'marcar_foto_oculta') {
        if (!ehDono(eu)) return resposta(400, { code: 'P0001', message: 'só o dono do site pode fazer isso' });
        let e = b.extras.find(x => x.id === corpo.p_alvo);
        if (!e) b.extras.push(e = { id: corpo.p_alvo, foto: null, mostrar_projetos: false, mostrar_conquistas: true, projetos: [] });
        e.foto_oculta = Boolean(corpo.p_oculta);
        return resposta(204);
      }
      if (nome === 'enviar_resumo') return this.enviarResumo(b, eu, corpo, resposta);
      if (nome === 'rank_semanal') return resposta(200, this.rankSemanal(b, eu, corpo.p_tipo));
      if (nome === 'denunciar_apelido') {
        const alvo = b.perfis.find(x => x.apelido.toLowerCase() === String(corpo.p_apelido).toLowerCase() && x.publico && !x.oculto);
        if (!alvo) return resposta(400, { code: 'P0001', message: 'este perfil não está disponível' });
        corpo.p_alvo = alvo.id;
      }
      if (nome === 'denunciar' || nome === 'denunciar_apelido') {
        if (corpo.p_alvo === eu) return resposta(400, { message: 'não dá para denunciar o próprio perfil' });
        const motivo = String(corpo.p_motivo || '').trim();
        if (motivo.length < 1 || motivo.length > 300) return resposta(400, { message: 'escreva o motivo (até 300 letras)' });
        if (b.denuncias.filter(d => d.denunciante === eu && Date.now() - Date.parse(d.criado_em) < 864e5).length >= 5) return resposta(400, { message: 'limite de denúncias por hoje' });
        if (!b.perfis.some(p => p.id === corpo.p_alvo)) return resposta(400, { message: 'perfil não existe' });
        b.denuncias.push({ id: b.proximaDenuncia++, denunciante: eu, alvo: corpo.p_alvo, motivo, criado_em: new Date().toISOString() });
        return resposta(204);
      }
      if (nome === 'marcar_oculto') {
        if (!ehDono(eu)) return resposta(400, { message: 'só o dono do site pode fazer isso' });
        b.perfis.filter(p => p.id === corpo.p_alvo).forEach(p => { p.oculto = Boolean(corpo.p_oculto); });
        return resposta(204);
      }
      if (nome === 'apagar_minha_conta') {
        b.denuncias = b.denuncias.filter(d => d.denunciante !== eu && d.alvo !== eu);
        b.versoes = b.versoes.filter(x => x.dono !== eu);
        for (const t of ['resumos', 'dados', 'donos', 'perfis', 'extras']) b[t] = b[t].filter(x => x.id !== eu);
        delete b.usuarios[eu];
        for (const [k, s] of Object.entries(b.tokens)) if (s.id === eu) delete b.tokens[k];
        return resposta(204);
      }
      return resposta(404, { message: 'função não existe' });
    }

    // ---- tabelas (rest) ----
    const tabela = caminho.replace('/rest/v1/', ''), filtros = [], p = u.searchParams;
    for (const [k, v] of p) {
      if (['select', 'order', 'limit', 'on_conflict'].includes(k)) continue;
      if (v.startsWith('eq.')) filtros.push(x => String(x[k]) === v.slice(3));
      else if (v.startsWith('in.(')) { const lista = v.slice(4, -1).split(','); filtros.push(x => lista.includes(String(x[k]))); }
    }
    const casa = x => filtros.every(f => f(x));
    const colunas = (p.get('select') || '*').split(',');
    const mostrar = linhas => {
      let l = [...linhas];
      const ordem = p.get('order');
      if (ordem) { const [campo, dir] = ordem.split('.'); l.sort((a, c) => String(a[campo]).localeCompare(String(c[campo]), 'pt-BR', { numeric: true }) * (dir === 'desc' ? -1 : 1)); }
      if (p.get('limit')) l = l.slice(0, Number(p.get('limit')));
      return colunas.includes('*') ? l.map(x => ({ ...x })) : l.map(x => Object.fromEntries(colunas.map(c => [c, x[c]])));
    };
    const nomes = { perfis: 'perfis', dados_privados: 'dados', resumos_publicos: 'resumos', donos: 'donos', denuncias: 'denuncias', configuracao_curso: 'config', ...(this.migrada() ? { dados_privados_versoes: 'versoes', perfis_extra: 'extras' } : {}), ...(this.exclusivos() ? { enfeites_concedidos: 'concessoes' } : {}) };
    if (sessao && !eu) return resposta(401, { code: 'PGRST301', message: 'JWT expired' });
    if (!nomes[tabela]) return resposta(404, { code: 'PGRST205', message: 'Could not find the table in the schema cache' });
    const linhas = b[nomes[tabela]];

    // Quem pode VER cada linha (as políticas de select do esquema).
    const pode = {
      perfis: x => eu && (x.id === eu || (x.publico && !x.oculto) || ehDono(eu)),
      dados_privados: x => eu && x.id === eu,
      resumos_publicos: x => eu && (x.id === eu || (!this.migrada() && b.perfis.some(pf => pf.id === x.id && pf.publico && !pf.oculto)) || ehDono(eu)),
      dados_privados_versoes: x => eu && x.dono === eu,
      perfis_extra: x => eu && (x.id === eu || ehDono(eu)),
      donos: x => eu && x.id === eu,
      denuncias: () => eu && ehDono(eu),
      configuracao_curso: () => true,
      enfeites_concedidos: x => eu && x.usuario === eu,   // cada um só as próprias
    }[tabela];

    if (tabela === 'perfis' && !this.visual() && colunas.some(c => ['moldura_id', 'titulo_id'].includes(c))) return resposta(400, { code: '42703', message: 'column perfis.moldura_id does not exist' });
    if (tabela === 'perfis' && !this.visual2() && colunas.some(c => this.COLUNAS_VISUAL2.includes(c))) return resposta(400, { code: '42703', message: 'column perfis.nome_estilo does not exist' });
    if (tabela === 'perfis' && this.visual2() && colunas.includes(this.antigo() ? 'nome_estilo' : 'nome_fonte')) return resposta(400, { code: '42703', message: `column perfis.${this.antigo() ? 'nome_estilo' : 'nome_fonte'} does not exist` });
    if (metodo === 'GET') return resposta(200, mostrar(linhas.filter(x => pode(x) && casa(x)).map(x => tabela === 'perfis' ? this.linhaPerfil(x) : x)));

    if (tabela === 'perfis') {
      if (!eu) return resposta(401, { message: 'JWT' });
      if (metodo === 'POST') {
        if (corpo.id !== eu || corpo.oculto) return resposta(403, { code: '42501', message: 'new row violates row-level security policy' });
        if (!/^[A-Za-z0-9_]{3,20}$/.test(corpo.apelido || '') || !/^[a-z0-9-]{1,30}$/.test(corpo.avatar || '')) return resposta(400, { code: '23514', message: 'apelido ou avatar inválido' });
        if (b.perfis.some(x => x.apelido.toLowerCase() === corpo.apelido.toLowerCase())) return resposta(409, { code: '23505', message: 'duplicate key' });
        if (b.perfis.some(x => x.id === eu)) return resposta(409, { code: '23505', message: 'duplicate key' });
        const novo = { id: eu, apelido: corpo.apelido, avatar: corpo.avatar, publico: false, participa_rank: false, oculto: false, criado_em: new Date().toISOString(), ...{ publico: Boolean(corpo.publico), participa_rank: Boolean(corpo.participa_rank) } };
        b.perfis.push(novo);
        return resposta(201, [this.linhaPerfil(novo)]);
      }
      if (metodo === 'PATCH') {
        const doVisual = ['moldura_id', 'titulo_id'];
        if (!this.visual() && Object.keys(corpo).some(k => doVisual.includes(k))) return resposta(400, { code: 'PGRST204', message: "Could not find the 'moldura_id' column of 'perfis' in the schema cache" });
        if (doVisual.some(k => corpo[k] != null && !/^[a-z0-9-]{1,40}$/.test(corpo[k]))) return resposta(400, { code: '23514', message: 'violates check constraint' });
        const outra = this.antigo() ? 'nome_estilo' : 'nome_fonte';   // a coluna que este banco NÃO tem
        if ((!this.visual2() && Object.keys(corpo).some(k => ['nome_estilo', 'nome_fonte', 'nome_cor', 'tags_equipadas', 'insignias_destaque'].includes(k))) || outra in corpo) return resposta(400, { code: 'PGRST204', message: `Could not find the '${outra in corpo ? outra : 'nome_estilo'}' column of 'perfis' in the schema cache` });
        const col = this.colunaEstilo();
        if (col in corpo && col !== 'nome_estilo') { corpo.nome_estilo = corpo[col]; delete corpo[col]; }
        if (('nome_estilo' in corpo && !this.nomeOk(corpo.nome_estilo)) || ('nome_cor' in corpo && !this.nomeOk(corpo.nome_cor))
          || ('tags_equipadas' in corpo && !this.listaOk(corpo.tags_equipadas, 2)) || ('insignias_destaque' in corpo && !this.listaOk(corpo.insignias_destaque, 3))) return resposta(400, { code: '23514', message: 'violates check constraint' });
        if (Object.keys(corpo).some(k => !['apelido', 'avatar', 'publico', 'participa_rank', ...doVisual, 'nome_estilo', 'nome_cor', 'tags_equipadas', 'insignias_destaque'].includes(k))) return proibido();   // coluna sem permissão (ex.: oculto)
        if (corpo.apelido !== undefined && (!/^[A-Za-z0-9_]{3,20}$/.test(corpo.apelido) || b.perfis.some(x => x.id !== eu && x.apelido.toLowerCase() === corpo.apelido.toLowerCase()))) return resposta(409, { code: '23505', message: 'duplicate key' });
        const meus = b.perfis.filter(x => x.id === eu && casa(x));
        meus.forEach(x => { if (x.publico && corpo.publico === false) b.extras.filter(e => e.id === x.id).forEach(e => Object.assign(e, { foto: null, projetos: [] })); Object.assign(x, corpo); this.tirarExclusivos(b, x); });
        return resposta(200, meus.map(x => this.linhaPerfil(x)));
      }
      return proibido();
    }
    if (tabela === 'dados_privados') {
      if (!eu) return resposta(401, { message: 'JWT' });
      const falhas = (localStorage.getItem('constante:nuvem-simulada-falhas') || '').split(',').filter(Boolean);
      if (falhas.length && metodo !== 'GET') { localStorage.setItem('constante:nuvem-simulada-falhas', falhas.slice(1).join(',')); this.contar('recusadas'); return resposta(Number(falhas[0]), { message: 'falha de teste' }); }
      if (metodo === 'POST') {
        if (corpo.id !== eu) return resposta(403, { code: '42501', message: 'new row violates row-level security policy' });
        if (String(corpo.conteudo).length > 1500000) return resposta(400, { code: '23514', message: 'grande demais' });
        if (b.dados.some(x => x.id === eu)) return resposta(409, { code: '23505', message: 'duplicate key' });
        const novo = { id: eu, conteudo: corpo.conteudo, versao: corpo.versao, revisao: 1, atualizado_em: new Date().toISOString() };
        b.dados.push(novo);
        this.contar('aceitas');
        return resposta(201, mostrar([novo]));
      }
      if (metodo === 'PATCH') {
        if (String(corpo.conteudo).length > 1500000) return resposta(400, { code: '23514', message: 'grande demais' });
        const alvo = b.dados.filter(x => x.id === eu && casa(x));
        if (alvo.some(x => Date.now() - Date.parse(x.atualizado_em) < 5000)) { this.contar('recusadas'); return resposta(400, { code: 'P0001', message: 'espere alguns segundos entre as gravações' }); }
        if (this.migrada()) alvo.forEach(x => { if (!b.versoes.some(v => v.dono === eu && Date.now() - Date.parse(v.guardado_em) < 6 * 3600e3)) this.guardarVersao(b, x); });
        if (alvo.length) this.contar('aceitas');
        alvo.forEach(x => Object.assign(x, { conteudo: corpo.conteudo, versao: corpo.versao, revisao: x.revisao + 1, atualizado_em: new Date().toISOString() }));
        return resposta(200, mostrar(alvo));
      }
      if (metodo === 'DELETE') { b.dados = b.dados.filter(x => !(x.id === eu && casa(x))); return resposta(204); }
    }
    if (tabela === 'denuncias' && metodo === 'DELETE') {
      if (!eu || !ehDono(eu)) return resposta(200, []);   // RLS: não apaga nada de quem não é dono
      b.denuncias = b.denuncias.filter(x => !casa(x));
      return resposta(204);
    }
    if (tabela === 'configuracao_curso' && metodo === 'POST') {
      if (!eu || !ehDono(eu)) return resposta(403, { code: '42501', message: 'new row violates row-level security policy' });
      const { curso, video, campo, valor } = corpo, certo = {
        peso: /^[0-9]{1,3}(\.[0-9]{1,6})?$/.test(valor) && Number(valor) <= 100, duracao: /^[0-9]{1,2}(:[0-5][0-9]){1,2}$/.test(valor),
        link: /^https:\/\/[^\s<>"]{4,290}$/.test(valor), importancia: ['alto', 'medio', 'minimo'].includes(valor),
      }[campo];
      if (!certo || !/^[a-z0-9-]{1,40}$/.test(curso) || !/^[A-Za-z0-9_.-]{1,60}$/.test(video)) return resposta(400, { code: '23514', message: 'valor inválido' });
      b.config = b.config.filter(x => !(x.curso === curso && x.video === video && x.campo === campo));
      b.config.push({ curso, video, campo, valor, atualizado_em: new Date().toISOString() });
      return resposta(201);
    }
    return proibido();   // resumos, donos e o resto: sem escrita direta
  },

  // As mesmas contas de enviar_resumo (nuvem/esquema.sql).
  enviarResumo(b, eu, c, resposta) {
    const perfil = b.perfis.find(x => x.id === eu);
    if (!perfil) return resposta(400, { message: 'crie o seu perfil primeiro' });
    const antes = b.resumos.find(x => x.id === eu);
    if (antes && Date.now() - Date.parse(antes.atualizado_em) < 60e3) return resposta(400, { message: 'espere um minuto entre os envios' });
    const hoje = chaveDia(), segunda = this.segunda(), diasNaSemana = diasEntre(segunda, hoje) + 1;
    const diasConta = Math.max(1, diasEntre(chaveDia(new Date(perfil.criado_em)), hoje) + 1);
    const diasDesde = antes ? Math.max(1, Math.ceil((Date.now() - Date.parse(antes.atualizado_em)) / 864e5)) : diasConta;
    const n = (v, min = 0) => Math.max(min, Math.round(Number(v) || 0));
    const dias = Math.min(n(c.p_dias), 7, diasNaSemana), xpSemana = Math.min(n(c.p_xp_semana), this.TETO_XP_DIA * diasNaSemana);
    let xpTotal = antes ? Math.min(n(c.p_xp_total), antes.xp_total + this.TETO_XP_DIA * diasDesde) : Math.min(n(c.p_xp_total), 1e7);
    xpTotal = Math.max(xpTotal, xpSemana);
    const seq = Math.min(n(c.p_sequencia), diasConta + (antes?.sequencia_atual || 0));
    const seqMax = Math.max(seq, Math.min(n(c.p_sequencia_max), diasConta + (antes?.sequencia_maxima || 0)));
    const conquistas = [...new Set((c.p_conquistas || []).filter(x => /^[a-z0-9-]{1,60}$/.test(x)))].slice(0, 300);
    const novo = { id: eu, curso_atual: String(c.p_curso || '').replace(/[^a-z0-9-]/g, '').slice(0, 40) || null, xp_total: xpTotal, semana: segunda, xp_semana: xpSemana, dias_semana: dias,
      sequencia_atual: seq, sequencia_maxima: seqMax, conquistas, nivel: Math.min(Math.max(n(c.p_nivel, 1), 1), 1000), titulo: String(c.p_titulo || '').replace(/[<>]/g, '').slice(0, 40), atualizado_em: new Date().toISOString() };
    b.resumos = b.resumos.filter(x => x.id !== eu);
    b.resumos.push(novo);
    return resposta(204);
  },
  rankSemanal(b, eu, tipo) {
    const segunda = this.segunda(), cons = tipo === 'constancia';
    const lista = b.perfis.filter(p => p.publico && p.participa_rank && !p.oculto).map(p => ({ p, r: b.resumos.find(r => r.id === p.id && r.semana === segunda) })).filter(x => x.r)
      .map(({ p, r }) => ({ id: p.id, apelido: p.apelido, avatar: p.avatar, xp_semana: r.xp_semana, dias_semana: r.dias_semana, sequencia_atual: r.sequencia_atual }))
      .sort((a, c) => (cons ? c.dias_semana - a.dias_semana || c.sequencia_atual - a.sequencia_atual : c.xp_semana - a.xp_semana || c.dias_semana - a.dias_semana) || a.apelido.localeCompare(c.apelido));
    return lista.map((x, i) => ({ posicao: i + 1, ...x, sou_eu: x.id === eu })).filter(x => x.posicao <= 20 || x.sou_eu);
  },
};
