import { asyncHandler } from '../utils/asyncHandler.js';
import User from '../models/User.js';
import Order from '../models/Order.js';

export const getCustomers = asyncHandler(async (req, res) => {
  const q = req.query.search ? { role: 'customer', $or: [
    { name: new RegExp(req.query.search, 'i') },
    { email: new RegExp(req.query.search, 'i') },
    { phone: new RegExp(req.query.search, 'i') },
  ] } : { role: 'customer' };
  const customers = await User.find(q).select('-password').sort({ createdAt: -1 });
  const totals = await Order.aggregate([{ $match: { user: { $ne: null } } }, { $group: { _id: '$user', spent: { $sum: '$totalPrice' }, orders: { $sum: 1 } } }]);
  const map = new Map(totals.map(t => [t._id.toString(), t]));
  res.json({ success: true, data: customers.map(c => ({ ...c.toObject(), spent: map.get(c._id.toString())?.spent || 0, orders: map.get(c._id.toString())?.orders || 0 })) });
});
