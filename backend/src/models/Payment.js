const db = require('../config/database');

class Payment {
  static async createPayment(paymentData) {
    const { order_id, method, status, transaction_id } = paymentData;
    
    const query = `
      INSERT INTO payments (order_id, method, status, transaction_id)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    
    const result = await db.query(query, [order_id, method, status, transaction_id]);
    
    // Update order payment status
    await db.query(
      'UPDATE orders SET payment_status = $1 WHERE id = $2',
      [status, order_id]
    );
    
    return result.rows[0];
  }

  static async getPaymentByOrderId(orderId) {
    const query = 'SELECT * FROM payments WHERE order_id = $1';
    const result = await db.query(query, [orderId]);
    return result.rows[0];
  }
}

module.exports = Payment;
