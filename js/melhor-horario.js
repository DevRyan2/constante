/* =====================================================================
   MELHOR HORÁRIO: em que parte do dia você rende mais
   ---------------------------------------------------------------------
   Só lê o histórico (foco, vídeos no player, aulas, tópicos e práticas),
   no horário de Brasília, em blocos de 2 horas. Nada é salvo e nada daqui
   vai para o perfil público nem para o rank.

   "Rende" = minutos de foco ou de vídeo + 10 por item concluído (a mesma
   troca do calendário de constância: 1 vídeo = 10 minutos).
   Assistir com o Pomodoro ligado conta uma vez só: vale o maior dos dois.
   O dia de descanso planejado fica fora da conta.
   ===================================================================== */

const HORARIO = { janela: 90, minimo: 10, minimoGrupo: 4, porItem: 10, maximoItens: 6 };   // maximoItens: por bloco, para um dia de marcar tudo junto não mandar na conta

const MelhorHorario = {
  fuso: new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
  // Um instante em Brasília: { dia, minuto (do dia) }
  em(ms) {
    const p = Object.fromEntries(this.fuso.formatToParts(new Date(ms)).map(x => [x.type, x.value]));
    return { dia: `${p.year}-${p.month}-${p.day}`, minuto: Number(p.hour) * 60 + Number(p.minute) };
  },
  // Reparte "seg" segundos entre os blocos que vão de "inicio" a "fim".
  repartir(mapa, inicio, fim, seg) {
    const total = Math.max(1000, fim - inicio);
    for (let t = inicio, voltas = 0; t < inicio + total && voltas < 24; voltas++) {
      const { dia, minuto } = this.em(t), bloco = Math.floor(minuto / 120), ate = Math.min(inicio + total, t + ((bloco + 1) * 120 - minuto) * 60000);
      const k = `${dia}|${bloco}`;
      mapa[k] = (mapa[k] || 0) + seg * (ate - t) / total;
      t = ate;
    }
  },

  // coletando: { situacao, dias }. Pronto: { blocos: [12 números, em minutos], melhor, uteis, fds, dias }
  calcular(agora = Date.now()) {
    const foco = {}, video = {}, itens = {}, desde = agora - HORARIO.janela * 864e5, d = Estado.dados;
    const andou = {};   // trechos do mesmo foco vêm um depois do outro, não todos a partir da mesma hora
    for (const s of d.sessoes) {
      let inicio = Number(s.id);
      if (!inicio || inicio < 1e12) continue;   // sessão antiga, sem a hora em que começou
      if (chaveDia(new Date(inicio)) !== s.dia) inicio = dataDaChave(s.dia).getTime();   // a parte que passou da meia-noite
      const k = `${s.id}|${s.dia}`, antes = andou[k] || 0;
      andou[k] = antes + s.seg;
      inicio += antes * 1000;
      if (inicio >= desde && inicio <= agora) this.repartir(foco, inicio, inicio + s.seg * 1000, s.seg);
    }
    for (const h of d.historico) if (h.origem === 'player' && h.seg > 0 && h.quando >= desde && h.quando <= agora) this.repartir(video, h.quando, h.ate || h.quando + h.seg * 1000, h.seg);
    const item = quando => { if (!(quando >= desde && quando <= agora)) return; const { dia, minuto } = this.em(quando), k = `${dia}|${Math.floor(minuto / 120)}`; itens[k] = (itens[k] || 0) + 1; };
    Reuso.videos().forEach(v => item(v.visto));
    Reuso.temasFeitos().forEach(item);
    Pratica.feitos().forEach(f => item(f.quando));
    // Cartões de Inglês: o tempo gasto em cada resposta (até 2 minutos cada).
    const cartoes = {};
    for (const l of DadosIngles.dados().revisoes) if (l[0] >= desde && l[0] <= agora) { const seg = Math.min(l[7] || 0, 120000) / 1000; if (seg > 0) this.repartir(cartoes, l[0] - seg * 1000, l[0], seg); }

    const porDia = {};
    for (const k of new Set([...Object.keys(foco), ...Object.keys(video), ...Object.keys(itens), ...Object.keys(cartoes)])) {
      const [dia, bloco] = k.split('|');
      if (Progresso.descansou(dia)) continue;
      (porDia[dia] ??= Array(12).fill(0))[bloco] += Math.max(foco[k] || 0, video[k] || 0, cartoes[k] || 0) / 60 + Math.min(itens[k] || 0, HORARIO.maximoItens) * HORARIO.porItem;
    }
    const dias = Object.keys(porDia);
    if (dias.length < HORARIO.minimo) return { situacao: 'coletando', dias: dias.length };
    const somar = lista => lista.reduce((t, dia) => t.map((x, i) => x + porDia[dia][i]), Array(12).fill(0)), maior = b => b.indexOf(Math.max(...b));
    const fimDeSemana = dia => [0, 6].includes(dataDaChave(dia).getDay()), uteis = dias.filter(x => !fimDeSemana(x)), fds = dias.filter(fimDeSemana);
    const blocos = somar(dias), grupos = uteis.length >= HORARIO.minimoGrupo && fds.length >= HORARIO.minimoGrupo;
    return { situacao: 'pronto', dias: dias.length, blocos, melhor: maior(blocos), uteis: grupos ? maior(somar(uteis)) : null, fds: grupos ? maior(somar(fds)) : null };
  },
};

// "14h e 16h"
const blocoEmTexto = b => `${b * 2}h e ${b === 11 ? 'meia-noite' : `${b * 2 + 2}h`}`;
const horaDoBloco = b => `${String(b * 2).padStart(2, '0')}:00`;

function cartaoMelhorHorario() {
  const m = MelhorHorario.calcular(), topo = '<section class="cartao c12 melhor-horario"><div class="titulo-secao"><h2>Seu melhor horário</h2><span class="suave">Soma todos os cursos</span></div>';
  if (m.situacao === 'coletando') return `${topo}<p class="suave">Estude mais uns dias que eu descubro seu melhor horário.</p></section>`;
  const dados = m.blocos.map((v, i) => ({ rotulo: String(i * 2), valor: v, destaque: i === m.melhor, dica: `Entre ${blocoEmTexto(i)}: ${v ? `rendeu como ${duracao(v * 60)}` : 'nada por aqui'}` }));
  const plano = Estado.dados.plano, igual = plano.criadoEm && plano.hora === horaDoBloco(m.melhor);
  const comparar = m.uteis === null ? '' : m.uteis === m.fds ? `<p class="suave">Vale para os dias úteis e para o fim de semana.</p>` : `<p class="suave">Nos dias úteis, entre ${blocoEmTexto(m.uteis)}. No fim de semana, entre ${blocoEmTexto(m.fds)}.</p>`;
  return `${topo}<p class="frase-horario">Você rende mais entre <b>${blocoEmTexto(m.melhor)}</b></p>${comparar}
    ${graficoBarras(dados, { resumo: `Você rende mais entre ${blocoEmTexto(m.melhor)}. O gráfico mostra quanto cada parte do dia rendeu.` })}
    ${!apoio().plano ? '' : igual ? `<p class="miudo">${icone('certo', 'ic-linha')}Já é o horário do seu plano.</p>` : `<div class="acoes"><button class="botao" data-acao="usarHorario" data-id="${horaDoBloco(m.melhor)}">${icone('relogio')}Usar como horário do lembrete</button></div>`}
    <p class="miudo">Soma o tempo de foco ou de vídeo e mais 10 minutos por aula, tópico ou prática que você concluiu, nos últimos ${HORARIO.janela} dias, no horário de Brasília. Só você vê isto.</p></section>`;
}

// Muda o horário do "Meu plano", mostrando antes e depois. Só com a sua confirmação.
async function usarHorario(hora) {
  if (!/^\d\d:\d\d$/.test(hora)) return;
  const { plano } = Estado.dados;
  if (!plano.criadoEm) {   // ainda não tem plano: abre o formulário com a hora já escolhida
    Acoes.editarPlano();
    const campo = $('#plano-form [name="hora"]');
    if (campo) campo.value = hora;
    return Interface.aviso(`Deixei ${hora} no horário. Complete o resto e salve quando quiser.`, '', { tempo: 7000 });
  }
  if (!await Interface.confirmar('Mudar o horário do plano?', `Antes: ${plano.hora || 'sem horário'}. Depois: ${hora}. O resto do plano fica como está.`, `Usar ${hora}`)) return;
  plano.hora = hora;
  mudou();
  if (plano.lembrar) return Interface.aviso(`Pronto! O lembrete agora é às ${hora}.`, 'certo');
  Interface.aviso(`Horário do plano: ${hora}. O lembrete está desligado.`, 'certo', { tempo: 9000, acoes: [{ texto: 'Ligar lembrete', fazer: () => { plano.lembrar = true; Estado.salvar(); liberarLembrete(); } }] });
}
