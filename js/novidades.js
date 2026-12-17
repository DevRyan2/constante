/* =====================================================================
   NOVIDADES POR DIA
   ---------------------------------------------------------------------
   Cada bloco é um DIA (fuso de Brasília). Várias atualizações do mesmo
   dia entram juntas, na lista daquele dia. Cada novidade é UMA linha:
     { versao: 53, titulo: 'Curto', texto: 'Uma frase: o que é e o que você ganha.', ir: '#/historico' },
   - ir: a tela da novidade (o botão "Experimentar"). '{curso}' vira o último curso aberto.
     Em vez de ir, dá para usar acao: 'paleta' (Ctrl + K) ou 'tema'.
   - soComNuvem: true -> só aparece com a nuvem configurada.
   - versao: NÃO escreva. Escreva a novidade sem ela, no dia de hoje, e rode
     python ferramentas/subir-versao.py: a ferramenta cria o dia de hoje se
     faltar, carimba "versao" nas novidades novas e avisa se não houver texto.

   A janela (no estilo da tela de pausa):
   - Durante o dia, aparece em TODA abertura do site, com TODAS as novidades
     de hoje. "Fechar" (e Esc, X, clicar fora) fecha agora; volta na próxima
     abertura. "Não mostrar mais hoje" some até o fim do dia.
   - Se depois disso sair outra atualização no mesmo dia, ela aparece de novo,
     só com a novidade nova.
   - Quem ficou dias sem abrir vê também "Desde a sua última visita"
     (5 por vez, com "Ver mais"). Dias já mostrados não voltam.
   - Sem novidade de hoje e sem dia perdido: não aparece.
   - Nunca em cima do player, do foco ou da pausa: espera.
   - Primeira visita: só as boas-vindas. Ajustes > "Mostrar novidades ao abrir o site" desliga.
   O que já foi visto fica neste navegador ('constante:novidades').
   ===================================================================== */

const NOVIDADES = [
  {
    dia: '2026-12-17', itens: [
      { versao: 53, titulo: 'Novidades de cada dia', texto: 'Esta janela mostra tudo o que mudou hoje, e o menu Novidades guarda os outros dias.', ir: '#/novidades' },
      { versao: 53, titulo: 'O que o Constante faz', texto: 'Uma tela com todas as funções do site, cada uma com um botão para experimentar.', ir: '#/funcoes' },
      { versao: 53, titulo: 'Dica do dia', texto: 'Na tela Hoje, uma dica pequena mostra uma função diferente a cada dia.', ir: '#/{curso}/hoje' },
      { versao: 42, titulo: 'Histórico novo', texto: 'Uma página com tudo o que você assistiu, dia a dia, com a capa e o quanto viu de cada vídeo.', ir: '#/historico' },
      { versao: 40, titulo: 'Continuar o vídeo', texto: 'Parou no meio? O Próximo passo leva você de volta ao minuto exato em que parou.', ir: '#/{curso}/hoje' },
      { versao: 38, titulo: 'Foco salvo na hora', texto: 'O tempo de foco entra nas Estatísticas assim que você pausa ou sai, e dá para apagar uma sessão errada.', ir: '#/estatisticas' },
      { versao: 37, titulo: 'Frases na pausa', texto: 'Na pausa do Pomodoro aparece uma frase para descansar de verdade, e nada recomeça sozinho.', ir: '#/{curso}/hoje' },
      { versao: 43, titulo: 'Menus mais limpos', texto: 'As configurações técnicas dos cursos saíram do caminho e ficaram só para quem cuida do site.', ir: '#/ajustes' },
      { versao: 45, soComNuvem: true, titulo: 'Conta grátis (opcional)', texto: 'Entre com um link no e-mail para guardar o seu progresso na nuvem e continuar em outro aparelho.', ir: '#/ajustes' },
      { versao: 47, soComNuvem: true, titulo: 'Comunidade e rank', texto: 'Veja perfis de amigos e o rank da semana, só se você quiser participar.', ir: '#/comunidade' },
    ],
  },
  {
    dia: '2026-12-16', itens: [
      { versao: 37, titulo: 'Conquistas com cor e desenho', texto: 'Cada conquista ganhou um desenho e a cor do nível: bronze, prata, roxo e dourado.', ir: '#/conquistas' },
      { versao: 37, titulo: 'Prática obrigatória', texto: 'A cada 5 vídeos novos, 1 exercício rápido para fixar o que você viu (dá para mudar em Ajustes).', ir: '#/{curso}/exercicios' },
      { versao: 37, titulo: 'Projetos', texto: 'Uma vitrine com o que você já construiu e a lista do que você já sabe fazer.', ir: '#/projetos' },
      { versao: 37, titulo: 'Estou travado', texto: 'Em cada exercício, uma ajuda em 3 degraus, do empurrãozinho à solução, sem perder XP.', ir: '#/{curso}/exercicios' },
      { versao: 37, titulo: 'Preparar ambiente', texto: 'O que instalar para cada curso, com o link oficial e como conferir que funcionou.', ir: '#/{curso}/ambiente' },
      { versao: 29, titulo: 'Assistir aqui no site', texto: 'Os vídeos tocam dentro do site e a aula se marca sozinha quando você vê 90% dela.', ir: '#/{curso}/aulas' },
    ],
  },
];

const CHAVE_NOVIDADES = 'constante:novidades';
const DIAS_SEM_REGISTRO = 7;   // quem já usava antes deste registro: mostra "desde a última visita" dos últimos 7 dias

const Novidades = {
  mostradaNestaAbertura: false,
  // (só para testes: finge outro dia com sessionStorage 'constante:teste-dia' = 'AAAA-MM-DD')
  diaFixo: (() => { try { return sessionStorage.getItem('constante:teste-dia') || ''; } catch { return ''; } })(),

  // Hoje no fuso de Brasília: AAAA-MM-DD.
  hoje() {
    if (this.diaFixo) return this.diaFixo;
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch { return chaveDia(); }
  },
  ler() { try { return JSON.parse(localStorage.getItem(CHAVE_NOVIDADES) || '{}'); } catch { return {}; } },
  gravar(mais) { try { localStorage.setItem(CHAVE_NOVIDADES, JSON.stringify({ ...this.ler(), ...mais })); } catch { /* sem espaço */ } },

  // Os dias com as novidades que valem aqui (sem as de nuvem, se ela não estiver configurada).
  dias() {
    return NOVIDADES.map(d => ({ dia: d.dia, itens: d.itens.filter(i => (!i.soComNuvem || Nuvem.configurada()) && (i.versao || VERSAO.site) <= VERSAO.site) }))
      .filter(d => d.itens.length).sort((a, b) => b.dia.localeCompare(a.dia));
  },
  todasItens() { return this.dias().flatMap(d => d.itens.map(i => ({ ...i, dia: d.dia }))); },
  maiorVersao() { return Math.max(0, ...this.todasItens().map(i => i.versao || VERSAO.site)); },
  // O pontinho do menu: tem novidade que esta pessoa ainda não viu (na janela ou na página).
  temNova() { return this.maiorVersao() > (this.ler().vistoVersao || 0); },
  marcarVistas() { this.gravar({ vistoVersao: this.maiorVersao() }); },

  // O que a janela mostraria agora: { hoje: [...], perdidos: [...], soNovas }
  conteudo() {
    const hoje = this.hoje(), s = this.ler(), dias = this.dias();
    const deHoje = dias.find(d => d.dia === hoje)?.itens || [];
    const escondidoAte = s.escondido?.dia === hoje ? s.escondido.versao : 0;
    // "Não mostrar mais hoje": só volta se chegou uma atualização nova depois (só ela).
    if (escondidoAte) return { hoje: deHoje.filter(i => (i.versao || VERSAO.site) > escondidoAte), perdidos: [], soNovas: true };
    const desde = s.ultimoDia || somarDias(hoje, -DIAS_SEM_REGISTRO);
    const perdidos = dias.filter(d => d.dia > desde && d.dia < hoje).flatMap(d => d.itens.map(i => ({ ...i, dia: d.dia })));
    return { hoje: deHoje, perdidos, soNovas: false };
  },
  ocupado() {
    const p = Pomodoro.p;
    return rota().aba === 'assistir' || p.status !== 'parado' || $('#pausa')?.open || $('#janela')?.open || $('#novidades')?.open || $('.festa') || BoasVindas.pendente();
  },
  // Primeira visita: nada de novidades (só as boas-vindas), e o que existe hoje já conta como visto.
  primeiraVisita() { this.gravar({ ultimoDia: this.hoje(), vistoVersao: this.maiorVersao(), escondido: { dia: this.hoje(), versao: VERSAO.site } }); },   // atualização nova mais tarde, hoje, ainda aparece

  // Chamado ao abrir o site, ao mudar de tela e quando o Pomodoro muda. Uma vez por abertura.
  talvezMostrar() {
    if (this.mostradaNestaAbertura || Estado.bloqueado || !Estado.dados.config) return;
    if (Estado.dados.config.mostrarNovidades === false) return;
    if (Estado.primeiraVez) return;
    const c = this.conteudo();
    if (!c.hoje.length && !c.perdidos.length) return;
    if (this.ocupado()) return;   // tenta de novo depois
    this.mostradaNestaAbertura = true;
    this.abrir(c);
  },
  // Ajustes e menu: a página com todos os dias.
  verTodas() { location.hash = '#/novidades'; },

  itemHtml(i, comDia = false) {
    const id = `n:${i.dia || ''}:${i.titulo}`;
    return `<li class="novidade"><div><strong>${esc(i.titulo)}</strong>${comDia ? ` <small class="suave">${esc(dataCurta(i.dia))}</small>` : ''}<p>${esc(i.texto)}</p></div>${i.ir || i.acao ? botaoExperimentar(id) : ''}</li>`;
  },
  acharItem(id) {
    const [, dia, ...resto] = id.split(':'), titulo = resto.join(':');
    return this.todasItens().find(i => i.dia === dia && i.titulo === titulo);
  },
  abrir({ hoje, perdidos, soNovas }, mostrar = 5) {
    const d = $('#novidades');
    if (!d) return;
    const hojeDia = this.hoje(), titulo = soNovas ? 'Acabou de chegar' : hoje.length ? 'Novidades de hoje' : 'Desde a sua última visita';
    const comDia = lista => lista.map(i => ({ ...i, dia: i.dia || hojeDia }));
    d.innerHTML = `<div class="pausa-cartao novidades-cartao" role="document">
      <button class="botao-icone pausa-fechar" data-novidade="fechar" aria-label="Fechar">${icone('fechar')}</button>
      <p class="pausa-tipo">${icone('faisca')}Novidades</p>
      <h2 id="novidades-titulo">${titulo}</h2>
      ${hoje.length ? `<ul class="novidades-lista">${comDia(hoje).map(i => this.itemHtml(i)).join('')}</ul>` : ''}
      ${perdidos.length ? `${hoje.length ? '<h3 class="novidades-sub">Desde a sua última visita</h3>' : ''}<ul class="novidades-lista">${perdidos.slice(0, mostrar).map(i => this.itemHtml(i, true)).join('')}</ul>
        ${perdidos.length > mostrar ? `<button class="link" data-novidade="mais">Ver mais (${perdidos.length - mostrar})</button>` : ''}` : ''}
      <div class="acoes"><button class="botao" data-novidade="hoje">Não mostrar mais hoje</button><button class="botao principal" data-novidade="fechar">Fechar</button></div>
      <p class="miudo"><a href="#/funcoes" data-novidade="funcoes">Ver tudo o que o Constante faz</a></p>
    </div>`;
    // Mostrar já conta como visto: os dias perdidos não voltam, e o pontinho do menu apaga.
    this.gravar({ ultimoDia: hojeDia });
    this.marcarVistas();
    document.querySelectorAll('.ponto-novo').forEach(p => p.remove());   // o pontinho apaga na hora
    d.onclick = e => {
      const b = e.target.closest('[data-novidade]');
      if (e.target === d || b?.dataset.novidade === 'fechar') return d.close();   // clicar fora também fecha
      if (b?.dataset.novidade === 'mais') return this.abrir({ hoje, perdidos, soNovas }, mostrar + 5);
      if (b?.dataset.novidade === 'hoje') { this.gravar({ escondido: { dia: hojeDia, versao: VERSAO.site } }); return d.close(); }
      if (b?.dataset.novidade === 'funcoes') d.close();
    };
    d.oncancel = null;   // Esc = Fechar
    d.onclose = () => { if (rota().aba !== 'assistir') desenhar(); };   // apaga o pontinho do menu
    if (!d.open) d.showModal();
    $('.acoes [data-novidade="fechar"]', d)?.focus();
  },
};

// Página Novidades (menu): todos os dias, do mais novo para o mais antigo.
function telaNovidades() {
  Novidades.marcarVistas();
  const dias = Novidades.dias();
  return `<div class="titulo-tela"><div><h1>Novidades</h1><p class="suave">O que mudou no Constante, dia a dia. Toque em "Experimentar" para ir direto.</p></div>
      <a class="botao" href="#/funcoes">${icone('ideia')}O que o Constante faz</a></div>
    ${dias.map(d => `<section class="cartao novidades-dia"><h2>${esc(nomeDoDia(d.dia))}</h2><ul class="novidades-lista">${d.itens.map(i => Novidades.itemHtml({ ...i, dia: d.dia })).join('')}</ul></section>`).join('')
      || '<p class="suave">Nenhuma novidade por enquanto.</p>'}`;
}
