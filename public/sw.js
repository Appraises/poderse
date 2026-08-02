// Service worker do PoderSE: recebe notificações push e abre a matéria.
// Sem cache offline por ora — um portal de notícias serve conteúdo fresco.

self.addEventListener("push", (event) => {
  if (!event.data) return;

  let payload;
  try {
    payload = event.data.json();
  } catch {
    payload = { title: "PoderSE", body: event.data.text(), url: "/" };
  }

  const title = payload.title || "PoderSE";
  const options = {
    body: payload.body || "",
    icon: payload.icon || "/brand/poderse-selo-192.png",
    badge: "/brand/poderse-selo-192.png",
    // Agrupa por matéria: uma atualização substitui a anterior em vez de
    // empilhar várias notificações da mesma notícia.
    tag: payload.url || "poderse",
    renotify: false,
    data: { url: payload.url || "/" },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data?.url || "/";

  // Reaproveita uma aba já aberta do portal, se houver.
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clients) => {
        for (const client of clients) {
          if (client.url.includes(self.location.origin) && "focus" in client) {
            client.navigate(url);
            return client.focus();
          }
        }
        return self.clients.openWindow(url);
      })
  );
});
