'use strict';

const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const admin = require('../../../config/firebase');
const authRepo = require('../repositories/authRepository');
const AppError = require('../../../common/errors/AppError');
const { formatUser } = require('../dto/authDto');

const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

const signAccessToken = (payload) =>
  jwt.sign(payload, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  });

const verifyAndLogin = async (idToken, deviceType, fcmToken) => {
  if (!admin) {
    throw new AppError(
      'Firebase Admin SDK is not configured on the server. ' +
      'Download firebase-service-account.json from Firebase Console → Project Settings → Service Accounts → Generate New Private Key ' +
      'and place it in the backend/ folder.',
      503
    );
  }

  let firebaseUser;
  try {
    firebaseUser = await admin.auth().verifyIdToken(idToken);
  } catch {
    throw new AppError('Invalid or expired Firebase ID token', 401);
  }

  if (!firebaseUser.phone_number) {
    throw new AppError('Phone number not present in Firebase token', 400);
  }

  let user = await authRepo.findUserByPhone(firebaseUser.phone_number);
  const isNewUser = !user;

  if (!user) {
    user = await authRepo.createUser(firebaseUser.phone_number);
  } else if (!user.is_active) {
    throw new AppError('Your account has been deactivated. Contact support.', 403);
  }

  const tokenPayload = { userId: user.id, role: user.role, phone: user.phone };
  const accessToken = signAccessToken(tokenPayload);
  const refreshToken = uuidv4();

  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);
  await authRepo.saveRefreshToken(user.id, refreshToken, deviceType, expiresAt);

  if (fcmToken) {
    await authRepo.upsertDeviceToken(user.id, fcmToken, deviceType);
  }

  return { accessToken, refreshToken, user: formatUser(user), isNewUser };
};

const refreshAccessToken = async (rawRefreshToken) => {
  const record = await authRepo.findRefreshToken(rawRefreshToken);
  if (!record) throw new AppError('Invalid or expired refresh token', 401);
  if (!record.is_active) throw new AppError('Account has been deactivated', 403);

  const accessToken = signAccessToken({
    userId: record.user_id,
    role: record.role,
    phone: record.phone,
  });

  return { accessToken };
};

const logout = async (rawRefreshToken) => {
  await authRepo.deleteRefreshToken(rawRefreshToken);
};

const registerDeviceToken = async (userId, fcmToken, deviceType) => {
  await authRepo.upsertDeviceToken(userId, fcmToken, deviceType);
};

module.exports = { verifyAndLogin, refreshAccessToken, logout, registerDeviceToken };
