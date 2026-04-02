const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// POST /auth/login - Login endpoint
router.post('/login', authController.login);

// POST /auth/verify - Verify token endpoint
router.post('/verify', authController.verify);

module.exports = router;
