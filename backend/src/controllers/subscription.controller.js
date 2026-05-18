const { Subscription, User } = require('../models');
const { success, error } = require('../utils/apiResponse');

exports.getSubscriptions = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { user: req.user._id };
    const { page = 1, limit = 20, status } = req.query;
    if (status) filter.status = status;
    const skip = (page - 1) * limit;
    const [subscriptions, total] = await Promise.all([
      Subscription.find(filter).populate('user', 'name email').sort('-createdAt').skip(skip).limit(+limit),
      Subscription.countDocuments(filter),
    ]);
    success(res, { subscriptions, total, page: +page, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
};

exports.createSubscription = async (req, res, next) => {
  try {
    const { plan, mealsPerDay, pricePerMonth } = req.body;
    const existing = await Subscription.findOne({ user: req.user._id, status: 'active' });
    if (existing) return error(res, 'You already have an active subscription', 400);
    const sub = await Subscription.create({ user: req.user._id, plan, mealsPerDay, pricePerMonth });
    success(res, { subscription: sub }, 'Subscription created', 201);
  } catch (err) { next(err); }
};

exports.updateSubscription = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, user: req.user._id };
    const sub = await Subscription.findOneAndUpdate(filter, req.body, { new: true, runValidators: true });
    if (!sub) return error(res, 'Subscription not found', 404);
    success(res, { subscription: sub }, 'Subscription updated');
  } catch (err) { next(err); }
};

exports.deleteSubscription = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, user: req.user._id };
    const sub = await Subscription.findOneAndDelete(filter);
    if (!sub) return error(res, 'Subscription not found', 404);
    success(res, null, 'Subscription deleted');
  } catch (err) { next(err); }
};

exports.cancelSubscription = async (req, res, next) => {
  try {
    const sub = await Subscription.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { status: 'cancelled' },
      { new: true }
    );
    if (!sub) return error(res, 'Subscription not found', 404);
    success(res, { subscription: sub }, 'Subscription cancelled');
  } catch (err) { next(err); }
};
