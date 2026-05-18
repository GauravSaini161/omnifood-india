const router = require('express').Router();
const ctrl = require('../controllers/order.controller');
const { protect, admin } = require('../middleware/auth');
router.post('/', protect, ctrl.createOrder);
router.get('/', protect, ctrl.getOrders);
router.get('/:id', protect, ctrl.getOrder);
router.put('/:id/status', protect, admin, ctrl.updateOrderStatus);
module.exports = router;
