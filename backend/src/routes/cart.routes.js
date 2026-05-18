// cart.routes.js
const cartRouter = require('express').Router();
const cartCtrl = require('../controllers/cart.controller');
const { protect } = require('../middleware/auth');
cartRouter.get('/', protect, cartCtrl.getCart);
cartRouter.post('/add', protect, cartCtrl.addItem);
cartRouter.put('/update', protect, cartCtrl.updateItem);
cartRouter.delete('/remove/:id', protect, cartCtrl.removeItem);
cartRouter.delete('/clear', protect, cartCtrl.clearCart);
module.exports = { cartRouter };
