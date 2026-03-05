import React, { createContext, useState, useEffect, useContext } from 'react';
import { requestNotificationPermission } from '../config/firebase';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load stored session
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    console.log('🔍 Loading stored session...');
    console.log('Has token:', !!storedToken);
    console.log('Has user:', !!storedUser);
    
    if (storedToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        
        console.log('📦 Stored user:', parsedUser.name, '(ID:', parsedUser.id + ')');
        
        // Verify token matches user
        const parts = storedToken.split('.');
        if (parts.length === 3) {
          const payload = JSON.parse(atob(parts[1]));
          const tokenUserId = parseInt(payload.data?.id);
          const storedUserId = parseInt(parsedUser.id);
          
          console.log('Token user_id:', tokenUserId);
          console.log('Stored user_id:', storedUserId);
          
          if (tokenUserId === storedUserId) {
            console.log('✅ Valid session found - Token matches user');
            setToken(storedToken);
            setUser(parsedUser);
          } else {
            console.warn('⚠️ Token mismatch on load - clearing session');
            clearSessionPreserveRememberMe();
          }
        } else {
          console.warn('⚠️ Invalid token format - clearing session');
          clearSessionPreserveRememberMe();
        }
      } catch (e) {
        console.error('❌ Session load error:', e);
        clearSessionPreserveRememberMe();
      }
    } else {
      console.log('ℹ️ No stored session found');
    }
    
    setLoading(false);
  }, []);

  // ✅ FIXED: Dynamic API URL + Better Error Handling
  const saveFCMToken = async (fcmToken) => {
    try {
      // Development vs Production API URL
      const apiUrl = process.env.NODE_ENV === 'development' 
        ? 'http://localhost:8000/users/save-fcm-token.php'
        : 'https://adsawonokerso.my.id/api/users/save-fcm-token.php';
      
      console.log('💾 Saving FCM token to:', apiUrl);
      console.log('🔑 FCM Token (preview):', fcmToken.substring(0, 30) + '...');
      
      const storedToken = localStorage.getItem('token');
      if (!storedToken) {
        console.warn('⚠️ No auth token for FCM save');
        return;
      }

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${storedToken}`
        },
        body: JSON.stringify({ fcm_token: fcmToken })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      console.log('💾 FCM Response:', result);
      
      if (result.success) {
        console.log('✅ FCM token saved successfully');
      } else {
        console.error('❌ FCM save failed:', result.message);
      }
    } catch (error) {
      console.error('❌ Error saving FCM token:', error.message);
    }
  };

  const clearSessionPreserveRememberMe = () => {
    const savedUsername = localStorage.getItem('remembered_username');
    const savedPhone = localStorage.getItem('remembered_phone');
    
    localStorage.clear();
    sessionStorage.clear();
    
    if (savedUsername) localStorage.setItem('remembered_username', savedUsername);
    if (savedPhone) localStorage.setItem('remembered_phone', savedPhone);
  };

  const login = async (userData, userToken) => {
    console.log('🔐 Setting up new session...');
    console.log('User:', userData.name, '(ID:', userData.id + ')');
    
    setUser(userData);
    setToken(userToken);
    localStorage.setItem('token', userToken);
    localStorage.setItem('user', JSON.stringify(userData));
    
    console.log('✅ Session established');
    
    // Request notification permission & save FCM token
    setTimeout(async () => {
      try {
        console.log('🔔 Requesting notification permission...');
        const fcmToken = await requestNotificationPermission();
        
        if (fcmToken) {
          console.log('🔑 FCM Token received:', fcmToken.substring(0, 30) + '...');
          await saveFCMToken(fcmToken);
        } else {
          console.log('⚠️ User denied notification permission or no token');
        }
      } catch (error) {
        console.error('❌ Notification permission error:', error);
      }
    }, 1000);
  };

  const logout = () => {
    console.log('🚪 Logging out user:', user?.name);
    
    clearSessionPreserveRememberMe();
    setUser(null);
    setToken(null);
    
    console.log('✅ Logout complete');
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      token, 
      login, 
      logout, 
      isAuthenticated: !!token, 
      loading 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
