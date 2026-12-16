/* =====================================================================
   CATÁLOGO: recebe a configuração de cada curso e deixa pronta para usar
   ---------------------------------------------------------------------
   Você não precisa mexer aqui para criar um curso novo.
   Veja cursos/lista.js e cursos/MODELO.js.

   1. registrarCurso() guarda cada curso, na hora em que o arquivo dele carrega.
   2. ligarCursos() roda uma vez no fim: junta módulos emprestados de outros
      cursos, encaixa os itens do roadmap nos módulos e calcula os pesos.
   ===================================================================== */

const Catalogo = {
  cursos: {},       // cursos ativos, preenchido por registrarCurso()
  exercicios: {},   // banco de exercícios fixos de cada curso
  modelos: {},      // exercícios com variações (templates) de cada curso
  desafios: {},     // desafios da semana de cada curso
  problemas: [],    // erros de configuração, mostrados na tela ao abrir o site
};

// Proporção entre os vídeos de um módulo, por tipo e importância.
const PESOS_PADRAO = {
  aula:      { alto: 2.2, medio: 1.35, minimo: 0.1 },
  exercicio: { alto: 0.4, medio: 0.2, minimo: 0.1 },
};

// Proporção entre os tópicos do roadmap: essencial, leitura rápida, opcional e cortado.
const PESOS_ROADMAP = { E: 3, L: 0.5, O: 0, C: 0 };

// Cores de quem não escolheu as próprias. Os nomes são os mesmos de css/base.css.
const CORES_PADRAO = {
  escuro: { fundo: '#0C0F16', fundo2: '#121620', cartao: '#171C28', cartao2: '#212838', acento: '#FF8A3D', acentoTexto: '#FFA463', sobreAcento: '#231002', apoio: '#F5C451' },
  claro:  { fundo: '#F3F4F8', fundo2: '#E9ECF3', cartao: '#FFFFFF', cartao2: '#EEF1F7', acento: '#FF8A3D', acentoTexto: '#A8430A', sobreAcento: '#231002', apoio: '#A8430A' },
};

// Estes nomes já são endereços do site, então nenhum curso pode usá-los como id.
// 'python' era o id antigo do curso de IA: links antigos ainda apontam para ele.
const IDS_RESERVADOS = ['estatisticas', 'conquistas', 'ajustes', 'python'];

function registrarCurso(curso) {
  const reclamar = motivo => recusarCurso(curso, motivo);
  if (!curso || !/^[a-z0-9-]+$/.test(curso.id || '')) return reclamar('o id precisa ter só letras minúsculas, números e hífen.');
  if (IDS_RESERVADOS.includes(curso.id)) return reclamar(`o id "${curso.id}" é usado pelo próprio site. Escolha outro.`);
  if (Catalogo.cursos[curso.id]) return Catalogo.problemas.push(`Já existe outro curso com o id "${curso.id}".`);

  curso.nome ||= curso.id;
  curso.descricao ||= '';
  curso.cores = { escuro: { ...CORES_PADRAO.escuro, ...curso.cores?.escuro }, claro: { ...CORES_PADRAO.claro, ...curso.cores?.claro } };
  curso.modulos ||= [];   // curso novo, ainda esperando os vídeos
  const pesos = curso.pesos || PESOS_PADRAO;

  curso.modulos.forEach((modulo, m) => {
    modulo.id ||= `m${m + 1}`;
    modulo.secoes ||= [];
    for (const secao of modulo.secoes) {
      let aulaAtual = null;
      secao.videos = secao.videos.map(([id, titulo, nivel, duracao, youtube, topicos]) => {
        const tipo = id.startsWith('e') ? 'exercicio' : 'aula';
        // Vídeo de exercício herda os tópicos da aula que veio antes dele.
        const herdados = tipo === 'exercicio' && aulaAtual ? aulaAtual.topicos : [];
        const video = {
          id, titulo, nivel, tipo, duracao, youtube,
          topicos: [...new Set([...herdados, ...(topicos || [])])],
          proporcao: pesos[tipo][nivel],
          aulaId: tipo === 'exercicio' && aulaAtual ? aulaAtual.id : null,
          dono: curso.id, idDono: id,   // onde o progresso dele fica salvo
        };
        if (tipo === 'aula' && video.topicos.length) aulaAtual = video;   // instalação e avisos não contam
        return video;
      });
    }
  });
  juntarVideos(curso);
  const semPeso = curso.videos.find(v => !Number.isFinite(v.proporcao));
  if (semPeso) return reclamar(`a importância do vídeo "${semPeso.id}" precisa ser 'alto', 'medio' ou 'minimo'.`);
  if (Object.keys(curso.porId).length !== curso.videos.length) return reclamar('há dois vídeos com o mesmo id.');
  if (new Set(curso.modulos.map(m => m.id)).size !== curso.modulos.length) return reclamar('há dois módulos com o mesmo id.');
  Catalogo.cursos[curso.id] = curso;

  // Tudo isto é opcional e pode vir no mesmo arquivo do curso.
  for (const tipo of ['exercicios', 'modelos', 'desafios']) Catalogo[tipo][curso.id] = curso[tipo] || [];
  if (typeof curso.roadmap === 'function') curso.roadmap = curso.roadmap((de, ate) => trecho(curso.id, de, ate));
}

function recusarCurso(curso, motivo) {
  Catalogo.problemas.push(`O curso "${curso?.nome || curso?.id || 'sem nome'}" não abriu: ${motivo}`);
  if (Catalogo.cursos[curso?.id] === curso) delete Catalogo.cursos[curso.id];
}

// Numera os vídeos e monta a lista única do curso, na ordem dos módulos.
function juntarVideos(curso) {
  curso.videos = [];
  curso.modulos.forEach((modulo, m) => {
    modulo.videos = modulo.secoes.flatMap((secao, s) => secao.videos.map(v => Object.assign(v, { modulo: m, secao: s })));
    for (const v of modulo.videos) { v.ordem = curso.videos.length; curso.videos.push(v); }
  });
  curso.porId = Object.fromEntries(curso.videos.map(v => [v.id, v]));
}

// Ids de todos os vídeos que vão de um até o outro, na ordem do curso.
function trecho(cursoId, de, ate) {
  const ids = Catalogo.cursos[cursoId].videos.map(v => v.id);
  return ids.slice(ids.indexOf(de), ids.indexOf(ate) + 1);
}

/* ---------- roda uma vez, depois que todos os cursos carregaram ---------- */

function ligarCursos() {
  const cursos = Object.values(Catalogo.cursos);
  const emprestam = new Set(cursos.filter(c => c.modulos.some(m => m.usar)));
  for (const curso of emprestam) pegarEmprestado(curso, emprestam);
  for (const curso of cursos) if (Catalogo.cursos[curso.id]) { encaixarRoadmap(curso); calcularPesos(curso); }
}

// Um módulo com usar: 'javascript' mostra os vídeos do curso de JavaScript.
// O progresso fica salvo só no curso dono, por isso conta nos dois ao mesmo tempo.
function pegarEmprestado(curso, emprestam) {
  for (const modulo of curso.modulos.filter(m => m.usar)) {
    const dono = Catalogo.cursos[modulo.usar];
    if (!dono || dono === curso) return recusarCurso(curso, `o módulo "${modulo.nome}" usa o curso "${modulo.usar}", que não existe.`);
    if (emprestam.has(dono)) return recusarCurso(curso, `o módulo "${modulo.nome}" usa um curso que também pega módulos emprestados.`);
    const novoId = id => id && `${dono.id}.${id}`;
    modulo.secoes = dono.modulos.flatMap(m => m.secoes.map(s => ({ ...s, videos: s.videos.map(v => ({ ...v, id: novoId(v.id), aulaId: novoId(v.aulaId) })) })));
  }
  juntarVideos(curso);
}

// Cada item do roadmap ganha suas "partes": os tópicos do PDF, ou ele mesmo.
function encaixarRoadmap(curso) {
  const mapa = curso.roadmap, topicos = (mapa?.topicos || []).flatMap(g => g.lista);
  for (const modulo of curso.modulos) modulo.itens = [];
  if (!mapa) return;
  mapa.itens = [];
  mapa.etapas.forEach((etapa, n) => {
    etapa.fase ??= n + 1;
    etapa.modulo ||= curso.modulos[0]?.id;
    for (const item of etapa.itens) {
      const dele = item.lacuna ? [] : topicos.filter(t => t[3] === item.id);
      const partes = dele.length ? dele.map(([id, nome, nivel, , motivo]) => ({ id, nome, nivel, motivo })) : [{ id: item.id, nome: item.nome, nivel: 'E', motivo: item.porque }];
      item.etapa = etapa;
      item.modulo ||= etapa.modulo;
      item.libera ||= [];
      item.partes = partes.map(p => {
        const nivel = item.opcional ? 'O' : p.nivel;
        return { ...p, nivel, tipo: 'topico', item, proporcao: item.peso && nivel !== 'O' ? item.peso / partes.length : PESOS_ROADMAP[nivel] };
      });
      mapa.itens.push(item);
      curso.modulos.find(m => m.id === item.modulo)?.itens.push(item);
    }
  });
  const perdido = mapa.itens.find(i => !curso.modulos.some(m => m.id === i.modulo));
  if (perdido) Catalogo.problemas.push(`No roadmap de ${curso.nome}, o item "${perdido.nome}" aponta para o módulo "${perdido.modulo}", que não existe.`);
}

// "conta" é a lista do que faz o módulo andar: os vídeos ou, se não houver, os tópicos.
// No fim, a soma de todos os pesos do curso dá exatamente 100.
function calcularPesos(curso) {
  const soma = (lista, campo) => lista.reduce((t, x) => t + x[campo], 0);
  for (const m of curso.modulos) m.conta = m.videos.length ? m.videos : m.itens.flatMap(i => i.partes).filter(p => p.proporcao > 0);
  const cheios = curso.modulos.filter(m => m.conta.length);
  // Sem "peso" nos módulos: cada um vale pela soma dos seus vídeos.
  const declarou = cheios.some(m => m.peso), soVideos = cheios.every(m => m.videos.length);
  const bruto = m => declarou ? m.peso || 0 : soVideos ? soma(m.conta, 'proporcao') : 1;
  const total = cheios.reduce((t, m) => t + bruto(m), 0) || 1;
  for (const m of curso.modulos) m.peso = m.conta.length ? bruto(m) / total * 100 : 0;
  for (const m of cheios) {
    const dentro = soma(m.conta, 'proporcao');
    for (const x of m.conta) x.peso = x.proporcao / dentro * m.peso;
  }
}
