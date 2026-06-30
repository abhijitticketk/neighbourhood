'use strict';

const formatPrivateProfile = (user) => ({
  id: user.id,
  phone: user.phone,
  name: user.name || null,
  bio: user.bio || null,
  avatarUrl: user.avatar_url || null,
  role: user.role,
  isVerified: Boolean(user.is_verified),
  createdAt: user.created_at,
  updatedAt: user.updated_at,
});

const formatPublicProfile = (user) => ({
  id: user.id,
  name: user.name || null,
  bio: user.bio || null,
  avatarUrl: user.avatar_url || null,
  isVerified: Boolean(user.is_verified),
  createdAt: user.created_at,
});

module.exports = { formatPrivateProfile, formatPublicProfile };
