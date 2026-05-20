import { asyncHandler } from '../utils/asyncHandler.js';
import Banner from '../models/Banner.js';

export const getBanners = asyncHandler(async (req, res) => {
  const query = req.query.admin === 'true' ? {} : { isActive: true };
  const banners = await Banner.find(query).sort({ displayOrder: 1, createdAt: -1 });
  res.json({ success: true, data: banners });
});

export const createBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.create(req.body);
  res.status(201).json({ success: true, data: banner });
});

export const updateBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!banner) { res.status(404); throw new Error('Banner not found'); }
  res.json({ success: true, data: banner });
});

export const deleteBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findByIdAndDelete(req.params.id);
  if (!banner) { res.status(404); throw new Error('Banner not found'); }
  res.json({ success: true, message: 'Banner deleted' });
});
