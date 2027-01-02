/* =====================================================================
   TAGS E INSÍGNIAS DO PERFIL (só enfeite, como molduras e títulos)
   ---------------------------------------------------------------------
   TAG: um selo curto ao lado do nome (ícone + 1 ou 2 palavras), diferente
   do título. Cada uma tem a sua cor (um tom para o tema escuro e outro
   para o claro, com contraste conferido) e uma regra para ganhar. Dá para
   usar até 2 ao mesmo tempo. Guardadas por ID (nunca texto livre).

   UMA TAG POR CURSO, feita a partir do catálogo de cursos: curso novo
   (JavaScript, C#…) ganha a sua tag sozinho, liberada com 10% do curso.

   Os ícones são desenhos próprios e genéricos (nenhum logo de ferramenta
   ou empresa). Exceção: o curso de JavaScript usa a logo da linguagem, por
   decisão do Ryan. O símbolo de cada curso sai de simboloDoCurso().

   Os itens de cada curso são montados por Selos.cursos(), chamado em
   iniciarSite (js/app.js) depois que os cursos ficam prontos.
   ===================================================================== */

// Ícones 16 x 16, só traço (currentColor). Desenhos próprios.
const ICONES_SELO = {
  livro: '<path d="M2.500 3.500c2-1 4-1 5.500.5 1.500-1.500 3.500-1.500 5.500-.5v9c-2-1-4-1-5.500.5-1.500-1.500-3.500-1.500-5.500-.5zM8 4v9.500"/>',
  lampada: '<path d="M5.500 10.500c-1.300-1-2-2.300-2-3.800a4.500 4.500 0 0 1 9 0c0 1.500-.7 2.800-2 3.800V12h-5zM6 14.200h4"/>',
  alvo: '<circle cx="8" cy="8" r="6.200"/><circle cx="8" cy="8" r="3"/><path d="M8 7.400v1.200"/>',
  cafe: '<path d="M2.500 6h8.500v3.500a4 4 0 0 1-4 4h-.5a4 4 0 0 1-4-4zM11 7h1.200a1.800 1.800 0 0 1 0 3.600H11M5 1.800v2M7.500 1.800v2"/>',
  lapis: '<path d="M10.800 2.200l3 3L6 13H3v-3zM9 4l3 3"/>',
  certo: '<path d="M2.500 8.500L6 12l7.500-8"/>',
  chama: '<path d="M8 1.500c.5 2.500 4.500 4 4.500 8a4.500 4.500 0 0 1-9 0c0-2 1-3 2-4 0 1.500.7 2.300 1.500 2.500C7 6 7.500 4 8 1.500z"/>',
  caderno: '<path d="M3.500 1.800h8a1 1 0 0 1 1 1v10.400a1 1 0 0 1-1 1h-8zM6 1.800v12.400M8 5h3M8 7.500h3"/>',
  lua: '<path d="M12.500 10A5.500 5.500 0 0 1 6 3.500a5.500 5.500 0 1 0 6.500 6.500z"/>',
  sol: '<circle cx="8" cy="8" r="3"/><path d="M8 1v1.600M8 13.400V15M1 8h1.600M13.400 8H15M3 3l1.100 1.100M11.900 11.900L13 13M3 13l1.100-1.100M11.900 4.100L13 3"/>',
  ciclo: '<path d="M13 8a5 5 0 1 1-1.500-3.600M13 2v3h-3"/>',
  cubo: '<path d="M8 1.500l5.500 3v7L8 14.500l-5.500-3v-7zM2.500 4.500L8 7.500l5.500-3M8 7.500v7"/>',
  raio: '<path d="M9 1.500L3.500 9H8l-1 5.500L12.500 7H8z"/>',
  bandeira: '<path d="M3.500 14.500v-13M3.500 2.500h8L10 5.500l1.500 3h-8"/>',
  foguete: '<path d="M8 1.500c3 2 4 5 3.500 8.500h-7C4 6.500 5 3.500 8 1.500zM6.500 12.500l1.500 2 1.500-2M4.500 10L3 12.500l2.500-.5M11.500 10l1.500 2.500-2.500-.5"/><circle cx="8" cy="6" r="1.100"/>',
  escudo: '<path d="M8 1.500l5.500 2v4c0 3.500-2.500 6-5.500 7-3-1-5.500-3.500-5.500-7v-4zM5.500 8l2 2 3-3.500"/>',
  seta: '<path d="M8 13.500v-11M3.500 7L8 2.500 12.500 7"/>',
  setas: '<path d="M3.500 13.500L8 9l4.500 4.500M3.500 8.500L8 4l4.500 4.500"/>',
  infinito: '<path d="M8 8C6.500 6 5.500 5 4 5a3 3 0 0 0 0 6c1.500 0 2.500-1 4-3s2.500-3 4-3a3 3 0 0 1 0 6c-1.500 0-2.500-1-4-3z"/>',
  joia: '<path d="M4.500 2.500h7l3 4L8 14 1.500 6.500zM1.500 6.500h13M6 2.500L5 6.500 8 14l3-7.500-1-4"/>',
  trofeu: '<path d="M4.500 2h7v3.500a3.500 3.500 0 0 1-7 0zM4.500 3.500H2a2.500 2.500 0 0 0 2.600 3M11.500 3.500H14a2.500 2.500 0 0 1-2.600 3M8 9v3M5 14.500h6M6 12h4"/>',
  floco: '<path d="M8 1v14M2 4.500l12 7M2 11.500l12-7M6.300 2.200L8 3.600l1.700-1.400M6.300 13.800L8 12.400l1.700 1.400"/>',
  coroa: '<path d="M2 12.500h12l1-8-4 3L8 2.500l-3 5-4-3zM2.500 14.500h11"/>',
  capelo: '<path d="M8 2.500L15 6 8 9.500 1 6zM4 7.500V11c2 1.500 6 1.500 8 0V7.500M14 6.500v4"/>',
  frasco: '<path d="M5.800 2h4.400M6.500 2v4.300L3 12.300A1.200 1.200 0 0 0 4 14h8a1.200 1.200 0 0 0 1-1.700L9.500 6.300V2M5 10.300h6"/>',
  coracao: '<path d="M8 13.500S2 10 2 6a3 3 0 0 1 6-1 3 3 0 0 1 6 1c0 4-6 7.500-6 7.500z"/>',
  // símbolos genéricos dos cursos
  colchetes: '<path d="M5.500 2.500H3v11h2.500M10.500 2.500H13v11h-2.500M6.500 8h3"/>',
  balao: '<path d="M2.500 3h11v8h-6l-3.500 3v-3h-1.500z"/><path d="M5 6h6M5 8.300h4"/>',
  ramos: '<path d="M4.500 4.500v7M4.500 9.500c0-3 7-2 7-4"/><circle cx="4.500" cy="3" r="1.500"/><circle cx="4.500" cy="13" r="1.500"/><circle cx="11.500" cy="4" r="1.500"/>',
  circuito: '<rect x="4" y="4" width="8" height="8" rx="1.500"/><path d="M6.500 1.500V4M9.500 1.500V4M6.500 12v2.500M9.500 12v2.500M1.500 6.500H4M1.500 9.500H4M12 6.500h2.500M12 9.500h2.500"/><circle cx="8" cy="8" r="1.300"/>',
  cilindro: '<ellipse cx="8" cy="3.800" rx="5" ry="2"/><path d="M3 3.800v8.400c0 1.100 2.200 2 5 2s5-.9 5-2V3.800M3 8c0 1.100 2.200 2 5 2s5-.9 5-2"/>',
  chaves: '<path d="M6 2.500c-1.500 0-2 .5-2 2V6c0 1-.5 2-1.500 2C3.500 8 4 9 4 10v1.500c0 1.500.5 2 2 2M10 2.500c1.500 0 2 .5 2 2V6c0 1 .5 2 1.500 2-1 0-1.500 1-1.500 2v1.500c0 1.500-.5 2-2 2"/>',
  codigo: '<path d="M5.500 4.500L2 8l3.500 3.500M10.500 4.500L14 8l-3.500 3.500M9 2.500l-2 11"/>',
  // A logo do JavaScript (campo simbolo: 'logo-js' no curso), por decisão do Ryan. A mesma de js/interface.js, em 16 x 16.
  'logo-js': '<g transform="scale(.667)"><g transform="translate(-1.500 -1.500) scale(1.125)"><rect x="4" y="4" width="16" height="16" rx="1.500" fill="#F7DF1E" stroke="#000" stroke-opacity=".35" stroke-width=".9"/><path d="M13.2 11.6v5.300c0 1.300-.6 1.900-1.600 1.900-.7 0-1.200-.3-1.500-.9" stroke="#000" stroke-width="1.700"/><path d="M18.700 12.400c-.3-.6-.9-.9-1.600-.9-1 0-1.700.6-1.700 1.400 0 1 .9 1.300 1.800 1.600 1 .3 1.800.7 1.800 1.800 0 .9-.8 1.500-1.900 1.500-.8 0-1.500-.4-1.900-1.100" stroke="#000" stroke-width="1.700"/></g></g>',
};
const svgSelo = (nome, classe = 'selo-icone') => `<svg class="${classe}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES_SELO[nome] || ICONES_SELO.livro}</svg>`;

// O símbolo de um curso: o que o curso disser (campo "simbolo"), ou pelo nome/id; senão, um livro.
// Símbolos genéricos: colchetes de código, balão de fala, ramos, circuito, cilindro, chaves. Exceção: o JavaScript usa a logo da linguagem (simbolo: 'logo-js').
function simboloDoCurso(curso) {
  if (curso.simbolo && ICONES_SELO[curso.simbolo]) return curso.simbolo;
  const t = `${curso.id} ${curso.nome} ${curso.linguagem || ''}`.toLowerCase();
  const regras = [[/ingl|english|idioma/, 'balao'], [/\bgit\b|github/, 'ramos'], [/\bia\b|intelig|machine|\bml\b/, 'circuito'], [/\bpy\b|python/, 'colchetes'],
    [/banco|\bsql\b|dados/, 'cilindro'], [/javascript|\bjs\b|typescript/, 'chaves'], [/c#|csharp|java\b|\bgo\b|rust|kotlin|swift|php|ruby|html|css/, 'codigo']];
  return (regras.find(([r]) => r.test(t)) || [null, 'livro'])[1];
}

// Contraste (WCAG), para conferir as cores que vêm dos cursos.
const luminancia = hex => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const contraste = (a, b) => { const [x, y] = [luminancia(a), luminancia(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
// Os fundos do site e dos cursos, nos dois temas (os mesmos dos testes das cores do nome).
const FUNDOS_SELO = [['#0C0F16', '#121620', '#171C28', '#212838', '#0E2040', '#15294D', '#2A1912', '#38231A', '#242112', '#322E1A', '#071226', '#0A1931', '#08161A', '#0B1D22', '#10272D', '#17343B'],
  ['#F3F4F8', '#E9ECF3', '#FFFFFF', '#EEF1F7', '#EEF3FB', '#E7EDF8', '#F8EEE9', '#F4E8E2', '#F5F3E4', '#F1EFDD', '#FBF5F2', '#FAF9F0', '#F2F8F7', '#E4F0EE', '#EAF4F2']];
const legivel = (cor, tema) => /^#[0-9a-f]{6}$/i.test(cor || '') && FUNDOS_SELO[tema].every(f => contraste(cor, f) >= 4.5);

/* ---------- tags ---------- */
// id: nunca mude. tom: um dos TONS_NOME (js/perfil-nome.js), já conferidos nos dois temas.
const TAGS = [
  // Comuns
  { id: 'estudante', nome: 'Estudante', icone: 'livro', tom: 'celeste', nivel: 0 },
  { id: 'curioso', nome: 'Curioso', icone: 'lampada', tom: 'ambar', nivel: 0 },
  { id: 'foco', nome: 'Foco', icone: 'alvo', tom: 'rubi', nivel: 0, quando: ['dias', 3] },
  { id: 'cafe', nome: 'Café', icone: 'cafe', tom: 'laranja', nivel: 0, quando: ['videos', 10] },
  { id: 'anotador', nome: 'Anotador', icone: 'lapis', tom: 'ouro', nivel: 0, quando: ['notas', 5] },
  { id: 'pratica', nome: 'Prática', icone: 'certo', tom: 'verde', nivel: 0, quando: ['exercicios', 5] },
  { id: 'constante', nome: 'Constante', icone: 'chama', tom: 'coral', nivel: 0, quando: ['seq', 7] },
  { id: 'diario', nome: 'Diário', icone: 'caderno', tom: 'rosa', nivel: 0, quando: ['diario', 7] },
  // Raras
  { id: 'coruja', nome: 'Coruja', icone: 'lua', tom: 'anil', nivel: 1, quando: ['tarde', 3] },
  { id: 'cedinho', nome: 'Cedinho', icone: 'sol', tom: 'ambar', nivel: 1, quando: ['cedo', 3] },
  { id: 'revisor', nome: 'Revisor', icone: 'ciclo', tom: 'turquesa', nivel: 1, quando: ['revisoes', 25] },
  { id: 'construtor', nome: 'Construtor', icone: 'cubo', tom: 'laranja', nivel: 1, quando: ['projetos', 2] },
  { id: 'desafiante', nome: 'Desafiante', icone: 'raio', tom: 'violeta', nivel: 1, quando: ['desafios', 5] },
  { id: 'missao', nome: 'Missão dada', icone: 'bandeira', tom: 'verde', nivel: 1, quando: ['missoes', 4] },
  { id: 'maratona', nome: 'Maratona', icone: 'foguete', tom: 'azul', nivel: 1, quando: ['videos', 100] },
  { id: 'sem-bugs', nome: 'Sem bugs', icone: 'escudo', tom: 'menta', nivel: 1, quando: ['exercicios', 25] },
  { id: 'nivel-10', nome: 'Nível 10', icone: 'seta', tom: 'ciano', nivel: 1, quando: ['nivel', 10] },
  // Épicas
  { id: 'sem-parar', nome: 'Sem parar', icone: 'infinito', tom: 'violeta', nivel: 2, quando: ['seq', 30] },
  { id: 'veterano', nome: 'Veterano', icone: 'escudo', tom: 'prata', nivel: 2, quando: ['dias', 100] },
  { id: 'memoria', nome: 'Memória', icone: 'joia', tom: 'ciano', nivel: 2, quando: ['revisoes', 120] },
  { id: 'colecionador', nome: 'Colecionador', icone: 'trofeu', tom: 'ouro', nivel: 2, quando: ['epicas', 5] },
  { id: 'arquiteto', nome: 'Arquiteto', icone: 'cubo', tom: 'celeste', nivel: 2, quando: ['projetos', 6] },
  { id: 'nivel-25', nome: 'Nível 25', icone: 'setas', tom: 'rosa', nivel: 2, quando: ['nivel', 25] },
  { id: 'gelo', nome: 'Gelo', icone: 'floco', tom: 'celeste', nivel: 2, quando: ['gelo', 1] },
  // Lendárias
  { id: 'lenda', nome: 'Lenda', icone: 'coroa', tom: 'ouro', nivel: 3, quando: ['lendarias', 3] },
  { id: 'ano-de-fogo', nome: '365 dias', icone: 'chama', tom: 'rubi', nivel: 3, quando: ['seq', 365] },
  { id: 'formado', nome: 'Formado', icone: 'capelo', tom: 'violeta', nivel: 3, quando: ['cursos', 1] },
  { id: 'fenix', nome: 'Fênix', icone: 'coracao', tom: 'coral', nivel: 3, quando: ['fenix', 1] },
  ...(typeof EXCLUSIVOS === 'object' ? EXCLUSIVOS.tag : []),   // só por presente (js/exclusivos.js)
];

/* ---------- itens de cada curso: a tag e as 5 insígnias ---------- */
// O progresso de verdade de um curso, em % (Inglês: cartões aprendidos pelas regras do curso).
const pctDoCurso = curso => curso.id === CursoIngles.id ? DadosIngles.percentual() : Planos.tem(curso.id) ? Planos.por[curso.id].dados.percentual() : Progresso.percentual(curso);
// Os cursos que valem: os que têm conteúdo, o Inglês e os do tipo "plano" (Cederj, Química e Física).
const cursosDosSelos = () => [...Object.values(Catalogo.cursos).filter(temConteudo), CursoIngles, ...Planos.lista().map(p => p.curso)];
// Nome curto do curso para a tag: o campo "sigla", ou o nome, se for curto, ou o id em maiúsculas.
const siglaDoCurso = c => c.sigla || (c.nome.length <= 10 ? c.nome : c.id.toUpperCase());
// A cor do curso na tag: o "acentoTexto" de cada tema, se for legível em todos os fundos; senão, um tom do catálogo.
function tonsDoCurso(curso) {
  const reserva = ['celeste', 'menta', 'violeta', 'ambar', 'rosa', 'turquesa', 'coral', 'verde'][[...curso.id].reduce((s, ch) => s + ch.charCodeAt(0), 0) % 8];
  const [esc, cla] = [curso.cores?.escuro?.acentoTexto, curso.cores?.claro?.acentoTexto];
  return [legivel(esc, 0) ? esc : TONS_NOME[reserva][0], legivel(cla, 1) ? cla : TONS_NOME[reserva][1]];
}

/* ---------- insígnias: uma família por curso, 5 níveis pelo progresso de verdade ---------- */
// forma: o desenho muda a cada nível (não só a cor). pontos: 1 a 5 pontinhos embaixo. raridade: a das molduras e tags.
const NIVEIS_INSIGNIA = [
  { id: 'bronze', nome: 'Bronze', pct: 10, raridade: 0, forma: 'redonda', metal: ['#7A3E14', '#C9783A', '#F2B27A'] },
  { id: 'prata', nome: 'Prata', pct: 25, raridade: 1, forma: 'redonda2', metal: ['#5E6976', '#B7C0CC', '#F2F5F9'] },
  { id: 'ouro', nome: 'Ouro', pct: 50, raridade: 2, forma: 'hexagono', metal: ['#8A5A00', '#E8A800', '#FFE48A'] },
  { id: 'platina', nome: 'Platina', pct: 75, raridade: 3, forma: 'hexagono-raios', metal: ['#3F6370', '#9CCCD6', '#EAFBFF'] },
  { id: 'diamante', nome: 'Diamante', pct: 100, raridade: 3, forma: 'estrela', metal: ['#2D62B8', '#7CC4FF', '#FFFFFF'] },
];
const INSIGNIA_PREFIXO = 'insignia-';   // nas conquistas do resumo da nuvem (o banco já aceita esse formato)
// A cor do curso na insígnia: o "acento" (fundo do disco) e o "sobreAcento" (o símbolo), já pensados para ficarem legíveis juntos.
const coresDaInsignia = curso => { const e = curso.cores?.escuro || {}; const ok = h => /^#[0-9a-f]{6}$/i.test(h || '');
  return ok(e.acento) && ok(e.sobreAcento) && contraste(e.acento, e.sobreAcento) >= 3 ? [e.acento, e.sobreAcento] : ['#8FA8FF', '#141B3D']; };

// O desenho (64 x 72): a medalha no metal do nível, o disco na cor do curso com o símbolo, e os pontinhos do nível.
function desenhoInsignia(x, { travada = false } = {}) {
  const n = NIVEIS_INSIGNIA[x.degrau], g = `ins${Selos.n++}`, [claro, medio, brilho] = travada ? ['#7C8596', '#A9B1BE', '#D5DAE2'] : n.metal, [disco, simbolo] = travada ? ['#C9CED7', '#5B6372'] : x.cores;
  const metal = `url(#${g})`, borda = travada ? '#5B6372' : n.metal[0];
  const formas = {
    redonda: `<circle cx="32" cy="32" r="27" fill="${metal}" stroke="${borda}" stroke-width="2"/>`,
    redonda2: `<circle cx="32" cy="32" r="28" fill="${metal}" stroke="${borda}" stroke-width="2"/><circle cx="32" cy="32" r="24.500" fill="none" stroke="${borda}" stroke-width="1.200" stroke-dasharray="2.500 2.500"/>`,
    hexagono: `<path d="M32 3l25 14.500v29L32 61 7 46.500v-29z" fill="${metal}" stroke="${borda}" stroke-width="2" stroke-linejoin="round"/>`,
    'hexagono-raios': `${Array.from({ length: 12 }, (_, i) => `<path d="M32 0l2.500 7h-5z" fill="${brilho}" stroke="${borda}" stroke-width=".8" transform="rotate(${i * 30 + 15} 32 32)"/>`).join('')}<path d="M32 4l24 14v28L32 60 8 46V18z" fill="${metal}" stroke="${borda}" stroke-width="2" stroke-linejoin="round"/>`,
    estrela: `<path d="M32 1l7 9.500 11.500-2.500L50 19.800l10.500 5.600L54 35l5 11-11.800 1.500L44 59l-12-4.500L20 59l-3.200-11.500L5 46l5-11-6.500-9.600L14 19.800 13.500 8 25 10.500z" fill="${metal}" stroke="${borda}" stroke-width="2" stroke-linejoin="round"/>`,
  };
  const pontos = Array.from({ length: 5 }, (_, i) => `<circle cx="${20 + i * 6}" cy="68" r="2.200" fill="${i <= x.degrau ? (travada ? '#8A93A3' : medio) : 'none'}" stroke="${travada ? '#8A93A3' : borda}" stroke-width="1"/>`).join('');
  return `<svg class="insignia-desenho" viewBox="0 0 64 72" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${brilho}"/><stop offset=".45" stop-color="${medio}"/><stop offset="1" stop-color="${claro}"/></linearGradient></defs>
    ${formas[n.forma]}<circle cx="32" cy="32" r="15.500" fill="${disco}" stroke="${borda}" stroke-width="1.500"/>
    <g transform="translate(20 20) scale(1.500)"${travada && x.icone === 'logo-js' ? ' filter="grayscale(1)" opacity=".75"' : ''} fill="none" stroke="${simbolo}" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round">${ICONES_SELO[x.icone] || ICONES_SELO.livro}</g>${pontos}</svg>`;
}

const Selos = {
  n: 0,
  feitos: new Set(),
  // Põe no catálogo os itens dos cursos que ainda não estão lá. Chamado ao carregar; pode ser chamado de novo (curso novo).
  cursos() {
    for (const curso of cursosDosSelos()) {
      if (this.feitos.has(curso.id)) continue;
      this.feitos.add(curso.id);
      const medida = `curso-${curso.id}`, ingles = curso.id === CursoIngles.id, foraDoCatalogo = ingles || Planos.tem(curso.id);   // estes são privados: só vão ao perfil se você destacar
      MEDIDAS[medida] = [() => Math.floor(pctDoCurso(curso)), n => ingles ? `Aprenda ${n}% dos cartões do ${curso.nome}` : `Chegue a ${n}% do curso ${curso.nome}`];
      const doCurso = foraDoCatalogo ? {} : { curso: curso.id };   // some da lista se o curso sair (a não ser que você já tenha)
      VISUAIS.push({ id: `curso-${curso.id}`, tipo: 'tag', nome: siglaDoCurso(curso), icone: simboloDoCurso(curso), tons: tonsDoCurso(curso), nivel: 1, quando: [medida, 10], cursoId: curso.id, ...doCurso });
      // As 5 insígnias do curso: ids "<curso>-<nível>" (ex.: ia-ouro). Inglês: privadas, a não ser que você destaque uma.
      NIVEIS_INSIGNIA.forEach((n, degrau) => VISUAIS.push({ id: `${curso.id}-${n.id}`, tipo: 'insignia', nome: `${curso.nome}: ${n.nome}`, curto: n.nome, nivel: n.raridade, degrau, quando: [medida, n.pct],
        cursoId: curso.id, cursoNome: curso.nome, icone: simboloDoCurso(curso), cores: coresDaInsignia(curso), privada: foraDoCatalogo, ...doCurso }));
    }
    this.instalar(true);
  },
  tons: t => t.tons || TONS_NOME[t.tom] || TONS_NOME.prata,
  estilo() {
    return VISUAIS.filter(x => x.tipo === 'tag').map(t => { const [e, c] = this.tons(t); return `.tg-${t.id} { --tg: ${e}; } [data-tema='claro'] .tg-${t.id} { --tg: ${c}; }`; }).join('\n');
  },
  instalar(trocar = false) {
    let s = document.getElementById('estilo-selos');
    if (s && !trocar) return;
    if (!s) { s = document.createElement('style'); s.id = 'estilo-selos'; document.head.append(s); }
    s.textContent = this.estilo();
  },
  tagHtml: t => `<span class="tag-selo tg-${t.id}" title="Tag: ${esc(t.nome)}">${svgSelo(t.icone)}<span>${esc(t.nome)}</span></span>`,
  // Insígnia pequena, ao lado do nome (as destacadas). O nome do nível vai no texto escondido e no title: não é só a cor.
  insigniaMini: x => `<span class="ins-mini" title="Insígnia: ${esc(x.nome)}">${desenhoInsignia(x)}<span class="so-leitor">Insígnia ${esc(x.nome)}</span></span>`,
  // Insígnia na vitrine e nas grades: o desenho, o nome do curso e o nível escrito.
  insigniaCartao: (x, { travada = false, destaque = false } = {}) => `<li class="ins-item ${travada ? 'travada' : ''} ${destaque ? 'destaque' : ''}" title="${esc(x.nome)}">${desenhoInsignia(x, { travada })}<small><b>${esc(x.curto)}</b> ${esc(x.cursoNome)}</small></li>`,
  // As insígnias que alguém ganhou, a partir das conquistas do resumo (ids "insignia-<curso>-<nível>"), só as do catálogo.
  daLista(conquistas) {
    const ids = new Set((Array.isArray(conquistas) ? conquistas : []).map(String).filter(c => c.startsWith(INSIGNIA_PREFIXO)).map(c => c.slice(INSIGNIA_PREFIXO.length)));
    return VISUAIS.filter(x => x.tipo === 'insignia' && ids.has(x.id));
  },
  // As que eu ganhei (ids), e se uma delas pode ir para o perfil público: as do Inglês, só se eu destacar.
  ganhas: () => VISUAIS.filter(x => x.tipo === 'insignia' && Visual.tem(x)).map(x => x.id),
  publica(id) { const x = Visual.achar('insignia', id); return Boolean(x && (!x.privada || Visual.minhasInsignias().includes(id))); },
  // Tela Conquistas: uma seção à parte (as insígnias não entram na contagem das conquistas). so: o curso do filtro, ou null.
  secaoConquistas(so) {
    const cursos = cursosDosSelos().filter(c => !so || c.id === so.id);
    if (!cursos.length) return '';
    const contas = {}, todas = VISUAIS.filter(x => x.tipo === 'insignia' && cursos.some(c => c.id === x.cursoId));
    return `<section class="cartao secao-insignias"><div class="titulo-secao"><h2>Insígnias dos cursos</h2><small class="suave">${todas.filter(x => Visual.tem(x)).length} de ${todas.length}</small></div>
      <p class="suave">Bronze com 10% do curso, Prata com 25%, Ouro com 50%, Platina com 75% e Diamante com 100%.</p>
      ${cursos.map(c => { const l = todas.filter(x => x.cursoId === c.id), pct = Math.floor(Visual.condicao(l[0], contas).valor >= 0 ? pctDoCurso(c) : 0), prox = l.find(x => !Visual.tem(x));
        return `<div class="ins-curso"><h3>${esc(c.nome)} <small class="suave">${decimal(pct, 0)}%</small></h3>
          <ul class="ins-vitrine">${l.map(x => this.insigniaCartao(x, { travada: !Visual.tem(x) })).join('')}</ul>
          <small class="suave">${prox ? `Próxima: ${esc(prox.curto)}, com ${prox.quando[1]}% do curso.` : 'Todas as 5. Parabéns!'}</small></div>`; }).join('')}
    </section>`;
  },
  // A vitrine: todas as ganhas, por curso, do nível mais alto para o mais baixo; as destacadas primeiro.
  vitrine(lista, destaques = []) {
    if (!lista.length) return '';
    const d = new Set(destaques), ordem = [...lista].sort((a, b) => (d.has(b.id) - d.has(a.id)) || a.cursoId.localeCompare(b.cursoId) || b.degrau - a.degrau);
    return `<ul class="ins-vitrine">${ordem.map(x => this.insigniaCartao(x, { destaque: d.has(x.id) })).join('')}</ul>`;
  },
};
VISUAIS.push(...TAGS.map(t => ({ ...t, tipo: 'tag' })));
Selos.instalar();
// Os itens dos cursos entram em iniciarSite (js/app.js), depois que os cursos ficam prontos (ligarCursos).
