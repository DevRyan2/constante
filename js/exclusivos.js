/* =====================================================================
   ENFEITES EXCLUSIVOS (só por presente do dono do site, 100% enfeite)
   ---------------------------------------------------------------------
   Itens com id "exclusivo-..." não se ganham estudando: o dono do site
   concede pelo banco (nuvem/conceder-exclusivo.sql), para uma conta.
   Regras de ouro:
   - NÃO mudam NADA: XP, nível, sequência, conquistas, missões, rank,
     estatísticas, retrospectiva, contadores da coleção e outros
     desbloqueios. Nenhum cálculo lê as concessões. Conceder ou usar um
     deles não dá conquista nem novidade.
   - Quem não ganhou não vê o item na lista (nem como "bloqueado").
   - As concessões ficam fora dos dados do Constante (não vão no backup
     como progresso): só numa cópia deste aparelho, em
     'constante:concessoes', marcada com a conta, para abrir sem internet.
   - O banco confere de novo ao salvar o perfil: um exclusivo sem
     concessão é tirado (nuvem/migracao-exclusivos.sql).
   - Ser dono do site e ter um exclusivo são coisas separadas: o dono
     também só vê os que concedeu para a própria conta.
   ===================================================================== */

const EXCLUSIVOS = {
  // Molduras: o desenho em decoracoes/<fam>.svg, como as outras (js/decoracoes.js). nivel 4 = Única.
  moldura: [
    { id: 'exclusivo-dono-coroa', fam: 'dono-coroa', cores: ['#FFE38A', '#9A6A06', '#C1272D', '#FFFBE8'], nome: 'Coroa do dono', nivel: 3, exclusivo: true },
    { id: 'exclusivo-dono-astro', fam: 'dono-astro', cores: ['#9FE8FF', '#2A2A7A', '#FF7AE0', '#FFFFFF'], nome: 'Astro do dono', nivel: 4, exclusivo: true },
    { id: 'exclusivo-fundador-estrela', fam: 'fundador', cores: ['#8CF5E0', '#0F6E6A', '#FFD166', '#F0FFFC'], nome: 'Estrela do fundador', nivel: 3, exclusivo: true },
  ],
  // Cores do nome (os tons são os de TONS_NOME, já conferidos nos dois temas).
  cor: [
    { id: 'exclusivo-dono-realeza', nome: 'Realeza', nivel: 4, estilo: 'efeito', efeito: 'arco', tons: ['ouro', 'laranja', 'rubi', 'rosa', 'violeta', 'ouro'], exclusivo: true },
    { id: 'exclusivo-fundador-brilho', nome: 'Brilho do fundador', nivel: 3, estilo: 'efeito', efeito: 'brilho', tons: ['celeste', 'turquesa', 'luz', 'turquesa', 'celeste'], exclusivo: true },
  ],
  tag: [
    { id: 'exclusivo-dono', nome: 'Dono', icone: 'coroa', tom: 'ouro', nivel: 4, exclusivo: true },
    { id: 'exclusivo-fundador', nome: 'Fundador', icone: 'foguete', tom: 'turquesa', nivel: 3, exclusivo: true },
  ],
};
MOLDURAS.push(...EXCLUSIVOS.moldura);

const Concessoes = {
  CHAVE: 'constante:concessoes',
  ID_OK: /^exclusivo-[a-z0-9-]{1,40}$/,
  ids: null,
  eu: () => (typeof Nuvem === 'object' && Nuvem.logado?.() ? Nuvem.usuarioId() : ''),
  // A última lista que veio do banco, só se for desta mesma conta.
  ler() {
    let g = null;
    try { g = JSON.parse(localStorage.getItem(this.CHAVE) || 'null'); } catch { /* recomeça */ }
    const eu = this.eu();
    this.ids = new Set(g && eu && g.usuario === eu && Array.isArray(g.ids) ? g.ids.filter(i => typeof i === 'string' && this.ID_OK.test(i)) : []);
  },
  tem(id) { if (!this.ids) this.ler(); return this.ids.has(id); },
  guardar() { try { localStorage.setItem(this.CHAVE, JSON.stringify({ usuario: this.eu(), ids: [...this.ids] })); } catch { /* sem espaço */ } },
  limpar() { this.ids = new Set(); try { localStorage.removeItem(this.CHAVE); } catch { /* nada */ } },
  // Pergunta ao banco (cada pessoa só lê as próprias). Sem a tabela (SQL não rodado), nenhuma; sem internet, a última desta conta.
  async atualizar() {
    if (!this.ids) this.ler();
    const antes = [...this.ids].sort().join();
    if (!this.eu()) this.ids = new Set();
    else {
      const r = await Nuvem.concessoes();
      if (r.ok) this.ids = new Set((Array.isArray(r.dados) ? r.dados : []).map(x => x?.enfeite).filter(i => typeof i === 'string' && this.ID_OK.test(i)));
      else if (Nuvem.faltaMigracao(r)) this.ids = new Set();
      else this.ler();
    }
    this.guardar();
    if ([...this.ids].sort().join() !== antes && typeof desenhar === 'function') desenhar();
  },
};
