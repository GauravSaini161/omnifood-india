const { Payment, Order } = require('../models');
const { success, error } = require('../utils/apiResponse');
const logger = require('../utils/logger');

// ── Razorpay (primary) ────────────────────────────────────────
let razorpay;
try {
  const Razorpay = require('razorpay');
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
} catch (_) { /* razorpay package not installed */ }

// ── Stripe (fallback) ─────────────────────────────────────────
let stripe;
try {
  if (process.env.STRIPE_SECRET_KEY) {
    stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
  }
} catch (_) { /* stripe package not installed */ }

const crypto = require('crypto');

// Create Razorpay order (primary)
exports.createRazorpayOrder = async (req, res, next) => {
  try {
    const { amount, currency = 'INR' } = req.body;
    if (!razorpay) return res.status(503).json({ message: 'Razorpay not configured' });

    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100), // paise
      currency,
      receipt: `rcpt_${Date.now()}`,
      notes: { userId: req.user._id.toString() },
    });

    await Payment.create({
      user: req.user._id,
      amount,
      currency,
      razorpayOrderId: order.id,
      status: 'pending',
      method: 'razorpay',
    });

    success(res, { orderId: order.id, amount: order.amount, currency: order.currency, key: process.env.RAZORPAY_KEY_ID });
  } catch (err) { next(err); }
};

// Verify Razorpay payment signature
exports.verifyRazorpayPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSig = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(body).digest('hex');

    if (expectedSig !== razorpay_signature) {
      return res.status(400).json({ message: 'Invalid payment signature' });
    }

    await Payment.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      { status: 'succeeded', razorpayPaymentId: razorpay_payment_id }
    );
    logger.info(`Razorpay payment verified: ${razorpay_payment_id}`);
    success(res, { verified: true, paymentId: razorpay_payment_id });
  } catch (err) { next(err); }
};

// Stripe fallback: create payment intent
exports.createPaymentIntent = async (req, res, next) => {
  try {
    const { amount, currency = 'inr' } = req.body;
    if (!stripe) return res.status(503).json({ message: 'Stripe not configured' });

    const intent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency,
      metadata: { userId: req.user._id.toString() },
    });

    await Payment.create({
      user: req.user._id,
      amount,
      currency,
      stripePaymentIntentId: intent.id,
      status: 'pending',
      method: 'stripe',
    });

    success(res, { clientSecret: intent.client_secret });
  } catch (err) { next(err); }
};

// Razorpay webhook
exports.razorpayWebhook = async (req, res) => {
  try {
    const sig = req.headers['x-razorpay-signature'];
    const body = JSON.stringify(req.body);
    const expected = crypto.createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET || '').update(body).digest('hex');
    if (sig !== expected) return res.status(400).send('Webhook error');

    const event = req.body;
    if (event.event === 'payment.captured') {
      const pid = event.payload.payment.entity.id;
      await Payment.findOneAndUpdate({ razorpayPaymentId: pid }, { status: 'succeeded' });
      logger.info(`Razorpay payment captured: ${pid}`);
    }
    res.json({ received: true });
  } catch { res.status(400).send('Webhook error'); }
};

// Stripe webhook
exports.stripeWebhook = async (req, res) => {
  if (!stripe) return res.status(503).send('Stripe not configured');
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch { return res.status(400).send('Webhook error'); }

  if (event.type === 'payment_intent.succeeded') {
    const pi = event.data.object;
    await Payment.findOneAndUpdate({ stripePaymentIntentId: pi.id }, { status: 'succeeded', stripeChargeId: pi.latest_charge });
    logger.info(`Stripe payment succeeded: ${pi.id}`);
  }
  res.json({ received: true });
};
