const db = require('../config/database');

class Menu {
  static async getMenuByOutletId(outletId) {
    const query = `
      SELECT 
        c.id as category_id,
        c.name as category_name,
        mi.id as item_id,
        mi.name as item_name,
        mi.description,
        mi.price,
        mi.is_available
      FROM menu_categories c
      LEFT JOIN menu_items mi ON c.id = mi.category_id
      WHERE c.outlet_id = $1
      ORDER BY c.name, mi.name
    `;
    
    const result = await db.query(query, [outletId]);
    
    // Group items by category
    const categories = {};
    result.rows.forEach(row => {
      if (!categories[row.category_id]) {
        categories[row.category_id] = {
          id: row.category_id,
          name: row.category_name,
          items: []
        };
      }
      
      if (row.item_id) {
        categories[row.category_id].items.push({
          id: row.item_id,
          name: row.item_name,
          description: row.description,
          price: parseFloat(row.price),
          is_available: row.is_available
        });
      }
    });
    
    return Object.values(categories);
  }

  static async getMenuItemById(itemId) {
    const query = `
      SELECT mi.*, c.outlet_id
      FROM menu_items mi
      JOIN menu_categories c ON mi.category_id = c.id
      WHERE mi.id = $1
    `;
    
    const result = await db.query(query, [itemId]);
    return result.rows[0];
  }
}

module.exports = Menu;
