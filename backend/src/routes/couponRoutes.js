import express from 'express';
import { listCoupons, createCoupon, updateCoupon, deleteCoupon, validateCoupon } from '../controllers/couponController.js';
import { protect, admin } from '../middleware/authMiddleware.js';
const router = express.Router();
router.post('/validate', validateCoupon);
router.route('/').get(protect, admin, listCoupons).post(protect, admin, createCoupon);
router.route('/:id').put(protect, admin, updateCoupon).delete(protect, admin, deleteCoupon);
export default router;
