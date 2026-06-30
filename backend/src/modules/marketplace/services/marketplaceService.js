'use strict';

const marketplaceRepo = require('../repositories/marketplaceRepository');
const { uploadImage } = require('../../../common/utils/cloudinaryUpload');
const AppError = require('../../../common/errors/AppError');
const { formatListing, formatImage } = require('../dto/marketplaceDto');

const createListing = async (userId, data) => {
  const isMember = await marketplaceRepo.verifyUserInNeighborhood(userId, data.neighborhoodId);
  if (!isMember) throw new AppError('You are not a member of this neighborhood', 403);

  const listingId = await marketplaceRepo.create({ userId, ...data });
  const listing = await marketplaceRepo.findById(listingId);
  return formatListing({ ...listing, images: [] }, userId);
};

const uploadListingImages = async (userId, listingId, files) => {
  const ownerId = await marketplaceRepo.findOwner(listingId);
  if (!ownerId) throw new AppError('Listing not found', 404);
  if (ownerId !== userId) throw new AppError('You can only add images to your own listings', 403);

  const existing = await marketplaceRepo.findImages(listingId);
  if (existing.length + files.length > 5) {
    throw new AppError(`Cannot exceed 5 images per listing (currently has ${existing.length})`, 400);
  }

  const uploaded = await Promise.all(
    files.map((f) =>
      uploadImage(f.buffer, {
        folder: 'neighbourhood/marketplace',
        eager: [{ width: 400, height: 400, crop: 'fill' }],
      })
    )
  );
  await marketplaceRepo.saveImages(listingId, uploaded);

  const images = await marketplaceRepo.findImages(listingId);
  return { images: images.map(formatImage) };
};

const getListings = async (filters, userId) => {
  const isMember = await marketplaceRepo.verifyUserInNeighborhood(userId, filters.neighborhoodId);
  if (!isMember) throw new AppError('You are not a member of this neighborhood', 403);

  const { rows, total } = await marketplaceRepo.findAll(filters);

  const listingIds = rows.map((l) => l.id);
  const allImages = await marketplaceRepo.findImagesByListingIds(listingIds);

  const imageMap = allImages.reduce((acc, img) => {
    if (!acc[img.listing_id]) acc[img.listing_id] = [];
    acc[img.listing_id].push(formatImage(img));
    return acc;
  }, {});

  return {
    items: rows.map((l) => formatListing({ ...l, images: imageMap[l.id] || [] }, userId)),
    total,
    page: filters.page,
    limit: filters.limit,
    hasMore: filters.page * filters.limit < total,
  };
};

const getListingById = async (id, userId) => {
  const listing = await marketplaceRepo.findById(id);
  if (!listing) throw new AppError('Listing not found', 404);

  const images = await marketplaceRepo.findImages(id);
  return formatListing({ ...listing, images: images.map(formatImage) }, userId);
};

const updateListing = async (id, userId, updates, userRole) => {
  const ownerId = await marketplaceRepo.findOwner(id);
  if (!ownerId) throw new AppError('Listing not found', 404);
  if (ownerId !== userId && !['admin', 'moderator'].includes(userRole)) {
    throw new AppError('You can only update your own listings', 403);
  }

  const updated = await marketplaceRepo.update(id, ownerId, updates);
  if (!updated) throw new AppError('Nothing to update', 400);

  const listing = await marketplaceRepo.findById(id);
  const images = await marketplaceRepo.findImages(id);
  return formatListing({ ...listing, images: images.map(formatImage) }, userId);
};

const deleteListing = async (id, userId, userRole) => {
  const ownerId = await marketplaceRepo.findOwner(id);
  if (!ownerId) throw new AppError('Listing not found', 404);
  if (ownerId !== userId && !['admin', 'moderator'].includes(userRole)) {
    throw new AppError('You can only delete your own listings', 403);
  }
  await marketplaceRepo.remove(id, ownerId);
};

const recordView = async (id) => {
  await marketplaceRepo.incrementViews(id);
};

module.exports = { createListing, uploadListingImages, getListings, getListingById, updateListing, deleteListing, recordView };
