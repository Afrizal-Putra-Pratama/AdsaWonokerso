import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage, isSupported } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: "AIzaSyDMGA59mtHIuvM8E23XyWRXn74POksLaQE",
  authDomain: "skripsi-fcm.firebaseapp.com",
  projectId: "skripsi-fcm",
  storageBucket: "skripsi-fcm.firebasestorage.app",
  messagingSenderId: "65611754893",
  appId: "1:65611754893:web:d0f53b8b7d2196327061c4",
  measurementId: "G-LLZCBLEXMQ"
};

const app = initializeApp(firebaseConfig);
let messaging = null;

const initMessaging = async () => {
  try {
    const isLocalHost = window.location.hostname === 'localhost';
    const isHttps = window.location.protocol === 'https:';
    
    if (!isLocalHost && !isHttps) {
      console.warn('⚠️ Firebase Messaging requires HTTPS. Skipping initialization.');
      return null;
    }
    
    const supported = await isSupported();
    if (supported) {
      messaging = getMessaging(app);
      console.log('✅ Firebase Messaging initialized');
      
      // ✅ NEW: Setup foreground message listener immediately
      setupForegroundListener();
      
      return messaging;
    } else {
      console.warn('⚠️ Firebase Messaging not supported in this browser');
      return null;
    }
  } catch (error) {
    console.warn('⚠️ Firebase Messaging initialization skipped:', error.message);
    return null;
  }
};

// Professional foreground notification handler
const setupForegroundListener = () => {
  if (!messaging) return;
  
  onMessage(messaging, (payload) => {
    console.log('Foreground message received:', payload);
    
    // Send to Service Worker for professional notification display
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        action: 'showForegroundNotification',
        notification: payload.notification || {},
        data: payload.data || {}
      });
      console.log('Sent to Service Worker for notification');
    } else {
      console.log('Service Worker not available - fallback notification');
      
      // Fallback if Service Worker not available
      if (Notification.permission === 'granted') {
        // Determine professional notification content
        let notificationTitle = 'Sistem Aduan Desa Wonokerso';
        let notificationBody = 'Ada update baru';
        
        if (payload.data?.type === 'status_update') {
          notificationTitle = 'Status Aduan Diperbarui';
          notificationBody = payload.notification?.body || 'Status pengaduan Anda telah diperbarui';
        } else if (payload.data?.type === 'admin_response') {
          notificationTitle = 'Tanggapan Baru dari Admin';
          notificationBody = payload.notification?.body || 'Admin telah memberikan tanggapan pada pengaduan Anda';
        } else if (payload.data?.type === 'new_complaint') {
          notificationTitle = 'Pengaduan Baru Masuk';
          notificationBody = payload.notification?.body || 'Ada pengaduan baru dari warga';
        } else {
          notificationTitle = payload.notification?.title || notificationTitle;
          notificationBody = payload.notification?.body || notificationBody;
        }
        
        const notificationOptions = {
          body: notificationBody,
          icon: '/logo-wonokerso.svg',
          badge: '/logo-wonokerso.svg',
          tag: payload.data?.type || 'default',
          requireInteraction: true,
          data: payload.data,
          silent: false,
          dir: 'ltr',
          lang: 'id-ID'
        };
        
        new Notification(notificationTitle, notificationOptions);
      }
    }
    
    // Trigger bell refresh
    window.dispatchEvent(new CustomEvent('newNotification', { detail: payload }));
  });
};

// Request notification permission
export const requestNotificationPermission = async () => {
  try {
    if (!messaging) {
      await initMessaging();
    }
    
    if (!messaging) {
      console.log('ℹ️ Notifications not available (requires HTTPS)');
      return null;
    }

    const permission = await Notification.requestPermission();
    
    if (permission === 'granted') {
      console.log('✅ Notification permission granted');
      
      const token = await getToken(messaging, {
        vapidKey: process.env.REACT_APP_FIREBASE_VAPID_KEY
      });
      
      console.log('🔑 FCM Token:', token);
      return token;
    } else {
      console.log('⚠️ Notification permission denied');
      return null;
    }
  } catch (error) {
    console.warn('⚠️ Notification error:', error.message);
    return null;
  }
};

// ✅ DEPRECATED: Use setupForegroundListener instead
// Keep for backward compatibility
export const onMessageListener = () =>
  new Promise((resolve) => {
    if (!messaging) {
      console.log('ℹ️ Messaging not initialized');
      return;
    }
    
    onMessage(messaging, (payload) => {
      console.log('📬 Message received:', payload);
      resolve(payload);
    });
  });

export { app, messaging, initMessaging };
