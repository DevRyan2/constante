/* =====================================================================
   MODO SIMPLES E "MOSTRAR TUDO" (Estado.dados.config.interface.modo)
   ---------------------------------------------------------------------
   - 'tudo' ("Mostrar tudo"): o site exatamente como na v116. Os menus, a
     tela inicial, o Hoje do curso, a bolinha, o Ctrl+K e os Ajustes usam o
     código da v116 (as funções ...Completo/...Completa).
   - 'simples': o menu e a barra do celular mostram só o essencial (Início,
     Aulas, Cartões, Ajustes e o "Mais"), a partir da lista FUNCOES
     (js/funcoes.js). A tela inicial tem uma ação principal e o resto em
     "Ver mais". Nada é bloqueado: o Ctrl+K busca em tudo, o "Mais" e
     "Ver todas as funções" levam ao resto, e os endereços (#/...) sempre abrem.
   A chave é uma linha em Ajustes > Aparência. Trocar é na hora e só muda o
   que aparece, nunca os dados nem as contas.
   Só uma instalação nova, sem nenhum dado, nasce no simples (js/migracao.js,
   passo 13). "tudo" vence "simples" ao juntar com a nuvem ou um arquivo
   (Modo.juntar). Os campos vistas, menu, dicas, hoje, comeco e preparar
   são do prompt H (cartões de descoberta, que saíram no H4): ficam nos
   dados para nada se perder, e o menu do simples ainda respeita o "menu".
   ===================================================================== */

const funcao = id => FUNCOES.find(f => f.id === id);
// Pode aparecer agora? (nuvem configurada, conta, etc.)
const funcaoExiste = f => Boolean(f) && (!f.soComNuvem || Nuvem.configurada()) && (!f.visivel || f.visivel());
// O endereço de uma função, com '{curso}' trocado pelo último curso aberto.
const enderecoDaFuncao = f => (f.ir || '').replace('{curso}', ultimoCurso()?.id || '');

const Modo = {
  cfg() { return Estado.dados.config.interface ??= interfacePadrao(); },
  atual() { return this.cfg().modo === 'tudo' ? 'tudo' : 'simples'; },
  simples() { return this.atual() === 'simples'; },
  // Aparece no menu do simples? Essencial, ou já posta no menu no prompt H. Função fora da lista nunca é escondida.
  permitido(id) {
    const f = funcao(id);
    if (!f || f.tipo === 'essencial' || !this.simples()) return true;
    return this.cfg().menu.includes(id);
  },
  trocar(modo) {
    const c = this.cfg();
    if (c.modo === modo) return;
    c.modo = modo === 'tudo' ? 'tudo' : 'simples';
    Estado.salvar();
    desenhar();
  },
  // Só aceita o formato esperado (arquivo importado, nuvem).
  limpar(x) {
    const o = x && typeof x === 'object' && !Array.isArray(x) ? x : {};
    const ids = l => Array.isArray(l) ? [...new Set(l.filter(i => typeof i === 'string' && /^[a-z0-9-]{1,40}$/.test(i)))].slice(0, 200) : [];
    const hoje = o.hoje && typeof o.hoje === 'object' ? o.hoje : {};
    return {
      modo: o.modo === 'tudo' ? 'tudo' : 'simples', vistas: ids(o.vistas), menu: ids(o.menu), dicas: o.dicas !== false,
      hoje: { dia: /^\d{4}-\d{2}-\d{2}$/.test(hoje.dia) ? hoje.dia : '', id: ids([hoje.id])[0] || '' },
      comeco: ['aulas', 'cartoes', 'explorar'].includes(o.comeco) ? o.comeco : '', preparar: o.preparar === true,
    };
  },
  // Junta o daqui com o que chegou: "tudo" vence, apresentadas e menu por união, o cartão do dia mais recente.
  juntar(aqui, chegou) {
    const a = this.limpar(aqui), b = this.limpar(chegou), uniao = (x, y) => [...new Set([...x, ...y])];
    return { ...b, modo: a.modo === 'tudo' || b.modo === 'tudo' ? 'tudo' : 'simples', vistas: uniao(a.vistas, b.vistas), menu: uniao(a.menu, b.menu),
      hoje: b.hoje.dia >= a.hoje.dia ? b.hoje : a.hoje, comeco: b.comeco || a.comeco, preparar: a.preparar || b.preparar };
  },
  // A nuvem leu a cópia de lá (js/sincronia.js): junta aqui, sem gravar (vai na próxima gravação).
  juntarDaNuvem(la) {
    if (!la?.config?.interface || !Estado.dados?.config) return;
    Estado.dados.config.interface = this.juntar(this.cfg(), la.config.interface);
  },
};

/* ---------- o menu, a barra e a bolinha: tudo a partir de FUNCOES ---------- */

// Itens de um menu ('lateral' ou 'perfil'): [id, nome, ícone, endereço]. todos: ignora o modo (Ctrl+K).
function itensDoMenu(onde, { todos = false } = {}) {
  return FUNCOES.filter(f => f.menu === onde && funcaoExiste(f) && (todos || Modo.permitido(f.id)))
    .sort((a, b) => (a.pos ?? 50) - (b.pos ?? 50)).map(f => [f.id, f.rotulo || f.titulo, f.icone, enderecoDaFuncao(f)]);
}
const paginasDoMenu = () => itensDoMenu('lateral');
// A barra do celular fora de um curso: as marcadas para o modo atual (no máximo 4, mais o "Mais").
const barraGeral = () => FUNCOES.filter(f => f.menu === 'lateral' && ['ambos', Modo.atual()].includes(f.barra) && funcaoExiste(f)).sort((a, b) => (a.pos ?? 50) - (b.pos ?? 50)).slice(0, 4).map(f => f.id);
// Abas de um curso que aparecem no menu (Estatísticas, Conquistas e Exercícios são descobríveis). O endereço abre sempre.
const abasVisiveis = curso => abasDo(curso).filter(([id]) => { const f = FUNCOES.find(x => x.aba === id); return !f || Modo.permitido(f.id); });
const linkVerTodas = (classe = '') => `<a class="ver-todas ${classe}" href="#/funcoes">${icone('mais3')}<span>Ver todas as funções</span></a>`;

// As respostas do Inglês (cartões), para saber quando ele foi usado por último.
const respostasIngles = () => { try { return DadosIngles.dados().revisoes; } catch { return []; } };

/* ---------- tela Hoje do modo simples: uma ação principal, o foguinho, e o resto em ordem ---------- */

// Quando foi o último uso de cada lado (ms).
const ultimoUsoIngles = () => respostasIngles().at(-1)?.[0] || 0;
function cartoesDeHoje() { try { const h = DadosIngles.vencendoSemDeck(); return { ...h, total: h.revisoes + h.novos }; } catch { return { revisoes: 0, vencidas: 0, novos: 0, total: 0 }; } }

// Cartões ou aula, quando a última atividade não foi no Inglês nem no Cederj? Pelo que está vencido e pela escolha das boas-vindas.
function principalEhCartoes() {
  const h = cartoesDeHoje(), comeco = Modo.cfg().comeco, usouVideo = mostrarPasso() && jaAssistiu(), usouIngles = ultimoUsoIngles() > 0;
  if (!h.total) return false;
  if (!usouVideo && !Progresso.proximo(cursoDoPasso())) return true;
  return !usouVideo && !continuarVideo(listaDeCursos()) && (comeco === 'cartoes' || usouIngles);
}

function cartaoEstudarCartoes() {
  const h = cartoesDeHoje(), curso = cursoDoPasso(), foco = focoDeAgora();
  const detalhe = h.revisoes ? `Hoje: ${plural(h.revisoes, 'revisão', 'revisões')}${h.vencidas ? ` (${h.vencidas} atrasada${h.vencidas === 1 ? '' : 's'})` : ''} e ${plural(h.novos, 'palavra nova', 'palavras novas')}.` : `Hoje: ${plural(h.novos, 'palavra nova', 'palavras novas')}.`;
  return `<section class="cartao passo no-inicio cartoes-agora ${foco ? 'com-foco' : ''}">
    <div class="passo-topo"><h2>Próximo passo</h2><span class="continuar-curso">${iconeCurso(CursoIngles)}${esc(CursoIngles.nome)}</span></div>
    <div class="passo-corpo"><div class="passo-texto"><h3>Estudar cartões</h3><p class="suave">${detalhe} Uns minutos já contam para o dia.</p></div>
      <div class="passo-botao">${passoDeAgora(CursoIngles).botao}${foco ? foco.botao : ''}</div></div>
    ${foco ? `<p class="passo-foco" role="status">${foco.linha}</p>` : ''}
    ${curso && Progresso.proximo(curso) ? `<p class="miudo">Prefere uma aula? <a class="link" href="#/${curso.id}/aulas">Abrir ${esc(curso.nome)}</a></p>` : ''}
  </section>`;
}

// O cartão grande do topo da tela inicial: o único botão principal da frente.
function acaoPrincipal() {
  const curso = cursoDaVez();
  if (!listaDeCursos().includes(curso)) return cartaoDaVez();   // a última atividade foi no Cederj ou no Inglês (js/telas-constancia.js)
  if (principalEhCartoes()) return cartaoEstudarCartoes();
  const h = cartoesDeHoje(), outra = h.total && (ultimoUsoIngles() || Modo.cfg().comeco === 'cartoes') ? `<p class="miudo">Prefere os cartões? <a class="link" href="#/ingles/estudar">Estudar cartões de Inglês</a></p>` : '';
  if (mostrarPasso() || Modo.cfg().comeco === 'aulas') return cartaoPasso(curso, { inicio: true, extra: outra });
  return chamadaInicial();
}

// Os cartões de baixo, em ordem de importância: os 4 primeiros à vista, o resto em "Ver mais".
function hojeOrganizado(itens, chave) {
  const cheios = itens.filter(x => x && String(x).trim());
  return `<div class="hoje-lista">${cheios.slice(0, 4).join('')}${verMais(cheios.slice(4), chave)}</div>`;
}
// O bloco fechado "Ver mais", com os cartões que não precisam ficar à vista.
function verMais(itens, chave) {
  const cheios = itens.filter(x => x && String(x).trim());
  return cheios.length ? `<details class="ver-mais" data-chave="${chave}" ${UI.aberto(chave)}><summary><span>Ver mais</span><small>${plural(cheios.length, 'cartão', 'cartões')}</small>${icone('abrir', 'giro')}</summary><div class="hoje-lista">${cheios.join('')}</div></details>` : '';
}
