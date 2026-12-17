/* =====================================================================
   COMUNIDADE: meu perfil, perfis públicos e o rank da semana
   ---------------------------------------------------------------------
   Só aparece com a nuvem configurada e login feito (com perfil criado).
   Para os outros vão só: apelido, avatar e o resumo (curso atual,
   nível/título, XP total e da semana, dias da semana, sequência atual
   e máxima, conquistas). Nunca horas detalhadas.

   O resumo é enviado pela função enviar_resumo, que limita os valores.
   Mesmo assim dá para trapacear: o rank é diversão entre amigos.
   Rank semanal: zera toda segunda-feira. Sem rank por horas.
   ===================================================================== */

const CACHE_COMUNIDADE = 3 * 60000;   // 3 min: poupa o plano grátis
const INTERVALO_RESUMO = 15 * 60000;  // envia o resumo de 15 em 15 min (e ao fechar), se mudou

const Comunidade = {
  cache: {},          // { chave: { em, dados } }
  ultimoResumo: '',   // o último enviado (para não repetir)
  enviadoEm: 0,

  visivel: () => Nuvem.configurada() && Nuvem.logado() && Boolean(Conta.perfil),

  /* ---------- o meu resumo, feito com o progresso deste aparelho ---------- */
  xpDaSemana() {
    const seg = inicioDaSemana(chaveDia()), desde = dataDaChave(seg).getTime(), d = Estado.dados;
    let xp = Math.floor(d.sessoes.filter(s => s.dia >= seg).reduce((t, s) => t + s.seg, 0) / 60) * XP.minuto;
    for (const [id, ficha] of Object.entries(d.cursos)) {
      for (const [video, v] of Object.entries(ficha.videos)) if (v.visto && v.visto >= desde) xp += XP.video[nivelParaXp(Catalogo.cursos[id]?.porId[video]) || 'minimo'];
      for (const quando of Object.values(ficha.temas)) if (quando && quando >= desde) xp += XP.topico;
    }
    xp += Object.entries(d.dias).filter(([dia, r]) => dia >= seg && r.fechado).length * XP.dia;
    xp += Progresso.voltasPremiadas().filter(dia => dia >= seg).length * XP.volta;
    if (apoio().xpRevisao) {
      const porDia = {};
      for (const x of Progresso.videosSalvos()) for (const dia of x.dados.rev?.feitas || []) if (dia >= seg && dia >= XP_REVISAO_DESDE) porDia[dia] = (porDia[dia] || 0) + 1;
      xp += Object.values(porDia).reduce((t, n) => t + Math.min(n, MAXIMO_REVISOES), 0) * XP.revisao;
    }
    return xp + Pratica.feitos().filter(f => f.dia >= seg).reduce((t, f) => t + (XP_PRATICA[f.tipo] || 0), 0);
  },
  meuResumo() {
    const seg = inicioDaSemana(chaveDia()), s = Progresso.sequencia(), n = Progresso.nivel();
    return {
      curso: ultimoCurso()?.id || '', xpTotal: Math.round(Progresso.xp()), xpSemana: Math.round(this.xpDaSemana()),
      dias: Object.entries(Estado.dados.dias).filter(([dia, r]) => dia >= seg && r.fechado).length,
      sequencia: s.atual, sequenciaMax: Math.max(s.recorde, s.atual),
      conquistas: Progresso.listaConquistas().filter(c => c.ganhou).map(c => c.id).filter(id => /^[a-z0-9-]{1,60}$/.test(id)).slice(0, 300),
      nivel: n.n, titulo: Projetos.titulo().nome,
    };
  },
  // Envia só com perfil público (é para os outros verem) e só se mudou.
  async enviarResumo({ forcar = false } = {}) {
    if (!this.visivel() || !Conta.perfil.publico) return;
    const r = this.meuResumo(), texto = JSON.stringify(r);
    if (!forcar && texto === this.ultimoResumo && Date.now() - this.enviadoEm < 60 * 60000) return;
    if (Date.now() - this.enviadoEm < 70000) return;   // o banco aceita 1 por minuto
    const res = await Nuvem.enviarResumo(r);
    if (res.ok) { this.ultimoResumo = texto; this.enviadoEm = Date.now(); delete this.cache['rank-xp']; delete this.cache['rank-constancia']; }
  },
  ligarEventos() {
    setInterval(() => this.enviarResumo(), INTERVALO_RESUMO);
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.enviarResumo(); });
  },

  /* ---------- leitura com cache ---------- */
  async buscar(chave, fazer, forcar = false) {
    const c = this.cache[chave];
    if (!forcar && c && Date.now() - c.em < CACHE_COMUNIDADE) return c;
    const r = await fazer();
    if (r.ok) this.cache[chave] = { em: Date.now(), dados: r.dados || [] };
    else this.cache[chave] = { em: Date.now() - CACHE_COMUNIDADE + 30000, dados: c?.dados || null, erro: r.erro };   // tenta de novo em 30 s
    return this.cache[chave];
  },
  async atualizar(forcar = false) {
    if (!this.visivel()) return;
    const aba = UI.comunidade || 'rank';
    if (aba === 'rank') await this.buscar(`rank-${UI.rankTipo || 'xp'}`, () => Nuvem.rank(UI.rankTipo || 'xp'), forcar);
    if (aba === 'pessoas') await this.buscar('pessoas', () => Nuvem.pessoas(), forcar);
    if (rota().aba === 'comunidade' && !$('#janela').open) desenhar();
  },

  /* ---------- ficha de perfil (minha ou de outra pessoa) ---------- */
  ficha({ apelido, avatar: av, resumo: r }, { meu = false } = {}) {
    const todas = Progresso.listaConquistas(), ganhas = new Set(r?.conquistas || []);
    const conquistas = todas.filter(c => ganhas.has(c.id)).sort((a, b) => b.raridade - a.raridade).slice(0, 24);
    const curso = r?.curso_atual ? Catalogo.cursos[r.curso_atual]?.nome || r.curso_atual : '';
    return `<div class="ficha">
      <div class="ficha-topo">${avatar(av, 'enorme')}<div><h2>${esc(apelido)}</h2><p class="suave">${r ? `${esc(r.titulo || '')}${r.titulo ? ' · ' : ''}Nível ${r.nivel}` : 'Ainda sem resumo.'}${curso ? ` · estudando ${esc(curso)}` : ''}</p></div></div>
      ${r ? `<dl class="ficha-numeros"><div><dt>XP</dt><dd>${decimal(r.xp_total, 0)}</dd></div><div><dt>XP da semana</dt><dd>${decimal(r.xp_semana, 0)}</dd></div><div><dt>Sequência</dt><dd>${plural(r.sequencia_atual, 'dia', 'dias')}</dd></div><div><dt>Melhor sequência</dt><dd>${plural(Math.max(r.sequencia_maxima, r.sequencia_atual), 'dia', 'dias')}</dd></div></dl>
        <h3>Conquistas <small class="suave">${ganhas.size}</small></h3>
        ${conquistas.length ? `<ul class="ficha-conquistas">${conquistas.map(c => `<li class="rar-${c.raridade}" title="${esc(c.nome)}"><span class="selo-desenho">${desenhoConquista({ ...c, ganhou: true })}</span><small>${esc(c.nome)}</small></li>`).join('')}</ul>` : '<p class="suave">Nenhuma ainda.</p>'}` : `<p class="suave">${meu ? 'O seu resumo aparece aqui depois do primeiro envio.' : 'Esta pessoa ainda não enviou um resumo.'}</p>`}
    </div>`;
  },
  // O meu resumo, montado aqui mesmo (igual ao que os outros veem).
  minhaFicha() {
    const r = this.meuResumo();
    return this.ficha({ apelido: Conta.perfil.apelido, avatar: Conta.perfil.avatar, resumo: { curso_atual: r.curso, xp_total: r.xpTotal, xp_semana: r.xpSemana, sequencia_atual: r.sequencia, sequencia_maxima: r.sequenciaMax, conquistas: r.conquistas, nivel: r.nivel, titulo: r.titulo } }, { meu: true });
  },
  async abrirPerfil(id) {
    if (id === Nuvem.usuarioId()) { UI.comunidade = 'perfil'; return desenhar(); }
    const d = Interface.janela('<p class="suave">Carregando…</p>', { classe: 'larga' });
    const r = await Nuvem.perfilDe(id);
    if (!d.open) return;
    if (!r.ok || !r.dados) { d.innerHTML = `<p>${esc(r.erro || 'Este perfil não está público.')}</p><div class="acoes fim"><button class="botao" data-acao="fecharJanela">Fechar</button></div>`; return; }
    d.innerHTML = `${this.ficha(r.dados)}<p class="miudo">Perfil público. Só aparecem o apelido, o avatar e este resumo.</p>
      <div class="acoes fim"><button class="botao" data-acao="denunciarPerfil" data-id="${esc(id)}">${icone('alerta')}Denunciar</button><button class="botao principal" data-acao="fecharJanela">Fechar</button></div>`;
    d.dataset.apelido = r.dados.apelido;
  },
};

function telaComunidade() {
  if (!Comunidade.visivel()) return `<div class="titulo-tela"><div><h1>Comunidade</h1></div></div><section class="cartao hist-vazio">${icone('cadeado')}<h2>Entre na sua conta</h2><p class="suave">A Comunidade aparece para quem tem conta. Entre em Ajustes > Conta.</p><a class="botao principal" href="#/ajustes">Ir para Ajustes</a></section>`;
  const aba = UI.comunidade || 'rank', p = Conta.perfil;
  const abas = `<div class="grupo" role="group" aria-label="Comunidade">${[['rank', 'Rank da semana'], ['perfil', 'Meu perfil'], ['pessoas', 'Pessoas']].map(([id, n]) => `<button data-acao="abaComunidade" data-id="${id}" aria-pressed="${aba === id}">${n}</button>`).join('')}</div>`;
  const fora = Nuvem.indisponivel ? `<p class="recado">${icone('alerta')}<span>Nuvem indisponível agora. Mostrando o que já estava carregado.</span></p>` : '';
  let corpo = '';
  if (aba === 'perfil') {
    corpo = `<section class="cartao">${Comunidade.minhaFicha()}
      <div class="acoes"><button class="botao" data-acao="mudarApelido">${icone('lapis')}Mudar apelido e avatar</button></div></section>
      <section class="cartao"><h2>Quem vê o meu perfil</h2>
        <label class="liga"><span>Perfil público<small>Pessoas com conta podem ver o seu apelido, avatar e este resumo. Nunca o e-mail, anotações, diário, memória, histórico nem horas.</small></span><input type="checkbox" role="switch" data-acao="perfilPublico" ${p.publico ? 'checked' : ''}></label>
        <label class="liga"><span>Participar do rank<small>${p.publico ? 'Você aparece no rank da semana (XP e constância).' : 'Precisa do perfil público ligado.'}</small></span><input type="checkbox" role="switch" data-acao="participarRank" ${p.participa_rank && p.publico ? 'checked' : ''} ${p.publico ? '' : 'disabled'}></label>
        <p class="miudo">O resumo é enviado de tempos em tempos só com o perfil público ligado.</p></section>`;
  } else if (aba === 'pessoas') {
    const c = Comunidade.cache.pessoas, lista = (c?.dados || []).filter(x => x.id !== Nuvem.usuarioId());
    corpo = !c ? '<p class="suave">Carregando…</p>' : lista.length
      ? `<ul class="pessoas">${lista.map(x => `<li><button class="pessoa" data-acao="verPerfil" data-id="${esc(x.id)}">${avatar(x.avatar)}<strong>${esc(x.apelido)}</strong></button></li>`).join('')}</ul>`
      : `<section class="cartao hist-vazio">${icone('coracao')}<h2>Ainda não tem ninguém por aqui</h2><p class="suave">Quando outras pessoas ligarem o perfil público, elas aparecem aqui. Chame um amigo para estudar junto!</p></section>`;
  } else {
    const tipo = UI.rankTipo || 'xp', c = Comunidade.cache[`rank-${tipo}`], lista = c?.dados || [], eu = lista.find(x => x.sou_eu), top = lista.filter(x => x.posicao <= 20);
    const valor = x => tipo === 'xp' ? `${decimal(x.xp_semana, 0)} XP` : `${plural(x.dias_semana, 'dia', 'dias')} · sequência ${x.sequencia_atual}`;
    const aviso = !p.publico || !p.participa_rank ? `<p class="recado">${icone('ideia')}<span>Você não está no rank. Para entrar, ligue "Perfil público" e "Participar do rank" em <button class="link" data-acao="abaComunidade" data-id="perfil">Meu perfil</button>.</span></p>` : '';
    corpo = `<div class="grupo" role="group" aria-label="Tipo de rank">${[['xp', 'XP da semana'], ['constancia', 'Constância']].map(([id, n]) => `<button data-acao="rankTipo" data-id="${id}" aria-pressed="${tipo === id}">${n}</button>`).join('')}</div>
      <p class="suave">${tipo === 'xp' ? 'Quem mais ganhou XP estudando nesta semana.' : 'Quem estudou em mais dias nesta semana (e a sequência, no empate).'} Zera toda segunda-feira. Não existe rank de horas.</p>${aviso}
      ${!c ? '<p class="suave">Carregando…</p>' : top.length ? `<ol class="rank">${top.map(x => `<li class="${x.sou_eu ? 'sou-eu' : ''}"><span class="rank-pos">${x.posicao}</span><button class="pessoa" data-acao="verPerfil" data-id="${esc(x.id)}">${avatar(x.avatar)}<strong>${esc(x.apelido)}${x.sou_eu ? ' (você)' : ''}</strong></button><span class="rank-valor">${valor(x)}</span></li>`).join('')}</ol>
        ${eu && eu.posicao > 20 ? `<p class="rank-eu">Sua posição: <b>${eu.posicao}º</b> · ${valor(eu)}</p>` : ''}`
      : `<section class="cartao hist-vazio">${icone('trofeu')}<h2>O rank desta semana está vazio</h2><p class="suave">Ninguém entrou ainda. Ligue o seu e chame um amigo: a semana começa toda segunda.</p></section>`}
      <p class="miudo">O rank é diversão entre amigos: os números vêm de cada aparelho e o site só limita os exageros.</p>`;
  }
  return `<div class="titulo-tela"><div><h1>Comunidade</h1><p class="suave">Perfis e o rank da semana. Só aparece o que cada um escolheu mostrar.</p></div>${abas}</div>${fora}${corpo}`;
}
