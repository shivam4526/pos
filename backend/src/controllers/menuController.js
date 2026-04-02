const Menu = require('../models/Menu');

const menuController = {
  async getMenuByOutletId(req, res) {
    try {
      const { outletId } = req.params;
      
      if (!outletId || isNaN(outletId)) {
        return res.status(400).json({
          success: false,
          message: 'Valid outlet ID is required'
        });
      }

      const menu = await Menu.getMenuByOutletId(outletId);
      
      res.status(200).json({
        success: true,
        data: menu
      });
    } catch (error) {
      console.error('Error fetching menu:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
};

module.exports = menuController;
