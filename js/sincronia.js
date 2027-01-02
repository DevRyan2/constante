/* =====================================================================
   BACKUP NA NUVEM (opcional, liga em Ajustes > Conta)
   ---------------------------------------------------------------------
   Grava o progresso (o mesmo formato do arquivo exportado, comprimido)
   em dados_privados, sozinho, sempre que algo muda de verdade.

   QUANDO ENVIA
   - Uma mudança agenda o envio para dali a 4 s; as próximas entram na
     mesma gravação. Com mudança contínua (vídeo tocando), 1 gravação a
     cada 10 s (20 ou 30 s se o bloco for grande). O que sobrar vai no fim.
   - Parado não envia: compara uma impressão (hash) do conteúdo.
   - Também ao esconder ou fechar a aba, ao voltar a internet e ao abrir.
   - Uma fila só: nunca duas gravações ao mesmo tempo (nem em duas abas).

   QUANDO FALHA
   - Erro passageiro (rede, 429, 5xx): tenta de novo com espera crescente,
     calado. Só avisa quando as tentativas acabam, com a causa real.
     O detalhe técnico fica em "Detalhes".

   QUAL VERSÃO VALE (aparelho x nuvem)
   - O banco guarda uma "revisão" que sobe a cada gravação; o site só
     grava por cima da revisão que ele viu. Se ela mudou (outro aparelho):
       nada mudou aqui desde o último envio -> baixa;
       um lado tem tudo o que o outro tem, e mais -> vale o mais avançado;
       cada lado tem algo que falta no outro -> pergunta "Qual manter?".
   - Antes de qualquer troca, o que sai fica guardado: o do aparelho, em
     Ajustes > Cópias; o da nuvem, nas 3 versões anteriores dela
     (precisa de nuvem/migracao-perfil.sql; sem ela, fica uma cópia aqui).

   CEDERJ e QUÍMICA E FÍSICA (planos): vão no mesmo bloco, cada um com o seu nome (js/cederj-dados.js) e, como o Inglês, sempre juntam por união.
   INGLÊS (cartões): vai no mesmo bloco, no formato compacto (js/ingles-dados.js),
   pela mesma fila e com o mesmo limite. Não entra no "Qual manter?": antes de
   comparar, o Inglês da nuvem é JUNTADO ao daqui (por cartão e modo vence a
   revisão mais recente; nada é apagado; uma cópia fica antes). Se o bloco
   passar do limite do banco, o Inglês fica só neste aparelho (e no arquivo).

   Estado deste aparelho em 'constante:nuvem-sync' (fora dos dados).
   ===================================================================== */

const CHAVE_SYNC = 'constante:nuvem-sync';
const CHAVE_ANTES_DA_NUVEM = 'constante:antes-da-nuvem:';   // cópias locais de antes de trazer a da nuvem (aparecem em Ajustes > Cópias)
const LIMITE_BLOCO = 1500000;      // o mesmo do banco
const LIMITE_SAINDO = 60000;       // ao fechar a página o navegador só deixa passar 64 KB
const TRAVA_DO_BANCO = 5500;       // o banco recusa duas gravações em menos de 5 s

/* ---------- comparar dois progressos ---------- */
const Comparar = {
  // O texto do progresso em ordem fixa e sem o que muda sozinho (cronômetro e último curso aberto).
  normal(dados) {
    const ordenar = v => Array.isArray(v) ? v.map(ordenar) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => [k, ordenar(v[k])])) : v;
    const { app, pomo, ultimoCurso: u, ...resto } = dados;
    // Do Inglês, fica de fora o que é de cada aparelho (quando mudou, quando começou, a versão do deck que ele viu).
    if (resto.ingles) { const { mudouEm, criadoEm, deck, ...ingles } = resto.ingles; resto.ingles = ingles; }
    for (const { curso: { id } } of Planos.lista()) if (resto[id]) { const { mudouEm, criadoEm, ...bloco } = resto[id]; resto[id] = bloco; }
    return JSON.stringify(ordenar(resto));
  },
  // Tudo o que conta como progresso: números (quanto maior, mais avançado) e textos escritos.
  medidas(d) {
    const numeros = new Map(), textos = new Map();
    const num = (k, v) => { if (v > 0) numeros.set(k, Math.max(numeros.get(k) || 0, v)); };
    const txt = (k, v) => { const t = typeof v === 'string' ? v.trim() : ''; if (t) textos.set(k, t); };
    for (const [c, ficha] of Object.entries(d.cursos)) {
      for (const [id, v] of Object.entries(ficha.videos)) {
        num(`video:${c}:${id}`, v.visto ? 1 : 0);
        num(`assistido:${c}:${id}`, Math.round(Trechos.soma(v.player?.vistos)));
        num(`revisao:${c}:${id}`, v.rev?.feitas?.length || 0);
        num(`check:${c}:${id}`, v.check?.r ? 1 : 0);
        txt(`nota:${c}:${id}`, v.nota); txt(`resumo:${c}:${id}`, v.resumo?.texto);
      }
      for (const [id, q] of Object.entries(ficha.temas)) num(`tema:${c}:${id}`, q ? 1 : 0);
    }
    // O Inglês não entra aqui: ele é juntado antes de comparar (conferirNuvem), então nunca decide o "Qual manter?".
    // Ele entra só na impressão (hash): mudou um cartão, o bloco é enviado.
    const focos = {};   // um foco pode ter vários trechos (um por curso ou aula): vale a soma deles
    for (const s of d.sessoes) if (s.seg > 0) focos[s.id] = (focos[s.id] || 0) + s.seg;
    for (const id in focos) num(`foco:${id}`, focos[id]);
    for (const [dia, r] of Object.entries(d.dias)) {
      num(`dia:${dia}`, r.fechado ? 3 : r.descanso ? 2 : r.congelado ? 1 : 0);   // um dia estudado vale mais que um congelado
      txt(`aprendi:${dia}`, r.aprendi);
      for (const [c, l] of Object.entries(r.listas || {})) num(`lista:${dia}:${c}`, JSON.stringify(l).split('true').length - 1);
    }
    for (const id of Object.keys(d.conquistas)) num(`conquista:${id}`, 1);
    for (const [c, p] of Object.entries(d.praticas)) for (const f of p?.feitos || []) num(`pratica:${c}:${f.tipo}:${f.id}:${f.quando}`, 1);
    for (const [c, p] of Object.entries(d.praticas)) for (const [id, quando] of Object.entries(p?.desfeitos || {})) num(`desfeito:${c}:${id}`, quando);   // "Ainda não fiz" também é novidade
    for (const p of d.projetos) { num(`projeto:${p.id}`, 1); txt(`projeto:${p.id}`, p.nome); }
    for (const c of d.cartas) { num(`carta:${c.id}`, 1); txt(`carta:${c.id}`, c.texto); }
    for (const [s, x] of Object.entries(d.semanas)) txt(`semana:${s}`, x?.texto);
    for (const h of d.historico) if (h.origem !== 'aberto' && !Planos.tem(h.curso)) num(`historico:${h.id}`, 1 + (h.seg || 0));   // só abrir não é progresso, e os planos juntam por união
    for (const id of Object.keys(d.ambiente || {})) num(`ambiente:${id}`, d.ambiente[id] ? 1 : 0);
    // Caderno de erros: revisões e itens dominados só crescem.
    for (const i of d.caderno.itens) { num(`caderno:${i.chave}`, 1 + (i.n || 0) + (i.vezes || 0)); txt(`caderno-erro:${i.chave}`, i.erro); txt(`caderno-solucao:${i.chave}`, i.solucao); }
    num('caderno-revisoes', d.caderno.feitas.length);
    for (const k of Object.keys(d.caderno.dominados)) num(`caderno-dominado:${k}`, 1);
    // Missões: só o que foi cumprido conta (o sorteio de cada aparelho pode ser diferente).
    for (const [s, x] of Object.entries(d.missoes.semanas)) num(`missoes:${s}`, x.lista.filter(m => m.feita).length);
    for (const [k, x] of Object.entries(d.chefoes)) { num(`chefao:${k}`, x.vezes || 0); num(`chefao-criterios:${k}:${x.vezes || 0}`, Object.keys(x.crit || {}).length); }
    for (const m of Object.keys(d.retros.meses)) num(`retrospectiva:${m}`, 1);
    Curriculo.medidas(d.carreira, num, txt);   // js/carreira.js
    txt('porque', d.porque.texto);
    for (const k of ['gatilho', 'local', 'obstaculo', 'saida']) txt(`plano:${k}`, d.plano[k]);
    return { numeros, textos };
  },
  vazio(d) { const m = this.medidas(d); return !m.numeros.size && !m.textos.size; },
  // { a, b }: o que cada lado tem e falta no outro. Só a -> a está à frente em tudo. Os dois -> misturado.
  lados(dA, dB) {
    const A = this.medidas(dA), B = this.medidas(dB), r = { a: false, b: false };
    // O histórico guarda as 1000 linhas mais novas: o que já saiu de um lado pelo limite não conta como falta.
    const inicio = d => d.historico.length >= LIMITE_HISTORICO ? Math.min(...d.historico.map(h => h.quando)) : 0, corte = Math.max(inicio(dA), inicio(dB));
    const velhas = new Set(corte ? [...dA.historico, ...dB.historico].filter(h => h.quando < corte).map(h => `historico:${h.id}`) : []);
    for (const k of new Set([...A.numeros.keys(), ...B.numeros.keys()])) {
      if (velhas.has(k)) continue;
      const x = A.numeros.get(k) || 0, y = B.numeros.get(k) || 0;
      if (x > y) r.a = true; else if (y > x) r.b = true;
    }
    for (const k of new Set([...A.textos.keys(), ...B.textos.keys()])) {
      const x = A.textos.get(k) || '', y = B.textos.get(k) || '';
      if (x === y) continue;
      if (x.includes(y)) r.a = true; else if (y.includes(x)) r.b = true; else r.a = r.b = true;   // dois textos diferentes: cada lado tem algo
    }
    return r;
  },
};

const Sincronia = {
  // Tempos em ms (os testes encurtam).
  tempos: { ingles: 120000, espera: 4000, intervalo: 10000, preparo: 1200, tentativas: [5000, 15000, 45000, 120000], desistiu: 300000, conferir: 60000, ocupado: 20000 },
  pausado: false,      // há uma diferença esperando a pessoa decidir
  enviando: false,
  toques: 0,           // sobe a cada mudança salva
  tentativas: 0,
  esperarAte: 0,       // depois de uma falha: não tenta antes disto
  avisou: false,
  relogio: null, relogioHora: 0, preparo: null,
  pronto: null,        // o bloco já comprimido, para sair rápido quando a página fecha
  corrente: Promise.resolve(),

  ler() { try { return JSON.parse(localStorage.getItem(CHAVE_SYNC) || '{}'); } catch { return {}; } },
  gravar(mais) { try { localStorage.setItem(CHAVE_SYNC, JSON.stringify({ ...this.ler(), ...mais })); } catch { /* sem espaço */ } },
  ligado: () => Boolean(Estado.dados.config.nuvemBackup && Nuvem.logado() && !Estado.bloqueado),
  // Com o Inglês junto, a não ser que o bloco já tenha passado do limite (aí o Inglês fica só aqui).
  comIngles() { const ingles = DadosIngles.dados(); return this.semIngles || this.ler().semIngles || !(ingles.revisoes.length || Object.keys(ingles.cartoes).length) ? { ...this.comPlanos() } : { ...this.comPlanos(), ingles: Pacote.empacotar(ingles) }; },
  comPlanos: () => ({ ...Estado.dados, ...Planos.blocos() }),
  textoLocal() { return JSON.stringify({ app: 'constante', ...this.comIngles() }); },
  textoPrincipal: () => JSON.stringify({ app: 'constante', ...Estado.dados }),   // sem o Inglês: para as cópias locais
  normalLocal() { return Comparar.normal(this.comIngles()); },
  // Cartões mudam a cada poucos segundos e o bloco inteiro vai junto: durante o estudo, no máximo 1 envio a cada 2 min.
  // O fim da sessão (inglesTerminou) e esconder a aba mandam antes.
  mudouIngles() {
    this.toques++;
    if (!this.ligado()) return;
    this.gravar({ mudouEm: Date.now(), pendente: true });
    this.mostrar();
    if (this.pausado) return;
    this.agendar(Math.max(this.tempos.espera, this.tempos.ingles - (Date.now() - (this.ler().enviadoEm || 0))));
  },
  inglesTerminou() { if (this.ligado() && this.ler().pendente && !this.pausado) this.agendar(this.tempos.espera); },
  abrirDados(texto) { const d = JSON.parse(texto); delete d.app; return Estado.ajeitar(Migracao.executar(d)); },
  async impressao(t) { return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))), x => x.toString(16).padStart(2, '0')).join('').slice(0, 32); },
  hashDe(dados) { return this.impressao(Comparar.normal(dados)); },
  // Bloco grande sai com menos frequência, para poupar a internet de quem usa dados móveis.
  intervaloAgora() { const t = this.ler().tamanho || 0; return this.tempos.intervalo * (t > 300000 ? 3 : t > 100000 ? 2 : 1); },

  /* ---------- fila: uma coisa por vez, também entre abas ---------- */
  naFila(fazer) {
    const tarefa = async () => { this.enviando = true; try { return await fazer(); } finally { this.enviando = false; this.mostrar(); } };
    this.corrente = this.corrente.then(() => navigator.locks ? navigator.locks.request('constante-nuvem', tarefa) : tarefa()).catch(e => console.error('Sincronia:', e));
    return this.corrente;
  },

  /* ---------- perceber mudança e agendar ---------- */
  // Chamado por Estado.salvar.
  mudou() {
    this.toques++;
    if (!this.ligado()) return;
    this.gravar({ mudouEm: Date.now(), pendente: true });
    this.mostrar();
    if (this.pausado) return;
    clearTimeout(this.preparo);
    this.preparo = setTimeout(() => this.preparar(), this.tempos.preparo);
    this.agendar(this.tempos.espera);
  },
  // Se já há um envio marcado para antes, as mudanças novas entram nele.
  agendar(ms) {
    const agora = Date.now(), hora = Math.max(agora + ms, (this.ler().enviadoEm || 0) + this.intervaloAgora(), this.esperarAte);
    if (this.relogio && this.relogioHora <= hora) return;
    clearTimeout(this.relogio);
    this.relogioHora = hora;
    this.relogio = setTimeout(() => { this.relogio = null; if (Date.now() < this.esperarAte) this.agendar(0); else this.enviar(); }, hora - agora);   // em espera depois de uma falha: não insiste
  },
  async preparar() {
    let texto = this.textoLocal(), normal = this.normalLocal(), bloco = await Compactar.texto(texto);
    if (bloco.length > LIMITE_BLOCO && !this.semIngles && /"ingles":/.test(texto)) {   // grande demais: o Inglês fica só neste aparelho
      this.semIngles = true; this.gravar({ semIngles: true });
      texto = this.textoLocal(); normal = this.normalLocal(); bloco = await Compactar.texto(texto);
    }
    this.pronto = { normal, hash: await this.impressao(normal), bloco };
    return this.pronto;
  },

  /* ---------- enviar ---------- */
  enviar({ conferir = false } = {}) {
    if (!this.ligado() || this.pausado) return Promise.resolve();
    return this.naFila(async () => {
      if (!this.ligado() || this.pausado) return;
      const s = this.ler(), conhecida = s.uid === Nuvem.usuarioId() && s.revisao;
      if ((!conhecida || conferir) && await this.conferirNuvem() !== 'enviar') return;
      await this.gravarNaNuvem();
    });
  },
  // Botão "Tentar agora" e o "Sair": sem esperar o relógio.
  async enviarAgora() {
    clearTimeout(this.relogio); this.relogio = null;
    Object.assign(this, { tentativas: 0, esperarAte: 0, avisou: false });
    const falta = (this.ler().enviadoEm || 0) + TRAVA_DO_BANCO - Date.now();
    if (falta > 0 && this.ler().pendente) await new Promise(r => setTimeout(r, falta));
    await this.enviar({ conferir: Boolean(this.ler().erro) });
  },
  async gravarNaNuvem() {
    const s = this.ler(), eu = Nuvem.usuarioId(), toques = this.toques;
    const p = await this.preparar();
    if (s.revisao && p.hash === s.hash) { this.deuCerto({}, toques); return; }   // nada mudou de verdade
    const falta = (s.enviadoEm || 0) + TRAVA_DO_BANCO - Date.now();
    if (falta > 0) return this.agendar(falta);
    if (p.bloco.length > LIMITE_BLOCO) return this.falhou({ status: 413, erro: `o bloco tem ${Math.round(p.bloco.length / 1024)} KB` });
    this.gravar({ emVoo: p.hash });   // se a resposta se perder, reconhece depois que aquela versão é a nossa
    this.mostrar('salvando');
    const r = await Nuvem.gravarDados(p.bloco, Estado.dados.versao, s.revisao || 0);
    if (r.ok) return this.deuCerto({ uid: eu, revisao: r.dados.revisao, hash: p.hash, enviadoEm: Date.now(), tamanho: p.bloco.length, emVoo: '' }, toques);
    if (r.conflito) {
      // Outro aparelho (ou outra aba) gravou antes: compara e, se este estiver à frente, envia na próxima volta.
      if (await this.conferirNuvem() === 'enviar') this.agendar(0);
      return;
    }
    if (/espere alguns segundos/i.test(r.dados?.message || '')) return this.agendar(TRAVA_DO_BANCO);   // o limite do banco não é erro: só espera
    this.falhou(r);
  },
  deuCerto(mais, toques) {
    const sobrou = this.toques !== toques;
    this.gravar({ ...mais, pendente: sobrou, erro: null, ...(mais.revisao ? {} : { emVoo: '' }) });
    Object.assign(this, { tentativas: 0, esperarAte: 0, avisou: false });
    if (sobrou) this.agendar(this.tempos.espera);
  },

  /* ---------- falhas ---------- */
  motivoDe(r) {
    const s = r.status || 0;
    if (s === 0) return r.tipo === 'sem-conexao' ? 'Este aparelho está sem internet.' : r.tipo === 'tempo' ? 'A nuvem demorou demais para responder.' : 'O pedido não chegou à nuvem. Pode ser a rede, um bloqueador do navegador ou a nuvem fora do ar.';
    if (s === 401) return 'O seu login venceu. Entre de novo para continuar salvando na nuvem.';
    if (s === 403) return 'A nuvem não deu permissão para gravar.';
    if (s === 404) return 'A nuvem não achou a tabela dos dados. Confira se o esquema.sql foi rodado.';
    if (s === 413) return 'O seu progresso ficou grande demais para a nuvem. Use "Exportar tudo" em Ajustes.';
    if (s === 429) return 'A nuvem recebeu pedidos demais agora.';
    if (s >= 500) return 'A nuvem está com problema agora (não é a sua internet).';
    return 'A nuvem recusou a gravação.';
  },
  falhou(r) {
    const s = r.status || 0, semInternet = r.tipo === 'sem-conexao', passageiro = s === 0 || s === 408 || s === 429 || s >= 500, t = this.tempos;
    this.gravar({ pendente: true, erro: { motivo: this.motivoDe(r), http: s, detalhe: String(r.detalhe || r.dados?.message || r.erro || '').slice(0, 200), em: Date.now(), semInternet } });
    if (semInternet) { this.esperarAte = Date.now() + 30000; return this.agendar(30000); }   // o evento "online" tenta antes
    this.tentativas++;
    const espera = passageiro ? t.tentativas[this.tentativas - 1] : undefined;
    this.esperarAte = Date.now() + (espera ?? t.desistiu);
    this.agendar(0);
    if (espera === undefined && !this.avisou) { this.avisou = true; Interface.aviso(`Backup na nuvem: ${this.motivoDe(r)} O seu progresso está salvo neste aparelho.`, 'alerta', { tempo: 9000, acoes: s === 401 ? [{ texto: 'Entrar', fazer: () => { location.hash = '#/ajustes/conta'; } }] : [{ texto: 'Tentar agora', fazer: () => this.enviarAgora() }] }); }
  },

  /* ---------- comparar com a nuvem ---------- */
  // Devolve 'enviar' quando este aparelho pode gravar por cima da nuvem. Nos outros casos já resolveu (ou perguntou).
  async conferirNuvem() {
    const s = this.ler(), eu = Nuvem.usuarioId(), mesma = s.uid === eu, toques = this.toques;
    const leve = await Nuvem.lerRevisao();
    if (!leve.ok) { this.falhou(leve); return 'erro'; }
    this.conferidoEm = Date.now();
    if (!leve.dados) { this.gravar({ uid: eu, revisao: 0, hash: '' }); this.pausado = false; return 'enviar'; }   // nuvem vazia
    if (mesma && s.revisao === leve.dados.revisao) { this.pausado = false; return 'enviar'; }                       // ninguém gravou lá
    const r = await Nuvem.lerDados();
    if (!r.ok || !r.dados) { this.falhou(r.ok ? { status: 404, erro: 'sem dados' } : r); return 'erro'; }
    const nuvem = r.dados;
    let texto, la;
    try { texto = await Compactar.abrir(nuvem.conteudo); la = this.abrirDados(texto); } catch (e) { this.falhou({ status: 422, detalhe: `não abri a cópia da nuvem: ${e.message}` }); return 'erro'; }
    Modo.juntarDaNuvem(la);   // o modo: "tudo" vence, e o menu do simples junta por união (js/descoberta.js)
    Pratica.juntarDaNuvem(la);   // desafios feitos e "Ainda não fiz": união dos dois lados (js/pratica.js)
    if (la.ingles) { try { DadosIngles.mesclar(await DadosIngles.abrirQualquer(la.ingles)); } catch (e) { console.error('Inglês da nuvem:', e); } }   // o Inglês sempre junta
    for (const { curso, dados } of Planos.lista()) if (la[curso.id]) { try { dados.mesclar(la[curso.id]); } catch (e) { console.error(`${curso.sigla} da nuvem:`, e); } }   // o Cederj e o Química e Física também
    Historico.juntarDaNuvem(la);   // e as linhas dele no Histórico (js/historico.js)
    const aqui = this.comIngles(), hash = await this.hashDe(aqui), hashLa = await this.hashDe(la), remoto = { texto, nuvem, hash: hashLa };
    if (hashLa === hash) { this.gravar({ uid: eu, revisao: nuvem.revisao, hash }); this.pausado = false; return 'enviar'; }   // iguais: o envio vê que não há nada a mandar
    if (mesma && hashLa && (hashLa === s.hash || hashLa === s.emVoo)) { this.gravar({ revisao: nuvem.revisao, hash: hashLa }); this.pausado = false; return 'enviar'; }   // foi este aparelho que gravou
    const outraConta = s.uid && !mesma, parado = mesma && s.hash && hash === s.hash;
    if (Comparar.vazio(aqui) || (parado && !outraConta)) return this.trazer(remoto, { toques });
    const l = Comparar.lados(aqui, la), escolheramLa = (la.escolhaEm || 0) > (aqui.escolhaEm || 0);
    if (outraConta || escolheramLa || (l.a && l.b)) { this.perguntar(remoto); return 'pergunta'; }
    const local = l.a || (!l.b && (s.mudouEm || 0) > Date.parse(nuvem.atualizado_em));   // empate: vale o mais recente
    if (!local) return this.trazer(remoto, { toques });
    await this.guardarDaNuvem(remoto);
    this.gravar({ uid: eu, revisao: nuvem.revisao, hash: '' });
    this.pausado = false;
    return 'enviar';
  },
  // A versão da nuvem que vai sair: fica nas versões anteriores dela e numa cópia neste aparelho.
  async guardarDaNuvem(remoto) {
    let texto = remoto.texto;
    try { const o = JSON.parse(texto); const fora = ['ingles', ...Object.keys(Planos.por)].filter(k => o[k]); if (fora.length) { for (const k of fora) delete o[k]; texto = JSON.stringify(o); } } catch { /* fica o texto como veio */ }   // o Inglês e os planos já foram juntados aqui
    this.guardarTexto('constante:nuvem-substituida', texto);
    await Nuvem.guardarVersaoAtual();   // sem a migração, responde "não existe" e vale só a cópia daqui
  },
  guardarTexto(chave, texto) { try { localStorage.setItem(chave, texto); return true; } catch { return false; } },
  // Cópia do que está neste aparelho, antes de trocar (ficam as 3 últimas). Aparece em Ajustes > Cópias.
  guardarDaqui() {
    const hora = new Date().toTimeString().slice(0, 8).replace(/:/g, ''), novas = () => Object.keys(localStorage).filter(k => /^constante:antes-da-nuvem:\d{6}:/.test(k)).sort((a, b) => (a.slice(-10) + a).localeCompare(b.slice(-10) + b));
    const velhas = novas();
    if (!this.guardarTexto(`${CHAVE_ANTES_DA_NUVEM}${hora}:${chaveDia()}`, this.textoPrincipal())) return false;   // o Inglês não sai (é juntado) e tem cópia própria
    velhas.slice(0, Math.max(0, velhas.length - 2)).forEach(k => localStorage.removeItem(k));
    return true;
  },
  // Não troca a tela no meio do que a pessoa está fazendo.
  ocupado: () => rota().aba === 'assistir' || Estado.dados.pomo?.status === 'rodando' || Boolean($('dialog[open]')) || Boolean(document.activeElement?.matches('input:not([type=checkbox]), textarea')),

  // A nuvem está à frente: guarda uma cópia do que está aqui e troca.
  // juntar: os desafios feitos daqui entram junto (união). Só "Voltar para uma versão anterior" troca tudo.
  trazer(remoto, { toques = this.toques, pediu = false, juntar = true, aviso = 'Progresso atualizado com o da nuvem. O que estava aqui ficou em Ajustes > Cópias.' } = {}) {
    if (!pediu && (this.ocupado() || toques !== this.toques)) {   // espera uma boa hora e confere de novo
      clearTimeout(this.depois);
      this.depois = setTimeout(() => this.enviar({ conferir: true }), this.tempos.ocupado);
      return 'esperar';
    }
    const novo = Comparar.vazio(Estado.dados);
    if (!novo && !this.guardarDaqui() && !pediu) { this.perguntar(remoto); return 'pergunta'; }   // sem espaço para a cópia: não troca sozinho
    const { pomo } = Estado.dados;
    let trocou = false;
    this.pausado = true;   // não envia nada durante a troca
    trocarDados(() => { Estado.importar(remoto.texto, { ingles: 'mesclar', praticas: juntar ? 'juntar' : 'trocar' }); Estado.dados.pomo = pomo; Estado.dados.config.nuvemBackup = true; Estado.dados.boasVindas = 'feito'; Estado.primeiraVez = false; Estado.salvar(); trocou = true; }, novo ? 'Pronto: o seu progresso veio da nuvem.' : aviso);
    this.pausado = false;
    if (!trocou) return 'erro';
    this.gravar({ uid: Nuvem.usuarioId(), revisao: remoto.nuvem.revisao, hash: remoto.hash, baixadoEm: Date.now(), erro: null, emVoo: '' });
    return 'enviar';   // se abrir aqui gerou algo novo (ex.: uma conquista), vai junto; senão, não envia nada
  },

  /* ---------- "Qual manter?" ---------- */
  // Resumo de um progresso, sem mexer no atual.
  resumoDe(dados) {
    const atual = Estado.dados;
    try {
      Estado.dados = dados;
      const videos = Object.values(dados.cursos).flatMap(f => Object.values(f.videos));
      const dias = [...Object.keys(dados.dias), ...dados.sessoes.map(s => s.dia), ...dados.historico.map(h => chaveDia(new Date(h.quando)))].sort();
      return { xp: Progresso.xp(), videos: Reuso.videos().length, notas: videos.filter(v => v.nota?.trim() || v.resumo?.texto?.trim()).length, conquistas: Object.keys(dados.conquistas).length, ultima: dias.at(-1) || '' };
    } catch { return { xp: 0, videos: 0, notas: 0, conquistas: 0, ultima: '' }; } finally { Estado.dados = atual; }
  },
  perguntar(remoto) {
    this.pausado = true;
    this.diferenca = remoto;
    this.mostrar();
    if ($('dialog[open]') || rota().aba === 'assistir') return Interface.aviso('Este aparelho e a nuvem têm progressos diferentes.', '', { tempo: 12000, acoes: [{ texto: 'Escolher', fazer: () => this.abrirPergunta() }, { texto: 'Depois' }] });
    this.abrirPergunta();
  },
  abrirPergunta() {
    const remoto = this.diferenca;
    if (!remoto) { this.pausado = false; return this.enviar({ conferir: true }); }
    const aqui = this.resumoDe(Estado.dados), la = this.resumoDe(this.abrirDados(remoto.texto)), s = this.ler();
    const data = ms => ms ? new Date(ms).toLocaleString('pt-BR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'sem data';
    const cartao = (titulo, ic, r, quando, id) => `<button class="opcao-sync" data-sync="${id}">${icone(ic)}<strong>${titulo}</strong>
      <small>Mudou em ${data(quando)}</small><span>${decimal(r.xp, 0)} XP · ${plural(r.videos, 'vídeo assistido', 'vídeos assistidos')}</span><span>${plural(r.notas, 'anotação', 'anotações')} · ${plural(r.conquistas, 'conquista', 'conquistas')}</span><small>Última atividade: ${r.ultima ? dataCurta(r.ultima) : 'nenhuma'}</small></button>`;
    const d = Interface.janela(`<h2>Qual manter?</h2>
      <p class="suave">Cada lado tem algo que falta no outro. Escolha qual fica. Nada é apagado sem você escolher.</p>
      <div class="sync-escolha">${cartao('Neste aparelho', 'hoje', aqui, s.mudouEm, 'local')}${cartao('Na nuvem', 'enviar', la, Date.parse(remoto.nuvem.atualizado_em), 'nuvem')}</div>
      <label class="liga"><span>Baixar também o outro como arquivo (recomendado)<small>Assim você fica com os dois.</small></span><input type="checkbox" id="sync-baixar" checked></label>
      <p class="miudo">Antes de trocar, o site guarda uma cópia do que vai ser substituído.</p>
      <div class="acoes fim"><button class="botao" data-sync="depois">Decidir depois</button></div>`, { classe: 'larga' });
    d.onclick = e => {
      const b = e.target.closest('[data-sync]');
      if (!b) return;
      const baixar = $('#sync-baixar', d)?.checked;
      d.onclick = null;
      Interface.fechar();
      if (b.dataset.sync === 'depois') { Interface.aviso('Backup na nuvem pausado até você escolher (bolinha do perfil ou Ajustes > Conta).', '', { tempo: 8000 }); return this.mostrar(); }
      this.escolher(b.dataset.sync, baixar);
    };
  },
  // A escolha da pessoa vale mais que a pontuação: "escolhaEm" avisa os outros aparelhos.
  escolher(lado, baixar) {
    const remoto = this.diferenca;
    return this.naFila(async () => {
      this.diferenca = null;
      if (lado === 'local') {
        await this.guardarDaNuvem(remoto);
        if (baixar) baixarTexto(remoto.texto, `constante-da-nuvem-${chaveDia()}.json`);
        this.pausado = false;
        Estado.dados.escolhaEm = Date.now(); Estado.salvar();
        this.gravar({ uid: Nuvem.usuarioId(), revisao: remoto.nuvem.revisao, hash: '' });
        await this.gravarNaNuvem();
        Interface.aviso(this.ler().erro ? 'Escolha guardada. Envio para a nuvem assim que der.' : 'Pronto: a nuvem agora tem o progresso deste aparelho.', 'certo');
      } else {
        if (baixar) baixarTexto(this.textoLocal(), `constante-deste-aparelho-${chaveDia()}.json`);
        if (this.trazer(remoto, { pediu: true }) === 'enviar') await this.gravarNaNuvem();
      }
    });
  },

  /* ---------- versões anteriores da nuvem ---------- */
  async abrirVersoes() {
    const d = Interface.janela('<h2>Versões anteriores da nuvem</h2><p class="suave">Carregando…</p>');
    const r = await Nuvem.versoes();
    if (!d.open) return;
    const data = t => new Date(t).toLocaleString('pt-BR', { weekday: 'short', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
    const corpo = Nuvem.faltaMigracao(r) ? '<p class="suave">A nuvem ainda não guarda versões anteriores. Falta o dono do site rodar a atualização do banco (nuvem/migracao-perfil.sql).</p>'
      : !r.ok ? `<p class="suave">${esc(this.motivoDe(r))}</p>`
      : !r.dados.length ? '<p class="suave">Ainda não há versão anterior. A nuvem guarda até 3, com pelo menos 6 horas entre elas.</p>'
      : `<p class="suave">Escolha para qual voltar. O progresso de agora fica guardado: uma cópia neste aparelho e outra nestas versões.</p>
        <ul class="copias">${r.dados.map(v => `<li><span>${esc(data(v.atualizado_em))}</span><button class="botao pequeno" data-versao="${Number(v.id)}">Voltar para esta</button></li>`).join('')}</ul>`;
    d.innerHTML = `<button class="botao-icone janela-fechar" data-acao="fecharJanela" aria-label="Fechar">${icone('fechar')}</button><h2>Versões anteriores da nuvem</h2>${corpo}<div class="acoes fim"><button class="botao" data-acao="fecharJanela">Fechar</button></div>`;
    d.onclick = async e => {
      const b = e.target.closest('[data-versao]');
      if (!b) return;
      d.onclick = null;
      const v = r.dados.find(x => String(x.id) === b.dataset.versao);
      if (await Interface.confirmar('Voltar para a versão anterior da nuvem?', `O progresso deste aparelho e o da nuvem voltam para ${data(v.atualizado_em)}. O de agora fica guardado em Ajustes > Cópias.`, 'Voltar')) this.voltarPara(v.id);
    };
  },
  voltarPara(id) {
    return this.naFila(async () => {
      const r = await Nuvem.lerVersao(id);
      if (!r.ok || !r.dados) return Interface.aviso(r.ok ? 'Esta versão não existe mais.' : this.motivoDe(r), 'alerta');
      let texto;
      try { texto = await Compactar.abrir(r.dados.conteudo); this.abrirDados(texto); } catch { return Interface.aviso('Não consegui abrir esta versão. Nada mudou.', 'alerta'); }
      const atual = await Nuvem.lerRevisao();
      if (!atual.ok) return Interface.aviso(this.motivoDe(atual), 'alerta');
      await Nuvem.guardarVersaoAtual();
      if (!this.guardarDaqui()) return Interface.aviso('Sem espaço para guardar a cópia do progresso atual. Exporte um arquivo em Ajustes e apague cópias antigas antes.', 'alerta', { tempo: 10000 });
      if (this.trazer({ texto, nuvem: { revisao: atual.dados?.revisao || 0 }, hash: '' }, { pediu: true, juntar: false, aviso: 'Pronto: você voltou para a versão anterior.' }) !== 'enviar') return;
      Estado.dados.escolhaEm = Date.now(); Estado.salvar();
      await this.gravarNaNuvem();
    });
  },

  /* ---------- ligar, desligar e eventos ---------- */
  // Ao entrar na conta (e ao abrir o site já logado).
  async aoEntrar() {
    if (Estado.dados.config.nuvemBackup) return this.enviar({ conferir: true });
    if (this.ler().escolha === 'desligado' || !Nuvem.logado()) return;
    const r = await Nuvem.lerRevisao();
    if (!r.ok || !r.dados) return;
    if (Comparar.vazio(Estado.dados)) return this.ligar(true);   // aparelho novo: baixa sem perguntar
    Interface.aviso('A sua conta já tem um backup na nuvem. Ligar também neste aparelho?', '', { tempo: 20000, acoes: [{ texto: 'Ligar', fazer: () => this.ligar(true) }, { texto: 'Agora não' }] });
  },
  ligar(sim) {
    Estado.dados.config.nuvemBackup = Boolean(sim);
    this.gravar({ escolha: sim ? 'ligado' : 'desligado' });
    Object.assign(this, { tentativas: 0, esperarAte: 0, avisou: false, pausado: false, diferenca: null });
    Estado.salvar();
    clearTimeout(this.relogio); this.relogio = null;
    const fim = sim ? this.enviar({ conferir: true }) : Promise.resolve();
    desenharSeAjustes();
    return fim;
  },
  // A aba foi escondida ou está fechando. O pedido precisa sair na hora: nada de esperar a compressão.
  aoEsconder() {
    const s = this.ler();
    if (!this.ligado() || this.pausado || this.enviando || !s.pendente || s.uid !== Nuvem.usuarioId() || !s.revisao || Date.now() < Math.max((s.enviadoEm || 0) + TRAVA_DO_BANCO, this.esperarAte)) return;
    const normal = this.normalLocal(), cru = `txt:${this.textoLocal()}`, p = this.pronto;
    const cabe = b => new Blob([JSON.stringify(b)]).size < LIMITE_SAINDO;
    // O bloco pronto, se está em dia; senão o texto cru, se couber; senão o último pronto (o resto vai na próxima abertura).
    const bloco = p?.normal === normal && cabe(p.bloco) ? p.bloco : cabe(cru) ? cru : p && p.hash !== s.hash && cabe(p.bloco) ? p.bloco : null;
    if (!bloco) return void this.enviar();
    const enviado = bloco === cru ? normal : p.normal, toques = this.toques, ida = Nuvem.gravarSaindo(bloco, Estado.dados.versao, s.revisao);
    if (!ida) return;
    this.gravar({ emVoo: p?.normal === enviado ? p.hash : '' });
    this.naFila(async () => {
      const r = await ida;
      if (r.ok && r.dados?.length) this.deuCerto({ uid: s.uid, revisao: r.dados[0].revisao, hash: await this.impressao(enviado), enviadoEm: Date.now(), tamanho: bloco.length, emVoo: '' }, enviado === normal ? toques : -1);
      else this.agendar(this.tempos.espera);   // não deu: o envio normal cuida (e conta as tentativas)
    });
  },
  ligarEventos() {
    addEventListener('online', () => { Object.assign(this, { tentativas: 0, esperarAte: 0 }); this.mostrar(); if (Nuvem.logado() && !Conta.perfil) Conta.carregar(); this.enviar({ conferir: true }); });
    addEventListener('offline', () => this.mostrar());
    // Na window, para rodar depois dos avisos do player e do Pomodoro, que salvam a posição e o foco.
    addEventListener('visibilitychange', () => {
      if (document.hidden) return this.aoEsconder();
      if (Date.now() - (this.conferidoEm || 0) > this.tempos.conferir) this.enviar({ conferir: true });   // voltou para a aba: outro aparelho pode ter gravado
    });
    addEventListener('pagehide', () => this.aoEsconder());
    setInterval(() => { if (this.ler().pendente) this.agendar(0); }, 60000);
  },

  /* ---------- status: "Salvo na nuvem às 17:40" ---------- */
  situacao() {
    const s = this.ler(), e = s.erro, hora = ms => { const d = new Date(ms), h = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); return chaveDia(d) === chaveDia() ? `às ${h}` : `em ${d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}, ${h}`; };
    if (!Estado.dados.config.nuvemBackup) return { tipo: 'desligado', texto: 'Backup na nuvem desligado' };
    if (!Nuvem.logado()) return { tipo: 'erro', texto: Nuvem.venceu ? 'O seu login venceu. Entre de novo.' : 'Entre na conta para salvar na nuvem' };
    if (this.pausado) return { tipo: 'escolher', texto: 'Pausado: escolha qual progresso manter' };
    if (s.pendente && (navigator.onLine === false || e?.semInternet)) return { tipo: 'pendente', texto: 'Pendente (sem conexão)', tentar: true };
    if (e && this.tentativas > this.tempos.tentativas.length || e && this.tentativas && e.http >= 400 && e.http < 500 && ![408, 429].includes(e.http)) return { tipo: 'erro', texto: e.motivo, tentar: true, detalhe: e };
    if (this.enviando || s.pendente) return { tipo: 'salvando', texto: 'Salvando…', detalhe: e || null };
    const quando = Math.max(s.enviadoEm || 0, s.baixadoEm || 0);
    return quando ? { tipo: 'ok', texto: `Salvo na nuvem ${hora(quando)}` } : { tipo: 'salvando', texto: 'Conferindo…' };
  },
  statusHtml() {
    const s = this.situacao(), e = s.detalhe;
    return `<span class="sync-status ${s.tipo}"><i></i>${esc(s.texto)}</span>${s.tentar ? '<button class="link sync-tentar" data-acao="enviarBackup">Tentar agora</button>' : s.tipo === 'escolher' ? '<button class="link sync-tentar" data-acao="resolverBackup">Escolher</button>' : ''}${e ? `<details class="sync-detalhes"><summary>Detalhes</summary><code>${e.http ? `HTTP ${Number(e.http)}` : 'sem resposta'}: ${esc(e.detalhe || 'sem mensagem')}</code></details>` : ''}`;
  },
  // Atualiza só o pedacinho do status, sem redesenhar a tela.
  mostrar() {
    document.querySelectorAll('[data-sync-status]').forEach(el => { if (el.querySelector('details[open]')) return; const novo = this.statusHtml(); if (el.dataset.ultimo !== novo) { el.innerHTML = novo; el.dataset.ultimo = novo; } });
  },
};

const desenharSeAjustes = () => { if (rota().aba === 'ajustes' && !$('#janela').open) desenhar(); };

// Dentro de Ajustes > Conta: o interruptor, a situação do backup e as versões anteriores.
function cartaoBackupNuvem() {
  const on = Boolean(Estado.dados.config.nuvemBackup);
  return `<div class="backup-nuvem"><label class="liga"><span>Backup na nuvem<small>Guarda o seu progresso na sua conta, sozinho, para usar em outro aparelho. Só você vê.</small></span><input type="checkbox" role="switch" data-acao="backupNuvem" ${on ? 'checked' : ''}></label>
    ${on ? `<div class="sync-linha" data-sync-status aria-live="polite">${Sincronia.statusHtml()}</div>
    <div class="acoes"><button class="botao pequeno" data-acao="enviarBackup">${icone('enviar')}Salvar agora</button><button class="botao pequeno" data-acao="versoesNuvem">${icone('voltar')}Voltar para a versão anterior da nuvem</button></div>` : '<p class="miudo">Desligado. O progresso fica só neste aparelho.</p>'}</div>`;
}
