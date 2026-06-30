import api from './axios';

export const authApi = {
  verify: (idToken, fcmToken) =>
    api.post('/auth/verify', { idToken, deviceType: 'android', fcmToken }),

  refresh: (refreshToken) =>
    api.post('/auth/refresh', { refreshToken }),

  logout: (refreshToken) =>
    api.post('/auth/logout', { refreshToken }),

  registerDeviceToken: (fcmToken) =>
    api.post('/auth/device-token', { fcmToken, deviceType: 'android' }),
};
