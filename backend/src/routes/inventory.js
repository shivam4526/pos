const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');

// GET /inventory/:outletId - Get inventory for outlet
router.get('/:outletId', inventoryController.getInventory);

// PUT /inventory/stock - Update stock
router.put('/stock', inventoryController.updateStock);

// GET /inventory/low-stock/:outletId - Get low stock items
router.get('/low-stock/:outletId', inventoryController.getLowStockItems);

// GET /inventory/movements/:inventoryId - Get stock movements
router.get('/movements/:inventoryId', inventoryController.getStockMovements);

// GET /inventory/stats/:outletId - Get inventory statistics
router.get('/stats/:outletId', inventoryController.getInventoryStats);

module.exports = router;
