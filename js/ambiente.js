/* =====================================================================
   PREPARAR AMBIENTE: o checklist de instalação de cada curso
   ---------------------------------------------------------------------
   Cada curso lista os itens no seu arquivo (cursos/ia/ambiente.js,
   cursos/git-ambiente.js...). Um item pode ser o nome de um item comum
   daqui ('python', 'vscode'...) ou um objeto com os mesmos campos.
   Marcar "já instalei" vale para todos os cursos que usam o mesmo item.
   Nada aqui trava o site.

   Conferido nas páginas oficiais em 17/12/2026: links, versões e os
   tamanhos marcados como confirmados. O resto está escrito como palpite.
   Nenhuma instalação foi testada num computador de verdade.
   ===================================================================== */

const AMBIENTE_CONFERIDO = '17/12/2026';

const AMBIENTE_COMUM = {
  python: {
    nome: 'Python', para: 'Roda os programas que você escreve no curso.',
    versao: '3.15.3', tamanho: '34,2 MB (instalador de 64 bits)', tamanhoOk: true,
    link: 'https://www.python.org/downloads/windows/',
    passos: ['Na página, baixe o "Windows installer (64-bit)" da versão mais nova.', 'Na primeira tela do instalador, marque "Add python.exe to PATH" e clique em "Install Now".'],
    conferir: 'Abra o PowerShell e digite `python --version`. Deve aparecer "Python 3.15" e mais um número.',
    desinstalar: 'Configurações do Windows > Aplicativos > Aplicativos instalados > Python 3.15 > Desinstalar.',
    naoTestado: 'o nome da caixinha do PATH, o comando de conferir e o caminho para desinstalar não estão na página oficial que foi conferida.',
  },
  vscode: {
    nome: 'Visual Studio Code', para: 'O editor onde você escreve o código, com cores, sugestões e terminal embutido.',
    tamanho: 'não informado na página oficial (palpite: cerca de 100 MB)',
    link: 'https://code.visualstudio.com/download',
    passos: ['Escolha "Windows x64 User Installer" (não pede senha de administrador).', 'Feche e abra o terminal depois de instalar.'],
    conferir: 'No PowerShell, digite `code --version` (passo da documentação oficial). Depois, `code .` dentro de uma pasta abre essa pasta no editor.',
    desinstalar: 'Configurações do Windows > Aplicativos > Aplicativos instalados > Visual Studio Code > Desinstalar.',
    naoTestado: 'o tamanho e o caminho para desinstalar.',
  },
  git: {
    nome: 'Git para Windows', para: 'O programa de controle de versões. Só é preciso para a versão com terminal dos exercícios.', opcional: true,
    versao: '2.56.1', tamanho: 'não informado na página oficial (palpite: cerca de 70 MB)',
    link: 'https://git-scm.com/install/windows',
    passos: ['Baixe o instalador de 64 bits ("64-bit Git for Windows Setup").', 'Pode aceitar as opções padrão em todas as telas.'],
    conferir: 'No PowerShell, digite `git --version`. Deve aparecer "git version 2.56" e mais números.',
    desinstalar: 'Configurações do Windows > Aplicativos > Aplicativos instalados > Git > Desinstalar.',
    naoTestado: 'o tamanho, o comando de conferir e o caminho para desinstalar.',
  },
  'github-desktop': {
    nome: 'GitHub Desktop', para: 'Faz commit, push e branches com botões, sem terminal. É o que o curso usa.',
    tamanho: 'não informado na página oficial (palpite: cerca de 150 MB). Pede Windows 10 de 64 bits ou mais novo.',
    link: 'https://desktop.github.com',
    passos: ['Baixe e dê dois cliques no instalador.', 'Ele abre sozinho no fim da instalação (diz a documentação oficial). Entre com a sua conta.'],
    conferir: 'O programa abre e mostra o seu nome de usuário em File > Options > Accounts.',
    desinstalar: 'Configurações do Windows > Aplicativos > Aplicativos instalados > GitHub Desktop > Desinstalar.',
    naoTestado: 'o tamanho, o menu de conferir e o caminho para desinstalar.',
  },
  'conta-github': {
    nome: 'Conta no GitHub', para: 'Guarda os seus repositórios na internet. É o seu portfólio.',
    tamanho: 'nada para baixar',
    link: 'https://github.com/signup',
    passos: ['Escolha um nome de usuário que você usaria num currículo.', 'Confirme o e-mail que o GitHub mandar.'],
    conferir: 'O endereço github.com/seu-usuario abre o seu perfil.',
    desinstalar: 'Settings > Account > Delete your account (apaga tudo: pense bem antes).',
    naoTestado: 'o caminho para apagar a conta.',
  },
  venv: {
    nome: 'Ambiente virtual (venv)', para: 'Uma pasta só do projeto com as bibliotecas dele, sem bagunçar o Python do computador. Vem junto com o Python.',
    tamanho: 'nada para baixar (a pasta ocupa alguns MB por projeto, palpite)',
    link: 'https://docs.python.org/3/library/venv.html',
    passos: ['Dentro da pasta do projeto: `python -m venv .venv`', 'Para ativar no PowerShell: `.venv\\Scripts\\Activate.ps1`. Para sair: `deactivate`.', 'Se o PowerShell bloquear a ativação, a documentação oficial indica: `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`.'],
    conferir: 'Depois de ativar, o nome (.venv) aparece no começo da linha do terminal.',
    desinstalar: 'Basta apagar a pasta .venv do projeto.',
    aviso: 'Coloque .venv no .gitignore: essa pasta nunca vai para o GitHub.',
    naoTestado: 'o tamanho da pasta.',
  },
  bibliotecas: {
    nome: 'Bibliotecas do curso (pip)', para: 'Instala o que não vem com o Python, como o Pandas. Instale com o ambiente virtual ativo.',
    tamanho: 'depende da biblioteca (palpite: Pandas e NumPy juntos, algumas dezenas de MB)',
    link: 'https://pip.pypa.io/en/stable/',
    passos: ['Com o .venv ativo: `python -m pip install pandas`', 'Instale só quando um exercício pedir.'],
    conferir: '`python -m pip show pandas` mostra o nome e a versão.',
    desinstalar: '`python -m pip uninstall pandas`, ou apague a pasta .venv inteira.',
    naoTestado: 'os comandos de conferir e desinstalar não estão na página oficial que foi conferida.',
  },
  ollama: {
    nome: 'Ollama e um modelo pequeno', para: 'Roda uma IA no seu computador, sem chave e sem pagar. É o que os exercícios "Com IA de verdade" usam.',
    tamanho: 'instalador: não informado na página oficial. O modelo llama3.2 baixa 2,0 GB (a versão llama3.2:1b, 1,3 GB).', tamanhoOk: true,
    link: 'https://ollama.com/download/windows',
    passos: ['Baixe pelo link "Download for Windows" e instale.', 'No PowerShell: `ollama run llama3.2` (baixa o modelo na primeira vez).'],
    conferir: 'Depois do download, o modelo responde no próprio terminal. Para sair, digite /bye.',
    desinstalar: 'Apague o modelo com `ollama rm llama3.2` e depois: Configurações do Windows > Aplicativos > Ollama > Desinstalar.',
    naoTestado: 'o "/bye", o "ollama rm" e o caminho para desinstalar.',
  },
  'chave-api': {
    nome: 'Chave de API (só se um exercício pedir uma IA na nuvem)', para: 'Uma senha que deixa o seu programa usar um serviço de IA pago. O curso usa o Ollama, que não precisa de chave.', opcional: true,
    tamanho: 'nada para baixar',
    passos: ['Crie a chave no site do próprio serviço que você for usar.', 'Guarde num arquivo .env (por exemplo, CHAVE=...) e coloque .env no .gitignore antes do primeiro commit.', 'No código, leia a chave do ambiente; nunca escreva a chave no código.'],
    conferir: 'No GitHub Desktop, o arquivo .env não aparece na lista de mudanças.',
    desinstalar: 'Apague a chave no painel do serviço quando não usar mais.',
    aviso: 'NUNCA coloque a chave no código nem suba para o GitHub. Se ela vazar, apague-a no painel do serviço e crie outra na hora.',
  },
};

const Ambiente = {
  itens: curso => (Catalogo.ambiente[curso.id] || []).map(i => typeof i === 'string' ? AMBIENTE_COMUM[i] && { id: i, ...AMBIENTE_COMUM[i] } : i).filter(i => i?.id),
  feito: id => Boolean(Estado.dados.ambiente[id]),
  marcar(id) { if (this.feito(id)) delete Estado.dados.ambiente[id]; else Estado.dados.ambiente[id] = chaveDia(); },
  contagem(curso) { const l = this.itens(curso).filter(i => !i.opcional); return { feitos: l.filter(i => this.feito(i.id)).length, total: l.length }; },
};

function telaAmbiente(curso) {
  const itens = Ambiente.itens(curso), { feitos, total } = Ambiente.contagem(curso);
  if (!itens.length) return `<div class="titulo-tela"><div><h1>Preparar ambiente</h1><p class="suave">Este curso ainda não tem uma lista do que instalar.</p></div></div>`;
  return `<div class="titulo-tela"><div><h1>Preparar ambiente</h1><p class="suave">O que instalar para acompanhar ${esc(curso.nome)}. Marque o que já tem: nada aqui trava o site.</p></div><span class="etiqueta">${feitos} de ${total}</span></div>
    ${barra(total ? feitos / total * 100 : 0, 'Itens instalados')}
    <ul class="ambiente">${itens.map(i => {
      const feito = Ambiente.feito(i.id);
      return `<li class="cartao ${feito ? 'feito' : ''}">
        <label class="ambiente-marca"><input type="checkbox" data-acao="marcarAmbiente" data-id="${esc(i.id)}" ${feito ? 'checked' : ''}><span>Já instalei</span></label>
        <h2>${esc(i.nome)}${i.opcional ? ' <small class="etiqueta">opcional</small>' : ''}</h2>
        <p>${esc(i.para)}</p>
        <dl class="ambiente-dados">
          ${i.versao ? `<div><dt>Versão</dt><dd>${esc(i.versao)} <small class="suave">(vista em ${AMBIENTE_CONFERIDO})</small></dd></div>` : ''}
          <div><dt>Download</dt><dd>${esc(i.tamanho)}${i.tamanhoOk ? ` <small class="suave">(confirmado na página oficial em ${AMBIENTE_CONFERIDO})</small>` : ''}</dd></div>
          ${i.link ? `<div><dt>Link oficial</dt><dd><a href="${esc(i.link)}" target="_blank" rel="noopener">${icone('externo')}${esc(i.link.replace(/^https:\/\//, ''))}</a></dd></div>` : ''}
        </dl>
        ${i.aviso ? `<p class="ambiente-aviso">${icone('alerta')}<span>${esc(i.aviso)}</span></p>` : ''}
        <details class="revelar" data-chave="amb-${esc(i.id)}" ${UI.aberto(`amb-${i.id}`)}><summary>${icone('lista')}Como instalar, conferir e desinstalar${icone('abrir', 'giro')}</summary><div>
          <ol class="passos-desafio">${i.passos.map(p => `<li>${formatar(p)}</li>`).join('')}</ol>
          <p><strong>Como conferir que funcionou:</strong></p>${formatar(i.conferir)}
          <p><strong>Como desinstalar:</strong></p>${formatar(i.desinstalar)}
          ${i.naoTestado ? `<p class="miudo">Não testado: ${esc(i.naoTestado)}</p>` : ''}
        </div></details></li>`;
    }).join('')}</ul>
    <p class="miudo">Links e versões conferidos nas páginas oficiais em ${AMBIENTE_CONFERIDO}. As instalações não foram testadas num computador de verdade; se uma tela estiver diferente, siga a página oficial.</p>`;
}

// Cartão curto para a tela Hoje: some quando tudo que é obrigatório estiver marcado.
function cartaoAmbiente(curso) {
  const { feitos, total } = Ambiente.contagem(curso);
  if (!total || feitos >= total) return '';
  return `<section class="cartao ambiente-resumo"><div><h2>Preparar ambiente</h2><p class="suave">${feitos} de ${total} itens instalados. O que baixar, para que serve e como conferir.</p></div>
    <a class="botao" href="#/${curso.id}/ambiente">${icone('ferramenta')}Ver o checklist</a></section>`;
}
