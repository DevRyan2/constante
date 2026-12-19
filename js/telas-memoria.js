/* =====================================================================
   TELAS DA MEMÓRIA E DO DIÁRIO: resumo do vídeo, revisões, vitórias,
   semana, carta para o futuro e a página Diário. As contas ficam em memoria.js.
   ===================================================================== */

// ['a', 'b', 'c'] -> 'a, b ou c'
const ouLista = itens => itens.length < 2 ? itens.join('') : `${itens.slice(0, -1).join(', ')} ou ${itens.at(-1)}`;

/* ---------- resumo depois do vídeo (opcional) ---------- */

// O vídeo já está marcado quando esta janela abre. Pular, ou fechar, não muda nada nele.
// Antes dela vem o mini-check (js/mini-check.js), quando ele pode aparecer. pedido: você tocou em "Escrever um resumo".
function pedirResumo(curso, v, pedido = false) {
  const { celebrados } = Estado.dados;
  if (!pedido && MiniCheck.oferecer(curso, v)) return;
  if (!apoio().resumo || Estado.verVideo(v).resumo || celebrados.semResumo === chaveDia()) return;
  // Modo simples: escrever é extra. A janela não abre sozinha; o resumo fica no "Escrever um resumo" (mini-check e janela da aula).
  if (!pedido && Modo.simples()) return;
  Interface.depoisDaFesta(() => {
    if (!Progresso.visto(curso, v)) return;   // você desfez nesse meio-tempo
    let guardar = true;
    const d = Interface.janela(`<h2>O que ficou na memória?</h2><p class="suave">${esc(v.titulo)}</p>
      <label class="campo"><span>Uma ou duas frases, sem olhar o vídeo</span><textarea id="resumo-novo" rows="3" maxlength="600" placeholder="A ideia principal foi…"></textarea></label>
      <p class="miudo">É opcional: o vídeo já está marcado.${apoio().revisoes ? ' Se você escrever, ele volta para uma revisão rápida em 1, 3, 7 e 21 dias. Sem escrever, dá para usar "Colocar na revisão" na janela do vídeo.' : ''}</p>
      <div class="acoes fim"><button class="botao" id="pular-resumo">Pular</button><button class="botao principal" data-acao="fecharJanela">Guardar</button></div>
      <label class="miudo nao-perguntar"><input type="checkbox" id="sem-resumo"> Não perguntar mais hoje</label>`, { classe: 'estreita', aoFechar: () => {
      const texto = guardar ? campo.value.trim() : '';
      if (naoPerguntar.checked) celebrados.semResumo = chaveDia();
      if (texto) { Progresso.guardarResumo(v, texto); mudou(); Interface.aviso('Resumo guardado.', 'certo', { tempo: 2500 }); } else Estado.salvar();
    } });
    const campo = $('#resumo-novo', d), naoPerguntar = $('#sem-resumo', d);
    $('#pular-resumo', d).onclick = () => { guardar = false; Interface.fechar(); };
    campo.focus();
  });
}

/* ---------- revisões ---------- */

// Mostra só o que cabe hoje. O que passar do limite não aparece em lugar nenhum.
function cartaoRevisoes() {
  const lista = Progresso.revisoesDeHoje(), n = lista.length, doCaderno = lista.filter(x => x.caderno).length;
  if (!n || Progresso.descansoHoje()) return '';
  const oque = doCaderno === n ? (n === 1 ? 'um ponto do seu caderno' : 'uns pontos do seu caderno') : n === 1 ? 'um vídeo' : doCaderno ? 'uns vídeos e do seu caderno' : 'uns vídeos';
  return `<section class="faixa gentil revisoes"><span class="faixa-icone">${icone('ideia')}</span><div><strong>${n === 1 ? 'Uma revisão rápida' : `${n} revisões rápidas`}</strong><span>Tente lembrar de ${oque} com as suas palavras. Leva ${n === 1 ? '1 minuto' : `uns ${n} minutos`}.</span></div><div class="acoes"><a class="link" href="#/caderno">Caderno de erros</a><button class="botao" data-acao="revisar">Revisar</button></div></section>`;
}

function abrirRevisao() {
  const total = Progresso.revisoesDeHoje().length;
  if (!total) return;
  let feitas = 0;
  // A tela de trás só muda no fim: assim nenhuma comemoração aparece escondida atrás da janela.
  const d = Interface.janela('<div class="revisao"></div>', { classe: 'estreita', aoFechar: mudou }), caixa = $('.revisao', d);
  const mostrar = () => {
    const [x] = Progresso.revisoesDeHoje();
    if (!x) {
      const xp = Progresso.xpRevisaoHoje();
      caixa.innerHTML = `<h2>Pronto por hoje</h2><p class="suave">${plural(feitas, 'revisão feita', 'revisões feitas')}${xp ? `, +${xp} XP hoje` : ''}. Lembrar um pouco por dia é o que faz ficar.</p><div class="acoes fim"><button class="botao principal" data-acao="fecharJanela">Fechar</button></div>`;
      return $('.principal', caixa).focus();
    }
    if (x.caderno) return revisarDoCaderno(caixa, x, total > 1 ? `${Math.min(feitas + 1, total)} de ${total}, ` : '', fez => { if (fez) feitas++; mostrar(); });
    const link = Progresso.linkVideo(x.curso, x.video), resumo = x.dados.resumo?.texto;
    const rodape = `<p class="miudo">${link ? `<a href="${esc(link)}" target="_blank" rel="noopener">Abrir o vídeo</a> · ` : ''}<button class="link" data-r="tirar">Tirar das revisões</button></p>`;
    const botoes = (travado = false) => `<div class="acoes"><button class="botao principal" data-r="lembrei" ${travado ? 'disabled' : ''}>${icone('certo')}Lembrei</button><button class="botao" data-r="denovo">Quero ver de novo amanhã</button></div>`;
    caixa.innerHTML = `<p class="suave">${total > 1 ? `${feitas + 1} de ${total}, ` : ''}${esc(x.curso.nome)}</p><h2>${esc(x.video.titulo)}</h2><p>Qual era a ideia principal? Tente dizer com as suas palavras.</p>
      ${resumo ? '<div class="acoes"><button class="botao principal" id="mostrar-resumo">Mostrar o que eu escrevi</button></div>'
        // Sem resumo (entrou pelo botão "Colocar na revisão"): pede uma linha agora. Ela fica guardada como o resumo do vídeo.
        : `<label class="campo"><span>Escreva uma linha do que você lembra</span><textarea id="linha-memoria" rows="2" maxlength="600" placeholder="A ideia principal foi…"></textarea></label>${botoes(true)}${rodape}`}`;
    const ligar = () => {
      $$('[data-r]', caixa).forEach(b => {
        b.onclick = () => {
          const linha = $('#linha-memoria', caixa)?.value.trim();
          if (b.dataset.r === 'tirar') Estado.video(x.video).rev.proxima = '';
          else {
            if (linha) Progresso.guardarResumo(x.video, linha);
            Progresso.responderRevisao(x.video, b.dataset.r === 'lembrei');
            feitas++;
          }
          Estado.salvar();
          mostrar();
        };
      });
    };
    if (!resumo) {
      const campo = $('#linha-memoria', caixa), lembrei = $('[data-r="lembrei"]', caixa);
      campo.oninput = () => { lembrei.disabled = !campo.value.trim(); };   // "Lembrei" pede a linha escrita
      ligar();
      return campo.focus();
    }
    const botao = $('#mostrar-resumo', caixa);
    botao.focus();
    botao.onclick = () => {
      botao.parentElement.outerHTML = `<blockquote class="resumo-escrito">${esc(resumo)}</blockquote>${botoes()}${rodape}`;
      ligar();
      $('[data-r]', caixa).focus();
    };
  };
  mostrar();
}

/* ---------- vitórias de hoje ---------- */

const fichasDeVitoria = dia => Progresso.vitorias(dia).map(([ic, texto]) => `<li>${icone(ic)}${texto}</li>`).join('');

// As fichas aparecem sozinhas. A linha de texto é opcional e se salva enquanto você escreve.
function cartaoVitorias(curso) {
  if (!apoio().vitorias) return '';
  const hoje = chaveDia(), fichas = fichasDeVitoria(hoje), frase = Progresso.mensagem(curso);
  return `<section class="cartao c12 vitorias"><h2>Vitórias de hoje</h2>
    ${fichas ? `<ul class="fichas">${fichas}</ul>` : '<p class="suave">Elas aparecem aqui sozinhas, conforme você estuda.</p>'}
    <label class="campo"><span>O que eu aprendi hoje? (opcional)</span><input type="text" id="aprendi" maxlength="240" autocomplete="off" data-digitou="aprendi" data-id="${hoje}" placeholder="Uma linha já basta" value="${esc(Estado.dados.dias[hoje]?.aprendi || '')}"></label>
    ${frase ? `<p class="frase-do-dia">${icone('faisca')}<span>${esc(frase)}</span></p>` : ''}</section>`;
}

/* ---------- semana ---------- */

// '3 de 4', ou quantos dias foram quando a meta já ficou para trás.
function textoSemana() {
  const dias = Progresso.consistencia().semana, meta = Progresso.metaDaSemana();
  return !apoio().semana ? `${dias} de 7` : dias > meta ? `${dias} dias, meta cumprida` : `${dias} de ${meta}`;
}

function cartaoSemana() {
  const a = apoio(), inicio = Progresso.semanaParaOlhar();
  if (!a.semana && !inicio) return '';
  const s = Progresso.semana(), meta = Progresso.metaDaSemana(), n = Progresso.semanasCumpridas();
  return `<section class="cartao c6"><h2>Minha semana</h2>
    ${a.semana ? `<p class="numero-semana"><b>${s.dias}</b> de ${plural(meta, 'dia', 'dias')} de estudo</p>${barra(Math.min(100, s.dias / meta * 100), 'Meta da semana')}
    <label class="campo em-linha"><span>Minha meta por semana</span><input type="number" min="1" max="7" value="${a.semanaDias}" data-config="apoio.semanaDias"><span>dias</span></label>
    <p class="miudo">${n ? `Você já cumpriu a meta em ${plural(n, 'semana', 'semanas')}.` : 'Comece pequeno. Dá para aumentar depois.'}</p>` : ''}
    ${inicio ? `<div class="acoes"><button class="botao" data-acao="olharSemana">${icone('agenda')}Olhar a semana</button></div>` : ''}</section>`;
}

function janelaSemana(inicio) {
  const s = Progresso.semana(inicio), antes = Progresso.semana(somarDias(inicio, -7)), a = apoio();
  const linhas = Progresso.diasAnotados().filter(d => d >= inicio && d <= somarDias(inicio, 6)).reverse();
  const passada = inicio !== inicioDaSemana(chaveDia()), mais = antes.foco >= 600 && s.foco > antes.foco;
  return `<h2>${passada ? 'Como foi a semana passada' : 'Como foi a sua semana'}</h2>
    <dl class="quarteto duplo"><div><dt>Dias de estudo</dt><dd>${s.dias}</dd></div><div><dt>Foco</dt><dd>${duracao(s.foco)}</dd></div><div><dt>Vídeos</dt><dd>${s.videos}</dd></div><div><dt>Revisões</dt><dd>${s.revisoes}</dd></div></dl>
    ${mais ? `<p class="suave">Foram ${duracao(s.foco - antes.foco)} de foco a mais que na semana anterior.</p>` : ''}
    ${linhas.length ? `<ul class="linhas-semana">${linhas.map(d => `<li><small>${DIAS[dataDaChave(d).getDay()]}</small><span>${esc(Estado.dados.dias[d].aprendi)}</span></li>`).join('')}</ul>` : ''}
    <form id="semana-form" class="plano-form"><label class="campo"><span>O que funcionou? (opcional)</span><input type="text" name="texto" maxlength="240" autocomplete="off" placeholder="Estudar logo depois do café"></label>
      ${a.semana ? `<label class="campo"><span>Meta ${passada ? 'desta semana' : 'da próxima semana'}</span><span class="com-sufixo"><input type="number" name="meta" min="1" max="7" required value="${a.semanaDias}"> dias</span></label>` : ''}
      <div class="acoes fim"><button type="button" class="botao" data-acao="pularSemana">Pular</button><button class="botao principal">Concluir</button></div></form>`;
}

/* ---------- carta para o futuro ---------- */

const PRAZOS_CARTA = [[30, '1 mês'], [90, '3 meses'], [180, '6 meses'], [365, '1 ano']];

function cartaoCarta() {
  if (!apoio().carta) return '';
  const fechada = Progresso.cartaFechada(), chegou = Progresso.cartaChegou(), lidas = Estado.dados.cartas.filter(c => c.aberta);
  return `<section class="cartao c6"><h2>Carta para o futuro</h2>
    ${chegou ? `<p>A carta que você escreveu em ${dataCurta(chegou.criada)} chegou.</p><div class="acoes"><button class="botao principal" data-acao="lerCarta" data-id="${esc(chegou.id)}">Abrir a carta</button></div>`
      : fechada ? `<p>Sua carta está guardada. Ela abre em <b>${dataCurta(fechada.abrir)} de ${fechada.abrir.slice(0, 4)}</b>.</p><div class="acoes"><button class="link" data-acao="apagarCarta" data-id="${esc(fechada.id)}">Apagar a carta</button></div>`
        : `<p class="suave">Escreva para quem você vai ser daqui a uns meses. O site guarda e entrega no dia.</p><div class="acoes"><button class="botao" data-acao="escreverCarta">Escrever uma carta</button></div>`}
    ${lidas.length ? `<ul class="cartas">${lidas.map(c => `<li><button class="link" data-acao="lerCarta" data-id="${esc(c.id)}">Carta de ${dataCurta(c.criada)} de ${c.criada.slice(0, 4)}</button></li>`).join('')}</ul>` : ''}</section>`;
}

const janelaCarta = () => `<h2>Carta para o futuro</h2><p class="suave">O que você quer lembrar? O que espera já ter conseguido?</p>
  <form id="carta-form" class="plano-form"><label class="campo"><span>Sua carta</span><textarea name="texto" rows="8" maxlength="4000" required placeholder="Oi, sou eu, daqui de trás…">${esc(UI.rascunhoCarta || '')}</textarea></label>
    <label class="campo"><span>Entregar daqui a</span><select name="prazo">${PRAZOS_CARTA.map(([n, nome]) => `<option value="${n}" ${n === 90 ? 'selected' : ''}>${nome}</option>`).join('')}</select></label>
    <p class="miudo">Ela fica neste navegador e entra nas suas cópias de segurança. Depois de guardar, só dá para ler no dia da entrega.</p>
    <div class="acoes fim"><button type="button" class="botao" data-acao="fecharJanela">Agora não</button><button class="botao principal">Guardar a carta</button></div></form>`;

/* ---------- página Diário ---------- */

function paginasAnteriores() {
  if (!apoio().vitorias) return '';
  const dias = Progresso.diasAnotados().filter(d => d < chaveDia());
  return dias.length ? `<section class="cartao c12"><h2>Dias anteriores</h2><ol class="paginas">${dias.slice(0, UI.paginas).map(d => `<li><time>${dataCurta(d)} <small>${DIAS[dataDaChave(d).getDay()]}</small></time><div><p>${esc(Estado.dados.dias[d].aprendi)}</p><ul class="fichas pequenas">${fichasDeVitoria(d)}</ul></div></li>`).join('')}</ol>
    ${dias.length > UI.paginas ? '<button class="link" data-acao="maisPaginas">Mostrar mais dias</button>' : ''}</section>` : '';
}

function telaDiario() {
  const { porque, plano } = Estado.dados, a = apoio(), usado = Progresso.descansoUsado();
  const partes = [
    cartaoVitorias(ultimoCurso()), cartaoSemana(), cartaoCarta(),
    a.porque && `<section class="cartao c12 meu-porque"><h2>Meu porquê</h2><label class="campo"><span>Por que eu estou estudando?</span><textarea id="porque" rows="3" maxlength="400" data-digitou="porque" placeholder="Quero trabalhar com inteligência artificial porque…">${esc(porque.texto)}</textarea></label><p class="miudo">Aparece na tela inicial e nos dias difíceis. É salvo enquanto você escreve.</p></section>`,
    a.plano && `<section class="cartao c7">${cartaoPlano()}${plano.criadoEm ? `<p class="miudo">${plano.lembrar ? 'O lembrete do site está ligado: no máximo 1 por dia, só com o site aberto.' : 'O lembrete do site está desligado.'}</p>` : ''}</section>`,
    a.descanso && `<section class="cartao c5"><h2>Descanso da semana</h2><p class="suave">Um dia por semana sem estudar, guardando a sequência.</p>
        <label class="campo"><span>Meu dia fixo</span><select data-mudou="descanso">${opcoesDescanso()}</select></label>
        <p class="miudo">${usado ? `O desta semana foi usado em ${dataCurta(usado)}.` : 'O desta semana ainda está livre. Precisa trocar o dia? Use "Hoje foi difícil" na tela Hoje.'}</p></section>`,
    paginasAnteriores(),
  ].filter(Boolean).join('');
  return `<div class="titulo-tela"><div><h1>Diário</h1><p class="suave">O que você aprendeu, seu plano e seu motivo. Só você vê, e fica salvo neste navegador.</p></div></div>
    <div class="grade diario">${partes || '<section class="cartao c12"><p class="suave">Os recursos do Diário estão desligados. Ligue de novo em <a href="#/ajustes">Ajustes</a>.</p></section>'}</div>`;
}

/* ---------- ajustes ---------- */

function ajustesMemoria() {
  const a = apoio();
  return `<section class="cartao"><h2>Memória e diário</h2><p class="suave">Tudo é opcional. O que você já escreveu fica guardado mesmo com o recurso desligado.</p>
        ${chaveLiga('Pedir um resumo depois do vídeo', 'apoio.resumo', a.resumo, 'Sempre dá para pular')}
        ${chaveLiga('Revisões', 'apoio.revisoes', a.revisoes, 'Dos vídeos com resumo e dos que você colocar na revisão pelo botão do vídeo')}${a.revisoes ? numero('Revisões por dia, no máximo', 'apoio.revisoesPorDia', a.revisoesPorDia, 1, MAXIMO_REVISOES) : ''}
        ${a.revisoes ? chaveLiga('XP nas revisões', 'apoio.xpRevisao', a.xpRevisao, `+${XP.revisao} XP por revisão, no máximo ${MAXIMO_REVISOES} por dia. Desligar tira esse XP da conta`) : ''}
        ${chaveLiga('Vitórias de hoje', 'apoio.vitorias', a.vitorias, 'E a linha "O que eu aprendi hoje?"')}
        ${chaveLiga('Frases com os seus números', 'apoio.mensagens', a.mensagens, 'Só comparam você com você')}
        ${chaveLiga('Marcos dos módulos', 'apoio.marcos', a.marcos, 'Aviso em 25%, 50%, 75% e ao completar uma seção')}
        ${chaveLiga('Meta da semana', 'apoio.semana', a.semana)}${a.semana ? numero('Dias de estudo por semana', 'apoio.semanaDias', a.semanaDias, 1, 7, 'dias') : ''}
        ${chaveLiga('Olhar a semana no domingo', 'apoio.domingo', a.domingo, 'Na segunda ainda dá tempo')}
        ${chaveLiga('Carta para o futuro', 'apoio.carta', a.carta)}</section>`;
}
