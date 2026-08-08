// Service Worker — Tarefas Escolares
// Responsável por: receber push notifications, exibir alertas, tratar cliques
// e cachear o app shell + assets estáticos para uso offline (PWA).
// Versão: 3 (Sessão 037 — offline)

const SW_VERSION = "v3-2026-08-08";
const SHELL_CACHE = `shell-${SW_VERSION}`;
const RUNTIME_CACHE = `runtime-${SW_VERSION}`;

const SHELL_URLS = [
  "/",
  "/manifest.webmanifest",
  "/favicon-16x16.png",
  "/favicon-32x32.png",
  "/android-chrome-192x192.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_URLS)).catch(() => {}),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== SHELL_CACHE && key !== RUNTIME_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

// ----------------------------------------------------------------------
// Offline: shell (navegação) fica network-first com fallback pro cache;
// assets estáticos (JS/CSS/ícones) ficam stale-while-revalidate.
// Chamadas pra fora da origem (Supabase, etc.) não são interceptadas —
// sem cache de dados aqui, só o suficiente pro app abrir sem tela branca.
// ----------------------------------------------------------------------
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          caches.open(SHELL_CACHE).then((cache) => cache.put("/", response.clone()));
          return response;
        })
        .catch(() => caches.match("/")),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request)
        .then((response) => {
          if (response.ok) {
            caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, response.clone()));
          }
          return response;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    }),
  );
});

// ----------------------------------------------------------------------
// Recebe push do servidor (Supabase Edge Function) ou direto do app
// ----------------------------------------------------------------------
self.addEventListener("push", (event) => {
  let data = {
    title: "Tarefas Escolares",
    body: "Você tem tarefas próximas do prazo!",
    tag: "default",
    url: "/",
  };
  try {
    if (event.data) data = { ...data, ...event.data.json() };
  } catch {
    // payload pode vir como texto puro
    try {
      if (event.data) data.body = event.data.text();
    } catch {}
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: data.icon || "/android-chrome-192x192.png",
      badge: data.badge || "/favicon-32x32.png",
      tag: data.tag,
      renotify: true,
      requireInteraction: data.requireInteraction === true,
      vibrate: data.vibrate || [120, 60, 120],
      data: data,
    }),
  );
});

// ----------------------------------------------------------------------
// Clique na notificação → abre / foca o app
// ----------------------------------------------------------------------
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || "/";

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && "focus" in client) {
          if ("navigate" in client) {
            try { client.navigate(targetUrl); } catch {}
          }
          return client.focus();
        }
      }
      return self.clients.openWindow(targetUrl);
    }),
  );
});

// ----------------------------------------------------------------------
// Mensagens vindas do app (notificações locais sem servidor)
// ----------------------------------------------------------------------
self.addEventListener("message", (event) => {
  const msg = event.data;
  if (!msg || msg.type !== "SHOW_NOTIFICATION") return;
  const { title, body, tag, url, icon, requireInteraction } = msg.payload || {};
  self.registration.showNotification(title || "Tarefas Escolares", {
    body: body || "",
    tag: tag || `local-${Date.now()}`,
    icon: icon || "/android-chrome-192x192.png",
    badge: "/favicon-32x32.png",
    requireInteraction: !!requireInteraction,
    vibrate: [120, 60, 120],
    data: { url: url || "/" },
  });
});
