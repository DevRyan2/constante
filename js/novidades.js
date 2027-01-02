/* =====================================================================
   NOVIDADES POR DIA
   ---------------------------------------------------------------------
   Cada bloco é um DIA (fuso de Brasília). Várias atualizações do mesmo
   dia entram juntas, na lista daquele dia. Cada novidade é UMA linha:
     { versao: 53, titulo: 'Curto', texto: 'Uma frase simples.', ir: '#/historico' },
   - titulo: até uns 30 letras. texto: UMA frase de até uns 60 letras (a janela é pequena).
   - destaque: 1, 2 ou 3 -> as 3 mais importantes do dia, as que a janela mostra.
     Sem destaque, vale a mais nova. As outras ficam só na página Novidades.
   - ir: a tela da novidade (o botão "Experimentar"). '{curso}' vira o último curso aberto.
     Em vez de ir, dá para usar acao: 'paleta' (Ctrl + K), 'tema' ou 'perfil'.
   - soComNuvem: true -> só aparece com a nuvem configurada.
   - versao: NÃO escreva. Escreva a novidade sem ela, no dia de hoje, e rode
     python ferramentas/subir-versao.py: a ferramenta cria o dia de hoje se
     faltar, carimba "versao" nas novidades novas e avisa se não houver texto.

   A janela (no estilo da tela de pausa), com no máximo 3 novidades:
   - Aparece TODA vez que a página é carregada (abrir, recarregar, reabrir a
     aba), se existe novidade DE HOJE. Trocar de tela não a faz voltar.
     "Fechar" (e Esc, X, clicar fora) fecha só agora. "Não mostrar mais hoje"
     vale até a meia-noite de Brasília. Só Fechar, X, os links e "Experimentar"
     marcam como vistas (o pontinho apaga); Esc e clicar fora não marcam nada.
   - Se depois disso sair outra atualização no mesmo dia, ela volta, só com o novo.
   - O que saiu nos dias em que a pessoa não veio vira uma linha só, com link.
   - Com outra janela aberta, uma comemoração na tela ou um vídeo tocando, ela
     espera e tenta de novo sozinha, de segundo em segundo. O Pomodoro não a impede.
   - Primeira visita: só as boas-vindas. Ajustes > "Mostrar novidades ao abrir o site" desliga.
   - Modo simples (js/descoberta.js): a janela não abre sozinha; só o pontinho
     na bolinha do perfil avisa. As boas-vindas também não abrem nele.
   O que já foi visto fica neste navegador ('constante:novidades').
   ===================================================================== */

const NOVIDADES = [
  {
    dia: '2027-01-01', itens: [
      { versao: 155, titulo: 'Química e Física: base', destaque: 1, texto: 'Curso novo, do zero às ligações químicas, em 6 semanas.', ir: '#/quimfis' },
    ],
  },
  {
    dia: '2026-12-31', itens: [
      { versao: 154, titulo: 'Foco automático', destaque: 1, texto: 'O foco sabe o que você estuda e divide o tempo entre os cursos.', ir: '#/{curso}/hoje' },
    ],
  },
  {
    dia: '2026-12-30', itens: [
      { versao: 152, titulo: 'Pesquisa mais esperta', destaque: 1, texto: 'Acha sem acento, pela metade e até com erro de digitação.', acao: 'paleta' },
      { versao: 152, titulo: 'Foco em tela cheia', destaque: 2, texto: 'O convite para voltar ao foco funciona por cima do vídeo.', ir: '#/ajustes/pomodoro' },
      { versao: 152, titulo: 'Barra do vídeo ao vivo', destaque: 3, texto: 'Ela anda enquanto você assiste, sem precisar pausar.', ir: '#/{curso}/aulas' },
    ],
  },
  {
    dia: '2026-12-28', itens: [
      { versao: 151, titulo: 'Continuar de verdade', destaque: 1, texto: 'O Início segue o seu último estudo, e o Cederj está no Histórico.', ir: '#/historico' },
      { versao: 149, titulo: 'Cartões do Cederj por aula', destaque: 2, texto: 'Aparecem depois de cada aula. No domingo, você revisa tudo.', ir: '#/cederj/cartoes' },
    ],
  },
  {
    dia: '2026-12-27', itens: [
      { versao: 145, titulo: 'Meu caminho no Cederj', destaque: 1, texto: 'Sua média nos simulados e quanto falta para o corte estimado.', ir: '#/cederj/provas' },
      { versao: 144, titulo: 'Nota final no simulado', destaque: 2, texto: 'O simulado do Cederj tem redação e nota final estimada.', ir: '#/cederj/provas' },
      { versao: 143, titulo: 'Matemática do zero no Cederj', destaque: 3, texto: '9 aulas passo a passo, da soma até os problemas.', ir: '#/cederj/aulas' },
    ],
  },
  {
    dia: '2026-12-25', itens: [
      { versao: 134, titulo: 'Provas e simulados do Cederj', destaque: 3, texto: '9 provas com cartão-resposta, relógio de 3 horas e resultado por matéria.', ir: '#/cederj/provas' },
      { versao: 133, titulo: 'Aulas do Cederj completas', destaque: 2, texto: 'Anotações, Foco, Modo cinema e Próxima aula, como nos outros cursos.', ir: '#/cederj/aulas' },
      { versao: 132, titulo: 'Vestibular Cederj', destaque: 1, texto: 'Um curso novo: 24 semanas de plano, uma tarefa de cada vez.', ir: '#/cederj' },
    ],
  },
  {
    dia: '2026-12-20', itens: [
      { versao: 129, titulo: 'JavaScript com cor nova', destaque: 1, texto: 'Amarelo de verdade e o mesmo jeito dos outros cursos.', ir: '#/javascript' },
      { versao: 130, titulo: 'Logo do JavaScript', destaque: 2, texto: 'O curso voltou a usar a logo da linguagem.', ir: '#/javascript' },
      { versao: 131, titulo: 'Mapa do JavaScript', destaque: 3, texto: 'Os 6 módulos em trilha, como no Python. Clicar em um módulo abre ele mesmo.', ir: '#/javascript/roadmap' },
    ],
  },
  {
    dia: '2026-12-19', itens: [
      { versao: 124, titulo: 'Modo simples', destaque: 3, texto: 'Em Ajustes, na parte Aparência, a chave Modo simples deixa no menu só o essencial. Desligada, o site fica como sempre foi.', ir: '#/ajustes/aparencia' },
      { versao: 110, titulo: 'Letras no nome', destaque: 1, texto: '20 estilos de letra para o seu apelido, como gótico, cursiva e em círculos. Escolha na aba Nome; os outros veem no rank e no seu perfil.', ir: '#/personalizar' },
      { versao: 111, titulo: 'Molduras de verdade', destaque: 2, texto: 'As 61 molduras foram redesenhadas: gatos, auréolas, asas, coroas, fogo, planetas e mais. Filtre por bichos, céu, natureza ou festa.', ir: '#/personalizar' },
    ],
  },
  {
    dia: '2026-12-18', itens: [
      { versao: 102, titulo: '36 molduras novas', destaque: 1, texto: 'Aurora, galáxia, neon, fogo vivo e outras. As animadas se mexem no seu perfil aberto.', ir: '#/personalizar' },
      { versao: 101, titulo: 'Cor do nome', destaque: 2, texto: '32 cores para o seu nome, com degradês e efeitos que se ganham estudando.', ir: '#/personalizar' },
      { versao: 99, titulo: 'Cartões de slang e phrasal', destaque: 3, texto: 'Cada coleção com seu cartão: Tier, origem, uso, e "Say it" para escrever a gíria.', ir: '#/ingles/colecoes' },
      { versao: 98, titulo: 'Esconder gírias pesadas', destaque: 4, texto: 'Slang vulgar ou ofensivo tem um selo. Em Ajustes do curso dá para esconder, sem apagar nada.', ir: '#/ingles/configurar' },
      { versao: 97, titulo: 'O que estudar', destaque: 5, texto: 'Escolha vocabulário, slang ou phrasal, e os níveis, para a fila de hoje. Nada se perde.', ir: '#/ingles/colecoes' },
      { versao: 96, titulo: 'Slang e phrasal verbs', destaque: 6, texto: 'Duas coleções novas no Inglês: 720 expressões de slang e 360 phrasal verbs.', ir: '#/ingles/creditos' },
      { versao: 94, titulo: 'Vocabulário conhecido', destaque: 7, texto: 'O Hoje e as estatísticas somam o que você aprendeu aqui e o que já sabia.', ir: '#/ingles/estatisticas' },
      { versao: 93, titulo: 'Teste de nível no Inglês', destaque: 8, texto: 'Em 3 minutos o site estima seu nível e você começa por ele. Só você vê.', ir: '#/ingles/teste' },
      { versao: 93, titulo: 'Conferir o que já sei', destaque: 9, texto: 'Os níveis abaixo do seu ficam fora da fila, com uma conferência opcional de 20 por dia.', ir: '#/ingles' },
      { versao: 92, titulo: 'Botão "Já sei"', destaque: 10, texto: 'A palavra nova que você já conhece sai da fila com um toque. Dá para devolver.', ir: '#/ingles/sei' },
      { versao: 91, titulo: 'Voz mais natural no Inglês', destaque: 11, texto: 'O botão de ouvir aparece sempre e usa a melhor voz do aparelho.', ir: '#/ingles/configurar' },
      { versao: 91, titulo: 'Cartões que falam', destaque: 12, texto: 'A palavra e a frase são lidas sozinhas. Dá para desligar em Ajustes.', ir: '#/ingles/configurar' },
      { versao: 89, titulo: 'Cartões de Inglês com visual novo', destaque: 13, texto: 'A palavra em destaque e só os blocos que têm conteúdo, no claro e no escuro.', ir: '#/ingles' },
      { versao: 81, titulo: 'Curso de Inglês', destaque: 14, texto: 'Do A1 ao B2 em cartões que voltam na hora certa. Funciona sem internet.', ir: '#/ingles' },
      { versao: 85, titulo: 'Cartões contam no seu dia', destaque: 15, texto: '10 cartões fecham o dia, com XP, conquistas e missões.', ir: '#/conquistas' },
      { versao: 87, titulo: 'Inglês no backup', destaque: 16, texto: 'Vai no arquivo e na nuvem, e junta os cartões de dois aparelhos.', ir: '#/ajustes/conta' },
      { versao: 77, titulo: 'Curso de Python', destaque: 17, texto: 'Só a linguagem, do zero até orientação a objetos.', ir: '#/py' },
      { versao: 80, titulo: 'Progresso compartilhado', destaque: 18, texto: 'Aula feita no Python ou no curso de IA vale nos dois.', ir: '#/py/aulas' },
      { versao: 77, titulo: 'Anotação nos dois cursos', destaque: 19, texto: 'O mesmo vídeo guarda a mesma nota. O XP conta uma vez.', ir: '#/py/aulas' },
      { versao: 76, titulo: 'Checklist de carreira', texto: 'GitHub, LinkedIn e currículo: marque o que já fez.', ir: '#/carreira/checklist' },
      { versao: 75, titulo: 'README e portfólio', texto: 'Um README por projeto e uma página sua em um arquivo.', ir: '#/projetos' },
      { versao: 74, titulo: 'Currículo de uma página', destaque: 22, texto: 'Monte o seu, compare com a vaga e salve em PDF ou Word.', ir: '#/carreira' },
      { versao: 73, titulo: 'Retrospectiva do mês', destaque: 21, texto: 'O seu mês em cartões, e uma imagem para guardar.', ir: '#/retrospectiva' },
      { versao: 72, titulo: 'Chefão do módulo', texto: 'Terminou os vídeos? Um desafio final, só se você quiser.', ir: '#/{curso}/aulas' },
      { versao: 71, titulo: 'Missões da semana', destaque: 20, texto: 'Três metas leves, no seu ritmo, toda segunda-feira.', ir: '#/{curso}/hoje' },
      { versao: 66, titulo: 'Quando você termina', texto: 'Uma estimativa para cada curso, pelo seu ritmo real.', ir: '#/{curso}/estatisticas' },
      { versao: 67, titulo: 'Seu melhor horário', texto: 'Descubra em que parte do dia você rende mais.', ir: '#/estatisticas' },
      { versao: 69, titulo: 'Caderno de erros', texto: 'O que ficou confuso volta até ficar fácil. Só você vê.', ir: '#/caderno' },
      { versao: 68, titulo: 'Entendeu a aula?', texto: 'Três toques depois do vídeo, e uma frase pronta para anotar.', ir: '#/{curso}/aulas' },
    ],
  },
  {
    dia: '2026-12-17', itens: [
      { versao: 65, titulo: 'Fogo no descanso', destaque: 3, texto: 'No dia de descanso, a chama dorme com uma lua.', ir: '#/perfil' },
      { versao: 64, titulo: 'Enfeites para os amigos', texto: 'Sua moldura e seu título na ficha pública e no rank.', ir: '#/comunidade', soComNuvem: true },
      { versao: 63, titulo: 'Moldura na foto', destaque: 2, texto: 'Escolha uma e ganhe as melhores estudando.', ir: '#/personalizar' },
      { versao: 63, titulo: 'Título no perfil', destaque: 4, texto: 'De "Mente curiosa" a "Lenda viva".', ir: '#/personalizar' },
      { versao: 62, titulo: 'Fogo que evolui', destaque: 1, texto: 'A chama muda de forma e de cor com a sua sequência.', ir: '#/perfil' },
      { versao: 59, titulo: 'Perfil com foto', destaque: 5, texto: 'Escolha uma foto ou um desenho. Funciona sem conta.', acao: 'editarPerfil' },
      { versao: 59, titulo: 'Meu perfil', texto: 'Seu XP, suas conquistas e projetos numa página só.', ir: '#/perfil' },
      { versao: 59, titulo: 'Link do seu perfil', texto: 'Ligue o perfil público e mande o link aos amigos.', ir: '#/perfil', soComNuvem: true },
      { versao: 58, titulo: 'Novidades mais curtas', texto: 'Só 3 por vez, e agora a janela abre sempre.', ir: '#/novidades' },
      { versao: 57, titulo: 'Menu mais limpo', destaque: 6, texto: 'O essencial no menu; o resto fica na bolinha do perfil.', acao: 'perfil' },
      { versao: 57, titulo: 'Ajustes em seções', texto: 'Cada assunto abre sozinho, com atalhos no topo.', ir: '#/ajustes' },
      { versao: 56, titulo: 'Nuvem que salva sozinha', destaque: 4, texto: 'O progresso vai para a nuvem segundos depois de mudar.', ir: '#/ajustes/conta', soComNuvem: true },
      { versao: 56, titulo: 'Voltar no tempo', texto: 'Volte para uma versão anterior guardada na nuvem.', ir: '#/ajustes/conta', soComNuvem: true },
      { versao: 55, titulo: 'Telas do celular', destaque: 7, texto: 'Arrumamos textos cortados e botões apertados.', ir: '#/{curso}/exercicios' },
      { versao: 53, titulo: 'O que o Constante faz', texto: 'Todas as funções numa tela, para você experimentar.', ir: '#/funcoes' },
      { versao: 53, titulo: 'Dica do dia', texto: 'Na tela Hoje, uma função diferente por dia.', ir: '#/{curso}/hoje' },
      { versao: 47, titulo: 'Comunidade e rank', texto: 'Perfis de amigos e o rank da semana, se você quiser.', ir: '#/comunidade', soComNuvem: true },
      { versao: 45, titulo: 'Conta grátis (opcional)', texto: 'Entre e continue os estudos em outro aparelho.', ir: '#/ajustes/conta', soComNuvem: true },
      { versao: 42, titulo: 'Histórico novo', texto: 'Tudo o que você assistiu, dia a dia, com a capa.', ir: '#/historico' },
      { versao: 40, titulo: 'Continuar o vídeo', texto: 'Volte ao minuto exato em que você parou.', ir: '#/{curso}/hoje' },
      { versao: 38, titulo: 'Foco salvo na hora', texto: 'O foco entra nas Estatísticas assim que você pausa.', ir: '#/estatisticas' },
      { versao: 37, titulo: 'Frases na pausa', texto: 'Uma frase para descansar de verdade.', ir: '#/{curso}/hoje' },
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
  mostradaNestaAbertura: false,   // uma vez por carregamento da página
  // (só para testes: finge outro dia com sessionStorage 'constante:teste-dia' = 'AAAA-MM-DD')
  diaFixo: (() => { try { return sessionStorage.getItem('constante:teste-dia') || ''; } catch { return ''; } })(),

  // Hoje no fuso de Brasília: AAAA-MM-DD.
  hoje() {
    if (this.diaFixo) return this.diaFixo;
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch { return chaveDia(); }
  },
  // O que fica guardado é sempre o build (147, 148...). Se vier escrito como a versão ('2.0'), vira o build dela:
  // na série 2.x os dois sobem juntos, a partir do 2.0 = build 148.
  build(v) { const m = /^(\d+)\.(\d+)$/.exec(v); return !m ? Number(v) || 0 : m[1] === '2' ? 148 + Number(m[2]) : VERSAO.site; },
  ler() {
    try {
      const s = JSON.parse(localStorage.getItem(CHAVE_NOVIDADES) || '{}') || {};
      if (s.vistoVersao != null) s.vistoVersao = this.build(s.vistoVersao);
      if (s.escondido) s.escondido = { ...s.escondido, versao: this.build(s.escondido.versao) };
      return s;
    } catch { return {}; }
  },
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
  // Só o que está na frente da pessoa neste instante: outra janela, uma comemoração ou um vídeo tocando.
  ocupado: () => Boolean($('dialog[open]') || $('.festa') || BoasVindas.esperando() || (rota().aba === 'assistir' && Assistir.player?.getPlayerState?.() === 1)),
  // Primeira visita: nesta abertura, só as boas-vindas. Na próxima, as novidades de hoje já aparecem.
  primeiraVisita() { this.gravar({ ultimoDia: this.hoje(), vistoVersao: this.maiorVersao() }); },

  // Chamado uma vez por carregamento. Se não der agora, tenta de novo sozinho (não depende de trocar de tela).
  talvezMostrar() {
    clearTimeout(this.relogio);
    if (this.mostradaNestaAbertura || Estado.primeiraVez || Estado.bloqueado || !Estado.dados.config || Estado.dados.config.mostrarNovidades === false) return;
    const c = this.conteudo();
    if (!c.hoje.length) return;
    if (this.ocupado()) { this.relogio = setTimeout(() => this.talvezMostrar(), 1000); return; }
    this.mostradaNestaAbertura = true;
    this.abrir(c);
  },
  // As 3 da janela: primeiro as marcadas com destaque, depois as mais novas.
  principais: lista => [...lista].sort((a, b) => (a.destaque || 9) - (b.destaque || 9) || (b.versao || VERSAO.site) - (a.versao || VERSAO.site)).slice(0, 3),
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
  abrir({ hoje, perdidos, soNovas }) {
    const d = $('#novidades');
    if (!d) return;
    const hojeDia = this.hoje(), tres = this.principais(hoje), resto = hoje.length - tres.length;
    const linha = texto => `<a href="#/novidades" data-novidade="ver">${texto}</a>`;
    d.innerHTML = `<div class="pausa-cartao novidades-cartao curta" role="document">
      <button class="botao-icone pausa-fechar" data-novidade="fechar" aria-label="Fechar">${icone('fechar')}</button>
      <h2 id="novidades-titulo">${icone('faisca')}${soNovas ? 'Acabou de chegar' : 'Novidades de hoje'}</h2>
      <ul class="novidades-lista">${tres.map(i => this.itemHtml({ ...i, dia: hojeDia })).join('')}</ul>
      <div class="novidades-links">${resto > 0 ? linha(`e mais ${plural(resto, 'novidade', 'novidades')}`) : ''}${perdidos.length ? linha(`+${plural(perdidos.length, 'novidade', 'novidades')} dos últimos dias`) : ''}${linha('Ver tudo')}</div>
      <div class="acoes"><button class="botao" data-novidade="hoje">Não mostrar mais hoje</button><button class="botao principal" data-novidade="fechar">Fechar</button></div>
    </div>`;
    // Só uma escolha de verdade (Fechar, X, "Não mostrar mais hoje", um link ou "Experimentar") conta
    // como visto: o pontinho da bolinha apaga. Esc ou clicar fora só fecham agora, sem marcar nada.
    // Nenhum dos dois impede a janela de voltar na próxima abertura do site.
    d.onclick = e => {
      const b = e.target.closest('[data-novidade], [data-acao]');
      if (!b) return;
      this.gravar({ ultimoDia: hojeDia });
      this.marcarVistas();
      if (b.dataset.novidade === 'hoje') this.gravar({ escondido: { dia: hojeDia, versao: VERSAO.site } });
      if (b.dataset.novidade) d.close();
    };
    d.oncancel = null;   // Esc fecha, sem marcar
    fecharAoClicarFora(d, '.pausa-cartao', () => { d.oncancel?.(); d.close(); });   // a mesma janela das boas-vindas
    const devolverFoco = lembrarFoco();
    d.onclose = () => { if (rota().aba !== 'assistir') desenhar(); devolverFoco(); };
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
