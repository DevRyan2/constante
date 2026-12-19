/* =====================================================================
   MODO DONO (só neste navegador)
   ---------------------------------------------------------------------
   O site não tem servidor: o que alguém muda fica só no navegador dessa
   pessoa. Quem muda o site para todos é o dono, editando os arquivos e
   enviando ao GitHub.

   O modo dono só ESCONDE dos outros o que é configuração do conteúdo
   (peso, duração e link de cada aula, "Editar pesos", tópicos do mapa,
   dificuldade, detalhes técnicos). Não é segurança de verdade: qualquer
   pessoa que souber o jeito pode ligar, e ninguém ganha poder sobre os
   dados de outra pessoa.

   Ligar e desligar: abrir o endereço #/dono, ou tocar 7 vezes seguidas
   no nome "Constante" do menu. Fica guardado só neste navegador
   (localStorage 'constante:dono'), fora dos dados de estudo e do backup.
   ===================================================================== */

const CHAVE_DONO = 'constante:dono';
const NOME_IMPORTANCIA_ARQUIVO = { alto: 'alta', medio: 'média', minimo: 'mínima' };

const Dono = {
  // Com a nuvem configurada, dono é quem está na tabela "donos" (verificado pelo banco).
  // O interruptor local (#/dono, 7 toques) só vale quando NÃO há nuvem configurada.
  ligado() {
    if (typeof Nuvem === 'object' && Nuvem.configurada()) return Nuvem.logado() && Nuvem.dono;
    return this.local();
  },
  local() { try { return localStorage.getItem(CHAVE_DONO) === '1'; } catch { return false; } },
  porNuvem: () => typeof Nuvem === 'object' && Nuvem.configurada(),
  ligar(sim) {
    try { if (sim) localStorage.setItem(CHAVE_DONO, '1'); else localStorage.removeItem(CHAVE_DONO); } catch { /* navegador sem armazenamento */ }
  },
  // 7 toques no nome do site em poucos segundos ligam ou desligam.
  toques: [],
  tocouNaMarca() {
    if (this.porNuvem()) return;   // com nuvem, o dono vem do banco
    const agora = Date.now();
    this.toques = [...this.toques.filter(t => agora - t < 4000), agora];
    if (this.toques.length < 7) return;
    this.toques = [];
    this.ligar(!this.ligado());
    Interface.aviso(this.ligado() ? 'Modo dono ligado neste navegador.' : 'Modo dono desligado.', 'certo');
    desenhar();
  },

  // O que o dono mudou nos cursos, pela tela: pesos, duração e link de cada aula.
  alteracoes() {
    return listaDeCursos().map(c => {
      const f = Estado.curso(c.id), itens = c.modulos.flatMap(m => m.conta), linhas = [];
      for (const [id, novo] of Object.entries(f.pesos || {})) {
        const x = itens.find(i => i.id === id);
        if (x && novo !== x.peso) linhas.push({ tipo: 'peso', id, nome: x.titulo || x.nome || id, antes: x.peso, depois: novo });
      }
      for (const [id, novo] of Object.entries(f.pesosModulos || {})) {
        const m = c.modulos.find(x => x.id === id);
        if (m && novo !== m.peso) linhas.push({ tipo: 'pesoModulo', id, nome: m.nome, antes: m.peso, depois: novo });
      }
      for (const v of c.videos.filter(x => x.dono === c.id && !x.origem)) {
        const d = Estado.verVideo(v), mudou = [];
        if (d.duracao && d.duracao !== (v.duracao || '')) { linhas.push({ tipo: 'duracao', id: v.id, nome: v.titulo, antes: v.duracao || 'PENDENTE', depois: d.duracao }); mudou.push('duracao'); }
        const original = v.youtube ? `https://www.youtube.com/watch?v=${v.youtube}` : '';
        if (d.link && d.link !== original) { linhas.push({ tipo: 'link', id: v.id, nome: v.titulo, antes: original || '(sem link)', depois: d.link }); mudou.push('link'); }
        if (mudou.length) {
          const idNovo = (d.link || '').match(/(?:v=|youtu\.be\/)([\w-]{11})/)?.[1] || v.youtube || 'PENDENTE';
          const topicos = (v.topicos || []).filter(t => !/^aula-\d+$/.test(t)).join(', ');
          linhas.push({ tipo: 'linha', id: v.id, nome: v.titulo, depois: [v.titulo, idNovo, d.duracao || v.duracao || 'PENDENTE', NOME_IMPORTANCIA_ARQUIVO[v.nivel] || 'média', topicos].filter((x, i) => i < 4 || x).join(' | ') });
        }
      }
      return { curso: c, linhas };
    }).filter(x => x.linhas.length);
  },
  // Baixa um resumo das mudanças (texto), para o dono passar para os arquivos dos cursos.
  exportar() {
    const lista = this.alteracoes();
    if (!lista.length) return Interface.aviso('Nenhuma alteração nos cursos para exportar.', '');
    const nomes = { peso: 'Peso da aula ou tópico (%)', pesoModulo: 'Peso do módulo (%)', duracao: 'Duração', link: 'Link' };
    const partes = [`# Alterações dos cursos (${chaveDia()})`, '',
      'Feitas pela tela, neste navegador. Para valer para todos: passe para os arquivos dos cursos, rode `python ferramentas/subir-versao.py` e envie ao GitHub.',
      '- Duração e link: nos cursos em lista de texto (como `cursos/git.js`), troque a linha do vídeo pela "Linha nova". No curso de IA (`cursos/ia/curso.js`), mude só o campo daquele vídeo.',
      '- Pesos: os pesos dos arquivos saem da importância de cada aula. Para manter um peso exato, use `Ajustes > Avançado > Editar pesos` de novo depois de publicar, ou ajuste a importância da linha.', ''];
    for (const { curso, linhas } of lista) {
      partes.push(`## ${curso.nome} (id: ${curso.id})`, '');
      for (const l of linhas.filter(x => x.tipo !== 'linha')) partes.push(`- **${nomes[l.tipo]}** · ${l.nome} (\`${l.id}\`): ${l.antes} → ${l.depois}`);
      const novas = linhas.filter(x => x.tipo === 'linha');
      if (novas.length) partes.push('', 'Linha nova (formato `título | id | duração | importância | tópicos`):', '', '```', ...novas.map(l => l.depois), '```');
      partes.push('');
    }
    partes.push('## Os mesmos dados, para conferir', '', '```json', JSON.stringify(lista.map(({ curso, linhas }) => ({ curso: curso.id, linhas })), null, 2), '```', '');
    baixarTexto(partes.join('\n'), `alteracoes-dos-cursos-${chaveDia()}.md`, 'text/markdown');
    Interface.aviso('Resumo das alterações baixado.', 'certo');
  },
};

// Página #/dono: liga ou desliga, explicando o que é (e o que não é).
function telaDono() {
  if (Dono.porNuvem()) return telaDonoNuvem();
  const on = Dono.ligado();
  return `<div class="titulo-tela"><div><h1>Modo dono</h1><p class="suave">Mostra, só neste navegador, as ferramentas para configurar os cursos.</p></div></div>
    <section class="cartao dono"><p>${on ? 'O modo dono está <b>ligado</b> neste navegador.' : 'O modo dono está <b>desligado</b> neste navegador.'}</p>
      <p class="miudo">${TEXTO_HONESTO_DONO}</p>
      <div class="acoes"><button class="botao ${on ? '' : 'principal'}" data-acao="alternarDono">${on ? 'Desligar' : 'Ligar o modo dono'}</button><a class="botao" href="#/ajustes">Ir para Ajustes</a></div></section>`;
}
const TEXTO_HONESTO_DONO = 'Isso só esconde ou mostra menus. Não é uma senha nem segurança de verdade, e não dá poder sobre os dados de outras pessoas: o que cada um estuda fica no navegador de cada um.';

// Ajustes > Dono (só aparece com o modo ligado).
function cartaoDono() {
  if (!Dono.ligado()) return '';
  const n = Dono.alteracoes().reduce((t, x) => t + x.linhas.filter(l => l.tipo !== 'linha').length, 0);
  return `<section class="cartao dono"><h2>Dono</h2>
    <p class="miudo">${Dono.porNuvem() ? 'Você é dono porque a sua conta está na tabela donos do banco. As suas edições pelo lápis valem para todos.' : TEXTO_HONESTO_DONO}</p>
    <p>${n ? `Você mudou ${plural(n, 'coisa', 'coisas')} nos cursos pela tela (peso, duração ou link). Isso vale só neste navegador.` : 'Nenhuma alteração nos cursos feita pela tela.'}</p>
    <div class="acoes"><button class="botao principal" data-acao="exportarAlteracoes" ${n ? '' : 'disabled'}>${icone('baixar')}Exportar alterações dos cursos</button>${Dono.porNuvem() ? '<a class="botao" href="#/dono">Abrir a tela Dono</a>' : '<button class="botao" data-acao="alternarDono">Desligar o modo dono</button>'}</div>
    <p class="miudo">O arquivo é um resumo do que mudou, com as linhas novas prontas para colar nos arquivos dos cursos. Depois rode <code>python ferramentas/subir-versao.py</code> e envie ao GitHub: aí vale para todos.</p></section>`;
}

/* ---------- tela Dono com a nuvem (só para quem está na tabela donos) ---------- */
const DonoNuvem = {
  dados: null,   // { denuncias, perfis: { id: perfil }, ocultos }
  async carregar() {
    const [d, h, o] = await Promise.all([Nuvem.denuncias(), Nuvem.pedir(Nuvem.rest('perfis_extra', 'select=id&foto_oculta=eq.true&limit=100')), Nuvem.pedir(Nuvem.rest('perfis', 'select=id,apelido,avatar,publico,oculto&oculto=eq.true&order=apelido.asc&limit=200'))]);
    if (!d.ok) { this.dados = { erro: d.erro }; return desenhar(); }
    const ids = [...new Set([...d.dados.map(x => x.alvo), ...(h.ok ? h.dados : []).map(x => x.id)])], p = await Nuvem.perfisPorIds(ids), todos = [...ids, ...(o.ok ? o.dados : []).map(x => x.id)], [f, v] = await Promise.all([Nuvem.fotosPorIds(todos), Nuvem.visuaisPorIds(todos)]);
    this.dados = { denuncias: d.dados, perfis: Object.fromEntries((p.dados || []).map(x => [x.id, x])), ocultos: o.ok ? o.dados : [],
      fotos: Object.fromEntries((f.ok ? f.dados : []).map(x => [x.id, x])), temFotos: f.ok,   // sem a migração, os botões da foto não aparecem
      visuais: Object.fromEntries((v.ok ? v.dados : []).map(x => [x.id, x])) };
    if (rota().aba === 'dono') desenhar();
  },
  async ocultar(id, sim) {
    const r = await Nuvem.marcarOculto(id, sim);
    Interface.aviso(r.ok ? (sim ? 'Perfil escondido.' : 'Perfil visível de novo.') : r.erro, r.ok ? 'certo' : 'alerta');
    await this.carregar();
  },
  // Só a foto: o perfil continua, com as iniciais no lugar dela.
  async ocultarFoto(id, sim) {
    const r = await Nuvem.marcarFotoOculta(id, sim);
    Interface.aviso(r.ok ? (sim ? 'Foto escondida. No lugar dela aparecem as iniciais.' : 'Foto visível de novo.') : Nuvem.faltaMigracao(r) ? 'Falta rodar nuvem/migracao-perfil.sql no Supabase.' : r.erro, r.ok ? 'certo' : 'alerta');
    await this.carregar();
  },
  // O visual (moldura e título; com nuvem/migracao-visual-2.sql, também fonte, cor, tags e insígnias destacadas) volta ao padrão. A pessoa pode escolher outros depois.
  async restaurarVisual(id) {
    const r = await Nuvem.restaurarVisual(id);
    Interface.aviso(r.ok ? 'O visual voltou ao padrão.' : Nuvem.faltaMigracao(r) ? 'Falta rodar nuvem/migracao-visual.sql no Supabase.' : r.erro, r.ok ? 'certo' : 'alerta');
    await this.carregar();
  },
  // Pela página pública (#/u/APELIDO).
  async esconderPorApelido(oque, apelido) {
    const visual = oque === 'visual';
    if (!await Interface.confirmar(visual ? `Voltar a moldura e o título de ${apelido} ao padrão?` : oque === 'foto' ? `Esconder a foto de ${apelido}?` : `Esconder o perfil de ${apelido}?`, visual ? 'O resto do perfil continua igual. A pessoa pode escolher outros depois.' : 'Nada é apagado. Dá para voltar atrás na tela Dono.', visual ? 'Voltar ao padrão' : 'Esconder')) return;
    const id = await Nuvem.idDoApelido(apelido);
    if (!id) return Interface.aviso('Não achei este perfil.', 'alerta');
    await (visual ? this.restaurarVisual(id) : oque === 'foto' ? this.ocultarFoto(id, true) : this.ocultar(id, true));
    Perfil.publicos = {}; Comunidade.cache = {};
    desenhar();
  },
  async resolver(id) {
    const r = await Nuvem.apagarDenuncia(id);
    if (!r.ok) Interface.aviso(r.erro, 'alerta');
    await this.carregar();
  },
};
function telaDonoNuvem() {
  if (!Nuvem.logado() || !Nuvem.dono) return `<div class="titulo-tela"><div><h1>Dono</h1></div></div><section class="cartao hist-vazio">${icone('cadeado')}<h2>Só para o dono do site</h2><p class="suave">Com a nuvem ligada, o dono é quem está na tabela "donos" do banco. Veja nuvem/PASSO-A-PASSO.md.</p></section>`;
  const d = DonoNuvem.dados;
  if (!d) { DonoNuvem.carregar(); return `<div class="titulo-tela"><div><h1>Dono</h1></div></div><p class="suave">Carregando…</p>`; }
  const linhaPerfil = (p, extra = '') => p ? `<span class="pessoa">${bolinha({ ...p, foto: d.fotos?.[p.id]?.foto, moldura_id: d.visuais?.[p.id]?.moldura_id }, 'pequena')}<strong>${desenharNome(p)}${Visual.tituloHtml(d.visuais?.[p.id]?.titulo_id)}</strong></span>${extra}${d.fotos?.[p.id]?.foto_oculta ? ' <span class="etiqueta">foto escondida</span>' : ''}` : '<span class="suave">(perfil apagado)</span>';
  const botaoVisual = p => { const v = d.visuais?.[p?.id]; return v && temVisual(v) ? `<button class="botao pequeno" data-acao="restaurarVisual" data-id="${esc(p.id)}">Voltar o visual ao padrão</button>` : ''; };
  const botaoFoto = p => { const f = p && d.fotos?.[p.id]; return botaoVisual(p) + (f && (f.foto || f.foto_oculta) ? `<button class="botao pequeno" data-acao="ocultarFoto" data-id="${esc(p.id)}|${f.foto_oculta ? '0' : '1'}">${f.foto_oculta ? 'Mostrar foto' : 'Esconder só a foto'}</button>` : ''); };
  const soFoto = Object.values(d.perfis || {}).filter(p => d.fotos?.[p.id]?.foto_oculta && !p.oculto && !d.denuncias.some(x => x.alvo === p.id));
  return `<div class="titulo-tela"><div><h1>Dono</h1><p class="suave">Só você vê esta tela. As ações daqui são conferidas pelo banco.</p></div><button class="botao" data-acao="recarregarDono">${icone('trocar')}Atualizar</button></div>
    ${d.erro ? `<p class="recado">${icone('alerta')}<span>${esc(d.erro)}</span></p>` : ''}
    <section class="cartao"><div class="titulo-secao"><h2>Denúncias</h2><span class="suave">${plural((d.denuncias || []).length, 'denúncia', 'denúncias')}</span></div>
      ${(d.denuncias || []).length ? `<ul class="denuncias">${d.denuncias.map(x => { const p = d.perfis[x.alvo]; return `<li><div>${linhaPerfil(p, p?.oculto ? ' <span class="etiqueta">escondido</span>' : '')}<p>${esc(x.motivo)}</p><small class="suave">${new Date(x.criado_em).toLocaleString('pt-BR')}</small></div>
        <div class="acoes">${p ? `<button class="botao pequeno" data-acao="ocultarPerfil" data-id="${esc(x.alvo)}|${p.oculto ? '0' : '1'}">${p.oculto ? 'Mostrar perfil' : 'Esconder perfil'}</button>${botaoFoto(p)}` : ''}<button class="botao pequeno" data-acao="resolverDenuncia" data-id="${x.id}">${icone('certo')}Resolvida</button></div></li>`; }).join('')}</ul>` : '<p class="suave">Nenhuma denúncia.</p>'}</section>
    <section class="cartao"><h2>Perfis escondidos</h2>
      ${(d.ocultos || []).length ? `<ul class="denuncias">${d.ocultos.map(p => `<li><div>${linhaPerfil(p)}</div><div class="acoes"><button class="botao pequeno" data-acao="ocultarPerfil" data-id="${esc(p.id)}|0">Mostrar perfil</button>${botaoFoto(p)}</div></li>`).join('')}</ul>` : '<p class="suave">Nenhum perfil escondido.</p>'}
      ${soFoto.length ? `<h3>Só a foto escondida</h3><ul class="denuncias">${soFoto.map(p => `<li><div>${linhaPerfil(p)}</div><div class="acoes">${botaoFoto(p)}</div></li>`).join('')}</ul>` : ''}
      <p class="miudo">Esconder tira o perfil das listas, do rank e da visita de outras pessoas, sem apagar nada. "Esconder só a foto" mostra as iniciais no lugar dela. Para esconder a foto de quem não foi denunciado, abra a página da pessoa (#/u/apelido).</p></section>
    <p class="recado">${icone('alerta')}<span>Para apagar uma conta de vez, use o painel do Supabase: Authentication > Users (a pessoa também pode apagar a própria conta em Ajustes > Conta).</span></p>`;
}
