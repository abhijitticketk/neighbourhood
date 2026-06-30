'use strict';

const formatImage = (img) => ({
  id: img.id,
  url: img.url,
  thumbnailUrl: img.thumbnail_url || null,
  displayOrder: img.display_order,
});

const formatListing = (listing, requesterId) => ({
  id: listing.id,
  title: listing.title,
  description: listing.description,
  price: listing.price != null ? parseFloat(listing.price) : null,
  isFree: Boolean(Number(listing.is_free)),
  isNegotiable: Boolean(Number(listing.is_negotiable)),
  condition: listing.condition,
  category: listing.category,
  status: listing.status,
  viewsCount: Number(listing.views_count),
  images: listing.images || [],
  seller: {
    id: listing.seller_id,
    name: listing.seller_name || null,
    avatarUrl: listing.seller_avatar || null,
  },
  neighborhood: {
    id: listing.neighborhood_id,
    name: listing.neighborhood_name,
  },
  isOwner: requesterId ? listing.seller_id === requesterId : false,
  createdAt: listing.created_at,
  updatedAt: listing.updated_at,
});

module.exports = { formatListing, formatImage };
