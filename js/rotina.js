/* =====================================================================
   ROTINA: uma tela com três abas (prompt H)
   ---------------------------------------------------------------------
   Plano se-então (uma decisão sua), Meu plano (o dia de descanso) e o
   Melhor horário (uma estatística). Só ORGANIZA: as três continuam
   sendo funções diferentes, com a mesma lógica e os mesmos dados de
   antes (Estado.dados.plano, config.descanso e js/melhor-horario.js).
   Elas também continuam onde estavam (Ajustes > Avançado, Estatísticas).

   Endereços: #/rotina, #/rotina/plano, #/rotina/descanso, #/rotina/horario.
   Os curtos #/plano, #/descanso e #/horario abrem a aba certa (js/app.js).
   ===================================================================== */

const ABAS_ROTINA = [['plano', 'Plano se-então', 'agenda'], ['descanso', 'Meu plano', 'lua'], ['horario', 'Melhor horário', 'sol']];

function telaRotina() {
  const { id } = rota(), aba = ABAS_ROTINA.some(([x]) => x === id) ? id : 'plano';
  const abas = `<nav class="grupo abas-rotina" aria-label="Partes da rotina">${ABAS_ROTINA.map(([x, nome, ic]) => `<a href="#/rotina/${x}" ${x === aba ? 'aria-current="page"' : ''}>${icone(ic)}${nome}</a>`).join('')}</nav>`;
  return `<div class="titulo-tela"><div><h1>Rotina</h1><p class="suave">Quando estudar e quando descansar. Tudo aqui é opcional e muda quando você quiser.</p></div></div>
    ${abas}<div class="rotina-corpo">${({ plano: rotinaPlano, descanso: rotinaDescanso, horario: rotinaHorario })[aba]()}</div>`;
}

// Plano se-então: a mesma frase e os mesmos botões do cartão "Meu plano" do Hoje.
function rotinaPlano() {
  const p = Estado.dados.plano;
  if (!apoio().plano) return `<section class="cartao"><h2>Plano se-então</h2><p class="suave">Está desligado. Para usar, ligue em Ajustes > Avançado > Plano, porquê e descanso.</p><div class="acoes"><a class="botao" href="#/ajustes/avancado">${icone('ajustes')}Abrir Ajustes</a></div></section>`;
  return `<section class="cartao plano">${cartaoPlano()}</section>
    <section class="cartao"><h2>Como funciona</h2><p class="suave">Você decide antes: "Se eu terminar o jantar, então eu estudo 25 minutos no quarto." Decidir a hora e o lugar ajuda muito a começar, principalmente nos dias difíceis.</p>
      ${p.criadoEm ? chaveLiga('Lembrar no horário do plano', 'lembrar', p.lembrar, 'No máximo 1 por dia, e só com o site aberto').replace('data-config="lembrar"', 'data-mudou="lembrar"') : ''}</section>`;
}

// Meu plano: o dia de descanso da semana (a mesma escolha de Ajustes e do formulário do plano).
function rotinaDescanso() {
  const a = apoio(), { dia } = Estado.dados.config.descanso, usado = Progresso.descansoUsado();
  if (!a.descanso) return `<section class="cartao"><h2>Meu plano</h2><p class="suave">O descanso planejado está desligado. Para usar, ligue em Ajustes > Avançado > Plano, porquê e descanso.</p><div class="acoes"><a class="botao" href="#/ajustes/avancado">${icone('ajustes')}Abrir Ajustes</a></div></section>`;
  return `<section class="cartao"><h2>Meu dia de descanso</h2>
      <p class="suave">Um dia por semana sem estudar, sem perder a sequência. Descansar também faz parte do plano.</p>
      <label class="campo"><span>Meu dia de descanso na semana</span><select data-mudou="descanso">${opcoesDescanso()}</select></label>
      <p class="miudo">${dia === '' ? 'Sem dia fixo. Mesmo assim, "Hoje foi difícil" deixa usar o descanso da semana.' : `Seu descanso é ${DIAS_INTEIROS[Number(dia)]}.`} ${usado ? 'O descanso desta semana já foi usado.' : 'O descanso desta semana ainda está livre.'}</p></section>
    <section class="cartao"><h2>Se faltar um dia</h2><p class="suave">Os congeladores cobrem o dia sozinhos. Livres neste mês: ${Progresso.congeladoresRestantes()}. Guardados: ${Progresso.congeladoresGuardados()}.</p><div class="acoes"><a class="botao" href="#/ajustes/avancado">${icone('ajustes')}Congeladores em Ajustes</a></div></section>`;
}

// Melhor horário: o mesmo cartão das Estatísticas.
function rotinaHorario() {
  return `${cartaoMelhorHorario()}<p class="miudo">Ele também aparece em Estatísticas. É só uma conta: nada aqui muda o seu plano sem você pedir.</p>`;
}
