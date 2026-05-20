import { asyncHandler } from '../utils/asyncHandler.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import { calcDiscount } from './couponController.js';

export const createOrder = asyncHandler(async (req, res) => {
  const { orderItems, shippingAddress, paymentMethod, guest, notes, couponCode, transactionId } = req.body;
  if (!orderItems?.length) { res.status(400); throw new Error('No order items'); }
  const ids = orderItems.map((i) => i.product);
  const products = await Product.find({ _id: { $in: ids } });
  const items = orderItems.map((item) => {
    const product = products.find((p) => p._id.toString() === item.product);
    if (!product) throw new Error('Invalid product in order');
    if (product.stock < item.quantity) throw new Error(`${product.name} is out of stock`);
    const price = product.discountPrice || product.price;
    return { product: product._id, name: product.name, image: product.images?.[0], price, quantity: Number(item.quantity) };
  });
  const itemsPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingPrice = itemsPrice > 1000 ? 0 : 60;
  const taxPrice = 0;
  let discountPrice = 0;
  let appliedCoupon = '';
  if (couponCode) {
    const coupon = await Coupon.findOne({ code: String(couponCode).toUpperCase() });
    discountPrice = calcDiscount(coupon, itemsPrice);
    if (discountPrice > 0) appliedCoupon = coupon.code;
  }
  const totalPrice = Math.max(itemsPrice + shippingPrice + taxPrice - discountPrice, 0);

  const order = await Order.create({
    user: req.user?._id,
    guest,
    orderItems: items,
    shippingAddress,
    paymentMethod,
    transactionId,
    itemsPrice,
    shippingPrice,
    taxPrice,
    discountPrice,
    couponCode: appliedCoupon,
    totalPrice,
    notes,
  });
  for (const item of items) await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
  console.log(`[ORDER] New order ${order._id} total ${totalPrice}. Email/SMS notification can be connected with SMTP or SMS gateway.`);
  res.status(201).json({ success: true, data: order });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, data: orders });
});

export const getOrders = asyncHandler(async (req, res) => {
  const query = {};
  if (req.query.status) query.orderStatus = req.query.status;
  if (req.query.paymentStatus) query.paymentStatus = req.query.paymentStatus;
  if (req.query.search) {
    query.$or = [
      { 'guest.name': new RegExp(req.query.search, 'i') },
      { 'guest.email': new RegExp(req.query.search, 'i') },
      { 'guest.phone': new RegExp(req.query.search, 'i') },
    ];
  }
  if (req.query.from || req.query.to) {
    query.createdAt = {};
    if (req.query.from) query.createdAt.$gte = new Date(req.query.from);
    if (req.query.to) query.createdAt.$lte = new Date(req.query.to);
  }
  const orders = await Order.find(query).populate('user', 'name email phone').sort({ createdAt: -1 });
  res.json({ success: true, data: orders });
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone');
  if (!order) { res.status(404); throw new Error('Order not found'); }
  if (req.user.role !== 'admin' && order.user?.toString() !== req.user._id.toString()) { res.status(403); throw new Error('Not allowed to view this order'); }
  res.json({ success: true, data: order });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }
  order.orderStatus = req.body.orderStatus || order.orderStatus;
  order.paymentStatus = req.body.paymentStatus || order.paymentStatus;
  order.transactionId = req.body.transactionId ?? order.transactionId;
  await order.save();
  res.json({ success: true, data: order });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) { res.status(404); throw new Error('Order not found'); }
  if (req.user.role !== 'admin' && order.user?.toString() !== req.user._id.toString()) { res.status(403); throw new Error('Not allowed'); }
  if (['Delivered', 'Cancelled', 'Returned'].includes(order.orderStatus)) { res.status(400); throw new Error('This order cannot be cancelled'); }
  order.orderStatus = 'Cancelled';
  await order.save();
  for (const item of order.orderItems) await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
  res.json({ success: true, data: order });
});
