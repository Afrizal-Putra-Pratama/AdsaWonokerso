/* eslint-disable no-undef */
/* eslint-disable no-restricted-globals */

importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-messaging-compat.js');

const firebaseConfig = {
  apiKey: "AIzaSyDMGA59mtHIuvM8E23XyWRXn74POksLaQE",
  authDomain: "skripsi-fcm.firebaseapp.com",
  projectId: "skripsi-fcm",
  storageBucket: "skripsi-fcm.firebasestorage.app",
  messagingSenderId: "65611754893",
  appId: "1:65611754893:web:d0f53b8b7d2196327061c4"
};

firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

// Professional notification configuration
const createNotificationOptions = (payload) => {
  const notificationData = payload.notification || {};
  const customData = payload.data || {};
  
  // Determine notification type and content
  let title = 'Sistem Aduan Desa Wonokerso';
  let body = 'Ada update baru di sistem';
  let actions = [];
  
  if (customData.type === 'status_update') {
    title = 'Status Aduan Diperbarui';
    body = notificationData.body || customData.body || 'Status pengaduan Anda telah diperbarui';
    actions = [
      { action: 'view', title: 'Lihat Detail' },
      { action: 'close', title: 'Tutup' }
    ];
  } else if (customData.type === 'admin_response') {
    title = 'Tanggapan Baru dari Admin';
    body = notificationData.body || customData.body || 'Admin telah memberikan tanggapan pada pengaduan Anda';
    actions = [
      { action: 'view', title: 'Lihat Tanggapan' },
      { action: 'close', title: 'Tutup' }
    ];
  } else if (customData.type === 'new_complaint') {
    title = 'Pengaduan Baru Masuk';
    body = notificationData.body || customData.body || 'Ada pengaduan baru dari warga';
    actions = [
      { action: 'view', title: 'Lihat Pengaduan' },
      { action: 'close', title: 'Tutup' }
    ];
  } else {
    title = notificationData.title || title;
    body = notificationData.body || body;
    actions = [
      { action: 'view', title: 'Lihat Detail' },
      { action: 'close', title: 'Tutup' }
    ];
  }
  
  return {
    title,
    options: {
      body,
      icon: '/logo-wonokerso.svg',
      badge: '/logo-wonokerso.svg',
      tag: customData.type || 'notification-' + Date.now(),
      data: customData,
      requireInteraction: true,
      silent: false,
      vibrate: [200, 100, 200],
      dir: 'ltr',
      lang: 'id-ID',
      actions
    }
  };
};

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log('Background message received:', payload);
  
  const { title, options } = createNotificationOptions(payload);
  
  console.log('Showing notification:', title);
  return self.registration.showNotification(title, options);
});

// Handle push event directly (more reliable)
self.addEventListener('push', function(event) {
  console.log('Push event received:', event);
  
  if (!event.data) {
    console.log('Push event has no data');
    return;
  }
  
  try {
    const payload = event.data.json();
    console.log('Push payload:', payload);
    
    const { title, options } = createNotificationOptions(payload);
    
    console.log('Showing push notification:', title);
    
    event.waitUntil(
      self.registration.showNotification(title, options)
    );
  } catch (error) {
    console.error('Error handling push event:', error);
  }
});

// Handle notification click
self.addEventListener('notificationclick', (event) => {
  console.log('Notification clicked:', event);
  
  event.notification.close();
  
  // Handle action buttons
  if (event.action === 'close') {
    return;
  }
  
  // Determine target URL
  let targetUrl = '/';
  
  if (event.notification.data) {
    const data = event.notification.data;
    
    if (data.click_action) {
      targetUrl = data.click_action;
    } else if (data.type === 'status_update' || data.type === 'admin_response') {
      targetUrl = `/complaints/${data.complaint_id}`;
    } else if (data.type === 'new_complaint') {
      targetUrl = `/admin/complaints`;
    }
  }
  
  console.log('Opening URL:', targetUrl);
  
  // Open URL
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Check if already open
      for (const client of clientList) {
        if (client.url.includes(targetUrl) && 'focus' in client) {
          return client.focus();
        }
      }
      
      // Open new window
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});

// Handle foreground notifications from main thread
self.addEventListener('message', (event) => {
  console.log('Message from client:', event.data);
  
  if (event.data.action === 'showForegroundNotification') {
    const payload = {
      notification: event.data.notification,
      data: event.data.data
    };
    
    const { title, options } = createNotificationOptions(payload);
    
    self.registration.showNotification(title, options);
  }
});

// Service worker activation
self.addEventListener('activate', (event) => {
  console.log('Service worker activated');
  event.waitUntil(clients.claim());
});

// Service worker installation
self.addEventListener('install', (event) => {
  console.log('Service worker installing...');
  self.skipWaiting();
});
