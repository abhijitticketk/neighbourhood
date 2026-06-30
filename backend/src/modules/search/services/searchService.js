'use strict';

const searchRepo = require('../repositories/searchRepository');

const search = async ({ q, neighborhoodId, type }) => {
  const runAll = type === 'all';

  const [posts, marketplace, services, users] = await Promise.all([
    (runAll || type === 'posts') ? searchRepo.searchPosts(q, neighborhoodId) : [],
    (runAll || type === 'marketplace') ? searchRepo.searchMarketplace(q, neighborhoodId) : [],
    (runAll || type === 'services') ? searchRepo.searchServices(q, neighborhoodId) : [],
    (runAll || type === 'users') ? searchRepo.searchUsers(q) : [],
  ]);

  const totalCount = posts.length + marketplace.length + services.length + users.length;

  return {
    query: q,
    totalCount,
    results: { posts, marketplace, services, users },
  };
};

module.exports = { search };
