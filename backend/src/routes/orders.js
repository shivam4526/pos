const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

// POST /orders - Create a new order
router.post('/', orderController.createOrder);

// GET /orders/:outletId - Get all orders for an outlet
router.get('/:outletId', orderController.getOrdersByOutletId);

// GET /orders/order/:orderId - Get a specific order by ID
router.get('/order/:orderId', orderController.getOrderById);

// PATCH /orders/:orderId/status - Update order status
router.patch('/:orderId/status', orderController.updateOrderStatus);

module.exports = router;
