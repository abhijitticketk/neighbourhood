'use strict';

const cloudinary = require('../../config/cloudinary');

/**
 * Upload image buffer to Cloudinary.
 * @param {Buffer} buffer
 * @param {{ folder: string, eager?: object[] }} options
 * @returns {{ url: string, publicId: string, thumbnailUrl: string|null }}
 */
const uploadImage = (buffer, options = {}) => {
  const { folder = 'neighbourhood/misc', eager } = options;

  return new Promise((resolve, reject) => {
    const uploadOptions = {
      folder,
      resource_type: 'image',
      transformation: [{ quality: 'auto', fetch_format: 'auto' }],
    };
    if (eager) uploadOptions.eager = eager;

    const stream = cloudinary.uploader.upload_stream(uploadOptions, (err, result) => {
      if (err) return reject(err);
      resolve({
        url: result.secure_url,
        publicId: result.public_id,
        thumbnailUrl: result.eager?.[0]?.secure_url || null,
      });
    });

    stream.end(buffer);
  });
};

const deleteImage = async (publicId) => {
  if (!publicId) return;
  await cloudinary.uploader.destroy(publicId);
};

module.exports = { uploadImage, deleteImage };
