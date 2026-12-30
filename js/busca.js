/* =====================================================================
   BUSCA: a regra única de "isto combina com o que foi digitado"
   ---------------------------------------------------------------------
   Usada pelo Ctrl + K (js/paleta.js), pela lista de Aulas e pelo Histórico.
   - Ignora acento, ç, maiúscula e pontuação: "funcao" acha "Função".
   - Acha pelo começo ou por um pedaço, com as palavras em qualquer ordem.
     Singular e plural valem igual: "funcao" acha "Funções".
   - Perdoa erro de digitação (letra trocada, faltando, sobrando ou invertida):
     1 erro a partir de 4 letras, 2 a partir de 8. Número não tem perdão.
   - Ordem: igual > começa com > contém > aproximado, e o título vale mais que
     o resto. O aproximado só entra quando há poucos resultados certos, e
     sempre depois deles.
   ===================================================================== */

const Busca = {
  POUCOS: 5,   // com menos resultados certos que isto, os aproximados completam a lista
  LIGACAO: new Set('a o as os e de da do das dos em no na nos nas um uma para por com'.split(' ')),   // não contam se houver outra palavra

  // "Aula #05 - Função²" -> "aula 5 funcao2"
  normal: t => String(t ?? '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/(^| )0+(?=\d)/g, '$1'),
  // O que foi digitado: { frase, palavras }. Sem palavras: nada para procurar.
  pedido(texto) {
    const frase = this.normal(texto), todas = frase.split(' ').filter(Boolean), fortes = todas.filter(p => !this.LIGACAO.has(p));
    return { frase, palavras: fortes.length ? fortes : todas };
  },
  // Prepara um item uma vez só. titulo pesa mais; resto: curso, módulo, assuntos.
  ficha(titulo, resto = '') { return { ...this.campo(titulo, 't'), ...this.campo(resto, 'r') }; },
  campo(texto, k) { const n = this.normal(texto), l = n.split(' '); return { [k]: n, [k + k]: l, [`${k}s`]: l.map(p => this.singular(p)) }; },
  // "funcoes" -> "funcao", "vetores" -> "vetor", "listas" -> "lista". Só para comparar: nada disso aparece na tela.
  singular: p => p.length < 5 || !p.endsWith('s') ? p : p.replace(/[oa]es$/, 'ao').replace(/ais$/, 'al').replace(/([rz])es$/, '$1').replace(/ns$/, 'm').replace(/s$/, ''),

  tolera: p => /\d/.test(p) || p.length < 4 ? 0 : p.length < 8 ? 1 : 2,
  // Quantos erros separam as duas palavras (letra trocada, a mais, a menos ou duas invertidas), até "max". Passou disso: Infinity.
  // comeco: compara só com o começo da palavra, para quem ainda está digitando.
  erros(a, b, max, comeco = false) {
    if (a.length - b.length > max || (!comeco && b.length - a.length > max)) return Infinity;
    let antes = [], linha = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const nova = [i];
      let menor = i;
      for (let j = 1; j <= b.length; j++) {
        let n = Math.min(linha[j] + 1, nova[j - 1] + 1, linha[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) n = Math.min(n, antes[j - 2] + 1);
        nova.push(n);
        if (n < menor) menor = n;
      }
      if (menor > max) return Infinity;
      antes = linha; linha = nova;
    }
    const total = comeco ? Math.min(...linha) : linha[b.length];
    return total <= max ? total : Infinity;
  },
  // 3 igual a uma palavra, 2 começo de uma palavra, 1 pedaço, 0 nada.
  nivel(p, texto, lista, singulares) {
    if (texto.includes(p)) return lista.includes(p) ? 3 : lista.some(x => x.startsWith(p)) ? 2 : 1;
    return p.length > 3 && singulares.includes(this.singular(p)) ? 2 : 0;   // a mesma palavra, no plural ou no singular
  },
  // O melhor "quase" de uma palavra na lista. A partir de 6 letras, vale também para o começo da palavra.
  quase(p, lista) {
    const max = this.tolera(p);
    let melhor = Infinity;
    if (max) for (const x of lista) {
      if (x.length < 3) continue;
      const n = Math.min(this.erros(p, x, max), p.length >= 6 ? this.erros(p, x, max, true) : Infinity);
      if (n < Infinity) melhor = Math.min(melhor, n + (x[0] === p[0] ? 0 : 0.5));   // errar logo a primeira letra é mais raro
    }
    return melhor;
  },

  // null (não combina) ou { erros, pontos }. Todas as palavras digitadas precisam aparecer.
  comparar({ frase, palavras }, f, { aproximar = true } = {}) {
    let erros = 0, pontos = 0;
    for (const p of palavras) {
      const noTitulo = this.nivel(p, f.t, f.tt, f.ts), noResto = noTitulo ? 0 : this.nivel(p, f.r, f.rr, f.rs);
      if (noTitulo) pontos += 3 + noTitulo;
      else if (noResto) pontos += noResto;
      else {
        if (!aproximar) return null;
        const t = this.quase(p, f.tt), n = Math.min(t, this.quase(p, f.rr) + 0.25);
        if (n === Infinity) return null;
        erros += n;
      }
    }
    pontos /= palavras.length;
    if (!erros) pontos += f.t === frase ? 20 : f.t.startsWith(frase) ? 10 : 0;   // o título inteiro, ou o começo dele
    return { erros, pontos };
  },

  // lista: [{ ficha, ... }]. Devolve os que combinam, do melhor para o pior. desempate: um número a mais (o curso mais recente).
  procurar(texto, lista, { desempate = () => 0 } = {}) {
    const pedido = this.pedido(texto);
    if (!pedido.palavras.length) return [];
    const rodar = aproximar => lista.map(x => ({ x, c: this.comparar(pedido, x.ficha, { aproximar }) })).filter(r => r.c && Boolean(r.c.erros) === aproximar);
    const certos = rodar(false).sort((a, b) => b.c.pontos - a.c.pontos || desempate(b.x) - desempate(a.x));
    if (certos.length >= this.POUCOS) return certos.map(r => r.x);
    return [...certos, ...rodar(true).sort((a, b) => a.c.erros - b.c.erros || b.c.pontos - a.c.pontos || desempate(b.x) - desempate(a.x))].map(r => r.x);
  },
  // Para listas que mantêm a própria ordem (Aulas e Histórico): um teste por título. Aproximado só se nenhum título combinar de verdade.
  filtro(texto, titulos) {
    const pedido = this.pedido(texto);
    if (!pedido.palavras.length) return () => !String(texto ?? '').trim();   // vazio mostra tudo; só pontuação não acha nada
    const fichas = new Map([...new Set(titulos)].map(t => [t, this.ficha(t)]));
    const acha = aproximar => new Set([...fichas].filter(([, f]) => this.comparar(pedido, f, { aproximar })).map(([t]) => t));
    let achados = acha(false);
    if (!achados.size) achados = acha(true);
    return titulo => achados.has(titulo);
  },
};
