const { Order, Cart } = require('../models');
const { success, error } = require('../utils/apiResponse');
const { orderConfirmEmail } = require('../utils/email');

exports.createOrder = async (req, res, next) => {
  try {
    const { items, subtotal, tax, deliveryFee, total, deliveryAddress, paymentIntentId, notes } = req.body;
    const order = await Order.create({
      user: req.user._id, items, subtotal, tax, deliveryFee, total,
      deliveryAddress, paymentIntentId, notes,
      status: 'confirmed', paymentStatus: 'paid',
    });
    // Clear cart after order
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    orderConfirmEmail(req.user.name, req.user.email, order._id.toString().slice(-8).toUpperCase(), total).catch(() => {});
    success(res, { order }, 'Order placed', 201);
  } catch (err) { next(err); }
};

exports.getOrders = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { user: req.user._id };
    const orders = await Order.find(filter).populate('user', 'name email').sort('-createdAt');
    success(res, { orders });
  } catch (err) { next(err); }
};

exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) return error(res, 'Order not found', 404);
    if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString())
      return error(res, 'Forbidden', 403);
    success(res, { order });
  } catch (err) { next(err); }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!order) return error(res, 'Order not found', 404);
    success(res, { order }, 'Status updated');
  } catch (err) { next(err); }
};
