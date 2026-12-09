/* Service worker de l'admin EMnails : rend l'application installable et
   affiche un message clair quand il n'y a pas de réseau. Aucune donnée
   client n'est mise en cache. */
const HORS_LIGNE = `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>EMnails — hors connexion</title>
<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f2419;color:#f7efea;font-family:system-ui;text-align:center;padding:2rem">
<div><p style="font-size:1.6rem;font-style:italic;color:#f4d3cb;font-family:Georgia,serif">Pas de connexion</p>
<p>Vérifiez le réseau, puis réessayez.</p>
<button onclick="location.reload()" style="margin-top:1rem;padding:.8rem 1.6rem;border-radius:999px;border:0;background:#f4d3cb;color:#0f2419;font-size:1rem">Réessayer</button></div></body></html>`;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.mode !== "navigate") return;
  e.respondWith(
    fetch(e.request).catch(
      () => new Response(HORS_LIGNE, { headers: { "Content-Type": "text/html; charset=utf-8" } }),
    ),
  );
});
