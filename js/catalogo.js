/* =====================================================================
   CATÁLOGO: recebe a configuração de cada curso e deixa pronta para usar
   ---------------------------------------------------------------------
   Você não precisa mexer aqui para criar um curso novo.
   Veja cursos/lista.js e cursos/MODELO.js.

   1. registrarCurso() guarda cada curso, na hora em que o arquivo dele carrega.
   2. ligarCursos() roda uma vez no fim: monta os cursos com "fonte", junta módulos emprestados de outros
      cursos, encaixa os itens do roadmap nos módulos e calcula os pesos.
   ===================================================================== */

const Catalogo = {
  cursos: {},       // cursos ativos, preenchido por registrarCurso()
  exercicios: {},   // banco de exercícios fixos de cada curso
  modelos: {},      // exercícios com variações (templates) de cada curso
  desafios: {},     // desafios da semana de cada curso
  praticos: {},     // desafios práticos (mini-projetos liberados por assunto), de cada curso
  habilidades: {},  // "O que eu já sei fazer", de cada curso
  ajuda: {},        // "Estou travado": degraus de ajuda por id (cursos/ia/ajuda.js, cursos/git-ajuda.js)
  chefoes: {},      // o desafio final de cada módulo com vídeos (cursos/chefoes.js)
  ambiente: {},     // "Preparar ambiente": o checklist de instalação de cada curso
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
  const cores = Catalogo.cursos[curso.fonte]?.cores || CORES_PADRAO;   // curso feito com o conteúdo de outro usa as cores dele
  curso.cores = { escuro: { ...cores.escuro, ...curso.cores?.escuro }, claro: { ...cores.claro, ...curso.cores?.claro } };
  curso.modulos ||= [];   // curso novo, ainda esperando os vídeos
  const pesos = curso.pesos || PESOS_PADRAO;

  curso.nomesTopicos ||= {};
  let numero = 0;   // nas listas de texto, as aulas são numeradas na ordem do curso inteiro
  curso.modulos.forEach((modulo, m) => {
    modulo.id ||= `m${m + 1}`;
    modulo.secoes ||= [];
    for (const secao of modulo.secoes) {
      let aulaAtual = null;
      // Dois jeitos de listar: o texto simples (secao.lista, uma linha por vídeo) ou as linhas [id, título, ...].
      const linhas = typeof secao.lista === 'string' ? lerLista(curso, secao.lista, () => ++numero) : secao.videos || [];
      secao.videos = linhas.map(([id, titulo, nivel, duracao, youtube, topicos, extra = {}]) => {
        const tipo = id.startsWith('e') ? 'exercicio' : 'aula';
        // Vídeo de exercício herda os tópicos da aula que veio antes dele.
        const herdados = tipo === 'exercicio' && aulaAtual ? aulaAtual.topicos : [];
        const video = {
          id, titulo, nivel, tipo, duracao, youtube,
          topicos: [...new Set([...herdados, ...(topicos || [])])],
          ensina: [...new Set(topicos || [])],   // só os do próprio vídeo: são eles que desbloqueiam exercícios
          proporcao: pesos[tipo][nivel],
          aulaId: tipo === 'exercicio' && aulaAtual ? aulaAtual.id : null,
          dono: curso.id, idDono: id,   // onde o progresso dele fica salvo
          ...extra,   // só nas listas de texto: numero, rotulo, falta (o que ainda está a confirmar) e detalhe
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
  for (const tipo of ['exercicios', 'modelos', 'desafios', 'praticos', 'habilidades', 'ambiente']) Catalogo[tipo][curso.id] = curso[tipo] || [];
  Catalogo.ajuda[curso.id] = curso.ajuda || {};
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

/* ---------- lista de vídeos em texto simples (o padrão para cursos novos) ----------
   Uma linha por vídeo, na ordem da playlist:
       título | id do YouTube | duração | importância | tópicos
   Só as 3 primeiras partes são obrigatórias. Exemplos:
       O que é Git? | xEKo29OWILE | 30:26 | alta | versionamento, commit, push
       A Evolução do Git e GitHub | PENDENTE | PENDENTE | mínima?
   - duração: 30:26, 30m26s ou 1h02m03s. PENDENTE (ou vazio) mostra "duração a confirmar".
   - id: o que vem depois de watch?v= no link. PENDENTE usa a capa com o número da aula e o link da playlist.
   - importância: alta, média ou mínima. Com "?" no fim (ou vazia), o peso é provisório.
   - tópicos: separados por vírgula. Viram as etiquetas que desbloqueiam os exercícios.
     Toda aula também ensina a etiqueta "aula-05" (o número dela), para um exercício poder pedir aquela aula.
   - linhas começando com // são comentários.
   O progresso é salvo pela posição (a01, a02...): depois de usar, não mude a ordem nem apague linhas.
   Vídeos novos entram no fim. */

const IMPORTANCIAS = { alta: 'alto', alto: 'alto', media: 'medio', medio: 'medio', minima: 'minimo', minimo: 'minimo' };
const semAcento = t => String(t).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const etiquetaDe = t => semAcento(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const pendente = t => !t || /^pendente$/i.test(t);

// '30m26s' -> '30:26'. '1h02m03s' -> '1:02:03'. O que não der para entender fica '' (a confirmar).
function duracaoDoTexto(t) {
  if (pendente(t)) return '';
  if (/^\d+(:\d{1,2}){1,2}$/.test(t)) return t;
  const m = semAcento(t).replace(/\s/g, '').match(/^(?:(\d+)h)?(?:(\d+)m(?:in)?)?(?:(\d+)s)?$/);
  if (!m || !(m[1] || m[2] || m[3])) return '';
  const dois = n => String(Number(n || 0)).padStart(2, '0');
  return m[1] ? `${Number(m[1])}:${dois(m[2])}:${dois(m[3])}` : `${Number(m[2] || 0)}:${dois(m[3])}`;
}

// Transforma o texto nas mesmas linhas [id, título, importância, duração, youtube, tópicos] do resto do site.
function lerLista(curso, texto, proximo) {
  return texto.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('//')).map(linha => {
    const [titulo, id = '', dur = '', imp = '', tops = ''] = linha.split('|').map(p => p.trim());
    const n = proximo(), dois = String(n).padStart(2, '0'), falta = [];
    const youtube = /^[A-Za-z0-9_-]{11}$/.test(id) ? id : '';
    if (!youtube) falta.push('link e capa');
    const duracao = duracaoDoTexto(dur);
    if (!duracao) falta.push('duração');
    const provisoria = !imp || imp.endsWith('?'), nivel = IMPORTANCIAS[semAcento(imp.replace(/\?$/, ''))] || 'medio';
    if (provisoria) falta.push('peso');
    const aula = `aula-${dois}`;
    curso.nomesTopicos[aula] ??= `Aula ${n}`;
    const topicos = pendente(tops) ? [] : tops.split(',').map(t => t.trim()).filter(Boolean).map(t => {
      const e = etiquetaDe(t);
      curso.nomesTopicos[e] ??= t;
      return e;
    });
    return [`a${dois}`, pendente(titulo) ? `Aula ${n}` : titulo, nivel, duracao, youtube, [aula, ...topicos], { numero: n, rotulo: `Aula ${n}`, falta, detalhe: curso.detalhes?.[n] || null }];
  });
}

// Nome curto de um vídeo: 'Aula #04 - Primeiros comandos' -> 'Aula #04'. '#003 Somando' -> 'Exercício #003'.
function rotuloDoVideo(v) {
  if (v.rotulo) return v.rotulo;
  const m = v.titulo.match(/^(?:(Aula|Desafio)\s*)?(#?\s*\d+)/i);
  if (m) return m[1] ? `${m[1]} ${m[2].replace(/\s/g, '')}` : `${v.tipo === 'exercicio' ? 'Exercício' : 'Aula'} ${m[2].replace(/\s/g, '')}`;
  return v.titulo.length > 40 ? `${v.titulo.slice(0, 38)}…` : v.titulo;
}

// Ids de todos os vídeos que vão de um até o outro, na ordem do curso.
function trecho(cursoId, de, ate) {
  const ids = Catalogo.cursos[cursoId].videos.map(v => v.id);
  return ids.slice(ids.indexOf(de), ids.indexOf(ate) + 1);
}

/* ---------- roda uma vez, depois que todos os cursos carregaram ---------- */

function ligarCursos() {
  for (const c of Object.values(Catalogo.cursos)) if (c.fonte) Reuso.montar(c);   // curso feito com o conteúdo de outro (js/reuso.js)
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
  // Os vídeos que explicam cada item (campo "item" do vídeo, no arquivo do curso).
  for (const v of curso.videos) if (v.item) {
    const item = mapa.itens.find(i => i.id === v.item);
    if (item) (item.videos ||= []).push(v); else Catalogo.problemas.push(`O vídeo "${v.id}" de ${curso.nome} aponta para o item "${v.item}", que não existe no mapa.`);
  }
}

// Vídeo com "item" explica um item do mapa e não conta na porcentagem: quem conta é o item, que você marca.
const aulasDoModulo = m => m.videos.filter(v => !v.item);
// O módulo anda pelos vídeos? Senão, anda pelos itens do mapa (mesmo que eles tenham vídeos).
const contaVideos = m => m.videos.some(v => !v.item);

// "conta" é a lista do que faz o módulo andar: os vídeos ou, se não houver, os tópicos.
// No fim, a soma de todos os pesos do curso dá exatamente 100.
function calcularPesos(curso) {
  const soma = (lista, campo) => lista.reduce((t, x) => t + x[campo], 0);
  for (const m of curso.modulos) {
    m.conta = contaVideos(m) ? aulasDoModulo(m) : m.itens.flatMap(i => i.partes).filter(p => p.proporcao > 0);
    for (const v of m.videos) if (v.item) v.peso = 0;
  }
  const cheios = curso.modulos.filter(m => m.conta.length);
  // Sem "peso" nos módulos: cada um vale pela soma dos seus vídeos.
  const declarou = cheios.some(m => m.peso), soVideos = cheios.every(contaVideos);
  const bruto = m => declarou ? m.peso || 0 : soVideos ? soma(m.conta, 'proporcao') : 1;
  const total = cheios.reduce((t, m) => t + bruto(m), 0) || 1;
  for (const m of curso.modulos) m.peso = m.conta.length ? bruto(m) / total * 100 : 0;
  for (const m of cheios) {
    const dentro = soma(m.conta, 'proporcao');
    for (const x of m.conta) x.peso = x.proporcao / dentro * m.peso;
  }
}
