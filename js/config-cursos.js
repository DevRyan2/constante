/* =====================================================================
   EDIÇÕES DO DONO QUE VALEM PARA TODOS (tabela configuracao_curso)
   ---------------------------------------------------------------------
   Os arquivos dos cursos continuam sendo a BASE. A nuvem só ajusta por
   cima: duração, link, importância e peso de um vídeo (ou tópico).
   - Leitura pública (não precisa de conta). Escrita só do dono (o banco confere).
   - Cache neste navegador ('constante:config-cursos'): funciona sem internet.
   - Valor inválido, curso ou vídeo que não existe: ignorado.
   - Pesos: o peso do módulo não muda; os outros vídeos do módulo se ajustam,
     então cada curso continua somando 100%.
   Se a nuvem falhar, vale o cache; sem cache, os arquivos dos cursos.
   ===================================================================== */

const CHAVE_CONFIG_CURSOS = 'constante:config-cursos';

const ConfigCursos = {
  originais: new Map(),   // vídeo -> os valores do arquivo (para voltar antes de aplicar de novo)
  aplicadas: [],          // as linhas que valeram
  ignoradas: 0,

  cache() { try { const l = JSON.parse(localStorage.getItem(CHAVE_CONFIG_CURSOS) || '[]'); return Array.isArray(l) ? l : []; } catch { return []; } },
  guardarCache(lista) { try { localStorage.setItem(CHAVE_CONFIG_CURSOS, JSON.stringify(lista)); } catch { /* sem espaço */ } },

  // As mesmas regras do banco (nuvem/esquema.sql).
  valido({ curso, video, campo, valor } = {}) {
    const v = String(valor ?? '');
    if (!/^[a-z0-9-]{1,40}$/.test(curso || '') || !/^[A-Za-z0-9_.-]{1,60}$/.test(video || '') || v.length > 300) return false;
    if (campo === 'peso') return /^[0-9]{1,3}(\.[0-9]{1,6})?$/.test(v) && Number(v) <= 100;
    if (campo === 'duracao') return /^[0-9]{1,2}(:[0-5][0-9]){1,2}$/.test(v);
    if (campo === 'link') return /^https:\/\/[^\s<>"]{4,290}$/.test(v);
    if (campo === 'importancia') return ['alto', 'medio', 'minimo'].includes(v);
    return false;
  },
  idDoYoutube: link => String(link).match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/)?.[1] || '',

  // Guarda os valores do arquivo, uma vez por vídeo.
  lembrar(v) { if (!this.originais.has(v)) this.originais.set(v, { duracao: v.duracao, youtube: v.youtube, nivel: v.nivel, proporcao: v.proporcao, falta: [...(v.falta || [])] }); },
  voltarAoArquivo() {
    for (const [v, o] of this.originais) Object.assign(v, { ...o, falta: [...o.falta] });
    for (const c of Object.values(Catalogo.cursos)) calcularPesos(c);
  },

  aplicar(lista = this.cache()) {
    this.voltarAoArquivo();
    this.aplicadas = []; this.ignoradas = 0;
    const tocados = new Set(), pesos = [];
    for (const l of lista) {
      const curso = Catalogo.cursos[l?.curso], itens = curso ? curso.modulos.flatMap(m => m.conta) : [];
      const v = curso?.porId[l?.video], x = v || itens.find(i => i.id === l?.video);
      if (!this.valido(l) || !x || (l.campo !== 'peso' && !v) || (v && v.dono !== curso.id) || (v?.origem && l.campo !== 'peso')) { this.ignoradas++; continue; }   // num curso reaproveitado, só o peso é dele
      if (l.campo === 'peso') { pesos.push({ curso, x, valor: Number(l.valor) }); this.aplicadas.push(l); continue; }
      this.lembrar(v);
      if (l.campo === 'duracao') { v.duracao = l.valor; v.falta = (v.falta || []).filter(f => f !== 'duração'); }
      if (l.campo === 'link') { const id = this.idDoYoutube(l.valor); if (!id) { this.ignoradas++; continue; } v.youtube = id; v.falta = (v.falta || []).filter(f => f !== 'link e capa'); }
      if (l.campo === 'importancia') { v.nivel = l.valor; v.proporcao = PESOS_PADRAO[v.tipo]?.[l.valor] ?? v.proporcao; v.falta = (v.falta || []).filter(f => f !== 'peso'); tocados.add(curso); }
      this.aplicadas.push(l);
    }
    for (const c of Reuso.derivados()) if (tocados.has(Catalogo.cursos[c.fonte])) tocados.add(c);
    for (const c of tocados) calcularPesos(c);   // importância nova: refaz as proporções
    // Peso exato de um item: o módulo mantém o total, e os outros itens dele se ajustam.
    const porModulo = new Map();
    for (const p of pesos) {
      const m = p.curso.modulos.find(mm => mm.conta.includes(p.x));
      if (!m) continue;
      if (!porModulo.has(m)) porModulo.set(m, []);
      porModulo.get(m).push(p);
    }
    for (const [m, lista2] of porModulo) {
      const fixo = lista2.reduce((t, p) => t + p.valor, 0), outros = m.conta.filter(x => !lista2.some(p => p.x === x));
      const somaOutros = outros.reduce((t, x) => t + x.peso, 0);
      if (fixo > m.peso + 1e-9 || (!outros.length && Math.abs(fixo - m.peso) > 1e-6) || (outros.length && !somaOutros)) { this.ignoradas += lista2.length; this.aplicadas = this.aplicadas.filter(l => !lista2.some(p => p.x.id === l.video)); continue; }
      for (const p of lista2) p.x.peso = p.valor;
      const fator = outros.length ? (m.peso - fixo) / somaOutros : 1;
      for (const x of outros) x.peso *= fator;
    }
  },

  // Busca a versão nova na nuvem. Mudou? guarda, aplica e redesenha.
  async atualizar() {
    if (!Nuvem.configurada()) return;
    const r = await Nuvem.lerConfigCursos();
    if (!r.ok || !Array.isArray(r.dados)) return;   // sem nuvem: segue com o cache
    const lista = r.dados.map(({ curso, video, campo, valor }) => ({ curso, video, campo, valor }));
    if (JSON.stringify(lista) === JSON.stringify(this.cache())) return;
    this.guardarCache(lista);
    this.aplicar(lista);
    desenhar();
  },
  // O dono editou pelo lápis: grava na nuvem (o banco confere se é o dono) e aplica aqui na hora.
  async gravar(curso, video, campo, valor) {
    const linha = { curso, video, campo, valor: String(valor).trim() };
    if (!this.valido(linha)) { Interface.aviso('Valor inválido. Nada foi gravado.', 'alerta'); return { ok: false }; }
    const r = await Nuvem.gravarConfigCurso(curso, video, campo, linha.valor);
    if (!r.ok) { Interface.aviso(`Não consegui gravar na nuvem: ${r.erro || 'tente de novo'}`, 'alerta'); return r; }
    const lista = [...this.cache().filter(l => !(l.curso === curso && l.video === video && l.campo === campo)), linha];
    this.guardarCache(lista);
    this.aplicar(lista);
    Interface.aviso('Gravado na nuvem: vale para todos.', 'certo', { tempo: 3000 });
    return r;
  },
};

// O XP de um vídeo usa sempre a importância do ARQUIVO do curso: uma edição pela nuvem
// nunca muda o XP de quem já assistiu (os totais e o XP ficam iguais).
function nivelParaXp(v) {
  if (!v) return '';
  return (typeof ConfigCursos === 'object' && ConfigCursos.originais.get(v.origem || v)?.nivel) || v.nivel;
}
