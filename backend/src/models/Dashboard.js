const db = require('../config/database');

class Dashboard {
  static async getDashboardStats(outletId) {
    const queries = {
      totalOrders: 'SELECT COUNT(*) as count FROM orders WHERE outlet_id = $1',
      totalRevenue: 'SELECT COALESCE(SUM(total_amount), 0) as revenue FROM orders WHERE outlet_id = $1 AND payment_status = \'paid\'',
      todayOrders: `
        SELECT COUNT(*) as count 
        FROM orders 
        WHERE outlet_id = $1 
        AND DATE(created_at) = CURRENT_DATE
      `,
      todayRevenue: `
        SELECT COALESCE(SUM(total_amount), 0) as revenue 
        FROM orders 
        WHERE outlet_id = $1 
        AND payment_status = 'paid'
        AND DATE(created_at) = CURRENT_DATE
      `,
      pendingOrders: 'SELECT COUNT(*) as count FROM orders WHERE outlet_id = $1 AND status = \'pending\'',
      recentOrders: `
        SELECT id, customer_name, total_amount, status, created_at
        FROM orders 
        WHERE outlet_id = $1 
        ORDER BY created_at DESC 
        LIMIT 10
      `
    };

    const results = await Promise.all([
      db.query(queries.totalOrders, [outletId]),
      db.query(queries.totalRevenue, [outletId]),
      db.query(queries.todayOrders, [outletId]),
      db.query(queries.todayRevenue, [outletId]),
      db.query(queries.pendingOrders, [outletId]),
      db.query(queries.recentOrders, [outletId])
    ]);

    return {
      totalOrders: parseInt(results[0].rows[0].count),
      totalRevenue: parseFloat(results[1].rows[0].revenue),
      todayOrders: parseInt(results[2].rows[0].count),
      todayRevenue: parseFloat(results[3].rows[0].revenue),
      pendingOrders: parseInt(results[4].rows[0].count),
      recentOrders: results[5].rows.map(row => ({
        id: row.id,
        customer_name: row.customer_name,
        total_amount: parseFloat(row.total_amount),
        status: row.status,
        created_at: row.created_at
      }))
    };
  }
}

module.exports = Dashboard;
