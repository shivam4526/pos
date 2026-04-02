const Inventory = require('../models/Inventory');

const inventoryController = {
  async getInventory(req, res) {
    try {
      const { outletId } = req.params;
      
      if (!outletId || isNaN(outletId)) {
        return res.status(400).json({
          success: false,
          message: 'Valid outlet ID is required'
        });
      }

      const inventory = await Inventory.getInventoryByOutletId(outletId);
      
      res.status(200).json({
        success: true,
        data: inventory
      });
    } catch (error) {
      console.error('Error fetching inventory:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  },

  async updateStock(req, res) {
    try {
      const { inventoryId, quantity, movementType, reason } = req.body;
      const createdBy = req.user?.id || 1; // Get from authenticated user or default
      
      if (!inventoryId || !quantity || !movementType) {
        return res.status(400).json({
          success: false,
          message: 'Inventory ID, quantity, and movement type are required'
        });
      }

      const validTypes = ['IN', 'OUT', 'ADJUSTMENT', 'WASTE'];
      if (!validTypes.includes(movementType)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid movement type'
        });
      }

      const result = await Inventory.updateStock(inventoryId, quantity, movementType, reason, createdBy);
      
      if (result.success) {
        res.status(200).json({
          success: true,
          message: 'Stock updated successfully',
          newStock: result.newStock
        });
      } else {
        res.status(400).json({
          success: false,
          message: 'Failed to update stock'
        });
      }
    } catch (error) {
      console.error('Error updating stock:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  },

  async getLowStockItems(req, res) {
    try {
      const { outletId } = req.params;
      
      if (!outletId || isNaN(outletId)) {
        return res.status(400).json({
          success: false,
          message: 'Valid outlet ID is required'
        });
      }

      const lowStockItems = await Inventory.getLowStockItems(outletId);
      
      res.status(200).json({
        success: true,
        data: lowStockItems
      });
    } catch (error) {
      console.error('Error fetching low stock items:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  },

  async getStockMovements(req, res) {
    try {
      const { inventoryId } = req.params;
      const { limit = 50 } = req.query;
      
      if (!inventoryId || isNaN(inventoryId)) {
        return res.status(400).json({
          success: false,
          message: 'Valid inventory ID is required'
        });
      }

      const movements = await Inventory.getStockMovements(inventoryId, parseInt(limit));
      
      res.status(200).json({
        success: true,
        data: movements
      });
    } catch (error) {
      console.error('Error fetching stock movements:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  },

  async getInventoryStats(req, res) {
    try {
      const { outletId } = req.params;
      
      if (!outletId || isNaN(outletId)) {
        return res.status(400).json({
          success: false,
          message: 'Valid outlet ID is required'
        });
      }

      const stats = await Inventory.getInventoryStats(outletId);
      
      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error fetching inventory stats:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
};

module.exports = inventoryController;
