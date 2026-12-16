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

/* Pastille rouge sur l'icône : nombre de nouveautés depuis la dernière ouverture.
   Le compteur est remis à zéro par la page (EnregistrementApplication.tsx). */
async function ajouterPastille() {
  if (!self.navigator.setAppBadge) return;
  // admin déjà sous les yeux : la notification suffit
  const fenetres = await self.clients.matchAll({ type: "window" });
  if (fenetres.some((f) => f.visibilityState === "visible")) return;
  const memoire = await caches.open("emnails-pastille");
  const avant = await memoire.match("/pastille");
  const n = (avant ? Number(await avant.text()) || 0 : 0) + 1;
  await memoire.put("/pastille", new Response(String(n)));
  await self.navigator.setAppBadge(n);
}

/* Notification envoyée par la base : nouveau rendez-vous, annulation */
self.addEventListener("push", (e) => {
  let n = {};
  try {
    n = e.data ? e.data.json() : {};
  } catch {}
  e.waitUntil(Promise.all([
    ajouterPastille().catch(() => {}),
    self.registration.showNotification(n.titre || "EMnails", {
      body: n.texte || "Il y a du nouveau dans vos rendez-vous.",
      tag: n.repere,
      icon: "admin-icone-192.png",
      badge: "admin-icone-192.png",
      lang: "fr",
    }),
  ]));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const admin = self.registration.scope;
  e.waitUntil(
    self.clients.matchAll({ type: "window" }).then((fenetres) => {
      const f = fenetres.find((x) => x.url.startsWith(admin));
      return f ? f.focus().then((c) => c.navigate(`${admin}liste/`)) : self.clients.openWindow(`${admin}liste/`);
    }),
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.mode !== "navigate") return;
  e.respondWith(
    fetch(e.request).catch(
      () => new Response(HORS_LIGNE, { headers: { "Content-Type": "text/html; charset=utf-8" } }),
    ),
  );
});
