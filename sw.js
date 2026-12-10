// Service Worker — התראות דפדפן (Web Push) עבור לב טוב דיגיטל

self.addEventListener('push', (event) => {
  let data = {
    title: 'פוסט חדש בלב טוב דיגיטל',
    body: 'לחצו לקריאת הפוסט החדש בבלוג',
    url: 'https://digital.levtov.uk/',
    icon: './favicon.png'
  };

  if (event.data) {
    try {
      data = { ...data, ...event.data.json() };
    } catch {
      data.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: data.icon || './favicon.png',
      badge: './favicon.png',
      dir: 'rtl',
      lang: 'he',
      data: { url: data.url }
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || 'https://digital.levtov.uk/';
  event.waitUntil(clients.openWindow(targetUrl));
});
