/* =====================================================================
   PROJETOS: a Vitrine e "O que eu já sei fazer"
   ---------------------------------------------------------------------
   Projetos não são exercícios: aqui você registra o que concluiu, com
   nome, data, descrição e o link do GitHub. Entram aqui sozinhos os
   desafios práticos registrados. Os projetos de fase do mapa e as missões
   de Git que pedem um repositório podem ser registrados por aqui.
   "O que eu já sei fazer" vem de Catalogo.habilidades (arquivo de desafios
   de cada curso): cada habilidade acende quando um desafio ou projeto
   ligado a ela é registrado.
   "Desafios feitos": a lista dos desafios práticos concluídos, com a data
   e o botão "Ainda não fiz" (js/pratica.js). O projeto de um desafio
   desfeito some da Vitrine sem ser apagado, e volta se você fizer de novo.
   ===================================================================== */

// Títulos pelo número de desafios feitos. Nada aqui premia horas a mais.
const TITULOS_PROJETOS = [[0, 'Começando'], [1, 'Aprendiz'], [3, 'Mão na massa'], [6, 'Construção sólida'], [12, 'Referência']];

const Projetos = {
  // O que aparece (e conta): sem os projetos de desafios marcados como "Ainda não fiz". Nada é apagado.
  lista: () => Estado.dados.projetos.filter(p => !Pratica.escondido(p)),
  desafiosFeitos: () => Pratica.feitos().filter(f => f.tipo === 'desafio'),
  titulo() {
    const n = this.desafiosFeitos().length, atual = [...TITULOS_PROJETOS].reverse().find(([min]) => n >= min), prox = TITULOS_PROJETOS.find(([min]) => min > n);
    const nivel = Math.max(0, Math.min(3, TITULOS_PROJETOS.indexOf(atual) - 1));   // a cor do título sobe junto (bronze, prata, roxo, dourado)
    return { nome: atual[1], nivel, prox: prox && { nome: prox[1], faltam: prox[0] - n } };
  },
  // Ids de tudo que já foi registrado: desafios e projetos (ref).
  feitos() { return new Set([...this.desafiosFeitos().map(f => f.id), ...this.lista().map(p => p.ref).filter(Boolean)]); },
  habilidades() {
    const feitos = this.feitos();
    const lista = listaDeCursos().flatMap(c => (Catalogo.habilidades[c.id] || []).map(h => ({ ...h, curso: c, de: c.nome, base: h, sabe: h.liga.some(id => feitos.has(id)) })));
    // A mesma habilidade em dois cursos aparece uma vez, com o nome dos dois.
    return lista.filter((h, i) => {
      const primeira = lista.findIndex(x => x.base === h.base);
      if (primeira !== i) lista[primeira].de += ` e ${h.curso.nome}`;
      return primeira === i;
    });
  },
  // Sugestões para registrar: projetos de fase do mapa e missões de Git com repositório.
  sugestoes() {
    const ja = new Set(this.lista().map(p => p.ref));
    const fase = listaDeCursos().flatMap(c => (c.roadmap?.etapas || []).filter(e => e.projeto).map(e => {
      const d = (Catalogo.desafios[c.id] || []).find(x => x.id === e.projeto);
      return d && { origem: 'fase', curso: c.id, ref: d.id, nome: d.titulo, sobre: `Projeto da fase ${Progresso.faseNoMapa(c, e.modulo)}: ${e.meta}` };
    })).filter(Boolean);
    const missoes = listaDeCursos().flatMap(c => Recomendador.fixos(c).filter(e => e.vitrine).map(e => ({ origem: 'missao', curso: c.id, ref: e.id, nome: e.titulo, sobre: c.nome })));
    return [...fase, ...missoes].filter((s, i, l) => !ja.has(s.ref) && l.findIndex(x => x.ref === s.ref) === i);   // o mesmo projeto em dois cursos: uma vez
  },
  registrar({ origem, curso = '', ref = '', nome, descricao = '', link = '' }) {
    Estado.dados.projetos.push({ id: `p-${Date.now()}`, origem, curso, ref, nome, data: chaveDia(), descricao, link });
  },
  remover(id) { Estado.dados.projetos = Estado.dados.projetos.filter(p => p.id !== id); },
};

function telaProjetos() {
  const t = Projetos.titulo(), habilidades = Projetos.habilidades(), sabe = habilidades.filter(h => h.sabe).length;
  const lista = [...Projetos.lista()].reverse(), sugestoes = Projetos.sugestoes(), seq = Pratica.sequenciaSemanas();
  const origem = { desafio: 'Desafio', fase: 'Projeto de fase', missao: 'Missão de Git', livre: 'Projeto livre', chefao: 'Chefão do módulo' };
  return `<div class="titulo-tela"><div><h1>Projetos</h1><p class="suave">O que você já construiu. Fica só neste navegador; o link leva ao seu GitHub.</p></div>
      <button class="botao principal" data-acao="registrarProjeto">${icone('mais')}Registrar projeto</button></div>
    <section class="cartao projetos-titulo"><span class="selo-desenho rar-${t.nivel}">${desenhoConquista({ id: 'titulo', desenho: 'ferramenta', raridade: t.nivel, ganhou: true })}</span>
      <div><p class="suave">Seu título</p><h2>${esc(t.nome)}</h2><p class="miudo">${plural(Projetos.desafiosFeitos().length, 'desafio feito', 'desafios feitos')}${seq ? `, ${plural(seq, 'semana seguida', 'semanas seguidas')} com desafio` : ''}.${t.prox ? ` Próximo título: ${esc(t.prox.nome)}, com mais ${plural(t.prox.faltam, 'desafio', 'desafios')}.` : ''}</p></div></section>
    ${secaoCarreira()}
    <section class="cartao"><div class="titulo-secao"><h2>O que eu já sei fazer</h2><span class="suave">${sabe} de ${habilidades.length}</span></div>
      <ul class="habilidades">${habilidades.map(h => `<li class="${h.sabe ? 'sabe' : ''}">${icone(h.sabe ? 'certo' : 'cadeado')}<span>${esc(h.nome)}</span><small>${esc(h.de)}</small></li>`).join('') || '<li class="suave">As habilidades aparecem quando um curso tiver desafios.</li>'}</ul></section>
    <section><h2 class="solto">Vitrine</h2>
      ${lista.length ? `<ul class="vitrine-lista">${lista.map(p => `<li class="cartao"><div><small class="suave">${esc(origem[p.origem] || 'Projeto')} · ${dataCurta(p.data)} de ${p.data.slice(0, 4)}</small><h3>${esc(p.nome)}</h3>${p.descricao ? `<p>${esc(p.descricao)}</p>` : ''}${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">${icone('externo')}${esc(p.link.replace(/^https?:\/\//, ''))}</a>` : ''}${acoesDoProjeto(p)}</div>
        <button class="botao-icone" data-acao="removerProjeto" data-id="${esc(p.id)}" aria-label="Tirar da vitrine: ${esc(p.nome)}" data-dica="Tirar da vitrine">${icone('fechar')}</button></li>`).join('')}</ul>`
        : `<section class="cartao hist-vazio">${icone('bandeira')}<h2>Nada por aqui ainda</h2><p class="suave">Os desafios que você registrar e os projetos que concluir aparecem aqui.</p></section>`}</section>
    ${secaoDesafiosFeitos()}
    ${sugestoes.length ? `<section class="cartao"><h2>Para registrar quando terminar</h2><p class="suave">Projetos de fase do mapa e missões de Git que pedem o link do seu repositório.</p>
      <ul class="sugestoes-projeto">${sugestoes.map(s => `<li><div><strong>${esc(s.nome)}</strong><small>${esc(s.sobre)}</small></div><button class="botao pequeno" data-acao="registrarProjeto" data-id="${esc(`${s.origem}|${s.curso}|${s.ref}`)}">Registrar</button></li>`).join('')}</ul></section>` : ''}`;
}

// "Desafios feitos": cada desafio prático concluído, com o curso, a data e "Ainda não fiz". Some quando está vazia.
function secaoDesafiosFeitos() {
  const lista = Pratica.concluidos();
  if (!lista.length) return '';
  return `<section class="cartao desafios-feitos" id="desafios-feitos"><div class="titulo-secao"><h2>Desafios feitos</h2><span class="suave">${lista.length}</span></div>
    <p class="suave">Os desafios práticos que você marcou como feitos. Eles não voltam como opção. Marcou sem querer? Toque em "Ainda não fiz".</p>
    <ul class="sugestoes-projeto">${lista.map(x => `<li><div><strong>${esc(x.titulo)}</strong><small>${esc(Reuso.nomes(x.cursos))} · feito em ${esc(diaComAno(x.f.dia))}</small></div><button class="botao pequeno" data-acao="desfazerDesafio" data-id="${esc(`${x.curso.id}|${x.id}`)}">Ainda não fiz</button></li>`).join('')}</ul></section>`;
}

// Janela de registro. Vindo de uma sugestão (ou de um chefão, em "pronto"), o nome já vem preenchido.
function janelaProjeto(chave = '', pronto = null) {
  const [origem = 'livre', curso = '', ref = ''] = pronto ? [pronto.origem, pronto.curso, pronto.ref] : chave ? chave.split('|') : [], s = pronto || Projetos.sugestoes().find(x => x.ref === ref);
  const d = Interface.janela(`<h2>Registrar projeto</h2><p class="suave">Conte em 1 ou 2 frases o que você construiu. O link é opcional.</p>
    <form class="plano-form" id="form-projeto">
      <label class="campo"><span>Nome do projeto</span><input type="text" name="nome" maxlength="80" required value="${esc(s?.nome || '')}"></label>
      <label class="campo"><span>O que ele faz</span><textarea name="descricao" rows="2" maxlength="300" placeholder="Um script que…">${esc(s?.descricao || '')}</textarea></label>
      <label class="campo"><span>Link do GitHub (opcional)</span><input type="url" name="link" placeholder="https://github.com/…"></label>
      <div class="acoes fim"><button type="button" class="botao" data-acao="fecharJanela">Cancelar</button><button class="botao principal">Registrar</button></div></form>`, { classe: 'larga' });
  $('#form-projeto', d).onsubmit = e => {
    e.preventDefault();
    const f = new FormData(e.target), link = String(f.get('link') || '').trim();
    if (link && !/^https?:\/\//.test(link)) return Interface.aviso('O link precisa começar com https://', 'alerta');
    Projetos.registrar({ origem, curso, ref, nome: String(f.get('nome')).trim(), descricao: String(f.get('descricao') || '').trim(), link });
    Interface.fechar();
    mudou();
    Interface.aviso('Projeto na vitrine.', 'certo');
  };
}
