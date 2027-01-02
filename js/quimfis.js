/* =====================================================================
   QUÍMICA E FÍSICA: BASE (registro do curso e desenhos das aulas)
   ---------------------------------------------------------------------
   O curso usa o mesmo motor e as mesmas telas do Cederj (veja Planos, em js/cederj-dados.js), com gaveta própria:
     constante:quimfis            o progresso (formato versão 2: o plano de 6 semanas)
     constante:quimfis-copia:...  as cópias feitas antes de uma mudança de formato
     constante:quimfis-andamento-2  a questão em que a pessoa parou
   Conteúdo: cursos/quimfis/. Treino infinito: js/quimfis-gerador.js.
   ===================================================================== */

/* ---------- de 4 para 6 semanas (versão 1 -> 2 da gaveta) ---------- */

// O progresso dos dias e das tarefas é guardado pela posição no plano (s02d3, s02d3t1). No plano de 6 semanas, cada um dos 28 dias antigos
// continua inteiro, com as mesmas tarefas na mesma ordem, em outro lugar; os outros 14 dias são novos. Então basta trocar o dia, um por um.
// Exercícios, cartões, vídeos, testes, aulas e treino são guardados pelo próprio id, que não mudou: não precisam de nada.
// NUNCA mude esta lista: ela lê o progresso de quem começou no plano de 4 semanas.
const QuimFisDe4Para6 = {
  dias: {
    s01d1: 's01d1', s01d2: 's01d2', s01d3: 's01d3', s01d4: 's02d1', s01d5: 's02d2', s01d6: 's02d3', s01d7: 's02d7',
    s02d1: 's03d1', s02d2: 's03d2', s02d3: 's03d3', s02d4: 's03d4', s02d5: 's03d5', s02d6: 's03d6', s02d7: 's03d7',
    s03d1: 's04d1', s03d2: 's04d2', s03d3: 's04d4', s03d4: 's04d5', s03d5: 's05d1', s03d6: 's05d2', s03d7: 's05d7',
    s04d1: 's05d3', s04d2: 's05d4', s04d3: 's06d1', s04d4: 's06d2', s04d5: 's06d3', s04d6: 's06d6', s04d7: 's06d7',
  },
  videosTrocados: ['qf_prefixos'],   // o mesmo id, com outro vídeo: "assistido" continua valendo, mas o minuto em que a pessoa parou era do vídeo antigo
  // 's01d4t2' -> 's02d1t2'. Vale também para 's01d4', 's01d4r1' (dia ruim) e 'ruim-s01d4'.
  id(id) { return String(id).replace(/^(ruim-)?(s\d\dd\d)(?=$|[tr]\d+$)/, (_, ruim = '', dia) => ruim + (this.dias[dia] || dia)); },
  mapa(o) { return Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).map(([id, x]) => [this.id(id), x])); },
  indice: id => (Number(id.slice(1, 3)) - 1) * 7 + Number(id[4]) - 1,
  virar(bruto) {
    const d = { ...bruto };
    for (const k of ['tarefas', 'dias', 'ruins', 'desfeitas']) d[k] = this.mapa(bruto[k]);
    d.config = this.datas(bruto);
    d.videos = { ...bruto.videos };
    for (const id of this.videosTrocados) if (d.videos[id] && !d.videos[id].visto) { const { player, duracao, ...resto } = d.videos[id]; d.videos[id] = resto; }
    return d;
  },
  // As datas: quem estava em dia continua em dia, e quem estava 3 dias atrasado continua 3 dias atrasado, sem dever os dias novos que ficaram para trás.
  datas({ config, dias, tarefas, desfeitas }) {
    const c = { ...config }, antigos = Object.keys(this.dias), novo = i => this.indice(this.dias[antigos[i]]), vale = (mapa, id) => mapa?.[id]?.em > (desfeitas?.[id] || 0);
    const desloc = (Array.isArray(c.desloc) ? c.desloc : []).filter(x => x?.dias > 0 && x.apartir >= 0), dataAntiga = i => somarDias(c.inicio, i + desloc.reduce((t, x) => x.apartir <= i ? t + x.dias : t, 0));
    let p = Math.min(Math.max(0, Math.floor(c.pulado) || 0), 28);   // o próximo dia a fazer no plano antigo
    while (p < 28 && vale(dias, antigos[p])) p++;
    // Onde continuar: o dia que já foi começado ou, se nenhum foi, o seguinte ao último. Nunca depois de um dia antigo que ainda falta.
    const comecou = p < 28 && Object.keys(tarefas || {}).some(id => id.startsWith(antigos[p]) && vale(tarefas, id));
    const faltam = antigos.map((_, i) => i).filter(i => i >= p && !vale(dias, antigos[i])).map(novo);
    const q = p === 28 ? 42 : Math.min(comecou || !p ? novo(p) : novo(p - 1) + 1, ...faltam);
    if (q === p) return { ...c, desloc: desloc.map(x => ({ ...x, apartir: x.apartir > p && x.apartir < 28 ? novo(x.apartir) : x.apartir })) };   // até o 3º dia, nada mudou de lugar
    c.pulado = q;
    if (DIA_OK(c.inicio)) Object.assign(c, { inicio: p === 28 ? somarDias(dataAntiga(27), -41) : somarDias(dataAntiga(p), -q), desloc: [] });
    return c;
  },
  // A questão em que a pessoa parou fica em outra gaveta, só deste aparelho. Passa uma vez para a gaveta nova.
  andamento(de, para) {
    try {
      const texto = localStorage.getItem(de); if (!texto) return;
      if (!localStorage.getItem(para)) localStorage.setItem(para, JSON.stringify(this.mapa(JSON.parse(texto))));
      localStorage.removeItem(de);
    } catch (erro) { console.error('Questão em andamento de Química e Física:', erro); }
  },
};
QuimFisDe4Para6.andamento('constante:quimfis-andamento', 'constante:quimfis-andamento-2');

Planos.novo(CursoQuimFis, { chave: 'constante:quimfis', versao: 2, gerador: GeradorQuimFis, virar: bruto => QuimFisDe4Para6.virar(bruto) }).andamento.chave = 'constante:quimfis-andamento-2';

/* ---------- os desenhos das aulas ---------- */

{
  const bola = (x, y, r, fundo, borda = 'currentColor') => `<circle cx="${x}" cy="${y}" r="${r}" style="fill:${fundo};stroke:${borda};stroke-width:2"/>`;
  const eletron = (x, y) => `<circle cx="${x}" cy="${y}" r="4.500" style="fill:var(--apoio)"/>`;
  // O contorno da tabela periódica (sem as duas fileiras de baixo), com o que cresce para cada lado.
  const tabela = (id, { lados, grande, pequeno }) => {
    const paraBaixo = lados === 'baixo-esquerda';
    return `${PONTA_DE_SETA(id)}<path class="terra" d="M50 24h15v17h15v34h150V41h75V24h15v119H50z"/>
      <g class="f3"><path d="${paraBaixo ? 'M26 32v106' : 'M26 138V32'}" marker-end="url(#${id})"/><path d="${paraBaixo ? 'M314 164H56' : 'M56 164h258'}" marker-end="url(#${id})"/></g>
      ${bola(paraBaixo ? 76 : 294, paraBaixo ? 118 : 58, 15, 'var(--apoio)')}${bola(paraBaixo ? 294 : 76, paraBaixo ? 58 : 118, 6, 'var(--apoio)')}
      <text x="${paraBaixo ? 130 : 284}" y="${paraBaixo ? 123 : 92}" class="forte">${grande}</text><text x="${paraBaixo ? 284 : 112}" y="${paraBaixo ? 84 : 123}">${pequeno}</text><text x="185" y="186" class="miudinho">cresce nos sentidos das setas</text>`;
  };
  // O diagrama de Linus Pauling: uma linha por camada, uma coluna por subnível, e uma seta para cada soma camada + subnível.
  const pauling = () => {
    const X = l => 62 + l * 76, Y = n => 52 + (n - 1) * 40, TEM = [1, 2, 3, 4, 4, 3, 2], setas = [];
    for (let soma = 1; soma <= 8; soma++) {
      const casas = [3, 2, 1, 0].map(l => [soma - l, l]).filter(([n, l]) => n >= 1 && n <= 7 && l < TEM[n - 1]); if (!casas.length) continue;
      const [n1, l1] = casas[0], [n2, l2] = casas.at(-1); setas.push(`<path d="M${X(l1) + 27} ${Y(n1) - 19}L${X(l2) - 29} ${Y(n2) + 10}" marker-end="url(#qfp1)"/>`);
    }
    return `${PONTA_DE_SETA('qfp1')}${['s', 'p', 'd', 'f'].map((s, l) => `<text x="${X(l)}" y="14" class="forte">${s}</text><text x="${X(l)}" y="28" class="miudinho">até ${4 * l + 2}</text>`).join('')}
      <g class="f2" style="opacity:.75">${setas.join('')}</g>
      <g class="qf-casas">${TEM.map((k, i) => Array.from({ length: k }, (_, l) => `<text x="${X(l)}" y="${Y(i + 1) + 5}">${i + 1}${'spdf'[l]}</text>`).join('')).join('')}</g>`;
  };
  const FORTE = 'var(--acento)', FRACO = 'var(--cartao2)', NADA = 'none';

  Object.assign(DESENHOS_DA_AULA, {
    qf_atomo: ['Um átomo de lítio. No centro, o núcleo com 3 prótons e 4 nêutrons. Em volta, 2 elétrons na primeira camada e 1 na segunda.', '0 0 340 200', `
      <circle class="fio" cx="112" cy="100" r="52" style="fill:none"/><circle class="fio" cx="112" cy="100" r="86" style="fill:none"/>
      ${[[100, 90], [122, 92], [110, 112]].map(([x, y]) => bola(x, y, 10, FORTE)).join('')}${[[112, 80], [90, 104], [128, 109], [111, 97]].map(([x, y]) => bola(x, y, 10, FRACO)).join('')}
      ${eletron(112, 48)}${eletron(112, 152)}${eletron(198, 100)}
      ${bola(232, 62, 8, FORTE)}<text x="246" y="67" style="text-anchor:start">próton (+)</text>${bola(232, 92, 8, FRACO)}<text x="246" y="97" style="text-anchor:start">nêutron</text>${eletron(232, 122)}<text x="246" y="127" style="text-anchor:start">elétron (−)</text>`],
    qf_pauling: ['Diagrama de Linus Pauling. Cada linha é uma camada, de 1 a 7. As colunas são s, até 2 elétrons, p, até 6, d, até 10, e f, até 14. As setas descem da direita para a esquerda e dão a ordem: 1s, 2s, 2p, 3s, 3p, 4s, 3d, 4p, 5s, 4d, 5p, 6s, 4f, 5d, 6p, 7s, 5f, 6d, 7p.', '0 0 330 312', pauling()],
    qf_raio: ['Tabela periódica: o raio atômico cresce para baixo e para a esquerda. Os maiores átomos estão embaixo, à esquerda.', '0 0 340 194', tabela('qfp2', { lados: 'baixo-esquerda', grande: 'maiores', pequeno: 'menores' })],
    qf_ionizacao: ['Tabela periódica: a energia de ionização cresce para cima e para a direita.', '0 0 340 194', tabela('qfp3', { lados: 'cima-direita', grande: 'maior', pequeno: 'menor' })],
    qf_eletroneg: ['Tabela periódica: a eletronegatividade cresce para cima e para a direita. O maior valor é o do flúor.', '0 0 340 194', tabela('qfp4', { lados: 'cima-direita', grande: 'flúor', pequeno: 'menor' })],
    qf_ionica: ['Ligação iônica: o sódio dá 1 elétron ao cloro. Ficam Na mais e Cl menos, que se atraem.', '0 0 340 202', `${PONTA_DE_SETA('qfp5')}
      ${bola(80, 50, 30, NADA)}${bola(250, 50, 30, NADA)}<text x="80" y="55" class="forte">Na</text><text x="250" y="55" class="forte">Cl</text>
      ${eletron(110, 50)}${[[239, 21], [261, 21], [279, 40], [279, 60], [261, 79], [239, 79], [221, 60]].map(([x, y]) => eletron(x, y)).join('')}
      <g class="f2"><path d="M122 44q45-26 92-8" marker-end="url(#qfp5)"/></g><text x="165" y="16" class="miudinho">1 elétron</text>
      ${bola(128, 146, 24, FRACO)}${bola(198, 146, 32, FRACO)}<text x="128" y="151" class="forte">Na⁺</text><text x="198" y="151" class="forte">Cl⁻</text><g class="f3"><path d="M62 146h30" marker-end="url(#qfp5)"/><path d="M272 146h-30" marker-end="url(#qfp5)"/></g><text x="165" y="194" class="miudinho">cargas opostas se atraem</text>`],
    qf_covalente: ['Ligação covalente: dois átomos de hidrogênio dividem um par de elétrons, que conta para os dois.', '0 0 340 130', `
      ${bola(135, 58, 46, NADA)}${bola(205, 58, 46, NADA)}<text x="118" y="63" class="forte">H</text><text x="222" y="63" class="forte">H</text>${eletron(170, 48)}${eletron(170, 68)}<text x="170" y="124" class="miudinho">o par é dos dois</text>`],
  });
}
