/* =====================================================================
   CONTA (opcional): entrar, perfil, privacidade, exportar e apagar
   ---------------------------------------------------------------------
   Só aparece com a nuvem configurada (js/nuvem-config.js). Sem senha no
   site: entra com Google ou com um link no e-mail. Para os outros,
   aparecem só o apelido, o avatar e o resumo (se a pessoa ligar
   "Perfil público"). Nunca: e-mail, anotações, diário, memória,
   histórico ou horas detalhadas.
   ===================================================================== */

// Avatares: desenhos prontos do site (sem enviar imagem).
const AVATARES = ['chama', 'foguete', 'estrela', 'coroa', 'raio', 'montanha', 'arvore', 'broto', 'lua', 'sol', 'fenix', 'diamante', 'bussola', 'livro', 'trofeu', 'escudo'];

// Filtro simples de apelidos. Não pega tudo: por isso existe "Denunciar".
const APELIDOS_PROIBIDOS = {
  // pedaços que não podem aparecer em lugar nenhum do apelido
  partes: ['porra', 'caralh', 'merda', 'puta', 'puto', 'buceta', 'boceta', 'foder', 'fodas', 'fodid', 'viado', 'arrombad', 'cacete', 'piroca', 'xoxota', 'xereca', 'vagabund', 'vadia', 'otario', 'babaca', 'retardad', 'nazis', 'hitler', 'estupr', 'pedofil', 'porno', 'xvideo', 'punheta', 'siririca', 'bosta', 'corno', 'safad', 'macaco', 'cuzao', 'filhadaputa', 'putaria'],
  // palavras curtas: só se forem o apelido inteiro ou um pedaço separado por _
  inteiras: ['cu', 'pau', 'pica', 'rola', 'foda', 'fdp', 'pqp', 'vsf', 'tnc', 'krl', 'crl', 'bct', 'sexo', 'gay', 'bicha', 'nazi', 'kkk'],
  // para ninguém se passar pelo site
  reservados: ['admin', 'administrador', 'dono', 'constante', 'suporte', 'moderador', 'oficial', 'sistema'],
};
function apelidoProblema(apelido) {
  const a = String(apelido || '');
  if (!/^[A-Za-z0-9_]{3,20}$/.test(a)) return 'Use de 3 a 20 caracteres: letras sem acento, números e _.';
  const troca = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b' };
  const limpo = a.toLowerCase().replace(/[0134578]/g, c => troca[c] || c);
  const junto = limpo.replace(/_/g, '').replace(/(.)\1+/g, '$1'), pedacos = limpo.split('_').filter(Boolean);
  if (APELIDOS_PROIBIDOS.partes.some(p => junto.includes(p.replace(/(.)\1+/g, '$1')))) return 'Esse apelido não pode ser usado. Escolha outro.';
  if ([junto, ...pedacos].some(p => APELIDOS_PROIBIDOS.inteiras.includes(p))) return 'Esse apelido não pode ser usado. Escolha outro.';
  if ([junto, ...pedacos].some(p => APELIDOS_PROIBIDOS.reservados.includes(p))) return 'Esse apelido é reservado. Escolha outro.';
  return '';
}

const avatar = (nome, classe = '') => `<span class="avatar rar-2 ${classe}" aria-hidden="true">${desenhoConquista({ id: 'avatar', desenho: AVATARES.includes(nome) ? nome : 'chama', raridade: 1, ganhou: true })}</span>`;

const TEXTO_PRIVACIDADE = [
  'O que fica guardado na nuvem: o seu apelido, o desenho e, se você ligar o backup, uma cópia do seu progresso, que só você vê.',
  'O que os outros veem: nada, até você ligar "Perfil público". Ligado, qualquer pessoa com o link vê só o apelido, a foto ou o desenho e um resumo: curso atual, nível, XP, sequência e, se você deixar, conquistas e projetos.',
  'A sua foto só sai deste aparelho com o perfil público ligado. Desligou, ela sai da nuvem.',
  'O que nunca aparece para ninguém: o seu e-mail, anotações, diário, memória, Caderno de erros, previsão, melhor horário, histórico de vídeos e horas detalhadas.',
  'Você pode exportar ou apagar tudo quando quiser, em Ajustes > Conta.',
];

const Conta = {
  perfil: null,        // o meu perfil na nuvem, ou null
  carregando: false,
  pronto: () => Nuvem.logado() && Boolean(Conta.perfil),

  async aoIniciar(retorno) {
    if (!Nuvem.logado()) return;
    await this.carregar();
    if (!this.perfil && !Nuvem.indisponivel) this.abrirCadastro();
    else if (retorno?.entrou) Interface.aviso(`Você entrou como ${this.perfil.apelido}.`, 'certo');
    if (typeof Sincronia === 'object') Sincronia.aoEntrar();   // (não espera: nada trava a tela)
    if (typeof Comunidade === 'object') Comunidade.enviarResumo();
    desenhar();
  },
  // O perfil fica guardado aqui também, para a bolinha e o backup funcionarem quando o site abre sem internet.
  guardarPerfil(p) { this.perfil = p || null; try { if (p) localStorage.setItem('constante:meu-perfil', JSON.stringify(p)); else localStorage.removeItem('constante:meu-perfil'); } catch { /* sem espaço */ } },
  async carregar() {
    this.carregando = true;
    const r = await Nuvem.meuPerfil();
    this.carregando = false;
    if (r.ok) this.guardarPerfil(r.dados);
    else if (!this.perfil) { try { const g = JSON.parse(localStorage.getItem('constante:meu-perfil') || 'null'); if (g?.id === Nuvem.usuarioId()) this.perfil = g; } catch { /* nada */ } }   // sem internet: o último que veio
    if (r.ok && r.dados) Perfil.carregarExtra().then(desenhar);   // foto e escolhas (não espera)
    await Nuvem.souDono();
    if (typeof Concessoes === 'object') await Concessoes.atualizar();   // enfeites exclusivos dados pelo dono (só enfeite)
    return r;
  },

  /* ---------- entrar e sair ---------- */
  entrarGoogle() { Nuvem.entrarComGoogle(); },
  async pedirLink(email) {
    const r = await Nuvem.enviarLink(email);
    Interface.aviso(r.ok ? 'Pronto! Abra o seu e-mail e toque no link para entrar (neste mesmo navegador).' : r.erro, r.ok ? 'certo' : 'alerta', { tempo: 12000 });
  },
  async sair() {
    if (typeof Sincronia === 'object') await Promise.race([Sincronia.enviarAgora(), new Promise(r => setTimeout(r, 8000))]);   // manda o que falta, sem prender a saída
    await Nuvem.sair();
    this.guardarPerfil(null);
    if (typeof Concessoes === 'object') Concessoes.limpar();
    Interface.aviso('Você saiu da conta. O seu progresso continua neste aparelho.', 'certo');
    desenhar();
  },

  /* ---------- cadastro ---------- */
  abrirCadastro() {
    const d = Interface.janela(`<h2>Criar o seu perfil</h2>
      <p class="suave">Escolha um apelido e um desenho. Não use o seu nome real: o apelido é o que os outros veem, se um dia você ligar o perfil público.</p>
      <form class="plano-form" id="form-perfil">
        <label class="campo"><span>Apelido</span><input type="text" name="apelido" required minlength="3" maxlength="20" pattern="[A-Za-z0-9_]{3,20}" autocomplete="off" spellcheck="false" placeholder="ex.: estudante_42"></label>
        <p class="miudo">De 3 a 20 caracteres: letras sem acento, números e _.</p>
        <fieldset class="avatares"><legend>Avatar</legend>${AVATARES.map((a, i) => `<label class="avatar-opcao"><input type="radio" name="avatar" value="${a}" ${i ? '' : 'checked'}>${avatar(a)}<span class="so-leitor">${a}</span></label>`).join('')}</fieldset>
        <div class="privacidade"><h3>${icone('cadeado')}Privacidade</h3><ul>${TEXTO_PRIVACIDADE.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
        <label class="liga"><span>Tenho 18 anos ou mais, ou tenho autorização de um responsável</span><input type="checkbox" name="idade" required></label>
        <p class="miudo">Perfil público e rank começam desligados. Você liga se quiser, em Comunidade.</p>
        <p class="erro-form" role="alert"></p>
        <div class="acoes fim"><button type="button" class="botao" data-acao="sairConta">Agora não (sair)</button><button class="botao principal">Criar perfil</button></div>
      </form>`, { classe: 'larga' });
    const form = $('#form-perfil', d), erro = $('.erro-form', d);
    form.onsubmit = async e => {
      e.preventDefault();
      const dados = new FormData(form), apelido = String(dados.get('apelido') || '').trim(), problema = apelidoProblema(apelido);
      if (problema) { erro.textContent = problema; return; }
      if (!dados.get('idade')) { erro.textContent = 'Marque a caixa da idade para continuar.'; return; }
      erro.textContent = 'Criando…';
      const r = await Nuvem.criarPerfil({ apelido, avatar: String(dados.get('avatar') || 'chama') });
      if (!r.ok) { erro.textContent = r.erro || 'Não deu certo. Tente de novo.'; return; }
      this.guardarPerfil(r.dados?.[0]);
      Interface.fechar();
      Interface.aviso(`Perfil criado. Bem-vindo, ${apelido}!`, 'certo');
      if (typeof Sincronia === 'object') Sincronia.aoEntrar();
      desenhar();
    };
  },
  async mudar(campos) {
    const r = await Nuvem.mudarPerfil(campos);
    if (r.ok && r.dados?.[0]) this.guardarPerfil(r.dados[0]);
    else Interface.aviso(r.erro || 'Não consegui salvar agora.', 'alerta');
    desenhar();
    return r;
  },
  abrirMudarApelido() { Perfil.editar(); },

  /* ---------- denunciar ---------- */
  denunciar(id, apelido, enviar = motivo => Nuvem.denunciar(id, motivo)) {
    const d = Interface.janela(`<h2>Denunciar ${esc(apelido)}</h2><p class="suave">Conte em poucas palavras o problema (apelido ofensivo, perfil falso…). Só o dono do site lê.</p>
      <form class="plano-form" id="form-denuncia"><label class="campo"><span>Motivo</span><textarea name="motivo" rows="3" maxlength="300" required></textarea></label>
      <p class="erro-form" role="alert"></p><div class="acoes fim"><button type="button" class="botao" data-acao="fecharJanela">Cancelar</button><button class="botao principal">Enviar denúncia</button></div></form>`);
    $('#form-denuncia', d).onsubmit = async e => {
      e.preventDefault();
      const r = await enviar(new FormData(e.target).get('motivo'));
      if (!r.ok) { $('.erro-form', d).textContent = r.erro; return; }
      Interface.fechar();
      Interface.aviso('Denúncia enviada. Obrigado.', 'certo');
    };
  },

  /* ---------- exportar e apagar ---------- */
  async exportar() {
    const [p, eu, dados] = await Promise.all([Nuvem.meuPerfil(), Nuvem.perfilDe(Nuvem.usuarioId()), Nuvem.lerDados()]);
    if (!p.ok) return Interface.aviso(p.erro, 'alerta');
    let progresso = null;
    if (dados.ok && dados.dados) { try { progresso = JSON.parse(await Compactar.abrir(dados.dados.conteudo)); } catch { progresso = '(não consegui abrir)'; } }
    const saida = { app: 'constante', tipo: 'minha-conta', exportado_em: new Date().toISOString(), perfil: p.dados, resumo_publico: eu.ok ? eu.dados?.resumo || null : null, backup_na_nuvem: dados.ok && dados.dados ? { atualizado_em: dados.dados.atualizado_em, versao: dados.dados.versao, progresso } : null };
    baixarTexto(JSON.stringify(saida, null, 1), `constante-minha-conta-${chaveDia()}.json`);
  },
  abrirApagar() {
    const ap = this.perfil?.apelido || '';
    const d = Interface.janela(`<h2>Apagar minha conta e meus dados</h2>
      <p class="recado">${icone('alerta')}<span>Isto apaga para sempre, da nuvem: o seu perfil, o resumo público, o backup na nuvem, as denúncias ligadas a você e a própria conta de login. Não dá para desfazer.</span></p>
      <p class="suave">O seu progresso <b>neste aparelho</b> continua aqui. Se quiser, exporte antes.</p>
      <form class="plano-form" id="form-apagar"><label class="campo"><span>Para confirmar, escreva o seu apelido: <b>${esc(ap)}</b></span><input type="text" name="confirma" autocomplete="off" spellcheck="false"></label>
      <p class="erro-form" role="alert"></p><div class="acoes fim"><button type="button" class="botao" data-acao="exportarConta">${icone('baixar')}Exportar antes</button><button type="button" class="botao" data-acao="fecharJanela">Cancelar</button><button class="botao perigo">Apagar para sempre</button></div></form>`);
    $('#form-apagar', d).onsubmit = async e => {
      e.preventDefault();
      if (String(new FormData(e.target).get('confirma')).trim() !== ap) { $('.erro-form', d).textContent = 'O apelido não confere.'; return; }
      $('.erro-form', d).textContent = 'Apagando…';
      const r = await Nuvem.apagarConta();
      if (!r.ok) { $('.erro-form', d).textContent = r.erro || 'Não consegui apagar agora. Nada foi apagado.'; return; }
      this.guardarPerfil(null);
      Perfil.gravar({ enviado: '' });
      Estado.dados.config.nuvemBackup = false;
      try { localStorage.removeItem(CHAVE_SYNC); } catch { /* nada */ }
      Estado.salvar();
      Interface.fechar();
      Interface.aviso('Conta apagada. O seu progresso neste aparelho continua aqui.', 'certo', { tempo: 10000 });
      desenhar();
    };
  },
};

// Ajustes > Conta. Só existe com a nuvem configurada.
function cartaoConta() {
  if (!Nuvem.configurada()) return '';
  const fora = Nuvem.indisponivel ? `<p class="miudo">${icone('alerta')} Nuvem indisponível agora. O site segue funcionando neste aparelho.</p>` : '';
  if (!Nuvem.logado()) return `<section class="cartao conta"><h2>Conta (opcional)</h2>
      <p class="suave">Com uma conta grátis, você guarda o progresso na nuvem, usa em mais de um aparelho e pode entrar no rank da semana. Sem conta, tudo continua funcionando neste aparelho.</p>
      <div class="acoes"><button class="botao principal" data-acao="entrarGoogle">${icone('enviar')}Entrar com Google</button></div>
      <form class="conta-email" id="form-link"><label class="campo"><span>Ou receba um link por e-mail (sem senha)</span><input type="email" name="email" autocomplete="email" placeholder="voce@exemplo.com" required></label><button class="botao">Receber link por e-mail</button></form>
      <p class="miudo">O e-mail serve só para entrar. Ele nunca aparece para ninguém.</p>${fora}</section>`;
  if (!Conta.perfil) return `<section class="cartao conta"><h2>Conta</h2><p class="suave">${Conta.carregando ? 'Carregando o seu perfil…' : 'Falta criar o seu perfil (apelido e avatar).'}</p>
      <div class="acoes">${Conta.carregando ? '' : '<button class="botao principal" data-acao="criarPerfil">Criar meu perfil</button>'}<button class="botao" data-acao="sairConta">Sair</button></div>${fora}</section>`;
  const p = Conta.perfil;
  return `<section class="cartao conta"><h2>Conta</h2>
    <div class="conta-quem">${bolinha(Perfil.eu(), 'grande')}<div><strong>${desenharNome({ ...Perfil.eu(), apelido: p.apelido })}</strong><small>${p.publico ? 'Perfil público' : 'Perfil privado'}${p.participa_rank && p.publico ? ' · no rank' : ''}</small></div>
      <button class="botao pequeno" data-acao="editarPerfil">${icone('lapis')}Editar</button></div>
    ${typeof cartaoBackupNuvem === 'function' ? cartaoBackupNuvem() : ''}
    <details class="revelar" data-chave="conta-privacidade" ${UI.aberto('conta-privacidade')}><summary>${icone('cadeado')}Privacidade${icone('abrir', 'giro')}</summary><div><ul>${TEXTO_PRIVACIDADE.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div></details>
    <div class="acoes"><button class="botao" data-acao="exportarConta">${icone('baixar')}Exportar meus dados</button><button class="botao" data-acao="sairConta">Sair</button><button class="botao perigo" data-acao="apagarConta">${icone('lixo')}Apagar minha conta e meus dados</button></div>${fora}</section>`;
}
