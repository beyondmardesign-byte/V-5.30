const D63_SW_VERSION='20261206-push2';
/* Data 63 service worker — push only, no caching (the site must always be fresh) */
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { try { d = { body: e.data.text() }; } catch (e2) { d = {}; } }
  var title = d.title || 'Data 63';
  var body = d.body || 'فيه جديد على الموقع.';
  var url = d.url || '/';
  var opts = {
    body: body,
    icon: notificationIcon(d.color),
    badge: '/icons/badge-72.png',
    dir: 'rtl',
    lang: 'ar',
    tag: d.tag || 'd63',
    requireInteraction: true,
    timestamp: Date.now(),
    renotify: true,
    data: { url: url }
  };
  try { opts.vibrate = [80, 40, 80]; } catch (e3) {}
  e.waitUntil(Promise.all([
    self.registration.showNotification(title, opts),
    ack()
  ]));
});

function ack() {
  return self.registration.pushManager.getSubscription().then(function (s) {
    if (!s) return null;
    var ep = s.endpoint;
    return fetch('https://jcdhblowdkwojxrfnedl.supabase.co/rest/v1/rpc/push_ack', {
      method: 'POST',
      headers: {
        'apikey': 'sb_publishable_Q_ne827DJAYy3iyo3n2wMg_iAf6wPxC',
        'Authorization': 'Bearer sb_publishable_Q_ne827DJAYy3iyo3n2wMg_iAf6wPxC',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ p_endpoint: ep })
    });
  }).catch(function () {});
}

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) {
      if (cs[i].url.indexOf(self.location.origin) === 0) {
        cs[i].focus();
        if ('navigate' in cs[i]) cs[i].navigate(url);
        return;
      }
    }
    return clients.openWindow(url);
  }));
});

function notificationIcon(c){var cs=['0f6b5f','e89012','7c3aed','e0483c','1976d2'];if(!/^#[0-9a-f]{6}$/i.test(c||''))return '/icons/icon-192.png';function rgb(x){return [parseInt(x.slice(0,2),16),parseInt(x.slice(2,4),16),parseInt(x.slice(4,6),16)]}var v=rgb(c.slice(1));cs.sort(function(a,b){function dist(x){var w=rgb(x);return w.reduce(function(n,z,i){return n+(z-v[i])*(z-v[i])},0)}return dist(a)-dist(b)});return '/icons/push-'+cs[0]+'.png'}
