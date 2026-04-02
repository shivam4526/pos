const Dashboard = require('../models/Dashboard');

const dashboardController = {
  async getDashboardStats(req, res) {
    try {
      const { outletId } = req.params;
      
      if (!outletId || isNaN(outletId)) {
        return res.status(400).json({
          success: false,
          message: 'Valid outlet ID is required'
        });
      }

      const stats = await Dashboard.getDashboardStats(outletId);
      
      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
};

module.exports = dashboardController;
