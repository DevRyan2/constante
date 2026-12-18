/* =====================================================================
   TELA "CURRÍCULO E PORTFÓLIO" (#/carreira), aberta pela página Projetos
   ---------------------------------------------------------------------
   Aqui só há formulário e botões. As regras do currículo estão em
   js/carreira.js e o arquivo do Word em js/docx.js.
   Tom profissional: sem fogo, XP, nível ou linguagem de jogo.
   ===================================================================== */

const ABAS_CARREIRA = [['', 'Currículo', () => abaCurriculo()], ['vaga', 'Adaptar para uma vaga', () => abaVaga()]];

function telaCarreira() {
  const id = rota().id, readme = id.startsWith('readme-') && id.slice(7), aba = readme ? ['readme', '', () => abaReadme(readme)] : ABAS_CARREIRA.find(([x]) => x === id) || ABAS_CARREIRA[0];
  return `<div class="carreira"><a class="link voltar-projetos" href="#/projetos">${icone('voltar')}Projetos</a>
    <div class="titulo-tela"><div><h1>Currículo e portfólio</h1><p class="suave">Seus dados ficam só neste navegador e na sua cópia particular. Nada daqui aparece no perfil público.</p></div></div>
    <nav class="grupo abas-carreira" aria-label="Currículo e portfólio">${ABAS_CARREIRA.map(([x, nome]) => `<a class="botao-grupo" href="#/carreira${x ? `/${x}` : ''}" ${x === aba[0] ? 'aria-current="page"' : ''}>${nome}</a>`).join('')}</nav>
    ${aba[2]()}</div>`;
}
// A entrada na página Projetos.
const secaoCarreira = () => `<section class="cartao entrada-carreira"><div><h2>Currículo e portfólio</h2><p class="suave">Monte um currículo simples de uma página com os seus projetos e adapte para cada vaga. Seus dados ficam só neste navegador.</p></div>
  <a class="botao" href="#/carreira">${icone('nota')}Abrir</a></section>`;

/* ---------- peças do formulário ---------- */

const idDoCampo = chave => `cv-${chave.replace(/[^\w-]/g, '-')}`;
// chave: 'dados|nome', 'versao|objetivo', 'experiencia|0|cargo'... É onde o texto é guardado (veja escreverNaCarreira).
function campoCarreira(chave, nome, valor, { tipo = 'text', linhas = 0, exemplo = '', largo = false, maximo = 200 } = {}) {
  const comum = `id="${idDoCampo(chave)}" data-digitou="carreira" data-id="${esc(chave)}" maxlength="${maximo}" placeholder="${esc(exemplo)}" autocomplete="off"`;
  return `<label class="campo ${largo || linhas ? 'largo' : ''}"><span>${nome}</span>${linhas ? `<textarea ${comum} rows="${linhas}">${esc(valor)}</textarea>` : `<input type="${tipo}" ${comum} value="${esc(valor)}">`}</label>`;
}
const parteDoForm = (id, titulo, corpo, aberta = false) => `<details class="cartao parte-cv" data-chave="cv-${id}" ${UI.aberto(`cv-${id}`, aberta)}><summary><h2>${titulo}</h2><span class="suave" data-cv-estado="${id}">${estadoDaParte(id)}</span>${icone('abrir', 'giro')}</summary><div class="parte-corpo">${corpo}</div></details>`;
function estadoDaParte(id) {
  const d = Curriculo.d(), v = Curriculo.versao(), n = (lista, um, varios) => lista.length ? plural(lista.length, um, varios) : 'vazio';
  return {
    dados: () => { const x = Object.values(d.dados).filter(PREENCHIDO).length; return x ? `${x} de 7` : 'vazio'; },
    objetivo: () => PREENCHIDO(v.objetivo) ? 'preenchido' : 'vazio',
    habilidades: () => n(Curriculo.habilidades(v), 'marcada', 'marcadas'),
    projetos: () => n(Curriculo.projetos(v), 'escolhido', 'escolhidos'),
    experiencia: () => n(d.experiencia, 'item', 'itens'), formacao: () => n(d.formacao, 'item', 'itens'), idiomas: () => d.idiomas.length ? n(d.idiomas, 'item', 'itens') : 'opcional',
  }[id]();
}
const seletorVersao = () => {
  const lista = Curriculo.versoes(), atual = Curriculo.versao(), cheio = lista.length > MAXIMO_VERSOES;
  return `<section class="cartao versao-cv"><label class="campo"><span>Versão do currículo</span><select id="cv-versao" data-mudou="versaoCurriculo">${lista.map(v => `<option value="${esc(v.id)}" ${v === atual ? 'selected' : ''}>${esc(v.nome)}</option>`).join('')}</select></label>
    <div class="acoes"><button class="botao" data-acao="novaVersaoCurriculo" ${cheio ? 'disabled' : ''}>${icone('copiar')}Salvar como nova versão</button>${atual !== lista[0] ? `<button class="botao" data-acao="apagarVersaoCurriculo">${icone('lixo')}Apagar esta</button>` : ''}</div>
    <p class="miudo">${cheio ? `Você já tem ${MAXIMO_VERSOES} versões salvas. Apague uma para criar outra.` : `Objetivo, habilidades, projetos e vaga mudam em cada versão. Contatos, experiência e formação valem para todas. Até ${MAXIMO_VERSOES} versões além da principal.`}</p></section>`;
};

/* ---------- aba Currículo ---------- */

function abaCurriculo() {
  const d = Curriculo.d(), v = Curriculo.versao(), c = d.dados, sugestoes = Curriculo.sugestoes(), projetos = Projetos.lista();
  const dados = `<div class="campos">${campoCarreira('dados|nome', 'Nome completo', c.nome)}${campoCarreira('dados|cidade', 'Cidade e estado', c.cidade, { exemplo: 'Cidade, UF' })}
    ${campoCarreira('dados|telefone', 'Telefone com DDD', c.telefone, { tipo: 'tel' })}${campoCarreira('dados|email', 'E-mail', c.email, { tipo: 'email' })}
    ${campoCarreira('dados|github', 'GitHub (link)', c.github, { exemplo: 'github.com/…' })}${campoCarreira('dados|linkedin', 'LinkedIn (link)', c.linkedin, { exemplo: 'linkedin.com/in/…' })}${campoCarreira('dados|site', 'Site (opcional)', c.site)}</div>
    <p class="miudo">Só cidade e estado: o endereço completo não é necessário.</p>`;
  const objetivo = `${campoCarreira('versao|objetivo', 'Escreva em 2 ou 3 linhas', v.objetivo, { linhas: 4, maximo: 1200 })}
    <p class="miudo"><b>Dica:</b> diga o cargo que busca, sua base técnica e o que quer aprender.</p>
    <p class="miudo modelo-cv"><b>Exemplo com lacunas:</b> Estudante de ___ em busca de ___ (estágio ou vaga júnior). Tenho base em ___ e já desenvolvi ___. Quero aprender mais sobre ___.</p>`;
  const habilidades = `<p class="suave">Marque só o que você sabe e consegue explicar em uma conversa. As sugestões vêm dos módulos que você concluiu e do que você já fez.</p>
    ${GRUPOS_HABILIDADE.map(g => [g, sugestoes.filter(h => h.grupo === g)]).filter(([, l]) => l.length).map(([g, l]) => `<h3>${g}</h3><ul class="criterios">${l.map(h => `<li class="com-tirar"><label><input type="checkbox" data-mudou="habilidadeCurriculo" data-id="${esc(h.nome)}" ${v.habilidades.includes(h.nome) ? 'checked' : ''}><span>${esc(h.nome)}<small>${esc(h.de)}</small></span></label>${d.minhas.some(x => x.nome === h.nome) ? `<button class="botao-icone" data-acao="tirarHabilidade" data-id="${esc(h.nome)}" aria-label="Apagar ${esc(h.nome)}">${icone('fechar')}</button>` : ''}</li>`).join('')}</ul>`).join('') || '<p>Ainda não há sugestões. Elas aparecem quando você conclui um módulo ou um desafio. Você também pode escrever as suas.</p>'}
    <div class="campos nova-habilidade"><label class="campo"><span>Acrescentar outra</span><input type="text" id="cv-nova-habilidade" maxlength="60" autocomplete="off"></label>
      <label class="campo"><span>Categoria</span><select id="cv-grupo-habilidade">${GRUPOS_HABILIDADE.map(g => `<option>${g}</option>`).join('')}</select></label><button class="botao" data-acao="novaHabilidade">${icone('mais')}Acrescentar</button></div>`;
  const listaProjetos = projetos.length ? `<p class="suave">Escolha de 2 a 4: os que você melhor sabe explicar.</p><ul class="criterios projetos-cv">${[...projetos].reverse().map(p => {
    const x = d.projetos[p.id] || {}, dentro = v.projetos.includes(p.id);
    return `<li><label><input type="checkbox" data-mudou="projetoCurriculo" data-id="${esc(p.id)}" ${dentro ? 'checked' : ''}><span>${esc(p.nome)}${p.link ? `<small>${esc(linkCurto(p.link))}</small>` : '<small>sem link do repositório</small>'}</span></label>
      ${dentro ? `<div class="campos">${campoCarreira(`projetos|${p.id}|resumo`, 'Descrição curta', PREENCHIDO(x.resumo) ? x.resumo : p.descricao || '', { linhas: 2, maximo: 300, exemplo: 'O que o projeto faz, em uma frase' })}
        ${campoCarreira(`projetos|${p.id}|tecnologias`, 'Tecnologias', x.tecnologias || '', { exemplo: 'Separe por vírgulas' })}${campoCarreira(`projetos|${p.id}|noAr`, 'Link do projeto no ar (opcional)', x.noAr || '')}</div>` : ''}</li>`;
  }).join('')}</ul>` : `<p>Você ainda não registrou projetos. Quando registrar, eles aparecem aqui para você escolher.</p><a class="botao" href="#/projetos">${icone('bandeira')}Ir para Projetos</a>`;
  const item = (lista, i, campos, nome) => `<li class="item-cv"><div class="campos">${campos}</div><button class="link" data-acao="tirarDoCurriculo" data-id="${lista}|${i}">${icone('lixo')}Tirar ${nome}</button></li>`;
  const experiencia = `<p class="suave">Trabalhos fora da programação contam: mostram responsabilidade e rotina. Comece cada frase pela ação, uma por linha.</p>
    <ul class="itens-cv">${d.experiencia.map((e, i) => item('experiencia', i, `${campoCarreira(`experiencia|${i}|cargo`, 'Cargo', e.cargo)}${campoCarreira(`experiencia|${i}|empresa`, 'Empresa', e.empresa)}${campoCarreira(`experiencia|${i}|periodo`, 'Período', e.periodo, { exemplo: '02/2025 a 11/2026' })}
      ${campoCarreira(`experiencia|${i}|pontos`, 'O que você fez (uma frase por linha)', e.pontos, { linhas: 4, maximo: 2000 })}`, 'esta experiência')).join('')}</ul>
    <button class="botao" data-acao="acrescentarAoCurriculo" data-id="experiencia">${icone('mais')}Acrescentar experiência</button>
    <details class="revelar" data-chave="cv-modelos" ${UI.aberto('cv-modelos')}><summary>Modelos de frase com lacunas${icone('abrir', 'giro')}</summary><div><ul>${MODELOS_EXPERIENCIA.map(m => `<li>${esc(m)}</li>`).join('')}</ul><p class="miudo">Complete com o que aconteceu de verdade. Use números só quando você tiver como comprovar.</p></div></details>`;
  const concluidos = Curriculo.cursosConcluidos();
  const formacao = `<ul class="itens-cv">${d.formacao.map((f, i) => item('formacao', i, `${campoCarreira(`formacao|${i}|curso`, 'Curso', f.curso)}${campoCarreira(`formacao|${i}|instituicao`, 'Instituição', f.instituicao)}${campoCarreira(`formacao|${i}|periodo`, 'Período', f.periodo, { exemplo: '2025 a 2027' })}`, 'este curso')).join('')}</ul>
    <button class="botao" data-acao="acrescentarAoCurriculo" data-id="formacao">${icone('mais')}Acrescentar formação ou curso</button>
    ${concluidos.length ? `<h3>Cursos que você concluiu aqui</h3><div class="acoes">${concluidos.map(c => `<button class="botao" data-acao="cursoNoCurriculo" data-id="${esc(c.curso)}">${icone('mais')}${esc(c.curso)}</button>`).join('')}</div><p class="miudo">Confira o nome, a instituição e o período antes de usar.</p>` : ''}`;
  const idiomas = `<ul class="itens-cv">${d.idiomas.map((x, i) => item('idiomas', i, `${campoCarreira(`idiomas|${i}|idioma`, 'Idioma', x.idioma)}<label class="campo"><span>Nível</span><select id="cv-nivel-${i}" data-mudou="nivelIdioma" data-id="${i}"><option value="">Escolha</option>${NIVEIS_IDIOMA.map(n => `<option ${n === x.nivel ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`, 'este idioma')).join('')}</ul>
    <button class="botao" data-acao="acrescentarAoCurriculo" data-id="idiomas">${icone('mais')}Acrescentar idioma</button>
    ${(DadosIngles.contar().aprendidas >= 50 || DadosIngles.ultimoTeste()) && !d.idiomas.some(x => /^ingl[eê]s$/i.test(String(x.idioma || '').trim())) ? `<button class="botao" data-acao="inglesNoCurriculo">${icone('mais')}Inglês</button>
      <p class="miudo">Sugestão porque você estuda Inglês aqui. O nível fica em branco: escolha você o que é verdade hoje. Os cartões não medem conversação.</p>` : ''}
    ${sugestaoNivelIngles(d)}`;
  return `${seletorVersao()}
    ${parteDoForm('dados', 'Seus dados', dados, true)}${parteDoForm('objetivo', 'Objetivo', objetivo)}${parteDoForm('habilidades', 'Habilidades técnicas', habilidades)}${parteDoForm('projetos', 'Projetos', listaProjetos)}
    ${parteDoForm('experiencia', 'Experiência profissional', experiencia)}${parteDoForm('formacao', 'Formação e cursos', formacao)}${parteDoForm('idiomas', 'Idiomas', idiomas)}
    <section class="cartao"><h2>Conferir</h2><div data-cv-conferir>${htmlConferir()}</div></section>
    <section class="cartao"><div class="titulo-secao"><h2>Como está ficando</h2></div><div data-cv-previa>${htmlPrevia()}</div>
      <div class="acoes saidas-cv"><button class="botao principal" data-acao="sairCurriculo" data-id="imprimir">${icone('baixar')}Imprimir ou salvar em PDF</button><button class="botao" data-acao="sairCurriculo" data-id="word">Baixar para Word (.docx)</button><button class="botao" data-acao="sairCurriculo" data-id="texto">${icone('copiar')}Copiar como texto simples</button><button class="botao" data-acao="sairCurriculo" data-id="markdown">Baixar em Markdown</button></div>
      <p class="miudo">Para o PDF, escolha "Salvar como PDF" na janela de impressão e desligue "Cabeçalhos e rodapés", se aparecer.</p></section>`;
}
const htmlConferir = () => `<ul class="conferir-cv">${Curriculo.conferir().map(x => `<li class="${x.ok ? 'ok' : 'falta'}">${icone(x.ok ? 'certo' : x.leve ? 'ideia' : 'seta')}<span>${esc(x.texto)}<b class="so-leitor">${x.ok ? ': certo' : ': falta ver'}</b>${!x.ok && x.dica ? `<small>${esc(x.dica)}</small>` : ''}</span></li>`).join('')}</ul>`;
const htmlPrevia = () => { const m = Curriculo.modelo(); return Curriculo.vazio(m) ? '<p class="suave">Ainda não há nada para mostrar. Comece pelos seus dados, depois marque habilidades e projetos.</p>' : `<div class="folha-cv">${Curriculo.html(m)}</div>`; };

/* ---------- aba Vaga ---------- */

function abaVaga() {
  const v = Curriculo.versao();
  return `${seletorVersao()}<section class="cartao"><h2>Texto da vaga</h2>${campoCarreira('versao|vaga', 'Cole aqui a descrição da vaga', v.vaga, { linhas: 9, maximo: 20000 })}
    <p class="miudo">A comparação é por palavras, feita no seu navegador. Ela não entende o sentido do texto, então leia a vaga com calma também.</p></section><div data-cv-vaga>${htmlVaga()}</div>`;
}
function htmlVaga() {
  const v = Curriculo.versao();
  if (!PREENCHIDO(v.vaga)) return '<section class="cartao"><p class="suave">Cole o texto da vaga para ver a comparação com esta versão do currículo.</p></section>';
  const r = Curriculo.comparar(v), lista = l => `<ul class="palavras-vaga">${l.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
  return `<section class="cartao"><h2>Suas habilidades que aparecem na vaga</h2>${r.aparecem.length ? lista(r.aparecem) : '<p class="suave">Nenhuma das habilidades marcadas aparece no texto da vaga.</p>'}
      ${r.naoMarcadas.length ? `<h3>Estão na sua lista, mas não marcadas nesta versão</h3>${lista(r.naoMarcadas)}<p class="miudo">Se você sabe, marque em Currículo, Habilidades técnicas.</p>` : ''}</section>
    <section class="cartao"><h2>Palavras da vaga que não estão no seu currículo</h2>${r.faltam.length ? `${lista(r.faltam)}<p class="recado">${icone('alerta')}<span>Só inclua se for verdade. Nada é acrescentado sozinho.</span></p>` : '<p class="suave">Não encontrei palavras técnicas importantes fora do seu currículo.</p>'}</section>`;
}

/* ---------- guardar e atualizar ---------- */

// Com um teste de nível feito e o Inglês no currículo com o nível em branco: só uma SUGESTÃO, que a pessoa confirma com um toque.
// Nunca preenche sozinho e nunca troca um nível já escolhido. O teste mede vocabulário, por isso a sugestão é conservadora.
const NIVEL_CV_DO_TESTE = { A1: 'Básico', A2: 'Básico', B1: 'Intermediário', B2: 'Intermediário' };
function sugestaoNivelIngles(d) {
  const u = DadosIngles.ultimoTeste(), i = d.idiomas.findIndex(x => /^ingl[eê]s$/i.test(String(x.idioma || '').trim()));
  if (!u || i < 0 || d.idiomas[i].nivel) return '';
  const nivel = NIVEL_CV_DO_TESTE[u.nivel];
  return `<p class="recado cv-sugestao-ingles">${icone('ideia')}<span>Pelo seu teste de nível do Inglês (${u.nivel}, vocabulário), uma sugestão: <b>${nivel}</b>. Conversação pode ser diferente: use só se for verdade hoje.</span></p>
    <button class="botao" data-acao="nivelInglesNoCurriculo" data-id="${i}">Usar "${nivel}"</button>`;
}
function escreverNaCarreira(chave, valor) {
  const d = Curriculo.d(), [onde, a, b] = chave.split('|');
  if (onde === 'dados' && a in d.dados) d.dados[a] = valor;
  else if (onde === 'versao' && ['objetivo', 'vaga'].includes(a)) Curriculo.paraGravar()[a] = valor;
  else if (['experiencia', 'formacao', 'idiomas'].includes(onde) && d[onde][a]) d[onde][a][b] = valor;
  else if (['projetos', 'readmes'].includes(onde)) (d[onde][a] ||= {})[b] = valor;
}
const Carreira = {
  // Enquanto você escreve, só o que depende do texto muda. Os campos ficam no lugar.
  atualizar() {
    clearTimeout(this.espera);
    this.espera = setTimeout(() => {
      const por = (s, f) => { const el = $(s); if (el) el.innerHTML = f(); };
      $$('[data-cv-estado]').forEach(el => { el.textContent = estadoDaParte(el.dataset.cvEstado); });
      por('[data-cv-conferir]', htmlConferir); por('[data-cv-previa]', htmlPrevia); por('[data-cv-vaga]', htmlVaga);
      por('[data-cv-portfolio]', htmlPortfolio); por('[data-cv-perfil]', htmlPerfilGithub); por('[data-cv-readme]', () => htmlReadme($('[data-cv-readme]').dataset.cvReadme));   // js/portfolio.js
    }, 350);
  },
};
const DigitacaoDaCarreira = {
  carreira(valor, chave) { escreverNaCarreira(chave, valor); Estado.salvar(); Carreira.atualizar(); },
};
const MudancasDaCarreira = {
  versaoCurriculo(id) { Curriculo.paraGravar(); Curriculo.d().ativa = id; Estado.salvar(); desenhar(); },
  habilidadeCurriculo(_, nome, el) { const v = Curriculo.paraGravar(); v.habilidades = v.habilidades.filter(x => x !== nome); if (el.checked) v.habilidades.push(nome); Estado.salvar(); Carreira.atualizar(); },
  projetoCurriculo(_, id, el) { const v = Curriculo.paraGravar(); v.projetos = v.projetos.filter(x => x !== id); if (el.checked) v.projetos.push(id); Estado.salvar(); desenhar(); },
  nivelIdioma(valor, i) { Curriculo.d().idiomas[i].nivel = valor; Estado.salvar(); Carreira.atualizar(); },
};
const AcoesDaCarreira = {
  acrescentarAoCurriculo(lista) {
    const d = Curriculo.d(), novo = { experiencia: { cargo: '', empresa: '', periodo: '', pontos: '' }, formacao: { curso: '', instituicao: '', periodo: '' }, idiomas: { idioma: '', nivel: '' } }[lista];
    d[lista].push(novo);
    Estado.salvar();
    desenhar();
    $(`#${idDoCampo(`${lista}|${d[lista].length - 1}|${Object.keys(novo)[0]}`)}`)?.focus();
  },
  async tirarDoCurriculo(id) {
    const [lista, i] = id.split('|'), d = Curriculo.d(), x = d[lista][i];
    if (Object.values(x).some(PREENCHIDO) && !await Interface.confirmar('Tirar do currículo?', `"${Object.values(x).find(PREENCHIDO)}" sai de todas as versões.`, 'Tirar')) return;
    d[lista] = d[lista].filter(y => y !== x);
    Estado.salvar();
    desenhar();
  },
  // Só o idioma: o nível é sempre escolhido por você.
  nivelInglesNoCurriculo(i) { const u = DadosIngles.ultimoTeste(), x = Curriculo.d().idiomas[Number(i)]; if (!u || !x || x.nivel) return; x.nivel = NIVEL_CV_DO_TESTE[u.nivel]; Estado.salvar(); desenhar(); },
  inglesNoCurriculo() { const d = Curriculo.d(); d.idiomas.push({ idioma: 'Inglês', nivel: '' }); Estado.salvar(); desenhar(); $(`#cv-nivel-${d.idiomas.length - 1}`)?.focus(); },
  cursoNoCurriculo(nome) { const c = Curriculo.cursosConcluidos().find(x => x.curso === nome); if (!c) return; Curriculo.d().formacao.push({ curso: c.curso, instituicao: '', periodo: c.periodo }); Estado.salvar(); desenhar(); },
  novaHabilidade() {
    const campo = $('#cv-nova-habilidade'), nome = campo.value.trim().replace(/\s+/g, ' '), grupo = $('#cv-grupo-habilidade').value;
    if (!nome) return campo.focus();
    const igual = Curriculo.sugestoes().find(h => semAcento(h.nome) === semAcento(nome)), v = Curriculo.paraGravar(), certo = igual?.nome || nome;
    if (!igual) Curriculo.d().minhas.push({ nome, grupo });
    if (!v.habilidades.includes(certo)) v.habilidades.push(certo);
    Estado.salvar();
    desenhar();
    $('#cv-nova-habilidade').focus();
  },
  tirarHabilidade(nome) { const d = Curriculo.d(); d.minhas = d.minhas.filter(h => h.nome !== nome); for (const v of d.versoes) v.habilidades = v.habilidades.filter(x => x !== nome); Estado.salvar(); desenhar(); },
  novaVersaoCurriculo() {
    const d = Interface.janela(`<h2>Nova versão</h2><p class="suave">Começa igual à versão atual. Depois você ajusta para a vaga.</p><form id="form-versao"><label class="campo"><span>Nome da versão</span><input type="text" name="nome" maxlength="40" required placeholder="Back-end, Estágio…" autocomplete="off"></label>
      <div class="acoes fim"><button type="button" class="botao" data-acao="fecharJanela">Cancelar</button><button class="botao principal">Salvar versão</button></div></form>`, { classe: 'estreita' });
    $('#form-versao', d).onsubmit = e => { e.preventDefault(); const v = Curriculo.novaVersao(String(new FormData(e.target).get('nome'))); if (!v) return; Estado.salvar(); Interface.fechar(); desenhar(); Interface.aviso(`Versão "${v.nome}" salva.`, 'certo'); };
  },
  async apagarVersaoCurriculo() {
    if (!await Interface.confirmar('Apagar esta versão?', `"${Curriculo.versao().nome}" será apagada. As outras versões continuam iguais.`, 'Apagar')) return;
    if (Curriculo.apagarVersao()) { Estado.salvar(); desenhar(); }
  },
  async sairCurriculo(como) {
    if (Curriculo.vazio()) return Interface.aviso('Preencha o currículo primeiro. Comece pelos seus dados.', 'alerta');
    if (!await Curriculo.avisar()) return;
    const m = Curriculo.modelo();
    if (como === 'imprimir') Curriculo.imprimir();
    else if (como === 'word') baixarTexto(Docx.criar(m), Curriculo.nomeDoArquivo('docx'), Docx.tipo);
    else if (como === 'markdown') baixarTexto(Curriculo.markdown(m), Curriculo.nomeDoArquivo('md'), 'text/markdown');
    else Curriculo.copiar(Curriculo.texto(m), 'Currículo copiado como texto simples.');
  },
};
