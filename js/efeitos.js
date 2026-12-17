/* =====================================================================
   EFEITOS VISUAIS
   ---------------------------------------------------------------------
   Os efeitos completos só ligam em tela grande com mouse. Quando ligam,
   o <html> ganha a classe "efeitos", e css/efeitos.css faz o resto.

   Se o sistema pedir menos movimento, o site fica parado (classe "calmo").
   Em Ajustes > Aparência dá para escolher diferente: 'auto' segue o
   sistema, 'ligados' e 'desligados' valem só para este site.

   Para rodar liso, tudo aqui anima só "transform" e "opacity": a placa de
   vídeo cuida disso sem o navegador refazer o desenho da página.
   ===================================================================== */

const Efeitos = {
  tela: matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)'),
  sistemaCalmo: matchMedia('(prefers-reduced-motion: reduce)'),
  calmo() {
    const escolha = Estado.dados.config.efeitos;
    return escolha === 'desligados' || (escolha !== 'ligados' && this.sistemaCalmo.matches);
  },
  completos() { return this.tela.matches && !this.calmo(); },

  atualizar() {
    document.documentElement.classList.toggle('efeitos', this.completos());
    document.documentElement.classList.toggle('calmo', this.calmo());
  },
  ligar() {
    this.tela.addEventListener('change', () => this.atualizar());
    this.sistemaCalmo.addEventListener('change', () => this.atualizar());
    this.atualizar();
    this.criarFundo();
    this.ligarCartoes();
    this.ligarConquistas();
  },

  // Conquistas com "peso": o cartão inclina seguindo o mouse e o reflexo acompanha (CSS: .selo-cartao.inclinado).
  // Só com mouse e com os efeitos ligados; no toque e com "menos movimento", nada disso acontece.
  // No máximo uma atualização por quadro, para a tela não ficar lenta.
  ligarConquistas() {
    const fino = matchMedia('(hover: hover) and (pointer: fine)');
    let alvo = null, evento = null, quadro = 0;
    const soltar = () => { alvo?.classList.remove('inclinado'); alvo = null; };   // a volta devagar ("assentar") vem do CSS
    const aplicar = () => {
      quadro = 0;
      if (!alvo || !evento || !alvo.isConnected) return soltar();
      const r = alvo.getBoundingClientRect(), x = (evento.clientX - r.left) / r.width, y = (evento.clientY - r.top) / r.height;
      const graus = alvo.classList.contains('bloqueada') ? 3 : alvo.classList.contains('rar-3') ? 10 : 7;   // lendária mais intensa, bloqueada discreta
      alvo.style.setProperty('--rx', `${((0.5 - y) * graus).toFixed(2)}deg`);
      alvo.style.setProperty('--ry', `${((x - 0.5) * graus).toFixed(2)}deg`);
      alvo.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
      alvo.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
      alvo.classList.add('inclinado');
    };
    document.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || !fino.matches || this.calmo()) return soltar();
      const cartao = e.target.closest?.('.selos .selo-cartao') || null;
      if (cartao !== alvo) soltar();
      alvo = cartao;
      if (!alvo) return;
      evento = e;
      quadro ||= requestAnimationFrame(aplicar);
    }, { passive: true });
    document.addEventListener('pointerleave', soltar);
    addEventListener('blur', soltar);
  },
  // Sem este aviso, quem desligou as animações do Windows acharia que os efeitos não funcionam.
  perguntar() {
    const c = Estado.dados.celebrados;
    if (!this.sistemaCalmo.matches || !this.tela.matches || Estado.dados.config.efeitos !== 'auto' || c.efeitos) return;
    // Pergunta uma vez só, mesmo sem resposta. Para mudar depois: Ajustes > Aparência.
    c.efeitos = true;
    Estado.salvar();
    const escolher = valor => () => { Estado.dados.config.efeitos = valor; Estado.salvar(); this.atualizar(); rotaAnterior = ''; desenhar(); };
    Interface.aviso('Seu sistema pede menos movimento, então os efeitos visuais estão desligados. Quer ligar só neste site?', '', { tempo: 0, acoes: [{ texto: 'Ligar efeitos', fazer: escolher('ligados') }, { texto: 'Deixar sem', fazer: escolher('auto') }] });
  },

  /* ---------- fundo: manchas de cor e partículas ---------- */

  // As partículas são criadas uma vez só. A cor vem de --acento, então muda com o curso.
  criarFundo() {
    const r = sorteador(2026);
    $('#fundo').innerHTML = `<b></b><b></b><b></b>${Array.from({ length: 22 }, () => `<i style="left:${r.int(0, 100)}%;top:${r.int(10, 100)}%;--t:${r.int(16, 34)}s;--a:-${r.int(0, 34)}s;--x:${r.int(-60, 60)}px;--e:${(0.5 + r.prox()).toFixed(2)}"></i>`).join('')}`;
  },

  /* ---------- cartões de curso: inclinação e brilho ---------- */

  ligarCartoes() {
    let cartao = null, ponto = null, marcado = false;
    const soltar = () => { if (cartao) { cartao.style.removeProperty('transform'); cartao.classList.remove('tocado'); } cartao = null; };
    const aplicar = () => {
      marcado = false;
      if (!cartao?.isConnected || !ponto) return;
      const r = cartao.getBoundingClientRect(), x = limitar((ponto.x - r.left) / r.width, 0, 1), y = limitar((ponto.y - r.top) / r.height, 0, 1);
      const graus = cartao.classList.contains('ativo') ? 5 : 8;
      cartao.style.transform = `perspective(900px) rotateX(${((0.5 - y) * graus).toFixed(2)}deg) rotateY(${((x - 0.5) * graus).toFixed(2)}deg) translateY(-6px)`;
      $('.brilho', cartao).style.transform = `translate(${(x * cartao.offsetWidth).toFixed(0)}px, ${(y * cartao.offsetHeight).toFixed(0)}px)`;
    };
    document.addEventListener('pointermove', e => {
      if (!this.completos()) return;
      const alvo = e.target.closest?.('.curso-cartao') || null;
      if (alvo !== cartao) { soltar(); cartao = alvo; cartao?.classList.add('tocado'); }
      if (!cartao) return;
      ponto = { x: e.clientX, y: e.clientY };
      if (!marcado) { marcado = true; requestAnimationFrame(aplicar); }   // no máximo uma conta por quadro
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', soltar);
  },

  /* ---------- troca de página ---------- */

  // O navegador fotografa a tela antiga e a nova e faz a passagem entre as duas.
  trocarPagina(desenharNova) {
    if (!this.completos() || !document.startViewTransition || document.hidden) return desenharNova();
    const passagem = document.startViewTransition(desenharNova);
    // Trocar de página rápido cancela a passagem anterior. Isso é normal, não é erro.
    for (const fase of ['ready', 'finished']) passagem[fase].catch(() => {});
  },

  /* ---------- depois de desenhar ---------- */

  depoisDeDesenhar(trocou) {
    this.animarNumeros(trocou);
    this.animarBarras(trocou);
    if (trocou) this.entrar();
  },

  // Cada bloco surge quando aparece na tela, um pouquinho depois do anterior.
  entrar() {
    this.olheiro?.disconnect();
    if (!this.completos() || document.hidden || !('IntersectionObserver' in window)) return;
    const grupos = '.grade, .cursos, .selos, .mapa, .ajustes, .inicio-hero, .inicio-cursos, section:has(> .selos)';
    const blocos = $$('.tela > *, .grade > *, .cursos > *, .selos > *, .mapa > li, .ajustes > *, .inicio-hero > *, .painel > *').filter(el => !el.matches(grupos) && el.offsetParent);
    this.olheiro = new IntersectionObserver(vistos => {
      vistos.filter(v => v.isIntersecting).forEach((v, i) => {
        this.olheiro.unobserve(v.target);
        v.target.style.removeProperty('opacity');
        v.target.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: Math.min(i, 8) * 55, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'backwards' });
      });
    }, { rootMargin: '0px 0px -30px' });
    blocos.forEach(el => { el.style.opacity = 0; this.olheiro.observe(el); });
    // Garantia: se o navegador atrasar a animação, o que está à vista aparece mesmo assim.
    setTimeout(() => blocos.forEach(el => { if (el.getBoundingClientRect().top < innerHeight) el.style.removeProperty('opacity'); }), 1200);
  },

  // Guarda o último valor de cada número para subir a partir dele.
  numeros: new Map(),
  animarNumeros(trocou) {
    for (const el of $$('.contar')) {
      const valor = Number(el.dataset.valor), chave = el.dataset.chaveNum, antes = this.numeros.get(chave);
      const inicio = trocou && !('fixo' in el.dataset) ? 0 : antes ?? valor;
      this.numeros.set(chave, valor);
      if (inicio === valor || this.calmo() || document.hidden) continue;
      const formato = FORMATOS[el.dataset.formato], comeco = performance.now(), tempo = trocou ? 900 : 600;
      const passo = agora => {
        const t = limitar((agora - comeco) / tempo, 0, 1);
        el.textContent = formato(t === 1 ? valor : inicio + (valor - inicio) * (1 - (1 - t) ** 3));
        if (t < 1 && el.isConnected) requestAnimationFrame(passo);
      };
      passo(comeco);
    }
  },

  barras: new Map(),
  animarBarras(trocou) {
    for (const el of $$('.barra')) {
      const pct = Number(el.dataset.pct), chave = el.getAttribute('aria-label'), antes = this.barras.get(chave);
      const inicio = trocou && !el.closest('.topo') ? 0 : antes ?? pct;
      this.barras.set(chave, pct);
      if (inicio === pct || this.calmo()) continue;
      el.firstElementChild.animate([{ transform: `translateX(${inicio - 100}%)` }, { transform: `translateX(${pct - 100}%)` }], { duration: 900, easing: 'cubic-bezier(.2, .8, .2, 1)' });
    }
  },

  /* ---------- aula concluída ---------- */

  // Um estouro pequeno no lugar do clique e o "+1,35%" subindo.
  aula(origem, texto) {
    if (this.calmo()) return;
    const x = origem ? origem.left + origem.width / 2 : innerWidth / 2, y = origem ? origem.top + origem.height / 2 : innerHeight / 2;
    Interface.confete({ x, y, largura: 20, quantidade: this.completos() ? 46 : 18, forca: 0.6 });
    const el = document.createElement('div');
    el.className = 'ganho';
    el.textContent = texto;
    el.style.left = `${limitar(x, 50, innerWidth - 50)}px`;
    el.style.top = `${y}px`;
    document.body.append(el);
    setTimeout(() => el.remove(), 1300);
  },
};
