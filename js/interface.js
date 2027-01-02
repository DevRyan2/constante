/* =====================================================================
   INTERFACE: peças visuais usadas em todas as telas
   Ícones, chama, anel, gráfico de barras, calendário, avisos e confete.
   ===================================================================== */

/* ---------- ícones (linha de 1.8, área de 24x24) ---------- */

const ICONES = {
  hoje: '<path d="M4 11.5 12 4l8 7.5"/><path d="M6 10v9h12v-9"/><path d="M10 19v-5h4v5"/>',
  play: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10.5 9.5 4 2.5-4 2.5z" fill="currentColor"/>',
  mapa: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.8"/>',
  codigo: '<path d="m8.5 8-4.5 4 4.5 4"/><path d="m15.5 8 4.5 4-4.5 4"/><path d="m13.5 5.5-3 13"/>',
  grafico: '<path d="M4 20h16"/><path d="M7 16v-4"/><path d="M12 16V6"/><path d="M17 16V9"/>',
  trofeu: '<path d="M8 4h8v6a4 4 0 0 1-8 0z"/><path d="M8 6H4.5a3.5 3.5 0 0 0 4 4"/><path d="M16 6h3.5a3.5 3.5 0 0 1-4 4"/><path d="M12 14v3"/><path d="M8.5 20h7"/><path d="M10 20a2 2 0 0 1 4 0"/>',
  ajustes: '<path d="M4 7h9"/><path d="M17 7h3"/><circle cx="15" cy="7" r="2"/><path d="M4 17h3"/><path d="M11 17h9"/><circle cx="9" cy="17" r="2"/>',
  fogo: '<path d="M12 3c.8 3.6 5.8 5.6 5.8 11a5.8 5.8 0 0 1-11.6 0c0-2.4 1.2-4 2.3-5.2.3 1.3.9 2 1.7 2.3C9.9 8.2 10.2 5.5 12 3z"/>',
  relogio: '<circle cx="12" cy="12" r="8"/><path d="M12 7.500V12l3 2"/>',
  alvo: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>',
  lista: '<path d="m4 7 1.5 1.500L8 6"/><path d="m4 16 1.5 1.500L8 15"/><path d="M11.5 7.500H20"/><path d="M11.5 16.500H20"/>',
  nota: '<path d="M6 4h9l4 4v12H6z"/><path d="M14.5 4v4.500H19"/><path d="M9 13h7"/><path d="M9 16.500h5"/>',
  bandeira: '<path d="M6 21V4"/><path d="M6 5c4-2.5 8 2 12 0v8c-4 2-8-2.5-12 0"/>',
  gelo: '<path d="M12 3v18"/><path d="m4.2 7.5 15.6 9"/><path d="m19.8 7.5-15.6 9"/><path d="m9.5 4.5 2.5 2.2 2.5-2.2"/><path d="m9.5 19.5 2.5-2.2 2.5 2.2"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.5 12h2M19.5 12h2M5.3 5.300l1.4 1.400M17.3 17.300l1.4 1.400M5.3 18.700l1.4-1.400M17.3 6.700l1.4-1.4"/>',
  pessoa: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.800 20a7.200 7.200 0 0 1 14.400 0"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>',
  estrela: '<path d="m12 4 2.400 5 5.400.700-4 3.800 1 5.400L12 16.300 7.200 18.900l1-5.400-4-3.800 5.400-.700z"/>',
  mais3: '<circle cx="5.500" cy="12" r="1.600" fill="currentColor"/><circle cx="12" cy="12" r="1.600" fill="currentColor"/><circle cx="18.500" cy="12" r="1.600" fill="currentColor"/>',
  coracao: '<path d="M12 19.500C5.500 15 3.800 11.800 3.800 9A4.200 4.200 0 0 1 12 7.600 4.200 4.200 0 0 1 20.200 9c0 2.800-1.700 6-8.200 10.500z"/>',
  agenda: '<rect x="4" y="6" width="16" height="14" rx="3"/><path d="M8 3.500V8M16 3.500V8M4 11h16"/><path d="m9.500 15.500 1.800 1.700 3.200-3.400"/>',
  lua: '<path d="M19.5 14A8 8 0 0 1 10 4.500a8 8 0 1 0 9.5 9.500z"/>',
  certo: '<path d="m5 12.5 4.5 4.500L19 7.5"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  menos: '<path d="M5 12h14"/>',
  caderno: '<path d="M7 4h11a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H7z"/><path d="M7 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2"/><path d="M10.500 12.500l2 2 3.500-4"/>',
  'rosto-bom': '<circle cx="12" cy="12" r="8.500"/><path d="M8.500 14c1 1.700 2.200 2.500 3.500 2.500s2.500-.8 3.500-2.500"/><path d="M9 9.500v.6M15 9.500v.6"/>',
  'rosto-meio': '<circle cx="12" cy="12" r="8.500"/><path d="M8.800 15.200h6.400"/><path d="M9 9.500v.6M15 9.500v.6"/>',
  'rosto-duvida': '<circle cx="12" cy="12" r="8.500"/><path d="M9.800 9.600a2.300 2.300 0 1 1 3.500 2c-.9.5-1.300 1-1.300 1.900"/><path d="M12 16.300v.2"/>',
  fechar: '<path d="m6 6 12 12M18 6 6 18"/>',
  seta: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  abrir: '<path d="m9 6 6 6-6 6"/>',
  voltarPagina: '<path d="m15 6-6 6 6 6"/>',
  voltar: '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
  externo: '<path d="M14 4h6v6"/><path d="m20 4-9 9"/><path d="M18 14v6H4V6h6"/>',
  iniciar: '<path d="M8 5.500v13l10.5-6.500z" fill="currentColor"/>',
  pausar: '<path d="M8.5 6v12M15.5 6v12" stroke-width="3"/>',
  parar: '<rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor"/>',
  pular: '<path d="M6 6v12l8.5-6z" fill="currentColor"/><path d="M18 6v12"/>',
  trocar: '<path d="M4 9h13l-3-3.5"/><path d="M20 15H7l3 3.5"/>',
  copiar: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
  baixar: '<path d="M12 4v11"/><path d="m7.5 11 4.5 4.5 4.5-4.5"/><path d="M4.5 20h15"/>',
  enviar: '<path d="M12 15.500V4.5"/><path d="M7.5 9 12 4.5 16.5 9"/><path d="M4.5 20h15"/>',
  cadeado: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  lixo: '<path d="M5 7h14"/><path d="M9.5 7V4.500h5V7"/><path d="m7 7 .8 12.500h8.400L17 7"/>',
  teclado: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M8 14h8"/>',
  ideia: '<path d="M9 17h6"/><path d="M10 20h4"/><path d="M9 17c0-2-3-3.5-3-7a6 6 0 0 1 12 0c0 3.5-3 5-3 7"/>',
  alerta: '<path d="M12 4 3 19.500h18z"/><path d="M12 10v4.500M12 17v.01"/>',
  ramo: '<circle cx="7" cy="5.5" r="2"/><circle cx="7" cy="18.5" r="2"/><circle cx="17" cy="8.5" r="2"/><path d="M7 7.500v9"/><path d="M17 10.500c0 4-10 2-10 6"/>',
  sigma: '<path d="M17 7V5H7l6 7-6 7h10v-2"/>',
  tabela: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16M4 14.500h16M10 5v14"/>',
  rede: '<circle cx="5" cy="7" r="1.8"/><circle cx="5" cy="17" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="7" r="1.8"/><circle cx="19" cy="17" r="1.8"/><path d="m6.5 8 4 3M6.5 16l4-3M13.5 11l4-3M13.5 13l4 3"/>',
  banco: '<ellipse cx="12" cy="6" rx="7" ry="2.8"/><path d="M5 6v12c0 1.500 3.1 2.8 7 2.800s7-1.3 7-2.8V6"/><path d="M5 12c0 1.500 3.1 2.8 7 2.800s7-1.3 7-2.8"/>',
  faisca: '<path d="M12 3.5 13.8 10l6.7 2-6.7 2L12 20.5 10.2 14l-6.7-2 6.7-2z"/>',
  ia: '<rect x="6" y="6" width="12" height="12" rx="3"/><path d="M9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3"/><path d="m12 9 .9 2.1 2.1.9-2.1.9L12 15l-.9-2.1L9 12l2.1-.9z" fill="currentColor" stroke-width="1"/>',
  pessoas: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.2A4.6 4.6 0 0 1 21 18.5"/>',
  'tendencia-sobe': '<path d="M4 17l6-6 4 4 6-8"/><path d="M15 7h5v5"/>',
  'tendencia-igual': '<path d="M4 12h16"/><path d="m16 8 4 4-4 4"/>',
  'tendencia-desce': '<path d="M4 7l6 6 4-4 6 8"/><path d="M15 17h5v-5"/>',
  capelo: '<path d="M12 5 2.5 9.5 12 14l9.5-4.500z"/><path d="M6.5 11.500V16c1.500 1.500 3.400 2.200 5.500 2.200s4-.7 5.500-2.200v-4.500"/><path d="M21.5 9.500V15"/>',   // curso do Cederj
  frasco: '<path d="M9 3.5h6"/><path d="M10 3.500v6L4.800 18.200A1.800 1.800 0 0 0 6.400 21h11.200a1.800 1.800 0 0 0 1.600-2.800L14 9.500v-6"/><path d="M7.500 15.500h9"/><path d="M11 18.300v.01M14 17.800v.01" stroke-width="2.400"/>',   // curso de Química e Física
  livro: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M9 7.5h7M9 11h5"/>',
  // Curso de JavaScript: a logo da linguagem (quadrado amarelo com "JS" em preto), por decisão do Ryan. Não trocar por ícone genérico.
  // Cores fixas, para não mudar com o tema. No tema claro, um contorno fino (css/base.css, .logo-js-borda).
  javascript: '<g class="logo-js" transform="translate(-1.500 -1.500) scale(1.125)"><rect class="logo-js-borda" x="4" y="4" width="16" height="16" rx="1.500" fill="#F7DF1E" stroke="none" stroke-width=".9"/><path d="M13.2 11.6v5.300c0 1.300-.6 1.900-1.600 1.900-.7 0-1.200-.3-1.500-.9" stroke="#000" stroke-width="1.700"/><path d="M18.700 12.400c-.3-.6-.9-.9-1.600-.9-1 0-1.700.6-1.700 1.400 0 1 .9 1.300 1.800 1.600 1 .3 1.800.7 1.800 1.800 0 .9-.8 1.500-1.900 1.500-.8 0-1.500-.4-1.900-1.100" stroke="#000" stroke-width="1.700"/></g>',
  lupa: '<circle cx="11" cy="11" r="6"/><path d="m15.5 15.5 4 4"/>',
  lapis: '<path d="M4.5 19.5h4l10-10-4-4-10 10z"/><path d="m13 7 4 4"/>',
  ferramenta: '<path d="M14.500 4a5 5 0 0 0-4.600 7L4 16.900A1.900 1.900 0 0 0 6.700 19.600l5.900-5.900A5 5 0 0 0 19 9l-2.800 1-1.900-1.900 1-2.800z"/>',
  python: '<path d="M8.5 12H6a2.5 2.5 0 0 1-2.5-2.500v-1A2.5 2.5 0 0 1 6 6h2.500V5.500A2.5 2.5 0 0 1 11 3h2a2.5 2.5 0 0 1 2.5 2.500V9a3 3 0 0 1-3 3h-4z"/><path d="M15.5 12H18a2.5 2.5 0 0 1 2.5 2.500v1A2.5 2.5 0 0 1 18 18h-2.500v.5A2.5 2.5 0 0 1 13 21h-2a2.5 2.5 0 0 1-2.5-2.500V15a3 3 0 0 1 3-3h4z"/><path d="M11.5 6h.01M12.5 18h.01" stroke-width="2.2"/>',
  // Curso de Inglês (cartões): balão de fala com "A", cartões, alto-falante e desfazer.
  idioma: '<path d="M4.5 4.5h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9.5l-3.5 3v-3H4.5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2z"/><path d="m7 12.200 2.500-5.700 2.500 5.700M7.800 10.400h3.400"/><path d="M19.500 9.500a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-.5v2.500L16 18.500h-3.500"/>',
  cartas: '<rect x="8" y="3.500" width="12" height="16" rx="2"/><path d="M5.500 7v12a2 2 0 0 0 2 2H15"/><path d="M11.500 9.500h5M11.500 13h3.500"/>',
  som: '<path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z"/><path d="M15.500 9a4 4 0 0 1 0 6"/><path d="M18 6.500a7.500 7.500 0 0 1 0 11"/>',
  desfazer: '<path d="M9 14 4.500 9.500 9 5"/><path d="M4.500 9.500H14a5.500 5.500 0 0 1 0 11h-3"/>',
};
// Ícone de um curso: o que o arquivo do curso escolheu, ou o livro quando faltar (nunca um espaço vazio).
const ICONE_CURSO_PADRAO = 'livro';
const iconeCurso = (curso, classe = '') => icone(ICONES[curso?.icone] ? curso.icone : ICONE_CURSO_PADRAO, classe);
const icone = (nome, classe = '') => `<svg class="icone ${classe}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[nome] || ICONES.alvo}</svg>`;

function anel(pct, { tamanho = 120, traco = 8, classe = '', dentro = '' } = {}) {
  const raio = (tamanho - traco) / 2, volta = 2 * Math.PI * raio;
  return `<div class="anel ${classe}" style="--tam:${tamanho}px">
    <svg viewBox="0 0 ${tamanho} ${tamanho}" aria-hidden="true">
      <circle class="anel-trilho" cx="${tamanho / 2}" cy="${tamanho / 2}" r="${raio}" stroke-width="${traco}"/>
      <circle class="anel-valor" cx="${tamanho / 2}" cy="${tamanho / 2}" r="${raio}" stroke-width="${traco}" stroke-dasharray="${volta}" stroke-dashoffset="${volta * (1 - limitar(pct, 0, 100) / 100)}" data-volta="${volta}"/>
    </svg><div class="anel-dentro">${dentro}</div></div>`;
}

// classe 'viva' põe o reflexo que passa pela barra (usado nas barras principais).
const barra = (pct, rotulo = 'Progresso', classe = '') => `<div class="barra ${classe}" role="progressbar" aria-label="${esc(rotulo)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}" data-pct="${pct}"><span style="transform:translateX(${pct - 100}%)"></span></div>`;

// Número que sobe animado até o valor (quem anima é js/efeitos.js). O texto final já vem pronto.
// chave -> nome único na tela. fixo -> só anima quando o valor muda, não a cada troca de página.
// Abaixo de 1%, mostra duas casas: o primeiro vídeo já tira a barra do zero.
const porcento = n => `${decimal(n, n < 1 ? 2 : 1)}%`;
const FORMATOS = { inteiro: n => String(Math.round(n)), porcento, duracao: n => duracao(n) };
const contar = (valor, formato, chave, fixo = false) => `<span class="contar" data-valor="${valor}" data-formato="${formato}" data-chave-num="${chave}" ${fixo ? 'data-fixo' : ''}>${FORMATOS[formato](valor)}</span>`;

const RARIDADES = ['Comum', 'Rara', 'Épica', 'Lendária'];

/* ---------- gráfico de barras (minutos) ---------- */

// dados: [{ rotulo, valor, dica, destaque }]
function graficoBarras(dados, { meta = 0, resumo = '' } = {}) {
  const maior = Math.max(...dados.map(d => d.valor), meta, 30);
  const passo = [10, 15, 30, 60, 120, 300, 600, 1200, 3000, 6000].find(p => maior / p <= 4) || 12000;
  const topo = Math.ceil(maior / passo) * passo;
  const linhas = Array.from({ length: Math.round(topo / passo) + 1 }, (_, i) => i * passo);
  const cadaRotulo = Math.ceil(dados.length / 12);
  return `<div class="grafico" role="img" aria-label="${esc(resumo)}">
    <div class="grafico-area">
      ${linhas.map(v => `<div class="grafico-linha" style="bottom:${v / topo * 100}%"><span>${v ? duracao(v * 60) : '0'}</span></div>`).join('')}
      ${meta ? `<div class="grafico-meta" style="bottom:${meta / topo * 100}%"><span>meta</span></div>` : ''}
      <div class="grafico-barras">${dados.map(d => `<div class="grafico-coluna ${d.destaque ? 'destaque' : ''}" data-dica="${esc(d.dica)}"><i style="height:${d.valor / topo * 100}%"></i></div>`).join('')}</div>
    </div>
    <div class="grafico-rotulos">${dados.map((d, i) => `<span class="${d.destaque ? 'destaque' : ''}">${i % cadaRotulo === 0 ? d.rotulo : ''}</span>`).join('')}</div>
  </div>`;
}

/* ---------- calendário de constância ---------- */

function calendario(cursoId, semanas = 53) {
  const hoje = chaveDia(), segundos = Progresso.segundosPorDia(cursoId), videos = Progresso.videosPorDia(cursoId);
  let dia = somarDias(inicioDaSemana(hoje), -7 * (semanas - 1));
  const celulas = [], meses = [];
  for (let s = 0; s < semanas; s++) {
    const d = dataDaChave(dia);
    if (d.getDate() <= 7) meses.push(`<span style="grid-column:${s + 1}">${MESES[d.getMonth()]}</span>`);
    for (let i = 0; i < 7; i++, dia = somarDias(dia, 1)) {
      if (dia > hoje) { celulas.push('<i class="vazia"></i>'); continue; }
      const seg = segundos[dia] || 0, vid = videos[dia] || 0, reg = Estado.dados.dias[dia] || {};
      const tar = cursoId ? 0 : Planos.soma('tarefasDoDia', dia);   // tarefa do Cederj ou do Química e Física pinta o dia como um vídeo
      const partes = [seg ? `${duracao(seg)} de foco` : '', vid ? plural(vid, 'vídeo', 'vídeos') : '', ...(tar ? Planos.tarefasDoDia(dia).map(x => x[1]) : []), reg.congelado ? 'dia congelado' : '', reg.descanso ? 'descanso planejado' : ''].filter(Boolean);
      celulas.push(`<i class="n${Progresso.intensidade(seg, vid + tar)} ${reg.congelado ? 'congelada' : reg.descanso ? 'descanso' : ''} ${dia === hoje ? 'hoje' : ''}" data-dica="${dataCurta(dia)}: ${partes.join(', ') || 'sem estudo'}"></i>`);
    }
  }
  return `<div class="calendario">
    <div class="calendario-rolagem" tabindex="0" aria-label="Calendário do último ano"><div class="calendario-miolo" style="--semanas:${semanas}">
      <div class="calendario-meses">${meses.join('')}</div>
      <div class="calendario-dias"><span>seg</span><span>qua</span><span>sex</span></div>
      <div class="calendario-celulas">${celulas.join('')}</div>
    </div></div>
    <div class="calendario-legenda"><span>Menos</span>${[0, 1, 2, 3, 4].map(n => `<i class="n${n}"></i>`).join('')}<span>Mais</span><i class="n0 congelada"></i><span>Congelado</span><i class="n0 descanso"></i><span>Descanso</span></div>
  </div>`;
}

/* ---------- avisos, janelas e comemorações ---------- */

const Interface = {
  // Mensagem rápida no canto. acoes: [{ texto, fazer }]. foco: é o convite para continuar o foco, que precisa funcionar também em tela cheia.
  aviso(texto, tipo = '', { acoes = [], tempo = 5000, foco = false } = {}) {
    const el = document.createElement('div');
    el.className = `aviso ${tipo}${foco ? ' de-foco' : ''}`;
    el.innerHTML = `<span>${esc(texto)}</span>`;
    const sair = () => { el.classList.add('saindo'); if (this.emTelaCheia) this.porCima(); setTimeout(() => el.remove(), 250); };
    acoes.forEach(a => {
      const b = document.createElement('button');
      b.className = 'botao pequeno'; b.textContent = a.texto;
      b.onclick = () => { a.fazer?.(); sair(); };
      el.append(b);
    });
    const caixa = $('#avisos');
    caixa.append(el);
    // No máximo 3 na tela: o mais antigo sai para não cobrir a página.
    while (caixa.children.length > 3) caixa.firstElementChild.remove();
    this.porCima();
    if (tempo) setTimeout(sair, tempo);
    return el;
  },
  // Como 'popover', os avisos aparecem até por cima de uma janela aberta e do vídeo em tela cheia. Mas em tela cheia o navegador
  // só aceita clique no que está em tela cheia (o vídeo do YouTube) ou numa janela modal. Por isso o convite para continuar o foco
  // vai, nessa hora, para dentro de uma janela transparente: mesmo lugar, mesmo visual, e o vídeo segue em tela cheia.
  emTelaCheia: null,   // essa janela, enquanto existir
  porCima() {
    const caixa = $('#avisos'), d = this.emTelaCheia, convite = document.fullscreenElement && $('.aviso.de-foco:not(.saindo, .guardado)', caixa);
    if (convite && d) return;
    if (convite) return this.abrirEmTelaCheia(caixa, convite);
    if (d) { this.emTelaCheia = null; d.after(caixa); d.close(); d.remove(); this.devolverAoVideo(); }
    if (caixa.showPopover) { if (caixa.matches(':popover-open')) caixa.hidePopover(); caixa.showPopover(); }
  },
  abrirEmTelaCheia(caixa, convite) {
    const d = this.emTelaCheia = document.createElement('dialog');
    this.devolverAoVideo = lembrarFoco();   // o teclado volta para onde estava
    d.className = 'avisos-tela-cheia';
    d.tabIndex = -1;
    d.setAttribute('aria-label', $('span', convite).textContent);
    if (caixa.matches(':popover-open')) caixa.hidePopover();
    caixa.after(d);
    d.append(caixa);
    d.onclick = e => { if (e.target === d) this.largarConvite(); };   // clicou no vídeo
    d.oncancel = e => { e.preventDefault(); this.largarConvite(); };
    // P (o atalho do Pomodoro) ou Enter aceitam. Tab anda pelos botões. Qualquer outra tecla devolve o teclado ao vídeo.
    d.onkeydown = e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || ['Tab', 'Shift', 'Control', 'Alt', 'Meta', 'Escape'].includes(e.key)) return;
      if (e.target.closest('button') && ['Enter', ' '].includes(e.key)) return;
      e.preventDefault(); e.stopPropagation();
      if (e.key === 'Enter' || e.key.toLowerCase() === 'p') $('.aviso.de-foco:not(.saindo, .guardado) button', d)?.click(); else this.largarConvite();
    };
    d.showModal();
    d.focus();   // e não no botão: um Espaço para o vídeo não pode começar o foco sem querer
  },
  // Preferiu o vídeo: o convite sai da frente e volta, inteiro, quando a tela cheia acabar.
  largarConvite() {
    $$('#avisos .aviso.de-foco').forEach(el => el.classList.add('guardado'));
    this.porCima();
  },
  // Entrou ou saiu da tela cheia.
  mudouTelaCheia() {
    if (!document.fullscreenElement) $$('#avisos .guardado').forEach(el => el.classList.remove('guardado'));
    if (this.emTelaCheia || $('#avisos .de-foco')) this.porCima();
  },

  // Janela central. Fecha com Esc, no X, nos botões ou clicando fora (veja fecharAoClicarFora).
  // aoFechar recebe COMO ela fechou: 'botao' (X ou um botão), 'fora' (clique no fundo),
  // 'esc' ou 'outra' (outra janela tomou o lugar). Janelas que aparecem sozinhas usam isso
  // para só guardar uma decisão quando a pessoa escolheu de verdade.
  janela(html, { classe = '', aoFechar } = {}) {
    const d = $('#janela');
    this.fechar('outra');   // se havia outra aberta, termina ela antes
    this.comoFechou = 'botao';
    d.className = classe;
    d.innerHTML = `<button class="botao-icone janela-fechar" data-acao="fecharJanela" aria-label="Fechar">${icone('fechar')}</button>${html}`;
    d.oncancel = () => { this.comoFechou = 'esc'; };
    const devolverFoco = lembrarFoco();
    d.onclose = () => { if (d.open) return; d.innerHTML = ''; d.onclose = null; d.oncancel = null; aoFechar?.(this.comoFechou); devolverFoco(); };
    fecharAoClicarFora(d, d, () => this.fechar('fora'));
    d.showModal();
    return d;
  },
  // Fecha e já conclui o que a janela fazia, sem esperar o aviso do navegador.
  fechar(como = 'botao') {
    const d = $('#janela');
    if (d.onclose) this.comoFechou = como;
    if (d.open) d.close();
    d.onclose?.();
  },
  confirmar(titulo, texto, botao) {
    return new Promise(resolver => {
      let resposta = false;
      const d = this.janela(`<h2>${esc(titulo)}</h2><p class="suave">${esc(texto)}</p><div class="acoes fim"><button class="botao" data-acao="fecharJanela">Cancelar</button><button class="botao principal" id="confirmar">${esc(botao)}</button></div>`, { classe: 'estreita', aoFechar: () => resolver(resposta) });
      $('#confirmar', d).onclick = () => { resposta = true; this.fechar(); };
    });
  },

  fila: [],
  // Mostra uma comemoração por vez. As pequenas viram só um aviso.
  comemorar(eventos) {
    // Várias conquistas de uma vez viram uma comemoração só.
    const conquistas = eventos.filter(e => e.tipo === 'conquista');
    if (conquistas.length > 1) {
      const nomes = conquistas.slice(0, 4).map(e => e.titulo).join(', ') + (conquistas.length > 4 ? ` e mais ${conquistas.length - 4}` : '');
      const raridade = Math.max(...conquistas.map(e => e.raridade || 0));
      eventos = [...eventos.filter(e => e.tipo !== 'conquista'), { tipo: 'conquista', grande: true, icone: 'trofeu', conquista: { id: 'varias', ganhou: true, raridade, desenho: 'trofeu' }, figura: conquistas.every(e => e.visual) ? conquistas.find(e => e.raridade === raridade).figura : '', titulo: conquistas.every(e => e.visual) ? `${conquistas.length} itens novos no perfil` : `${conquistas.length} conquistas`, texto: `${nomes}.`, raridade }];
    }
    // Modo simples: conquistas, molduras e nível avisam baixinho (só a linha de aviso, sem festa nem confete).
    if (typeof Modo === 'object' && Modo.simples()) eventos = eventos.map(e => ['conquista', 'nivel'].includes(e.tipo) ? { ...e, grande: false, mini: false } : e);
    if (eventos.some(e => e.mini)) this.confete({ quantidade: 40, forca: 0.7 });
    eventos.forEach(e => { if (e.grande) this.fila.push(e); else this.aviso(`${e.titulo}${/[!?.]$/.test(e.titulo) ? '' : '.'} ${e.texto}`, 'fogo'); });
    if (!$('.festa')) this.proximaFesta();
  },
  // Espera as comemorações acabarem. Se outra janela abrir nesse tempo, desiste: nada pode se atropelar.
  depoisDaFesta(fazer) {
    const relogio = setInterval(() => {
      if ($('.festa') || this.fila.length) return;
      clearInterval(relogio);
      if (!$('#janela').open && !$('#paleta').open) fazer();
    }, 200);
  },
  proximaFesta() {
    const e = this.fila.shift();
    if (!e) return;
    const el = document.createElement('div');
    el.className = 'festa';
    el.setAttribute('role', 'status');
    el.classList.add(`festa-${e.tipo}`);
    if (e.raridade !== undefined) el.classList.add(`rar-${e.raridade}`);
    const figura = ['recorde', 'fogo'].includes(e.tipo) ? `<span class="festa-chama">${fogo({ dias: e.dias ?? Progresso.sequencia().atual, brasas: true })}</span>` : e.figura ? `<span class="festa-figura">${e.figura}</span>` : e.conquista ? `<span class="selo-desenho festa-desenho">${desenhoConquista({ ...e.conquista, ganhou: true })}</span>` : `<span class="selo ganhou">${icone(e.icone || 'lista')}</span>`;
    el.innerHTML = `<span class="raios" aria-hidden="true"></span><div class="festa-cartao">${figura}${e.raridade !== undefined ? `<span class="raridade">${RARIDADES[e.raridade]}</span>` : ''}<h2>${esc(e.titulo)}</h2><p>${esc(e.texto)}</p>${this.fila.length ? `<small class="miudo">Tem mais ${this.fila.length}</small>` : ''}</div>`;
    document.body.append(el);
    this.confete();
    // Terminar um módulo, um curso ou bater recorde merece mais: estouros dos dois lados.
    if (['curso', 'modulo', 'recorde', 'fogo'].includes(e.tipo) || e.raridade >= 2) [[0.15, 350], [0.85, 600], [0.5, 1000]].forEach(([x, espera]) => setTimeout(() => this.confete({ x: innerWidth * x, y: innerHeight * 0.7, quantidade: 70, forca: 1.2 }), espera));
    let saiu = false;
    const sair = () => { if (saiu) return; saiu = true; el.classList.add('saindo'); setTimeout(() => { el.remove(); this.proximaFesta(); }, 300); };
    el.onclick = sair;
    setTimeout(sair, e.tipo === 'curso' ? 7000 : 3600);
  },
  // x e y -> de onde sai. quantidade -> papéis. forca -> altura do salto.
  confete({ x = innerWidth / 2, y = innerHeight * 0.45, quantidade = Math.min(140, innerWidth / 6), forca = 1, largura = 200 } = {}) {
    if (Efeitos.calmo()) return;
    const tela = document.createElement('canvas');
    tela.className = 'confete';
    tela.width = innerWidth; tela.height = innerHeight;
    document.body.append(tela);
    const c = tela.getContext('2d'), estilo = getComputedStyle(document.documentElement);
    const cores = [estilo.getPropertyValue('--acento').trim(), estilo.getPropertyValue('--apoio').trim(), '#FF7A1A', '#FFFFFF'];
    const pecas = Array.from({ length: quantidade }, () => ({
      x: x + (Math.random() - 0.5) * largura, y, vx: (Math.random() - 0.5) * 16 * forca, vy: (-6 - Math.random() * 12) * forca,
      giro: Math.random() * 6, vg: (Math.random() - 0.5) * 0.3, l: 5 + Math.random() * 6, a: 8 + Math.random() * 8, cor: cores[Math.floor(Math.random() * cores.length)],
    }));
    const inicio = performance.now();
    const quadro = agora => {
      const t = (agora - inicio) / 2600;
      c.clearRect(0, 0, tela.width, tela.height);
      if (t >= 1) return tela.remove();
      c.globalAlpha = t > 0.7 ? (1 - t) / 0.3 : 1;
      for (const p of pecas) {
        p.vy += 0.35; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.giro += p.vg;
        c.save(); c.translate(p.x, p.y); c.rotate(p.giro); c.fillStyle = p.cor; c.fillRect(-p.l / 2, -p.a / 2, p.l, p.a); c.restore();
      }
      requestAnimationFrame(quadro);
    };
    requestAnimationFrame(quadro);
  },

  // Balãozinho de informação para qualquer elemento com data-dica.
  ligarDicas() {
    const balao = $('#balao');
    const mostrar = alvo => {
      if (!alvo) { balao.hidden = true; return; }
      balao.textContent = alvo.dataset.dica;
      balao.hidden = false;
      const r = alvo.getBoundingClientRect(), b = balao.getBoundingClientRect();
      balao.style.left = `${limitar(r.left + r.width / 2 - b.width / 2, 8, innerWidth - b.width - 8)}px`;
      balao.style.top = `${r.top - b.height - 8 < 8 ? r.bottom + 8 : r.top - b.height - 8}px`;
    };
    document.addEventListener('pointerover', e => { if (e.pointerType !== 'touch') mostrar(e.target.closest?.('[data-dica]')); });   // no toque, a dica não aparece nem fica grudada
    document.addEventListener('focusin', e => mostrar(e.target.closest?.('[data-dica]')));
    document.addEventListener('focusout', () => mostrar(null));
    document.addEventListener('click', () => mostrar(null));
    addEventListener('scroll', () => mostrar(null), true);
  },
};
