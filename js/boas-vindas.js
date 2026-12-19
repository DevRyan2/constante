/* =====================================================================
   BOAS-VINDAS: 3 passos para quem abre o site pela primeira vez
   ---------------------------------------------------------------------
   Escolher o curso, assistir ao primeiro vídeo e usar o Pomodoro.
   Tem "Pular". Quem já tem dados neste navegador não vê.
   Estado.dados.boasVindas: null (quem já usava), 'pendente' ou 'feito'.
   Só "Pular", o X, "Começar" e o link marcam como feito. Esc ou clicar fora
   só fecham por hoje: ela volta numa abertura do site em outro dia
   (SemEscolha, em js/util.js).
   ===================================================================== */

const PASSOS_BOAS_VINDAS = [
  { icone: 'mapa', titulo: 'Escolha um curso', texto: 'Na tela inicial ficam os cursos. Toque em um para ver as aulas, na ordem certa. Dá para trocar de curso quando quiser.' },
  { icone: 'play', titulo: 'Assista ao primeiro vídeo', texto: 'O vídeo toca aqui mesmo, no site. Quando você vê 90% dele, a aula fica marcada sozinha e a barra do curso anda.' },
  { icone: 'relogio', titulo: 'Use o Pomodoro', texto: 'É um relógio de foco: 25 minutos estudando e uma pausa curta. O tempo de foco vira as suas estatísticas e mantém o foguinho aceso.' },
];

const BoasVindas = {
  pendente: () => Estado.dados.boasVindas === 'pendente',
  // Pendente e não fechada sem escolha hoje: é a vez dela de aparecer.
  esperando: () => BoasVindas.pendente() && !SemEscolha.hoje('boasVindas'),
  terminar() { Estado.dados.boasVindas = 'feito'; Estado.salvar(); SemEscolha.limpar('boasVindas'); $('#novidades')?.close(); },
  abrir(i = 0) {
    const d = $('#novidades'), p = PASSOS_BOAS_VINDAS[i], ultimo = i === PASSOS_BOAS_VINDAS.length - 1;
    if (!d || !p) return;
    d.innerHTML = `<div class="pausa-cartao novidades-cartao boas-vindas" role="document">
      <button class="botao-icone pausa-fechar" data-bv="pular" aria-label="Pular">${icone('fechar')}</button>
      <p class="pausa-tipo">${icone('fogo')}Bem-vindo ao Constante</p>
      <span class="bv-icone">${icone(p.icone)}</span>
      <h2 id="novidades-titulo">${i + 1}. ${esc(p.titulo)}</h2>
      <p class="bv-texto">${esc(p.texto)}</p>
      <div class="bv-pontos" aria-label="Passo ${i + 1} de ${PASSOS_BOAS_VINDAS.length}">${PASSOS_BOAS_VINDAS.map((_, k) => `<i class="${k === i ? 'atual' : ''}"></i>`).join('')}</div>
      <div class="acoes"><button class="botao" data-bv="pular">Pular</button><button class="botao principal" data-bv="${ultimo ? 'fim' : 'proximo'}">${ultimo ? 'Começar' : 'Próximo'}</button></div>
      <p class="miudo"><a href="#/funcoes" data-bv="funcoes">Ver tudo o que o Constante faz</a></p>
    </div>`;
    d.onclick = e => {
      const b = e.target.closest('[data-bv]');
      if (!b) return;
      if (b.dataset.bv === 'proximo') return this.abrir(i + 1);
      this.terminar();
    };
    d.oncancel = () => SemEscolha.marcar('boasVindas');   // Esc (e clicar fora) fecham só por hoje, sem marcar como feito
    fecharAoClicarFora(d, '.pausa-cartao', () => { d.oncancel?.(); d.close(); });
    if (!d.open) { const devolverFoco = lembrarFoco(); d.onclose = () => devolverFoco(); d.showModal(); }
    $('[data-bv="proximo"], [data-bv="fim"]', d)?.focus();
  },
};
