/* =====================================================================
   CATÁLOGO DE MOLDURAS E TÍTULOS (só enfeite)
   ---------------------------------------------------------------------
   Para um item novo, escreva uma linha em MOLDURAS ou em TITULOS:
     id      -> letras minúsculas, números e hífen, até 40. NUNCA mude um id
                já publicado: ele está salvo nos dados das pessoas.
     nivel   -> 0 Comum, 1 Rara, 2 Épica, 3 Lendária (as cores das conquistas).
     quando  -> [medida, meta]. Sem "quando", já vem liberado.
     secreto -> true: aparece como "???" até liberar.
     curso   -> só existe se este curso existir (para as medidas de um curso).
     desenho -> (molduras) função que devolve o SVG, numa caixa de 120 x 120.
                A foto ocupa o círculo do meio, com raio 50: desenhe fora dele.

   MEDIDAS: de onde vem cada número e a frase da condição. Só usam o que o
   site já guarda. De propósito, nada aqui premia horas a mais.
   ===================================================================== */

const cursoPct = id => Catalogo.cursos[id] ? Progresso.percentual(Catalogo.cursos[id]) : 0;
const temConquista = id => Estado.dados.conquistas[id] ? 1 : 0;
// Em quantos dias você estudou numa faixa de horas. Só conta o que tem hora conhecida: vídeos e focos (o id da sessão é a hora em que ela começou).
const diasNaFaixa = serve => new Set([...Estado.dados.historico.filter(h => h.origem !== 'antigo').map(h => h.quando), ...Estado.dados.sessoes.filter(s => s.completo).map(s => Number(s.id))]
  .filter(t => t > 1e12 && serve(new Date(t).getHours())).map(t => chaveDia(new Date(t)))).size;

const MEDIDAS = {
  seq: [() => Progresso.sequencia().recorde, n => `Faça ${n} dias de sequência`],
  dias: [() => Object.values(Estado.dados.dias).filter(d => d.fechado).length, n => `Estude em ${n} dias, seguidos ou não`],
  nivel: [() => Progresso.nivel().n, n => `Chegue ao nível ${n}`],
  videos: [() => Progresso.datasDeVideos().length, n => `Assista a ${n} vídeos`],
  notas: [() => Object.values(Estado.dados.cursos).flatMap(c => Object.values(c.videos)).filter(v => v.nota?.trim()).length, n => `Anote em ${n} vídeos`],
  revisoes: [() => Progresso.memoria().revisoes, n => `Faça ${n} revisões`],
  diario: [() => Progresso.diasAnotados().length, n => `Escreva no Diário em ${n} dias`],
  exercicios: [() => Pratica.feitos().filter(f => f.tipo === 'exercicio').length, n => `Faça ${n} exercícios da prática`],
  desafios: [() => Pratica.feitos().filter(f => f.tipo === 'desafio').length, n => n === 1 ? 'Faça 1 desafio prático' : `Faça ${n} desafios práticos`],
  projetos: [() => Estado.dados.projetos.length, n => n === 1 ? 'Registre 1 projeto' : `Registre ${n} projetos`],
  destravou: [() => Estado.dados.visual.destravou || 0, n => n === 1 ? 'Use "Estou travado" e depois refaça o exercício' : `Refaça ${n} exercícios em que você travou`],
  raras: [() => Progresso.listaConquistas().filter(c => c.ganhou && c.raridade >= 1).length, n => `Ganhe ${n} conquistas raras ou melhores`],
  epicas: [() => Progresso.listaConquistas().filter(c => c.ganhou && c.raridade >= 2).length, n => `Ganhe ${n} conquistas épicas ou melhores`],
  lendarias: [() => Progresso.listaConquistas().filter(c => c.ganhou && c.raridade >= 3).length, n => n === 1 ? 'Ganhe 1 conquista lendária' : `Ganhe ${n} conquistas lendárias`],
  modulos: [() => Object.values(Catalogo.cursos).flatMap(c => c.modulos.filter(m => m.conta.length && Progresso.percentualModulo(c, m) === 100)).length, n => n === 1 ? 'Conclua 1 módulo' : `Conclua ${n} módulos`],
  cursos: [() => listaDeCursos().filter(c => Progresso.percentual(c) === 100).length, n => n === 1 ? 'Conclua 1 curso inteiro' : `Conclua ${n} cursos inteiros`],
  melhorCurso: [() => Math.floor(Math.max(0, ...listaDeCursos().map(c => Progresso.percentual(c)))), n => `Chegue a ${n}% de um curso`],
  git: [() => Math.floor(cursoPct('git')), n => `Chegue a ${n}% do curso de Git e GitHub`],
  ia: [() => Math.floor(cursoPct('ia')), n => `Chegue a ${n}% do curso Engenharia de IA`],
  missoes: [() => Missoes.semanasCompletas(), n => `Complete as 3 missões em ${n} semanas`],
  chefaoPython: [() => temConquista('chefao-ia-python'), () => 'Vença o chefão do módulo Python'],
  chefaoBanco: [() => temConquista('chefao-ia-banco'), () => 'Vença o chefão do módulo Banco de dados'],
  chefaoGit: [() => temConquista('chefao-git-git'), () => 'Vença o chefão de Git e GitHub'],
  // as secretas
  cedo: [() => diasNaFaixa(h => h >= 4 && h < 7), n => `Estude antes das 7 da manhã em ${n} dias`],
  tarde: [() => diasNaFaixa(h => h >= 23 || h < 4), n => `Estude depois das 11 da noite em ${n} dias`],
  gelo: [() => temConquista('sobrevivente'), () => 'Use um congelador e continue a sequência'],
  volta: [() => temConquista('nunca-duas-vezes'), () => 'Falte um dia e volte no seguinte'],
  fenix: [() => temConquista('fenix'), () => 'Volte depois de 7 dias parado e estude 3 dias seguidos'],
};

/* ---------- molduras ---------- */

// Repete um desenho em volta do círculo. Desenhe a peça no alto (x perto de 60, y perto de 5).
const roda = (n, peca, desde = 0, ate = 360) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${+(desde + (ate - desde) * i / (ate - desde === 360 ? n : n - 1)).toFixed(2)} 60 60)">${typeof peca === 'function' ? peca(i) : peca}</g>`).join('');
const aro = (r, cor, grossura, mais = '') => `<circle cx="60" cy="60" r="${r}" fill="none" stroke="${cor}" stroke-width="${grossura}" ${mais}/>`;

const MOLDURAS = [
  // Comuns
  { id: 'anel-simples', nome: 'Anel simples', nivel: 0, desenho: () => aro(54, 'var(--acento)', 6) },
  { id: 'anel-duplo', nome: 'Anel duplo', nivel: 0, desenho: () => aro(52.500, 'var(--acento)', 3.500) + aro(59, 'var(--acento)', 2.500, 'opacity=".75"') },
  { id: 'pontinhos', nome: 'Pontinhos', nivel: 0, desenho: () => roda(20, '<circle cx="60" cy="4.500" r="3.600" fill="#5B9DF5"/>') },
  { id: 'costura', nome: 'Costura', nivel: 0, desenho: () => aro(55, '#A8643A', 9) + aro(55, '#FFE3C2', 2.200, 'stroke-dasharray="8 6.400" stroke-linecap="round"') },
  { id: 'ondas', nome: 'Ondas', nivel: 0, quando: ['videos', 10], desenho: () => aro(52, '#1E88C9', 4) + roda(12, '<path d="M45 5c5-8 10-8 15 0s10 2 15 0" fill="none" stroke="#46B4F0" stroke-width="3.600" stroke-linecap="round"/>') },
  { id: 'folhas', nome: 'Folhas', nivel: 0, quando: ['dias', 5], desenho: () => aro(52, '#3C8A43', 3) + roda(14, i => `<path d="M60 8c-7-1-9-6-7-12 6 1 9 6 7 12z" fill="${i % 2 ? '#5DBB63' : '#3F9E4B'}"/><path d="M60 8c5-1 8-4 7-9-5 0-8 4-7 9z" fill="#86D68A"/>`) },
  { id: 'bandeirinhas', nome: 'Bandeirinhas', nivel: 0, quando: ['projetos', 1], desenho: () => aro(57, '#8C6A4F', 2) + roda(16, i => `<path d="M54.500 2.500h11L60 12.500z" fill="${['#F2545B', '#FFC233', '#3FA2FF', '#3DBE7B'][i % 4]}"/>`) },
  // Raras
  { id: 'chamas', nome: 'Chamas', nivel: 1, quando: ['seq', 7], desenho: () => aro(52.500, '#E8500C', 4) + roda(14, i => `<path d="${i % 2 ? 'M52 10c-2-8 5-10 6-20 6 5 12 12 10 20z' : 'M54 10c-1-5 3-7 4-13 4 3 8 8 7 13z'}" fill="${i % 2 ? '#FF8A1F' : '#F0502E'}"/>`) },
  { id: 'circuito', nome: 'Circuito', nivel: 1, quando: ['exercicios', 10], desenho: () => aro(54, '#0F6B57', 8) + aro(54, '#37E0B0', 1.800, 'stroke-dasharray="22 6"') + roda(8, i => `<path d="M60 6V${i % 2 ? -3 : 0}h${i % 2 ? 8 : -7}" fill="none" stroke="#37E0B0" stroke-width="2.200"/><circle cx="${i % 2 ? 69 : 52}" cy="${i % 2 ? -3 : 0}" r="2.800" fill="#37E0B0"/><circle cx="60" cy="6" r="2.800" fill="#EAFFF7"/>`) },
  { id: 'engrenagem', nome: 'Engrenagem', nivel: 1, quando: ['desafios', 5], desenho: () => roda(12, '<path d="M53 9l2.500-11h9L67 9z" fill="#8A98AD"/>') + aro(54, '#8A98AD', 8) + aro(54, '#566377', 1.800) + roda(6, '<circle cx="60" cy="6" r="1.900" fill="#E7EDF5"/>', 15, 375) },
  { id: 'orbita', nome: 'Órbita', nivel: 1, quando: ['nivel', 10], desenho: () => aro(53, '#3A4A86', 5) + '<ellipse cx="60" cy="60" rx="67" ry="53" fill="none" stroke="#8FA8FF" stroke-width="1.800" stroke-dasharray="3 4" transform="rotate(-28 60 60)"/><circle cx="17" cy="17" r="8" fill="#FFB347"/><path d="M6 21q11 5 22-9" fill="none" stroke="#FFE3B0" stroke-width="2"/><circle cx="106" cy="98" r="5" fill="#8FD3FF"/><circle cx="111" cy="33" r="2.800" fill="#fff" stroke="#8FA8FF"/>' },
  { id: 'quebra-cabeca', nome: 'Quebra-cabeça', nivel: 1, quando: ['modulos', 1], desenho: () => roda(8, i => `<path d="M40.500 4.500A59 59 0 0 1 ${79.500} 4.500L76.500 13a50.500 50.500 0 0 0-33 0z" fill="${['#EF6F6C', '#F7B32B', '#4CB5AE', '#5C80BC'][i % 4]}"/><circle cx="79.500" cy="9" r="4.200" fill="${['#EF6F6C', '#F7B32B', '#4CB5AE', '#5C80BC'][i % 4]}" stroke="#0003"/>`) },
  // Épicas
  { id: 'cristais', nome: 'Cristais', nivel: 2, quando: ['seq', 30], desenho: () => aro(52.500, '#2B67C9', 4) + roda(16, i => `<path d="M54 9l${i % 2 ? '1-11 5-6 5 6' : '2-7 4-4 4 4'} 1 ${i % 2 ? 11 : 7}z" fill="${i % 2 ? '#7CC4FF' : '#4A94F0'}" stroke="#DDF1FF" stroke-width="1"/>`) },
  { id: 'estrelas', nome: 'Estrelas', nivel: 2, quando: ['epicas', 4], desenho: () => aro(53, '#4B2A8C', 6) + roda(10, i => `<path d="M60 ${i % 2 ? -3 : -6}l2.600 6 6.400.6-4.800 4.300 1.400 6.300L60 7.900l-5.600 3.300 1.400-6.300L51 .6l6.400-.6z" fill="${i % 2 ? '#CFA8FF' : '#FFD76A'}" stroke="#4B2A8C" stroke-width=".8"/>`) },
  { id: 'pixels', nome: 'Pixels', nivel: 2, quando: ['exercicios', 30], desenho: () => roda(24, i => `<rect x="54.500" y="${i % 3 ? 1.500 : -3}" width="8" height="8" fill="${['#FF5D8F', '#B45CFF', '#4DA8FF', '#36D6A0'][i % 4]}"/>${i % 4 ? '' : '<rect x="63" y="-5" width="4.500" height="4.500" fill="#FFD76A"/>'}`) + aro(50.800, '#2A1C4A', 2) },
  { id: 'raios', nome: 'Raios', nivel: 2, quando: ['nivel', 20], desenho: () => aro(53, '#5A2BC4', 5) + roda(8, '<path d="M63-9L52 3h6l-3 9 12-13h-6z" fill="#FFE14D" stroke="#5A2BC4" stroke-width="1.200" stroke-linejoin="round"/>') },
  { id: 'trilha', nome: 'Trilha', nivel: 2, quando: ['missoes', 12], desenho: () => aro(53, '#1F6F6B', 7) + aro(53, '#BFF3E6', 1.600, 'stroke-dasharray="9 7"') + roda(3, '<path d="M60 8V-13" stroke="#8C5A2B" stroke-width="2.400" stroke-linecap="round"/><path d="M60.800-13l14 5-14 5.500z" fill="#FFC233" stroke="#8C5A2B" stroke-width="1"/><circle cx="60" cy="8" r="3" fill="#FFC233" stroke="#8C5A2B" stroke-width="1"/>') + roda(3, '<circle cx="60" cy="7" r="4" fill="#BFF3E6" stroke="#1F6F6B" stroke-width="1.600"/><path d="M58 7l1.500 1.600 2.800-3.200" fill="none" stroke="#1F6F6B" stroke-width="1.400" stroke-linecap="round" stroke-linejoin="round"/>', 60, 420) },
  { id: 'louros', nome: 'Louros', nivel: 2, quando: ['dias', 60], desenho: () => `<path d="M60 115A55 55 0 0 1 22 20M60 115A55 55 0 0 0 98 20" fill="none" stroke="#4E7A2E" stroke-width="3"/>` + roda(9, '<path d="M60 7c-8 0-11-5-11-11 8 0 12 5 11 11z" fill="#7DB84A"/><path d="M60 8c-7 2-11 0-13-5 6-2 11 0 13 5z" fill="#A6D86C" transform="translate(1 3)"/>', 190, 318) + roda(9, '<path d="M60 7c8 0 11-5 11-11-8 0-12 5-11 11z" fill="#7DB84A"/><path d="M60 8c7 2 11 0 13-5-6-2-11 0-13 5z" fill="#A6D86C" transform="translate(-1 3)"/>', 170, 42) + '<path d="M50 114l10 5 10-5-3 10-7-4-7 4z" fill="#B07CFF"/>' },
  // Lendárias
  { id: 'coroa-real', nome: 'Coroa real', nivel: 3, quando: ['seq', 100], desenho: g => aro(54, g, 8) + aro(58.500, '#8F5200', 1.200) + aro(49.800, '#8F5200', 1.200) + '<path d="M36 8L30-17l16 10L60-25l14 18 16-10-6 25q-24-10-48 0z" fill="#FFCB45" stroke="#8F5200" stroke-width="1.800" stroke-linejoin="round"/><circle cx="60" cy="-5" r="4" fill="#E0435C"/><circle cx="45" cy="-1" r="2.800" fill="#4DA8FF"/><circle cx="75" cy="-1" r="2.800" fill="#4DA8FF"/>' + roda(5, '<path d="M60-1l5 6-5 6-5-6z" fill="#fff" stroke="#8F5200"/>', 72, 288) },
  { id: 'dourada', nome: 'Dourada', nivel: 3, quando: ['lendarias', 1], desenho: g => aro(55, g, 10) + aro(60.500, '#8F5200', 1.200) + aro(50, '#8F5200', 1.200) + aro(55, '#FFF6CF', 1.600, 'stroke-dasharray="2 6"') + roda(4, '<path class="mol-brilha" d="M60-8l3.400 9.600L73 5l-9.600 3.400L60 18l-3.400-9.600L47 5l9.600-3.400z" fill="#FFFBE6" stroke="#C77700" stroke-width="1"/>', 45, 405) },
  { id: 'sol-eterno', nome: 'Sol eterno', nivel: 3, quando: ['seq', 365], desenho: g => roda(24, i => `<path d="M${i % 2 ? '55.500 4l4.500-11 4.500 11' : '54 5q2-9 6-20 4 11 6 20'}z" fill="${i % 2 ? '#FFB020' : '#FFD95A'}" stroke="#A85F00" stroke-width=".9"/>`) + aro(54, g, 8) + aro(54, '#A85F00', 1.200, 'stroke-dasharray="1 4"') },
  { id: 'formatura', nome: 'Formatura', nivel: 3, quando: ['cursos', 1], desenho: g => aro(54, '#1F2A5C', 8) + aro(58.500, g, 2) + aro(50.500, g, 1.600) + '<path d="M60-22L96-8 60 6 24-8z" fill="#1F2A5C" stroke="#FFCB45" stroke-width="1.800" stroke-linejoin="round"/><path d="M90-6v14" stroke="#FFCB45" stroke-width="2"/><path d="M87 8h6l1.500 9h-9z" fill="#FFCB45"/>' + roda(9, '<path d="M60 1.500l1.400 3 3.300.4-2.400 2.200.6 3.200-2.900-1.600-2.900 1.600.6-3.200-2.400-2.200 3.300-.4z" fill="#FFE48A"/>', 60, 300) },
  // Secretas
  { id: 'nevasca', nome: 'Nevasca', nivel: 1, secreto: true, quando: ['gelo', 1], desenho: () => aro(53, '#BFE6FF', 6) + aro(53, '#5FB0E0', 1.200) + roda(8, '<g stroke="#4AA8E0" stroke-width="2.400" stroke-linecap="round"><path d="M60-7v16M53-3l14 8M67-3l-14 8"/></g>') },
  { id: 'noite-estrelada', nome: 'Noite estrelada', nivel: 1, secreto: true, quando: ['tarde', 5], desenho: () => aro(54, '#1D2560', 9) + roda(14, i => `<circle cx="60" cy="${5 + i % 3}" r="${i % 3 ? 1.300 : 2.100}" fill="#F3F0FF"/>`, 40, 340) + '<path transform="translate(0 -5)" d="M68-9a13 13 0 1 0 11 20A15 15 0 0 1 68-9z" fill="#FFE48A" stroke="#1D2560" stroke-width="1.500"/>' },
  { id: 'asas-de-fenix', nome: 'Asas de fênix', nivel: 2, secreto: true, quando: ['fenix', 1], desenho: () => aro(53, '#B3261E', 5) + [1, -1].map(l => `<g transform="translate(60 60) scale(${l} 1) translate(5 0)"><path d="M46 26C64 22 72 2 67-30 60-20 56-14 51-12 55-22 54-34 48-46 45-34 42-28 38-25" fill="#FF7A1A" stroke="#B3261E" stroke-width="1.800" stroke-linejoin="round"/><path d="M50 16c9-5 13-16 12-30-4 6-8 9-11 10" fill="none" stroke="#FFE08A" stroke-width="2.600" stroke-linecap="round"/></g>`).join('') + '<path d="M60-12c1 6 8 8 8 16a8 8 0 0 1-16 0c0-8 7-10 8-16z" fill="#FFC233" stroke="#B3261E" stroke-width="1.500"/>' },
];

/* ---------- títulos ---------- */

const TITULOS = [
  // Comuns
  { id: 'mente-curiosa', nome: 'Mente curiosa', nivel: 0 },
  { id: 'um-passo-por-vez', nome: 'Um passo por vez', nivel: 0 },
  { id: 'cafe-e-codigo', nome: 'Café e código', nivel: 0 },
  { id: 'de-bem-com-o-erro', nome: 'De bem com o erro', nivel: 0 },
  { id: 'aqui-para-aprender', nome: 'Aqui para aprender', nivel: 0 },
  { id: 'pegando-fogo', nome: 'Pegando fogo', nivel: 0, quando: ['seq', 3] },
  { id: 'mao-na-massa', nome: 'Mão na massa', nivel: 0, quando: ['desafios', 1] },
  { id: 'primeira-obra', nome: 'Primeira obra', nivel: 0, quando: ['projetos', 1] },
  { id: 'dedos-no-teclado', nome: 'Dedos no teclado', nivel: 0, quando: ['exercicios', 5] },
  { id: 'subindo-de-nivel', nome: 'Subindo de nível', nivel: 0, quando: ['nivel', 5] },
  { id: 'anota-tudo', nome: 'Anota tudo', nivel: 0, quando: ['notas', 10] },
  { id: 'so-mais-um-video', nome: 'Só mais um vídeo', nivel: 0, quando: ['videos', 25] },
  // Raros
  { id: 'persistente', nome: 'Persistente', nivel: 1, quando: ['seq', 7] },
  { id: 'presenca-confirmada', nome: 'Presença confirmada', nivel: 1, quando: ['dias', 30] },
  { id: 'cacador-de-bugs', nome: 'Caçador de bugs', nivel: 1, quando: ['exercicios', 15] },
  { id: 'teimosia-do-bem', nome: 'Teimosia do bem', nivel: 1, quando: ['destravou', 3] },
  { id: 'rato-de-commit', nome: 'Rato de commit', nivel: 1, quando: ['git', 50], curso: 'git' },
  { id: 'amizade-com-robos', nome: 'Amizade com robôs', nivel: 1, quando: ['ia', 25], curso: 'ia' },
  { id: 'memoria-afiada', nome: 'Memória afiada', nivel: 1, quando: ['revisoes', 20] },
  { id: 'querido-diario', nome: 'Querido diário', nivel: 1, quando: ['diario', 20] },
  { id: 'oficina-aberta', nome: 'Oficina aberta', nivel: 1, quando: ['desafios', 5] },
  { id: 'missao-cumprida', nome: 'Missão cumprida', nivel: 1, quando: ['missoes', 4] },
  { id: 'modulo-vencido', nome: 'Módulo vencido', nivel: 1, quando: ['modulos', 1] },
  { id: 'colecao-de-medalhas', nome: 'Coleção de medalhas', nivel: 1, quando: ['raras', 10] },
  // Épicos
  { id: 'imparavel', nome: 'Imparável', nivel: 2, quando: ['seq', 30] },
  { id: 'cem-dias-na-conta', nome: 'Cem dias na conta', nivel: 2, quando: ['dias', 100] },
  { id: 'mente-brilhante', nome: 'Mente brilhante', nivel: 2, quando: ['nivel', 20] },
  { id: 'construtor-de-mundos', nome: 'Construtor de mundos', nivel: 2, quando: ['desafios', 15] },
  { id: 'vitrine-cheia', nome: 'Vitrine cheia', nivel: 2, quando: ['projetos', 10] },
  { id: 'meio-caminho-andado', nome: 'Meio caminho andado', nivel: 2, quando: ['melhorCurso', 50] },
  { id: 'memoria-de-elefante', nome: 'Memória de elefante', nivel: 2, quando: ['revisoes', 100] },
  { id: 'nada-me-trava', nome: 'Nada me trava', nivel: 2, quando: ['destravou', 10] },
  { id: 'faro-para-raridades', nome: 'Faro para raridades', nivel: 2, quando: ['epicas', 8] },
  // Lendários
  { id: 'encanta-serpentes', nome: 'Encanta serpentes', nivel: 3, quando: ['chefaoPython', 1], curso: 'ia' },
  { id: 'guarda-dos-dados', nome: 'Guarda dos dados', nivel: 3, quando: ['chefaoBanco', 1], curso: 'ia' },
  { id: 'senhor-dos-ramos', nome: 'Senhor dos ramos', nivel: 3, quando: ['chefaoGit', 1], curso: 'git' },
  { id: 'semana-apos-semana', nome: 'Semana após semana', nivel: 3, quando: ['missoes', 24] },
  { id: 'centuriao', nome: 'Centurião', nivel: 3, quando: ['seq', 100] },
  { id: 'lenda-do-foguinho', nome: 'Lenda do foguinho', nivel: 3, quando: ['seq', 365] },
  { id: 'diploma-na-mao', nome: 'Diploma na mão', nivel: 3, quando: ['cursos', 1] },
  { id: 'fora-da-curva', nome: 'Fora da curva', nivel: 3, quando: ['nivel', 40] },
  { id: 'mestre-de-obras', nome: 'Mestre de obras', nivel: 3, quando: ['desafios', 40] },
  { id: 'lenda-viva', nome: 'Lenda viva', nivel: 3, quando: ['lendarias', 3] },
  // Secretos
  { id: 'voltei', nome: 'Voltei!', nivel: 0, secreto: true, quando: ['volta', 1] },
  { id: 'madrugador', nome: 'Madrugador', nivel: 1, secreto: true, quando: ['cedo', 5] },
  { id: 'coruja-do-codigo', nome: 'Coruja do código', nivel: 1, secreto: true, quando: ['tarde', 5] },
  { id: 'a-prova-de-gelo', nome: 'À prova de gelo', nivel: 1, secreto: true, quando: ['gelo', 1] },
  { id: 'das-cinzas', nome: 'Das cinzas', nivel: 2, secreto: true, quando: ['fenix', 1] },
];
