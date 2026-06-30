'use strict';

const postRepo = require('../repositories/postRepository');
const { uploadImage } = require('../../../common/utils/cloudinaryUpload');
const AppError = require('../../../common/errors/AppError');
const { formatPost, formatImage } = require('../dto/postDto');

const createPost = async (userId, data) => {
  const isMember = await postRepo.verifyUserInNeighborhood(userId, data.neighborhoodId);
  if (!isMember) throw new AppError('You are not a member of this neighborhood', 403);

  const postId = await postRepo.create({ userId, ...data });
  const post = await postRepo.findById(postId);
  return formatPost({ ...post, images: [] }, userId);
};

const uploadPostImages = async (userId, postId, files) => {
  const ownerId = await postRepo.findOwner(postId);
  if (!ownerId) throw new AppError('Post not found', 404);
  if (ownerId !== userId) throw new AppError('You can only add images to your own posts', 403);

  const existing = await postRepo.findImages(postId);
  if (existing.length + files.length > 5) {
    throw new AppError(`Cannot exceed 5 images per post (currently has ${existing.length})`, 400);
  }

  const uploaded = await Promise.all(
    files.map((f) =>
      uploadImage(f.buffer, {
        folder: 'neighbourhood/posts',
        eager: [{ width: 400, height: 400, crop: 'fill' }],
      })
    )
  );
  await postRepo.saveImages(postId, uploaded);

  const images = await postRepo.findImages(postId);
  return { images: images.map(formatImage) };
};

const getFeed = async ({ neighborhoodId, type, page, limit }, userId) => {
  const isMember = await postRepo.verifyUserInNeighborhood(userId, neighborhoodId);
  if (!isMember) throw new AppError('You are not a member of this neighborhood', 403);

  const { rows, total } = await postRepo.findFeed({ neighborhoodId, type, page, limit });

  // Batch-load images to avoid N+1
  const postIds = rows.map((p) => p.id);
  const allImages = await postRepo.findImagesByPostIds(postIds);

  const imageMap = allImages.reduce((acc, img) => {
    if (!acc[img.post_id]) acc[img.post_id] = [];
    acc[img.post_id].push(formatImage(img));
    return acc;
  }, {});

  return {
    items: rows.map((p) => formatPost({ ...p, images: imageMap[p.id] || [] }, userId)),
    total,
    page,
    limit,
    hasMore: page * limit < total,
  };
};

const getPostById = async (id, userId) => {
  const post = await postRepo.findById(id);
  if (!post) throw new AppError('Post not found', 404);

  const images = await postRepo.findImages(id);
  return formatPost({ ...post, images: images.map(formatImage) }, userId);
};

const deletePost = async (id, userId, userRole) => {
  const ownerId = await postRepo.findOwner(id);
  if (!ownerId) throw new AppError('Post not found', 404);
  if (ownerId !== userId && !['admin', 'moderator'].includes(userRole)) {
    throw new AppError('You can only delete your own posts', 403);
  }
  await postRepo.remove(id, userRole === 'user' ? userId : ownerId);
};

const recordView = async (id) => {
  await postRepo.incrementViews(id);
};

module.exports = { createPost, uploadPostImages, getFeed, getPostById, deletePost, recordView };
