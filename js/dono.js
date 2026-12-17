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
  ligado() { try { return localStorage.getItem(CHAVE_DONO) === '1'; } catch { return false; } },
  ligar(sim) {
    try { if (sim) localStorage.setItem(CHAVE_DONO, '1'); else localStorage.removeItem(CHAVE_DONO); } catch { /* navegador sem armazenamento */ }
  },
  // 7 toques no nome do site em poucos segundos ligam ou desligam.
  toques: [],
  tocouNaMarca() {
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
      for (const v of c.videos.filter(x => x.dono === c.id)) {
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
    <p class="miudo">${TEXTO_HONESTO_DONO}</p>
    <p>${n ? `Você mudou ${plural(n, 'coisa', 'coisas')} nos cursos pela tela (peso, duração ou link). Isso vale só neste navegador.` : 'Nenhuma alteração nos cursos feita pela tela.'}</p>
    <div class="acoes"><button class="botao principal" data-acao="exportarAlteracoes" ${n ? '' : 'disabled'}>${icone('baixar')}Exportar alterações dos cursos</button><button class="botao" data-acao="alternarDono">Desligar o modo dono</button></div>
    <p class="miudo">O arquivo é um resumo do que mudou, com as linhas novas prontas para colar nos arquivos dos cursos. Depois rode <code>python ferramentas/subir-versao.py</code> e envie ao GitHub: aí vale para todos.</p></section>`;
}
