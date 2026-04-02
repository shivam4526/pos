const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menuController');

// GET /menu/:outletId - Get menu for a specific outlet
router.get('/:outletId', menuController.getMenuByOutletId);

module.exports = router;
