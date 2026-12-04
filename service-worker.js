"use strict";

/* DIAGNÓSTICO TEMPORÁRIO DE PUSH */

self.addEventListener("push", (event) => {
    console.log("PUSH RECEBIDO!", {
        possuiDados: Boolean(event.data)
    });
});

/* FIM DO DIAGNÓSTICO */

/* =========================================
   ABRIR O APP AO TOCAR NA NOTIFICAÇÃO
========================================= */

self.addEventListener("notificationclick", (event) => {

    event.notification.close();

    const destino = self.registration.scope;

    event.waitUntil(

        (async () => {

            const janelas = await self.clients.matchAll({

                type: "window",

                includeUncontrolled: true

            });

            for (const janela of janelas) {

                if (
                    janela.url.startsWith(destino) &&
                    "focus" in janela
                ) {

                    return janela.focus();

                }

            }

            if (self.clients.openWindow) {

                return self.clients.openWindow(destino);

            }

        })()

    );

});

/* FIM DA ABERTURA POR NOTIFICAÇÃO */

/* FIREBASE CLOUD MESSAGING */

importScripts(
    "https://www.gstatic.com/firebasejs/13.4.0/firebase-app-compat.js"
);

importScripts(
    "https://www.gstatic.com/firebasejs/13.4.0/firebase-messaging-compat.js"
);

/* CONFIGURAÇÃO DO FIREBASE */

firebase.initializeApp({

    apiKey: "AIzaSyAMx3BYzRHe0ou3wqqYj3HQAq7R4BBwXwA",

    authDomain: "nosso-amor-d1cd6.firebaseapp.com",

    projectId: "nosso-amor-d1cd6",

    storageBucket: "nosso-amor-d1cd6.firebasestorage.app",

    messagingSenderId: "154722443426",

    appId: "1:154722443426:web:17c3d8be414fab9fe777fb"

});

const messaging = firebase.messaging();

const CACHE_NAME = "nosso-amor-v22";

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

/* =========================================
   NOTIFICAÇÕES PUSH EM SEGUNDO PLANO
========================================= */

messaging.onBackgroundMessage(async (payload) => {

    console.log("PUSH RECEBIDO DO FIREBASE:", payload);

    const dados = payload.data || {};

    const notificacao = payload.notification || {};

    const mensagem = {

        id:
            dados.id ||
            payload.messageId ||
            "push-" + Date.now(),

        titulo:
            dados.titulo ||
            notificacao.title ||
            "Nosso Amor ❤️",

        mensagem:
            dados.mensagem ||
            notificacao.body ||
            "Você recebeu uma mensagem especial!",

        icone: dados.icone || "💌",

        tipo: dados.tipo || "push",

        data: new Date().toISOString(),

        lida: false

    };

    try {

        await salvarNotificacaoPush(mensagem);

    } catch (erro) {

        console.warn(
            "Erro ao guardar notificação:",
            erro
        );

    }

    // Evitar notificações duplicadas.
    if (payload.notification) return;

    return self.registration.showNotification(

        mensagem.titulo,

        {

            body: mensagem.mensagem,

            icon: "./icons/icon-192.png",

            badge: "./icons/icon-192.png",

            tag: mensagem.id,

            renotify: false,

            vibrate: [200, 100, 200],

            data: {

                url: self.registration.scope

            }

        }

    );

});

/* FIM DAS NOTIFICAÇÕES PUSH */


/* =========================================
   ARMAZENAMENTO DAS NOTIFICAÇÕES PUSH
========================================= */

function abrirBancoNotificacoesPush() {

    return new Promise((resolve, reject) => {

        const pedido = indexedDB.open(
            "nosso-amor-push",
            1
        );

        pedido.onupgradeneeded = () => {

            const banco = pedido.result;

            if (
                !banco.objectStoreNames.contains(
                    "notificacoes"
                )
            ) {

                banco.createObjectStore(
                    "notificacoes",
                    { keyPath: "id" }
                );

            }

        };

        pedido.onsuccess = () => {
            resolve(pedido.result);
        };

        pedido.onerror = () => {
            reject(pedido.error);
        };

    });

}

async function salvarNotificacaoPush(dados) {

    const banco =
        await abrirBancoNotificacoesPush();

    try {

        await new Promise((resolve, reject) => {

            const transacao = banco.transaction(
                "notificacoes",
                "readwrite"
            );

            const armazenamento =
                transacao.objectStore(
                    "notificacoes"
                );

            armazenamento.put(dados);

            transacao.oncomplete = () => {
                resolve();
            };

            transacao.onerror = () => {
                reject(transacao.error);
            };

            transacao.onabort = () => {
                reject(transacao.error);
            };

        });

    } finally {

        banco.close();

    }

}

/* FIM DO ARMAZENAMENTO PUSH */
