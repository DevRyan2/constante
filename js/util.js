/* Funções pequenas usadas no site inteiro: datas, textos e sorteios. */

const $ = (seletor, base = document) => base.querySelector(seletor);
const $$ = (seletor, base = document) => [...base.querySelectorAll(seletor)];

/* ---------- datas (sempre no horário do seu computador) ---------- */

// Date -> '2026-12-15'. Essa "chave do dia" é usada em todo o progresso.
function chaveDia(data = new Date()) {
  const m = String(data.getMonth() + 1).padStart(2, '0');
  const d = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${m}-${d}`;
}
// '2026-12-15' -> Date ao meio-dia (meio-dia evita erro com horário de verão).
function dataDaChave(chave) {
  const [a, m, d] = chave.split('-').map(Number);
  return new Date(a, m - 1, d, 12);
}
function somarDias(chave, n) {
  const data = dataDaChave(chave);
  data.setDate(data.getDate() + n);
  return chaveDia(data);
}
const diasEntre = (a, b) => Math.round((dataDaChave(b) - dataDaChave(a)) / 86400000);
// A semana começa na segunda-feira.
const inicioDaSemana = chave => somarDias(chave, -((dataDaChave(chave).getDay() + 6) % 7));

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const dataCurta = chave => { const d = dataDaChave(chave); return `${d.getDate()} ${MESES[d.getMonth()]}`; };
const dataLonga = chave => dataDaChave(chave).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
const hora = ms => new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

/* ---------- textos e números ---------- */

// Impede que um texto digitado por você vire código HTML na página.
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const limitar = (n, min, max) => Math.min(max, Math.max(min, n));
const decimal = (n, casas = 1) => Number(n).toLocaleString('pt-BR', { maximumFractionDigits: casas });
const plural = (n, um, varios) => `${decimal(n)} ${n === 1 ? um : varios}`;

// 5400 segundos -> '1h 30min'
function duracao(segundos) {
  const min = Math.round(segundos / 60);
  if (min < 60) return `${min}min`;
  return `${Math.floor(min / 60)}h${min % 60 ? ` ${min % 60}min` : ''}`;
}
// '27:33' -> 1653 segundos. Texto estranho vira 0.
function segundosDe(texto) {
  return /^\d+(:\d{1,2}){1,2}$/.test(texto || '') ? texto.split(':').reduce((t, n) => t * 60 + Number(n), 0) : 0;
}
// 95000 ms -> '01:35'
function relogio(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
// Markdown bem simples: **negrito**, *itálico*, `código`, listas com "- " e blocos ```.
function formatar(texto, { python = false } = {}) {
  return String(texto).split('```').map((parte, i) => {
    if (i % 2) {
      const codigo = parte.replace(/^\n|\n$/g, '');
      return `<pre class="codigo">${python ? realcar(codigo) : esc(codigo)}</pre>`;
    }
    const html = esc(parte.trim())
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|\s)\*([^*\s][^*\n]*)\*(?=\s|[.,])/g, '$1<em>$2</em>')
      .replace(/(?:^|\n)((?:- .+(?:\n|$))+)/g, (_, l) => `<ul>${l.trim().split('\n').map(x => `<li>${x.slice(2)}</li>`).join('')}</ul>`);
    // Separa as listas dos parágrafos, para o HTML ficar correto.
    return html.split(/(<ul>.*?<\/ul>)/s).map(p => p.startsWith('<ul>') || !p.trim() ? p : p.trim().split(/\n\n+/).map(x => `<p>${x.replace(/\n/g, '<br>')}</p>`).join('')).join('');
  }).join('');
}
// Colore o código: comentários, textos, palavras da linguagem e números.
let linguagemDoCodigo = 'python';   // muda conforme o curso aberto (campo "linguagem")
function realcar(codigo) {
  const regraJs = /(\/\/.*$|\/\*[\s\S]*?\*\/)|(`(?:\\.|[^`\\])*`|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")|\b(async|await|break|case|catch|class|const|continue|default|delete|do|else|export|extends|finally|for|function|if|import|in|instanceof|let|new|null|of|return|static|super|switch|this|throw|true|false|try|typeof|undefined|var|while|yield)\b|\b(\d[\d_.]*)\b/gm;
  const regra = linguagemDoCodigo === 'javascript' ? regraJs : /(#.*$)|('{3}[\s\S]*?'{3}|[fr]?'(?:\\.|[^'\\\n])*'|[fr]?"(?:\\.|[^"\\\n])*")|\b(and|as|break|class|continue|def|elif|else|except|finally|for|from|if|import|in|is|not|or|pass|raise|return|try|while|with|True|False|None|self)\b|\b(\d[\d_.]*)\b/gm;
  let saida = '', fim = 0;
  for (const m of codigo.matchAll(regra)) {
    const classe = m[1] ? 'com' : m[2] ? 'txt' : m[3] ? 'pal' : 'num';
    saida += esc(codigo.slice(fim, m.index)) + `<span class="py-${classe}">${esc(m[0])}</span>`;
    fim = m.index + m[0].length;
  }
  return saida + esc(codigo.slice(fim));
}

// Oferece um texto como arquivo para baixar.
function baixarTexto(texto, nome, tipo = 'application/json') {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([texto], { type: tipo }));
  link.download = nome;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

/* ---------- sorteio com semente ---------- */

// Transforma um texto em número, para servir de semente.
function semente(texto) {
  let h = 2166136261;
  for (const c of String(texto)) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return h >>> 0;
}
// A mesma semente dá sempre os mesmos números. Assim o exercício do dia não muda ao recarregar.
function sorteador(s) {
  let a = s >>> 0;
  const prox = () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min, max) => min + Math.floor(prox() * (max - min + 1));
  return {
    prox, int,
    um: lista => lista[int(0, lista.length - 1)],
    varios(lista, n) {
      const copia = [...lista];
      for (let i = copia.length - 1; i > 0; i--) { const j = int(0, i); [copia[i], copia[j]] = [copia[j], copia[i]]; }
      return copia.slice(0, n);
    },
  };
}

/* ---------- arredondamento igual ao do Python ---------- */

// Em um empate exato (ex.: 31.25 com 1 casa), o Python vai para o dígito par (31.2)
// e o JavaScript vai para cima (31.3). Os gabaritos precisam seguir o Python.
Number.prototype.fixo = function (casas) {
  const x = Math.abs(this), exato = x.toFixed(60), corte = exato.length - 60 + casas;
  const empate = /^50*$/.test(exato.slice(corte));
  let texto = x.toFixed(casas);
  if (empate) {
    const baixo = exato.slice(0, corte).replace(/\.$/, '');
    if (Number(baixo.at(-1)) % 2 === 0) texto = baixo;
  }
  return (this < 0 && Number(texto) !== 0 ? '-' : '') + texto;
};

/* ---------- fechar uma janela clicando fora dela ---------- */

// O único jeito de fechar janelas, folhas e painéis com um clique fora. Só fecha quando o
// toque ou o clique COMEÇOU e TERMINOU no fundo, fora do painel. Não fecha quando:
// - o botão foi apertado dentro da janela e solto fora (ex.: ao selecionar um texto);
// - existe um texto selecionado;
// - o ponteiro andou mais que alguns pixels (é um arrastar, não um clique);
// - o "clique" veio do teclado (Enter ou espaço em um botão).
// Esc, o X e os botões da janela continuam como estão: cada janela cuida deles.
// "painel" é o elemento visível (ou um seletor dentro do fundo); quando o fundo é o próprio
// <dialog>, o painel pode ser ele mesmo: a conta é feita pela posição na tela.
function fecharAoClicarFora(fundo, painel, fechar) {
  if (!fundo || fundo.foraLigado) return;
  fundo.foraLigado = true;
  const MAX_ANDAR = 8;
  const painelAtual = () => (typeof painel === 'string' ? fundo.querySelector(painel) : painel) || fundo;
  const estaFora = e => {
    const p = painelAtual();
    if (p !== fundo && p.contains(e.target)) return false;
    const r = p.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  const temSelecao = () => { const s = getSelection?.(); return Boolean(s && !s.isCollapsed && String(s).trim()); };
  let inicio = null;
  fundo.addEventListener('pointerdown', e => {
    inicio = e.isPrimary && e.button === 0 && estaFora(e) ? { x: e.clientX, y: e.clientY, id: e.pointerId } : null;
  });
  fundo.addEventListener('pointercancel', () => { inicio = null; });
  fundo.addEventListener('click', e => {
    const comeco = inicio;
    inicio = null;
    if (!comeco || e.detail === 0 || !estaFora(e)) return;
    if (Math.hypot(e.clientX - comeco.x, e.clientY - comeco.y) > MAX_ANDAR) return;
    if (temSelecao()) return;
    fechar(e);
  });
}

// Janelas que aparecem sozinhas (boas-vindas, "Como foi essa aula?", enfeites liberados) e que a
// pessoa fechou SEM escolher nada (Esc ou clique fora). Fica só neste navegador, fora dos seus
// dados: não vai para o backup nem para a nuvem. Serve para a janela voltar depois, no máximo
// uma vez por dia, em vez de sumir para sempre. { nome: { dia: 'AAAA-MM-DD', ...extra } }
const SemEscolha = {
  CHAVE: 'constante:sem-escolha',
  ler() { try { return JSON.parse(localStorage.getItem(this.CHAVE) || '{}') || {}; } catch { return {}; } },
  gravar(tudo) { try { localStorage.setItem(this.CHAVE, JSON.stringify(tudo)); } catch { /* sem espaço: só volta antes */ } },
  marcar(nome, extra = {}) { this.gravar({ ...this.ler(), [nome]: { ...extra, dia: chaveDia() } }); },
  pegar(nome) { return this.ler()[nome] || null; },
  hoje(nome) { return this.pegar(nome)?.dia === chaveDia(); },
  limpar(nome) { const tudo = this.ler(); if (nome in tudo) { delete tudo[nome]; this.gravar(tudo); } },
};

// Guarda onde estava o foco antes de abrir uma janela e devolve depois de fechar. Se a tela foi
// redesenhada nesse meio-tempo, procura o mesmo botão ou link na tela nova (mesmo id, ação ou endereço).
function lembrarFoco() {
  const el = document.activeElement;
  if (!el || el === document.body) return () => {};
  const atr = n => el.getAttribute(n), css = v => (window.CSS?.escape ? CSS.escape(v) : v);
  const seletor = el.id ? `#${css(el.id)}` : atr('data-acao') ? `[data-acao="${css(atr('data-acao'))}"]${atr('data-id') ? `[data-id="${css(atr('data-id'))}"]` : ''}` : atr('href') ? `a[href="${css(atr('href'))}"]` : '';
  // Um instante depois: o navegador também tenta devolver o foco ao fechar, e não pode desfazer este.
  return () => setTimeout(() => {
    if (document.activeElement && document.activeElement !== document.body) return;   // alguém já pôs o foco em outro lugar
    const alvo = el.isConnected ? el : seletor && [...document.querySelectorAll(seletor)].find(x => x.offsetParent && !x.closest('dialog'));
    alvo?.focus?.({ preventScroll: true });
  }, 0);
}
