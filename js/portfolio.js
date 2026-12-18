/* =====================================================================
   README DOS PROJETOS, PORTFÓLIO EM UM ARQUIVO E README DO PERFIL
   ---------------------------------------------------------------------
   Tudo é montado com o que você escreveu, sem inventar nada e sem nuvem.
   Os textos ficam em Estado.dados.carreira (só neste navegador e na sua
   cópia particular). O portfólio é um HTML sozinho: sem programas, sem
   rastreadores e sem buscar nada na internet.
   ===================================================================== */

// Campos do README de um projeto: [id, título no arquivo, dica, linhas]
const PARTES_README = [
  ['frase', '', 'O que é, em uma frase. Ex.: "Lista de compras que funciona no terminal."', 2],
  ['problema', 'O problema que resolve', 'Para quem serve e o que fica mais fácil com ele.', 3],
  ['rodar', 'Como rodar', 'Um passo por linha. Coloque os comandos entre crases: `python main.py`.', 5],
  ['usar', 'Como usar', 'O que a pessoa digita ou clica, e o que aparece.', 3],
  ['decisoes', 'Decisões técnicas', 'Por que você escolheu isto e não aquilo. Uma ou duas escolhas bastam.', 3],
  ['aprendi', 'O que eu aprendi', 'O que foi difícil e como você resolveu.', 3],
  ['melhorias', 'Possíveis melhorias', 'Uma por linha: o que você faria em seguida.', 3],
];
const NOMES_README = { frase: 'Uma frase do que é' };
const EXEMPLO_README = {
  titulo: 'Lista de compras no terminal', tecnologias: 'Python 3, JSON', noAr: '', autor: 'Nome de Exemplo',
  frase: 'Uma lista de compras simples que guarda os itens entre um dia e outro.',
  problema: 'Eu anotava as compras em papéis e perdia. Com este programa, a lista fica salva no computador e mostra o total estimado.',
  rodar: 'Instale o Python 3.10 ou mais novo\nBaixe este repositório\nNa pasta do projeto, rode `python lista.py`',
  usar: 'Escolha uma opção do menu: adicionar, marcar como comprado ou ver o total. Para sair, digite `0`.',
  decisoes: 'Usei um arquivo JSON em vez de um banco de dados, porque a lista é pequena e o arquivo é fácil de abrir e conferir.',
  aprendi: 'Aprendi a tratar erros de digitação com `try` e `except`. O mais difícil foi não perder os dados quando o arquivo ainda não existia.',
  melhorias: 'Separar os itens por mercado\nEscrever testes para o cálculo do total',
};
const PRONTO_RECRUTADOR = [
  ['publico', 'O repositório está público'], ['readme', 'O README tem descrição e como rodar'], ['noar', 'O projeto está no ar, com link'],
  ['commits', 'Os commits têm mensagens claras'], ['segredos', 'Não há senhas nem chaves no código'], ['capturas', 'O README tem capturas de tela'],
  ['meu', 'Acrescentei algo meu, além do tutorial'],
];

const Portfolio = {
  projeto: id => Projetos.lista().find(p => p.id === id),
  prontos(id) { const x = Curriculo.d().prontos[id] || {}; return PRONTO_RECRUTADOR.filter(([k]) => x[k]).length; },

  /* ---------- README de um projeto ---------- */

  dadosReadme(p) {
    const { readmes, projetos } = Curriculo.d(), r = readmes[p.id] || {}, x = projetos[p.id] || {};
    return { ...r, titulo: PREENCHIDO(r.titulo) ? r.titulo : p.nome, tecnologias: x.tecnologias || '', noAr: linkSeguro(x.noAr) };
  },
  readme(r) {
    const linhas = t => String(t || '').split('\n').map(l => l.trim().replace(/^(\d+[.)]|[-*])\s+/, '')).filter(Boolean), tem = t => PREENCHIDO(t);
    const corpo = { rodar: t => linhas(t).map((l, i) => `${i + 1}. ${l}`).join('\n'), melhorias: t => linhas(t).map(l => `- ${l}`).join('\n') };
    const partes = [`# ${r.titulo.trim()}`];
    for (const [id, titulo] of PARTES_README) {
      if (tem(r[id])) partes.push(`${titulo ? `## ${titulo}\n\n` : ''}${(corpo[id] || (t => t.trim()))(r[id])}`);
      if (id === 'frase' && tem(r.noAr)) partes.push(`**Veja no ar:** ${r.noAr}`);
      if (id === 'problema' && tem(r.tecnologias)) partes.push(`## Tecnologias\n\n${r.tecnologias.split(',').map(t => t.trim()).filter(Boolean).map(t => `- ${t}`).join('\n')}`);
    }
    if (tem(r.autor)) partes.push(`## Autor\n\n${r.autor.trim()}`);
    return partes.join('\n\n') + '\n';
  },

  /* ---------- README do perfil do GitHub ---------- */

  contatos() {
    const { dados: c, semEmail } = Curriculo.d(), email = c.email.trim();
    return [['GitHub', linkSeguro(c.github)], ['LinkedIn', linkSeguro(c.linkedin)], ['Site', linkSeguro(c.site)], ['E-mail', !semEmail && /^[^\s@<>"]+@[^\s@<>"]+$/.test(email) ? `mailto:${email}` : '']].filter(([, l]) => l).map(([nome, href]) => ({ nome, href, texto: href.startsWith('mailto:') ? email : linkCurto(href) }));
  },
  perfil() {
    const r = Curriculo.d().readmes.perfil || {}, nome = Curriculo.d().dados.nome.trim(), projetos = Curriculo.projetos(), falar = this.contatos().filter(c => c.nome !== 'GitHub');
    const partes = [nome && `# ${mdSeguro(nome)}`, PREENCHIDO(r.quem) && r.quem.trim(), PREENCHIDO(r.estudo) && `## O que estou estudando\n\n${r.estudo.trim()}`,
      projetos.length && `## Projetos em destaque\n\n${projetos.map(p => { const l = p.codigo || p.noAr; return `- ${l ? `[${mdSeguro(p.nome)}](${l})` : mdSeguro(p.nome)}${p.resumo ? `: ${mdSeguro(p.resumo.trim().replace(/\s+/g, ' '))}` : ''}${p.codigo && p.noAr ? ` ([ver no ar](${p.noAr}))` : ''}`; }).join('\n')}`,
      falar.length && `## Como falar comigo\n\n${falar.map(c => `- ${c.nome}: [${mdSeguro(c.texto)}](${c.href})`).join('\n')}`].filter(Boolean);
    return partes.length ? partes.join('\n\n') + '\n' : '';
  },

  /* ---------- portfólio em um arquivo ---------- */

  falta() {
    const { nome } = Curriculo.d().dados, v = Curriculo.versao();
    return [!PREENCHIDO(nome) && 'o seu nome', !PREENCHIDO(v.objetivo) && 'o objetivo', !Curriculo.habilidades(v).length && 'as habilidades', !Curriculo.projetos(v).length && 'os projetos', !this.contatos().length && 'um contato'].filter(Boolean);
  },
  html() {
    const nome = Curriculo.d().dados.nome.trim(), v = Curriculo.versao(), objetivo = v.objetivo.trim(), habilidades = Curriculo.habilidades(v), projetos = Curriculo.projetos(v), contatos = this.contatos();
    const link = (href, texto) => `<a href="${esc(href)}"${href.startsWith('http') ? ' rel="noopener"' : ''}>${esc(texto)}</a>`;
    const grupos = GRUPOS_HABILIDADE.map(g => [g, habilidades.filter(h => h.grupo === g).map(h => h.nome)]).filter(([, l]) => l.length);
    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<meta name="color-scheme" content="light dark">
<title>${esc(nome)} | Portfólio</title>${objetivo ? `\n<meta name="description" content="${esc(objetivo.replace(/\s+/g, ' ').slice(0, 160))}">` : ''}
<style>
:root { color-scheme: light dark; --fundo: #ffffff; --texto: #1c2430; --suave: #56606e; --linha: #d9dee5; --cartao: #f6f7f9; --link: #1f5fa8; }
@media (prefers-color-scheme: dark) { :root { --fundo: #14181e; --texto: #e6e9ed; --suave: #a3adba; --linha: #303843; --cartao: #1b2129; --link: #8dbdf2; } }
* { box-sizing: border-box; }
body { margin: 0; background: var(--fundo); color: var(--texto); font: 1.05rem/1.6 system-ui, -apple-system, "Segoe UI", Arial, sans-serif; overflow-wrap: anywhere; }
main { max-width: 820px; margin: 0 auto; padding: 56px 20px 64px; }
h1 { margin: 0 0 12px; font-size: 2.2rem; line-height: 1.15; }
h2 { margin: 44px 0 14px; font-size: 1.3rem; }
h3 { margin: 0 0 6px; font-size: 1.1rem; }
p { margin: 0 0 10px; max-width: 65ch; }
a { color: var(--link); display: inline-block; padding: 4px 0; }
a:focus-visible { outline: 2px solid var(--link); outline-offset: 3px; }
dl { margin: 0; } dt { font-weight: 600; } dd { margin: 0 0 10px; }
.projetos { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 16px; }
article { padding: 20px; border: 1px solid var(--linha); border-radius: 10px; background: var(--cartao); }
.tec { color: var(--suave); font-size: .95rem; }
.links { display: flex; flex-wrap: wrap; gap: 4px 18px; margin: 0; }
</style>
</head>
<body>
<main>
<header>
<h1>${esc(nome)}</h1>${objetivo ? `\n<p>${esc(objetivo)}</p>` : ''}
</header>${projetos.length ? `
<section>
<h2>Projetos</h2>
<div class="projetos">
${projetos.map(p => `<article>
<h3>${esc(p.nome)}</h3>${p.resumo ? `\n<p>${esc(p.resumo)}</p>` : ''}${PREENCHIDO(p.tecnologias) ? `\n<p class="tec">${esc(p.tecnologias)}</p>` : ''}${p.codigo || p.noAr ? `\n<p class="links">${p.noAr ? link(p.noAr, 'Ver no ar') : ''}${p.codigo ? link(p.codigo, 'Ver o código') : ''}</p>` : ''}
</article>`).join('\n')}
</div>
</section>` : ''}${grupos.length ? `
<section>
<h2>Habilidades</h2>
<dl>
${grupos.map(([g, l]) => `<dt>${g}</dt><dd>${esc(l.join(', '))}</dd>`).join('\n')}
</dl>
</section>` : ''}${contatos.length ? `
<section>
<h2>Contato</h2>
<p class="links">${contatos.map(c => link(c.href, c.nome === 'E-mail' ? c.texto : c.nome)).join('')}</p>
</section>` : ''}
</main>
</body>
</html>
`;
  },
};

/* ---------- telas ---------- */

const PASSOS = lista => `<ol class="passos-carreira">${lista.map(t => `<li>${t}</li>`).join('')}</ol>`;
const ligaEmail = () => `<label class="liga"><span>Mostrar o meu e-mail<small>Uma página pública pode receber mensagens indesejadas. O telefone nunca entra.</small></span><input type="checkbox" role="switch" data-mudou="emailNoPortfolio" ${Curriculo.d().semEmail ? '' : 'checked'}></label>`;

function abaPortfolio() {
  return `${seletorVersao()}<section class="cartao"><h2>Portfólio em um arquivo</h2><p class="suave">Uma página pronta para publicar, com nome, objetivo, projetos, habilidades e contato. Usa os dados da aba Currículo, na versão escolhida acima.</p>
      ${ligaEmail()}<div data-cv-portfolio>${htmlPortfolio()}</div></section>
    <section class="cartao"><h2>Como publicar no GitHub Pages</h2>${PASSOS(['No GitHub, crie um repositório público com o nome <code>seu-usuario.github.io</code>, trocando pelo seu nome de usuário.', 'Envie o arquivo baixado para ele, com o nome <code>index.html</code>.', 'Abra Settings, depois Pages, e confira se a publicação usa a branch <code>main</code>.', 'Em alguns minutos, a página abre em <code>https://seu-usuario.github.io</code>.'])}
      <p class="miudo">Publique no seu próprio repositório, não no do Constante. Mudou algo no currículo? Baixe de novo e troque o arquivo.</p></section>`;
}
function htmlPortfolio() {
  const falta = Portfolio.falta(), sem = !PREENCHIDO(Curriculo.d().dados.nome);
  return `${falta.length ? `<p class="recado">${icone('lista')}<span>Ainda falta ${falta.length > 1 ? `${falta.slice(0, -1).join(', ')} e ${falta.at(-1)}` : falta[0]}. <a href="#/carreira">Preencher no currículo</a></span></p>` : ''}
    ${sem ? '' : `<iframe class="previa-portfolio" title="Prévia do portfólio" sandbox srcdoc="${esc(Portfolio.html())}"></iframe>`}
    <div class="acoes saidas-cv"><button class="botao principal" data-acao="baixarPortfolio" ${sem ? 'disabled' : ''}>${icone('baixar')}Baixar portfólio (HTML)</button></div>`;
}

function abaPerfilGithub() {
  const r = Curriculo.d().readmes.perfil || {};
  return `<section class="cartao"><h2>README do perfil do GitHub</h2><p class="suave">É o texto que aparece no topo da sua página no GitHub. Nome, projetos e contatos vêm da aba Currículo.</p>
      <div class="campos">${campoCarreira('readmes|perfil|quem', 'Quem sou, em 2 ou 3 frases', r.quem || '', { linhas: 3, maximo: 800 })}${campoCarreira('readmes|perfil|estudo', 'O que estou estudando', r.estudo || '', { linhas: 3, maximo: 800 })}</div>
      <p class="miudo modelo-cv"><b>Exemplo com lacunas:</b> Estudo ___ e gosto de construir ___. Estou em busca de ___.</p>${ligaEmail()}
      <h3>Como está ficando</h3><div data-cv-perfil>${htmlPerfilGithub()}</div></section>
    <section class="cartao"><h2>Como colocar no seu perfil</h2>${PASSOS(['No GitHub, crie um repositório público com o nome igual ao seu nome de usuário.', 'Marque a opção de criar um arquivo README.', 'Abra o <code>README.md</code>, clique no lápis, apague o que estiver lá e cole o texto copiado.', 'Salve com "Commit changes" e abra o seu perfil para conferir.'])}</section>`;
}
const htmlPerfilGithub = () => { const t = Portfolio.perfil(); return `${t ? `<pre class="texto-readme" tabindex="0">${esc(t)}</pre>` : '<p class="suave">Ainda não há nada para mostrar. Escreva quem você é ou preencha o currículo.</p>'}<div class="acoes saidas-cv"><button class="botao principal" data-acao="copiarPerfilGithub" ${t ? '' : 'disabled'}>${icone('copiar')}Copiar README do perfil</button></div>`; };

// #/carreira/readme-ID-DO-PROJETO
function abaReadme(id) {
  const p = Portfolio.projeto(id);
  if (!p) return '<section class="cartao"><h2>Projeto não encontrado</h2><p class="suave">Ele pode ter saído da lista de Projetos.</p><a class="botao" href="#/projetos">Voltar para Projetos</a></section>';
  const r = Curriculo.d().readmes[id] || {}, x = Curriculo.d().projetos[id] || {}, campo = ([k, titulo, dica, linhas]) => `<div class="largo campo-readme">${campoCarreira(`readmes|${id}|${k}`, NOMES_README[k] || titulo, r[k] || '', { linhas, maximo: 3000 })}<p class="miudo">${esc(dica)}</p></div>`;
  return `<section class="cartao"><h2>README de ${esc(p.nome)}</h2><p class="suave">Preencha o que fizer sentido. O que ficar vazio não entra no arquivo.</p>
      <details class="revelar" data-chave="readme-exemplo" ${UI.aberto('readme-exemplo')}><summary>Ver um exemplo preenchido (projeto fictício)${icone('abrir', 'giro')}</summary><div><pre class="texto-readme" tabindex="0">${esc(Portfolio.readme(EXEMPLO_README))}</pre></div></details>
      <div class="campos form-readme">${campoCarreira(`readmes|${id}|titulo`, 'Título', r.titulo || '', { exemplo: p.nome })}${campoCarreira(`projetos|${id}|tecnologias`, 'Tecnologias', x.tecnologias || '', { exemplo: 'Separe por vírgulas' })}${campoCarreira(`projetos|${id}|noAr`, 'Link do projeto no ar', x.noAr || '')}
        ${PARTES_README.map(campo).join('')}${campoCarreira(`readmes|${id}|autor`, 'Autor (nome ou usuário do GitHub)', r.autor || '')}</div></section>
    <section class="cartao"><h2>Como está ficando</h2><div data-cv-readme="${esc(id)}">${htmlReadme(id)}</div>
      <div class="acoes saidas-cv"><button class="botao principal" data-acao="copiarReadme" data-id="${esc(id)}">${icone('copiar')}Copiar README</button><button class="botao" data-acao="abrirProntoRecrutador" data-id="${esc(id)}">${icone('lista')}Pronto para recrutador</button></div>
      <p class="miudo">Cole no arquivo <code>README.md</code> do repositório. Capturas de tela entram depois, arrastando a imagem no editor do GitHub.</p></section>`;
}
const htmlReadme = id => `<pre class="texto-readme" tabindex="0">${esc(Portfolio.readme(Portfolio.dadosReadme(Portfolio.projeto(id))))}</pre>`;

// Linha de botões de cada projeto, na página Projetos.
const acoesDoProjeto = p => `<div class="acoes acoes-projeto"><a class="botao pequeno" href="#/carreira/readme-${encodeURIComponent(p.id)}">${icone('nota')}README</a><button class="botao pequeno" data-acao="abrirProntoRecrutador" data-id="${esc(p.id)}">${icone('lista')}Para recrutador: ${Portfolio.prontos(p.id)} de ${PRONTO_RECRUTADOR.length}</button></div>`;

ABAS_CARREIRA.push(['portfolio', 'Portfólio', () => abaPortfolio()], ['perfil', 'README do perfil', () => abaPerfilGithub()]);
Object.assign(MudancasDaCarreira, {
  emailNoPortfolio(_, __, el) { Curriculo.d().semEmail = !el.checked; Estado.salvar(); Carreira.atualizar(); },
  prontoRecrutador(_, chave, el) {
    const [id, item] = chave.split('|'), x = Curriculo.d().prontos[id] ||= {};
    if (el.checked) x[item] = true; else delete x[item];
    Estado.salvar();
    $('[data-pronto-conta]').textContent = `${Portfolio.prontos(id)} de ${PRONTO_RECRUTADOR.length}`;
  },
});
Object.assign(AcoesDaCarreira, {
  abrirProntoRecrutador(id) {
    const p = Portfolio.projeto(id), x = Curriculo.d().prontos[id] || {};
    if (!p) return;
    Interface.janela(`<div class="pronto-recrutador"><h2>Pronto para recrutador</h2><p class="suave">${esc(p.nome)}: <b data-pronto-conta>${Portfolio.prontos(id)} de ${PRONTO_RECRUTADOR.length}</b>. Marque o que você já conferiu.</p>
      <ul class="criterios">${PRONTO_RECRUTADOR.map(([k, nome]) => `<li><label><input type="checkbox" data-mudou="prontoRecrutador" data-id="${esc(id)}|${k}" ${x[k] ? 'checked' : ''}><span>${nome}</span></label></li>`).join('')}</ul>
      <div class="acoes fim"><button class="botao principal" data-acao="fecharJanela">Pronto</button></div></div>`, { classe: 'estreita', aoFechar: () => mudou() });
  },
  copiarReadme(id) { Curriculo.copiar(Portfolio.readme(Portfolio.dadosReadme(Portfolio.projeto(id))), 'README copiado.'); },
  async copiarPerfilGithub() { if (await Curriculo.avisar()) Curriculo.copiar(Portfolio.perfil(), 'README do perfil copiado.'); },
  // O portfólio é feito para ficar público: o aviso aparece sempre.
  async baixarPortfolio() {
    const { semEmail } = Curriculo.d();
    if (await Interface.confirmar('Este arquivo tem os seus dados', `Ele leva o seu nome, links${semEmail ? '' : ', e-mail'} e projetos. Quando você publicar, qualquer pessoa poderá ver.`, 'Baixar')) baixarTexto(Portfolio.html(), 'index.html', 'text/html');
  },
});
