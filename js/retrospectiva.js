/* =====================================================================
   RETROSPECTIVA DO MÊS
   ---------------------------------------------------------------------
   No primeiro dia do mês, o mês que passou fica pronto e guardado. O mês
   atual aparece como "parcial". Nada abre sozinho: só uma linha na tela
   Hoje, o menu do perfil e o Ctrl+K.

   Tudo é contado do que o site já guarda. O dia de descanso aparece como
   descanso, nunca como falta. O que ficou em zero não aparece.

   A imagem é desenhada aqui no navegador (canvas), sem biblioteca e sem
   rede, e nunca mostra horas, horários, e-mail ou anotações.

   Estado.dados.retros:
     meses  -> { '2026-11': o resumo do mês, como estava quando fechou }
     vistas -> { '2026-11': true } as que você já abriu
   ===================================================================== */

const NOMES_MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const DIAS_DA_SEMANA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const nomeDoMes = mes => NOMES_MES[Number(mes.slice(5)) - 1];
const diaMes = dia => `${dia.slice(8)}/${dia.slice(5, 7)}`;
const DIAS_DO_AVISO = 15;   // até que dia do mês a linha aparece na tela Hoje

const Retro = {
  mesAtual: () => Novidades.hoje().slice(0, 7),
  somarMes(mes, n) { const [a, m] = mes.split('-').map(Number), d = new Date(a, m - 1 + n, 1, 12); return chaveDia(d).slice(0, 7); },
  fimDoMes(mes) { return somarDias(`${this.somarMes(mes, 1)}-01`, -1); },

  // XP ganho entre dois dias. Usa as mesmas regras de Progresso.xp().
  xp(ini, fim) {
    const d = Estado.dados, dentro = dia => dia >= ini && dia <= fim, tabela = q => q < d.xpDesde ? XP_ANTIGO : XP;
    let t = Math.floor(d.sessoes.filter(s => dentro(s.dia)).reduce((s, x) => s + x.seg, 0) / 60) * XP.minuto;
    for (const x of Reuso.videos()) if (noPeriodo(x.visto, ini, fim)) t += tabela(x.visto).video[nivelParaXp(x.video) || 'minimo'];
    for (const q of Reuso.temasFeitos()) if (noPeriodo(q, ini, fim)) t += tabela(q).topico;
    t += Object.entries(d.dias).filter(([dia, x]) => dentro(dia) && x.fechado).length * XP.dia + Progresso.voltasPremiadas().filter(dentro).length * XP.volta;
    if (apoio().xpRevisao) t += somaDosDias(ini, fim, dia => dia >= XP_REVISAO_DESDE ? Math.min(Progresso.revisoesDeVideo(dia), MAXIMO_REVISOES) : 0) * XP.revisao;
    t += Pratica.comXP().filter(f => dentro(f.dia)).reduce((s, f) => s + (XP_PRATICA[f.tipo] || 0), 0);
    const porDia = {};
    for (const dia of Caderno.dominadosComXP()) if (dentro(dia)) porDia[dia] = (porDia[dia] || 0) + 1;
    t += Object.values(porDia).reduce((s, n) => s + Math.min(n, CADERNO.xpPorDia), 0) * CADERNO.xp;
    t += DadosIngles.dias().filter(dentro).reduce((s, dia) => s + DadosIngles.xpDoDia(dia), 0);   // cartões de Inglês, com o teto do dia
    t += Planos.soma('xpEntre', ini, fim);   // questões do Cederj e do Química e Física, uma vez cada
    return t + Object.values(d.missoes.semanas).flatMap(s => s.lista).filter(m => noPeriodo(m.feita, ini, fim)).length * MISSOES.xp;
  },

  // O resumo de um mês. ate: para o mês em andamento, ou para comparar só até o mesmo dia.
  calcular(mes, ate = '') {
    const ini = `${mes}-01`, fim = ate && ate < this.fimDoMes(mes) ? ate : this.fimDoMes(mes), d = Estado.dados;
    const dentro = dia => dia >= ini && dia <= fim, quando = ms => noPeriodo(ms, ini, fim);
    const todos = Progresso.diasDeEstudo(), dias = [...todos].filter(dentro).sort(), primeiro = [...todos].sort()[0] || '9999';
    const descansos = diasDoPeriodo(ini, fim).filter(dia => dia > primeiro && !todos.has(dia) && Progresso.descansou(dia));
    const seg = Progresso.segundosPorDia(), vid = Progresso.videosPorDia(), praticas = Pratica.feitos().filter(f => dentro(f.dia));
    // Quanto rendeu cada dia: a mesma troca do calendário de constância (1 item = 10 minutos).
    const pontos = Object.fromEntries(dias.map(dia => [dia, (seg[dia] || 0) / 60 + (vid[dia] || 0) * 10 + praticas.filter(f => f.dia === dia).length * 10 + Progresso.revisoesDoDia(dia) + DadosIngles.doDia(dia).ms / 60000 + Planos.soma('tarefasDoDia', dia) * 10]));
    const semana = Array(7).fill(0);
    for (const dia of dias) semana[dataDaChave(dia).getDay()] += pontos[dia];
    // Melhor sequência dentro do mês: descanso e congelador seguram, mas não somam.
    let maior = 0, agora = 0;
    for (const dia of diasDoPeriodo(ini, fim)) {
      if (todos.has(dia)) maior = Math.max(maior, ++agora);
      else if (!Progresso.descansou(dia) && !d.dias[dia]?.congelado) agora = 0;
    }
    const forte = dias.reduce((a, b) => !a || pontos[b] > pontos[a] ? b : a, ''), h = MelhorHorario.calcular(Math.min(Date.now(), dataDaChave(fim).getTime() + 12 * 36e5));
    const missoes = Object.values(d.missoes.semanas).flatMap(s => s.lista).filter(m => quando(m.feita)).length;
    const ganhos = lista => Object.entries(lista).filter(([, ms]) => quando(ms)).sort((a, b) => b[1] - a[1]).map(([id]) => id);
    return {
      mes, fim, dias: dias.map(x => Number(x.slice(8))), descansos: descansos.map(x => Number(x.slice(8))), sequencia: maior,
      videos: dias.reduce((t, x) => t + (vid[x] || 0), 0), exercicios: praticas.filter(f => f.tipo === 'exercicio').length, desafios: praticas.filter(f => f.tipo === 'desafio').length,
      projetos: Projetos.lista().filter(p => dentro(p.data)).length, dominados: Object.values(d.caderno.dominados).filter(dentro).length, revisoes: dias.reduce((t, x) => t + Progresso.revisoesDoDia(x), 0),
      cartoes: DadosIngles.dias().filter(dentro).reduce((t, x) => t + DadosIngles.doDia(x).respostas, 0),
      xp: this.xp(ini, fim), foco: Math.round(dias.reduce((t, x) => t + (seg[x] || 0), 0)), missoes,
      conquistas: ganhos(d.conquistas), itens: ganhos(d.visual.liberados), chefoes: Object.entries(d.chefoes).filter(([, x]) => quando(x.vencido)).map(([k, x]) => x.onde || k),
      forte: forte && pontos[forte] > 0 ? forte : '', diaSemana: dias.length >= 4 ? semana.indexOf(Math.max(...semana)) : -1, horario: h.situacao === 'pronto' ? h.melhor : -1,
      voltou: Progresso.voltas().some(v => dentro(v.dia) && v.fora >= apoio().retornoDias),
    };
  },

  // Meses com algum estudo, do mais novo para o mais antigo. O atual sempre aparece.
  meses() {
    const com = new Set([...Progresso.diasDeEstudo()].map(d => d.slice(0, 7)).filter(m => m <= this.mesAtual()));
    return [...new Set([this.mesAtual(), ...com, ...Object.keys(Estado.dados.retros.meses)])].sort().reverse();
  },
  // Guarda os meses que já fecharam e ainda não foram guardados.
  fechar() {
    const { meses } = Estado.dados.retros, faltam = this.meses().filter(m => m < this.mesAtual() && !meses[m]);
    if (!faltam.length) return;
    for (const m of faltam) meses[m] = this.calcular(m);
    Estado.salvar();
  },
  ver(mes) {
    const parcial = mes === this.mesAtual();
    this.fechar();
    const r = parcial ? this.calcular(mes, Novidades.hoje()) : Estado.dados.retros.meses[mes] || this.calcular(mes);
    // Mês em andamento: compara só até o mesmo dia do mês passado, para ser justo.
    const antes = this.somarMes(mes, -1), limite = parcial ? `${antes}-${Novidades.hoje().slice(8)}` : '', existe = this.meses().includes(antes);
    return { ...r, parcial, antes: !existe ? null : parcial ? this.calcular(antes, limite) : Estado.dados.retros.meses[antes] || null };
  },
  // O mês passado ficou pronto e você ainda não abriu?
  pronta() {
    const mes = this.somarMes(this.mesAtual(), -1);
    if (Number(Novidades.hoje().slice(8)) > DIAS_DO_AVISO || Estado.dados.retros.vistas[mes]) return '';
    this.fechar();
    return Estado.dados.retros.meses[mes]?.dias.length ? mes : '';
  },

  /* ---------- textos ---------- */

  comparar(r) {
    if (!r.antes || !r.antes.dias.length) return '';
    const n = r.dias.length - r.antes.dias.length;
    if (n > 0) return `+${plural(n, 'dia', 'dias')} que no ${r.parcial ? 'mesmo trecho do ' : ''}mês passado`;
    if (n === 0) return `O mesmo número de dias do ${r.parcial ? 'mesmo trecho do ' : ''}mês passado`;
    return `No ${r.parcial ? 'mesmo trecho do ' : ''}mês passado ${r.antes.dias.length === 1 ? 'foi 1' : `foram ${r.antes.dias.length}`}. Cada mês tem o seu ritmo.`;
  },
  // De 2 a 3 destaques, sem horas nem horários (eles também vão para a imagem).
  destaques(r) {
    const lista = Progresso.listaConquistas(), melhor = r.conquistas.map(id => lista.find(c => c.id === id)).filter(Boolean).sort((a, b) => b.raridade - a.raridade)[0];
    const chefao = r.chefoes.map(k => Chefao.porChave(k)).find(Boolean);
    return [
      chefao && `Você venceu o chefão de ${chefao.modulo.nome}`,
      r.forte && `Seu dia mais forte foi ${diaMes(r.forte)}`,
      r.sequencia >= 3 && `Sua melhor sequência foi de ${r.sequencia} dias`,
      r.voltou && 'Você fez uma pausa e voltou',
      melhor && melhor.raridade >= 1 && `Ganhou a conquista "${melhor.nome}"`,
      r.desafios > 0 && `Construiu ${plural(r.desafios, 'coisa nova', 'coisas novas')} em desafios práticos`,
      r.antes?.videos > 0 && r.videos > r.antes.videos && 'Concluiu mais vídeos que no mês passado',
      r.dias.length > 0 && `Apareceu para estudar em ${plural(r.dias.length, 'dia', 'dias')}`,
    ].filter(Boolean).slice(0, 3);
  },
  // [valor, nome]. Zero não entra.
  numeros(r) {
    return [[r.sequencia, 'dia na melhor sequência', 'dias na melhor sequência'], [r.videos, 'vídeo concluído', 'vídeos concluídos'], [r.exercicios, 'exercício feito', 'exercícios feitos'], [r.desafios, 'desafio feito', 'desafios feitos'],
      [r.projetos, 'projeto concluído', 'projetos concluídos'], [r.dominados, 'item do caderno dominado', 'itens do caderno dominados'], [r.revisoes, 'revisão feita', 'revisões feitas'], [r.cartoes || 0, 'cartão de Inglês', 'cartões de Inglês'], [r.missoes, 'missão cumprida', 'missões cumpridas'],
      [r.conquistas.length, 'conquista nova', 'conquistas novas'], [r.itens.length, 'moldura ou título liberado', 'molduras e títulos liberados'], [r.xp, 'XP no mês', 'XP no mês']].filter(([n]) => n > 0).map(([n, um, varios]) => [decimal(n, 0), n === 1 ? um : varios]);
  },

  /* ---------- imagem para compartilhar ---------- */

  // Só o que pode ir para os outros: nada de horas, horários, e-mail, nome ou anotações.
  conteudoDaImagem(r) {
    const mes = nomeDoMes(r.mes);
    return { titulo: `${mes[0].toUpperCase()}${mes.slice(1)} de ${r.mes.slice(0, 4)}`, sub: r.parcial ? 'Minha retrospectiva, até agora' : 'Minha retrospectiva de estudos', dias: r.dias.length, frase: r.dias.length === 1 ? 'dia de estudo' : 'dias de estudo', numeros: this.numeros(r).slice(0, 6), destaques: this.destaques(r), estudados: r.dias, descansos: r.descansos };
  },
  async desenhar(r) {
    const x = this.conteudoDaImagem(r), L = 1080, A = 1350, tela = Object.assign(document.createElement('canvas'), { width: L, height: A }), c = tela.getContext('2d');
    const titulo = '"Bricolage Grotesque", "Segoe UI", sans-serif', corpo = 'Figtree, "Segoe UI", sans-serif';
    await Promise.race([Promise.allSettled([document.fonts?.load(`700 80px ${titulo}`), document.fonts?.load(`600 34px ${corpo}`)]), new Promise(ok => setTimeout(ok, 1500))]);
    const texto = (t, px, y, fonte, cor, largura = 920) => {   // encolhe se não couber
      let tam = Number(fonte.match(/(\d+)px/)[1]);
      c.font = fonte;
      while (c.measureText(t).width > largura && tam > 16) { tam -= 2; c.font = fonte.replace(/\d+px/, `${tam}px`); }
      c.fillStyle = cor;
      c.fillText(t, px, y);
      return px + c.measureText(t).width;
    };
    const caixa = (px, y, l, a, raio, cor) => { c.fillStyle = cor; c.beginPath(); if (c.roundRect) c.roundRect(px, y, l, a, raio); else c.rect(px, y, l, a); c.fill(); };
    const fundo = c.createLinearGradient(0, 0, L, A);
    fundo.addColorStop(0, '#161C2B'); fundo.addColorStop(1, '#0C0F16');
    c.fillStyle = fundo; c.fillRect(0, 0, L, A);
    const brilho = c.createRadialGradient(900, 120, 10, 900, 120, 620);
    brilho.addColorStop(0, 'rgba(255,138,61,.34)'); brilho.addColorStop(1, 'rgba(255,138,61,0)');
    c.fillStyle = brilho; c.fillRect(0, 0, L, A);
    texto(x.sub, 80, 118, `600 34px ${corpo}`, '#FFA463');
    texto(x.titulo, 80, 208, `700 84px ${titulo}`, '#EDF2FB');
    const depois = texto(String(x.dias), 80, 432, `700 200px ${titulo}`, '#FF8A3D', 300) + 24;
    texto(x.frase, depois, 424, `600 46px ${corpo}`, '#EDF2FB', 690 - depois);
    // O mês em bolinhas: cheia = estudou, anel azul = descanso. As outras são neutras.
    const total = Number(this.fimDoMes(r.mes).slice(8)), vazio = (dataDaChave(`${r.mes}-01`).getDay() + 6) % 7;
    for (let n = 1; n <= total; n++) {
      const i = n + vazio - 1, px = 730 + (i % 7) * 42, y = 276 + Math.floor(i / 7) * 34;
      c.beginPath(); c.arc(px, y, 11, 0, 7);
      if (x.estudados.includes(n)) { c.fillStyle = '#FF8A3D'; c.fill(); } else if (x.descansos.includes(n)) { c.strokeStyle = '#8FD3FF'; c.lineWidth = 3; c.stroke(); } else { c.fillStyle = 'rgba(255,255,255,.11)'; c.fill(); }
    }
    x.numeros.forEach(([n, nome], i) => {
      const px = 80 + (i % 2) * 470, y = 520 + Math.floor(i / 2) * 156;
      caixa(px, y, 450, 136, 28, 'rgba(255,255,255,.07)');
      texto(n, px + 28, y + 66, `700 54px ${titulo}`, '#EDF2FB', 390);
      texto(nome, px + 28, y + 108, `500 28px ${corpo}`, '#A3B1CB', 394);
    });
    const base = 520 + Math.ceil(x.numeros.length / 2) * 156 + 56;
    x.destaques.forEach((t, i) => { c.fillStyle = '#FF8A3D'; c.beginPath(); c.arc(92, base + i * 60 - 11, 8, 0, 7); c.fill(); texto(t, 122, base + i * 60, `500 36px ${corpo}`, '#EDF2FB', 870); });
    texto('um pouco por dia', texto('Constante', 80, 1290, `700 38px ${titulo}`, '#FFA463') + 22, 1288, `500 30px ${corpo}`, '#A3B1CB');
    return tela;
  },
  async salvarImagem(mes) {
    const tela = await this.desenhar(this.ver(mes)), blob = await new Promise(ok => tela.toBlob(ok, 'image/png'));
    if (!blob) return Interface.aviso('Este navegador não conseguiu criar a imagem.', 'alerta');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `retrospectiva-${mes}.png` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    Interface.aviso('Imagem salva nos seus downloads. Ela não mostra horas nem anotações.', 'certo');
  },

  // Confere o que vem de um arquivo importado.
  limpar(d) {
    const mesOk = m => /^\d{4}-(0[1-9]|1[0-2])$/.test(m), n = v => Math.max(0, Math.floor(Number(v)) || 0), faixa = (v, max) => Number.isInteger(v) && v >= 0 && v <= max ? v : -1;
    const ids = l => (Array.isArray(l) ? l : []).filter(x => typeof x === 'string' && /^[\w|-]{1,80}$/.test(x)).slice(0, 300), doMes = l => (Array.isArray(l) ? l : []).filter(x => Number.isInteger(x) && x >= 1 && x <= 31);
    const meses = {};
    for (const [m, r] of Object.entries(d.meses)) {
      if (!mesOk(m) || !r || typeof r !== 'object') continue;
      meses[m] = { mes: m, fim: this.fimDoMes(m), dias: doMes(r.dias), descansos: doMes(r.descansos), conquistas: ids(r.conquistas), itens: ids(r.itens), chefoes: ids(r.chefoes), forte: /^\d{4}-\d{2}-\d{2}$/.test(r.forte) ? r.forte : '', diaSemana: faixa(r.diaSemana, 6), horario: faixa(r.horario, 11), voltou: Boolean(r.voltou) };
      for (const k of ['sequencia', 'videos', 'exercicios', 'desafios', 'projetos', 'dominados', 'revisoes', 'xp', 'foco', 'missoes']) meses[m][k] = n(r[k]);
    }
    return { meses, vistas: Object.fromEntries(Object.keys(d.vistas).filter(mesOk).map(m => [m, true])) };
  },
};

/* ---------- telas ---------- */

function linhaRetro() {
  const mes = Retro.pronta();
  return mes ? `<button class="linha-hoje" data-acao="abrirRetro" data-id="${mes}">${icone('agenda')}<span>Sua retrospectiva de ${nomeDoMes(mes)} está pronta</span>${icone('seta')}</button>` : '';
}

// O mês em quadradinhos: estudou, descansou ou nada. Nada aqui diz "faltou".
function calendarioRetro(r) {
  const total = Number(Retro.fimDoMes(r.mes).slice(8)), vazio = (dataDaChave(`${r.mes}-01`).getDay() + 6) % 7;
  const dias = Array.from({ length: total }, (_, i) => i + 1).map(n => `<i class="${r.dias.includes(n) ? 'estudou' : r.descansos.includes(n) ? 'descansou' : ''}">${r.descansos.includes(n) ? icone('lua') : n}</i>`).join('');
  return `<div class="retro-mes" role="img" aria-label="${plural(r.dias.length, 'dia de estudo', 'dias de estudo')}${r.descansos.length ? ` e ${plural(r.descansos.length, 'dia de descanso', 'dias de descanso')}` : ''}">
    ${['s', 't', 'q', 'q', 's', 's', 'd'].map(d => `<b>${d}</b>`).join('')}${'<i class="fora"></i>'.repeat(vazio)}${dias}</div>
    <p class="miudo retro-legenda"><span class="estudou"></span>Estudo${r.descansos.length ? '<span class="descansou"></span>Descanso' : ''}</p>`;
}

// Teste de nível do Inglês feito no mês: só uma nota na tela (privada), nunca na imagem.
function notaNivelRetro(mes) {
  const u = (DadosIngles.dados().nivel?.testes || []).filter(x => chaveDia(new Date(x.em)).startsWith(mes)).at(-1);
  return u ? `<section class="cartao retro-nivel"><h2>Inglês</h2><p>Neste mês você fez o teste de nível: <b>${esc(u.nivel)}</b>, uma estimativa de vocabulário.</p><p class="miudo suave">Só você vê: não entra na imagem. Se quiser contar, confirme com suas palavras.</p></section>` : '';
}
function telaRetrospectiva() {
  const meses = Retro.meses(), mes = meses.includes(UI.retroMes) ? UI.retroMes : Retro.pronta() || Retro.mesAtual(), r = Retro.ver(mes);
  if (!r.parcial && !Estado.dados.retros.vistas[mes]) { Estado.dados.retros.vistas[mes] = true; UI.retroMes = mes; Estado.salvar(); }
  const escolher = `<label class="campo retro-escolha"><span>Mês</span><select data-mudou="retroMes">${meses.map(m => `<option value="${m}" ${m === mes ? 'selected' : ''}>${nomeDoMes(m)} de ${m.slice(0, 4)}${m === Retro.mesAtual() ? ' (parcial)' : ''}</option>`).join('')}</select></label>`;
  const topo = `<div class="titulo-tela"><div><h1>Retrospectiva de ${nomeDoMes(mes)}</h1><p class="suave">${r.parcial ? 'Parcial: o mês ainda está acontecendo.' : 'Um mês inteiro do seu jeito.'}</p></div>${escolher}</div>`;
  if (!r.dias.length) return `${topo}<section class="cartao hist-vazio">${icone('agenda')}<h2>${r.parcial ? 'O mês está só começando' : 'Um mês de pausa'}</h2><p class="suave">${r.parcial ? 'Assim que você estudar, o seu mês aparece aqui.' : 'Não há estudo guardado neste mês, e tudo bem. Dá para recomeçar pequeno, quando quiser.'}</p><a class="botao principal" href="#/">Ir para o início</a></section>`;
  const compara = Retro.comparar(r), destaques = Retro.destaques(r), lista = Progresso.listaConquistas(), conquistas = r.conquistas.map(id => lista.find(c => c.id === id)).filter(Boolean);
  const itens = r.itens.map(k => VISUAIS.find(x => Visual.chave(x) === k)).filter(Boolean);
  const ritmo = [r.diaSemana >= 0 && `<li>${icone('agenda')}<span>O seu melhor dia da semana foi <b>${DIAS_DA_SEMANA[r.diaSemana]}</b>.</span></li>`, r.horario >= 0 && `<li>${icone('relogio')}<span>Você rende mais entre <b>${blocoEmTexto(r.horario)}</b>, pelos 90 dias até ${r.parcial ? 'hoje' : 'o fim do mês'}.</span></li>`].filter(Boolean);
  return `${topo}
    <section class="cartao retro-topo"><div><p class="retro-dias"><b>${r.dias.length}</b> <span>${r.dias.length === 1 ? 'dia de estudo' : 'dias de estudo'}</span></p>
        ${compara ? `<p class="retro-compara">${esc(compara)}</p>` : ''}${r.descansos.length ? `<p class="suave">E ${plural(r.descansos.length, 'dia de descanso, que também faz parte.', 'dias de descanso, que também fazem parte.')}</p>` : ''}
        ${r.foco >= 60 ? `<p class="suave">${duracao(r.foco)} de foco.</p>` : ''}</div>
      <div>${calendarioRetro(r)}</div></section>
    ${destaques.length ? `<section class="cartao"><h2>Destaques</h2><ul class="retro-destaques">${destaques.map(t => `<li>${icone('estrela')}<span>${esc(t)}.</span></li>`).join('')}</ul></section>` : ''}
    <ul class="retro-numeros">${Retro.numeros(r).map(([n, nome]) => `<li class="cartao"><b>${n}</b><span>${esc(nome)}</span></li>`).join('')}</ul>
    ${notaNivelRetro(mes)}
    ${ritmo.length ? `<section class="cartao"><h2>Quando você rendeu mais</h2><ul class="retro-destaques">${ritmo.join('')}</ul></section>` : ''}
    ${conquistas.length || itens.length ? `<section class="cartao"><h2>O que você ganhou</h2>${conquistas.length ? `<ul class="retro-conquistas">${conquistas.slice(0, 8).map(c => `<li class="rar-${c.raridade}"><span class="selo-desenho">${desenhoConquista(c)}</span><small>${esc(c.nome)}</small></li>`).join('')}</ul>${conquistas.length > 8 ? `<p class="miudo">E mais ${conquistas.length - 8}. <a href="#/conquistas">Ver todas</a></p>` : ''}` : ''}${itens.length ? `<p class="suave">Liberou: ${itens.slice(0, 8).map(x => esc(x.nome)).join(', ')}${itens.length > 8 ? ` e mais ${itens.length - 8}` : ''}.</p>` : ''}</section>` : ''}
    <section class="cartao retro-salvar"><div><h2>Guardar ou mostrar</h2><p class="suave">A imagem não mostra horas, horários, e-mail nem anotações.</p></div><button class="botao principal" data-acao="salvarRetro" data-id="${mes}">${icone('baixar')}Salvar como imagem</button></section>`;
}

const AcoesDaRetro = {
  abrirRetro(mes) { UI.retroMes = mes; irPara('#/retrospectiva'); },
  salvarRetro(mes) { Retro.salvarImagem(mes); },
};
