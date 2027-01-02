/* =====================================================================
   SERVICE WORKER: deixa o site instalável e faz ele abrir sem internet.
   Com internet, busca sempre a versão nova. Sem internet, usa a guardada.
   Assim você edita um arquivo e vê a mudança ao recarregar a página.
   Todos os caminhos são relativos a este arquivo: funciona na raiz do site
   e numa subpasta do GitHub Pages, como /constante/.
   ===================================================================== */
const CAIXA = 'constante-v156';   // mude junto com o ?v= do index.html
// O deck de Inglês (cursos/ingles/deck/a1.json?h=..., e as coleções slang.json e phrasal.json) fica numa caixa só dele, que NÃO é trocada a cada versão do site:
// o endereço já leva o resumo do conteúdo (?h=), então só muda quando o deck muda. O índice segue o caminho normal.
const CAIXA_DECK = 'deck-ingles';
const ehNivelDoDeck = url => /\/cursos\/ingles\/deck\/(a1|a2|b1|b2|slang|phrasal)\.json$/.test(new URL(url).pathname);   // níveis e coleções (cada um com o seu ?h=)
// O conteúdo do Vestibular Cederj e do Química e Física (cursos/cederj/*.json?h=... e cursos/quimfis/*.json?h=...) segue a mesma regra, em outra caixa.
const CAIXA_CEDERJ = 'dados-cederj';
// Os PDFs das provas (provas/2023.1.pdf?h=...) são pesados: nunca entram na carga inicial. Cada um só é guardado quando a prova dele abre.
const CAIXA_PROVAS = 'provas-cederj';
const ehProva = url => /\/provas\/\d{4}\.\d\.pdf$/.test(new URL(url).pathname);
// O leitor de PDF (vendor/pdfjs/) também: só entra quando a primeira prova abre num celular. O número é o da versão do PDF.js.
const CAIXA_LEITOR = 'leitor-pdf-6.5.438';
const caixaPropria = url => new URL(url).pathname.includes('/vendor/pdfjs/') ? CAIXA_LEITOR : ehNivelDoDeck(url) ? CAIXA_DECK : ehProva(url) ? CAIXA_PROVAS : /\/cursos\/(cederj|quimfis)\/\w+\.json$/.test(new URL(url).pathname) ? CAIXA_CEDERJ : '';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const nomes = await caches.keys();
    await Promise.all(nomes.filter(n => (n.startsWith('constante-') && n !== CAIXA) || (n.startsWith('leitor-pdf-') && n !== CAIXA_LEITOR)).map(n => caches.delete(n)));   // a caixa do deck não começa com constante-
    await self.clients.claim();
  })());
});

const doSite = url => new URL(url).origin === location.origin;

// Guarda uma resposta. Para arquivos do site, apaga antes as outras versões do mesmo arquivo
// (js/app.js?v=23 sai quando chega js/app.js?v=24), para nunca misturar versão velha com nova sem internet.
async function guardar(caixa, pedido, resposta) {
  if (doSite(pedido.url)) {
    for (const velho of await caixa.keys(pedido, { ignoreSearch: true })) if (velho.url !== pedido.url) await caixa.delete(velho);
  }
  await caixa.put(pedido, resposta);
}
// Procura primeiro o endereço exato. Só depois, para arquivos do site, ignora o "?v=".
async function achar(caixa, pedido) {
  return await caixa.match(pedido) || (doSite(pedido.url) ? caixa.match(pedido, { ignoreSearch: true }) : undefined);
}

// O leitor de PDF do navegador pede o arquivo em pedaços quando o servidor aceita. A cópia guardada diz que vai inteira, para abrir sem internet.
const inteiro = r => new Response(r.body, { status: 200, headers: { 'Content-Type': 'application/pdf', ...(r.headers.get('Content-Length') && !r.headers.get('Content-Encoding') ? { 'Content-Length': r.headers.get('Content-Length') } : {}) } });

// A página manda a lista de arquivos que usou. Não é preciso manter a lista aqui.
self.addEventListener('message', e => {
  if (!e.data?.guardar) return;
  const permitido = url => doSite(url) || /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(url);   // nunca o YouTube
  e.waitUntil(Promise.all([CAIXA, CAIXA_DECK, CAIXA_CEDERJ, CAIXA_PROVAS, CAIXA_LEITOR].map(async n => [n, await caches.open(n)])).then(pares => new Map(pares)).then(caixas => Promise.allSettled([...new Set(e.data.guardar)].filter(permitido).map(async url => {
    const caixa = caixas.get(caixaPropria(url) || CAIXA);   // o deck, o Cederj, as provas e o leitor de PDF têm caixa própria
    if (await caixa.match(url)) return;   // já está guardado nesta versão
    const pedido = new Request(url), resposta = await fetch(pedido, doSite(url) ? { cache: 'no-cache' } : {});
    if (resposta.ok) await guardar(caixa, pedido, resposta);
  }))));
});

self.addEventListener('fetch', e => {
  const { request } = e, url = new URL(request.url);
  if (request.method !== 'GET') return;
  // "Verificar atualização" (Ajustes > Sobre este site) vai direto à internet: sem internet, falha e o site avisa.
  if (url.searchParams.has('verificar')) return;
  // As letras não mudam: guarda uma vez e usa sempre.
  // Nada do YouTube passa por aqui (player, API e miniaturas): o navegador busca direto, sem cache do site.
  const fixos = /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !fixos) return;
  // Nível do deck e conteúdo do Cederj: usa a cópia guardada (o endereço muda quando o conteúdo muda). Sem cópia, busca e guarda,
  // tirando as versões antigas do mesmo arquivo.
  if (caixaPropria(request.url)) {
    e.respondWith((async () => {
      const caixa = await caches.open(caixaPropria(request.url)), copia = await caixa.match(request);
      if (copia) return ehProva(request.url) ? inteiro(copia) : copia;
      const resposta = await fetch(request);
      if (resposta.status === 200) e.waitUntil(guardar(caixa, request, resposta.clone()));   // 206 é só um pedaço: não serve de cópia
      return resposta;
    })());
    return;
  }

  e.respondWith((async () => {
    const caixa = await caches.open(CAIXA);
    if (fixos) { const copia = await caixa.match(request); if (copia) return copia; }
    try {
      // 'no-cache' confere se o arquivo mudou, para nunca misturar versão velha com nova.
      const resposta = await fetch(request, fixos ? {} : { cache: 'no-cache' });
      if (resposta.ok) e.waitUntil(guardar(caixa, request, resposta.clone()));
      return resposta;
    } catch (erro) {
      // Sem internet. Para abrir a página, serve "/constante/" ou "/constante/index.html", o que estiver guardado.
      const copia = await achar(caixa, request) || (request.mode === 'navigate' && (await caixa.match('./') || await caixa.match('./index.html')));
      if (copia) return copia;
      throw erro;
    }
  })());
});

// Clicar na notificação traz o site para a frente e avisa a página: com um vídeo em tela cheia, ela já continua o foco (Aviso.clicou).
self.addEventListener('notificationclick', e => {
  const marca = e.notification.tag;
  e.notification.close();
  e.waitUntil((async () => {
    const janelas = await self.clients.matchAll({ type: 'window' });
    if (janelas.length) { janelas[0].postMessage({ notificacao: marca }); return janelas[0].focus(); }
    return self.clients.openWindow('./');
  })());
});
