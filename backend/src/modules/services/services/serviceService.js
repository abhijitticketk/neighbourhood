'use strict';

const serviceRepo = require('../repositories/serviceRepository');
const { uploadImage } = require('../../../common/utils/cloudinaryUpload');
const AppError = require('../../../common/errors/AppError');
const { formatService, formatImage } = require('../dto/serviceDto');

const createService = async (userId, data) => {
  const isMember = await serviceRepo.verifyUserInNeighborhood(userId, data.neighborhoodId);
  if (!isMember) throw new AppError('You are not a member of this neighborhood', 403);

  const serviceId = await serviceRepo.create({ userId, ...data });
  const service = await serviceRepo.findById(serviceId);
  return formatService({ ...service, images: [] }, userId);
};

const uploadServiceImages = async (userId, serviceId, files) => {
  const ownerId = await serviceRepo.findOwner(serviceId);
  if (!ownerId) throw new AppError('Service listing not found', 404);
  if (ownerId !== userId) throw new AppError('You can only add images to your own listings', 403);

  const existing = await serviceRepo.findImages(serviceId);
  if (existing.length + files.length > 5) {
    throw new AppError(`Cannot exceed 5 images per listing (currently has ${existing.length})`, 400);
  }

  const uploaded = await Promise.all(
    files.map((f) =>
      uploadImage(f.buffer, {
        folder: 'neighbourhood/services',
        eager: [{ width: 400, height: 400, crop: 'fill' }],
      })
    )
  );
  await serviceRepo.saveImages(serviceId, uploaded);

  const images = await serviceRepo.findImages(serviceId);
  return { images: images.map(formatImage) };
};

const getServices = async (filters, userId) => {
  const isMember = await serviceRepo.verifyUserInNeighborhood(userId, filters.neighborhoodId);
  if (!isMember) throw new AppError('You are not a member of this neighborhood', 403);

  const { rows, total } = await serviceRepo.findAll(filters);

  const serviceIds = rows.map((s) => s.id);
  const allImages = await serviceRepo.findImagesByServiceIds(serviceIds);

  const imageMap = allImages.reduce((acc, img) => {
    if (!acc[img.service_id]) acc[img.service_id] = [];
    acc[img.service_id].push(formatImage(img));
    return acc;
  }, {});

  return {
    items: rows.map((s) => formatService({ ...s, images: imageMap[s.id] || [] }, userId)),
    total,
    page: filters.page,
    limit: filters.limit,
    hasMore: filters.page * filters.limit < total,
  };
};

const getServiceById = async (id, userId) => {
  const service = await serviceRepo.findById(id);
  if (!service) throw new AppError('Service listing not found', 404);

  const images = await serviceRepo.findImages(id);
  return formatService({ ...service, images: images.map(formatImage) }, userId);
};

const updateService = async (id, userId, updates, userRole) => {
  const ownerId = await serviceRepo.findOwner(id);
  if (!ownerId) throw new AppError('Service listing not found', 404);
  if (ownerId !== userId && !['admin', 'moderator'].includes(userRole)) {
    throw new AppError('You can only update your own listings', 403);
  }

  const updated = await serviceRepo.update(id, ownerId, updates);
  if (!updated) throw new AppError('Nothing to update', 400);

  const service = await serviceRepo.findById(id);
  const images = await serviceRepo.findImages(id);
  return formatService({ ...service, images: images.map(formatImage) }, userId);
};

const deleteService = async (id, userId, userRole) => {
  const ownerId = await serviceRepo.findOwner(id);
  if (!ownerId) throw new AppError('Service listing not found', 404);
  if (ownerId !== userId && !['admin', 'moderator'].includes(userRole)) {
    throw new AppError('You can only delete your own listings', 403);
  }
  await serviceRepo.remove(id, ownerId);
};

const recordView = async (id) => {
  await serviceRepo.incrementViews(id);
};

module.exports = { createService, uploadServiceImages, getServices, getServiceById, updateService, deleteService, recordView };
