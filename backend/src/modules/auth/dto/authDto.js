'use strict';

const formatUser = (user) => ({
  id: user.id,
  phone: user.phone,
  name: user.name || null,
  bio: user.bio || null,
  avatarUrl: user.avatar_url || null,
  role: user.role,
  isVerified: Boolean(user.is_verified),
  createdAt: user.created_at,
});

module.exports = { formatUser };
