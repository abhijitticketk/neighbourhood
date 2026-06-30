'use strict';

const formatImage = (img) => ({
  id: img.id,
  url: img.url,
  thumbnailUrl: img.thumbnail_url || null,
  displayOrder: img.display_order,
});

const formatService = (service, requesterId) => ({
  id: service.id,
  title: service.title,
  description: service.description,
  category: service.category,
  priceType: service.price_type,
  price: service.price != null ? parseFloat(service.price) : null,
  availability: service.availability || null,
  isVerified: Boolean(Number(service.is_verified)),
  status: service.status,
  viewsCount: Number(service.views_count),
  images: service.images || [],
  provider: {
    id: service.provider_id,
    name: service.provider_name || null,
    avatarUrl: service.provider_avatar || null,
  },
  neighborhood: {
    id: service.neighborhood_id,
    name: service.neighborhood_name,
  },
  isOwner: requesterId ? service.provider_id === requesterId : false,
  createdAt: service.created_at,
  updatedAt: service.updated_at,
});

module.exports = { formatService, formatImage };
