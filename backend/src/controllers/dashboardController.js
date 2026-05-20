import { asyncHandler } from '../utils/asyncHandler.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import Category from '../models/Category.js';

export const getStats = asyncHandler(async (req, res) => {
  const [products, orders, pendingOrders, customers, categories, revenueAgg, recentOrders, lowStock, monthlySales, bestSellers] = await Promise.all([
    Product.countDocuments(),
    Order.countDocuments(),
    Order.countDocuments({ orderStatus: 'Pending' }),
    User.countDocuments({ role: 'customer' }),
    Category.countDocuments(),
    Order.aggregate([{ $match: { orderStatus: { $ne: 'Cancelled' } } }, { $group: { _id: null, total: { $sum: '$totalPrice' } } }]),
    Order.find().sort({ createdAt: -1 }).limit(6).populate('user', 'name email phone'),
    Product.find({ stock: { $lte: 5 } }).select('name stock price').limit(6),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $group: { _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } }, revenue: { $sum: '$totalPrice' }, orders: { $sum: 1 } } },
      { $sort: { '_id.y': 1, '_id.m': 1 } }, { $limit: 12 }
    ]),
    Order.aggregate([
      { $unwind: '$orderItems' },
      { $group: { _id: '$orderItems.name', qty: { $sum: '$orderItems.quantity' }, revenue: { $sum: { $multiply: ['$orderItems.price', '$orderItems.quantity'] } } } },
      { $sort: { qty: -1 } }, { $limit: 5 }
    ]),
  ]);
  res.json({ success: true, data: { products, orders, pendingOrders, customers, categories, revenue: revenueAgg[0]?.total || 0, recentOrders, lowStock, monthlySales, bestSellers } });
});
