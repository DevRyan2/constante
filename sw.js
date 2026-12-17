/* =====================================================================
   SERVICE WORKER: deixa o site instalável e faz ele abrir sem internet.
   Com internet, busca sempre a versão nova. Sem internet, usa a guardada.
   Assim você edita um arquivo e vê a mudança ao recarregar a página.
   Todos os caminhos são relativos a este arquivo: funciona na raiz do site
   e numa subpasta do GitHub Pages, como /constante/.
   ===================================================================== */
const CAIXA = 'constante-v27';   // mude junto com o ?v= do index.html

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const nomes = await caches.keys();
    await Promise.all(nomes.filter(n => n.startsWith('constante-') && n !== CAIXA).map(n => caches.delete(n)));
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

// A página manda a lista de arquivos que usou. Não é preciso manter a lista aqui.
self.addEventListener('message', e => {
  if (!e.data?.guardar) return;
  const permitido = url => doSite(url) || /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(url);   // nunca o YouTube
  e.waitUntil(caches.open(CAIXA).then(caixa => Promise.allSettled([...new Set(e.data.guardar)].filter(permitido).map(async url => {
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

// Clicar na notificação traz o site para a frente.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const janelas = await self.clients.matchAll({ type: 'window' });
    if (janelas.length) return janelas[0].focus();
    return self.clients.openWindow('./');
  })());
});
