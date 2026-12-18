/* =====================================================================
   ESTOU TRAVADO: ajuda em 3 degraus, um por vez
   ---------------------------------------------------------------------
   1. Dica de direção, sem entregar.  2. Dica mais específica.
   3. Solução comentada, só depois de confirmar.
   Usar a ajuda não muda XP nem ofensiva. Quem vê a solução recebe o
   exercício de volta como sugestão para refazer (Estado.dados.refazer).

   De onde vem cada degrau:
   - Catalogo.ajuda[curso][id] (arquivos cursos/ia/ajuda.js, cursos/git-ajuda.js):
     { direcao, especifica, solucao, codigo, testada }
   - Senão: degrau 1 = DICAS_POR_TEMA do primeiro assunto, degrau 2 = a "dica"
     do próprio exercício, degrau 3 = a "solucao" ou o "passos" dele.
   ===================================================================== */

// Degrau 1 genérico, pelo assunto principal. Vale para qualquer curso.
const DICAS_POR_TEMA = {
  print: 'Escreva primeiro, em português, exatamente o que deve aparecer na tela. Depois copie isso para dentro do print.',
  variaveis: 'Dê um nome para cada informação que o programa guarda. Escreva os nomes antes de escrever as contas.',
  tipos: 'Pergunte de cada valor: é texto ou número? Muita coisa trava porque um número chegou como texto.',
  input: 'Tudo que vem do input() chega como texto. Antes de fazer conta, pense em que tipo de número você precisa.',
  operadores: 'Faça a conta no papel com um exemplo pequeno. As contas que você fez são as linhas do programa.',
  formatacao: 'Escreva a frase final que você quer ver e marque onde entra cada valor. O f-string segue esse desenho.',
  strings: 'Escreva o texto de entrada e o de saída lado a lado. Qual é a primeira diferença entre eles? Resolva só ela.',
  condicoes: 'Liste as situações possíveis e o que o programa faz em cada uma. Cada situação vira um ramo do if.',
  elif: 'Coloque as situações em ordem, da mais específica para a mais geral. O Python para no primeiro caso verdadeiro.',
  while: 'Responda: o que se repete? E quando deve parar? A condição do while é a resposta da segunda pergunta.',
  for: 'Faça a tarefa para um item só, sem laço. Funcionou? Agora coloque isso dentro do for.',
  break: 'Ache o momento exato em que o laço deve parar. O break fica dentro do if que reconhece esse momento.',
  listas: 'Desenhe a lista no papel com 3 itens e faça à mão o que o programa deve fazer. Depois traduza cada passo.',
  tuplas: 'Pense nos dados que andam juntos e não mudam. Escreva um exemplo e veja como pegar cada parte pelo índice.',
  dicionarios: 'Pergunte: o que eu procuro (a chave) e o que quero achar (o valor)? Escreva um dicionário pequeno à mão.',
  funcoes: 'Diga em uma frase o que a função recebe e o que devolve. Escreva só a primeira linha (def) e um teste com print.',
  modulos: 'Procure na aula qual módulo faz isso pronto. Quase sempre é import nome e uma função dele.',
  excecoes: 'Rode o programa com um valor errado de propósito e leia o nome do erro. É esse nome que vai no except.',
  arquivos: 'Faça em duas partes: primeiro só gravar e abrir o arquivo no editor para ver; depois só ler.',
  comprehensions: 'Escreva primeiro com um for normal. Funcionando, passe para a forma curta.',
  classes: 'Liste o que o objeto TEM (atributos) e o que ele FAZ (métodos). Comece pela classe com um método só.',
  heranca: 'Escreva o que as classes têm em comum: isso vai na classe mãe. O que muda fica na filha.',
  encapsulamento: 'Decida o que pode ser mudado de fora e o que só a própria classe pode mudar.',
  regex: 'Escreva em português o formato (ex.: 5 números, hífen, 3 números). Depois traduza pedaço por pedaço.',
  sqlite: 'Escreva o comando SQL sozinho e teste com um valor fixo. Só depois troque o valor por "?".',
  pandas: 'Mostre as primeiras linhas e os nomes das colunas antes de tudo. Os nomes certos resolvem metade.',
  limpeza: 'Conte o problema antes e depois de cada passo. Se o número mudou como esperado, o passo funcionou.',
  agrupar: 'Diga em uma frase: agrupar por QUAL coluna e somar (ou contar) QUAL coluna.',
  http: 'Abra o endereço no navegador primeiro. O que aparece é o que o programa vai receber.',
  llm: 'Teste o pedido conversando com o modelo antes do código. Com o pedido certo, o código fica pequeno.',
  prompts: 'Diga ao modelo o formato exato da resposta e dê um exemplo pronto.',
  saida: 'Mostre um exemplo do JSON que você quer receber. Depois leia esse exemplo no código, antes de chamar o modelo.',
  rag: 'Separe em etapas: guardar os textos, achar os trechos parecidos, mandar os trechos junto da pergunta.',
  numpy: 'Escreva o formato (shape) de cada array antes da conta. Quase todo erro vem de formatos que não combinam.',
  commit: 'Um commit é uma foto de uma mudança pequena. Faça a mudança, confira a lista no GitHub Desktop e só então escreva a mensagem.',
  branch: 'Confira o nome em Current branch antes de mexer. Mudança feita na branch errada é o tropeço mais comum.',
  merge: 'Antes de juntar, confira em qual branch você está: o merge traz a outra para a atual.',
  markdown: 'Escreva o texto sem formatar primeiro. Depois aplique uma marcação por vez e confira a pré-visualização.',
};
const DICA_GERAL = {
  codigo: 'Escreva em português os passos que o programa precisa fazer, um por linha. Depois transforme um passo de cada vez em código, rodando a cada passo.',
  git: 'Volte à aula indicada e refaça só a parte que mostra esse botão ou comando. Depois tente de novo, conferindo no site a cada passo.',
};

const Travado = {
  degraus: new Map(),   // chave -> degrau atual (só na memória: recarregar começa do 1)
  ajuda(curso, x, tipo) {
    const a = Catalogo.ajuda[curso.id]?.[x.id] || {}, git = x.tipo === 'git' || curso.id === 'git';
    const tema = (x.topicos || x.requer || []).find(t => DICAS_POR_TEMA[t]);
    const codigo = c => `<div class="com-copia"><button class="botao pequeno" data-acao="copiar">${icone('copiar')}Copiar</button>${formatar('```\n' + c + '\n```', { python: true })}</div>`;
    const solucao = a.solucao ? (a.codigo ? codigo(a.solucao) : formatar(a.solucao))
      : x.solucao ? codigo(x.solucao) + (x.explicacao ? formatar(x.explicacao) : '')
      : x.passos ? formatar(Array.isArray(x.passos) ? x.passos.map((p, i) => `${i + 1}. ${p}`).join('\n') : x.passos)
      : x.exemplos?.[0]?.saida ? formatar('```\n' + x.exemplos[0].saida + '\n```') : '';
    return {
      direcao: a.direcao || DICAS_POR_TEMA[tema] || DICA_GERAL[git ? 'git' : 'codigo'],
      especifica: a.especifica || x.dica || '',
      solucao,
      testada: a.solucao ? a.testada !== false : true,
      aulas: aulasQueEnsinam(curso, x),
    };
  },
  // O botão discreto que fica no fim de cada exercício e desafio.
  bloco(curso, x, tipo) {
    const chave = `${curso.id}|${tipo}|${tipo === 'e' ? x.chave || `f:${x.id}` : x.id}`;
    return `<div class="travado" data-travado="${esc(chave)}">${this.conteudo(chave)}</div>${Caderno.botao(chave)}`;
  },
  achar(chave) {
    const [cursoId, tipo, id] = chave.split('|'), curso = Catalogo.cursos[cursoId];
    if (!curso) return {};
    const x = tipo === 'd' ? Pratica.desafio(curso, id) : tipo === 's' ? (Catalogo.desafios[curso.id] || []).find(d => d.id === id) : Recomendador.obter(curso, id);
    return { curso, x, tipo };
  },
  conteudo(chave) {
    const n = this.degraus.get(chave) || 0;
    if (!n) return `<button class="link travado-abrir" data-acao="travado" data-id="${esc(chave)}">${icone('ideia')}Estou travado</button>`;
    const { curso, x, tipo } = this.achar(chave);
    if (!x) return '';
    const a = this.ajuda(curso, x, tipo), passo = (num, titulo, html) => `<li class="degrau"><span class="num">${num}</span><div><strong>${titulo}</strong>${html}</div></li>`;
    const degraus = [passo(1, 'Por onde ir', `<p>${esc(a.direcao)}</p>${a.aulas ? `<p class="miudo">Quem ensina isso: ${esc(a.aulas)}.</p>` : ''}`)];
    if (n >= 2) degraus.push(passo(2, 'Mais perto', a.especifica ? formatar(a.especifica) : '<p class="suave">Este exercício não tem uma segunda dica. Releia o enunciado e a aula indicada acima.</p>'));
    if (n === 3) degraus.push(`<li class="degrau confirmar"><p><strong>Tem certeza?</strong> Tentar mais 10 min costuma ensinar mais.</p>
      <div class="acoes"><button class="botao pequeno" data-acao="travadoVoltar" data-id="${esc(chave)}">Vou tentar mais</button><button class="botao pequeno" data-acao="travado" data-id="${esc(chave)}">Ver a solução mesmo assim</button></div></li>`);
    if (n >= 4) degraus.push(passo(3, 'Solução comentada', `${a.solucao || '<p class="suave">Sem solução pronta para este item.</p>'}
      ${a.testada ? '' : '<p class="miudo">Palpite: esta solução não foi rodada aqui (precisa de biblioteca ou programa instalado). Se der erro, leia a mensagem e compare com a documentação oficial.</p>'}
      <p class="miudo">Ele volta mais tarde como sugestão para refazer sozinho, em Exercícios.</p>`));
    const seguir = n === 1 ? 'Mais uma dica' : n === 2 ? 'Ver a solução comentada' : '';
    return `<div class="travado-caixa"><div class="titulo-secao"><h4>${icone('ideia')}Ajuda, um degrau por vez</h4><button class="link" data-acao="travadoFechar" data-id="${esc(chave)}">Fechar</button></div>
      <ol class="degraus">${degraus.join('')}</ol>
      ${seguir ? `<div class="acoes"><button class="botao pequeno" data-acao="travado" data-id="${esc(chave)}">${seguir}</button></div>` : ''}
      <p class="miudo">Pedir ajuda não tira XP nem ofensiva.</p></div>`;
  },
  // Sobe um degrau. Ao chegar na solução, guarda o item para refazer depois.
  avancar(chave) {
    const n = Math.min(4, (this.degraus.get(chave) || 0) + 1);
    this.degraus.set(chave, n);
    if (n === 1) Caderno.anotar(chave, 'travado');   // sozinho, sem você escrever nada (js/caderno.js)
    if (n === 4) this.paraRefazer(chave);
    this.redesenhar(chave);
  },
  fechar(chave, n = 0) { this.degraus.set(chave, n); this.redesenhar(chave); },   // "Vou tentar mais" volta ao degrau 2
  redesenhar(chave) {
    for (const el of document.querySelectorAll('.travado')) if (el.dataset.travado === chave) el.innerHTML = this.conteudo(chave);
  },
  paraRefazer(chave) {
    const [curso, tipo, id] = chave.split('|'), lista = Estado.dados.refazer;
    if (lista.some(r => Caderno.mesma(r.chave, chave))) return;   // o mesmo exercício em dois cursos: uma linha só
    lista.push({ chave, curso, tipo, id, dia: chaveDia() });
    Estado.salvar();
  },
  // Sugestões de um curso, a partir do dia seguinte ao que você viu a solução.
  sugestoes: curso => Estado.dados.refazer.filter(r => r.curso === curso.id && r.dia < chaveDia()),
  // Travou, viu a solução e refez sozinho: conta para os títulos (js/visual-catalogo.js).
  refeito(chave) { if (Estado.dados.refazer.some(r => r.chave === chave)) Estado.dados.visual.destravou++; Estado.dados.refazer = Estado.dados.refazer.filter(r => r.chave !== chave); },
};

// Em Exercícios: o que você viu a solução e pode refazer sozinho.
function cartaoRefazer(curso) {
  const lista = Travado.sugestoes(curso).map(r => ({ r, ...Travado.achar(r.chave) })).filter(i => i.x);
  if (!lista.length) return '';
  return `<section class="cartao"><div class="titulo-secao"><h2>Para refazer sozinho</h2><span class="suave">${plural(lista.length, 'item', 'itens')}</span></div>
    <p class="suave">Você viu a solução destes. Refazer sem olhar fixa de verdade.</p>
    <ul class="sugestoes-projeto">${lista.map(({ r, x }) => `<li><div><strong>${esc(x.titulo)}</strong><small>Solução vista em ${dataCurta(r.dia)}</small></div>
      <span class="acoes">${r.tipo === 'd' ? `<button class="botao pequeno" data-acao="abrirDesafioPratico" data-id="${esc(r.id)}">Abrir</button>` : r.tipo === 'e' ? `<button class="botao pequeno" data-acao="abrirExercicio" data-id="${esc(r.id)}">Abrir</button>` : ''}
      <button class="botao pequeno" data-acao="refeito" data-id="${esc(r.chave)}">${icone('certo')}Refiz</button></span></li>`).join('')}</ul></section>`;
}
