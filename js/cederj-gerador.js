/* =====================================================================
   CEDERJ: treino infinito (cria exercícios de Matemática e Física)
   ---------------------------------------------------------------------
   Cada chamada devolve um exercício novo, com 4 alternativas e explicação:
     GeradorCederj.gerarExercicio('m01') -> { aula, enunciado, alternativas: { A, B, C, D }, correta, explicacao }
   Para repetir a mesma lista, passe um sorteador: gerarExercicio('m01', GeradorCederj.semente(42)).
   É o mesmo motor da referência do curso: não mude os sorteios, senão a mesma semente dá outra lista.
   As continhas da trilha "Matemática do zero" (z01 a z09) têm 5 níveis, de 0 (bem fácil) a 4: gerarExercicio('z04', sorteio, 2).
   A resposta é sempre calculada aqui, nunca escrita à mão.
   ===================================================================== */

const GeradorCederj = (() => {
function semente(n) {
  return () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const S = "⁰¹²³⁴⁵⁶⁷⁸⁹", SUB = "₀₁₂₃₄₅₆₇₈₉";
const sup = (n) => (n < 0 ? "⁻" : "") + String(Math.abs(n)).replace(/\d/g, (d) => S[d]);
const sub = (n) => String(n).replace(/\d/g, (d) => SUB[d]);
const nt = (n) => { const [i, d] = String(Math.abs(+n.toFixed(2))).split("."); // 1200.5 -> 1.200,5
  return (n < 0 ? "−" : "") + (i.length > 3 ? i.replace(/\B(?=(\d{3})+$)/g, ".") : i) + (d ? "," + d : ""); };
const par = (n) => (n < 0 ? `(${nt(n)})` : nt(n));
const soma = (n) => (n < 0 ? `− ${nt(-n)}` : `+ ${nt(n)}`);
const mdc = (a, b) => (b ? mdc(b, a % b) : Math.abs(a));
const fr = (a, b) => { const g = mdc(a, b); a /= g; b /= g; return b === 1 ? nt(a) : `${nt(a)}/${b}`; };

// Os erros mais comuns de quem está aprendendo: esquecer o "vai um", tirar o menor do maior em cada coluna e esquecer de deslocar.
const algarismos = (n, k = 0) => Math.floor(n / 10 ** k) % 10;
const somaSemVaiUm = (l) => { let t = 0; for (let k = 0; k < 6; k++) t += (l.reduce((s, n) => s + algarismos(n, k), 0) % 10) * 10 ** k; return t; };
const subtraiTrocado = (a, b) => { let t = 0; for (let k = 0; k < 6; k++) t += Math.abs(algarismos(a, k) - algarismos(b, k)) * 10 ** k; return t; };
const reais = (c) => `R$ ${nt(Math.floor(c / 100))},${String(c % 100).padStart(2, "0")}`; // em centavos, para não errar na vírgula

function modelos(r, nivel = 1) {
  const i = (a, b) => a + Math.floor(r() * (b - a + 1));
  const um = (l) => l[i(0, l.length - 1)];
  const nz = (a, b) => { let n; do n = i(a, b); while (n === 0); return n; };
  const doNivel = (l) => l[Math.min(nivel, l.length - 1)]();
  // Várias parcelas: a explicação junta de duas em duas, como na aula.
  const somar = (q, min, max) => { const l = Array.from({ length: q }, () => i(min, max)), t = l.reduce((s, n) => s + n, 0); let ac = l[0];
    return [`Quanto é ${l.map(nt).join(" + ")}?`, t, [somaSemVaiUm(l), t + 10, t - 10, t + 1], q === 2 ? `${max < 10 ? "Parta do maior e conte para a frente" : max < 100 ? "Some as unidades, depois as dezenas" : "Some as unidades, as dezenas e as centenas"}. ${l.map(nt).join(" + ")} = ${nt(t)}.` : `Junte um de cada vez: ${l.slice(1).map((n) => `${nt(ac)} + ${nt(n)} = ${nt(ac += n)}`).join("; ")}.`]; };
  const tirar = (a, b) => [`Quanto é ${nt(a)} − ${nt(b)}?`, a - b, [subtraiTrocado(a, b), a - b + 10, a - b - 1, a - b + 1], `Para conferir, some de volta: ${nt(a - b)} + ${nt(b)} = ${nt(a)}.`];
  const vezes = (a, b) => [`Quanto é ${a} × ${b}?`, a * b, [a * b + a, a * b - b, a + b, a * b + 1], `${a} × ${b} é ${a === 1 ? "1 vez" : `${a} vezes`} o ${b}: ${nt(a * b)}. Na ordem trocada dá o mesmo: ${b} × ${a} = ${nt(a * b)}.`];
  const armar = (a, b) => { const u = b % 10, d = b - u, t = a * b;
    return [`Quanto é ${nt(a)} × ${b}?`, t, [b > 9 ? a * u + (a * d) / 10 : t - 10, t + 10, t + a, t + 100], b > 9 ? `${nt(a)} × ${u} = ${nt(a * u)}. ${nt(a)} × ${d} = ${nt(a * d)}. Somando: ${nt(t)}.` : `Separe: ${[100, 10, 1].map((p) => (Math.floor(a / p) % 10) * p).filter(Boolean).map((p) => `${p} × ${b} = ${nt(p * b)}`).join("; ")}. Total: ${nt(t)}.`]; };
  const repartir = (d, q) => [`Quanto é ${d * q} ÷ ${d}?`, q, [q + 1, q - 1, d * q - d, q + 2], `Pergunte: ${d} vezes quanto dá ${d * q}? ${d} × ${q} = ${d * q}.`];
  const comResto = (n, d) => { const q = Math.floor(n / d), t = n % d; return [`Quanto é ${nt(n)} ÷ ${d}?`, `${nt(q)} e resto ${t}`, [`${nt(q + 1)} e resto ${t}`, `${nt(q - 1)} e resto ${t}`, `${nt(q)} e resto ${t + 1}`, `${nt(q + 10)} e resto ${t}`], `Confira: ${nt(q)} × ${d} = ${nt(q * d)}${t ? `, e ${nt(q * d)} + ${t} = ${nt(n)}` : ""}.`]; };
  const dinheiro = (c, erros, enunciado, explicacao) => [enunciado, reais(c), erros.filter((e) => e > 0).map(reais), explicacao];
  // [enunciado, resposta, erros comuns, explicação, unidade]
  return {
    z01: () => doNivel([
      () => um([() => somar(2, 1, 9), () => { const a = i(1, 6) * 10, b = i(1, 3) * 10; return [`Quanto é ${a} + ${b}?`, a + b, [a + b + 10, a + b - 10, (a + b) / 10], `${a / 10} ${a > 10 ? "dezenas" : "dezena"} mais ${b / 10} ${b > 10 ? "dezenas" : "dezena"} são ${(a + b) / 10} dezenas: ${a + b}.`]; }])(),
      () => somar(2, 11, 69), () => somar(2, 105, 899), () => somar(4, 11, 60), () => somar(7, 12, 150)]),
    z02: () => doNivel([
      () => { const a = i(5, 18); return tirar(a, i(1, Math.min(9, a - 1))); },
      () => { const a = i(40, 99); return tirar(a, i(11, a - 5)); },
      () => { const a = i(300, 999); return tirar(a, i(105, a - 20)); },
      () => { const a = i(2, 9) * 100 + i(0, 9); return tirar(a, i(25, a - 30)); },
      () => { const a = i(2, 9) * 1000 + i(0, 99); return tirar(a, i(350, a - 100)); }]),
    z03: () => doNivel([
      () => vezes(um([1, 2, 10]), i(2, 10)), () => vezes(um([2, 5, 10]), i(3, 10)), () => vezes(um([3, 4, 9]), i(2, 10)), () => vezes(i(6, 8), i(3, 9)),
      () => { const a = i(3, 9), b = i(3, 9); return [`Que número falta? ${a} × ? = ${a * b}`, b, [b + 1, b - 1, a * b - a], `${a} × ${b} = ${a * b}.`]; }]),
    z04: () => doNivel([
      () => { const b = i(2, 4), m = Math.floor(9 / b); return armar(i(1, m) * 10 + i(0, m), b); },
      () => armar(i(13, 99), i(3, 9)), () => armar(i(112, 899), i(3, 9)), () => armar(i(12, 49), i(12, 39)), () => armar(i(105, 499), i(12, 79))]),
    z05: () => doNivel([
      () => repartir(um([2, 10]), i(2, 9)), () => repartir(um([2, 3, 5, 10]), i(2, 10)), () => repartir(i(3, 6), i(3, 10)), () => repartir(i(6, 9), i(3, 10)),
      () => { const d = i(3, 9), q = i(4, 10); return [`${d * q} balas são repartidas igualmente entre ${d} crianças. Quantas balas cada uma recebe?`, q, [q + 1, q - 1, d * q - d], `${d * q} ÷ ${d} = ${q}, porque ${d} × ${q} = ${d * q}.`]; }]),
    z06: () => doNivel([
      () => { const d = i(2, 4), m = Math.floor(9 / d), q = i(1, m) * 10 + i(0, m); return [`Quanto é ${d * q} ÷ ${d}?`, q, [q + 1, q + 10, q > 11 ? q - 10 : q + 2], `Confira: ${q} × ${d} = ${d * q}.`]; },
      () => comResto(i(25, 99), i(2, 5)), () => comResto(i(125, 899), i(3, 9)), () => comResto(i(1050, 8999), i(3, 9)), () => comResto(i(150, 2400), i(11, 25))]),
    z07: () => doNivel([
      () => { const a = i(1, 9) * 100 + um([0, 50]), b = i(1, 9) * 100 + um([0, 50]); return dinheiro(a + b, [a + b + 100, a + b - 50, a + b + 50], `Quanto é ${reais(a)} + ${reais(b)}?`, `Vírgula embaixo de vírgula. O total é ${reais(a + b)}.`); },
      () => { const a = i(105, 1990), b = i(105, 1990); return dinheiro(a + b, [somaSemVaiUm([a, b]), a + b + 100, a + b + 10, a + b - 10], `Quanto é ${reais(a)} + ${reais(b)}?`, `Vírgula embaixo de vírgula. O total é ${reais(a + b)}.`); },
      () => { const n = um([10, 20, 50]) * 100, p = i(115, n - 105); return dinheiro(n - p, [n - p + 100, n - p + 10, n - p - 10], `Uma compra custa ${reais(p)}. Você paga com ${reais(n)}. Quanto recebe de troco?`, `${reais(n)} − ${reais(p)} = ${reais(n - p)}.`); },
      () => { const p = i(115, 990), q = i(3, 9); return dinheiro(p * q, [p * q + 100, p * q - 100, p + q * 100], `Um item custa ${reais(p)}. Quanto custam ${q} iguais?`, `Multiplique sem a vírgula, ${p} × ${q} = ${nt(p * q)}, e devolva 2 casas: ${reais(p * q)}.`); },
      () => { const q = i(3, 9), p = i(115, 990); return dinheiro(p, [p + 100, p + 10, p * 10], `${q} pessoas dividem igualmente uma conta de ${reais(p * q)}. Quanto cada uma paga?`, `${reais(p * q)} ÷ ${q} = ${reais(p)}. Confira multiplicando de volta.`); }]),
    z08: () => { const mmc = (a, b) => (a * b) / mdc(a, b); return doNivel([
      () => { const a = i(2, 9), q = i(2, 9), t = a * q; return [`Qual destes números é múltiplo de ${a}?`, t, [t + 1, t - 1, a > 2 ? t + 2 : t + 3], `${a} × ${q} = ${t}. Os múltiplos de ${a} são os resultados da tabuada dele.`]; },
      () => { const a = i(3, 9), q = i(3, 9), t = a * q, nao = Array.from({ length: t - 2 }, (_, k) => k + 2).filter((k) => t % k); return [`Qual destes números é divisor de ${t}?`, a, [a + 1, a - 1, a + 2, a + 3, ...nao].filter((k) => k > 1 && t % k), `${t} ÷ ${a} = ${q}, sem resto.`]; },
      () => { let a, b; do { a = i(2, 10); b = i(2, 12); } while (a >= b); const m = mmc(a, b); return [`Qual é o MMC de ${a} e ${b}?`, m, [m * 2, m + a, m + b], `É o primeiro número que aparece na tabuada do ${a} e na do ${b}: ${m} ÷ ${a} = ${m / a} e ${m} ÷ ${b} = ${m / b}.`]; },
      () => { const g = i(2, 9); let p, q; do { p = i(2, 7); q = i(2, 7); } while (p === q || mdc(p, q) > 1); return [`Qual é o MDC de ${g * p} e ${g * q}?`, g, [g * p * q, g + 1, g > 2 ? 1 : 3, g * 2], `É o maior número que divide os dois sem resto: ${g * p} ÷ ${g} = ${p} e ${g * q} ÷ ${g} = ${q}.`]; },
      () => { let a, b; do { a = i(4, 15); b = i(6, 20); } while (a >= b || b % a === 0); const m = mmc(a, b); return [`Um ônibus passa a cada ${a} minutos e outro a cada ${b} minutos. Passaram juntos agora. Daqui a quantos minutos passam juntos de novo?`, m, [a + b, m * 2, m + a], `É o MMC de ${a} e ${b}: ${m}.`]; }]); },
    z09: () => doNivel([
      () => um([() => { const a = i(3, 9), b = i(2, 9); return [`Você tem ${a} figurinhas e ganha ${b}. Com quantas fica?`, a + b, [a, a * b, a + b + 1, a + b - 2], `Ganhar é juntar: ${a} + ${b} = ${a + b}.`]; },
        () => { const a = i(9, 18), b = i(2, 8); return [`Havia ${a} pães e ${b} foram comidos. Quantos sobraram?`, a - b, [a + b, a - b + 1, b], `Sobrar é tirar: ${a} − ${b} = ${a - b}.`]; }])(),
      () => um([() => { const a = i(4, 9), b = i(3, 9); return [`Uma caixa tem ${b} ovos. Quantos ovos há em ${a} caixas iguais?`, a * b, [a + b, a * b + b, a * b - a], `Grupos iguais pedem vezes: ${a} × ${b} = ${a * b}.`]; },
        () => { const d = i(3, 8), q = i(4, 9); return [`${d * q} alunos formam equipes de ${d}. Quantas equipes dá para formar?`, q, [d * q - d, q + 1, d], `Quantas vezes ${d} cabe em ${d * q}: ${d * q} ÷ ${d} = ${q}.`]; }])(),
      () => { const a = i(12, 60), b = i(12, 60), c = i(5, 20); return [`Um ônibus sai com ${a} passageiros. No ponto, sobem ${b} e descem ${c}. Quantos ficam?`, a + b - c, [a + b + c, a + b, a - b + c > 0 ? a - b + c : a + c], `Subir soma, descer tira: ${a} + ${b} − ${c} = ${a + b - c}.`]; },
      () => { const q = i(3, 9), p = i(4, 15), n = Math.ceil((q * p + 1) / 50) * 50; return [`Você compra ${q} cadernos de R$ ${p} cada e paga com R$ ${n}. Quanto recebe de troco?`, n - q * p, [q * p, n - p, n - q - p, n + q * p], `Primeiro o total: ${q} × ${p} = ${q * p}. Depois o troco: ${n} − ${q * p} = ${n - q * p}.`, "R$"]; },
      () => { const d = i(3, 9), q = i(12, 45), g = i(10, 90); return [`Uma turma juntou R$ ${nt(d * q + g)}, gastou R$ ${g} e dividiu o resto igualmente entre ${d} pessoas. Quanto cada uma recebeu?`, q, [q + 1, d * q, q + d, q + 10], `Primeiro tire o gasto: ${nt(d * q + g)} − ${g} = ${nt(d * q)}. Depois divida: ${nt(d * q)} ÷ ${d} = ${q}.`, "R$"]; }]),
    m01: () => um([
      () => { const a = nz(-12, 12), b = nz(-12, 12); return [`Quanto é ${nt(a)} ${soma(b)}?`, a + b, [a - b, -(a + b), b - a], `Junte ganhos e dívidas: ${nt(a)} ${soma(b)} = ${nt(a + b)}.`]; },
      () => { const a = nz(-9, 9), b = nz(-9, -2); return [`Quanto é ${nt(a)} − ${par(b)}?`, a - b, [a + b, b - a, -(a + b)], `Menos com menos vira mais: ${nt(a)} + ${nt(-b)} = ${nt(a - b)}.`]; },
      () => { const a = nz(-9, 9), b = nz(-9, 9); return [`Quanto é ${par(a)} × ${par(b)}?`, a * b, [-a * b, a + b, a - b], `${a * b > 0 ? "Sinais iguais dão positivo" : "Sinais diferentes dão negativo"}: ${nt(a * b)}.`]; },
      () => { const b = nz(-9, 9), q = nz(-9, 9); return [`Quanto é ${par(b * q)} ÷ ${par(b)}?`, q, [-q, b * q - b, b], `${q > 0 ? "Sinais iguais dão positivo" : "Sinais diferentes dão negativo"}: ${nt(q)}.`]; },
      () => { const a = i(2, 20), b = i(2, 6), c = i(2, 6); return [`Quanto é ${a} − ${b} × ${c}?`, a - b * c, [(a - b) * c, a + b * c, a - b - c], `O vezes vem antes: ${a} − ${b * c} = ${nt(a - b * c)}.`]; },
    ])(),
    m02: () => um([
      () => { const d = i(3, 12), a = i(1, d - 2), b = i(1, d - 1 - a); return [`Quanto é ${a}/${d} + ${b}/${d}?`, fr(a + b, d), [fr(a + b, 2 * d), fr(a * b, d), fr(a + b + 1, d)], `As fatias são iguais: soma só em cima. ${a + b}/${d}${fr(a + b, d) === `${a + b}/${d}` ? "" : " = " + fr(a + b, d)}.`]; },
      () => { const b = i(2, 6); let d; do d = i(2, 7); while (d === b); const a = i(1, b - 1), c = i(1, d - 1), n = a * d + c * b; return [`Quanto é ${a}/${b} + ${c}/${d}?`, fr(n, b * d), [fr(a + c, b + d), fr(a * c, b * d), fr(a + c, b * d)], `Iguale embaixo em ${b * d}: ${a * d}/${b * d} + ${c * b}/${b * d} = ${fr(n, b * d)}.`]; },
      () => { const b = i(2, 7), d = i(2, 7), a = i(1, b - 1), c = i(1, d - 1); return [`Quanto é ${a}/${b} × ${c}/${d}?`, fr(a * c, b * d), [fr(a + c, b + d), fr(a * d, b * c), fr(a * c, b + d)], `Em cima vezes em cima, embaixo vezes embaixo: ${a * c}/${b * d} = ${fr(a * c, b * d)}.`]; },
      () => { const b = i(2, 8), a = i(1, b - 1), k = i(2, 12); return [`Quanto é ${a}/${b} de ${b * k}?`, a * k, [k, a * b * k, (b - a) * k], `${b * k} ÷ ${b} = ${k}. Vezes ${a}: ${a * k}.`]; },
    ])(),
    m03: () => um([
      () => { const a = i(2, 9), x = nz(-9, 12), b = nz(-15, 15), c = a * x + b; return [`Se ${a}x ${soma(b)} = ${nt(c)}, quanto vale x?`, x, [-x, c - b, x + 1], `${a}x = ${nt(c)} ${soma(-b)} = ${nt(c - b)}. Divida por ${a}: x = ${nt(x)}.`]; },
      () => { const c = i(1, 5), d = i(1, 5), a = c + d, x = nz(-8, 10), b = nz(-12, 12), e = d * x + b, cc = c === 1 ? "" : c; return [`Se ${a}x ${soma(b)} = ${cc}x ${e === 0 ? "+ 0" : soma(e)}, quanto vale x?`, x, [-x, x + d, x - 1], `Junte os x: ${d === 1 ? "" : d}x = ${nt(e - b)}. Então x = ${nt(x)}.`]; },
      () => { const a = i(2, 8), x = nz(-6, 10), b = nz(-6, 6); return [`Se ${a}(x ${soma(b)}) = ${nt(a * (x + b))}, quanto vale x?`, x, [x + b, -x, x + 2 * b], `Divida por ${a}: x ${soma(b)} = ${nt(x + b)}. Então x = ${nt(x)}.`]; },
    ])(),
    m04: () => um([
      () => { const p = um([5, 10, 15, 20, 25, 30, 40, 50, 75]), v = i(2, 30) * 20; return [`Quanto é ${p}% de ${nt(v)}?`, (v * p) / 100, [v - (v * p) / 100, (v * p) / 1000, v / p], `${nt(v)} × ${nt(p / 100)} = ${nt((v * p) / 100)}.`]; },
      () => { const p = um([5, 10, 15, 20, 25, 30, 40]), v = i(2, 25) * 20; return [`Um produto de R$ ${nt(v)} está com ${p}% de desconto. Quanto você paga?`, (v * (100 - p)) / 100, [(v * p) / 100, v - p, (v * (100 + p)) / 100], `Paga ${100 - p}%: ${nt(v)} × ${nt((100 - p) / 100)} = ${nt((v * (100 - p)) / 100)}.`, "R$"]; },
      () => { const u = i(2, 15), a = i(2, 9); let b; do b = i(2, 12); while (b === a); return [`Se ${a} canetas custam R$ ${nt(a * u)}, quanto custam ${b}?`, b * u, [a * u + b, a * b, b * u + u], `Cada uma custa ${u}. ${b} × ${u} = ${nt(b * u)}.`, "R$"]; },
      () => { const d = i(2, 12), m = um([2, 3, 4, 6]), n = um([2, 3, 4, 6].filter((k) => k !== m && (m * d * 12) % k === 0)), t = d * n; return [`${m} pessoas fazem um serviço em ${t} dias. Em quantos dias ${n} pessoas fazem o mesmo serviço?`, m * d, [(t * n) / m, t + n - m, t], `É inversa: ${m} × ${t} ÷ ${n} = ${m * d}.`]; },
    ])(),
    m05: () => um([
      () => { const b = i(2, 5), e = i(2, b < 4 ? 5 : 3); return [`Quanto é ${b}${sup(e)}?`, b ** e, [b * e, b + e, e ** b], `${Array(e).fill(b).join(" × ")} = ${b ** e}.`]; },
      () => { const n = i(4, 15); return [`Quanto é √${n * n}?`, n, [(n * n) / 2, n + 1, n - 1], `${n} × ${n} = ${n * n}.`]; },
      () => { const b = i(2, 7), m = i(2, 6), n = i(2, 6); return [`${b}${sup(m)} × ${b}${sup(n)} é igual a:`, `${b}${sup(m + n)}`, [`${b}${sup(m * n)}`, `${b * b}${sup(m + n)}`, `${2 * b}${sup(m + n)}`, `${b}${sup(m + n + 1)}`], `Mesma base multiplicando: ${m} + ${n} = ${m + n}.`]; },
      () => { const b = i(2, 5), e = i(1, 3); return [`Quanto é ${b}${sup(-e)}?`, `1/${b ** e}`, [nt(-(b ** e)), nt(-b * e), `1/${b * e + 1}`, `−1/${b ** e}`], `Expoente negativo vira fração: 1/${b}${sup(e)} = 1/${b ** e}.`]; },
    ])(),
    m07: () => { let p, q; do { p = nz(-8, 8); q = nz(-8, 8); } while (p >= q || p === -q); const s = p + q, c = p * q; const t = (n, x) => `${n < 0 ? "−" : "+"} ${Math.abs(n) === 1 && x ? "" : Math.abs(n)}${x}`;
      return [`Quais as raízes de x² ${t(-s, "x")} ${t(c, "")} = 0?`, `${nt(p)} e ${nt(q)}`, [`${nt(-q)} e ${nt(-p)}`, `${nt(p)} e ${nt(-q)}`, `${nt(-p)} e ${nt(q)}`], `Soma ${nt(s)} e produto ${nt(c)}: ${nt(p)} e ${nt(q)}.`]; },
    m08: () => um([
      () => { const a = nz(-6, 6), b = nz(-9, 9), x = nz(-5, 6), y = a * x + b, ax = a === 1 ? "" : a === -1 ? "−" : nt(a); return [`Se f(x) = ${ax}x ${soma(b)}, quanto é f(${nt(x)})?`, y, [a + x + b, a * x - b, -y], `${par(a)} × ${par(x)} ${soma(b)} = ${nt(y)}.`]; },
      () => { const m = nz(-5, 5), k = nz(-9, 9), b = -2 * m, c = m * m + k; return [`Qual o menor valor de f(x) = x² ${soma(b)}x${c === 0 ? "" : " " + soma(c)}?`, k, [m, c, -k], `O vértice está em x = ${nt(m)}, e f(${nt(m)}) = ${nt(k)}.`]; },
    ])(),
    m09: () => um([
      () => { const b = i(2, 5), e = i(2, b === 2 ? 7 : 4), k = nz(-3, 3); return [`Se ${b} elevado a (x ${soma(k)}) é igual a ${nt(b ** e)}, quanto vale x?`, e - k, [e, e + k, b ** e / b], `${nt(b ** e)} = ${b}${sup(e)}. Então x ${soma(k)} = ${e} e x = ${nt(e - k)}.`]; },
      () => { const b = i(2, 5), e = i(1, 3); return [`Se ${b}ˣ = 1/${b ** e}, quanto vale x?`, -e, [e, -e - 1, b], `1/${b ** e} = ${b}${sup(-e)}.`]; },
      () => { const n = i(2, 9) * 10, t = i(2, 6); return [`Uma colônia de ${n} bactérias dobra a cada hora. Quantas serão em ${t} horas?`, n * 2 ** t, [n * 2 * t, n + 2 ** t, n * 2 ** (t - 1)], `${n} × 2${sup(t)} = ${nt(n * 2 ** t)}.`]; },
    ])(),
    m10: () => um([
      () => { const b = i(2, 6), e = i(2, b === 2 ? 7 : 3); return [`Quanto é log${sub(b)} ${nt(b ** e)}?`, e, [b ** e / b, e + 1, e - 1], `${b}${sup(e)} = ${nt(b ** e)}.`]; },
      () => { const b = i(2, 6), e = i(2, 3); return [`Se log${sub(b)} x = ${e}, quanto vale x?`, b ** e, [b * e, e ** b, b + e], `x = ${b}${sup(e)} = ${b ** e}.`]; },
      () => { const b = um([2, 3]), m = i(2, 4), k = um([5, 7, 10, 11]); return [`Quanto é log${sub(b)} ${b ** m * k} − log${sub(b)} ${k}?`, m, [b ** m, m + 1, b ** m * k - k], `Subtração vira divisão: log${sub(b)} ${b ** m} = ${m}.`]; },
      () => { const b = i(2, 5), e = i(1, 3); return [`Quanto é log${sub(b)} (1/${b ** e})?`, -e, [e, -b, b ** e], `1/${b ** e} = ${b}${sup(-e)}.`]; },
    ])(),
    m14: () => um([
      () => { const b = i(3, 20), h = i(2, 10) * 2; return [`Qual a área de um triângulo de base ${b} cm e altura ${h} cm?`, (b * h) / 2, [b * h, b + h, (b * h) / 4], `${b} × ${h} ÷ 2.`, "cm²"]; },
      () => { const n = i(1, 4), [a, b, c] = um([[3, 4, 5], [5, 12, 13], [8, 15, 17]]).map((k) => k * n); return [`Um triângulo retângulo tem catetos ${a} e ${b}. Quanto mede a hipotenusa?`, c, [a + b, c + 1, b - a], `${a}² + ${b}² = ${nt(c * c)}, e a raiz é ${c}.`]; },
      () => { const b = i(3, 10), B = b + 2 * i(1, 5), h = i(2, 10); return [`Um trapézio tem bases ${B} e ${b} e altura ${h}. Qual a área?`, ((B + b) * h) / 2, [(B + b) * h, B * h, B * b], `(${B} + ${b}) × ${h} ÷ 2.`]; },
      () => { const R = i(4, 10), k = i(2, R - 1); return [`Qual a área da coroa entre círculos de mesmo centro, com raios ${R} e ${k}?`, `${R * R - k * k}π`, [`${(R - k) ** 2}π`, `${R * R + k * k}π`, `${2 * (R - k)}π`, `${R * R}π`], `${R * R}π − ${k * k}π.`]; },
    ])(),
    m15: () => um([
      () => { const k = i(2, 9), h = i(2, 12); return [`Qual o volume de um cilindro de raio ${k} e altura ${h}?`, `${k * k * h}π`, [`${2 * k * h}π`, `${k * h}π`, `${k * k + h}π`, `${k * k * h * 2}π`], `π × ${k * k} × ${h}.`]; },
      () => { const k = i(2, 7), h = 3 * i(1, 5); return [`Qual o volume de um cone de raio ${k} e altura ${h}?`, `${(k * k * h) / 3}π`, [`${k * k * h}π`, `${(k * h) / 3}π`, `${(k * k * h) / 3 + k}π`], `π × ${k * k} × ${h} ÷ 3.`]; },
      () => { const l = i(2, 9), h = 3 * i(1, 5); return [`Uma pirâmide tem base quadrada de lado ${l} e altura ${h}. Qual o volume?`, (l * l * h) / 3, [l * l * h, (l * h) / 3, (l * l * h) / 2], `${l * l} × ${h} ÷ 3.`]; },
    ])(),
    f07: () => um([
      () => { const v = i(4, 12) * 10, t = i(2, 8); return [`Um carro anda ${nt(v * t)} km em ${t} horas. Qual a velocidade média?`, v, [v * t * t, v + 10, v / 2], `${nt(v * t)} ÷ ${t}.`, "km/h"]; },
      () => { const m = i(1, 10) * 5; return [`${nt(m * 3.6)} km/h equivalem a quantos m/s?`, m, [m * 3.6 * 3.6, m * 3.6, m * 2], `${nt(m * 3.6)} ÷ 3,6.`, "m/s"]; },
      () => { const v = i(2, 12), t = i(1, 6); return [`Alguém corre a ${v} m/s por ${t} min. Qual a distância?`, v * t * 60, [v * t, v * t * 6, v * 60], `${t} min = ${t * 60} s. ${v} × ${t * 60}.`, "m"]; },
    ])(),
    f08: () => um([
      () => { const a = i(2, 9), t = i(2, 9), v0 = i(0, 10); return [`Um corpo a ${v0} m/s acelera a ${a} m/s² por ${t} s. Qual a velocidade final?`, v0 + a * t, [a * t + (v0 ? 0 : a), (v0 + a) * t, v0 + a + t], `${v0} + ${a} × ${t}.`, "m/s"]; },
      () => { const t = i(1, 6); return [`Uma pedra é solta e cai por ${t} s, com g = 10 m/s². Quantos metros ela cai?`, 5 * t * t, [10 * t, 10 * t * t, 5 * t], `10 × ${t}² ÷ 2.`, "m"]; },
      () => { const a = um([2, 4, 5]), v = a * i(2, 6); return [`Um carro a ${v} m/s freia a ${a} m/s². Que distância percorre até parar?`, (v * v) / (2 * a), [v / a, (v * v) / a, v * a], `${v}² ÷ (2 × ${a}).`, "m"]; },
    ])(),
    f09: () => um([
      () => { const m = i(2, 20), a = i(2, 9); return [`Que força dá aceleração de ${a} m/s² a um corpo de ${m} kg?`, m * a, [m + a, m / a, m * a * 10], `F = ${m} × ${a}.`, "N"]; },
      () => { const m = i(2, 90); return [`Qual o peso de um corpo de ${m} kg, com g = 10 m/s²?`, m * 10, [m, m / 10, m + 10], `P = ${m} × 10.`, "N"]; },
      () => { const a = i(2, 6), m1 = i(1, 6), m2 = i(1, 6), F = a * (m1 + m2); return [`Blocos de ${m1} kg e ${m2} kg, ligados, são puxados por ${F} N sem atrito. Qual a aceleração?`, a, [F / m1, F * (m1 + m2), a + 1], `${F} ÷ (${m1} + ${m2}).`, "m/s²"]; },
    ])(),
    f11: () => um([
      () => { const F = i(2, 30), d = i(2, 15); return [`Qual o trabalho de uma força de ${F} N por ${d} m, no sentido do movimento?`, F * d, [F + d, F / d, F * d * 10], `${F} × ${d}.`, "J"]; },
      () => { const m = 2 * i(1, 10), v = i(2, 10); return [`Qual a energia cinética de ${m} kg a ${v} m/s?`, (m * v * v) / 2, [m * v, m * v * v, (m * v) / 2], `${m} × ${v}² ÷ 2.`, "J"]; },
      () => { const v = i(1, 5) * 10; return [`Um corpo é solto de ${nt((v * v) / 20)} m, com g = 10 m/s². Com que velocidade chega ao chão?`, v, [(v * v) / 20, v * v, v / 2], `v² = 2 × 10 × ${nt((v * v) / 20)} = ${nt(v * v)}.`, "m/s"]; },
    ])(),
    f12: () => um([
      () => { const A = i(2, 9), p = i(2, 30) * 5; return [`Uma força de ${nt(A * p)} N age sobre ${A} m². Qual a pressão?`, p, [A * A * p, A * p + A, p / 2], `${nt(A * p)} ÷ ${A}.`, "Pa"]; },
      () => { const v = i(1, 9); return [`Um corpo tem 0,00${v} m³ dentro d'água (1000 kg/m³, g = 10 m/s²). Qual o empuxo?`, v * 10, [v, v * 100, v / 10], `1000 × 0,00${v} × 10.`, "N"]; },
      () => { const p = i(6, 40), e = i(1, p - 2); return [`Um corpo pesa ${p} N no ar e, mergulhado, o dinamômetro marca ${p - e} N. Qual o empuxo?`, e, [p + p - e, p - e, p], `${p} − ${p - e}.`, "N"]; },
    ])(),
    f13: () => um([
      () => { const m = i(1, 10) * 50, dt = i(1, 9) * 5, t = i(1, 6) * 5; return [`Quantas calorias aquecem ${m} g de água de ${t} °C a ${t + dt} °C? (c = 1 cal/g°C)`, m * dt, [m * (t + dt), m + dt, m / dt], `${m} × 1 × ${dt}.`, "cal"]; },
      () => { const a = i(1, 4), b = i(1, 4), t1 = i(1, 3) * 10, k = i(1, 5), t2 = t1 + (a + b) * k; return [`Misturam-se ${a * 100} g de água a ${t1} °C com ${b * 100} g a ${t2} °C. Qual a temperatura final?`, t1 + b * k, [t1 + t2, t2 - t1, a === b ? t1 : (t1 + t2) / 2], `(${a * 100} × ${t1} + ${b * 100} × ${t2}) ÷ ${(a + b) * 100}.`, "°C"]; },
    ])(),
    f17: () => um([
      () => { const R = i(2, 20), I = i(2, 10); return [`Um resistor de ${R} Ω está ligado a ${R * I} V. Qual a corrente?`, I, [R * R * I, I + R, I / 2], `${R * I} ÷ ${R}.`, "A"]; },
      () => { const [a, b, c] = um([[6, 3, 2], [4, 4, 2], [12, 6, 4], [10, 10, 5], [20, 5, 4], [15, 10, 6], [12, 4, 3]]); return [`Resistores de ${a} Ω e ${b} Ω em paralelo equivalem a:`, c, [a + b, a * b, (a + b) / 2], `${a * b} ÷ ${a + b}.`, "Ω"]; },
      () => { const a = i(1, 8), b = i(1, 8), I = i(1, 5); return [`Resistores de ${a} Ω e ${b} Ω em série são ligados a ${(a + b) * I} V. Qual a corrente?`, I, [(a + b) * I / a, a + b, I + 1], `${(a + b) * I} ÷ ${a + b}.`, "A"]; },
      () => { const U = um([110, 220]), I = i(2, 20); return [`Um aparelho ligado em ${U} V puxa ${I} A. Qual a potência?`, U * I, [U / I, U + I, (U * I) / 2], `${U} × ${I}.`, "W"]; },
    ])(),
    f18: () => { const l = i(2, 20), f = i(2, 30); return um([
      [`Uma onda tem comprimento de ${l} m e frequência de ${f} Hz. Qual a velocidade?`, l * f, [l + f, f / l, l * f * 2], `${l} × ${f}.`, "m/s"],
      [`Uma onda de ${f} Hz viaja a ${nt(l * f)} m/s. Qual o comprimento de onda?`, l, [l * f * f, f, l + 1], `${nt(l * f)} ÷ ${f}.`, "m"]]); },
  };
}
const AULAS_COM_GERADOR = Object.keys(modelos(Math.random));

// nivel: só a trilha do zero usa. As outras aulas ignoram.
function gerarExercicio(aula, sorteio = Math.random, nivel = 0) {
  const m = modelos(sorteio, nivel)[aula];
  if (!m) throw new Error("Aula sem gerador: " + aula);
  const [enunciado, resp, erros, explicacao, un = ""] = m();
  const txt = (v) => (typeof v === "string" ? v : un === "R$" ? `R$ ${nt(v)}` : nt(v) + (un ? " " + un : ""));
  const certa = txt(resp), alts = [certa];
  for (const e of erros) { if (aula[0] === "z" && typeof e === "number" && e < 0) continue; const t = txt(e); if (alts.length < 4 && !alts.includes(t) && !/NaN|Infinity/.test(t)) alts.push(t); }
  // completa quando dois erros comuns dão o mesmo número
  for (let k = 1; alts.length < 4; k++) {
    let t;
    if (typeof resp === "number") t = txt(resp + (k % 2 ? k : -k));
    else if (/^−?\d+\/\d+$/.test(resp)) { const [a, b] = resp.replace("−", "-").split("/").map(Number); t = fr(a + k, b + (k % 2)); }
    else t = resp.replace(/\d+/, (n) => +n + k);
    if (!alts.includes(t) && !(aula[0] === "z" && /^−/.test(t))) alts.push(t);
  }
  for (let j = 3; j > 0; j--) { const k = Math.floor(sorteio() * (j + 1)); [alts[j], alts[k]] = [alts[k], alts[j]]; }
  return { aula, ...(aula[0] === "z" ? { nivel } : {}), enunciado, alternativas: Object.fromEntries(alts.map((a, j) => ["ABCD"[j], a])), correta: "ABCD"[alts.indexOf(certa)], explicacao };
}

function gerarLista(aula, quantidade, sorteio = Math.random) {
  const lista = [], vistos = new Set();
  for (let t = 0; lista.length < quantidade && t < quantidade * 20; t++) {
    const e = gerarExercicio(aula, sorteio);
    if (!vistos.has(e.enunciado)) { vistos.add(e.enunciado); lista.push(e); }
  }
  return lista;
}
return { semente, AULAS_COM_GERADOR, gerarExercicio, gerarLista };
})();
