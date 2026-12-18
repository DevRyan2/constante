/* =====================================================================
   INGLÊS: o teste de nível (vocabulário), em uns 3 minutos
   ---------------------------------------------------------------------
   Cada pergunta: uma palavra do deck dentro da frase de exemplo, 4
   significados em português e "Não sei" (conta como errada, sem julgar).
   - Começa no A2. Sobe de nível depois de 2 acertos seguidos e desce
     depois de 2 erros seguidos (entre o A1 e o B2).
   - Sorteia entre as palavras mais usadas do nível que ainda não saíram
     (nunca a mesma palavra, nem outro sentido dela).
   - Cada nível que entra no teste recebe pelo menos 6 perguntas: as
     últimas ficam reservadas para isso, e a estimativa não depende de sorte.
   - Termina em 36 perguntas, ou a partir da 24ª se a estimativa ficou firme.
   - Resultado: o nível mais alto testado com 60% ou mais de acertos.
     Por nível, "cerca de X%" com uma faixa honesta (Wilson, 80%).
   Nada aqui grava dados: quem grava é DadosIngles (js/ingles-dados.js).
   Não dá XP, não conta como dia de estudo e não vai ao perfil público.
   ===================================================================== */

const TESTE_NIVEL = { inicio: 'A2', maximo: 36, minimo: 24, porNivel: 6, topo: 40, limiar: 0.6, estimado: 0.95, firme: 8 };
// Palavras comuns demais para dizer se dois significados são parecidos.
const PT_COMUNS = new Set(['para', 'com', 'uma', 'que', 'não', 'nao', 'por', 'mais', 'muito', 'algo', 'alguem', 'ser', 'estar', 'ter', 'dar', 'fazer', 'dos', 'das', 'num', 'numa', 'sem', 'como', 'uso', 'usado', 'forma', 'tipo', 'coisa', 'pessoa', 'dizer']);

// O significado curto (antes do travessão), para listas e opções.
const ptCurto = c => String(c?.pt || '').split(/\s+[—–]\s+/)[0].trim();

const TesteNivel = {
  // Entra no teste: palavra ou expressão simples (sem "sb/sth", reticências ou barra), com frase e significado.
  elegivel: c => /^[A-Za-z' -]+$/.test(c.palavra || '') && Boolean(c.exemplo) && Boolean(ptCurto(c)) && NIVEIS_INGLES.includes(c.nivel),
  normal: t => semAcento(String(t || '')).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(),
  chaves(t) { return new Set(this.normal(t).split(' ').filter(p => p.length >= 3 && !PT_COMUNS.has(p))); },
  lista: s => String(s || '').toLowerCase().split(/[;,/]/).map(x => x.trim()).filter(Boolean),

  // As perguntas possíveis, por nível, na ordem de estudo do deck (as mais usadas primeiro).
  banco(cartoes) {
    const b = Object.fromEntries(NIVEIS_INGLES.map(n => [n, []]));
    for (const c of cartoes) if (this.elegivel(c)) b[c.nivel].push(c);
    for (const n of NIVEIS_INGLES) b[n].sort((x, y) => x.ordem - y.ordem || (x.id < y.id ? -1 : 1));
    return b;
  },
  // Um teste novo. sorte: função que devolve um número de 0 a 1 (Math.random no site; com semente nos testes).
  novo(cartoes, sorte = Math.random) {
    const lista = [...cartoes], totais = Object.fromEntries(NIVEIS_INGLES.map(n => [n, lista.filter(c => c.nivel === n).length]));
    const e = { banco: this.banco(lista), todos: lista.filter(c => this.elegivel(c)), totais, sorte, idx: NIVEIS_INGLES.indexOf(TESTE_NIVEL.inicio), seguidos: 0, respostas: [], usadas: new Set(), historico: [], atual: null, inicio: Date.now() };
    e.atual = this.pergunta(e, this.proximoNivel(e));
    return e;
  },

  /* ---------- a próxima pergunta ---------- */

  contagem(e) { const c = Object.fromEntries(NIVEIS_INGLES.map(n => [n, 0])); for (const r of e.respostas) c[r.nivel]++; return c; },
  // Quantas perguntas ainda faltam para cada nível já testado chegar ao mínimo (contando uma pergunta a mais em "extra").
  faltas(e, extra = '') {
    const c = this.contagem(e); if (extra) c[extra]++;
    return NIVEIS_INGLES.reduce((s, n) => s + (c[n] ? Math.max(0, TESTE_NIVEL.porNivel - c[n]) : 0), 0);
  },
  // O nível da escada, se ainda couber o mínimo de todos os níveis testados; senão, o testado com mais falta.
  proximoNivel(e) {
    const escada = NIVEIS_INGLES[e.idx], restam = TESTE_NIVEL.maximo - e.respostas.length;
    if (this.faltas(e, escada) <= restam - 1) return escada;
    const c = this.contagem(e);
    return NIVEIS_INGLES.filter(n => c[n] && c[n] < TESTE_NIVEL.porNivel)
      .sort((a, b) => c[a] - c[b] || Math.abs(NIVEIS_INGLES.indexOf(a) - e.idx) - Math.abs(NIVEIS_INGLES.indexOf(b) - e.idx))[0] || escada;
  },
  embaralhar(lista, sorte) { const l = [...lista]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(sorte() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; },
  pergunta(e, nivel) {
    const livres = e.banco[nivel].filter(c => !e.usadas.has(c.palavra.toLowerCase())).slice(0, TESTE_NIVEL.topo);
    const c = livres[Math.floor(e.sorte() * livres.length)];
    if (!c) return null;
    e.usadas.add(c.palavra.toLowerCase());
    const opcoes = this.embaralhar([c, ...this.distratores(e, c)], e.sorte);
    return { id: c.id, nivel, palavra: c.palavra, frase: c.exemplo, opcoes: opcoes.map(ptCurto), ids: opcoes.map(o => o.id), certa: opcoes.indexOf(c) };
  },
  // 3 significados errados: de outros cartões do mesmo nível e da mesma classe (se faltar: níveis vizinhos, depois qualquer classe).
  // Nunca a mesma palavra, o mesmo significado, um sinônimo do certo, nem significado que divida uma palavra-chave com o certo ou com outro.
  distratores(e, c) {
    const certo = this.normal(ptCurto(c)), chaveCerta = this.chaves(ptCurto(c)), palavra = c.palavra.toLowerCase(), sinonimos = new Set(this.lista(c.sinonimos));
    const i = NIVEIS_INGLES.indexOf(c.nivel), vizinho = n => Math.abs(NIVEIS_INGLES.indexOf(n) - i) === 1;
    const escolhidos = [];
    const serve = o => {
      const pt = this.normal(ptCurto(o)), chaves = this.chaves(ptCurto(o)), w = o.palavra.toLowerCase();
      if (!pt || pt === certo || w === palavra || sinonimos.has(w) || this.lista(o.sinonimos).includes(palavra)) return false;
      if ([...chaves].some(p => chaveCerta.has(p))) return false;
      return escolhidos.every(x => x.palavra.toLowerCase() !== w && this.normal(ptCurto(x)) !== pt && ![...this.chaves(ptCurto(x))].some(p => chaves.has(p)));
    };
    const grupos = [o => o.nivel === c.nivel && o.classe === c.classe, o => vizinho(o.nivel) && o.classe === c.classe, o => o.nivel === c.nivel, () => true];
    for (const g of grupos) {
      for (const o of this.embaralhar(e.todos.filter(g), e.sorte)) { if (escolhidos.length === 3) break; if (o.id !== c.id && serve(o)) escolhidos.push(o); }
      if (escolhidos.length === 3) break;
    }
    return escolhidos;
  },

  /* ---------- responder e terminar ---------- */

  // escolha: 0 a 3 (a opção) ou -1 ("Não sei", que conta como errada).
  responder(e, escolha) {
    const p = e.atual; if (!p) return;
    const certo = escolha === p.certa;
    e.respostas.push({ id: p.id, nivel: p.nivel, certo, naoSei: escolha < 0 });
    // A escada: 2 acertos seguidos sobem, 2 erros seguidos descem.
    e.seguidos = certo ? Math.max(0, e.seguidos) + 1 : Math.min(0, e.seguidos) - 1;
    if (e.seguidos >= 2) { e.idx = Math.min(NIVEIS_INGLES.length - 1, e.idx + 1); e.seguidos = 0; }
    if (e.seguidos <= -2) { e.idx = Math.max(0, e.idx - 1); e.seguidos = 0; }
    e.historico.push(this.estimar(e).nivel);
    e.atual = this.acabou(e) ? null : this.pergunta(e, this.proximoNivel(e));
  },
  // Acaba em 36. A partir de 24, acaba se todo nível testado tem o mínimo, o nível estimado e o de cima foram bem medidos
  // e a estimativa não mudou nas últimas 8 respostas.
  acabou(e) {
    const n = e.respostas.length;
    if (n >= TESTE_NIVEL.maximo) return true;
    if (n < TESTE_NIVEL.minimo || this.faltas(e) > 0) return false;
    const est = e.historico.at(-1), c = this.contagem(e), acima = NIVEIS_INGLES[NIVEIS_INGLES.indexOf(est) + 1];
    return c[est] >= TESTE_NIVEL.porNivel && (!acima || c[acima] >= TESTE_NIVEL.porNivel) && e.historico.length >= TESTE_NIVEL.firme && e.historico.slice(-TESTE_NIVEL.firme).every(x => x === est);
  },
  // Faixa de Wilson (80%): honesta com poucas perguntas.
  faixa(k, n, z = 1.2816) {
    const p = k / n, d = 1 + z * z / n, centro = (p + z * z / (2 * n)) / d, meia = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d;
    return [Math.max(0, centro - meia), Math.min(1, centro + meia)];
  },
  // { nivel, pct, faixa, assumido, palavras, perguntas, acertos }. pct/faixa: null no nível não testado.
  // assumido: o nível não testado abaixo de um testado vale o mesmo que o testado mais perto acima (conservador);
  // acima, metade do testado mais perto abaixo (só para a conta de palavras).
  estimar(e) {
    const t = {}, a = {};
    for (const r of e.respostas) { t[r.nivel] = (t[r.nivel] || 0) + 1; a[r.nivel] = (a[r.nivel] || 0) + (r.certo ? 1 : 0); }
    const pct = {}, faixa = {}, assumido = {};
    for (const n of NIVEIS_INGLES) { pct[n] = t[n] ? a[n] / t[n] : null; faixa[n] = t[n] ? this.faixa(a[n], t[n]) : null; }
    const testados = NIVEIS_INGLES.filter(n => t[n]);
    let nivel = 'A1';
    for (const n of testados) if (pct[n] >= TESTE_NIVEL.limiar) nivel = n;
    NIVEIS_INGLES.forEach((n, i) => {
      if (pct[n] !== null) { assumido[n] = pct[n]; return; }
      const acima = NIVEIS_INGLES.slice(i + 1).find(x => pct[x] !== null), abaixo = NIVEIS_INGLES.slice(0, i).reverse().find(x => pct[x] !== null);
      assumido[n] = acima ? pct[acima] : abaixo ? pct[abaixo] / 2 : 0;
    });
    const palavras = NIVEIS_INGLES.reduce((s, n) => s + assumido[n] * (e.totais[n] || 0), 0);
    return { nivel, pct, faixa, assumido, palavras: Math.round(palavras / 50) * 50, perguntas: e.respostas.length, acertos: e.respostas.filter(r => r.certo).length };
  },
  // Os níveis "conhecidos por estimativa": abaixo do estimado e com 95% ou mais (medido, ou assumido do nível testado acima).
  estimadosDe(r) { const i = NIVEIS_INGLES.indexOf(r.nivel); return NIVEIS_INGLES.slice(0, i).filter(n => (r.assumido?.[n] ?? r.pct[n] ?? 0) >= TESTE_NIVEL.estimado); },
  // O que fica guardado no histórico (sem a lista de perguntas; os acertos ficam para aplicar depois).
  registro(e) {
    const r = this.estimar(e), dois = x => x === null ? null : Math.round(x * 100) / 100;
    return { em: Date.now(), nivel: r.nivel, pct: Object.fromEntries(NIVEIS_INGLES.map(n => [n, dois(r.pct[n])])), faixa: Object.fromEntries(NIVEIS_INGLES.map(n => [n, r.faixa[n] && r.faixa[n].map(dois)])),
      assumido: Object.fromEntries(NIVEIS_INGLES.map(n => [n, dois(r.assumido[n])])), palavras: r.palavras, perguntas: r.perguntas, acertos: r.acertos, certos: e.respostas.filter(x => x.certo).map(x => x.id) };
  },
};
