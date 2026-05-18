const mongoose = require('mongoose');
const { Schema } = mongoose;

// ── USER ──────────────────────────────────────────────────────
const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  avatar: String,
  phone: String,
  address: { street: String, city: String, state: String, zip: String, country: { type: String, default: 'India' } },
  isActive: { type: Boolean, default: true },
  passwordResetToken: String,
  passwordResetExpires: Date,
}, { timestamps: true });
userSchema.index({ email: 1 });

// ── CATEGORY ──────────────────────────────────────────────────
const categorySchema = new Schema({
  name: { type: String, required: true, unique: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  icon: String,
  description: String,
}, { timestamps: true });

// ── MEAL ──────────────────────────────────────────────────────
const mealSchema = new Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  emoji: { type: String, default: '🍽️' },
  image: String,
  category: { type: Schema.Types.ObjectId, ref: 'Category' },
  tags: [String],
  calories: Number,
  protein: Number,
  carbs: Number,
  fat: Number,
  isVegan: { type: Boolean, default: false },
  isGlutenFree: { type: Boolean, default: false },
  isAvailable: { type: Boolean, default: true },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
}, { timestamps: true });
mealSchema.index({ name: 'text', description: 'text' });
mealSchema.index({ category: 1, isAvailable: 1 });

// ── CART ──────────────────────────────────────────────────────
const cartItemSchema = new Schema({
  meal: { type: Schema.Types.ObjectId, ref: 'Meal', required: true },
  quantity: { type: Number, required: true, min: 1, default: 1 },
  price: { type: Number, required: true },
});
const cartSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  items: [cartItemSchema],
}, { timestamps: true });
cartSchema.virtual('total').get(function () {
  return this.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
});

// ── ORDER ──────────────────────────────────────────────────────
const orderItemSchema = new Schema({ meal: { type: Schema.Types.ObjectId, ref: 'Meal' }, name: String, emoji: String, quantity: Number, price: Number });
const orderSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  items: [orderItemSchema],
  subtotal: { type: Number, required: true },
  tax: { type: Number, default: 0 },
  deliveryFee: { type: Number, default: 49 },
  total: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  status: { type: String, enum: ['pending', 'confirmed', 'preparing', 'delivering', 'delivered', 'cancelled'], default: 'pending' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'pending' },
  paymentIntentId: String,
  razorpayOrderId: String,
  deliveryAddress: { street: String, city: String, state: String, zip: String, country: { type: String, default: 'India' } },
  notes: String,
}, { timestamps: true });
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1 });

// ── SUBSCRIPTION ──────────────────────────────────────────────
const subscriptionSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  plan: { type: String, enum: ['starter', 'complete', 'premium'], required: true },
  mealsPerDay: { type: Number, required: true },
  pricePerMonth: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  status: { type: String, enum: ['active', 'paused', 'cancelled'], default: 'active' },
  razorpaySubscriptionId: String,
  stripeSubscriptionId: String,
  currentPeriodEnd: Date,
}, { timestamps: true });

// ── PAYMENT ──────────────────────────────────────────────────
const paymentSchema = new Schema({
  order: { type: Schema.Types.ObjectId, ref: 'Order' },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  status: { type: String, enum: ['pending', 'succeeded', 'failed', 'refunded'], default: 'pending' },
  method: { type: String, enum: ['razorpay', 'stripe', 'upi', 'card', 'netbanking'], default: 'razorpay' },
  razorpayOrderId: String,
  razorpayPaymentId: String,
  stripePaymentIntentId: String,
  stripeChargeId: String,
}, { timestamps: true });

// ── REVIEW ────────────────────────────────────────────────────
const reviewSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  meal: { type: Schema.Types.ObjectId, ref: 'Meal', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, maxlength: 500 },
}, { timestamps: true });
reviewSchema.index({ meal: 1, user: 1 }, { unique: true });

// ── CONTACT ──────────────────────────────────────────────────
const contactSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  subject: String,
  message: { type: String, required: true },
  isRead: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = {
  User: mongoose.model('User', userSchema),
  Category: mongoose.model('Category', categorySchema),
  Meal: mongoose.model('Meal', mealSchema),
  Cart: mongoose.model('Cart', cartSchema),
  Order: mongoose.model('Order', orderSchema),
  Subscription: mongoose.model('Subscription', subscriptionSchema),
  Payment: mongoose.model('Payment', paymentSchema),
  Review: mongoose.model('Review', reviewSchema),
  Contact: mongoose.model('Contact', contactSchema),
};
