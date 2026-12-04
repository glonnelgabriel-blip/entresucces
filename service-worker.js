const CACHE_NAME = "entresucces-v2";

const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./manifest.json",
    "./icon.png"
];

// =====================================
// INSTALLATION
// =====================================

self.addEventListener("install", event => {

    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(FILES_TO_CACHE);
        })
    );

    self.skipWaiting();

});


// =====================================
// ACTIVATION
// =====================================

self.addEventListener("activate", event => {

    event.waitUntil(

        caches.keys().then(keys => {

            return Promise.all(

                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))

            );

        })

    );

    self.clients.claim();

});


// =====================================
// RÉCEPTION DES NOTIFICATIONS PUSH
// =====================================

self.addEventListener("push", event => {

    let data = {};

    if (event.data) {

        try {

            data = event.data.json();

        } catch (error) {

            data = {
                title: "ENTRESUCCES",
                message: event.data.text()
            };

        }

    }


    const title = data.title || "ENTRESUCCES";

    const message =
        data.message ||
        data.body ||
        "Une nouvelle information est disponible.";


    const targetUrl =
        data.target_url ||
        data.url ||
        "./index.html";


    const options = {

        body: message,

        icon: data.icon || "./icon.png",

        badge: data.badge || "./icon.png",

        vibrate: [200, 100, 200],

        data: {
            url: targetUrl
        },

        actions: [
            {
                action: "open",
                title: "Voir"
            }
        ]

    };


    event.waitUntil(

        self.registration.showNotification(
            title,
            options
        )

    );

});


// =====================================
// CLIC SUR UNE NOTIFICATION
// =====================================

self.addEventListener("notificationclick", event => {

    event.notification.close();


    const targetUrl =
        event.notification.data?.url ||
        "./index.html";


    event.waitUntil(

        clients.matchAll({

            type: "window",

            includeUncontrolled: true

        }).then(windowClients => {

            for (const client of windowClients) {

                if ("focus" in client) {

                    client.navigate(targetUrl);

                    return client.focus();

                }

            }


            return clients.openWindow(targetUrl);

        })

    );

});


// =====================================
// FERMETURE DE LA NOTIFICATION
// =====================================

self.addEventListener("notificationclose", event => {

    console.log("Notification ENTRESUCCES fermée.");

});