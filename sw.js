const CACHE_NAME = 'mi-asistente-app-v2';
const PRECACHE_ASSETS = [
  './index.html',
  './manifest.webmanifest?v=2',
  './icon-192.png?v=2',
  './icon-512.png?v=2'
  // Si ya confirmaste los nombres exactos de tus iconos, descoméntalos aquí:
  // './assets/icons/icon-192.png',
  // './assets/icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        PRECACHE_ASSETS.map((url) =>
          cache.add(new Request(url, { cache: 'reload' }))
        )
      )
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // No cachear llamadas a APIs externas
  if (url.origin !== self.location.origin) return;

  // Network-first para navegaciones / HTML (evita quedar atrapado en un 404 o versión vieja)
  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request).then((res) => res || caches.match('./index.html')))
    );
    return;
  }

  // Cache-first con actualización en segundo plano para assets estáticos
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
(() => {
  const $ = (id) => document.getElementById(id);

  function makeWdlIconDataUrl(size) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    const pad = size * 0.06;
    const rad = size * 0.22;

    ctx.fillStyle = '#0e1217';
    ctx.fillRect(0, 0, size, size);

    ctx.beginPath();
    ctx.roundRect(pad, pad, size - pad * 2, size - pad * 2, rad);
    ctx.fillStyle = '#151b23';
    ctx.fill();
    ctx.lineWidth = Math.max(4, size * 0.03);
    ctx.strokeStyle = '#c89d66';
    ctx.stroke();

    ctx.fillStyle = '#c89d66';
    ctx.font = `800 ${Math.round(size * 0.54)}px system-ui,-apple-system,sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('W', size / 2, size * 0.54);
    return c.toDataURL('image/png');
  }

  function applyWdlFallbackIcons() {
    const icon192 = makeWdlIconDataUrl(192);
    const icon512 = makeWdlIconDataUrl(512);

    const fav = document.querySelector('link[rel="icon"]');
    const apple = document.querySelector('link[rel="apple-touch-icon"]');
    if (fav && !fav.dataset.wdlChecked) {
      fav.dataset.wdlChecked = '1';
      fetch(fav.href, { cache: 'no-store' })
        .then((r) => { if (!r.ok) fav.href = icon192; })
        .catch(() => { fav.href = icon192; });
    }
    if (apple && !apple.dataset.wdlChecked) {
      apple.dataset.wdlChecked = '1';
      fetch(apple.href, { cache: 'no-store' })
        .then((r) => { if (!r.ok) apple.href = icon192; })
        .catch(() => { apple.href = icon192; });
    }

    window.descargarIconosWDL = () => {
      [[192, 'icon-192.png'], [512, 'icon-512.png']].forEach(([sz, name]) => {
        const a = document.createElement('a');
        a.href = makeWdlIconDataUrl(sz);
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
      });
    };
  }

  applyWdlFallbackIcons();

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('SW omitido:', err);
      });
    });
  }

  // Botón opcional para descargar los PNG desde el celular sin abrir consola
  const btnInstall = $('btnInstallApp');
  if (btnInstall && !$('btnDlIconsW')) {
    const dlBtn = document.createElement('button');
    dlBtn.type = 'button';
    dlBtn.id = 'btnDlIconsW';
    dlBtn.className = 'btn';
    dlBtn.textContent = 'Bajar PNG W';
    dlBtn.onclick = () => window.descargarIconosWDL && window.descargarIconosWDL();
    btnInstall.insertAdjacentElement('afterend', dlBtn);
  }
})();
