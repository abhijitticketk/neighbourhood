import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import { setCredentials, setLoading } from '../store/authSlice';
import { setUnreadCount } from '../store/notificationsSlice';
import { setCurrentNeighborhood } from '../store/neighborhoodSlice';
import { storage } from '../utils/storage';
import { notificationsApi } from '../api/notificationsApi';
import { neighborhoodApi } from '../api/neighborhoodApi';
import { messaging } from '../config/firebase';
import { authApi } from '../api/authApi';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AppNavigator() {
  const dispatch = useDispatch();
  const { isAuthenticated, isLoading } = useSelector((s) => s.auth);

  // Restore session from storage on startup
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const [user, accessToken, refreshToken] = await Promise.all([
          storage.getUser(),
          storage.getAccessToken(),
          storage.getRefreshToken(),
        ]);
        if (user && accessToken && refreshToken) {
          dispatch(setCredentials({ user, accessToken, refreshToken }));
        } else {
          dispatch(setLoading(false));
        }
      } catch {
        dispatch(setLoading(false));
      }
    };
    restoreSession();
  }, []);

  // Register FCM device token and fetch unread count after login
  useEffect(() => {
    if (!isAuthenticated) return;

    const registerFcm = async () => {
      try {
        const authStatus = await messaging().requestPermission();
        const enabled = authStatus === 1 || authStatus === 2;
        if (enabled) {
          const token = await messaging().getToken();
          if (token) await authApi.registerDeviceToken(token);
        }
      } catch {}
    };

    const fetchUnread = async () => {
      try {
        const res = await notificationsApi.getUnreadCount();
        dispatch(setUnreadCount(res.data.data.unreadCount));
      } catch {}
    };

    const fetchNeighborhood = async () => {
      try {
        const res = await neighborhoodApi.getMyNeighborhoods();
        const list = res.data.data.items;
        const primary = list.find((n) => n.isPrimary) || list[0] || null;
        dispatch(setCurrentNeighborhood(primary));
      } catch {}
    };

    registerFcm();
    fetchUnread();
    fetchNeighborhood();

    // FCM foreground message — bump unread badge
    const unsub = messaging().onMessage(async () => {
      const res = await notificationsApi.getUnreadCount().catch(() => null);
      if (res) dispatch(setUnreadCount(res.data.data.count));
    });

    return unsub;
  }, [isAuthenticated]);

  if (isLoading) return <LoadingSpinner fullScreen />;

  return (
    <NavigationContainer>
      {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
