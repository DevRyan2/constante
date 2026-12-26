/* =====================================================================
   CEDERJ: a correção de uma prova
   ---------------------------------------------------------------------
   Funções puras: não mexem na tela nem salvam nada. É a mesma conta da
   referência do curso, com o mesmo resultado: não mude sem comparar.
     corrigirProva(prova, respostas, regras, notaRedacao)
       respostas: { 1: 'A', 2: null, ... }   notaRedacao: 0 a 100, ou null sem redação
     corrigirTreino(prova, numeros, respostas)
       só algumas questões: não calcula eliminação
   Questão anulada vale ponto para todos, mesmo em branco.
   ===================================================================== */

const CorrecaoCederj = (() => {
const arred = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

function corrigirProva(prova, respostas, regras, notaRedacao = null) {
  const materias = {};
  const assuntos = {};
  let objetiva = 0, acertos = 0, emBranco = 0;

  const questoes = prova.questoes.map((q) => {
    const marcada = respostas[q.numero] ?? null;
    const certa = q.anulada || marcada === q.correta; // anulada vale ponto para todos
    const pontos = certa ? q.peso : 0;
    if (!marcada && !q.anulada) emBranco++;
    if (certa) acertos++;
    objetiva += pontos;

    for (const [mapa, chave] of [[materias, q.materia], [assuntos, q.assunto]]) {
      mapa[chave] ??= { acertos: 0, total: 0, pontos: 0, max: 0 };
      mapa[chave].total++;
      mapa[chave].max += q.peso;
      mapa[chave].pontos += pontos;
      if (certa) mapa[chave].acertos++;
    }
    return { numero: q.numero, marcada, correta: q.correta, anulada: q.anulada, certa, pontos };
  });

  const zerou = regras.eliminaSeZerar.filter((m) =>
    m === "redacao" ? notaRedacao === 0 : materias[m]?.pontos === 0
  );
  const pontosRedacao = notaRedacao === null ? null : arred(notaRedacao * regras.fatorRedacao);
  const total = pontosRedacao === null ? null : arred(objetiva + pontosRedacao);

  // Aulas para revisar, da que mais errou para a que menos errou
  const erros = {};
  prova.questoes.forEach((q, i) => {
    if (!questoes[i].certa) for (const a of q.aulasParaRevisar) erros[a] = (erros[a] ?? 0) + q.peso;
  });
  const revisar = Object.entries(erros).sort((a, b) => b[1] - a[1]).map(([aula]) => aula);

  return { objetiva, maxObjetiva: regras.maxObjetiva, acertos, emBranco, materias, assuntos,
           zerou, eliminado: zerou.length > 0, pontosRedacao, total, revisar, questoes };
}

// Nota de um treino por assunto (só algumas questões): não calcula eliminação.
function corrigirTreino(prova, numeros, respostas) {
  const itens = prova.questoes.filter((q) => numeros.includes(q.numero));
  const certos = itens.filter((q) => q.anulada || respostas[q.numero] === q.correta).length;
  return { acertos: certos, total: itens.length, porcentagem: itens.length ? certos / itens.length : 0 };
}

return { corrigirProva, corrigirTreino };
})();
