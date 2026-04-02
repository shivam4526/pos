const db = require('../config/database');

class Order {
  static async createOrder(orderData) {
    const { outlet_id, customer_name, table_number, items } = orderData;
    
    const client = await db.pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Calculate total amount
      let totalAmount = 0;
      const orderItems = [];
      
      for (const item of items) {
        const menuItemQuery = 'SELECT price FROM menu_items WHERE id = $1 AND is_available = true';
        const menuItemResult = await client.query(menuItemQuery, [item.menu_item_id]);
        
        if (menuItemResult.rows.length === 0) {
          throw new Error(`Menu item ${item.menu_item_id} not found or unavailable`);
        }
        
        const price = parseFloat(menuItemResult.rows[0].price);
        const itemTotal = price * item.quantity;
        totalAmount += itemTotal;
        
        orderItems.push({
          menu_item_id: item.menu_item_id,
          quantity: item.quantity,
          price: price
        });
      }
      
      // Create order
      const orderQuery = `
        INSERT INTO orders (outlet_id, customer_name, table_number, total_amount, status, payment_status)
        VALUES ($1, $2, $3, $4, 'pending', 'pending')
        RETURNING *
      `;
      const orderResult = await client.query(orderQuery, [
        outlet_id, customer_name, table_number, totalAmount
      ]);
      const order = orderResult.rows[0];
      
      // Create order items
      for (const item of orderItems) {
        const orderItemQuery = `
          INSERT INTO order_items (order_id, menu_item_id, quantity, price)
          VALUES ($1, $2, $3, $4)
        `;
        await client.query(orderItemQuery, [
          order.id, item.menu_item_id, item.quantity, item.price
        ]);
      }
      
      await client.query('COMMIT');
      
      // Fetch complete order with items
      return await this.getOrderById(order.id);
      
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async getOrderById(orderId) {
    const query = `
      SELECT 
        o.*,
        oi.id as order_item_id,
        oi.menu_item_id,
        oi.quantity,
        oi.price,
        mi.name as item_name
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
      WHERE o.id = $1
    `;
    
    const result = await db.query(query, [orderId]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    const order = {
      id: result.rows[0].id,
      outlet_id: result.rows[0].outlet_id,
      customer_name: result.rows[0].customer_name,
      table_number: result.rows[0].table_number,
      status: result.rows[0].status,
      total_amount: parseFloat(result.rows[0].total_amount),
      payment_status: result.rows[0].payment_status,
      created_at: result.rows[0].created_at,
      updated_at: result.rows[0].updated_at,
      items: []
    };
    
    result.rows.forEach(row => {
      if (row.order_item_id) {
        order.items.push({
          id: row.order_item_id,
          menu_item_id: row.menu_item_id,
          name: row.item_name,
          quantity: row.quantity,
          price: parseFloat(row.price)
        });
      }
    });
    
    return order;
  }

  static async getOrdersByOutletId(outletId) {
    const query = `
      SELECT 
        o.*,
        oi.id as order_item_id,
        oi.menu_item_id,
        oi.quantity,
        oi.price,
        mi.name as item_name
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id
      WHERE o.outlet_id = $1
      ORDER BY o.created_at DESC
    `;
    
    const result = await db.query(query, [outletId]);
    
    // Group items by order
    const orders = {};
    result.rows.forEach(row => {
      if (!orders[row.id]) {
        orders[row.id] = {
          id: row.id,
          outlet_id: row.outlet_id,
          customer_name: row.customer_name,
          table_number: row.table_number,
          status: row.status,
          total_amount: parseFloat(row.total_amount),
          payment_status: row.payment_status,
          created_at: row.created_at,
          updated_at: row.updated_at,
          items: []
        };
      }
      
      if (row.order_item_id) {
        orders[row.id].items.push({
          id: row.order_item_id,
          menu_item_id: row.menu_item_id,
          name: row.item_name,
          quantity: row.quantity,
          price: parseFloat(row.price)
        });
      }
    });
    
    return Object.values(orders);
  }

  static async updateOrderStatus(orderId, status) {
    const query = `
      UPDATE orders 
      SET status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;
    
    const result = await db.query(query, [status, orderId]);
    return result.rows[0];
  }
}

module.exports = Order;
