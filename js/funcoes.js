/* =====================================================================
   O QUE O CONSTANTE FAZ (e a Dica do dia)
   ---------------------------------------------------------------------
   Todas as funções do site, uma por cartão, com um botão "Experimentar"
   que leva direto para a tela dela. A Dica do dia (tela Hoje) mostra
   uma destas por dia, sem repetir a mesma em dias seguidos.

   Para acrescentar uma função: uma linha nova em FUNCOES.
     icone  -> um nome de ICONES (js/interface.js)
     ir     -> o endereço ('{curso}' vira o último curso aberto)
     acao   -> em vez de ir: 'paleta' (Ctrl + K), 'tema', 'perfil' (o menu da bolinha) ou 'editarPerfil'
     soComNuvem -> só aparece com a nuvem configurada
   ---------------------------------------------------------------------
   Os campos abaixo servem só ao MODO SIMPLES (js/descoberta.js): o menu,
   a barra do celular e o Ctrl+K dele saem desta lista. No modo "Mostrar
   tudo", os menus são os da v116 (js/telas-plataforma.js e js/perfil.js).
     menu   -> 'lateral' (menu principal) ou 'perfil' (menu da bolinha)
     rotulo -> o nome curto no menu (sem ele, vale o titulo)
     tipo   -> 'essencial' aparece sempre no simples. Sem tipo, fica no "Mais" e no Ctrl+K
     barra  -> na barra do celular do simples: 'ambos' ou 'simples'
     aba    -> a aba de curso que esta função controla ('estatisticas', 'conquistas', 'exercicios')
     pos    -> a ordem no menu
     visivel -> função que diz se pode aparecer agora (ex.: Comunidade só com conta)
     naPagina: false -> só para o menu: fora desta página, da Dica do dia e do grupo "Funções" do Ctrl+K
   ===================================================================== */

const FUNCOES = [
  { id: 'inicio', icone: 'hoje', titulo: 'Tela inicial', rotulo: 'Início', texto: 'O próximo passo do dia, o foguinho e os seus cursos, numa tela só.', ir: '#/', menu: 'lateral', tipo: 'essencial', barra: 'ambos', pos: 1, naPagina: false },
  { id: 'aulas', icone: 'play', titulo: 'Aulas', texto: 'As aulas do curso que você está fazendo, na ordem certa.', ir: '#/{curso}/aulas', menu: 'lateral', tipo: 'essencial', barra: 'simples', pos: 2, naPagina: false },
  { id: 'cursos', icone: 'mapa', titulo: 'Cursos com caminho certo', texto: 'Cada curso mostra as aulas na ordem e quanto você já andou, para você nunca se perder.', ir: '#/' },
  { id: 'curso-python', icone: 'python', titulo: 'Curso só de Python', texto: 'Para quem quer só a linguagem. As aulas em comum com o curso de IA já aparecem feitas.', ir: '#/py' },
  { id: 'curso-ingles', icone: 'idioma', titulo: 'Curso de Inglês em cartões', texto: 'Mais de 4 mil palavras do A1 ao B2, com exemplo e a palavra para você escrever. O site lê em inglês com a voz do navegador; as mais naturais estão no Edge e no Chrome.', ir: '#/ingles' , rotulo: 'Cartões', menu: 'lateral', tipo: 'essencial', barra: 'simples', pos: 3 },
  { id: 'colecoes-ingles', icone: 'lista', titulo: 'Slang e phrasal verbs', texto: '720 gírias e expressões de hoje e 360 phrasal verbs, além do vocabulário. Você escolhe o que estudar, e o vulgar pode ser escondido.', ir: '#/ingles/colecoes' },
  { id: 'teste-nivel', icone: 'alvo', titulo: 'Teste de nível no Inglês', texto: 'Em uns 3 minutos o site estima seu nível de vocabulário e você começa por ele, sem estudar de novo o que já sabe. Só você vê.', ir: '#/ingles/teste' },
  { id: 'repeticao', icone: 'cartas', titulo: 'Repetição espaçada', texto: 'Cada palavra volta quando você está perto de esquecer, para lembrar 9 em cada 10 com pouco tempo por dia.', ir: '#/ingles/estatisticas' },
  { id: 'assistir', icone: 'play', titulo: 'Assistir aqui mesmo', texto: 'Os vídeos tocam dentro do site e a aula se marca sozinha quando você vê 90% dela.', ir: '#/{curso}/aulas' },
  { id: 'continuar', icone: 'iniciar', titulo: 'Continuar de onde parou', texto: 'Parou um vídeo no meio? O Próximo passo leva você de volta ao minuto exato.', ir: '#/{curso}/hoje' },
  { id: 'pomodoro', icone: 'relogio', titulo: 'Pomodoro', texto: 'Um relógio de foco: 25 minutos estudando e uma pausa curta, para render sem cansar.', ir: '#/{curso}/hoje' , tipo: 'essencial' },
  { id: 'pausa', icone: 'lua', titulo: 'Pausa de verdade', texto: 'Na pausa, a tela escurece e mostra uma frase para descansar, e nada recomeça sozinho.', ir: '#/{curso}/hoje' },
  { id: 'foguinho', icone: 'fogo', titulo: 'Foguinho e dia mínimo', texto: 'Estude um pouco por dia para manter a sequência; dias difíceis e descansos não quebram tudo.', ir: '#/' , tipo: 'essencial' },
  { id: 'fogo-evolui', icone: 'fogo', titulo: 'Fogo que evolui', texto: 'A chama muda com a sua sequência: azul aos 30 dias, roxa aos 100 e dourada em um ano.', ir: '#/perfil' },
  { id: 'estatisticas', icone: 'grafico', titulo: 'Estatísticas', texto: 'Veja quanto você focou por dia, por curso e por aula, e apague uma sessão marcada sem querer.', ir: '#/estatisticas' , menu: 'lateral', barra: 'tudo', aba: 'estatisticas', pos: 5 },
  { id: 'previsao', icone: 'bandeira', titulo: 'Quando você termina', texto: 'Uma estimativa para cada curso, pelo seu ritmo real e já contando o descanso.', ir: '#/{curso}/estatisticas' },
  { id: 'horario', icone: 'sol', titulo: 'Seu melhor horário', texto: 'Em que parte do dia você rende mais, com um botão para usar no lembrete.', ir: '#/estatisticas' },
  { id: 'historico', icone: 'lista', titulo: 'Histórico', texto: 'Tudo o que você assistiu, dia a dia, com busca e o quanto viu de cada vídeo.', ir: '#/historico' , menu: 'lateral', barra: 'tudo', pos: 4 },
  { id: 'conquistas', icone: 'trofeu', titulo: 'Conquistas', texto: 'Medalhas com cor e desenho por nível, que você ganha conforme estuda.', ir: '#/conquistas' , menu: 'lateral', barra: 'tudo', aba: 'conquistas', pos: 6 },
  { id: 'exercicios', icone: 'codigo', titulo: 'Exercício do dia', texto: 'Um exercício escolhido pelo que você já estudou, com dica e gabarito para conferir.', ir: '#/{curso}/exercicios' , aba: 'exercicios' },
  { id: 'pratica', icone: 'alvo', titulo: 'Prática obrigatória', texto: 'A cada 5 vídeos novos, 1 exercício rápido para fixar; a cada 12, um mini-projeto.', ir: '#/{curso}/exercicios' },
  { id: 'travado', icone: 'ideia', titulo: 'Estou travado', texto: 'Ajuda em 3 degraus, do empurrãozinho à solução comentada, sem perder XP.', ir: '#/{curso}/exercicios' },
  { id: 'caderno', icone: 'caderno', titulo: 'Caderno de erros', texto: 'O que ficou confuso entra sozinho e volta em 2, 7 e 21 dias, até ficar fácil.', ir: '#/caderno' , menu: 'perfil', pos: 22 },
  { id: 'projetos', icone: 'bandeira', titulo: 'Projetos', texto: 'A sua vitrine com o que você já construiu e a lista do que você já sabe fazer.', ir: '#/projetos' , menu: 'lateral', pos: 7 },
  { id: 'missoes', icone: 'alvo', titulo: 'Missões da semana', texto: 'Três metas leves toda segunda-feira, no seu ritmo. Dá para trocar uma, e nada se perde.', ir: '#/{curso}/hoje' },
  { id: 'chefao', icone: 'bandeira', titulo: 'Chefão do módulo', texto: 'Terminou os vídeos de um módulo? Um desafio maior espera por você, se quiser.', ir: '#/{curso}/aulas' },
  { id: 'retrospectiva', icone: 'agenda', titulo: 'Retrospectiva do mês', texto: 'O que você fez no mês, em cartões, com uma imagem para guardar.', ir: '#/retrospectiva' , menu: 'perfil', pos: 23 },
  { id: 'curriculo', icone: 'nota', titulo: 'Currículo', texto: 'Um currículo de uma página, em PDF ou Word, e a comparação com o texto da vaga.', ir: '#/carreira' , rotulo: 'Currículo e carreira', menu: 'perfil', pos: 24 },
  { id: 'portfolio', icone: 'link', titulo: 'Portfólio e README', texto: 'Uma página sua em um arquivo só, e o README de cada projeto para o GitHub.', ir: '#/carreira/portfolio' },
  { id: 'ambiente', icone: 'ferramenta', titulo: 'Preparar ambiente', texto: 'O que instalar em cada curso, com o link oficial e como conferir que deu certo.', ir: '#/{curso}/ambiente' },
  { id: 'revisoes', icone: 'certo', titulo: 'Resumo e revisões', texto: 'Escreva o que ficou de cada aula, e o site lembra você de revisar na hora certa.', ir: '#/{curso}/aulas' },
  { id: 'minicheck', icone: 'rosto-bom', titulo: 'Mini-check da aula', texto: 'Depois do vídeo, três toques para dizer se entendeu e um começo de frase para anotar.', ir: '#/{curso}/aulas' , tipo: 'essencial' },
  { id: 'diario', icone: 'nota', titulo: 'Diário', texto: 'Anote o que aprendeu a cada dia e escreva uma carta para você ler no futuro.', ir: '#/diario' , menu: 'perfil', pos: 21 },
  { id: 'plano', icone: 'agenda', titulo: 'Plano se-então', texto: 'Decida antes a hora e o lugar de estudar: isso ajuda muito a começar.', ir: '#/' },
  { id: 'busca', icone: 'lupa', titulo: 'Busca rápida', texto: 'Aperte Ctrl + K para ir a qualquer curso, página ou aula sem procurar no menu.', acao: 'paleta' , tipo: 'essencial' },
  { id: 'copia', icone: 'baixar', titulo: 'Cópia de segurança', texto: 'Baixe um arquivo com todo o seu progresso, para guardar ou levar para outro aparelho.', ir: '#/ajustes/copia' },
  { id: 'tema', icone: 'sol', titulo: 'Tema claro ou escuro', texto: 'Escolha o visual que cansa menos os seus olhos.', acao: 'tema' },
  { id: 'perfil', icone: 'pessoa', titulo: 'Meu perfil', texto: 'Seu nível, XP, conquistas e projetos numa página só, com o que você já sabe fazer.', ir: '#/perfil' , tipo: 'essencial' },
  { id: 'foto', icone: 'lapis', titulo: 'Foto ou desenho', texto: 'Escolha uma imagem do aparelho ou um desenho pronto. Sem conta, ela nunca sai daqui.', acao: 'editarPerfil' },
  { id: 'moldura', icone: 'estrela', titulo: 'Personalizar perfil', texto: '20 estilos de letra e 32 cores para o nome, 61 molduras desenhadas como decoração de avatar (gatos, asas, coroas, planetas…), tags, insígnias dos cursos e título, com prévia ao vivo. Alguns já vêm liberados, os melhores você ganha estudando, e alguns são presentes exclusivos do dono do site (só enfeite, não mudam XP nem rank).', ir: '#/personalizar' , rotulo: 'Personalizar perfil', menu: 'perfil', pos: 26 },
  { id: 'conta', icone: 'cadeado', titulo: 'Conta e nuvem', texto: 'O progresso vai sozinho para a nuvem, e você continua em outro aparelho. É grátis e opcional.', ir: '#/ajustes/conta', soComNuvem: true },
  { id: 'publico', icone: 'link', titulo: 'Perfil público', texto: 'Se você ligar, qualquer pessoa com o link vê a sua ficha, sem precisar de conta.', ir: '#/perfil', soComNuvem: true },
  { id: 'comunidade', icone: 'pessoas', titulo: 'Comunidade e rank', texto: 'Veja perfis de amigos e o rank da semana, só se você quiser participar.', ir: '#/comunidade', soComNuvem: true , menu: 'perfil', pos: 25, visivel: () => Comunidade.visivel() },
  { id: 'novidades', icone: 'faisca', titulo: 'Novidades', texto: 'O que mudou no site, dia a dia, com um botão para experimentar cada coisa.', ir: '#/novidades' , menu: 'perfil', tipo: 'essencial', pos: 27 },
  { id: 'rotina', icone: 'agenda', titulo: 'Rotina', texto: 'Plano se-então, dia de descanso e o seu melhor horário, numa tela com três abas.', ir: '#/rotina', menu: 'lateral', pos: 8, naPagina: false },
  { id: 'ajustes', icone: 'ajustes', titulo: 'Ajustes', texto: 'Tempos do Pomodoro, o que fecha o dia, tema, modo simples e cópia de segurança.', ir: '#/ajustes', menu: 'lateral', tipo: 'essencial', pos: 9, naPagina: false },
  { id: 'funcoes', icone: 'ideia', titulo: 'O que o Constante faz', rotulo: 'O que ele faz', texto: 'Todas as funções do site numa tela, cada uma com um botão para experimentar.', ir: '#/funcoes', menu: 'perfil', tipo: 'essencial', pos: 28, naPagina: false },
];
const funcoesVisiveis = () => FUNCOES.filter(f => (!f.soComNuvem || Nuvem.configurada()) && f.naPagina !== false);

// Vai para a tela de uma função ou novidade. '{curso}' vira o último curso aberto.
function experimentar(x) {
  if (!x) return;
  if ($('#janela')?.open) Interface.fechar();
  if ($('#novidades')?.open) $('#novidades').close();
  if (x.acao === 'paleta') return Acoes.paleta();
  if (x.acao === 'tema') return Acoes.tema();
  if (x.acao === 'editarPerfil') return Acoes.editarPerfil();
  if (x.acao === 'perfil') return Acoes.menuPerfil('', $$('.botao-perfil').find(b => b.offsetParent));
  if (x.ir) location.hash = x.ir.replace('{curso}', ultimoCurso()?.id || '');
}
const botaoExperimentar = id => `<button class="botao pequeno" data-acao="experimentar" data-id="${esc(id)}">${icone('iniciar')}Experimentar</button>`;

function telaFuncoes() {
  return `<div class="titulo-tela"><div><h1>O que o Constante faz</h1><p class="suave">Tudo o que dá para fazer no site, em poucas palavras. Toque em "Experimentar" para ir direto.</p></div>
      <a class="botao" href="#/novidades">${icone('faisca')}Novidades</a></div>
    <ul class="funcoes">${funcoesVisiveis().map(f => `<li class="cartao"><span class="funcao-icone">${icone(f.icone)}</span><div><h2>${esc(f.titulo)}</h2><p class="suave">${esc(f.texto)}</p>${botaoExperimentar('f:' + f.id)}</div></li>`).join('')}</ul>`;
}

/* ---------- Dica do dia (tela Hoje) ---------- */
const CHAVE_DICA = 'constante:dica-fechada';
// Uma função por dia: dias seguidos nunca repetem a mesma (o número do dia muda de 1 em 1).
function dicaDoDia() {
  const lista = funcoesVisiveis().filter(f => f.id !== 'novidades'), dia = Math.floor(dataDaChave(chaveDia()).getTime() / 864e5);
  return lista.length ? lista[((dia % lista.length) + lista.length) % lista.length] : null;
}
function cartaoDicaDoDia() {
  if (Estado.dados.config.dicaDoDia === false) return '';
  try { if (localStorage.getItem(CHAVE_DICA) === chaveDia()) return ''; } catch { /* segue */ }
  const f = dicaDoDia();
  if (!f) return '';
  return `<section class="cartao dica-dia"><span class="funcao-icone">${icone(f.icone)}</span><div><p class="miudo">Dica do dia</p><h3>${esc(f.titulo)}</h3><p class="suave">${esc(f.texto)}</p>${botaoExperimentar('f:' + f.id)}</div>
    <button class="botao-icone" data-acao="fecharDica" aria-label="Fechar a dica de hoje" data-dica="Fechar (volta amanhã)">${icone('fechar')}</button></section>`;
}
