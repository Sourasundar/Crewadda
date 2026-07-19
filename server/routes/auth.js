const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { dbGet, dbRun } = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'aegisvault_super_secret_jwt_key_2026';

// Register
router.post('/register', async (req, res) => {
  try {
    const { fullName, email, password, bloodGroup, emergencyContactName, emergencyContactPhone, allergies, chronicConditions } = req.body;

    if (!email || !password || !fullName) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    const existing = await dbGet(`SELECT * FROM users WHERE email = ?`, [email.toLowerCase().trim()]);
    if (existing) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    const userId = 'usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    const passwordHash = await bcrypt.hash(password, 10);

    await dbRun(
      `INSERT INTO users (id, fullName, email, passwordHash, bloodGroup, emergencyContactName, emergencyContactPhone, allergies, chronicConditions)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        fullName.trim(),
        email.toLowerCase().trim(),
        passwordHash,
        bloodGroup || 'Not Specified',
        emergencyContactName || '',
        emergencyContactPhone || '',
        allergies || '',
        chronicConditions || ''
      ]
    );

    // Initial audit log
    await dbRun(
      `INSERT INTO audit_logs (id, userId, action, accessorRole, accessorName, accessorFacility, ipAddress, userAgent, details)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'audit_' + Date.now(),
        userId,
        'ACCOUNT_REGISTERED',
        'PATIENT',
        fullName,
        'AegisVault Web',
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser',
        'Patient registered and initialized encrypted health vault.'
      ]
    );

    const token = jwt.sign({ userId, email, fullName }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      token,
      user: {
        id: userId,
        fullName,
        email,
        bloodGroup: bloodGroup || 'Not Specified',
        emergencyContactName,
        emergencyContactPhone,
        allergies,
        chronicConditions
      }
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Server error during registration.' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await dbGet(`SELECT * FROM users WHERE email = ?`, [email.toLowerCase().trim()]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign({ userId: user.id, email: user.email, fullName: user.fullName }, JWT_SECRET, { expiresIn: '7d' });

    // Log login audit
    await dbRun(
      `INSERT INTO audit_logs (id, userId, action, accessorRole, accessorName, accessorFacility, ipAddress, userAgent, details)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'audit_' + Date.now(),
        user.id,
        'PATIENT_LOGIN',
        'PATIENT',
        user.fullName,
        'AegisVault Web',
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser',
        'Patient authenticated into vault.'
      ]
    );

    const { passwordHash, ...userData } = user;
    res.json({ token, user: userData });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error during login.' });
  }
});

// Update Profile
router.put('/profile', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'Unauthorized' });

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    const { bloodGroup, emergencyContactName, emergencyContactPhone, allergies, chronicConditions } = req.body;

    await dbRun(
      `UPDATE users SET bloodGroup = ?, emergencyContactName = ?, emergencyContactPhone = ?, allergies = ?, chronicConditions = ?
       WHERE id = ?`,
      [bloodGroup, emergencyContactName, emergencyContactPhone, allergies, chronicConditions, decoded.userId]
    );

    const updatedUser = await dbGet(`SELECT * FROM users WHERE id = ?`, [decoded.userId]);
    const { passwordHash, ...userData } = updatedUser;
    res.json({ user: userData });
  } catch (err) {
    res.status(401).json({ error: 'Unauthorized or server error' });
  }
});

module.exports = router;
