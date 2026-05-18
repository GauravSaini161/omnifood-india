const router = require('express').Router();
const ctrl = require('../controllers/payment.controller');
const { protect } = require('../middleware/auth');

router.post('/create-razorpay-order', protect, ctrl.createRazorpayOrder);
router.post('/verify-razorpay', protect, ctrl.verifyRazorpayPayment);
router.post('/create-intent', protect, ctrl.createPaymentIntent); // Stripe fallback
router.post('/webhook/razorpay', ctrl.razorpayWebhook);
router.post('/webhook/stripe', ctrl.stripeWebhook);
module.exports = router;
