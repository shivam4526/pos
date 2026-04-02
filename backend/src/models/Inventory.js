const db = require('../config/database');

class Inventory {
  static async getInventoryByOutletId(outletId) {
    const query = `
      SELECT 
        i.*,
        mi.name as item_name,
        mi.description as item_description,
        mi.price as selling_price
      FROM inventory i
      LEFT JOIN menu_items mi ON i.menu_item_id = mi.id
      WHERE i.outlet_id = $1
      ORDER BY mi.name
    `;
    
    const result = await db.query(query, [outletId]);
    return result.rows;
  }

  static async updateStock(inventoryId, quantity, movementType, reason, createdBy) {
    const client = await db.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Get current inventory
      const currentInventoryQuery = 'SELECT current_stock FROM inventory WHERE id = $1';
      const currentResult = await client.query(currentInventoryQuery, [inventoryId]);
      const currentStock = currentResult.rows[0].current_stock;
      
      // Calculate new stock
      let newStock;
      if (movementType === 'OUT') {
        newStock = currentStock - quantity;
      } else {
        newStock = currentStock + quantity;
      }
      
      // Update inventory
      const updateQuery = `
        UPDATE inventory 
        SET current_stock = $1, updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
      `;
      await client.query(updateQuery, [newStock, inventoryId]);
      
      // Record stock movement
      const movementQuery = `
        INSERT INTO stock_movements (inventory_id, movement_type, quantity, reason, created_by)
        VALUES ($1, $2, $3, $4)
      `;
      await client.query(movementQuery, [inventoryId, movementType, quantity, reason, createdBy]);
      
      // Check if stock is low
      if (newStock <= 10) {
        const alertQuery = `
          INSERT INTO low_stock_alerts (inventory_id, alert_sent)
          VALUES ($1, FALSE)
          ON CONFLICT (inventory_id) DO NOTHING
        `;
        await client.query(alertQuery, [inventoryId]);
      }
      
      await client.query('COMMIT');
      
      return { success: true, newStock };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async getLowStockItems(outletId) {
    const query = `
      SELECT 
        i.*,
        mi.name as item_name,
        mi.description as item_description,
        mi.price as selling_price
      FROM inventory i
      LEFT JOIN menu_items mi ON i.menu_item_id = mi.id
      WHERE i.outlet_id = $1 AND i.current_stock <= i.min_stock_level
      ORDER BY i.current_stock ASC
    `;
    
    const result = await db.query(query, [outletId]);
    return result.rows;
  }

  static async getStockMovements(inventoryId, limit = 50) {
    const query = `
      SELECT 
        sm.*,
        mi.name as item_name
      FROM stock_movements sm
      LEFT JOIN inventory i ON sm.inventory_id = i.id
      LEFT JOIN menu_items mi ON i.menu_item_id = mi.id
      WHERE sm.inventory_id = $1
      ORDER BY sm.created_at DESC
      LIMIT $2
    `;
    
    const result = await db.query(query, [inventoryId, limit]);
    return result.rows;
  }

  static async getInventoryStats(outletId) {
    const query = `
      SELECT 
        COUNT(*) as total_items,
        COUNT(CASE WHEN current_stock <= min_stock_level THEN 1 END) as low_stock_items,
        SUM(current_stock * unit_cost) as total_inventory_value,
        SUM(CASE WHEN movement_type = 'OUT' THEN quantity ELSE 0 END) as total_sold_today
      FROM inventory i
      WHERE i.outlet_id = $1
    `;
    
    const result = await db.query(query, [outletId]);
    return result.rows[0];
  }
}

module.exports = Inventory;
