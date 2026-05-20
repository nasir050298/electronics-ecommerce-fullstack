import { asyncHandler } from '../utils/asyncHandler.js';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const dataUri = (file) => `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;

export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) { res.status(400); throw new Error('No image file uploaded'); }
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    res.status(400); throw new Error('Cloudinary environment variables are missing. Use image URL or configure Cloudinary.');
  }
  const result = await cloudinary.uploader.upload(dataUri(req.file), { folder: 'electrohub/products' });
  res.status(201).json({ success: true, url: result.secure_url, publicId: result.public_id });
});
