/* =====================================================================
   CHECKLIST DE CARREIRA (#/carreira/checklist)
   ---------------------------------------------------------------------
   Três listas que você marca: GitHub, LinkedIn e Currículo. O site não
   verifica nada. Para mudar um item, edite [id, texto, dica de uma linha].
   ===================================================================== */

const LISTAS_CARREIRA = {
  github: ['GitHub', [
    ['perfil', 'Perfil com foto e uma frase sobre você', 'Use o mesmo nome do currículo, para a pessoa saber que é você.'],
    ['readme', 'README do perfil publicado', 'A aba "README do perfil" monta o texto.'],
    ['fixados', 'Melhores projetos fixados no topo', 'No seu perfil, use "Customize your pins".'],
    ['projetos', 'Projetos com README e link no ar', 'Dois ou três completos valem mais que muitos pela metade.'],
    ['sensiveis', 'Nenhum dado sensível nos repositórios', 'Procure senhas, chaves e arquivos .env, também nos commits antigos.'],
  ]],
  linkedin: ['LinkedIn', [
    ['foto', 'Foto simples, com o rosto visível', 'Fundo liso e boa luz bastam.'],
    ['titulo', 'Título com a área que você busca', 'Ex.: "Estudante de programação | Estágio em back-end".'],
    ['resumo', 'Resumo curto preenchido', 'Aproveite o objetivo do currículo e acrescente um projeto.'],
    ['projetos', 'Projetos e habilidades preenchidos', 'Os mesmos do currículo, com links.'],
    ['contato', 'Contato visível', 'Confira o e-mail em "Informações de contato".'],
  ]],
  curriculo: ['Currículo', [
    ['texto', 'PDF com texto selecionável', 'Abra o PDF e tente selecionar uma frase com o mouse.'],
    ['pagina', 'Uma página só', 'O quadro "Conferir", na aba Currículo, avisa se passar.'],
    ['semfoto', 'Sem foto', 'Deixa espaço para o que importa e facilita a triagem automática.'],
    ['vaga', 'Versão ajustada à vaga', 'Compare na aba "Adaptar para uma vaga" e salve uma versão.'],
  ]],
};

const ChecklistCarreira = {
  marcados(id) { const x = Curriculo.d().listas[id]; return LISTAS_CARREIRA[id][1].filter(([k]) => x[k]).length; },
  marcar(id, item, sim) {
    const { listas } = Curriculo.d();
    listas[id] = Object.fromEntries(LISTAS_CARREIRA[id][1].filter(([k]) => k === item ? sim : listas[id][k]).map(([k]) => [k, true]));
  },
  // Só suas: não vão para o perfil público (conquistaPublica, em js/caderno.js) e nunca
  // aparecem no currículo, no portfólio ou no README.
  conquistas: unica => [
    unica('carreira-curriculo', 'Projetos', 'Currículo pronto', 'nota', ChecklistCarreira.marcados('curriculo') === LISTAS_CARREIRA.curriculo[1].length, 'Completar a lista do currículo no checklist de carreira', 1),
    unica('carreira-projeto', 'Projetos', 'Projeto pronto para recrutador', 'bandeira', Projetos.lista().some(p => Portfolio.prontos(p.id) === PRONTO_RECRUTADOR.length), 'Completar os 7 itens de "Para recrutador" em um projeto', 2),
  ],
};

function abaChecklist() {
  return `<p class="suave">Uma lista para você marcar. O site não verifica nada.</p>${Object.entries(LISTAS_CARREIRA).map(([id, [nome, itens]]) => {
    const n = ChecklistCarreira.marcados(id), x = Curriculo.d().listas[id];
    return `<section class="cartao lista-carreira"><div class="titulo-secao"><h2>${nome}</h2><span class="suave">${n} de ${itens.length}</span></div>
      <div class="barra-carreira" role="progressbar" aria-label="${nome}" aria-valuemin="0" aria-valuemax="${itens.length}" aria-valuenow="${n}"><i style="width:${n / itens.length * 100}%"></i></div>
      <ul class="criterios">${itens.map(([k, texto, dica]) => `<li><label><input type="checkbox" data-mudou="listaCarreira" data-id="${id}|${k}" ${x[k] ? 'checked' : ''}><span>${esc(texto)}<small>${esc(dica)}</small></span></label></li>`).join('')}</ul></section>`;
  }).join('')}`;
}
ABAS_CARREIRA.push(['checklist', 'Checklist', () => abaChecklist()]);
MudancasDaCarreira.listaCarreira = (_, chave, el) => { const [id, item] = chave.split('|'); ChecklistCarreira.marcar(id, item, el.checked); Estado.salvar(); mudou(); };
