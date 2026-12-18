/* =====================================================================
   PREVISÃO DE TÉRMINO: quando cada curso acaba, pelo ritmo de verdade
   ---------------------------------------------------------------------
   Só lê o histórico. Nada é salvo: a conta é refeita toda vez que uma
   tela é desenhada, então ela se atualiza sozinha quando você estuda.
   Só você vê: nada daqui vai para o perfil público nem para o rank.

   A conta, em palavras:
   1. Ritmo = quanto da barra do curso anda por dia de estudo. Usa os
      últimos 14 dias de estudo no curso, e os mais novos pesam mais.
   2. Dias de estudo que faltam = o que falta da barra ÷ ritmo.
   3. Frequência = quantos dias por semana você estuda o curso (últimas
      4 semanas). Dias que faltam ÷ frequência = a data no calendário.
   O dia de descanso planejado não é dia de estudo nem falta: ele sai da
   conta dos dois lados. A regra do descanso fica em constancia.js.
   ===================================================================== */

const PREVISAO = {
  amostra: 14,        // quantos dias de estudo entram no ritmo
  minimo: 3,          // com menos que isto, ainda não arrisca uma data
  janela: 28,         // dias olhados para saber a frequência
  limite: 5 * 365,    // mais longe que isto não vira data
  exagero: 3,         // um dia com mais de 3x o normal (muitas aulas marcadas juntas) conta como 3x
};

const Previsao = {
  // O que andou na barra, por dia: { '2026-12-15': 1.2 }. Vídeo, ou tópico em módulo sem vídeos.
  ganhoPorDia(curso) {
    const mapa = {};
    for (const m of curso.modulos) for (const x of m.conta) {
      const quando = x.tipo === 'topico' ? Estado.curso(curso.id).temas[x.id] : Estado.verVideo(x).visto;
      if (!quando) continue;
      const dia = chaveDia(new Date(quando));
      mapa[dia] = (mapa[dia] || 0) + Progresso.vale(curso, x);
    }
    return mapa;
  },
  // Os dias em que você estudou este curso: andou na barra, fez foco nele ou assistiu a um pedaço de vídeo.
  // Descanso planejado e dia congelado ficam de fora.
  diasDeEstudo(curso, ganho, hoje) {
    const dias = new Set([...Object.keys(ganho), ...Object.keys(Progresso.segundosPorDia(curso.id)).filter(d => d !== hoje),
      ...Estado.dados.historico.filter(h => h.curso === curso.id && h.origem === 'player' && h.seg >= 60).map(h => chaveDia(new Date(h.quando))).filter(d => d !== hoje)]);
    return [...dias].filter(d => d <= hoje && !Estado.dados.dias[d]?.congelado && !Progresso.descansou(d)).sort();
  },
  // Dias por semana que você costuma estudar o curso, sem o descanso contar como falta: { porSemana, podem }
  frequencia(dias, hoje) {
    const desde = [somarDias(hoje, 1 - PREVISAO.janela), dias[0]].sort().at(-1), inicio = diasEntre(desde, hoje) < 6 ? somarDias(hoje, -6) : desde, estudados = new Set(dias);
    let valem = 0, feitos = 0, total = 0;
    for (let d = inicio; d <= hoje; d = somarDias(d, 1)) {
      total++;
      if (Progresso.descansou(d)) continue;
      if (d === hoje && !estudados.has(d)) { total--; continue; }   // o dia de hoje ainda não acabou
      valem++;
      if (estudados.has(d)) feitos++;
    }
    const podem = valem / (total || 1) * 7;   // dias da semana que não são descanso
    return { porSemana: Math.max(1, valem ? feitos / valem * podem : 0), podem: Math.max(1, podem) };
  },

  // situacao: 'vazio' (curso sem conteúdo), 'concluido', 'coletando', 'longe' ou 'pronta'.
  calcular(curso, hoje = chaveDia()) {
    if (!curso?.modulos.some(m => m.conta.length)) return { situacao: 'vazio' };
    const ganho = this.ganhoPorDia(curso), falta = 100 - Progresso.percentual(curso);
    if (falta <= 0) return { situacao: 'concluido', dia: Object.keys(ganho).sort().at(-1) || hoje };
    const todos = this.diasDeEstudo(curso, ganho, hoje), dias = todos.slice(-PREVISAO.amostra);
    if (dias.length < PREVISAO.minimo) return { situacao: 'coletando', dias: dias.length };

    const crus = dias.map(d => ganho[d] || 0), comGanho = crus.filter(Boolean).sort((a, b) => a - b);
    if (!comGanho.length) return { situacao: 'coletando', dias: dias.length };
    const meio = comGanho[Math.floor((comGanho.length - 1) / 2)], valores = crus.map(g => Math.min(g, meio * PREVISAO.exagero));
    const media = lista => lista.reduce((a, b) => a + b, 0) / (lista.length || 1);
    const pesos = valores.map((_, i) => i + 1), ritmo = valores.reduce((t, g, i) => t + g * pesos[i], 0) / pesos.reduce((a, b) => a + b, 0);
    // Os melhores e os mais leves dias dão a faixa. Ela nunca fica estreita demais (10%) nem exagerada (metade ou dobro).
    const ordem = [...valores].sort((a, b) => b - a), terco = Math.max(1, Math.round(ordem.length / 3));
    const rapido = limitar(media(ordem.slice(0, terco)), ritmo * 1.1, ritmo * 2), lento = limitar(media(ordem.slice(-terco)), ritmo * 0.5, ritmo * 0.9);
    const metade = Math.floor(valores.length / 2), antes = media(valores.slice(0, metade)), agora = media(valores.slice(-metade));
    const tendencia = valores.length < 4 ? 'igual' : agora > antes * 1.15 ? 'subindo' : agora < antes * 0.85 ? 'caindo' : 'igual';

    const { porSemana, podem } = this.frequencia(todos, hoje);
    const prazo = (r, f = porSemana) => Math.ceil(Math.ceil(falta / r - 1e-9) / f * 7), data = n => somarDias(hoje, n);
    const maisUm = Math.min(podem, porSemana + 1), base = { falta, ritmo, tendencia, porSemana, dias: dias.length, faltamDias: Math.ceil(falta / ritmo - 1e-9) };
    if (prazo(ritmo) > PREVISAO.limite) return { situacao: 'longe', ...base };
    return { situacao: 'pronta', ...base, meio: data(prazo(ritmo)), cedo: data(prazo(rapido)), tarde: data(Math.min(prazo(lento), PREVISAO.limite * 2)),
      comMaisUm: maisUm - porSemana >= 0.5 ? data(prazo(ritmo, maisUm)) : '' };
  },
};

/* ---------- textos ---------- */

const MESES_INTEIROS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
// "20 de fevereiro", com o ano só quando não é o atual.
function diaPorExtenso(dia, hoje = chaveDia()) {
  const [a, m, d] = dia.split('-').map(Number);
  return `${d === 1 ? '1º' : d} de ${MESES_INTEIROS[m - 1]}${a === Number(hoje.slice(0, 4)) ? '' : ` de ${a}`}`;
}
// "Entre fev e mar de 2027", "Entre dez de 2026 e fev de 2027" ou, no mesmo mês, "Entre 5 e 19 de fevereiro de 2027".
function faixaDeDatas(cedo, tarde) {
  const [a1, m1, d1] = cedo.split('-').map(Number), [a2, m2, d2] = tarde.split('-').map(Number);
  if (cedo === tarde) return `Por volta de ${d1} de ${MESES_INTEIROS[m1 - 1]} de ${a1}`;
  if (a1 === a2 && m1 === m2) return `Entre ${d1} e ${d2} de ${MESES_INTEIROS[m1 - 1]} de ${a1}`;
  return `Entre ${MESES[m1 - 1]}${a1 === a2 ? '' : ` de ${a1}`} e ${MESES[m2 - 1]} de ${a2}`;
}
const TEXTO_COLETANDO = 'Ainda coletando dados do seu ritmo';
const TEXTO_LONGE = 'Este curso é uma jornada longa. Conforme você estuda, a data vai aparecendo aqui.';
const SETAS_RITMO = { subindo: ['tendencia-sobe', 'subindo'], igual: ['tendencia-igual', 'estável'], caindo: ['tendencia-desce', 'mais leve nos últimos dias'] };
const ritmoEmTexto = p => `${decimal(p.ritmo, p.ritmo < 1 ? 2 : 1)}%`;

/* ---------- telas ---------- */

// Hoje: uma linha curta, com o caminho para o detalhe.
function linhaPrevisao(curso) {
  const p = Previsao.calcular(curso);
  if (p.situacao === 'vazio') return '';
  const texto = { concluido: () => `Curso concluído em <b>${diaPorExtenso(p.dia)}</b>`, coletando: () => TEXTO_COLETANDO, longe: () => 'Uma jornada longa, um dia de cada vez',
    pronta: () => `Término por volta de <b>${diaPorExtenso(p.meio)}</b> <small>estimativa pelo seu ritmo</small>` }[p.situacao]();
  return `<p class="linha-previsao"><a href="#/${curso.id}/estatisticas">${icone(p.situacao === 'concluido' ? 'trofeu' : 'agenda')}<span>${texto}</span></a></p>`;
}

// Estatísticas: a faixa, o ritmo e a comparação. Sem curso escolhido, uma linha para cada curso com conteúdo.
function cartaoPrevisao(so) {
  if (!so) {
    const linhas = listaDeCursos().map(c => [c, Previsao.calcular(c)]).filter(([, p]) => p.situacao !== 'vazio');
    return !linhas.length ? '' : `<section class="cartao c12 previsao"><div class="titulo-secao"><h2>Previsão de término</h2><span class="suave">estimativa pelo seu ritmo</span></div>
      <ul class="previsao-cursos">${linhas.map(([c, p]) => `<li><a href="#/${c.id}/estatisticas">${icone(c.icone)}<span><strong>${esc(c.nome)}</strong><small>${{ concluido: () => `Concluído em ${diaPorExtenso(p.dia)}`, coletando: () => TEXTO_COLETANDO, longe: () => 'Uma jornada longa, um dia de cada vez', pronta: () => `Por volta de ${diaPorExtenso(p.meio)}. ${faixaDeDatas(p.cedo, p.tarde)}` }[p.situacao]()}</small></span></a></li>`).join('')}</ul></section>`;
  }
  const p = Previsao.calcular(so), topo = extra => `<section class="cartao c12 previsao"><div class="titulo-secao"><h2>Previsão de término</h2><span class="suave">${extra}</span></div>`;
  if (p.situacao === 'vazio') return '';
  if (p.situacao === 'concluido') return `${topo(esc(so.nome))}<p class="previsao-data">Concluído em ${diaPorExtenso(p.dia)}</p><p class="suave">Você foi até o fim. Parabéns!</p></section>`;
  if (p.situacao === 'coletando') return `${topo(esc(so.nome))}<p class="previsao-data pequena">${TEXTO_COLETANDO}</p><p class="suave">Depois de uns ${PREVISAO.minimo} dias de estudo neste curso, a estimativa aparece aqui sozinha.</p></section>`;
  const [ic, nome] = SETAS_RITMO[p.tendencia];
  const ritmo = `<div><dt>Seu ritmo</dt><dd>${ritmoEmTexto(p)} <small>por dia de estudo</small></dd><dd class="tendencia ${p.tendencia}">${icone(ic)}${nome}</dd></div>
      <div><dt>Sua frequência</dt><dd>${decimal(p.porSemana, 1)} <small>dias por semana</small></dd></div>
      <div><dt>Falta no curso</dt><dd>${decimal(p.falta, 0)}%${p.faltamDias <= 90 ? ` <small>uns ${plural(p.faltamDias, 'dia', 'dias')} de estudo</small>` : ''}</dd></div>`;
  if (p.situacao === 'longe') return `${topo('estimativa pelo seu ritmo')}<p class="previsao-data pequena">${TEXTO_LONGE}</p><dl class="previsao-numeros">${ritmo}</dl></section>`;
  return `${topo('estimativa pelo seu ritmo')}
    <p class="previsao-data">Por volta de ${diaPorExtenso(p.meio)}</p><p class="previsao-faixa">${faixaDeDatas(p.cedo, p.tarde)}</p>
    <dl class="previsao-numeros">${ritmo}</dl>
    ${p.comMaisUm && p.comMaisUm < p.meio ? `<p class="previsao-extra">${icone('ideia')}<span>Se você estudar 1 dia a mais por semana, termina por volta de <b>${diaPorExtenso(p.comMaisUm)}</b>.</span></p>` : ''}
    <p class="miudo">Conta os seus últimos dias de estudo neste curso, e os mais novos pesam mais. O seu dia de descanso não entra na conta. Só você vê isto.</p></section>`;
}

// Meu perfil: uma linha do curso atual. Não faz parte da ficha, então nunca vai para o perfil público.
function linhaPrevisaoPerfil() {
  const curso = ultimoCurso(), p = Previsao.calcular(curso);
  const texto = { concluido: () => `Você concluiu ${esc(curso.nome)} em <b>${diaPorExtenso(p.dia)}</b>.`, coletando: () => `${esc(curso.nome)}: ${TEXTO_COLETANDO.toLowerCase()}.`, longe: () => `${esc(curso.nome)}: uma jornada longa, um dia de cada vez.`,
    pronta: () => `No seu ritmo, ${esc(curso.nome)} termina por volta de <b>${diaPorExtenso(p.meio)}</b> (é uma estimativa).` }[p.situacao];
  return texto ? `<p class="linha-previsao no-perfil">${icone('agenda')}<span>${texto()} <small>Só você vê esta linha.</small></span></p>` : '';
}
