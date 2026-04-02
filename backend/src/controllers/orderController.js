const Order = require('../models/Order');
const Joi = require('joi');

const orderSchema = Joi.object({
  outlet_id: Joi.number().integer().positive().required(),
  customer_name: Joi.string().min(1).max(255).required(),
  table_number: Joi.string().max(20).optional().allow(''),
  items: Joi.array().items(
    Joi.object({
      menu_item_id: Joi.number().integer().positive().required(),
      quantity: Joi.number().integer().positive().required()
    })
  ).min(1).required()
});

const statusSchema = Joi.object({
  status: Joi.string().valid('pending', 'accepted', 'preparing', 'ready', 'completed').required()
});

const orderController = {
  async createOrder(req, res) {
    try {
      const { error, value } = orderSchema.validate(req.body);
      
      if (error) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          details: error.details[0].message
        });
      }

      const order = await Order.createOrder(value);
      
      res.status(201).json({
        success: true,
        message: 'Order created successfully',
        data: order
      });
    } catch (error) {
      console.error('Error creating order:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  },

  async getOrdersByOutletId(req, res) {
    try {
      const { outletId } = req.params;
      
      if (!outletId || isNaN(outletId)) {
        return res.status(400).json({
          success: false,
          message: 'Valid outlet ID is required'
        });
      }

      const orders = await Order.getOrdersByOutletId(outletId);
      
      res.status(200).json({
        success: true,
        data: orders
      });
    } catch (error) {
      console.error('Error fetching orders:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  },

  async getOrderById(req, res) {
    try {
      const { orderId } = req.params;
      
      if (!orderId || isNaN(orderId)) {
        return res.status(400).json({
          success: false,
          message: 'Valid order ID is required'
        });
      }

      const order = await Order.getOrderById(orderId);
      
      if (!order) {
        return res.status(404).json({
          success: false,
          message: 'Order not found'
        });
      }
      
      res.status(200).json({
        success: true,
        data: order
      });
    } catch (error) {
      console.error('Error fetching order:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  },

  async updateOrderStatus(req, res) {
    try {
      const { orderId } = req.params;
      const { error, value } = statusSchema.validate(req.body);
      
      if (!orderId || isNaN(orderId)) {
        return res.status(400).json({
          success: false,
          message: 'Valid order ID is required'
        });
      }

      if (error) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          details: error.details[0].message
        });
      }

      const updatedOrder = await Order.updateOrderStatus(orderId, value.status);
      
      if (!updatedOrder) {
        return res.status(404).json({
          success: false,
          message: 'Order not found'
        });
      }
      
      res.status(200).json({
        success: true,
        message: 'Order status updated successfully',
        data: updatedOrder
      });
    } catch (error) {
      console.error('Error updating order status:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
};

module.exports = orderController;
