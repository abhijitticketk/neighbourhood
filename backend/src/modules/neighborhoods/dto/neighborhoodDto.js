'use strict';

const formatNeighborhood = (n) => ({
  id: n.id,
  name: n.name,
  city: n.city,
  state: n.state,
  country: n.country,
  pincode: n.pincode || null,
  latitude: n.latitude != null ? parseFloat(n.latitude) : null,
  longitude: n.longitude != null ? parseFloat(n.longitude) : null,
  description: n.description || null,
  memberCount: Number(n.member_count) || 0,
  isJoined: Boolean(Number(n.is_joined)),
  isPrimary: Boolean(Number(n.is_primary)),
  createdAt: n.created_at,
});

module.exports = { formatNeighborhood };
