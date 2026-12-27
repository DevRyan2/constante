/* =====================================================================
   CEDERJ: a correção de uma prova
   ---------------------------------------------------------------------
   Funções puras: não mexem na tela nem salvam nada. É a mesma conta da
   referência do curso, com o mesmo resultado: não mude sem comparar.
     corrigirProva(prova, respostas, regras, notaRedacao)
       respostas: { 1: 'A', 2: null, ... }   notaRedacao: 0 a 100, ou null sem redação
     corrigirTreino(prova, numeros, respostas)
       só algumas questões: não calcula eliminação
     pontosPorGrupo(materias, regras)
       { matematica: { acertos, total } } -> os pontos das gerais e das específicas, com o peso de cada uma
     corteEstimado(corte)       a nota de corte estimada (CursoCederj.corte)
     avaliar(nota, regras, corte)
       a nota final (ou a faixa, sem redação) e o veredito. É uma estimativa para estudar, NÃO é dado oficial
     caminho(notas, regras, corte)
       a situação estimada, com as provas completas em ordem: média recente, distância do corte, faixa e tendência.
       NÃO é probabilidade: não há dados para calcular uma
   Questão anulada vale ponto para todos, com o peso da matéria, mesmo em branco.
   ===================================================================== */

const CorrecaoCederj = (() => {
const arred = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

const pesoDa = (materia, regras) => regras.materiasEspecificas.includes(materia) ? regras.pesoEspecifica : regras.pesoGeral;

function corrigirProva(prova, respostas, regras, notaRedacao = null) {
  const materias = {};
  const assuntos = {};
  let objetiva = 0, acertos = 0, emBranco = 0;

  const questoes = prova.questoes.map((q) => {
    const marcada = respostas[q.numero] ?? null;
    const certa = q.anulada || marcada === q.correta; // anulada vale ponto para todos
    const peso = pesoDa(q.materia, regras), pontos = certa ? peso : 0;
    if (!marcada && !q.anulada) emBranco++;
    if (certa) acertos++;
    objetiva += pontos;

    for (const [mapa, chave] of [[materias, q.materia], [assuntos, q.assunto]]) {
      mapa[chave] ??= { acertos: 0, total: 0, pontos: 0, max: 0 };
      mapa[chave].total++;
      mapa[chave].max += peso;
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
    if (!questoes[i].certa) for (const a of q.aulasParaRevisar) erros[a] = (erros[a] ?? 0) + pesoDa(q.materia, regras);
  });
  const revisar = Object.entries(erros).sort((a, b) => b[1] - a[1]).map(([aula]) => aula);

  return { objetiva, maxObjetiva: regras.maxObjetiva, ...pontosPorGrupo(materias, regras), notaRedacao, acertos, emBranco, materias, assuntos,
           zerou, eliminado: zerou.length > 0, pontosRedacao, total, revisar, questoes };
}

// Nota de um treino por assunto (só algumas questões): não calcula eliminação.
function corrigirTreino(prova, numeros, respostas) {
  const itens = prova.questoes.filter((q) => numeros.includes(q.numero));
  const certos = itens.filter((q) => q.anulada || respostas[q.numero] === q.correta).length;
  return { acertos: certos, total: itens.length, porcentagem: itens.length ? certos / itens.length : 0 };
}

// Quanto veio das gerais e quanto veio das específicas. Aqui as duas partes somam a nota objetiva.
function pontosPorGrupo(materias, regras) {
  const g = { gerais: 0, maxGerais: 0, especificas: 0, maxEspecificas: 0 };
  for (const [m, x] of Object.entries(materias)) {
    const peso = pesoDa(m, regras), [pontos, max] = regras.materiasEspecificas.includes(m) ? ['especificas', 'maxEspecificas'] : ['gerais', 'maxGerais'];
    g[pontos] += x.acertos * peso; g[max] += x.total * peso;
  }
  return g;
}

// Aproximação de estudo, NÃO é dado oficial. Mais gente por vaga, corte mais alto, cada vez subindo menos (por isso o logaritmo).
function corteEstimado({ candidatosPorVaga, margemDificuldade, notaCorteManual }) {
  const manual = notaCorteManual !== null && notaCorteManual !== '' && Number.isFinite(Number(notaCorteManual));
  const base = manual ? Number(notaCorteManual) : Math.min(85, Math.max(45, 45 + 9 * Math.log(Math.max(1, Number(candidatosPorVaga) || 1))));
  return arred(base + (Number(margemDificuldade) || 0));
}

// nota: o que corrigirProva devolveu. tipo: 'eliminado', 'semCorrecao', 'semRedacao', 'passou', 'limite' ou 'abaixo'.
// nf é null quando não dá para ter nota final; faixa: [com redação zero, com redação 100].
function avaliar(nota, regras, corte) {
  const alvo = corteEstimado(corte), base = { corte: alvo, nf: null, faixa: null };
  if (nota.eliminado) {
    const motivos = [nota.zerou.includes('portugues') && 'zero em Português', nota.zerou.some(m => regras.materiasEspecificas.includes(m)) && 'zero em matéria específica', nota.zerou.includes('redacao') && 'zero na redação'].filter(Boolean);
    return { ...base, tipo: 'eliminado', motivo: motivos.join(' e ') };
  }
  if (nota.objetiva <= regras.minimoParaRedacao) return { ...base, tipo: 'semCorrecao' };
  if (nota.total === null) return { ...base, tipo: 'semRedacao', faixa: [arred(nota.objetiva), Math.min(regras.maxTotal, arred(nota.objetiva + 100 * regras.fatorRedacao))] };
  const nf = Math.min(regras.maxTotal, nota.total);
  return { ...base, nf, tipo: nf >= alvo ? 'passou' : nf >= arred(alvo - 5) ? 'limite' : 'abaixo' };
}

// Subindo, caindo ou estável: as 2 últimas contra as 2 de antes (com 2 ou 3 provas, contra a que houver). null: menos de 2.
function tendencia(valores, folga) {
  if (valores.length < 2) return null;
  const media = l => l.reduce((s, n) => s + n, 0) / l.length, corte = valores.length === 2 ? 1 : valores.length - 2;
  const dif = arred(media(valores.slice(corte)) - media(valores.slice(Math.max(0, corte - 2), corte)));
  return dif >= folga ? 'subindo' : dif <= -folga ? 'caindo' : 'estavel';
}
// As 3 mais novas, com peso 3, 2 e 1, da mais nova para a mais velha.
function mediaRecente(valores) {
  const l = valores.slice(-3).reverse(), peso = l.map((_, i) => 3 - i);
  return arred(l.reduce((s, n, i) => s + n * peso[i], 0) / peso.reduce((s, n) => s + n, 0));
}
// distancia: a média menos o corte.
const situacaoDe = distancia => distancia <= -15 ? 'longe' : distancia < -5 ? 'caminho' : distancia <= 5 ? 'perto' : 'acima';

// notas: o que corrigirProva devolveu, da mais velha para a mais nova. A conta da nota final vale também para quem zerou algo
// ou não passou de 31: aqui ela mede o caminho, e o que impede de passar aparece à parte.
function caminho(notas, regras, corte) {
  const alvo = corteEstimado(corte), comNota = notas.filter(n => n.total !== null), nf = comNota.map(n => Math.min(regras.maxTotal, n.total)), recentes = nf.slice(-3), r = { provas: notas.length, usadas: recentes.length, corte: alvo, media: null, faixa: null, distancia: null };
  // Quantas das 3 provas mais novas ficaram fora da média, por falta da nota da redação.
  r.semRedacao = notas.slice(-3).filter(n => n.total === null).length;
  if (nf.length) { r.media = mediaRecente(nf); r.distancia = arred(r.media - alvo); }
  else if (notas.length) { const de = mediaRecente(notas.map(n => n.objetiva)); r.faixa = [de, Math.min(regras.maxTotal, arred(de + 100 * regras.fatorRedacao))]; }
  const pontas = r.faixa ? r.faixa.map(n => situacaoDe(arred(n - alvo))) : [];
  r.situacao = notas.length < 2 ? 'semDados' : r.media !== null ? situacaoDe(r.distancia) : pontas[0] === pontas[1] ? pontas[0] : 'semRedacao';
  // Sem 2 notas finais, a tendência sai da objetiva.
  r.pelaObjetiva = nf.length < 2;
  r.tendencia = tendencia(r.pelaObjetiva ? notas.map(n => n.objetiva) : nf, 2);
  r.oscila = recentes.length > 1 && arred(Math.max(...recentes) - Math.min(...recentes)) > 10;
  const red = comNota.map(n => n.notaRedacao);
  r.redacao = red.length ? { media: arred(red.reduce((s, n) => s + n, 0) / red.length), quantas: red.length, tendencia: tendencia(red, 5) } : null;
  return r;
}

return { corrigirProva, corrigirTreino, pontosPorGrupo, corteEstimado, avaliar, caminho };
})();
