"use strict";

const CACHE_NAME = "nosso-amor-v18";

const ARQUIVOS = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./manifest.json",
    "./icons/icon-192.png",
    "./icons/icon-512.png"
];

// INSTALAR A NOVA VERSÃO

self.addEventListener("install", (event) => {
    event.waitUntil(
        (async () => {
            const cache = await caches.open(CACHE_NAME);

            await cache.addAll(
                ARQUIVOS.map(
                    arquivo => new Request(arquivo, {
                        cache: "reload"
                    })
                )
            );

            await self.skipWaiting();
        })()
    );
});

// REMOVER CACHES ANTIGOS

self.addEventListener("activate", (event) => {
    event.waitUntil(
        (async () => {
            const nomes = await caches.keys();

            await Promise.all(
                nomes
                    .filter(nome =>
                        nome.startsWith("nosso-amor-") &&
                        nome !== CACHE_NAME
                    )
                    .map(nome => caches.delete(nome))
            );

            await self.clients.claim();
        })()
    );
});

// CARREGAR ARQUIVOS ATUALIZADOS

self.addEventListener("fetch", (event) => {

    const pedido = event.request;

    if (pedido.method !== "GET") return;

    const url = new URL(pedido.url);

    if (url.origin !== self.location.origin) return;

    if (!url.href.startsWith(self.registration.scope)) return;

    if (pedido.headers.has("range")) return;

    event.respondWith(
        (async () => {

            const cache = await caches.open(CACHE_NAME);

            try {

                const resposta = await fetch(pedido, {
                    cache: "no-cache"
                });

                if (resposta.ok && resposta.status === 200) {
                    try {
                        await cache.put(
                            pedido,
                            resposta.clone()
                        );
                    } catch {}
                }

                return resposta;

            } catch {

                const guardado = await cache.match(pedido);

                if (guardado) return guardado;

                if (pedido.mode === "navigate") {
                    return (
                        await cache.match("./index.html")
                    ) || Response.error();
                }

                return Response.error();
            }

        })()
    );
});
