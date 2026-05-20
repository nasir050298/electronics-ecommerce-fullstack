import { asyncHandler } from '../utils/asyncHandler.js';
import Coupon from '../models/Coupon.js';

const calcDiscount = (coupon, amount) => {
  if (!coupon || !coupon.isActive) return 0;
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) return 0;
  if (amount < coupon.minOrderAmount) return 0;
  let discount = coupon.type === 'percentage' ? amount * (coupon.value / 100) : coupon.value;
  if (coupon.maxDiscount > 0) discount = Math.min(discount, coupon.maxDiscount);
  return Math.min(discount, amount);
};

export const listCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json({ success: true, data: coupons });
});

export const createCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  res.status(201).json({ success: true, data: coupon });
});

export const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!coupon) { res.status(404); throw new Error('Coupon not found'); }
  res.json({ success: true, data: coupon });
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) { res.status(404); throw new Error('Coupon not found'); }
  res.json({ success: true, message: 'Coupon deleted' });
});

export const validateCoupon = asyncHandler(async (req, res) => {
  const { code, amount } = req.body;
  const coupon = await Coupon.findOne({ code: String(code || '').toUpperCase() });
  if (!coupon) { res.status(404); throw new Error('Invalid coupon code'); }
  const discount = calcDiscount(coupon, Number(amount || 0));
  if (discount <= 0) { res.status(400); throw new Error('Coupon is expired or order amount is too low'); }
  res.json({ success: true, data: { code: coupon.code, discount, type: coupon.type, value: coupon.value } });
});

export { calcDiscount };
