/* =====================================================================
   FOGO EVOLUTIVO: a chama da sequência muda de forma com os dias
   ---------------------------------------------------------------------
   Só enfeite: a sequência vem de Progresso.sequencia() e nada aqui muda
   as regras dela (dia mínimo, congelador, descanso).

   ESTAGIOS: a partir de quantos dias, o nome e o desenho. Cada um tem
   silhueta própria (não é só a cor), para quem não distingue as cores.
   Desenhos originais, em SVG, numa caixa de 64 x 80.

   fogo({ dias, aceso, gelo, brasas, classe })
     aceso: false -> o dia ainda está aberto: a mesma chama, mais fraca e parada.
     gelo: true   -> um congelador segurou a sequência: cristais na base.
     descanso: true -> hoje é o seu dia de descanso: a mesma chama, apagada e
                     parada, com uma lua no canto. Vale para os 7 estágios.

   VIRAR DE ESTÁGIO: uma comemoração curta, uma vez por estágio. Se você
   estiver num vídeo, num foco ou numa pausa, ela espera (veja Adiados).
   ===================================================================== */

const ESTAGIOS = [
  { de: 0, id: 'brasa', nome: 'Brasa', curto: 'brasa', cor: 'cinza' },
  { de: 1, id: 'laranja', nome: 'Chama pequena', curto: 'chama pequena', cor: 'laranja', a: '#E8590C', b: '#FFA94D', c: '#FFE8B0', linha: '#B93E00' },
  { de: 7, id: 'intensa', nome: 'Chama intensa', curto: 'chama intensa', cor: 'laranja forte', a: '#F0321E', b: '#FF8A1F', c: '#FFE08A', linha: '#A82508' },
  { de: 30, id: 'azul', nome: 'Chama azul', curto: 'chama azul', cor: 'azul', a: '#1250D6', b: '#3FA2FF', c: '#D8F1FF', linha: '#0B3AA0' },
  { de: 100, id: 'roxa', nome: 'Chama roxa', curto: 'chama roxa', cor: 'roxo', a: '#6A21D8', b: '#B266FF', c: '#F3DDFF', linha: '#4C1399' },
  { de: 200, id: 'agua', nome: 'Chama verde-água', curto: 'chama verde-água', cor: 'verde-água', a: '#00857C', b: '#21D3BD', c: '#DDFFF6', linha: '#00625C' },
  { de: 365, id: 'dourada', nome: 'Chama dourada', curto: 'chama dourada', cor: 'dourado', a: '#C77700', b: '#FFC233', c: '#FFF6CF', linha: '#8F5200' },
];

// Estrelinha de 4 pontas (faísca), com centro em x,y e raio r.
const faisca = (x, y, r, n = 0) => `<path class="fogo-faisca" style="--n:${n}" d="M${x} ${y - r}l${r * .28} ${r * .72} ${r * .72} ${r * .28}-${r * .72} ${r * .28}-${r * .28} ${r * .72}-${r * .28}-${r * .72}-${r * .72}-${r * .28} ${r * .72}-${r * .28}z"/>`;

// Cada desenho recebe as cores: A (fora), B (meio) e C (miolo).
const DESENHO_DO_FOGO = {
  // Duas pedras de carvão com um fio de fumaça. Neutro: é de onde a próxima chama sai.
  brasa: () => `<path class="fogo-fumaca" d="M32 44c-5-5 5-8 0-14s4-8 1-13"/>
    <path class="fogo-carvao" d="M8 64l7-11 13-3 8 6-3 13-17 3z"/><path class="fogo-carvao dois" d="M30 69l3-14 11-5 12 8 1 10-15 5z"/>
    <path class="fogo-risca" d="M16 60l8-3M39 61l9 1"/>`,
  laranja: (A, B, C, L) => `<path class="chama-fora" fill="${A}" stroke="${L}" d="M34 24c1 9 15 14 15 29a17 18 0 0 1-34 0c0-9 5-12 9-18 1 4 3 5 5 5 0-6 1-11 5-16z"/>
    <path class="chama-dentro" fill="${C}" d="M32 47c1 5 8 7 8 14a8 8 0 0 1-16 0c0-6 5-8 8-14z"/>`,
  intensa: (A, B, C, L) => `<path class="chama-fora" fill="${A}" stroke="${L}" d="M33 4c2 13 22 21 22 43a23 24 0 0 1-46 0c0-10 5-16 10-21 1 6 3 8 6 9 0-11 1-22 8-31z"/>
    <path class="chama-fora" fill="${B}" d="M33 22c1 9 16 14 16 28a16 17 0 0 1-33 0c0-8 4-12 8-16 1 4 3 6 5 6 0-7 1-13 4-18z"/>
    <path class="chama-dentro" fill="${C}" d="M33 43c1 5 9 8 9 16a9 9 0 0 1-19 0c0-5 3-8 5-10 1 2 2 3 3 3 0-4 1-6 2-9z"/>`,
  // Três línguas: a do meio alta e uma de cada lado.
  azul: (A, B, C, L) => `<path class="chama-fora" fill="${A}" stroke="${L}" d="M33 2c1 11 8 16 13 22 2-3 3-6 2-11 8 8 12 18 12 30a28 28 0 0 1-56 0c0-11 4-20 10-27 0 5 1 8 4 10 1-10 7-18 15-24z"/>
    <path class="chama-fora" fill="${B}" d="M33 19c1 8 6 12 10 16 2-2 2-4 2-7 5 6 7 11 7 18a20 20 0 0 1-40 0c0-7 2-12 6-17 0 4 1 6 3 7 1-7 5-13 12-17z"/>
    <path class="chama-dentro" fill="${C}" d="M32 38c1 7 10 10 10 19a10 10 0 0 1-20 0c0-8 8-11 10-19z"/>`,
  // Duas pontas cruzadas, como um redemoinho, e faíscas soltas.
  roxa: (A, B, C, L) => `<path class="chama-fora" fill="${A}" stroke="${L}" d="M40 1c-4 9 2 15 8 22 3-2 5-5 5-9 6 8 8 18 7 29a28 28 0 0 1-56 1c-1-12 3-21 9-29 0 5 2 8 5 10C16 13 28 8 40 1z"/>
    <path class="chama-fora" fill="${B}" d="M35 15c-3 8 4 12 9 18 2-1 4-4 4-7 4 6 5 12 4 19a20 20 0 0 1-40 1c0-8 2-13 6-18 0 4 2 6 4 7-1-9 6-14 13-20z"/>
    <path class="chama-dentro" fill="${C}" d="M33 33c-2 6 3 9 6 13a12 12 0 0 1 3 9 11 11 0 0 1-21 1c-1-6 2-9 4-12 1 2 2 3 4 3-1-6 1-10 4-14z"/>
    <g fill="${B}" stroke="${L}" stroke-width=".8">${faisca(6, 14, 6, 0)}${faisca(60, 4, 5, 1)}${faisca(20, 5, 4, 2)}</g>`,
  // Chama em gota, com uma gota por dentro e um anel de luz em volta.
  agua: (A, B, C, L) => `<ellipse class="fogo-brilho" cx="32" cy="42" rx="35" ry="38" fill="${B}" opacity=".2"/><ellipse class="fogo-aro" cx="32" cy="43" rx="32" ry="35" fill="none" stroke="${B}" stroke-width="2" stroke-dasharray="10 7"/>
    <path class="chama-fora" fill="${A}" stroke="${L}" d="M32 0c3 10 12 13 14 22 4-1 6-4 6-8 6 8 8 17 7 27a27 30 0 0 1-54 0c-1-10 1-19 7-27 0 4 2 7 6 8 2-9 11-12 14-22z"/>
    <path class="chama-fora" fill="${B}" d="M32 17c2 8 9 10 11 18 2 0 4-2 4-5 3 4 4 9 4 14a19 22 0 0 1-38 0c0-5 1-10 4-14 0 3 2 5 4 5 2-8 9-10 11-18z"/>
    <path class="chama-dentro" fill="${C}" d="M32 32c2 7 10 11 10 21a10 11 0 0 1-20 0c0-10 8-14 10-21z"/>
    <path d="M32 46c1 4 5 6 5 10a5 5 0 0 1-10 0c0-4 4-6 5-10z" fill="${A}" opacity=".55"/>
    <g fill="${C}" stroke="${L}" stroke-width=".8">${faisca(3, 18, 5, 0)}${faisca(61, 15, 6, 1)}</g>`,
  // Raios em volta, coroa em cima e uma joia no miolo.
  dourada: (A, B, C, L) => `<g class="fogo-raios" stroke="${B}" stroke-width="3.2" stroke-linecap="round"><path d="M-1 46h-6M65 46h6M1 28l-5-3M63 28l5-3M3 62l-5 3M61 62l5 3"/></g>
    <path class="chama-fora" fill="${A}" stroke="${L}" d="M32 14c2 8 11 11 14 18 4-1 6-4 6-9 7 7 10 15 9 24a29 26 0 0 1-58 0c-1-9 2-17 9-24 0 5 2 8 6 9 3-7 12-10 14-18z"/>
    <path class="chama-fora" fill="${B}" d="M32 27c2 6 8 9 10 15 3 0 5-3 5-6 4 4 6 8 6 13a21 20 0 0 1-42 0c0-5 2-9 6-13 0 3 2 6 5 6 2-6 8-9 10-15z"/>
    <path class="chama-dentro" fill="${C}" d="M32 40c2 6 10 8 10 17a10 10 0 0 1-20 0c0-9 8-11 10-17z"/>
    <path fill="${A}" d="M32 52l5 6-5 7-5-7z"/><path fill="#fff" opacity=".7" d="M32 52l5 6h-5z"/>
    <path class="fogo-coroa" fill="${B}" stroke="${L}" stroke-width="2" stroke-linejoin="round" d="M17 18L14 1l10 7 8-11 8 11 10-7-3 17z"/><path stroke="${L}" stroke-width="2" d="M18 13h28"/><g fill="#fff" stroke="${L}" stroke-width="1"><circle cx="14" cy="1" r="2.600"/><circle cx="32" cy="-3" r="3"/><circle cx="50" cy="1" r="2.600"/></g>`,
};
// A lua do dia de descanso: um selo no canto de cima, com fundo próprio, para aparecer sobre qualquer estágio.
const LUA_DO_FOGO = `<g class="fogo-lua"><circle class="fogo-lua-fundo" cx="54" cy="9" r="12"/><path class="fogo-lua-desenho" d="M57.500 1.500a8.500 8.500 0 1 0 6 13.500 7 7 0 0 1-6-13.500z"/></g>`;
const GELO_DO_FOGO = `<g class="fogo-gelo"><path d="M4 77l3-19 6-7 6 8 1 18z"/><path d="M18 78l3-13 6-6 6 7 1 12z"/><path d="M33 78l1-9 6-5 5 6v8z"/><path d="M44 77l2-21 6-8 7 9 2 20z"/><path class="fogo-gelo-brilho" d="M13 51l-1 26M27 59v19M40 64v14M52 48l1 29"/><path class="fogo-floco" d="M54 20v14M48 23.500l12 7M60 23.500l-12 7"/></g>`;

const Fogo = {
  indice(dias) { let i = 0; ESTAGIOS.forEach((e, k) => { if ((Number(dias) || 0) >= e.de) i = k; }); return i; },
  estagio(dias) { return ESTAGIOS[this.indice(dias)]; },
  proximo(dias) { return ESTAGIOS[this.indice(dias) + 1] || null; },
  // Um congelador está segurando a sequência agora: o dia coberto mais recente foi congelado, e hoje ainda não fechou.
  congelado() {
    const { dias } = Estado.dados, hoje = chaveDia();
    return Boolean(!dias[hoje]?.fechado && (dias[hoje]?.congelado || dias[somarDias(hoje, -1)]?.congelado) && Progresso.sequencia().atual);
  },
  // O meu fogo de agora, em qualquer tela.
  meu(opcoes = {}) { const s = Progresso.sequencia(); return fogo({ dias: s.atual, aceso: s.fechouHoje, gelo: this.congelado(), descanso: Progresso.descansoHoje(), ...opcoes }); },
  nomeAgora(comDescanso = true) { const s = Progresso.sequencia(), descanso = comDescanso && Progresso.descansoHoje() ? ', dia de descanso' : ''; return s.atual ? `${this.estagio(s.atual).nome}${this.congelado() ? ', congelada' : ''}${descanso}` : `Brasa, pronta para acender${descanso}`; },
  // O maior já alcançado não cai quando a sequência cai.
  maior() { return Math.max(Estado.dados.visual.fogoMaior || 0, this.indice(Progresso.sequencia().recorde)); },

  // "Faltam 12 dias de estudo para a chama azul", com uma barrinha discreta.
  proximoHtml(dias) {
    const e = this.estagio(dias), p = this.proximo(dias);
    if (!p) return '<p class="fogo-proximo miudo">Este é o último estágio do fogo. Ele brilha enquanto a sequência durar.</p>';
    const falta = p.de - dias;
    return `<div class="fogo-proximo"><p class="miudo">${falta === 1 ? 'Falta' : 'Faltam'} ${plural(falta, 'dia de estudo', 'dias de estudo')} para a ${esc(p.curto)}</p>${this.descansoNoCaminho(falta) ? '<small class="fogo-nota">O dia de descanso não conta.</small>' : ''}${barra((dias - e.de) / (p.de - e.de) * 100, `Caminho até a ${p.curto}`)}</div>`;
  },
  // Algum descanso planejado cai antes de você somar os dias que faltam? Só lê a regra de js/constancia.js, sem mudá-la.
  // Começa hoje (se o dia ainda não fechou) e conta para a frente, pulando os dias de descanso.
  descansoNoCaminho(falta) {
    const hoje = chaveDia();
    let d = Estado.dados.dias[hoje]?.fechado ? somarDias(hoje, 1) : hoje, estudo = 0;
    for (let i = 0; estudo < falta && i < 800; i++, d = somarDias(d, 1)) {
      if (Progresso.descansoPlanejado(d)) return true;
      estudo++;
    }
    return false;
  },
  // O selinho do maior estágio. Também serve para a ficha pública (vem da maior sequência).
  selo(i) {
    const e = ESTAGIOS[i];
    return i > 0 && e ? `<span class="fogo-selo" data-dica="O fogo mais alto que você já teve. Ele fica aqui mesmo se a sequência mudar">${fogo({ dias: e.de })}<span>Maior fogo: <b>${esc(e.nome)}</b></span></span>` : '';
  },

  /* ---------- virar de estágio ---------- */
  // Chamado por Progresso.verificar: guarda o maior e diz se há um estágio novo para comemorar.
  conferir() {
    const v = Estado.dados.visual, agora = this.indice(Progresso.sequencia().atual);
    if (!v.calculadoEm) v.fogoVisto = this.indice(Progresso.sequencia().recorde);   // primeira abertura: o que você já tinha não vira comemoração
    v.fogoMaior = this.maior();
    v.calculadoEm ||= Date.now();
    if (agora > v.fogoVisto && agora > 1) Adiados.chamar();
  },
  pendente() { return Estado.dados.visual.calculadoEm > 0 && this.indice(Progresso.sequencia().atual) > Math.max(1, Estado.dados.visual.fogoVisto); },
  comemorar() {
    const dias = Progresso.sequencia().atual, e = this.estagio(dias);
    Estado.dados.visual.fogoVisto = this.indice(dias);   // uma vez só por estágio
    Estado.salvar();
    Interface.comemorar([{ tipo: 'fogo', grande: true, dias, titulo: `Seu fogo agora é ${e.cor}!`, texto: `${plural(dias, 'dia seguido', 'dias seguidos')}. Esta é a ${e.curto}.` }]);
  },
};

// O desenho. "brasas" põe as fagulhas que sobem (só na tela grande, com os efeitos ligados).
let contadorFogo = 0;
function fogo({ dias = 0, aceso = true, gelo = false, descanso = false, brasas: comBrasas = false, classe = '' } = {}) {
  if (descanso) aceso = false;   // no descanso a chama fica parada, sem fagulhas
  const e = Fogo.estagio(dias), id = `fogo${contadorFogo++}`, apagado = e.id === 'brasa';
  const grad = (nome, de, ate) => `<linearGradient id="${id}${nome}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${de}"/><stop offset="1" stop-color="${ate}"/></linearGradient>`;
  const cores = apagado ? [] : [`url(#${id}a)`, `url(#${id}b)`, e.c, e.linha];
  return `${aceso && comBrasas && !apagado ? brasas(dias, e) : ''}<svg class="chama fogo-${e.id} ${aceso && !apagado ? 'acesa' : ''} ${!aceso && !apagado ? 'espera' : ''} ${descanso ? 'descansando' : ''} ${classe}" viewBox="0 0 64 80" aria-hidden="true">
    ${apagado ? '' : `<defs>${grad('a', e.a, e.b)}${grad('b', e.b, e.c)}</defs>`}<g class="fogo-corpo">${DESENHO_DO_FOGO[e.id](...cores)}</g>${gelo ? GELO_DO_FOGO : ''}${descanso ? LUA_DO_FOGO : ''}</svg>`;
}

// Fagulhas que sobem da chama. Quanto maior a sequência, mais fagulhas e mais rápidas.
const forcaDaChama = dias => dias >= 30 ? 5 : dias >= 14 ? 4 : dias >= 7 ? 3 : dias >= 3 ? 2 : 1;
function brasas(dias, e) {
  const forca = forcaDaChama(dias), r = sorteador(7);
  return `<span class="brasas forca-${forca}" style="--brasa:${e.b};--brasa2:${e.a}" aria-hidden="true">${Array.from({ length: 3 + forca * 3 }, () => `<i style="left:${r.int(12, 88)}%;--x:${r.int(-22, 22)}px;--t:${(r.int(17, 30) / 10 - forca * 0.15).toFixed(2)}s;--a:-${(r.prox() * 3).toFixed(2)}s;--e:${(0.5 + r.prox() * 0.7).toFixed(2)}"></i>`).join('')}</span>`;
}

// O logotipo do site: sempre a mesma chama laranja, sem relação com a sequência.
const chamaDaMarca = () => fogo({ dias: 7, classe: 'da-marca' });

/* ---------- comemorações que sabem esperar ---------- */
// Nunca aparecem em cima de um vídeo, de um foco ou de uma pausa, nem de outra janela, nem com a tela
// cheia ou com você digitando: tentam de novo sozinhas.
// Um Pomodoro parado no meio (pausado por você) não segura: ele pode ficar assim por dias.
// Também traz de volta, no máximo uma vez por dia, as janelas fechadas sem escolha (SemEscolha).
const Adiados = {
  relogio: null, ESPERA: 2000,
  livre() {
    return !(rota().aba === 'assistir' || Pomodoro.p.status === 'rodando' || Pausa.emPausa?.() && Pomodoro.p.status !== 'parado' || $('dialog[open]') || $('.festa') || Interface.fila.length
      || BoasVindas.esperando() || document.hidden || document.fullscreenElement || document.activeElement?.matches('input[type=text], input[type=search], input[type=url], textarea, [contenteditable]'));
  },
  chamar() { if (!this.relogio) this.relogio = setTimeout(() => this.tentar(), this.ESPERA); },
  // O que está esperando a vez: o aviso de enfeites (se não foi fechado sem escolha hoje), o fogo novo
  // ou um "Como foi essa aula?" fechado sem resposta em outro dia.
  pendentes() {
    return { resumo: Boolean(Visual.avisoPendente()) && !SemEscolha.hoje('avisoVisual'), estagio: Fogo.pendente(), check: MiniCheck.deOutroDia() };
  },
  tentar() {
    this.relogio = null;
    const { resumo, estagio, check } = this.pendentes();
    if (!resumo && !estagio && !check || Estado.bloqueado) return;
    if (this.livre()) { if (resumo) Visual.abrirAviso(); else if (estagio) Fogo.comemorar(); else MiniCheck.retomar(check); }
    const p = this.pendentes();
    if (p.resumo || p.estagio || p.check && !$('#janela').open) this.chamar();
  },
};
