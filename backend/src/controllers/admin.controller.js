const { User, Order, Meal, Subscription, Payment, Contact } = require('../models');
const { success } = require('../utils/apiResponse');

exports.getDashboardStats = async (req, res, next) => {
  try {
    const [users, orders, meals, revenue, recentOrders] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Order.countDocuments(),
      Meal.countDocuments(),
      Payment.aggregate([{ $match: { status: 'succeeded' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Order.find().populate('user', 'name email').sort('-createdAt').limit(10),
    ]);

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlyRevenue = await Payment.aggregate([
      { $match: { status: 'succeeded', createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { $month: '$createdAt' }, revenue: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    success(res, {
      stats: { users, orders, meals, revenue: revenue[0]?.total || 0 },
      recentOrders,
      monthlyRevenue,
    });
  } catch (err) { next(err); }
};

exports.getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const filter = search ? { $or: [{ name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }] } : {};
    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      User.find(filter).sort('-createdAt').skip(skip).limit(+limit),
      User.countDocuments(filter),
    ]);
    success(res, { users, total, page: +page, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
};

exports.updateUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    success(res, { user });
  } catch (err) { next(err); }
};

exports.deleteUser = async (req, res, next) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    success(res, null, 'User deleted');
  } catch (err) { next(err); }
};

exports.getContacts = async (req, res, next) => {
  try {
    const contacts = await Contact.find().sort('-createdAt');
    success(res, { contacts });
  } catch (err) { next(err); }
};

exports.getSubscriptions = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = status ? { status } : {};
    const skip = (page - 1) * limit;
    const [subscriptions, total] = await Promise.all([
      Subscription.find(filter).populate('user', 'name email').sort('-createdAt').skip(skip).limit(+limit),
      Subscription.countDocuments(filter),
    ]);
    success(res, { subscriptions, total, page: +page, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
};
