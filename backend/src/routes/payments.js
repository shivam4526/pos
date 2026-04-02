const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

// POST /payments - Create a new payment
router.post('/', paymentController.createPayment);

// GET /payments/:orderId - Get payment by order ID
router.get('/:orderId', paymentController.getPaymentByOrderId);

module.exports = router;
