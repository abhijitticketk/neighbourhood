'use strict';

const userRepo = require('../repositories/userRepository');
const { uploadImage, deleteImage } = require('../../../common/utils/cloudinaryUpload');
const AppError = require('../../../common/errors/AppError');
const { formatPrivateProfile, formatPublicProfile } = require('../dto/userDto');

const getMyProfile = async (userId) => {
  const user = await userRepo.findById(userId);
  if (!user) throw new AppError('User not found', 404);
  return formatPrivateProfile(user);
};

const updateMyProfile = async (userId, updates) => {
  const user = await userRepo.updateProfile(userId, updates);
  if (!user) throw new AppError('User not found', 404);
  return formatPrivateProfile(user);
};

const uploadAvatar = async (userId, fileBuffer) => {
  const oldPublicId = await userRepo.getAvatarPublicId(userId);

  const result = await uploadImage(fileBuffer, {
    folder: 'neighbourhood/avatars',
    eager: [{ width: 100, height: 100, crop: 'fill', gravity: 'face' }],
  });

  // Cloudinary: main image is 400x400, delete old only after successful upload
  await userRepo.updateAvatar(userId, result.url, result.publicId);

  if (oldPublicId) {
    await deleteImage(oldPublicId).catch(() => null); // non-critical, don't fail the request
  }

  return { avatarUrl: result.url };
};

const deleteAvatar = async (userId) => {
  const publicId = await userRepo.getAvatarPublicId(userId);
  if (!publicId) throw new AppError('No avatar to remove', 404);

  await userRepo.removeAvatar(userId);
  await deleteImage(publicId).catch(() => null);
};

const getUserById = async (targetId) => {
  const user = await userRepo.findPublicById(targetId);
  if (!user) throw new AppError('User not found', 404);
  return formatPublicProfile(user);
};

module.exports = { getMyProfile, updateMyProfile, uploadAvatar, deleteAvatar, getUserById };
