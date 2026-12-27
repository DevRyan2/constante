/* =====================================================================
   SOBRE ESTE SITE (Ajustes, no fim, recolhido)
   ---------------------------------------------------------------------
   Mostra a versão que está rodando (js/versao.js: numero, "2.0", e o
   build, o contador que só cresce, em letras pequenas), a data em que ela foi
   preparada, o cache do modo sem internet em uso e, ao tocar em
   "Verificar atualização", se existe uma versão mais nova publicada.
   A versão sobe com a ferramenta ferramentas/subir-versao.py.
   ===================================================================== */

const Sobre = {
  resultado: '',   // a última resposta de "Verificar atualização"

  dataBonita: iso => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? 'desconhecida' : `${d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}, às ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`; },

  // "2.0 build 148". Quem compara versões usa sempre o build (site), nunca este texto.
  versao: v => `${esc(v.numero || v.site)}${v.numero ? ` <small class="suave">build ${esc(v.site)}</small>` : ''}`,

  cartao() {
    const v = typeof VERSAO === 'object' ? VERSAO : { site: '?', cache: '?', data: '' };
    // Para quem não é o dono: só a versão e as novidades. Os detalhes técnicos ficam no modo dono.
    if (!Dono.ligado()) return `<section class="cartao sobre-site" id="sobre-site"><h2>Sobre este site</h2><p class="suave">Versão ${this.versao(v)}, de ${esc(this.dataBonita(v.data).split(',')[0])}.</p>
      <div class="acoes"><button class="botao" data-acao="verNovidades">${icone('faisca')}Ver novidades</button></div></section>`;
    return `<details class="cartao sobre-site" id="sobre-site" data-chave="sobre-site" ${UI.aberto('sobre-site')}><summary><h2>Sobre este site</h2>${icone('abrir', 'giro')}</summary>
      <dl class="sobre-lista">
        <div><dt>Versão do site</dt><dd>${this.versao(v)}</dd></div>
        <div><dt>Preparada em</dt><dd>${esc(this.dataBonita(v.data))}</dd></div>
        <div><dt>Modo sem internet</dt><dd id="sobre-cache">${esc(v.cache)}</dd></div>
      </dl>
      <p class="miudo">A data é de quando o código foi preparado, não de quando foi enviado ao GitHub. A prova do envio é esta versão aparecer no site publicado.</p>
      <div class="acoes"><button class="botao" data-acao="verificarAtualizacao">${icone('trocar')}Verificar atualização</button><button class="botao" data-acao="verNovidades">${icone('faisca')}Ver novidades</button></div>
      <p class="sobre-resultado" role="status">${this.resultado}</p>
    </details>`;
  },

  // Depois de desenhar Ajustes: conta qual cache do modo sem internet está guardado neste navegador.
  async preencher() {
    const caixa = $('#sobre-cache');
    if (!caixa || !('caches' in window)) return;
    try {
      const nomes = (await caches.keys()).filter(n => n.startsWith('constante-'));
      const ok = nomes.includes(VERSAO.cache);
      caixa.textContent = !nomes.length ? 'ainda não guardado neste navegador' : ok ? `${VERSAO.cache} (o desta versão)` : `${nomes.join(', ')} (vai trocar para ${VERSAO.cache} na próxima abertura)`;
    } catch { /* sem acesso ao cache: fica o nome esperado */ }
  },

  mostrar(html) {
    this.resultado = html;
    const p = $('.sobre-resultado');
    if (p) p.innerHTML = html;
  },

  // Busca o versao.js publicado, sem cache, e compara com o que está rodando.
  async verificar() {
    if (!navigator.onLine) return this.mostrar('Sem internet para verificar.');
    this.mostrar('Verificando…');
    try {
      // "verificar" no endereço faz o modo sem internet deixar este pedido passar direto (veja sw.js).
      const resposta = await fetch(`js/versao.js?verificar=${Date.now()}`, { cache: 'no-store' });
      if (!resposta.ok) throw new Error(resposta.status);
      const texto = await resposta.text(), site = Number(texto.match(/site:\s*(\d+)/)?.[1]), numero = texto.match(/numero:\s*'([\d.]+)'/)?.[1], data = texto.match(/data:\s*'([^']*)'/)?.[1];
      if (!site) throw new Error('formato');
      if (site > VERSAO.site) return this.mostrar(`Há uma versão nova (${numero || site}, preparada em ${esc(this.dataBonita(data))}). <button class="botao principal" data-acao="atualizarAgora">Atualizar agora</button>`);
      this.mostrar(`${icone('certo')} Você está na versão mais recente (${VERSAO.numero || VERSAO.site}).`);
    } catch {
      this.mostrar('Sem internet para verificar.');
    }
  },

  // Pede ao navegador o service worker novo e recarrega a página.
  async atualizarAgora() {
    this.mostrar('Atualizando…');
    try {
      const registro = await navigator.serviceWorker?.getRegistration();
      await registro?.update();
      // Espera o novo assumir (no máximo 5 s): recarregar no meio da troca podia deixar um arquivo sem carregar.
      const novo = registro?.installing || registro?.waiting;
      if (novo && novo.state !== 'activated') await Promise.race([new Promise(ok => novo.addEventListener('statechange', () => { if (novo.state === 'activated') ok(); })), new Promise(ok => setTimeout(ok, 5000))]);
    } catch { /* segue mesmo assim */ }
    location.reload();
  },
};
