'use strict';

const formatPost = (post, requesterId) => ({
  id: post.id,
  type: post.type,
  title: post.title || null,
  content: post.content,
  isAnonymous: Boolean(Number(post.is_anonymous)),
  status: post.status,
  viewsCount: Number(post.views_count),
  commentsCount: Number(post.comments_count),
  images: post.images || [],
  author: post.is_anonymous
    ? null
    : {
        id: post.author_id,
        name: post.author_name || null,
        avatarUrl: post.author_avatar || null,
      },
  neighborhood: {
    id: post.neighborhood_id,
    name: post.neighborhood_name,
  },
  isOwner: requesterId ? post.author_id === requesterId : false,
  createdAt: post.created_at,
  updatedAt: post.updated_at,
});

const formatImage = (img) => ({
  id: img.id,
  url: img.url,
  thumbnailUrl: img.thumbnail_url || null,
  displayOrder: img.display_order,
});

module.exports = { formatPost, formatImage };
