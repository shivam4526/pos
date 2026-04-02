const db = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

class User {
  static async authenticate(username, password) {
    try {
      const query = 'SELECT * FROM merchants WHERE email = $1';
      const result = await db.query(query, [username]);
      
      if (result.rows.length === 0) {
        return { success: false, message: 'Invalid credentials' };
      }

      const user = result.rows[0];
      
      // For demo purposes, we'll use a simple password check
      // In production, use bcrypt.compare(password, user.password)
      if (password !== 'demo123') {
        return { success: false, message: 'Invalid password' };
      }

      const token = jwt.sign(
        { 
          id: user.id, 
          name: user.name, 
          email: user.email 
        },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      return { 
        success: true, 
        token, 
        user: { 
          id: user.id, 
          name: user.name, 
          email: user.email 
        } 
      };
    } catch (error) {
      console.error('Authentication error:', error);
      return { success: false, message: 'Authentication failed' };
    }
  }

  static async verifyToken(token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      return { success: true, user: decoded };
    } catch (error) {
      return { success: false, message: 'Invalid token' };
    }
  }
}

module.exports = User;
