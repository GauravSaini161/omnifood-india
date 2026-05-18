const { Cart, Meal } = require('../models');
const { success, error } = require('../utils/apiResponse');

exports.getCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.meal', 'name emoji price');
    success(res, { cart: cart || { items: [], total: 0 } });
  } catch (err) { next(err); }
};

exports.addItem = async (req, res, next) => {
  try {
    const { mealId, quantity = 1 } = req.body;
    const meal = await Meal.findById(mealId);
    if (!meal) return error(res, 'Meal not found', 404);
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = new Cart({ user: req.user._id, items: [] });
    const idx = cart.items.findIndex((i) => i.meal.toString() === mealId);
    if (idx >= 0) cart.items[idx].quantity += quantity;
    else cart.items.push({ meal: mealId, quantity, price: meal.price });
    await cart.save();
    await cart.populate('items.meal', 'name emoji price');
    success(res, { cart }, 'Item added');
  } catch (err) { next(err); }
};

exports.updateItem = async (req, res, next) => {
  try {
    const { mealId, quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return error(res, 'Cart not found', 404);
    if (quantity <= 0) {
      cart.items = cart.items.filter((i) => i.meal.toString() !== mealId);
    } else {
      const item = cart.items.find((i) => i.meal.toString() === mealId);
      if (item) item.quantity = quantity;
    }
    await cart.save();
    await cart.populate('items.meal', 'name emoji price');
    success(res, { cart });
  } catch (err) { next(err); }
};

exports.removeItem = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return error(res, 'Cart not found', 404);
    cart.items = cart.items.filter((i) => i.meal.toString() !== req.params.id);
    await cart.save();
    success(res, { cart }, 'Item removed');
  } catch (err) { next(err); }
};

exports.clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    success(res, null, 'Cart cleared');
  } catch (err) { next(err); }
};
