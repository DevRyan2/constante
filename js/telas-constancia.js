/* =====================================================================
   TELAS DA CONSTÂNCIA: próximo passo, avisos gentis, dia difícil, plano
   e arquivo de agenda. As contas ficam em constancia.js.
   ===================================================================== */

/* ---------- próximo passo: uma ação clara, com um botão grande ---------- */

// O que estudar agora: { prox, titulo, detalhe, miniatura, botao }.
// Mostra sempre o próximo vídeo, com o Pomodoro parado, rodando ou pausado. O Pomodoro aparece à parte, em focoDeAgora().
// O vídeo começado e não concluído mais recente (menos de 90% visto de verdade): { curso, video, pos } ou null.
// Os outros ficam em "Continuar assistindo", no Histórico.
const continuarVideo = cursos => Historico.continuar(cursos)[0] || null;
// Curso do Próximo passo fora de um curso: o da atividade mais recente, entre TODOS (Historico.atividades, js/historico.js).
// O Inglês só entra se há cartão para hoje. Sem atividade nenhuma: o último curso aberto.
const cursoDaVez = () => Historico.atividades().find(a => !ehCursoCartoes(a.curso) || cartoesDeHoje().total)?.curso || ultimoCurso();
// O mesmo, só entre os cursos de vídeo do catálogo (sem Inglês e sem Cederj).
const cursoDoPasso = () => Historico.atividades().find(a => listaDeCursos().includes(a.curso))?.curso || ultimoCurso();
// O vídeo em que você estava neste curso: { curso, video, pos, tarefa } ou null.
// Nos cursos de vídeo: o último que você abriu e não terminou; senão, o parado no meio mais recente.
// No Cederj: só se nada foi feito no plano depois dele. Aí quem manda é a próxima tarefa.
function videoDaVez(curso) {
  if (ehCursoCartoes(curso)) return null;
  const aberto = Historico.emAberto(curso);
  if (ehCursoPlano(curso)) return aberto && aberto.quando >= Planos.por[curso.id].dados.ultimaAtividade() ? aberto : null;
  return aberto && !Pratica.bloqueia(curso, aberto.video) ? aberto : continuarVideo([curso]);
}
// "a Aula #07", "o Exercício #12" ou o título entre aspas.
function nomeComArtigo(v) {
  const r = rotuloDoVideo(v);
  return /^Aula/.test(r) ? `a ${r}` : /^(Exercício|Desafio)/.test(r) ? `o ${r}` : `"${r}"`;
}

function passoDeAgora(curso) {
  if (ehCursoCartoes(curso)) return { titulo: 'Estudar cartões', detalhe: '', link: '#/ingles/estudar', botao: `<a class="botao principal grande" href="#/ingles/estudar">${icone('iniciar')}Estudar cartões</a>` };
  // Vídeo começado e não terminado: vem antes de tudo (continuar nunca é travado pela prática).
  const parado = videoDaVez(curso);
  if (parado) {
    const { video: v, pos, tarefa } = parado, rotulo = rotuloDoVideo(v), link = linkAssistir(curso, v, tarefa);
    return { prox: { video: v, continuar: true }, link, titulo: `Continuar: ${rotulo}${pos ? `, parei em ${minuto(pos)}` : ''}`, detalhe: rotulo !== v.titulo ? v.titulo : pos ? 'Você parou no meio deste vídeo.' : 'O último vídeo que você abriu.',
      miniatura: miniatura(curso, v, 'grande', tarefa), botao: `<a class="botao principal grande" href="${esc(link)}" ${abreFora(curso, v)} data-dica="Abre o vídeo${pos ? ` em ${minuto(pos)}` : ''}">${icone('iniciar')}Continuar</a>` };
  }
  if (ehCursoPlano(curso)) return Planos.com(curso.id, passoDoCederj);   // js/telas-cederj.js
  // Prática pendente: o próximo passo é ela (o vídeo novo espera).
  const trava = Pratica.trava(curso);
  if (trava) return { titulo: trava.tipo === 'desafio' ? 'Antes de seguir: 1 desafio' : 'Antes de seguir: 1 prática de 10 min', detalhe: `Você concluiu ${trava.feitos} vídeos. Aulas já vistas, revisões e o Pomodoro continuam abertos.`,
    botao: `<button class="botao principal grande" data-acao="abrirPratica" data-id="${curso.id}">${icone('iniciar')}Fazer a prática</button>` };
  const prox = Progresso.proximo(curso);
  if (!prox) {
    const vazio = !curso.videos.length;
    return { titulo: vazio ? 'Aguardando seus vídeos' : 'Você passou por tudo neste curso', detalhe: vazio ? `Quando a lista de ${curso.nome} chegar, o próximo vídeo aparece aqui. O Pomodoro já funciona.` : 'Agora é a vez de praticar o que você aprendeu.', botao: `<button class="botao principal grande" data-acao="pomoComecar">${icone('iniciar')}Começar um foco</button>` };
  }
  // Item do mapa com vídeo ainda não visto: o botão abre o vídeo. Depois dele, abre o material de leitura.
  const { modulo, item } = prox, video = prox.video || Progresso.videoDoItem(curso, item), link = video ? linkAssistir(curso, video) : item.link, fora = video ? abreFora(curso, video) : 'target="_blank" rel="noopener"';
  const detalhe = [modulo.nome, item && `fase ${Progresso.faseNoMapa(curso, modulo.id)}`, item && video && `vídeo: ${video.titulo}`, video && Progresso.duracaoTexto(curso, video)].filter(Boolean).join(', ');
  const miolo = `${icone('iniciar')}Começar`;
  return { prox, titulo: item ? item.nome : video.titulo, detalhe, miniatura: video ? miniatura(curso, video, 'grande') : '',
    botao: link ? `<a class="botao principal grande" href="${esc(link)}" ${fora} data-acao="comecar" data-id="${curso.id}" data-dica="Abre ${video ? 'o vídeo' : 'o material'} e liga o Pomodoro" ${video ? `data-abriu="${video.id}" data-do-curso="${curso.id}"` : ''}>${miolo}</a>` : `<button class="botao principal grande" data-acao="comecar" data-id="${curso.id}">${miolo}</button>` };
}

// Com o Pomodoro ligado: uma linha de status e um botão, ao lado do "Começar". { linha, botao } ou null.
function focoDeAgora() {
  const p = Pomodoro.p;
  if (p.status === 'parado') return null;
  const tempo = `<time class="pomo-tempo">${relogio(Pomodoro.restante())}</time>`, rodando = p.status === 'rodando';
  if (p.fase === 'foco') {
    const assunto = `. Estudando: <span data-contexto="livre">${esc(Contexto.texto() || 'livre')}</span>`;
    return {
      linha: `${icone('relogio')}<span>${rodando ? `Foco rodando: faltam ${tempo}` : `Foco pausado, com ${tempo} pela frente`}${assunto}.</span>`,
      botao: `<button class="botao grande" data-acao="pomoAlternar" data-id="passo">${icone(rodando ? 'pausar' : 'iniciar')}${rodando ? 'Pausar o foco' : 'Continuar o foco'}</button>`,
    };
  }
  return {
    linha: `${icone('lua')}<span>${NOMES_FASE[p.fase]}${rodando ? `: faltam ${tempo}` : `, pausada com ${tempo}`}. Levante, beba água e descanse os olhos.</span>`,
    botao: `<button class="botao grande" data-acao="pomoComecar">${icone('iniciar')}Voltar ao foco</button>`,
  };
}

// Aparecem com o Pomodoro parado, rodando ou pausado. Cada um pode ser desligado em Ajustes.
const botaoCinco = () => apoio().cinco ? `<button class="botao" data-acao="soCinco">${icone('relogio')}Só ${apoio().cincoMinutos} minutos</button>` : '';
// Com o dia já fechado, o clique só tranquiliza (veja Acoes.diaDificil).
const botaoDificil = () => apoio().minimo ? `<button class="botao" data-acao="diaDificil">${icone('lua')}Hoje foi difícil</button>` : '';

// O cartão só aparece na tela inicial depois do primeiro vídeo assistido, em qualquer curso.
const jaAssistiu = () => Progresso.datasDeVideos().length > 0;
const mostrarPasso = () => !apoio().passoDepois || jaAssistiu() || Boolean(continuarVideo(listaDeCursos()));   // um vídeo começado também conta
const temPasso = () => mostrarPasso() || !listaDeCursos().includes(cursoDaVez());   // ou a última atividade foi no Cederj ou no Inglês

// No lugar do "Próximo passo", antes do primeiro vídeo.
const chamadaInicial = () => `<section class="cartao passo no-inicio chamada">
    <div class="passo-topo"><h2>Escolha um curso para começar</h2></div>
    <p class="suave">Abra um dos cursos abaixo e assista ao primeiro vídeo. Depois disso, o seu próximo passo aparece aqui.</p>
    <div class="acoes"><button class="botao principal" data-acao="verCursos">${icone('seta')}Ver os cursos</button></div>
  </section>`;

// O cartão da tela inicial: o curso é o da atividade mais recente.
function cartaoDaVez(extra = '') {
  const curso = cursoDaVez();
  if (ehCursoCartoes(curso)) return cartaoEstudarCartoes();   // js/descoberta.js
  return ehCursoPlano(curso) || mostrarPasso() ? cartaoPasso(curso, { inicio: true, extra }) : chamadaInicial();
}
function cartaoPasso(curso, { inicio = false, extra = '' } = {}) {
  const passo = passoDeAgora(curso), fechou = Progresso.sequencia().fechouHoje, { prox } = passo, foco = focoDeAgora(), plano = ehCursoPlano(curso);   // Cederj: o "Dia ruim" e as tarefas ficam na tela Hoje dele
  const detalhes = !prox ? '' : prox.video
    ? `<button class="botao" data-acao="video" data-id="${prox.video.id}">${icone('certo')}Já assisti</button><button class="botao" data-acao="abrirVideo" data-id="${prox.video.id}">${icone('nota')}Anotações</button>`
    : `<button class="botao" data-acao="itemRoadmap" data-id="${prox.item.id}">${icone('certo')}Já estudei</button><button class="botao" data-acao="abrirModulo" data-id="${prox.modulo.id}">${icone('mapa')}Ver no mapa</button>`;
  const seguinte = !inicio && prox?.item && Progresso.proximoVideo(curso);
  return `<section class="cartao passo ${inicio ? 'no-inicio' : ''} ${foco ? 'com-foco' : ''}">
    <div class="passo-topo"><h2>Próximo passo</h2>${inicio ? `<span class="continuar-curso">${iconeCurso(curso)}${esc(curso.nome)}</span>` : ''}</div>
    <div class="passo-corpo">${passo.miniatura || ''}<div class="passo-texto"><h3>${esc(passo.titulo)}</h3><p class="suave">${passo.detalheHtml || esc(passo.detalhe)}</p></div><div class="passo-botao">${passo.botao}${foco ? foco.botao : ''}</div></div>
    ${foco ? `<p class="passo-foco" role="status">${foco.linha}</p>` : ''}
    ${plano ? '</section>' : `<div class="acoes">${botaoCinco()}${botaoDificil()}${inicio ? '' : detalhes}</div>
    <p class="miudo estado">${fechou ? `${icone('certo')}<span>O dia de hoje está garantido. O que vier agora é extra.</span>` : Progresso.descansoHoje() ? `${icone('lua')}<span>Hoje é seu descanso. Estudar é opcional.</span>` : `${icone('fogo')}<span>Para fechar o dia: ${regraEmTexto()}.</span>`}</p>
    ${seguinte ? `<p class="miudo">Prefere seguir nos vídeos? O próximo é ${nomeDaAula(curso, seguinte, esc(seguinte.titulo), 'link')}</p>` : ''}${extra}
  </section>`}`;
}
// Versão pequena, para o painel das outras telas.
function cartaoPassoCurto(curso) {
  const passo = passoDeAgora(curso);
  return `<section class="cartao passo curto"><p class="suave">Próximo passo</p><h2>${esc(passo.titulo)}</h2>${passo.botao}</section>`;
}

/* ---------- um aviso por vez no topo ---------- */

const fraseDoPorque = () => apoio().porque && Estado.dados.porque.texto.trim() ? `<blockquote class="porque">${icone('coracao')}<span>${esc(Estado.dados.porque.texto.trim())}</span></blockquote>` : '';
const faixaGentil = (ic, titulo, texto, botoes = '', classe = '', extra = '') => `<div class="faixa gentil ${classe}" role="status"><span class="faixa-icone">${icone(ic)}</span><div><strong>${titulo}</strong><span>${texto}</span>${extra}</div>${botoes ? `<div class="acoes">${botoes}</div>` : ''}</div>`;

// "Depois" esconde o convite por 3 dias.
const adiado = nome => Estado.dados.avisos[nome] > chaveDia();

function avisoVolta() {
  const { fechado } = Estado.dados.dias[chaveDia()] || {}, fora = fechado ? 0 : Progresso.foraAntes(), a = apoio();
  if (!fora) return '';
  const seq = Progresso.sequencia(), segura = seq.atual ? ` Sua sequência de ${plural(seq.atual, 'dia', 'dias')} continua viva, com a ajuda dos congeladores.` : '';
  if (Progresso.ehRetorno()) {
    const videos = Progresso.datasDeVideos().length, foco = Progresso.totais().tudo, feito = [videos && plural(videos, 'vídeo', 'vídeos'), foco >= 60 && `${duracao(foco)} de foco`].filter(Boolean).join(' e ');
    return faixaGentil('sol', 'Que bom ver você de novo', `Tudo que você fez continua aqui${feito ? `: ${feito}` : ''}.${segura} Que tal ${a.retornoMinutos} minutos, sem pressa? Hoje isso já fecha o dia${Progresso.bonusHoje() ? ` e dá +${XP.volta} XP` : ''}.`,
      `<button class="botao principal" data-acao="sessaoLeve" data-id="${a.retornoMinutos}">${icone('iniciar')}Começar ${a.retornoMinutos} minutos</button>`, 'volta', rota().aba === 'inicio' ? '' : fraseDoPorque());
  }
  if (!a.gentil) return '';
  return faixaGentil('sol', 'Bom ver você aqui hoje', `${fora === 1 ? 'Um dia sem estudar não estraga nada.' : `${fora} dias longe não apagam o que você construiu.`} O que faz diferença é voltar, e você voltou.${segura}`, '', 'volta');
}

function avisoDoTopo(curso) {
  const { plano, porque, avisos, dias } = Estado.dados, hoje = dias[chaveDia()] || {}, a = apoio();
  const volta = avisoVolta();
  if (volta) return volta;
  if (hoje.dificil && !hoje.fechado) {
    return faixaGentil('lua', 'Hoje o dia é pequeno', `${ouLista(Progresso.condicoesMinimas().map(c => c.texto))} já ${apoio().minimoMinutos === 1 ? 'basta' : 'bastam'}. Um dia pequeno ainda conta.`,
      `<button class="botao principal" data-acao="sessaoLeve" data-id="${a.minimoMinutos}">${icone('iniciar')}${a.minimoMinutos} minutos</button><button class="botao" data-acao="diaNormal">Voltar ao dia normal</button>`, '', rota().aba === 'inicio' ? '' : fraseDoPorque());
  }
  if (Progresso.descansoHoje()) return faixaGentil('lua', 'Hoje é seu dia de descanso', 'Descansar faz parte do plano. Sua sequência continua amanhã de onde está.', hoje.descanso ? '<button class="botao" data-acao="desfazerDescanso">Desfazer</button>' : '');
  const carta = Progresso.cartaChegou(), semana = Progresso.semanaParaOlhar();
  if (carta) return faixaGentil('enviar', 'Chegou uma carta sua', `Você escreveu em ${dataCurta(carta.criada)} para ler agora.`, `<button class="botao principal" data-acao="lerCarta" data-id="${esc(carta.id)}">Abrir a carta</button>`);
  if (semana && Modo.permitido('diario')) return faixaGentil('agenda', 'Vamos olhar a semana?', 'Um minuto para ver o que você fez e escolher a próxima meta.', '<button class="botao" data-acao="pularSemana">Pular</button><button class="botao principal" data-acao="olharSemana">Olhar</button>');
  // Modo simples: os convites para escrever (plano, porquê, semana) não aparecem (só no "Mostrar tudo", como na v116).
  if (a.plano && !plano.criadoEm && !adiado('plano') && Modo.permitido('plano')) return faixaGentil('agenda', 'Monte seu plano em um minuto', 'Decidir antes a hora e o lugar ajuda muito a começar. Funciona assim: "Se eu terminar o jantar, então eu estudo 25 minutos no quarto".', `<button class="botao" data-acao="adiar" data-id="plano">Depois</button><button class="botao principal" data-acao="editarPlano">Montar meu plano</button>`);
  // O lembrete de backup não entra nesta fila: é uma linha discreta à parte (lembreteBackup, em telas-plataforma.js).
  const escala = avisoEscala(curso);
  if (escala) return escala;
  if (a.porque && !porque.texto.trim() && !adiado('porque') && Modo.permitido('plano')) return faixaGentil('coracao', 'Por que você está estudando?', 'Uma frase já serve. Ela aparece na tela inicial e nos dias difíceis.', `<button class="botao" data-acao="adiar" data-id="porque">Depois</button><a class="botao principal" href="#/diario">Escrever</a>`);
  return '';
}

/* ---------- consistência ---------- */

function textoConsistencia() {
  const c = Progresso.consistencia();
  return c.vazia ? null : { mes: `${c.mes} ${c.nova ? `${c.janela === 1 ? 'no primeiro dia' : `dos primeiros ${c.janela} dias`}` : 'dos últimos 30 dias'}`, semana: textoSemana(), pct: c.mes / c.janela * 100 };
}
// Vai dentro do cartão do foguinho.
function linhaConsistencia() {
  const t = apoio().consistencia && textoConsistencia();
  return t ? `<div class="consistencia"><div class="linha"><span>Estudei <b>${t.mes}</b></span><span>Semana: <b>${t.semana}</b></span></div>${barra(t.pct, 'Consistência')}</div>` : '';
}

/* ---------- dia difícil ---------- */

function janelaDificil() {
  const { plano } = Estado.dados, a = apoio(), usado = Progresso.descansoUsado(), prox = Progresso.proximoVideo(cursoAtual());
  const opcao = (acao, id, ic, titulo, texto) => `<button class="opcao" data-acao="${acao}" data-id="${id}">${icone(ic)}<span><strong>${titulo}</strong><small>${texto}</small></span></button>`;
  return `<h2>Um dia pequeno ainda conta</h2>
    <p class="suave">${plano.criadoEm && plano.obstaculo ? `Você já tinha combinado: se eu ${esc(plano.obstaculo)}, então eu faço ${esc(plano.saida)}.` : 'Dias assim acontecem com todo mundo. Escolha o menor passo possível.'}</p>
    ${fraseDoPorque()}
    <div class="opcoes">
      ${opcao('dificilFoco', a.minimoMinutos, 'relogio', `${a.minimoMinutos} minutos de foco`, 'Começa agora e fecha o dia')}
      ${opcao('dificilDepois', '', 'play', prox ? '1 vídeo' : 'Deixar para mais tarde', prox ? 'Assista quando der. Um só já fecha o dia' : 'O dia fica pequeno, e você escolhe a hora')}
      ${Progresso.revisoesDeHoje().length ? opcao('dificilRevisao', '', 'ideia', '1 revisão', 'Uma revisão rápida já fecha o dia') : ''}
      ${a.descanso && !usado ? opcao('descansarHoje', '', 'lua', 'Descansar hoje', 'Usa o descanso desta semana e guarda a sequência') : ''}
    </div>`;
}

/* ---------- plano se-então ---------- */

const PLANO_PADRAO = { obstaculo: 'estiver sem vontade ou com cansaço', saida: `só o dia mínimo` };
// Aceita "quarto" e "no meu quarto".
const comLugar = lugar => /^(em|n[oa]s?|num|numa|ao?s?|à|dentro|perto|aqui|lá)\s/i.test(lugar) ? lugar : `em ${lugar}`;
const fraseDoPlano = p => `Se <b>${esc(p.gatilho)}</b>, então eu estudo <b>${p.minutos} minutos</b>${p.local ? ` <b>${esc(comLugar(p.local))}</b>` : ''}.`;
const fraseDoObstaculo = p => p.obstaculo ? `Se eu <b>${esc(p.obstaculo)}</b>, então eu faço <b>${esc(p.saida || PLANO_PADRAO.saida)}</b>.` : '';

const opcoesDescanso = () => `<option value="">Sem descanso fixo</option>${[1, 2, 3, 4, 5, 6, 0].map(n => `<option value="${n}" ${Estado.dados.config.descanso.dia === String(n) ? 'selected' : ''}>${DIAS_INTEIROS[n]}</option>`).join('')}`;

function janelaPlano() {
  const p = Estado.dados.plano, novo = !p.criadoEm;
  const campo = (nome, rotulo, valor, exemplo, resto = '') => `<label class="campo"><span>${rotulo}</span><input type="text" name="${nome}" maxlength="80" placeholder="${exemplo}" value="${esc(valor)}" ${resto}></label>`;
  return `<h2>Meu plano</h2><p class="suave">Complete as frases do seu jeito. Dá para mudar quando quiser.</p>
    <form id="plano-form" class="plano-form">
      ${campo('gatilho', 'Se…', p.gatilho, 'eu terminar o jantar', 'required')}
      <div class="campos"><label class="campo"><span>então eu estudo</span><span class="com-sufixo"><input type="number" name="minutos" min="5" max="180" required value="${p.minutos}"> min</span></label>
      ${campo('local', 'Onde', p.local, 'no meu quarto')}
      <label class="campo"><span>Isso costuma ser às</span><input type="time" name="hora" required value="${esc(p.hora)}"></label></div>
      <h3>Para os dias difíceis</h3>
      ${campo('obstaculo', 'Se eu…', novo ? PLANO_PADRAO.obstaculo : p.obstaculo, PLANO_PADRAO.obstaculo)}
      ${campo('saida', 'então eu faço', novo ? `${PLANO_PADRAO.saida} (${apoio().minimoMinutos} minutos)` : p.saida, PLANO_PADRAO.saida)}
      ${apoio().descanso ? `<label class="campo"><span>Meu dia de descanso na semana</span><select name="descanso">${opcoesDescanso()}</select></label>` : ''}
      <label class="liga"><span>Lembrar no horário<small>No máximo 1 por dia, e só enquanto o site estiver aberto. Para receber com ele fechado, use o arquivo de agenda.</small></span><input type="checkbox" role="switch" name="lembrar" ${p.lembrar ? 'checked' : ''}></label>
      <div class="acoes fim"><button type="button" class="botao" data-acao="fecharJanela">Cancelar</button><button class="botao principal">Salvar plano</button></div>
    </form>`;
}

function janelaAgenda() {
  const { dia } = Estado.dados.config.descanso, p = Estado.dados.plano;
  return `<h2>Lembrete na agenda do celular</h2>
    <p>O site só consegue avisar sozinho enquanto está aberto. Este arquivo cria um evento às <b>${esc(p.hora)}</b>, todo dia, e quem avisa é a sua agenda.</p>
    ${apoio().descanso && dia !== '' ? `<label class="liga"><span>Pular ${DIAS_INTEIROS[dia]}, meu dia de descanso</span><input type="checkbox" role="switch" id="pular-descanso"></label>` : ''}
    <div class="acoes"><button class="botao principal" data-acao="baixarAgenda">${icone('baixar')}Baixar o arquivo .ics</button></div>
    <h3>Como colocar no Google Agenda</h3>
    <p class="miudo">O Google só importa esse arquivo pelo computador. Depois ele aparece no celular sozinho.</p>
    <ol class="passos">
      <li>No computador, abra <a href="https://calendar.google.com" target="_blank" rel="noopener">calendar.google.com</a> com a mesma conta do celular.</li>
      <li>Clique na engrenagem e em <b>Configurações</b>.</li>
      <li>No menu da esquerda, clique em <b>Importar e exportar</b>.</li>
      <li>Clique em <b>Selecione um arquivo do computador</b>, escolha <b>constante-plano.ics</b> e clique em <b>Importar</b>.</li>
      <li>No celular, abra o app Google Agenda e toque no evento. Confira se ele tem uma notificação na hora. Se não tiver, edite, adicione e salve para todos os eventos.</li>
    </ol>
    <p class="miudo">Mudou o horário do plano? Apague o evento antigo antes de importar o novo. Para parar os lembretes, é só apagar o evento.</p>`;
}

// Monta o arquivo no formato iCalendar, que o Google, a Apple e o Outlook entendem.
function arquivoAgenda({ pularDescanso = false, agora = new Date() } = {}) {
  const p = Estado.dados.plano, { dia } = Estado.dados.config.descanso, [h, m] = p.hora.split(':').map(Number);
  const dois = n => String(n).padStart(2, '0'), local = d => `${d.getFullYear()}${dois(d.getMonth() + 1)}${dois(d.getDate())}T${dois(d.getHours())}${dois(d.getMinutes())}00`;
  const limpo = t => String(t).replace(/\\/g, '\\\\').replace(/[;,]/g, x => `\\${x}`).replace(/\r?\n/g, '\\n');
  const pular = pularDescanso && dia !== '', inicio = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate(), h, m);
  // Começa no próximo horário que ainda não passou.
  while (inicio <= agora || (pular && inicio.getDay() === Number(dia))) inicio.setDate(inicio.getDate() + 1);
  const fim = new Date(inicio.getTime() + p.minutos * 60000), fuso = Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Sao_Paulo';
  const desvio = mes => -new Date(inicio.getFullYear(), mes, 1).getTimezoneOffset(), n = desvio(0), texto = `${n < 0 ? '-' : '+'}${dois(Math.floor(Math.abs(n) / 60))}${dois(Math.abs(n) % 60)}`;
  // Lugar com horário de verão: basta o nome do fuso, que as agendas conhecem.
  const regraFuso = desvio(0) === desvio(6) ? ['BEGIN:VTIMEZONE', `TZID:${fuso}`, 'BEGIN:STANDARD', 'DTSTART:19700101T000000', `TZOFFSETFROM:${texto}`, `TZOFFSETTO:${texto}`, 'END:STANDARD', 'END:VTIMEZONE'] : [];
  const semana = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'], plano = [fraseDoPlano(p), fraseDoObstaculo(p)].filter(Boolean).join('\n').replace(/<\/?b>/g, '');
  const simples = plano.replace(/&(amp|lt|gt|quot|#39);/g, (_, c) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" }[c]));
  const linhas = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Constante//Plano se-entao//PT-BR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-TIMEZONE:${fuso}`, ...regraFuso,
    'BEGIN:VEVENT', `UID:plano-${p.criadoEm}@constante`, `DTSTAMP:${agora.toISOString().replace(/[-:]|\.\d+/g, '')}`,
    `DTSTART;TZID=${fuso}:${local(inicio)}`, `DTEND;TZID=${fuso}:${local(fim)}`,
    pular ? `RRULE:FREQ=WEEKLY;BYDAY=${semana.filter((_, i) => i !== Number(dia)).join(',')}` : 'RRULE:FREQ=DAILY',
    `SUMMARY:${limpo(`Hora de estudar (${p.minutos} min)`)}`, `DESCRIPTION:${limpo(`${simples}\nUm dia pequeno ainda conta.`)}`, ...(p.local ? [`LOCATION:${limpo(p.local)}`] : []), 'TRANSP:TRANSPARENT',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Hora de estudar', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'];
  // O formato pede linhas de até 75 bytes. As maiores continuam na linha de baixo, depois de um espaço.
  const dobrar = linha => {
    const partes = ['']; let bytes = 0;
    for (const letra of linha) {
      const b = new TextEncoder().encode(letra).length;
      if (bytes + b > 73) { partes.push(''); bytes = 0; }
      partes[partes.length - 1] += letra; bytes += b;
    }
    return partes.join('\r\n ');
  };
  return `${linhas.map(dobrar).join('\r\n')}\r\n`;
}

// Roda de minuto em minuto, com o site aberto. No máximo um lembrete por dia.
function conferirLembrete(agora = new Date()) {
  const { plano, celebrados, dias } = Estado.dados, hoje = chaveDia(agora);
  if (!apoio().plano || !plano.lembrar || !plano.criadoEm || !plano.hora || celebrados.lembrete === hoje) return false;
  const [h, m] = plano.hora.split(':').map(Number), passou = agora.getHours() * 60 + agora.getMinutes() - h * 60 - m;
  if (passou < 0 || passou > 60 || dias[hoje]?.fechado || Progresso.descansoHoje() || Pomodoro.p.status !== 'parado') return false;
  celebrados.lembrete = hoje;
  Estado.salvar();
  const texto = `${plano.minutos} minutos${plano.local ? ` ${comLugar(plano.local)}` : ''}. Se hoje estiver difícil, ${apoio().minimo ? `${apoio().minimoMinutos} minutos já contam` : 'um passo pequeno já conta'}.`;
  const cartoes = lembreteDeCartoes();
  Aviso.mostrar('Chegou a hora que você escolheu', texto + cartoes, { ligado: true, marca: 'plano' });
  Interface.aviso(`Chegou a hora que você escolheu: ${texto}${cartoes}`, 'fogo', { tempo: 0, acoes: [{ texto: 'Começar', fazer: () => Acoes.pomoComecar() }, ...(cartoes ? [{ texto: 'Ver os cartões', fazer: () => { location.hash = '#/ingles/estudar'; } }] : []), { texto: 'Agora não' }] });
  return true;
}

/* ---------- o plano em cartão ---------- */

function cartaoPlano() {
  const p = Estado.dados.plano;
  if (!apoio().plano) return '';
  if (!p.criadoEm) return `<h2>Meu plano</h2><p class="suave">Ainda não montado. Escolha o momento do dia em que estudar fica mais fácil.</p><div class="acoes"><button class="botao" data-acao="editarPlano">Montar meu plano</button></div>`;
  return `<div class="titulo-secao"><h2>Meu plano</h2><span class="etiqueta">${icone('relogio')}${esc(p.hora)}</span></div>
    <p class="plano-frase">${fraseDoPlano(p)}</p>${p.obstaculo ? `<p class="suave plano-obstaculo">${fraseDoObstaculo(p)}</p>` : ''}
    <div class="acoes"><button class="botao" data-acao="editarPlano">Editar</button><button class="botao" data-acao="agenda">${icone('agenda')}Lembrete no celular</button></div>`;
}

/* ---------- ajustes ---------- */

function ajustesConstancia() {
  const a = apoio(), c = Estado.dados.config.congelador;
  return `<section class="cartao"><h2>Ajuda para continuar</h2><p class="suave">Desligue o que não fizer sentido para você.</p>
        ${chaveLiga('Dia mínimo', 'apoio.minimo', a.minimo, 'O botão "Hoje foi difícil"')}${a.minimo ? numero('Tamanho do dia mínimo', 'apoio.minimoMinutos', a.minimoMinutos, 5, 60, 'min') : ''}
        ${chaveLiga('Botão "Só 5 minutos"', 'apoio.cinco', a.cinco)}${a.cinco ? numero('Tamanho da sessão curta', 'apoio.cincoMinutos', a.cincoMinutos, 3, 15, 'min') : ''}
        ${chaveLiga('Aviso gentil depois de uma falta', 'apoio.gentil', a.gentil)}
        ${chaveLiga('Recepção na volta', 'apoio.retorno', a.retorno, `Uma sessão leve e +${XP.volta} XP, no máximo 1 vez por semana`)}${a.retorno ? numero('Dias sem estudar até a recepção', 'apoio.retornoDias', a.retornoDias, 2, 30, 'dias') + numero('Tamanho da sessão leve', 'apoio.retornoMinutos', a.retornoMinutos, 5, 60, 'min') : ''}
        ${chaveLiga('Mostrar consistência', 'apoio.consistencia', a.consistencia, '"Estudei X dos últimos 30 dias"')}
        ${chaveLiga('Perguntar se assisti ao vídeo', 'apoio.perguntarVideo', a.perguntarVideo, 'Só quando você marca antes da metade da duração')}
        ${chaveLiga('"Próximo passo" só depois do primeiro vídeo', 'apoio.passoDepois', a.passoDepois, 'Antes disso, a tela inicial mostra só os cursos')}</section>

      <section class="cartao"><h2>Plano, porquê e descanso</h2>
        ${chaveLiga('Plano se-então', 'apoio.plano', a.plano)}${a.plano ? chaveLiga('Lembrar no horário do plano', 'lembrar', Estado.dados.plano.lembrar, 'No máximo 1 por dia, e só com o site aberto').replace('data-config="lembrar"', `data-mudou="lembrar" ${Estado.dados.plano.criadoEm ? '' : 'disabled'}`) : ''}
        ${chaveLiga('Meu porquê', 'apoio.porque', a.porque)}${chaveLiga('Descanso planejado', 'apoio.descanso', a.descanso)}
        ${a.descanso ? `<label class="campo"><span>Meu dia de descanso</span><select data-mudou="descanso">${opcoesDescanso()}</select></label>` : ''}
        <a class="botao" href="#/diario">Abrir o Diário</a></section>

      <section class="cartao"><h2>Congelador de sequência</h2><p class="suave">Se você faltar, um congelador cobre o dia sozinho e a sequência continua. Ele só é gasto se der para cobrir todos os dias.</p>
        ${chaveLiga('Usar congeladores', 'congelador.ativo', c.ativo)}${numero('Quantidade por mês', 'congelador.porMes', c.porMes, 0, 5)}
        ${chaveLiga('Ganhar mais 1 a cada 7 dias seguidos', 'congelador.ganhos', c.ganhos)}${c.ganhos ? numero('Quantos posso guardar', 'congelador.guardar', c.guardar, 1, 5) : ''}
        <p class="miudo">Do mês: ${plural(Progresso.congeladoresRestantes(), 'livre', 'livres')}. Ganhos e guardados: ${Progresso.congeladoresGuardados()}. Os do mês são usados primeiro.</p></section>`;
}
