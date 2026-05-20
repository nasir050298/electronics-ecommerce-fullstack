import { asyncHandler } from '../utils/asyncHandler.js';
import Brand from '../models/Brand.js';

export const getBrands = asyncHandler(async (req, res) => {
  const query = req.query.admin === 'true' ? {} : { isActive: true };
  const brands = await Brand.find(query).sort({ name: 1 });
  res.json({ success: true, data: brands });
});
export const createBrand = asyncHandler(async (req, res) => {
  const brand = await Brand.create(req.body);
  res.status(201).json({ success: true, data: brand });
});
export const updateBrand = asyncHandler(async (req, res) => {
  const brand = await Brand.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!brand) { res.status(404); throw new Error('Brand not found'); }
  res.json({ success: true, data: brand });
});
export const deleteBrand = asyncHandler(async (req, res) => {
  const brand = await Brand.findByIdAndDelete(req.params.id);
  if (!brand) { res.status(404); throw new Error('Brand not found'); }
  res.json({ success: true, message: 'Brand deleted' });
});
