const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { dbAll } = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'aegisvault_super_secret_jwt_key_2026';

const authenticateUser = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'No authorization token provided.' });

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
};

// Get audit logs for patient
router.get('/', authenticateUser, async (req, res) => {
  try {
    const logs = await dbAll(
      `SELECT * FROM audit_logs WHERE userId = ? ORDER BY timestamp DESC LIMIT 100`,
      [req.userId]
    );
    res.json({ logs });
  } catch (err) {
    console.error('Error fetching audit logs:', err);
    res.status(500).json({ error: 'Failed to fetch security audit trail.' });
  }
});

module.exports = router;
