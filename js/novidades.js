/* =====================================================================
   NOVIDADES: o que mudou, mostrado uma vez depois de uma atualização
   ---------------------------------------------------------------------
   Uma entrada por versão (o número de VERSAO.site em js/versao.js).
   Escreva de 3 a 6 itens curtos, em português simples. Com soComNuvem: true,
   a entrada só aparece quando a nuvem estiver configurada. Versão sem
   entrada: nada aparece. Quem abre o site pela primeira vez não vê
   (vê só as boas-vindas).

   Ao abrir uma versão nova, a janela mostra a entrada mais nova que você
   ainda não viu; se houver outras, o botão "Ver as anteriores" mostra.
   Nunca abre em cima do player, do foco ou da pausa do Pomodoro: espera.
   ===================================================================== */

const NOVIDADES = [
  {
    versao: 37, titulo: 'Novidades para praticar mais',
    itens: [
      'A tela de pausa mostra uma frase para descansar de verdade. E, quando a pausa acaba, nada recomeça sozinho.',
      'Histórico de vídeos, com o que você assistiu em cada dia.',
      'Conquistas com a cor do nível e um desenho para cada uma.',
      'Prática obrigatória: a cada 5 vídeos novos, 1 exercício; a cada 12, 1 desafio. Dá para mudar em Ajustes.',
      'Página Projetos, com a sua vitrine e "O que eu já sei fazer".',
      '"Estou travado" em cada exercício e "Preparar ambiente" em cada curso.',
    ],
  },
  {
    versao: 41, titulo: 'Novidades desta versão',
    itens: [
      'O tempo de foco vai para as estatísticas na hora: ao pausar, parar ou sair da página.',
      'Foco que terminou com o site fechado conta só o tempo em que o site estava aberto. Nada de pausa de ontem de manhã.',
      'Nas Estatísticas, dá para remover uma sessão de foco marcada sem querer.',
      'Parou um vídeo no meio? O Próximo passo mostra "Continuar", e ele volta de onde você parou.',
      'O curso de JavaScript voltou a mostrar o ícone dele.',
    ],
  },
  {
    versao: 42, titulo: 'Histórico novo',
    itens: [
      'O Histórico ganhou página própria, no menu principal.',
      'Cada vídeo aparece com a miniatura grande, a duração e uma barra do quanto você já viu.',
      'Busca pelo título, filtro por curso e "Continuar assistindo" no topo.',
      'Tirar um vídeo do Histórico não desmarca a aula nem tira progresso ou XP.',
    ],
  },
  {
    versao: 43, titulo: 'Mais simples de usar',
    itens: [
      'Menus mais limpos: o que é configuração dos cursos saiu do caminho.',
      'Textos mais simples, com dicas curtas no Pomodoro.',
      'Na lista de aulas, o botão de cada aula abre as anotações e o resumo.',
      'Ajustes > Sobre este site mostra a versão e as novidades.',
    ],
  },
  {
    versao: 45, soComNuvem: true, titulo: 'Conta grátis (opcional)',
    itens: [
      'Agora dá para criar uma conta grátis em Ajustes > Conta, com Google ou com um link no e-mail. Sem senha.',
      'Você escolhe um apelido e um desenho. O seu e-mail nunca aparece para ninguém.',
      'Sem conta, tudo continua funcionando neste aparelho, como sempre.',
      'Dá para exportar ou apagar a conta e os dados quando quiser.',
    ],
  },
  {
    versao: 46, soComNuvem: true, titulo: 'Backup na nuvem',
    itens: [
      'Com conta, ligue "Backup na nuvem" em Ajustes > Conta: o seu progresso vai sozinho para a nuvem.',
      'Em outro aparelho, entre na mesma conta para continuar de onde parou.',
      'Se o aparelho e a nuvem estiverem diferentes, o site pergunta qual manter. Nada é trocado sem você escolher.',
      'Sem internet, as mudanças esperam e vão depois.',
    ],
  },
  {
    versao: 47, soComNuvem: true, titulo: 'Comunidade e rank da semana',
    itens: [
      'Novo menu Comunidade: o seu perfil, os perfis públicos e o rank da semana.',
      'O rank tem duas abas: XP da semana e Constância (dias estudados). Zera toda segunda. Não existe rank de horas.',
      'Você escolhe: perfil público e rank começam desligados.',
      'Viu algo estranho num perfil? Use "Denunciar".',
    ],
  },
];

const Novidades = {
  // As entradas ainda não vistas, da mais nova para a mais antiga.
  pendentes() {
    const vista = Estado.dados.versaoVista || 0;
    // soComNuvem: novidades de conta só aparecem quando a nuvem está configurada (js/nuvem-config.js).
    return NOVIDADES.filter(n => n.versao > vista && n.versao <= VERSAO.site && (!n.soComNuvem || Nuvem.configurada())).sort((a, b) => b.versao - a.versao);
  },
  // Agora não é hora? (player aberto, Pomodoro rodando, pausa na tela, outra janela aberta)
  ocupado() {
    const p = Pomodoro.p;
    return rota().aba === 'assistir' || p.status !== 'parado' || $('#pausa')?.open || $('#janela')?.open || $('#novidades')?.open || $('.festa') || BoasVindas.pendente();
  },
  // Chamado ao abrir o site, ao mudar de tela e quando o Pomodoro muda.
  talvezMostrar() {
    if (Estado.bloqueado || !Estado.dados.config) return;
    // Primeira visita: não mostra, e marca esta versão como vista (as novidades são para quem já usava).
    if (Estado.primeiraVez) { if ((Estado.dados.versaoVista || 0) < VERSAO.site) { Estado.dados.versaoVista = VERSAO.site; Estado.salvar(); } return; }
    if ((Estado.dados.versaoVista || 0) >= VERSAO.site) return;
    const lista = this.pendentes();
    if (!lista.length) { Estado.dados.versaoVista = VERSAO.site; return Estado.salvar(); }
    if (this.ocupado()) return;   // tenta de novo depois
    Estado.dados.versaoVista = VERSAO.site;   // uma vez por versão
    Estado.salvar();
    this.abrir(lista);
  },
  // Ajustes > Sobre este site > Ver novidades: as mais recentes, mesmo já vistas.
  verTodas() { this.abrir(NOVIDADES.filter(n => n.versao <= VERSAO.site && (!n.soComNuvem || Nuvem.configurada())).sort((a, b) => b.versao - a.versao)); },
  abrir(lista, i = 0) {
    const d = $('#novidades'), n = lista[i];
    if (!d || !n) return;
    d.innerHTML = `<div class="pausa-cartao novidades-cartao" role="document">
      <button class="botao-icone pausa-fechar" data-novidade="fechar" aria-label="Fechar">${icone('fechar')}</button>
      <p class="pausa-tipo">${icone('faisca')}Novidades</p>
      <h2 id="novidades-titulo">${esc(n.titulo || 'Novidades')}</h2>
      <ul class="novidades-lista">${n.itens.slice(0, 6).map(t => `<li>${icone('certo')}<span>${esc(t)}</span></li>`).join('')}</ul>
      <div class="acoes">${lista[i + 1] ? '<button class="botao" data-novidade="anteriores">Ver as anteriores</button>' : ''}<button class="botao principal" data-novidade="fechar">Fechar</button></div>
    </div>`;
    d.onclick = e => {
      const b = e.target.closest('[data-novidade]');
      if (e.target === d || b?.dataset.novidade === 'fechar') return d.close();   // clicar fora também fecha
      if (b?.dataset.novidade === 'anteriores') this.abrir(lista, i + 1);
    };
    d.oncancel = null;
    if (!d.open) d.showModal();
    $('.pausa-cartao [data-novidade="fechar"]:last-child', d)?.focus();
  },
};
