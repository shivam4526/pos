const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

// GET /dashboard/:outletId - Get dashboard stats for an outlet
router.get('/:outletId', dashboardController.getDashboardStats);

module.exports = router;
