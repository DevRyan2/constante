/* =====================================================================
   CEDERJ: as partes de uma mini-aula
   ---------------------------------------------------------------------
   Uma aula pode ter "partes" em cursos/CURSO/aulas.json: [{ t: título, b: [blocos] }].
   Cada bloco é um texto (vira um parágrafo) ou um objeto com UMA destas chaves:
     l   ['item', ...]              lista          n  ['passo', ...]      passos numerados
     d   'dica'                                    q  [[cabeça], [linha]] tabela
     c   ['+', [47, 38]]            conta armada: + − ×. Com vírgula, os números vão como texto: '12,50'
     k   [97, 4]                    divisão na chave
     g   [4, 3]                     4 grupos de 3, em pontos
     r   [12, 3]                    12 repartidos entre 3
     vp  '347'                      quanto vale cada algarismo
     tab 1                          a tabuada de 1 a 10
     tl  [['1808', 'texto'], ...]   linha do tempo
     svg 'nome'                     um desenho de DESENHOS_DA_AULA
   Nas contas, o "vai um", os empréstimos, as linhas do meio e o resultado são
   calculados aqui: ninguém digita um resultado.
   ===================================================================== */

/* ---------- as contas ---------- */

// Tudo vira número inteiro na menor casa: '12,50' é 1250 com 2 casas.
const ContaArmada = {
  casas: n => String(n).split(',')[1]?.length || 0,
  inteiro(n, casas) { const [a, b = ''] = String(n).split(','); return Number(a + b.padEnd(casas, '0')); },
  // { linhas: [{ t: ['', '4', '7'], tipo }], sinal na primeira casa, resultado }. tipo: 'vai' (os pequenos), 'soma' (com traço em cima) ou ''.
  montar(op, nums) {
    const casas = Math.max(...nums.map(this.casas)), l = nums.map(n => this.inteiro(n, casas)), dig = n => String(n).split('').reverse().map(Number);
    const resultado = op === '+' ? l.reduce((s, n) => s + n, 0) : op === '−' ? l[0] - l[1] : l[0] * l[1];
    const meio = [], vai = [];   // vai[i]: o que aparece pequeno em cima da casa i (da direita para a esquerda)
    if (op === '+') for (let i = 0, v = 0; i < dig(resultado).length; i++) { v = Math.floor((l.reduce((s, n) => s + (dig(n)[i] || 0), 0) + v) / 10); if (v && i + 1 < Math.max(...l.map(n => dig(n).length))) vai[i + 1] = v; }
    if (op === '−') { const a = dig(l[0]), b = dig(l[1]), x = [...a]; for (let i = 0; i < x.length; i++) if (x[i] < (b[i] || 0)) { x[i] += 10; x[i + 1]--; } x.forEach((v, i) => { if (v !== a[i]) vai[i] = v; }); }
    if (op === '×') {
      const cima = dig(l[0]), baixo = dig(l[1]);
      if (baixo.length === 1) for (let i = 0, v = 0; i < cima.length - 1; i++) { v = Math.floor((cima[i] * baixo[0] + v) / 10); if (v) vai[i + 1] = v; }
      else baixo.forEach((d, i) => meio.push(l[0] * d * 10 ** i));
    }
    const larga = Math.max(...[...l, ...meio, resultado].map(n => Math.max(String(n).length, casas + 1)));
    const linha = (n, tipo = '', sinal = '') => { const s = casas ? String(n).padStart(casas + 1, '0') : String(n); return { tipo, sinal, t: s.padStart(larga, ' ').split('') }; };
    const linhas = [...(vai.length ? [{ tipo: 'vai', sinal: '', t: Array.from({ length: larga }, (_, i) => vai[larga - 1 - i] ?? ' ') }] : []),
      ...l.map((n, i) => linha(n, '', i === l.length - 1 ? op : '')), ...meio.map((n, i) => linha(n, i ? '' : 'soma', i && i === meio.length - 1 ? '+' : '')), linha(resultado, 'soma fim')];
    return { linhas, casas, resultado };
  },
  html(op, nums) {
    const { linhas: l, casas, resultado } = this.montar(op, nums), texto = casas ? decimal(resultado / 10 ** casas, casas) : decimal(resultado, 0);
    return `<div class="cj-armada" role="img" aria-label="Conta armada: ${esc(nums.join(` ${op} `))} = ${texto}">${l.map(x => `<div class="${x.tipo}"><i>${x.sinal}</i>${x.t.map((d, i) => `${casas && i === x.t.length - casas ? `<b class="virgula">${x.tipo === 'vai' ? '' : ','}</b>` : ''}<b>${d}</b>`).join('')}</div>`).join('')}</div>`;
  },
};

// A divisão na chave, passo a passo. linhas: [{ t, ate, tipo }], com t terminando embaixo do algarismo "ate" do dividendo.
const DivisaoNaChave = {
  montar(a, b) {
    const d = String(a), linhas = [];
    let resto = 0, q = '', escrito = '';
    for (let i = 0; i < d.length; i++) {
      const veio = q ? String(resto) + d[i] : '';
      resto = resto * 10 + Number(d[i]);
      const cabe = Math.floor(resto / b);
      if (!q && !cabe && i < d.length - 1) continue;   // ainda não coube: pega mais um algarismo
      if (veio) linhas.push({ t: escrito = veio, ate: i, tipo: '' });
      q += cabe;
      if (cabe) { linhas.push({ t: `−${cabe * b}`, ate: i, tipo: 'tira' }); resto -= cabe * b; if (i === d.length - 1) linhas.push({ t: String(resto), ate: i, tipo: 'resto' }); }
      else if (i === d.length - 1 && linhas.length) linhas.at(-1).tipo = 'resto';
    }
    return { dividendo: d, linhas, quociente: Number(q), resto, escrito };
  },
  html(a, b) {
    const { dividendo, linhas: l, quociente, resto } = this.montar(a, b), n = dividendo.length + 1;   // uma casa a mais, para o sinal de menos
    const linha = (t, ate, tipo) => `<div class="${tipo}">${Array.from({ length: n }, (_, i) => { const k = i - (ate + 2 - t.length); return `<b class="${t[k] ? 'tem' : ''}">${t[k] ?? ''}</b>`; }).join('')}</div>`;
    return `<div class="cj-armada cj-chave" role="img" aria-label="${decimal(a, 0)} dividido por ${b} é ${decimal(quociente, 0)}${resto ? `, e o resto é ${resto}` : ', sem resto'}"><div>${linha(dividendo, dividendo.length - 1, '')}${l.map(x => linha(x.t, x.ate, x.tipo)).join('')}</div><div class="cj-divisor"><b>${b}</b><b class="fim">${quociente}</b></div></div>`;
  },
};

/* ---------- os desenhos ---------- */

const PONTA_DE_SETA = id => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="context-stroke"/></marker></defs>`;
const DESENHOS_DA_AULA = {
  vet_linha: ['Duas setas para o mesmo lado, de 30 e 20 newtons, somam 50. Em sentidos opostos, sobram 10 newtons para o lado da maior.', '0 0 320 150', `${PONTA_DE_SETA('cjp1')}
    <g class="f1"><path d="M10 30h150" marker-end="url(#cjp1)"/><path d="M165 30h95" marker-end="url(#cjp1)"/></g><text x="80" y="20">30 N</text><text x="212" y="20">20 N</text><text x="292" y="35" class="forte">50 N</text>
    <g class="f1"><path d="M10 100h150" marker-end="url(#cjp1)"/></g><g class="f2"><path d="M265 100h-95" marker-end="url(#cjp1)"/></g><text x="80" y="90">30 N</text><text x="218" y="90">20 N</text><g class="f3"><path d="M10 128h50" marker-end="url(#cjp1)"/></g><text x="88" y="133" class="forte">10 N</text>`],
  vet_l: ['Uma força de 3 para a direita e outra de 4 para cima, em L. A resultante, inclinada, vale 5.', '0 0 220 190', `${PONTA_DE_SETA('cjp2')}
    <path class="fio" d="M130 160V40M40 40h90"/><path class="fio" d="M40 148h12v12"/><g class="f1"><path d="M40 160h90" marker-end="url(#cjp2)"/><path d="M40 160V40" marker-end="url(#cjp2)"/></g><g class="f3"><path d="M40 160 128 43" marker-end="url(#cjp2)"/></g>
    <text x="85" y="180">3 N</text><text x="18" y="105">4 N</text><text x="112" y="112" class="forte">5 N</text>`],
  refracao: ['Um raio de luz chega à água. Parte volta com o mesmo ângulo e parte entra na água, mais perto da normal.', '0 0 320 210', `${PONTA_DE_SETA('cjp3')}
    <rect class="agua" x="0" y="105" width="320" height="105"/><path class="fio" d="M160 10v190"/><g class="f1"><path d="M70 20 157 102" marker-end="url(#cjp3)"/></g><g class="f2"><path d="M163 102 250 20" marker-end="url(#cjp3)"/></g><g class="f3"><path d="M160 107 205 190" marker-end="url(#cjp3)"/></g>
    <text x="40" y="50">chega</text><text x="272" y="50">volta</text><text x="244" y="180" class="forte">entra</text><text x="160" y="206" class="miudinho">normal</text><text x="28" y="96" class="miudinho">ar</text><text x="28" y="126" class="miudinho">água</text>`],
  relevo: ['Perfil do relevo, da esquerda para a direita: montanha, planalto, chapada, depressão e planície até o mar.', '0 0 340 170', `
    <path class="terra" d="M0 150V95L22 42 38 66 54 34 76 88 92 82 104 86 120 80 136 88 146 90V52h44v66c10 12 22 14 36 6l12-8c14 14 34 20 102 20v14z"/><path class="agua" d="M306 136h34v14h-38z"/>
    <text x="42" y="24">montanha</text><text x="112" y="70">planalto</text><text x="168" y="44">chapada</text><text x="214" y="165">depressão</text><text x="272" y="126">planície</text><text x="324" y="166" class="miudinho">mar</text>`],
  pontos: ['No plano, do ponto 1, 2 ao ponto 4, 6: 3 para a direita e 4 para cima. A distância é 5.', '0 0 230 220', `
    <path class="fio" d="M30 10v180h190M30 160h190M30 130h190M30 100h190M30 70h190M30 40h190M60 10v180M90 10v180M120 10v180M150 10v180M180 10v180"/><path class="eixo" d="M30 8v182h192"/>
    <g class="f1"><path d="M60 130h90V10"/></g><g class="f3"><path d="M60 130 150 10"/></g><circle cx="60" cy="130" r="5"/><circle cx="150" cy="10" r="5"/>
    <text x="105" y="148">3</text><text x="163" y="75">4</text><text x="92" y="66" class="forte">5</text><text x="46" y="124">(1, 2)</text><text x="180" y="16">(4, 6)</text><text x="60" y="206" class="miudinho">1</text><text x="150" y="206" class="miudinho">4</text><text x="18" y="134" class="miudinho">2</text><text x="18" y="16" class="miudinho">6</text>`],
  estrada: ['Uma estrada com placas do quilômetro 0 ao 80. O carro sai do 20 e chega ao 70: anda 50 quilômetros para a frente.', '0 0 340 120', `${PONTA_DE_SETA('cjp4')}
    <path class="eixo" d="M15 80h310"/><path class="fio" d="M20 74v12M95 74v12M170 74v12M245 74v12M320 74v12"/><g class="f3"><path d="M95 38h184" marker-end="url(#cjp4)"/></g><circle cx="95" cy="80" r="6"/><circle cx="282.5" cy="80" r="6"/>
    <text x="188" y="24" class="forte">50 km</text><text x="95" y="64" class="miudinho">saiu</text><text x="282" y="64" class="miudinho">chegou</text><text x="20" y="106">0</text><text x="95" y="106">20</text><text x="170" y="106">40</text><text x="245" y="106">60</text><text x="282" y="106" class="forte">70</text><text x="320" y="106">80</text>`],
  lentes: ['Duas lentes. A convergente, grossa no meio, junta os raios em um ponto, o foco. A divergente, fina no meio, espalha os raios.', '0 0 340 170', `${PONTA_DE_SETA('cjp5')}
    <path class="agua" d="M62 20q18 55 0 110q-18-55 0-110z"/><path class="eixo" d="M8 75h142"/><g class="f1"><path d="M8 40h52L112 75l28 19" marker-end="url(#cjp5)"/><path d="M8 110h52l52-35 28-19" marker-end="url(#cjp5)"/></g><circle cx="112" cy="75" r="5"/>
    <path class="agua" d="M230 20h28q-16 55 0 110h-28q16-55 0-110z"/><path class="eixo" d="M184 75h148"/><g class="f2"><path d="M184 45h58l80-24" marker-end="url(#cjp5)"/><path d="M184 105h58l80 24" marker-end="url(#cjp5)"/></g>
    <text x="112" y="46" class="forte">foco</text><text x="70" y="158">convergente</text><text x="250" y="158">divergente</text>`],
  circular: ['Uma bola gira em círculo. A velocidade aponta para a frente, encostada no círculo. A força aponta para o centro.', '0 0 240 200', `${PONTA_DE_SETA('cjp6')}
    <circle class="fio" cx="110" cy="112" r="70" style="fill:none"/><g class="f1"><path d="M110 42h92" marker-end="url(#cjp6)"/></g><g class="f3"><path d="M110 42v44" marker-end="url(#cjp6)"/></g><circle cx="110" cy="42" r="8"/><circle cx="110" cy="112" r="4"/>
    <text x="168" y="30" class="forte">velocidade</text><text x="150" y="74">força</text><text x="110" y="134" class="miudinho">centro</text>`],
  circunferencia: ['Uma circunferência no plano, com centro no ponto 3, 2 e raio 2. O raio vai do centro até a borda.', '0 0 240 200', `${PONTA_DE_SETA('cjp7')}
    <path class="fio" d="M30 130h200M30 90h200M30 50h200M70 10v160M110 10v160M150 10v160M190 10v160"/><path class="eixo" d="M30 8v162h204"/><circle class="eixo" cx="150" cy="90" r="80" style="fill:none"/><g class="f3"><path d="M150 90h77" marker-end="url(#cjp7)"/></g><circle cx="150" cy="90" r="5"/>
    <text x="186" y="82" class="forte">raio</text><text x="132" y="108">(3, 2)</text><text x="150" y="188" class="miudinho">3</text><text x="18" y="95" class="miudinho">2</text>`],
};
const desenhoDaAula = id => { const [nome, caixa, dentro] = DESENHOS_DA_AULA[id] || []; return !nome ? '' : `<svg class="cj-desenho" viewBox="${caixa}" role="img" aria-label="${esc(nome)}">${dentro}</svg>`; };

/* ---------- os blocos ---------- */

const NOMES_DAS_CASAS = ['unidade', 'dezena', 'centena', 'milhar'];
const pontosDaAula = n => `<span class="cj-pontos">${'<i></i>'.repeat(n)}</span>`;
const BLOCOS_DA_AULA = {
  l: v => `<ul class="cj-lista">${v.map(x => `<li>${linhas(x)}</li>`).join('')}</ul>`,
  n: v => `<ol class="cj-passos">${v.map(x => `<li>${linhas(x)}</li>`).join('')}</ol>`,
  d: v => `<p class="recado">${icone('ideia')}<span>${linhas(v)}</span></p>`,
  q: ([cabeca, ...l]) => `<div class="cj-tabela" tabindex="0" role="group" aria-label="Tabela"><table><thead><tr>${cabeca.map(x => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${l.map(r => `<tr>${r.map((x, i) => i ? `<td>${esc(x)}</td>` : `<th scope="row">${esc(x)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`,
  c: ([op, nums]) => ContaArmada.html(op, nums),
  k: ([a, b]) => DivisaoNaChave.html(a, b),
  g: ([grupos, cada]) => `<div class="cj-grupinhos em-pe" role="img" aria-label="${grupos} linhas com ${cada} pontos: ${grupos * cada} no total">${pontosDaAula(cada).repeat(grupos)}</div>`,
  r: ([total, partes]) => `<div class="cj-grupinhos" role="img" aria-label="${total} pontos repartidos em ${partes} grupos iguais, com ${total / partes} em cada">${pontosDaAula(total / partes).repeat(partes)}</div>`,
  vp: v => `<div class="cj-casas" role="img" aria-label="${[...v].map((d, i) => `${d} vale ${Number(d) * 10 ** (v.length - 1 - i)}`).join(', ')}">${[...v].map((d, i) => { const casa = v.length - 1 - i; return `<span><b>${d}</b><small>${NOMES_DAS_CASAS[casa]}</small><em>${decimal(Number(d) * 10 ** casa, 0)}</em></span>`; }).join('')}</div>`,
  tab: () => { const n = Array.from({ length: 10 }, (_, i) => i + 1); return `<div class="cj-tabela cj-tabuada" tabindex="0" role="group" aria-label="Tabuada de 1 a 10"><table><thead><tr><th>×</th>${n.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${n.map(a => `<tr><th scope="row">${a}</th>${n.map(b => `<td class="${a === b ? 'dobro' : ''}">${a * b}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; },
  tl: v => `<ol class="cj-tempos">${v.map(([quando, x]) => `<li><b>${esc(quando)}</b><span>${esc(x)}</span></li>`).join('')}</ol>`,
  svg: desenhoDaAula,
};
const blocoDaAula = b => typeof b === 'string' ? `<p>${linhas(b)}</p>` : Object.entries(b).map(([k, v]) => BLOCOS_DA_AULA[k]?.(v) || '').join('');
const partesDaAula = a => (a.partes || []).map(p => `<section class="cj-parte"><h2>${esc(p.t)}</h2>${p.b.map(blocoDaAula).join('')}</section>`).join('');

/* ---------- os textos curtos em inglês ---------- */

const textoDaQuestao = q => q?.texto && Planos.plano.porAula[q.aula]?.textos?.find(x => x.id === q.texto) || null;
const textoCurto = x => !x ? '' : `<section class="cj-texto" lang="en"><h2>${esc(x.titulo)}</h2>${x.texto.split('\n').filter(Boolean).map(p => `<p>${esc(p)}</p>`).join('')}</section>`;
const palavrasDoTexto = x => !x?.palavras?.length ? '' : `<details class="cj-palavras"><summary>Palavras do texto${icone('abrir', 'giro')}</summary><dl>${x.palavras.map(p => { const [en, pt] = Array.isArray(p) ? p : String(p).split(/ = |: /); return `<div><dt lang="en">${esc(en)}</dt><dd>${esc(pt || '')}</dd></div>`; }).join('')}</dl></details>`;
