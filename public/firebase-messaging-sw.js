/* eslint-disable no-restricted-globals */
// Shows the pushes the admin service sends to this browser (registered by `utils/pushNotifications`) and tells the
// open tabs, so they reload what changed. Firebase registers this file under its own scope, which
// `serviceWorker.unregister()` in `index.js` doesn't reach.
// The pages the pushes open (`ROUTES.PATIENT` with the referral tab)
const PATHS = {
  patient_referral: '/patient?tab=patientReferralList'
};
// The messages to the tabs (`utils/pushNotifications`)
const PUSH_MESSAGE_TYPE = 'push';
const OPEN_MESSAGE_TYPE = 'open';

self.addEventListener('push', (event) => {
  let payload;

  try {
    payload = event.data ? event.data.json() : null;
  } catch (e) {
    payload = null;
  }

  // A push must show something, or the browser shows a generic notice
  if (!payload || !payload.notification || !payload.notification.title) {
    return;
  }

  const data = payload.data || {};

  event.waitUntil(Promise.all([
    self.registration.showNotification(payload.notification.title, {
      body: payload.notification.body || '',
      icon: '/logo192.png',
      data: { path: PATHS[data.event_type] || '/' }
    }),
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      clients.forEach((client) => client.postMessage({ type: PUSH_MESSAGE_TYPE, data }));
    })
  ]));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const path = (event.notification.data && event.notification.data.path) || '/';

  // This worker's scope controls no page, so it can't navigate a tab itself: the focused tab opens the path
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
    const client = clients.find((item) => new URL(item.url).origin === self.location.origin);

    if (client) {
      client.postMessage({ type: OPEN_MESSAGE_TYPE, path });

      return client.focus();
    }

    return self.clients.openWindow(path);
  }));
});
