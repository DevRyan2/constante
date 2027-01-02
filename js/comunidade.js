/* =====================================================================
   COMUNIDADE: meu perfil, perfis públicos e o rank da semana
   ---------------------------------------------------------------------
   Só aparece com a nuvem configurada e login feito (com perfil criado).
   Para os outros vão só: apelido, foto ou avatar e o resumo (curso atual,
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
    for (const v of Reuso.videos()) if (v.visto >= desde) xp += XP.video[nivelParaXp(v.video) || 'minimo'];
    for (const quando of Reuso.temasFeitos()) if (quando >= desde) xp += XP.topico;
    xp += Object.entries(d.dias).filter(([dia, r]) => dia >= seg && r.fechado).length * XP.dia;
    xp += Progresso.voltasPremiadas().filter(dia => dia >= seg).length * XP.volta;
    if (apoio().xpRevisao) {
      const porDia = {};
      for (const x of Progresso.videosSalvos()) for (const dia of x.dados.rev?.feitas || []) if (dia >= seg && dia >= XP_REVISAO_DESDE) porDia[dia] = (porDia[dia] || 0) + 1;
      xp += Object.values(porDia).reduce((t, n) => t + Math.min(n, MAXIMO_REVISOES), 0) * XP.revisao;
    }
    xp += DadosIngles.dias().filter(dia => dia >= seg).reduce((t, dia) => t + DadosIngles.xpDoDia(dia), 0);   // já com o teto do dia
    xp += Planos.soma('xpEntre', seg, '9999-12-31');
    return xp + Pratica.comXP().filter(f => f.dia >= seg).reduce((t, f) => t + (XP_PRATICA[f.tipo] || 0), 0);
  },
  // completo: para o Meu perfil. Para a nuvem, as conquistas só vão se "Mostrar conquistas" estiver ligado.
  meuResumo({ completo = false } = {}) {
    const seg = inicioDaSemana(chaveDia()), s = Progresso.sequencia(), n = Progresso.nivel();
    return {
      curso: cursoDoResumo(), xpTotal: Math.round(Progresso.xp()), xpSemana: Math.round(this.xpDaSemana()),
      dias: Object.entries(Estado.dados.dias).filter(([dia, r]) => dia >= seg && r.fechado).length,
      sequencia: s.atual, sequenciaMax: Math.max(s.recorde, s.atual),
      // As insígnias vão junto, como "insignia-<curso>-<nível>" (o banco já aceita). As do Inglês só se você destacar (conquistaPublica).
      conquistas: !completo && !Perfil.eu().mostrarConquistas ? [] : [...Progresso.listaConquistas().filter(c => c.ganhou).map(c => c.id), ...Selos.ganhas().map(id => INSIGNIA_PREFIXO + id)].filter(id => /^[a-z0-9-]{1,60}$/.test(id) && (completo || conquistaPublica(id))).slice(0, 300),
      nivel: n.n, titulo: Projetos.titulo().nome,
    };
  },
  // Envia só com perfil público (é para os outros verem) e só se mudou.
  async enviarResumo({ forcar = false } = {}) {
    if (!this.visivel() || !Conta.perfil.publico) return;
    Visual.enviar();   // moldura e título (só se mudaram)
    Perfil.enviarExtra();   // projeto novo na vitrine, por exemplo (só envia se mudou)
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

  // Abre a página pública da pessoa (js/perfil.js).
  abrirPerfil(apelido) { location.hash = `#/u/${encodeURIComponent(apelido)}`; },
};

// Uma linha do rank. A mesma função desenha a prévia de Personalizar perfil (js/visual.js), para ficar igual.
const linhaDoRank = (x, valor) => `<li class="${x.sou_eu ? 'sou-eu' : ''}"><span class="rank-pos">${x.posicao}</span><button class="pessoa" data-acao="verPerfil" data-id="${esc(x.apelido)}">${bolinha(x, 'pequena')}<strong>${desenharNome(x)}${x.sou_eu ? ' (você)' : ''}${Visual.tituloHtml(x.titulo_id)}</strong></button><span class="rank-valor"><span title="${esc(Fogo.estagio(x.sequencia_atual).nome)}">${fogo({ dias: x.sequencia_atual })}</span>${valor}</span></li>`;

function telaComunidade() {
  if (!Comunidade.visivel()) return `<div class="titulo-tela"><div><h1>Comunidade</h1></div></div><section class="cartao hist-vazio">${icone('cadeado')}<h2>Entre na sua conta</h2><p class="suave">A Comunidade aparece para quem tem conta. É grátis e opcional.</p><a class="botao principal" href="#/ajustes/conta">Entrar</a></section>`;
  const aba = UI.comunidade || 'rank', p = Conta.perfil;
  const abas = `<div class="grupo" role="group" aria-label="Comunidade">${[['rank', 'Rank da semana'], ['perfil', 'Meu perfil'], ['pessoas', 'Pessoas']].map(([id, n]) => `<button data-acao="abaComunidade" data-id="${id}" aria-pressed="${aba === id}">${n}</button>`).join('')}</div>`;
  const fora = Nuvem.indisponivel ? `<p class="recado">${icone('alerta')}<span>Nuvem indisponível agora. Mostrando o que já estava carregado.</span></p>` : '';
  let corpo = '';
  if (aba === 'perfil') {
    corpo = `<section class="cartao">${Perfil.ficha({ ...Perfil.minhaFicha(), conquistas: Perfil.eu().mostrarConquistas ? Perfil.minhaFicha().conquistas.filter(conquistaPublica) : null, ...(Perfil.eu().mostrarProjetos ? {} : { projetos: null }) })}
      <div class="acoes ficha-acoes"><button class="botao" data-acao="editarPerfil">${icone('lapis')}Editar perfil</button>${p.publico ? `<button class="botao" data-acao="copiarLinkPerfil">${icone('link')}Copiar link do meu perfil</button>` : ''}</div></section>
      <section class="cartao"><h2>Quem vê o meu perfil</h2>
        <label class="liga"><span>Perfil público<small>Qualquer pessoa com o link vê esta ficha, mesmo sem conta. Nunca o e-mail, anotações, diário, memória, histórico nem horas.</small></span><input type="checkbox" role="switch" data-acao="perfilPublico" ${p.publico ? 'checked' : ''}></label>
        <label class="liga"><span>Participar do rank<small>${p.publico ? 'Você aparece no rank da semana (XP e constância).' : 'Precisa do perfil público ligado.'}</small></span><input type="checkbox" role="switch" data-acao="participarRank" ${p.participa_rank && p.publico ? 'checked' : ''} ${p.publico ? '' : 'disabled'}></label>
        <p class="miudo">O resumo é enviado de tempos em tempos só com o perfil público ligado.</p></section>`;
  } else if (aba === 'pessoas') {
    const c = Comunidade.cache.pessoas, lista = (c?.dados || []).filter(x => x.id !== Nuvem.usuarioId());
    corpo = !c ? '<p class="suave">Carregando…</p>' : lista.length
      ? `<ul class="pessoas">${lista.map(x => `<li><button class="pessoa" data-acao="verPerfil" data-id="${esc(x.apelido)}">${bolinha(x, 'pequena')}<strong>${desenharNome(x)}</strong></button></li>`).join('')}</ul>`
      : `<section class="cartao hist-vazio">${icone('coracao')}<h2>Ainda não tem ninguém por aqui</h2><p class="suave">Quando outras pessoas ligarem o perfil público, elas aparecem aqui. Chame um amigo para estudar junto!</p></section>`;
  } else {
    const tipo = UI.rankTipo || 'xp', c = Comunidade.cache[`rank-${tipo}`], lista = c?.dados || [], eu = lista.find(x => x.sou_eu), top = lista.filter(x => x.posicao <= 20);
    const valor = x => tipo === 'xp' ? `${decimal(x.xp_semana, 0)} XP` : `${plural(x.dias_semana, 'dia', 'dias')} · sequência ${x.sequencia_atual}`;
    const aviso = !p.publico || !p.participa_rank ? `<p class="recado">${icone('ideia')}<span>Você não está no rank. Para entrar, ligue "Perfil público" e "Participar do rank" em <button class="link" data-acao="abaComunidade" data-id="perfil">Meu perfil</button>.</span></p>` : '';
    corpo = `<div class="grupo" role="group" aria-label="Tipo de rank">${[['xp', 'XP da semana'], ['constancia', 'Constância']].map(([id, n]) => `<button data-acao="rankTipo" data-id="${id}" aria-pressed="${tipo === id}">${n}</button>`).join('')}</div>
      <p class="suave">${tipo === 'xp' ? 'Quem mais ganhou XP estudando nesta semana.' : 'Quem estudou em mais dias nesta semana (e a sequência, no empate).'} Zera toda segunda-feira. Não existe rank de horas.</p>${aviso}
      ${!c ? '<p class="suave">Carregando…</p>' : top.length ? `<ol class="rank">${top.map(x => linhaDoRank(x, valor(x))).join('')}</ol>
        ${eu && eu.posicao > 20 ? `<p class="rank-eu">Sua posição: <b>${eu.posicao}º</b> · ${valor(eu)}</p>` : ''}`
      : `<section class="cartao hist-vazio">${icone('trofeu')}<h2>O rank desta semana está vazio</h2><p class="suave">Ninguém entrou ainda. Ligue o seu e chame um amigo: a semana começa toda segunda.</p></section>`}
      <p class="miudo">O rank é diversão entre amigos: os números vêm de cada aparelho e o site só limita os exageros.</p>`;
  }
  return `<div class="titulo-tela"><div><h1>Comunidade</h1><p class="suave">Perfis e o rank da semana. Só aparece o que cada um escolheu mostrar.</p></div>${abas}</div>${fora}${corpo}`;
}
