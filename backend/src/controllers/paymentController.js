const Payment = require('../models/Payment');
const Joi = require('joi');

const paymentSchema = Joi.object({
  order_id: Joi.number().integer().positive().required(),
  method: Joi.string().valid('UPI', 'CASH').required(),
  status: Joi.string().valid('pending', 'paid').required(),
  transaction_id: Joi.string().max(255).optional().allow('')
});

const paymentController = {
  async createPayment(req, res) {
    try {
      const { error, value } = paymentSchema.validate(req.body);
      
      if (error) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          details: error.details[0].message
        });
      }

      const payment = await Payment.createPayment(value);
      
      res.status(201).json({
        success: true,
        message: 'Payment created successfully',
        data: payment
      });
    } catch (error) {
      console.error('Error creating payment:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  },

  async getPaymentByOrderId(req, res) {
    try {
      const { orderId } = req.params;
      
      if (!orderId || isNaN(orderId)) {
        return res.status(400).json({
          success: false,
          message: 'Valid order ID is required'
        });
      }

      const payment = await Payment.getPaymentByOrderId(orderId);
      
      if (!payment) {
        return res.status(404).json({
          success: false,
          message: 'Payment not found'
        });
      }
      
      res.status(200).json({
        success: true,
        data: payment
      });
    } catch (error) {
      console.error('Error fetching payment:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
};

module.exports = paymentController;
