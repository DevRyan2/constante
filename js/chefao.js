/* =====================================================================
   CHEFÃO DO MÓDULO: um desafio final, maior e opcional
   ---------------------------------------------------------------------
   Aparece quando todos os vídeos do módulo estão assistidos. O conteúdo
   fica em cursos/chefoes.js. Ele não bloqueia nada, não conta na prática
   obrigatória (exercício a cada 5, desafio a cada 12) e não dá XP.

   O site não corrige: você marca cada critério e, com todos marcados,
   toca em "Fiz". Ganha a conquista lendária e o título do módulo. Dá para
   refazer quando quiser, sem perder nada.

   Estado.dados.chefoes['curso|modulo']:
     crit    -> { '0': true } os critérios marcados agora
     vencido -> quando foi vencido pela primeira vez (nunca sai)
     vezes   -> quantas vezes você já venceu
     onde    -> 'curso|modulo', se a primeira vitória foi pelo outro curso que tem este chefão
   ===================================================================== */

const Chefao = {
  // O chefão de um módulo: { curso, modulo, chave, x }. Sem vídeos ou sem conteúdo, null.
  de(curso, m) {
    const x = curso && m && contaVideos(m) && Catalogo.chefoes[curso.id]?.[m.id];
    return x ? { curso, modulo: m, chave: `${curso.id}|${m.id}`, x } : null;
  },
  lista() { return listaDeCursos().flatMap(c => c.modulos.map(m => this.de(c, m))).filter(Boolean); },
  porChave(chave) { const l = this.lista(); return l.find(c => c.chave === chave) || l.find(c => Reuso.chaveChefao(c.chave) === chave) || null; },   // a chave salva também serve
  // O mesmo chefão em dois cursos tem um registro só (js/reuso.js).
  ver: chave => Estado.dados.chefoes[Reuso.chaveChefao(chave)] || { crit: {}, vencido: 0, vezes: 0 },
  // Depois de vencido, continua aberto, mesmo se você desmarcar um vídeo.
  liberado(c) { return Boolean(this.ver(c.chave).vencido) || c.modulo.conta.every(v => Progresso.visto(c.curso, v)); },
  vencido(c) { return Boolean(this.ver(c.chave).vencido); },
  marcados(c) { const { crit } = this.ver(c.chave); return c.x.criterios.filter((_, i) => crit[i]).length; },
  pronto(c) { return this.marcados(c) === c.x.criterios.length; },
  esperando() { return this.lista().filter(c => this.liberado(c) && !this.vencido(c)); },

  marcar(c, i) {
    const d = Estado.dados.chefoes[Reuso.chaveChefao(c.chave)] ??= { crit: {}, vencido: 0, vezes: 0 };
    if (!this.liberado(c) || !c.x.criterios[i]) return;
    if (d.crit[i]) delete d.crit[i]; else d.crit[i] = true;
    Estado.salvar();
  },
  vencer(c) {
    if (!this.liberado(c) || !this.pronto(c)) return false;
    const chave = Reuso.chaveChefao(c.chave), d = Estado.dados.chefoes[chave];
    if (!d.vencido && c.curso.fonte && chave !== c.chave) d.onde = c.chave;   // foi pelo outro curso
    d.vencido ||= Date.now();
    d.vezes++;
    d.crit = {};
    mudou();
    return true;
  },

  conquistas(c) {
    // O mesmo chefão em dois cursos (js/reuso.js) é uma conquista só: vale vencer em qualquer um.
    const lista = this.lista(), unicos = lista.filter((k, i) => lista.findIndex(x => x.x.id === k.x.id) === i);
    return unicos.map(k => c(`chefao-${k.x.id}`, 'Chefões', k.x.conquista, 'coroa', lista.some(x => x.x.id === k.x.id && this.vencido(x)) ? 1 : 0, 1, '', 3, { texto: `Vencer o chefão do módulo ${k.modulo.nome}`, desenho: k.x.desenho }));
  },
  limpar(d) {
    const certo = {};
    for (const [chave, x] of Object.entries(d)) {
      if (!/^[a-z0-9-]+\|[a-z0-9-]+$/.test(chave) || !x || typeof x !== 'object') continue;
      const n = v => Math.max(0, Math.floor(Number(v)) || 0);
      certo[chave] = { crit: Object.fromEntries(Object.entries(x.crit || {}).filter(([i, v]) => /^\d{1,2}$/.test(i) && v === true)), vencido: n(x.vencido), vezes: n(x.vezes), ...(/^[a-z0-9-]+\|[a-z0-9-]+$/.test(x.onde) ? { onde: x.onde } : {}) };
    }
    return certo;
  },
};

/* ---------- avisos discretos ---------- */

// Na tela Hoje: uma linha, só enquanto há um chefão liberado e não vencido neste curso.
function linhaChefao(curso) {
  const c = Chefao.esperando().find(k => k.curso === curso);
  if (!c) return '';
  const n = Chefao.marcados(c);
  return `<button class="linha-hoje" data-acao="abrirChefao" data-id="${esc(c.chave)}">${icone('trofeu')}<span>${n ? `Chefão de ${esc(c.modulo.nome)}: ${n} de ${c.x.criterios.length} critérios` : `Chefão liberado: ${esc(c.modulo.nome)}`}</span>${icone('seta')}</button>`;
}
// Dentro do módulo, no mapa e nas aulas.
function cartaoChefao(curso, m) {
  const c = Chefao.de(curso, m);
  if (!c) return '';
  const livre = Chefao.liberado(c), venceu = Chefao.vencido(c), faltam = m.conta.filter(v => !Progresso.visto(curso, v)).length;
  return `<div class="chefao-modulo ${venceu ? 'vencido' : livre ? 'livre' : ''}"><span class="funcao-icone">${icone(venceu ? 'trofeu' : livre ? 'bandeira' : 'cadeado')}</span>
    <div><strong>Chefão do módulo: ${esc(c.x.titulo)}</strong><small>${venceu ? `Chefão vencido em ${dataCurta(chaveDia(new Date(Chefao.ver(c.chave).vencido)))}` : livre ? 'Liberado. É opcional: faça quando quiser.' : `Opcional. Abre quando você terminar os vídeos (${faltam === 1 ? 'falta 1' : `faltam ${faltam}`}).`}</small></div>
    ${livre ? `<button class="botao pequeno" data-acao="abrirChefao" data-id="${esc(c.chave)}">${venceu ? 'Ver de novo' : 'Abrir'}</button>` : ''}</div>`;
}
// O selo pequeno no cartão do mapa.
const seloChefao = (curso, m) => { const c = Chefao.de(curso, m); return c && Chefao.vencido(c) ? `<small class="chefao-selo">${icone('trofeu')}Chefão vencido</small>` : c && Chefao.liberado(c) ? `<small class="chefao-selo">${icone('bandeira')}Chefão liberado</small>` : ''; };

/* ---------- a janela ---------- */

function peChefao(c) {
  const n = Chefao.marcados(c), total = c.x.criterios.length, falta = total - n;
  return `<p class="miudo">${falta ? `${n} de ${total} critérios. ${falta === 1 ? 'Falta 1' : `Faltam ${falta}`} para liberar o "Fiz".` : 'Tudo conferido por você. Pode marcar!'}</p>
    <button class="botao principal" data-acao="vencerChefao" data-id="${esc(c.chave)}" ${falta ? 'disabled' : ''}>${icone('certo')}Fiz</button>`;
}
function janelaChefao(chave) {
  const c = Chefao.porChave(chave);
  if (!c || !Chefao.liberado(c)) return;
  const { x, curso } = c, d = Chefao.ver(chave), dica = (i, nome) => { const k = `chefao-${x.id}-dica-${i}`; return `<details class="revelar" data-chave="${k}" ${UI.aberto(k)}><summary>${icone('ideia')}${nome}${icone('abrir', 'giro')}</summary><div><p>${esc(x.dicas[i])}</p></div></details>`; };
  const treino = x.aquecimento.map(id => Pratica.desafio(curso, id)).filter(t => t && !Recomendador.bloqueio(curso, t)), feitos = Projetos.feitos();
  Interface.janela(`<div class="chefao"><p class="suave">Chefão do módulo ${esc(c.modulo.nome)} · opcional</p><h2>${esc(x.titulo)}</h2>
    <p>${esc(x.resumo)}</p>
    <div class="etiquetas"><span class="etiqueta">${icone('relogio')}${esc(x.tempo)}</span>${d.vezes ? `<span class="etiqueta">Vencido ${d.vezes === 1 ? '1 vez' : `${d.vezes} vezes`}</span>` : ''}</div>
    <p class="miudo">Junta: ${x.junta.map(esc).join(', ')}.</p>
    <h3>O que construir</h3><ol class="passos-desafio">${x.partes.map(p => `<li>${esc(p)}</li>`).join('')}</ol>
    ${treino.length ? `<h3>Para aquecer, se quiser</h3><ul class="chefao-treino">${treino.map(t => `<li><button class="link" data-acao="treinoChefao" data-id="${esc(`${curso.id}|${t.id}`)}">${icone(feitos.has(t.id) ? 'certo' : 'ferramenta', 'ic-linha')}${esc(t.titulo)}</button> <small class="suave">${esc(t.tempo)}</small></li>`).join('')}</ul>` : ''}
    ${dica(0, 'Dica 1: por onde começar')}${dica(1, 'Dica 2: um caminho possível')}
    <div class="caso conferir"><h3>Critérios de pronto</h3><p class="miudo">O site não corrige. Teste, confira e marque você.</p>
      <ul class="criterios">${x.criterios.map((t, i) => `<li><label><input type="checkbox" data-mudou="criterioChefao" data-id="${esc(`${chave}|${i}`)}" ${d.crit[i] ? 'checked' : ''}><span>${esc(t)}</span></label></li>`).join('')}</ul></div>
    <div class="chefao-pe" data-chefao-pe>${peChefao(c)}</div>
    <p class="miudo">Depois, registre em Projetos. Sugestão: "${esc(x.registrar)}" <button class="link" data-acao="registrarChefao" data-id="${esc(chave)}">Registrar agora</button></p></div>`, { classe: 'larga', aoFechar: desenhar });
}

const AcoesDoChefao = {
  abrirChefao(chave) { janelaChefao(chave); },
  treinoChefao(id) { const [c, d] = id.split('|'); Interface.fechar(); abrirDesafioPratico(Catalogo.cursos[c], d); },
  vencerChefao(chave) {
    const c = Chefao.porChave(chave), primeira = c && !Chefao.vencido(c);
    if (!c || !Chefao.pronto(c)) return;
    Interface.fechar();
    if (Chefao.vencer(c)) Interface.aviso(primeira ? 'Chefão vencido! Que tal registrar em Projetos?' : 'Feito de novo. Cada vez fica melhor.', 'certo', { tempo: 9000, acoes: [{ texto: 'Registrar', fazer: () => this.registrarChefao(chave) }] });
  },
  registrarChefao(chave) {
    const c = Chefao.porChave(chave);
    if (!c) return;
    Interface.fechar();
    janelaProjeto('', { origem: 'chefao', curso: c.curso.id, ref: `chefao-${c.x.id}`, nome: c.x.titulo, descricao: c.x.registrar });
  },
};
