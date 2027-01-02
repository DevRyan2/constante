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
     fam     -> (molduras) a família do desenho: o arquivo decoracoes/<fam>.svg
                (feito por ferramentas/decoracoes.py). Vários ids usam a mesma.
     cores   -> (molduras) as 4 cores da paleta: principal, sombra, destaque e
                brilho. Família + paleta é uma combinação única.
     Quanto mais rara, mais detalhes e mais movimento (js/decoracoes.js).

   MEDIDAS: de onde vem cada número e a frase da condição. Só usam o que o
   site já guarda. De propósito, nada aqui premia horas a mais.
   ===================================================================== */

const cursoPct = id => Catalogo.cursos[id] ? Progresso.percentual(Catalogo.cursos[id]) : 0;
const temConquista = id => Estado.dados.conquistas[id] ? 1 : 0;
// Em quantos dias você estudou numa faixa de horas. Só conta o que tem hora conhecida: vídeos e focos (o id da sessão é a hora em que ela começou).
const diasNaFaixa = serve => new Set([...Estado.dados.historico.filter(h => !['antigo', 'aberto'].includes(h.origem)).map(h => h.quando), ...Estado.dados.sessoes.filter(s => s.completo).map(s => Number(s.id))]
  .filter(t => t > 1e12 && serve(new Date(t).getHours())).map(t => chaveDia(new Date(t)))).size;

const MEDIDAS = {
  seq: [() => Progresso.sequencia().recorde, n => `Faça ${n} dias de sequência`],
  dias: [() => Object.values(Estado.dados.dias).filter(d => d.fechado).length, n => `Estude em ${n} dias, seguidos ou não`],
  nivel: [() => Progresso.nivel().n, n => `Chegue ao nível ${n}`],
  videos: [() => Progresso.datasDeVideos().length, n => `Assista a ${n} vídeos`],
  notas: [() => Object.values(Estado.dados.cursos).flatMap(c => Object.values(c.videos)).filter(v => v.nota?.trim()).length + Planos.soma('notas'), n => `Anote em ${n} vídeos`],
  revisoes: [() => Progresso.memoria().revisoes, n => `Faça ${n} revisões`],
  diario: [() => Progresso.diasAnotados().length, n => `Escreva no Diário em ${n} dias`],
  exercicios: [() => Pratica.feitos().filter(f => f.tipo === 'exercicio').length, n => `Faça ${n} exercícios da prática`],
  desafios: [() => Pratica.feitos().filter(f => f.tipo === 'desafio').length, n => n === 1 ? 'Faça 1 desafio prático' : `Faça ${n} desafios práticos`],
  projetos: [() => Projetos.lista().length, n => n === 1 ? 'Registre 1 projeto' : `Registre ${n} projetos`],
  destravou: [() => Estado.dados.visual.destravou || 0, n => n === 1 ? 'Use "Estou travado" e depois refaça o exercício' : `Refaça ${n} exercícios em que você travou`],
  raras: [() => Progresso.listaConquistas().filter(c => c.ganhou && !c.repetida && c.raridade >= 1).length, n => `Ganhe ${n} conquistas raras ou melhores`],
  epicas: [() => Progresso.listaConquistas().filter(c => c.ganhou && !c.repetida && c.raridade >= 2).length, n => `Ganhe ${n} conquistas épicas ou melhores`],
  lendarias: [() => Progresso.listaConquistas().filter(c => c.ganhou && !c.repetida && c.raridade >= 3).length, n => n === 1 ? 'Ganhe 1 conquista lendária' : `Ganhe ${n} conquistas lendárias`],
  modulos: [() => Reuso.modulosCompletos(), n => n === 1 ? 'Conclua 1 módulo' : `Conclua ${n} módulos`],
  cursos: [() => listaDeCursos().filter(c => Reuso.percentualSemRepetir(c) === 100).length, n => n === 1 ? 'Conclua 1 curso inteiro' : `Conclua ${n} cursos inteiros`],
  melhorCurso: [() => Math.floor(Math.max(0, ...listaDeCursos().map(Reuso.percentualSemRepetir))), n => `Chegue a ${n}% de um curso`],
  git: [() => Math.floor(cursoPct('git')), n => `Chegue a ${n}% do curso de Git e GitHub`],
  ia: [() => Math.floor(cursoPct('ia')), n => `Chegue a ${n}% do curso Engenharia de IA`],
  missoes: [() => Missoes.semanasCompletas(), n => `Complete as 3 missões em ${n} semanas`],
  chefaoPython: [() => temConquista('chefao-ia-python'), () => 'Vença o chefão do módulo Orientação a objetos'],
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

const MOLDURAS = [
  // Comuns
  { id: 'anel-simples', fam: 'gato', cores: ['#F4B97E', '#B8612A', '#FF9DB5', '#FFF0DE'], nome: 'Gatinho caramelo', nivel: 0 },
  { id: 'anel-duplo', fam: 'morcego', cores: ['#8C7BB8', '#3E2F66', '#C9B8FF', '#EDE6FF'], nome: 'Morceguinho', nivel: 0 },
  { id: 'pontinhos', fam: 'gato', cores: ['#C3CEDF', '#5E6D88', '#F5A6C2', '#F2F6FC'], nome: 'Gatinho cinza', nivel: 0 },
  { id: 'costura', fam: 'coelho', cores: ['#FFF6F0', '#D7B9AE', '#FFB3C7', '#FFFFFF'], nome: 'Coelhinho', nivel: 0 },
  { id: 'ondas', fam: 'agua', cores: ['#7FD4F5', '#1F6FB2', '#FF9F80', '#EAFBFF'], nome: 'Ondinhas', nivel: 0, quando: ['videos', 10] },
  { id: 'folhas', fam: 'louros', cores: ['#FFB45C', '#B3471D', '#8E3B1F', '#FFF1DB'], nome: 'Folhas de outono', nivel: 0, quando: ['dias', 5] },
  { id: 'bandeirinhas', fam: 'festa', cores: ['#FF6B6B', '#7A3E1D', '#FFD93D', '#4DABF7'], nome: 'Festa junina', nivel: 0, quando: ['projetos', 1] },
  // Raras
  { id: 'chamas', fam: 'chamas', cores: ['#FFB13B', '#D2421B', '#FFE066', '#FFF6D5'], nome: 'Chaminhas', nivel: 1, quando: ['seq', 7] },
  { id: 'circuito', fam: 'maquina', cores: ['#7CE8B8', '#1C5C45', '#3FE0A0', '#E6FFF4'], nome: 'Circuito', nivel: 1, quando: ['exercicios', 10] },
  { id: 'engrenagem', fam: 'maquina', cores: ['#F2C38B', '#7A4A1C', '#FFB347', '#FFF3E0'], nome: 'Engrenagens', nivel: 1, quando: ['desafios', 5] },
  { id: 'orbita', fam: 'planeta', cores: ['#9AD0FF', '#2F5FA8', '#FFB86B', '#E8F4FF'], nome: 'Órbita', nivel: 1, quando: ['nivel', 10] },
  { id: 'quebra-cabeca', fam: 'coroa', cores: ['#FFF3C9', '#C99A3B', '#FF8FA3', '#FFFFFF'], nome: 'Coroa de papel', nivel: 1, quando: ['modulos', 1] },
  // Épicas
  { id: 'cristais', fam: 'gelo', cores: ['#BFF0FF', '#2D8BC9', '#7DE2FF', '#F4FDFF'], nome: 'Cristais de gelo', nivel: 2, quando: ['seq', 30] },
  { id: 'estrelas', fam: 'estrelas', cores: ['#FFE680', '#C7951A', '#FFD23F', '#FFFBE0'], nome: 'Chuva de estrelas', nivel: 2, quando: ['epicas', 4] },
  { id: 'pixels', fam: 'pixels', cores: ['#7CFF8A', '#155E2A', '#FF4FD8', '#F2FFF3'], nome: 'Pixels vivos', nivel: 2, quando: ['exercicios', 30] },
  { id: 'raios', fam: 'nuvem', cores: ['#D5DCEA', '#59657E', '#FFE14D', '#FFFBD6'], nome: 'Nuvem de raios', nivel: 2, quando: ['nivel', 20] },
  { id: 'trilha', fam: 'flores', cores: ['#9EE6B8', '#2F7A5B', '#B794FF', '#FFF3FF'], nome: 'Jardim encantado', nivel: 2, quando: ['missoes', 12] },
  { id: 'louros', fam: 'louros', cores: ['#FFE38A', '#A6770E', '#D7263D', '#FFFBE6'], nome: 'Louros de ouro', nivel: 2, quando: ['dias', 60] },
  // Lendárias
  { id: 'coroa-real', fam: 'coroa', cores: ['#FFE08A', '#A8740D', '#E0245E', '#FFF8D6'], nome: 'Coroa real', nivel: 3, quando: ['seq', 100] },
  { id: 'dourada', fam: 'asas', cores: ['#FFE7A0', '#B9851A', '#FFC93C', '#FFFBEA'], nome: 'Asas douradas', nivel: 3, quando: ['lendarias', 1] },
  { id: 'sol-eterno', fam: 'sol', cores: ['#FFD966', '#C5521A', '#FF8C42', '#FFF6CC'], nome: 'Sol eterno', nivel: 3, quando: ['seq', 365] },
  { id: 'formatura', fam: 'capelo', cores: ['#4A4F63', '#15171F', '#FFC93C', '#FFFFFF'], nome: 'Formatura', nivel: 3, quando: ['cursos', 1] },
  // Secretas
  { id: 'nevasca', fam: 'gelo', cores: ['#E6F4FF', '#7FA7D6', '#BDE3FF', '#FFFFFF'], nome: 'Nevasca', nivel: 1, secreto: true, quando: ['gelo', 1] },
  { id: 'noite-estrelada', fam: 'lua', cores: ['#FFF3B0', '#D1A93A', '#FFE680', '#FFFBE0'], nome: 'Lua sonolenta', nivel: 1, secreto: true, quando: ['tarde', 5] },
  { id: 'asas-de-fenix', fam: 'fenix', cores: ['#FFB347', '#C0391B', '#FFDF6B', '#FFF4D6'], nome: 'Asas de fênix', nivel: 2, secreto: true, quando: ['fenix', 1] },
  // ---------- Novas (perfil F1). Desde o prompt G, todas usam o desenho por família (decoracoes/).
  // Comuns
  { id: 'linha-fina', fam: 'aureola', cores: ['#FFF1B8', '#C9A227', '#FFE07A', '#FFFDF0'], nome: 'Auréola', nivel: 0 },
  { id: 'tracejado', fam: 'raposa', cores: ['#FF9A4D', '#A3400F', '#FFD27A', '#FFF6EA'], nome: 'Raposinha', nivel: 0 },
  { id: 'bolhas', fam: 'agua', cores: ['#A8E6E1', '#2A8C88', '#FFB3C1', '#F0FFFD'], nome: 'Bolhas', nivel: 0, quando: ['videos', 5] },
  { id: 'quadradinhos', fam: 'pixels', cores: ['#8BD3FF', '#2C4C8C', '#FF6B8B', '#FFFFFF'], nome: 'Pixelzinho', nivel: 0, quando: ['exercicios', 3] },
  { id: 'flores', fam: 'flores', cores: ['#A8E07A', '#3F8F4A', '#FF8FB8', '#FFFFFF'], nome: 'Coroa de flores', nivel: 0, quando: ['dias', 15] },
  { id: 'corda', fam: 'louros', cores: ['#9BE08A', '#2E7D32', '#E2574C', '#F1FFE9'], nome: 'Ramo verde', nivel: 0, quando: ['notas', 3] },
  { id: 'confete', fam: 'festa', cores: ['#FF5D8F', '#5B3CC4', '#2EC4B6', '#FFE45C'], nome: 'Confete', nivel: 0, quando: ['seq', 5] },
  { id: 'faixas-coloridas', fam: 'festa', cores: ['#7FDBFF', '#2B59C3', '#FF9F1C', '#C3F584'], nome: 'Serpentinas', nivel: 0, quando: ['diario', 3] },
  // Raras
  { id: 'anel-que-gira', fam: 'aureola', cores: ['#E3EEFA', '#6E86A8', '#B9D6FF', '#FFFFFF'], nome: 'Auréola de prata', nivel: 1, quando: ['seq', 14] },
  { id: 'pulso', fam: 'coelho', cores: ['#FFC4E1', '#B66BB0', '#9FE3FF', '#FFF0FA'], nome: 'Coelho algodão-doce', nivel: 1, quando: ['dias', 20] },
  { id: 'mare', fam: 'agua', cores: ['#5AB8E8', '#16477A', '#FFD15C', '#E2F6FF'], nome: 'Maré alta', nivel: 1, quando: ['revisoes', 30] },
  { id: 'favo', fam: 'raposa', cores: ['#FFD15C', '#B87A0B', '#FF9F1C', '#FFF8DC'], nome: 'Raposa do mel', nivel: 1, quando: ['modulos', 2] },
  { id: 'notas-musicais', fam: 'fones', cores: ['#FF8FB1', '#7A2E57', '#FFD6E5', '#FFF1F6'], nome: 'Fones e notas', nivel: 1, quando: ['missoes', 3] },
  { id: 'teclado', fam: 'fones', cores: ['#5CF2C0', '#1C2E4A', '#7A5CFF', '#E6FFF7'], nome: 'Fones de jogo', nivel: 1, quando: ['exercicios', 20] },
  { id: 'bussola', fam: 'sol', cores: ['#FFE37A', '#E59A0B', '#FFC93C', '#FFF7D1'], nome: 'Solzinho', nivel: 1, quando: ['projetos', 3] },
  { id: 'chuva', fam: 'nuvem', cores: ['#E8EEF7', '#8796B0', '#7CC4FF', '#FFFFFF'], nome: 'Nuvem de chuva', nivel: 1, quando: ['videos', 50] },
  { id: 'fases-da-lua', fam: 'lua', cores: ['#E8EDF5', '#8A97AE', '#C7D7F2', '#FFFFFF'], nome: 'Fases da lua', nivel: 1, quando: ['dias', 40] },
  { id: 'satelite', fam: 'planeta', cores: ['#D9DEE8', '#6B7487', '#7DE0C7', '#FFFFFF'], nome: 'Satélite', nivel: 1, quando: ['nivel', 15] },
  // Épicas
  { id: 'aurora', fam: 'asas', cores: ['#B8F5E6', '#3E8FB0', '#B78CFF', '#F2FFFB'], nome: 'Asas da aurora', nivel: 2, quando: ['dias', 80] },
  { id: 'neon', fam: 'gato', cores: ['#FF6FE0', '#8A2BE2', '#3FF5FF', '#FFE3FA'], nome: 'Gato neon', nivel: 2, quando: ['seq', 45] },
  { id: 'cristal-vivo', fam: 'gelo', cores: ['#C9F7F0', '#1E9C8E', '#9C8CFF', '#F2FFFD'], nome: 'Gelo vivo', nivel: 2, quando: ['revisoes', 150] },
  { id: 'holografica', fam: 'borboleta', cores: ['#FFB3E6', '#7A5CFF', '#8FF7D6', '#FFF6FF'], nome: 'Borboleta holográfica', nivel: 2, quando: ['epicas', 6] },
  { id: 'constelacao', fam: 'estrelas', cores: ['#BFD7FF', '#3C5AA6', '#9FC5FF', '#FFFFFF'], nome: 'Constelação', nivel: 2, quando: ['nivel', 25] },
  { id: 'fogo-vivo', fam: 'chamas', cores: ['#FF6A3D', '#8E1B10', '#FFC15E', '#FFF2C2'], nome: 'Fogo vivo', nivel: 2, quando: ['seq', 60] },
  { id: 'relampago', fam: 'dragao', cores: ['#9EB3FF', '#2E3A8C', '#FFE65C', '#EEF2FF'], nome: 'Chifres de trovão', nivel: 2, quando: ['desafios', 20] },
  { id: 'aneis-gemeos', fam: 'planeta', cores: ['#FFB3D1', '#8A3F9E', '#9BE7FF', '#FFF0F8'], nome: 'Anéis gêmeos', nivel: 2, quando: ['modulos', 5] },
  { id: 'vitral', fam: 'borboleta', cores: ['#5BC0EB', '#1D4E89', '#FDE74C', '#E8F7FF'], nome: 'Borboleta vitral', nivel: 2, quando: ['missoes', 8] },
  { id: 'radar', fam: 'morcego', cores: ['#4EE6A8', '#0E5A43', '#8CFFD2', '#E6FFF5'], nome: 'Morcego do radar', nivel: 2, quando: ['exercicios', 50] },
  // Lendárias
  { id: 'galaxia', fam: 'planeta', cores: ['#B794FF', '#3A1C7A', '#FF7AD9', '#EAD9FF'], nome: 'Galáxia', nivel: 3, quando: ['seq', 200] },
  { id: 'chama-eterna', fam: 'fenix', cores: ['#7FD8FF', '#2B4FD6', '#C7A6FF', '#F0FAFF'], nome: 'Fênix eterna', nivel: 3, quando: ['dias', 300] },
  { id: 'coroa-de-luz', fam: 'aureola', cores: ['#FFE48A', '#B8860B', '#FFB347', '#FFFBE6'], nome: 'Coroa de luz', nivel: 3, quando: ['lendarias', 6] },
  { id: 'prisma', fam: 'cristal', cores: ['#FFFFFF', '#9B7BFF', '#FF6FB5', '#E9FBFF'], nome: 'Prisma', nivel: 3, quando: ['epicas', 15] },
  { id: 'eclipse', fam: 'lua', cores: ['#4A3B6B', '#140F24', '#FF9F43', '#FFE2B0'], nome: 'Eclipse', nivel: 3, quando: ['nivel', 50] },
  { id: 'tempestade', fam: 'nuvem', cores: ['#B7C1DB', '#363F5C', '#FFE14D', '#E9F0FF'], nome: 'Tempestade', nivel: 3, quando: ['desafios', 35] },
  { id: 'infinito', fam: 'dragao', cores: ['#6FE0A2', '#145C4A', '#FFD45C', '#EAFFF3'], nome: 'Dragão infinito', nivel: 3, quando: ['missoes', 40] },
  { id: 'diamante', fam: 'cristal', cores: ['#E9F8FF', '#3E8FD0', '#9FDBFF', '#FFFFFF'], nome: 'Diamante', nivel: 3, quando: ['cursos', 2] },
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
