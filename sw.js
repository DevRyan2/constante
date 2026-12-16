/* =====================================================================
   SERVICE WORKER: deixa o site instalável e faz ele abrir sem internet.
   Com internet, busca sempre a versão nova. Sem internet, usa a guardada.
   Assim você edita um arquivo e vê a mudança ao recarregar a página.
   ===================================================================== */
const CAIXA = 'constante-v7';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const nomes = await caches.keys();
    await Promise.all(nomes.filter(n => n.startsWith('constante-') && n !== CAIXA).map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});

// A página manda a lista de arquivos que usou. Não é preciso manter a lista aqui.
self.addEventListener('message', e => {
  if (!e.data?.guardar) return;
  e.waitUntil(caches.open(CAIXA).then(caixa => Promise.allSettled([...new Set(e.data.guardar)].map(url => caixa.add(url)))));
});

self.addEventListener('fetch', e => {
  const { request } = e, url = new URL(request.url);
  if (request.method !== 'GET') return;
  // Letras e miniaturas do YouTube não mudam: guarda uma vez e usa sempre.
  const fixos = /fonts\.(googleapis|gstatic)\.com$|^i\.ytimg\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !fixos) return;

  e.respondWith((async () => {
    const caixa = await caches.open(CAIXA);
    const guardado = () => caixa.match(request, { ignoreSearch: url.origin === location.origin });
    if (fixos) { const copia = await guardado(); if (copia) return copia; }
    try {
      // 'no-cache' confere se o arquivo mudou, para nunca misturar versão velha com nova.
      const resposta = await fetch(request, fixos ? {} : { cache: 'no-cache' });
      if (resposta.ok) caixa.put(request, resposta.clone());
      return resposta;
    } catch (erro) {
      const copia = await guardado() || (request.mode === 'navigate' && await caixa.match('./'));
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
