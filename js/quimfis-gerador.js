/* =====================================================================
   QUÍMICA E FÍSICA: BASE: treino infinito (cria exercícios novos)
   ---------------------------------------------------------------------
   Igual ao do Cederj (js/cederj-gerador.js): cada chamada devolve um exercício com 4 alternativas e explicação.
     GeradorQuimFis.gerarExercicio('k05') -> { aula, enunciado, alternativas: { A, B, C, D }, correta, explicacao }
   A resposta é sempre calculada aqui, nunca escrita à mão. Os números andam como inteiro + casas (25, -1 é 2,5), para não errar na vírgula.
   Fora do treino, de propósito: cromo e cobre (fogem do diagrama) e os pares em que a tendência da tabela falha (B e Be, O e N...).
   ===================================================================== */

const GeradorQuimFis = (() => {
const ALTO = '⁰¹²³⁴⁵⁶⁷⁸⁹', BAIXO = '₀₁₂₃₄₅₆₇₈₉';
const sup = n => (n < 0 ? '⁻' : '') + String(Math.abs(n)).replace(/\d/g, d => ALTO[d]);
const sub = n => n === 1 ? '' : String(n).replace(/\d/g, d => BAIXO[d]);
// dec(25, -1) = '2,5'; dec(3, 4) = '30.000'. Ponto só a partir de 5 algarismos, como nas aulas.
const dec = (n, casas = 0) => {
  let t = String(n); if (casas >= 0) t += '0'.repeat(casas); else { t = t.padStart(1 - casas, '0'); t = `${t.slice(0, casas)},${t.slice(casas)}`.replace(/,?0+$/, ''); }
  const [i, d] = t.split(','); return (i.length > 4 ? i.replace(/\B(?=(\d{3})+$)/g, '.') : i) + (d ? `,${d}` : '');
};

/* ---------- o que o treino sabe de Química ---------- */

const ORDEM = '1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p 7s 5f 6d 7p'.split(' '), CABEM = { s: 2, p: 6, d: 10, f: 14 };
const distribuir = z => { const l = []; for (const s of ORDEM) { if (z <= 0) break; const n = Math.min(z, CABEM[s[1]]); l.push([s, n]); z -= n; } return l; };
const escrever = l => l.map(([s, n]) => s + sup(n)).join(' ');
const camada = l => Math.max(...l.map(([s]) => Number(s[0])));
const valencia = l => l.filter(([s]) => Number(s[0]) === camada(l)).reduce((t, [, n]) => t + n, 0);
const familia = l => { const v = valencia(l); return escrever(l) === '1s²' ? 18 : v < 3 ? v : 10 + v; };
// Z de 1 a 38, sem cromo (24) e cobre (29)
const NOMES = 'hidrogênio hélio lítio berílio boro carbono nitrogênio oxigênio flúor neônio sódio magnésio alumínio silício fósforo enxofre cloro argônio potássio cálcio escândio titânio vanádio cromo manganês ferro cobalto níquel cobre zinco gálio germânio arsênio selênio bromo criptônio rubídio estrôncio'.split(' ');
const DO_DIAGRAMA = Array.from({ length: 38 }, (_, i) => i + 1).filter(z => z !== 24 && z !== 29);
const REPRESENTATIVOS = DO_DIAGRAMA.filter(z => z > 1 && (z <= 20 || z >= 31));
// [nome, Z, número de massa de um átomo comum]
const ATOMOS = [['hélio', 2, 4], ['lítio', 3, 7], ['boro', 5, 11], ['carbono', 6, 12], ['nitrogênio', 7, 14], ['oxigênio', 8, 16], ['flúor', 9, 19], ['sódio', 11, 23], ['magnésio', 12, 24], ['alumínio', 13, 27], ['silício', 14, 28], ['fósforo', 15, 31], ['enxofre', 16, 32], ['cloro', 17, 35], ['argônio', 18, 40], ['potássio', 19, 39], ['cálcio', 20, 40], ['titânio', 22, 48], ['ferro', 26, 56], ['cobre', 29, 63], ['zinco', 30, 64], ['bromo', 35, 79], ['prata', 47, 107], ['iodo', 53, 127], ['ouro', 79, 197]];
// Cada fileira já está na ordem em que a tendência vale para todos os pares: de cima para baixo (família) ou da esquerda para a direita (período).
const per = (p, l) => l.split(' ').map(x => { const [s, f] = x.split(':'); return [s, Number(f), p]; }), fam = (f, l) => l.split(' ').map(x => { const [s, p] = x.split(':'); return [s, f, Number(p)]; });
const RAIO = [fam(1, 'Li:2 Na:3 K:4 Rb:5 Cs:6'), fam(2, 'Be:2 Mg:3 Ca:4 Sr:5 Ba:6'), fam(14, 'C:2 Si:3 Ge:4 Sn:5'), fam(15, 'N:2 P:3 As:4 Sb:5'), fam(16, 'O:2 S:3 Se:4 Te:5'), fam(17, 'F:2 Cl:3 Br:4 I:5'), per(2, 'Li:1 Be:2 B:13 C:14 N:15 O:16 F:17'), per(3, 'Na:1 Mg:2 Al:13 Si:14 P:15 S:16 Cl:17')];
const IONIZACAO = [...RAIO.slice(0, 6), fam(18, 'He:1 Ne:2 Ar:3 Kr:4 Xe:5'), per(2, 'Li:1 B:13 C:14 N:15 F:17 Ne:18'), per(3, 'Na:1 Al:13 Si:14 P:15 Cl:17 Ar:18')];
const ELETRONEG = [fam(1, 'Li:2 Na:3 K:4'), fam(2, 'Be:2 Mg:3 Ca:4 Ba:6'), fam(15, 'N:2 P:3 Sb:5'), fam(16, 'O:2 S:3 Te:5'), fam(17, 'F:2 Cl:3 Br:4 I:5'), ...RAIO.slice(6)];
// [nome, símbolo, Z, família, carga do íon]
const IONS = [['lítio', 'Li', 3, 1, 1], ['sódio', 'Na', 11, 1, 1], ['potássio', 'K', 19, 1, 1], ['rubídio', 'Rb', 37, 1, 1], ['magnésio', 'Mg', 12, 2, 2], ['cálcio', 'Ca', 20, 2, 2], ['estrôncio', 'Sr', 38, 2, 2], ['alumínio', 'Al', 13, 13, 3], ['nitrogênio', 'N', 7, 15, -3], ['fósforo', 'P', 15, 15, -3], ['oxigênio', 'O', 8, 16, -2], ['enxofre', 'S', 16, 16, -2], ['selênio', 'Se', 34, 16, -2], ['flúor', 'F', 9, 17, -1], ['cloro', 'Cl', 17, 17, -1], ['bromo', 'Br', 35, 17, -1]];
const cargaAlta = c => (Math.abs(c) === 1 ? '' : sup(Math.abs(c))) + (c > 0 ? '⁺' : '⁻'), cargaDita = c => `${Math.abs(c)}${c > 0 ? '+' : '−'}`;
const SUBSTANCIAS = [
  ...[['NaCl', 'sódio e cloro'], ['KBr', 'potássio e bromo'], ['CaCl₂', 'cálcio e cloro'], ['MgO', 'magnésio e oxigênio'], ['LiF', 'lítio e flúor'], ['K₂O', 'potássio e oxigênio'], ['CaO', 'cálcio e oxigênio'], ['MgCl₂', 'magnésio e cloro'], ['NaF', 'sódio e flúor'], ['KI', 'potássio e iodo'], ['CaF₂', 'cálcio e flúor'], ['Na₂O', 'sódio e oxigênio'], ['KCl', 'potássio e cloro'], ['NaBr', 'sódio e bromo']].map(x => [...x, 'iônica']),
  ...[['H₂O', 'hidrogênio e oxigênio'], ['CO₂', 'carbono e oxigênio'], ['NH₃', 'nitrogênio e hidrogênio'], ['CH₄', 'carbono e hidrogênio'], ['O₂', 'só oxigênio'], ['N₂', 'só nitrogênio'], ['HCl', 'hidrogênio e cloro'], ['Cl₂', 'só cloro'], ['PCl₃', 'fósforo e cloro'], ['SO₂', 'enxofre e oxigênio'], ['CO', 'carbono e oxigênio'], ['H₂S', 'hidrogênio e enxofre'], ['HF', 'hidrogênio e flúor'], ['H₂', 'só hidrogênio']].map(x => [...x, 'covalente']),
  ...[['um fio de cobre', 'só cobre'], ['uma barra de ferro', 'só ferro'], ['papel-alumínio', 'só alumínio'], ['um anel de ouro puro', 'só ouro'], ['uma peça de prata pura', 'só prata'], ['uma chapa de zinco', 'só zinco'], ['bronze', 'cobre e estanho'], ['latão', 'cobre e zinco'], ['um bloco de magnésio puro', 'só magnésio'], ['uma peça de titânio puro', 'só titânio']].map(x => [...x, 'metálica'])];
const PORQUE = { iônica: 'Metal com ametal: um dá elétrons e o outro recebe.', covalente: 'Só há ametais: os átomos dividem pares de elétrons.', metálica: 'Só há metais: os elétrons de fora circulam entre todos os átomos.' };

/* ---------- as medidas ---------- */

const GRANDEZAS = [['comprimento', 'metro', 'm', 1], ['massa', 'quilograma', 'kg', 1], ['tempo', 'segundo', 's', 1], ['corrente elétrica', 'ampere', 'A', 1], ['temperatura', 'kelvin', 'K', 1], ['quantidade de matéria', 'mol', 'mol', 1], ['intensidade luminosa', 'candela', 'cd', 1], ['área', 'metro quadrado', 'm²', 0], ['volume', 'metro cúbico', 'm³', 0], ['velocidade', 'metro por segundo', 'm/s', 0], ['força', 'newton', 'N', 0], ['energia', 'joule', 'J', 0], ['potência', 'watt', 'W', 0], ['pressão', 'pascal', 'Pa', 0], ['frequência', 'hertz', 'Hz', 0]];
const PREFIXOS = [['giga', 'G', 9], ['mega', 'M', 6], ['quilo', 'k', 3], ['centi', 'c', -2], ['mili', 'm', -3], ['micro', 'µ', -6], ['nano', 'n', -9]];
const COM_PREFIXO = [['km', 'm', 3], ['kg', 'g', 3], ['kW', 'W', 3], ['cm', 'm', -2], ['mm', 'm', -3], ['mg', 'g', -3], ['mL', 'L', -3], ['ms', 's', -3], ['mA', 'A', -3]];
const SO_POTENCIA = [['µm', 'm', -6], ['µg', 'g', -6], ['µs', 's', -6], ['nm', 'm', -9], ['ns', 's', -9], ['MW', 'W', 6], ['MHz', 'Hz', 6], ['GW', 'W', 9], ['GHz', 'Hz', 9]];
// [unidade maior, unidade menor, casas]: 1 maior = 10^casas menores
const DE_DEZ = [['km', 'm', 3], ['m', 'cm', 2], ['m', 'mm', 3], ['cm', 'mm', 1], ['kg', 'g', 3], ['g', 'mg', 3], ['t', 'kg', 3], ['L', 'mL', 3], ['m³', 'L', 3], ['m²', 'cm²', 4]];
// Duas etapas, e área e volume: o texto é o caminho. Ex.: 1 km = 1000 m, e 1 m = 100 cm.
const EM_ETAPAS = [['km', 'cm', 5, '1 km = 1000 m, e 1 m = 100 cm'], ['kg', 'mg', 6, '1 kg = 1000 g, e 1 g = 1000 mg'], ['t', 'g', 6, '1 t = 1000 kg, e 1 kg = 1000 g'], ['m³', 'mL', 6, '1 m³ = 1000 L, e 1 L = 1000 mL'], ['m³', 'cm³', 6, 'No volume, conta três vezes: 100 × 100 × 100'], ['km²', 'm²', 6, 'Na área, conta duas vezes: 1000 × 1000'], ['cm²', 'mm²', 2, 'Na área, conta duas vezes: 10 × 10'], ['m²', 'cm²', 4, 'Na área, conta duas vezes: 100 × 100']];
const DE_SESSENTA = [['h', 'min', 60], ['min', 's', 60], ['h', 's', 3600], ['dias', 'h', 24]];
const SITUACOES = [
  [(a, b) => `${a} cadernos custam ${b} reais. Quanto custam`, 'cadernos', 'reais'], [(a, b) => `${a} ingressos custam ${b} reais. Quanto custam`, 'ingressos', 'reais'],
  [(a, b) => `Um carro anda ${b} km em ${a} horas, no mesmo ritmo. Quantos km anda em`, 'horas', 'km'], [(a, b) => `Uma torneira enche ${b} L em ${a} minutos. Quantos litros enche em`, 'minutos', 'L'],
  [(a, b) => `Uma máquina faz ${b} peças em ${a} horas. Quantas peças faz em`, 'horas', 'peças'], [(a, b) => `Com ${b} g de farinha dá para fazer ${a} bolos iguais. Quantos gramas são precisos para`, 'bolos', 'g']];

/* ---------- um molde por aula: [enunciado, resposta, erros comuns, explicação] ---------- */

function moldes(r) {
  const i = (a, b) => a + Math.floor(r() * (b - a + 1)), um = l => l[i(0, l.length - 1)];
  const baralhar = l => { l = [...l]; for (let j = l.length - 1; j > 0; j--) { const k = i(0, j); [l[j], l[k]] = [l[k], l[j]]; } return l; };
  const semZero = (a, b) => { let n; do n = i(a, b); while (n % 10 === 0); return n; };   // sem zero no fim: 34, e não 30
  const ic = (n, e) => `${dec(n, -1)} × 10${sup(e)}`;
  const lugar = ([s, f, p], porFamilia) => `${s} (${porFamilia ? `período ${p}` : `família ${f}`})`;
  // Três elementos da mesma fileira: quem é o maior, ou a ordem. "cresce": o valor aumenta no sentido da fileira.
  const comparar = (fileiras, cresce, nomeDela, porque) => {
    const fileira = um(fileiras), deFamilia = fileira[0][1] === fileira[1][1], tres = baralhar(fileira.map((_, k) => k)).slice(0, 3).sort((a, b) => a - b).map(k => fileira[k]);
    const sobe = cresce(deFamilia) ? tres : [...tres].reverse(), ditos = baralhar(tres), [a, b, c] = sobe.map(x => x[0]), [o, maiorDela, menorDela] = nomeDela === 'raio atômico' ? ['o', 'o MAIOR', 'o MENOR'] : ['a', 'a MAIOR', 'a MENOR'];
    const inicio = `${deFamilia ? `Todos da família ${fileira[0][1]}` : `Todos do período ${fileira[0][2]}`}: ${lugar(ditos[0], deFamilia)}, ${lugar(ditos[1], deFamilia)} e ${lugar(ditos[2], deFamilia)}.`, explica = `${porque(deFamilia)} ${o === 'o' ? 'Do menor para o maior' : 'Da menor para a maior'}: ${a}, ${b}, ${c}.`;
    if (r() < .35) return [`${inicio} Qual é a ordem ${o === 'o' ? 'do MENOR para o MAIOR' : 'da MENOR para a MAIOR'} ${nomeDela}?`, `${a}, ${b}, ${c}`, [`${c}, ${b}, ${a}`, `${b}, ${a}, ${c}`, `${a}, ${c}, ${b}`], explica];
    const maior = r() < .5; return [`${inicio} Qual tem ${maior ? maiorDela : menorDela} ${nomeDela}?`, maior ? c : a, [b, maior ? a : c, 'Os três são iguais'], explica];
  };
  return {
    k01: () => um([
      () => { const n = semZero(11, 99), e = um([2, 3, 4, 5, -1, -2, -3, -4]); return [`Quanto é ${ic(n, e)}?`, dec(n, e - 1), [dec(n, e), dec(n, e - 2), dec(n, -e - 1)], `O expoente é ${e < 0 ? '−' : ''}${Math.abs(e)}: a vírgula anda ${plural(Math.abs(e), 'casa', 'casas')} para a ${e > 0 ? 'direita' : 'esquerda'}.`]; },
      () => { const n = semZero(11, 99), e = um([3, 4, 5, 6, -2, -3, -4, -5]); return [`Qual é a notação científica de ${dec(n, e - 1)}?`, ic(n, e), [ic(n, -e), ic(n, e + 1), ic(n, e - 1)], `A vírgula vai para depois do ${String(n)[0]} e anda ${Math.abs(e)} casas. O número é ${e > 0 ? 'grande: expoente positivo' : 'menor que 1: expoente negativo'}.`]; },
      () => { const a = i(2, 9), b = i(2, 9); return [`Quanto é 10${sup(a)} × 10${sup(b)}?`, `10${sup(a + b)}`, [`10${sup(a * b)}`, `10${sup(a + b + 1)}`, `100${sup(a + b)}`, `10${sup(a + b - 1)}`], `Para multiplicar, some os expoentes: ${a} + ${b} = ${a + b}.`]; },
      () => { const b = i(2, 6), a = b + i(1, 6); return [`Quanto é 10${sup(a)} ÷ 10${sup(b)}?`, `10${sup(a - b)}`, [`10${sup(a + b)}`, `10${sup(b - a)}`, `1${sup(a - b)}`], `Para dividir, subtraia os expoentes: ${a} − ${b} = ${a - b}.`]; }])(),
    k02: () => {
      const x = um(GRANDEZAS), outras = baralhar(GRANDEZAS.filter(y => y !== x)), doTipo = outras.filter(y => y[3] !== x[3]);
      return um([
        () => [`Qual é a unidade do SI para ${x[0]}?`, x[1], outras.slice(0, 3).map(y => y[1]), `${x[0][0].toUpperCase()}${x[0].slice(1)} se mede em ${x[1]} (${x[2]}).`],
        () => [`O que se mede em ${x[1]} (${x[2]})?`, x[0], outras.slice(0, 3).map(y => y[0]), `A unidade ${x[1]} mede ${x[0]}.`],
        () => [`Qual é o símbolo da unidade ${x[1]}?`, x[2], [...outras.slice(0, 3).map(y => y[2])], `${x[1][0].toUpperCase()}${x[1].slice(1)} se escreve ${x[2]}.`],
        () => [`Qual destas é uma unidade ${x[3] ? 'de base' : 'derivada'} do SI?`, x[1], doTipo.slice(0, 3).map(y => y[1]), x[3] ? `${x[1][0].toUpperCase()}${x[1].slice(1)} é uma das 7 unidades de base. As outras são derivadas.` : `${x[1][0].toUpperCase()}${x[1].slice(1)} é derivada: vem das unidades de base. As outras três são de base.`]])();
    },
    k03: () => um([
      () => { const [p, b, e] = um(COM_PREFIXO), n = semZero(11, 99), c = um([-1, 0]); return [`Quanto é ${dec(n, c)} ${p} em ${b}?`, `${dec(n, c + e)} ${b}`, [`${dec(n, c - e)} ${b}`, `${dec(n, c + e + 1)} ${b}`, `${dec(n, c + e - 1)} ${b}`], `Troque o prefixo pelo valor: ${dec(n, c)} × 10${sup(e)} = ${dec(n, c + e)} ${b}.`]; },
      () => { const [p, b, e] = um(COM_PREFIXO), n = semZero(11, 99), c = e > 0 ? um([1, 2]) : um([-3, -2, -1]); return [`Quanto é ${dec(n, c)} ${b} em ${p}?`, `${dec(n, c - e)} ${p}`, [`${dec(n, c + e)} ${p}`, `${dec(n, c - e + 1)} ${p}`, `${dec(n, c - e - 1)} ${p}`], `Para pôr o prefixo, divida pelo valor dele: ${dec(n, c)} ÷ ${dec(1, e)} = ${dec(n, c - e)} ${p}.`]; },
      () => { const [p, b, e] = um(SO_POTENCIA), n = i(2, 9); return [`Quanto é ${n} ${p} em ${b}?`, `${n} × 10${sup(e)} ${b}`, [-e, e > 0 ? e - 3 : e + 3, e > 0 ? e + 3 : e - 3].map(k => `${n} × 10${sup(k)} ${b}`), `O prefixo ${PREFIXOS.find(x => x[2] === e)[0]} vale 10${sup(e)}.`]; },
      () => { const x = um(PREFIXOS), o = baralhar(PREFIXOS.filter(y => y !== x)); return um([[`Quanto vale o prefixo ${x[0]} (${x[1]})?`, `10${sup(x[2])}`, o.slice(0, 3).map(y => `10${sup(y[2])}`), `O ${x[0]} vale 10${sup(x[2])}.`], [`Qual prefixo vale 10${sup(x[2])}?`, x[0], o.slice(0, 3).map(y => y[0]), `O ${x[0]} (${x[1]}) vale 10${sup(x[2])}.`]]); }])(),
    k04: () => { const [frase, coisa, un] = um(SITUACOES), cada = un === 'km' ? i(5, 11) * 10 : un === 'g' ? i(3, 9) * 50 : i(3, 15), a = i(2, 7); let b; do b = i(3, 12); while (b === a); const t = a * cada, x = b * cada;
      return [`${frase(a, t)} ${b} ${coisa}?`, `${dec(x)} ${un}`, [t + b - a, t + b, x + cada, x - cada, t * b].map(n => `${dec(n)} ${un}`), `${a} × x = ${b} × ${t} = ${dec(b * t)}. Então x = ${dec(b * t)} ÷ ${a} = ${dec(x)}. Ou: 1 vale ${cada}, e ${b} × ${cada} = ${dec(x)}.`]; },
    k05: () => um([
      () => { const [g, p, e] = um(DE_DEZ), n = semZero(11, 99), c = um([-1, 0]); return [`Quanto é ${dec(n, c)} ${g} em ${p}?`, `${dec(n, c + e)} ${p}`, [`${dec(n, c - e)} ${p}`, `${dec(n, c + e - 1)} ${p}`, `${dec(n, c + e + 1)} ${p}`], `1 ${g} = ${dec(1, e)} ${p}. Foi para uma unidade menor: multiplique.`]; },
      () => { const [g, p, e] = um(DE_DEZ), n = semZero(11, 99), c = um([1, 2]); return [`Quanto é ${dec(n, c)} ${p} em ${g}?`, `${dec(n, c - e)} ${g}`, [`${dec(n, c + e)} ${g}`, `${dec(n, c - e - 1)} ${g}`, `${dec(n, c - e + 1)} ${g}`], `1 ${g} = ${dec(1, e)} ${p}. Foi para uma unidade maior: divida.`]; },
      () => { const [g, p, e, caminho] = um(EM_ETAPAS), desce = r() < .5, n = semZero(11, 99), c = um(desce ? [-1, 0] : e > 4 ? [e - 2, e - 1] : [1, 2]), k = desce ? c + e : c - e, [de, para] = desce ? [g, p] : [p, g], d = desce ? 1 : -1;
        return [`Quanto é ${dec(n, c)} ${de} em ${para}?`, `${dec(n, k)} ${para}`, [-1, -2, 1].map(x => `${dec(n, k + x * d)} ${para}`), `${caminho}. Então 1 ${g} = ${dec(1, e)} ${p}. ${desce ? 'Foi para uma unidade menor: multiplique.' : 'Foi para uma unidade maior: divida.'}`]; },
      () => { const [g, p, v] = um(DE_SESSENTA), n = i(2, 9) * 10 + um([0, 0, 5]), m = n * v; if (v === 24 && n % 10) return [`Quanto são ${n / 5} dias em h?`, `${dec(n / 5 * 24)} h`, [`${dec(n / 5 * 60)} h`, `${dec(n / 5 * 12)} h`, `${dec(n / 5 * 24 + 24)} h`], `1 dia = 24 h. ${n / 5} × 24 = ${dec(n / 5 * 24)}.`];
        return [`Quanto são ${dec(n, -1)} ${g} em ${p}?`, `${dec(m, -1)} ${p}`, [`${dec(n * 100, -1)} ${p}`, `${dec(m * 2, -1)} ${p}`, `${dec(m + 10 * (v > 100 ? 60 : 10), -1)} ${p}`, `${dec(m + 10 * v, -1)} ${p}`], `1 ${g === 'dias' ? 'dia' : g} = ${v} ${p}. ${dec(n, -1)} × ${v} = ${dec(m, -1)}.`]; },
      () => { const k = i(1, 12), km = 18 * k, ms = 5 * k; return r() < .5 ? [`Quanto é ${km} km/h em m/s?`, `${ms} m/s`, [`${dec(km * 36, -1)} m/s`, `${km} m/s`, `${ms + 5} m/s`, `${dec(km, -1)} m/s`], `De km/h para m/s, divida por 3,6: ${km} ÷ 3,6 = ${ms}.`] : [`Quanto é ${ms} m/s em km/h?`, `${km} km/h`, [`${ms} km/h`, `${km + 18} km/h`, `${dec(ms * 10)} km/h`, `${ms * 6} km/h`], `De m/s para km/h, multiplique por 3,6: ${ms} × 3,6 = ${km}.`]; },
      () => { const c = i(5, 120), k = c + 273; return r() < .5 ? [`Quanto é ${c} °C em kelvin? Use 273.`, `${k} K`, [`${273 - c} K`, `${k + 10} K`, `${c} K`, `${k + 100} K`], `Some 273: ${c} + 273 = ${k}.`] : [`Quanto é ${k} K em °C? Use 273.`, `${c} °C`, [`${k + 273} °C`, `${c + 10} °C`, `${k} °C`, `${c + 100} °C`], `Subtraia 273: ${k} − 273 = ${c}.`]; }])(),
    k06: () => { const [n, z, a] = um(ATOMOS); return um([
      [`Um átomo de ${n} tem número atômico ${z} e número de massa ${a}. Quantos nêutrons ele tem?`, String(a - z), [z, a, a + z, a - z + 1, a - z + 2].map(String), `Nêutrons = A − Z = ${a} − ${z} = ${a - z}.`],
      [`Um átomo neutro de ${n} tem ${z} prótons e ${a - z} nêutrons. Quantos elétrons ele tem?`, String(z), [a - z, a, 2 * z, z + 1, z + 2, z + 3].map(String), `Átomo neutro: elétrons e prótons são iguais, ${z}.`],
      [`Um átomo de ${n} tem ${z} prótons e ${a - z} nêutrons. Qual é o número de massa?`, String(a), [z, a - z, a + z, a + 1, a + 2].map(String), `A = prótons + nêutrons = ${z} + ${a - z} = ${a}.`],
      [`Um átomo de ${n} tem número de massa ${a} e ${a - z} nêutrons. Qual é o número atômico?`, String(z), [a - z, a, 2 * a - z, z + 1, z + 2].map(String), `Z = A − nêutrons = ${a} − ${a - z} = ${z}.`]]); },
    k07: () => { const z = um(DO_DIAGRAMA), l = distribuir(z), t = escrever(l), [fim, n] = l.at(-1), perto = baralhar(DO_DIAGRAMA.filter(x => x !== z && Math.abs(x - z) < 5)), nome = NOMES[z - 1];
      const pulou = l.some(([s]) => s === '3d') && z <= 30 ? [escrever(distribuir(18)) + ` 3d${sup(z - 18)}`] : z === 19 || z === 20 ? [escrever(distribuir(18)) + ` 3d${sup(z - 18)}`] : [];   // esqueceu o 4s
      return um([
        () => [`Qual é a distribuição eletrônica do ${nome} (Z = ${z}), na ordem do diagrama?`, t, [...pulou, ...perto.map(x => escrever(distribuir(x)))], `Siga as diagonais até somar ${z}: ${l.map(x => x[1]).join(' + ')}${l.length > 1 ? ` = ${z}` : ''}.`],
        () => [`Em qual subnível termina a distribuição do ${nome} (Z = ${z}), na ordem do diagrama?`, fim + sup(n), [...new Set([fim + sup(n === CABEM[fim[1]] ? n - 1 : n + 1), ...perto.map(x => { const [s, m] = distribuir(x).at(-1); return s + sup(m); })])], `${t}. O último a ser preenchido é o ${fim}, com ${plural(n, 'elétron', 'elétrons')}.`],
        () => [`Um átomo neutro tem a distribuição ${t}. Qual é o número atômico dele?`, String(z), [z + 2, z > 2 ? z - 2 : z + 3, z + 1, z + 4].map(String), `Some os elétrons: ${l.map(x => x[1]).join(' + ')}${l.length > 1 ? ` = ${z}` : ''}. No átomo neutro, é o número de prótons.`]])(); },
    k08: () => { const z = um(REPRESENTATIVOS), l = distribuir(z), t = escrever(l), c = camada(l), v = valencia(l), f = familia(l), ultimo = l.at(-1)[1], explica = `A maior camada é a ${c}, com ${plural(v, 'elétron', 'elétrons')}.${z === 2 ? ' O hélio é o caso especial: a camada 1 dele está cheia, e ele fica com os gases nobres, na família 18.' : ` Período ${c}, família ${f}.`}`;
      return um([
        () => [`A distribuição é ${t}. Quantos elétrons de valência há?`, String(v), [ultimo, z, c, v + 1, v + 2, v + 3].filter(n => n !== v).map(String), explica],
        () => [`A distribuição é ${t}. Em que período está o elemento?`, String(c), [v, c + 1, c + 2, c + 3].filter(n => n !== c).map(String), explica],
        () => [`A distribuição é ${t}. Em que família está o elemento?`, String(f), [v, f < 3 ? f + 12 : f - 1, f === 18 ? 2 : f + 1, f === 16 ? 14 : 16, 13].filter(n => n !== f && n !== 0).map(String), explica],
        () => [`O elemento de Z = ${z} está em que período e família?`, `período ${c}, família ${f}`, [`período ${c}, família ${f > 10 ? f - 10 : f + 12}`, `período ${c + 1}, família ${f}`, `período ${c > 1 ? c - 1 : 3}, família ${f}`], `${t}. ${explica}`]])(); },
    k09: () => r() < .5
      ? comparar(RAIO, deFamilia => deFamilia, 'raio atômico', deFamilia => deFamilia ? 'Na família, quanto mais embaixo, mais camadas e maior o raio.' : 'No período, quanto mais à direita, mais prótons puxando e menor o raio.')
      : comparar(IONIZACAO, deFamilia => !deFamilia, 'energia de ionização', deFamilia => deFamilia ? 'Na família, quanto mais embaixo, mais longe está o elétron de fora e mais fácil ele sai.' : 'No período, quanto mais à direita, mais preso está o elétron de fora.'),
    k10: () => comparar(ELETRONEG, deFamilia => !deFamilia, 'eletronegatividade', deFamilia => deFamilia ? 'Na família, quanto mais em cima, maior a eletronegatividade.' : 'No período, quanto mais à direita, maior a eletronegatividade.'),
    k11: () => { const [n, s, z, f, c] = um(IONS), e = z - c, verbo = c > 0 ? 'perder' : 'ganhar', v = c > 0 ? c : 8 + c, q = Math.abs(c), opcoes = [-c, c > 0 ? c + 1 : c - 1, c > 0 ? c - 8 : c + 8, c === 1 || c === -1 ? 3 * c : c > 0 ? 1 : -1];
      return um([
        () => [`O ${n} (${s}) é da família ${f}. Que íon ele tende a formar?`, s + cargaAlta(c), opcoes.map(x => s + cargaAlta(x)), `Tem ${plural(v, 'elétron', 'elétrons')} de valência. O caminho mais curto é ${verbo} ${q}.`],
        () => [`O ${n} tem Z = ${z}. Quantos elétrons tem o íon ${s}${cargaAlta(c)}?`, String(e), [z, z + c, q, e + 1, e + 3].filter(x => x !== e).map(String), `${c > 0 ? 'Perdeu' : 'Ganhou'} ${q}: ${z} ${c > 0 ? '−' : '+'} ${q} = ${e}.`],
        () => [`Um íon tem ${z} prótons e ${e} elétrons. Qual é a carga dele?`, cargaDita(c), [-c, c > 0 ? c + 1 : c - 1, z, -e].map(cargaDita), `Há ${plural(q, c > 0 ? 'próton' : 'elétron', c > 0 ? 'prótons' : 'elétrons')} a mais: carga ${cargaDita(c)}.`]])(); },
    k12: () => r() < .5
      ? (() => { const [x, feito, tipo] = um(SUBSTANCIAS); return [`Que ligação mantém juntos os átomos em ${x}? (${feito})`, tipo, ['iônica', 'covalente', 'metálica', 'nenhuma'].filter(y => y !== tipo), PORQUE[tipo]]; })()
      : (() => { const a = um(IONS.filter(x => x[4] > 0)), p = a[4], b = um(IONS.filter(x => x[4] < 0 && (x[1] !== 'N' || p !== 1))), m = -b[4], g = p === m ? p : 1, na = m / g, nb = p / g, F = (x, y) => a[1] + sub(x) + b[1] + sub(y);
        return [`Qual é a fórmula do composto de ${a[1]}${cargaAlta(p)} com ${b[1]}${cargaAlta(-m)}?`, F(na, nb), [F(nb, na), F(1, 1), F(2, 1), F(1, 2), F(2, 2)], `As cargas precisam se cancelar: ${na} × (+${p}) e ${nb} × (−${m}). A soma dá zero.`]; })(),
  };
}
const AULAS_COM_GERADOR = Object.keys(moldes(Math.random));

function gerarExercicio(aula, sorteio = Math.random) {
  const molde = moldes(sorteio)[aula];
  if (!molde) throw new Error(`Aula sem gerador: ${aula}`);
  const [enunciado, certa, erros, explicacao] = molde(), alts = [...new Set([certa, ...erros])].slice(0, 4);
  for (let j = alts.length - 1; j > 0; j--) { const k = Math.floor(sorteio() * (j + 1)); [alts[j], alts[k]] = [alts[k], alts[j]]; }
  return { aula, enunciado, alternativas: Object.fromEntries(alts.map((a, j) => ['ABCD'[j], a])), correta: 'ABCD'[alts.indexOf(certa)], explicacao };
}
return { AULAS_COM_GERADOR, gerarExercicio };
})();
