const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const { dbGet, dbAll, dbRun } = require('../db');

const JWT_SECRET = process.env.JWT_SECRET || 'aegisvault_super_secret_jwt_key_2026';

// Auth Middleware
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

// Configure Multer for attachments
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// Get all records for logged-in patient
router.get('/', authenticateUser, async (req, res) => {
  try {
    const records = await dbAll(
      `SELECT * FROM records WHERE userId = ? ORDER BY date DESC, createdAt DESC`,
      [req.userId]
    );
    res.json({ records });
  } catch (err) {
    console.error('Error fetching records:', err);
    res.status(500).json({ error: 'Failed to fetch medical records.' });
  }
});

// Upload new medical record (Supports client-encrypted JSON payload)
router.post('/upload', authenticateUser, upload.single('attachment'), async (req, res) => {
  try {
    const { title, category, date, doctorName, facility, isCriticalEmergency, encryptedPayload } = req.body;

    if (!title || !category || !encryptedPayload) {
      return res.status(400).json({ error: 'Title, category, and encrypted payload are required.' });
    }

    const recordId = 'rec_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    const fileMimeType = req.file ? req.file.mimetype : null;
    const fileOriginalName = req.file ? req.file.originalname : null;

    await dbRun(
      `INSERT INTO records (id, userId, title, category, date, doctorName, facility, isCriticalEmergency, encryptedPayload, fileMimeType, fileOriginalName)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        recordId,
        req.userId,
        title.trim(),
        category,
        date || new Date().toISOString().split('T')[0],
        doctorName || '',
        facility || '',
        isCriticalEmergency === 'true' || isCriticalEmergency === true ? 1 : 0,
        typeof encryptedPayload === 'object' ? JSON.stringify(encryptedPayload) : encryptedPayload,
        fileMimeType,
        fileOriginalName
      ]
    );

    // Audit log
    await dbRun(
      `INSERT INTO audit_logs (id, userId, action, accessorRole, accessorName, accessorFacility, ipAddress, userAgent, details)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'audit_' + Date.now(),
        req.userId,
        'RECORD_UPLOADED',
        'PATIENT',
        'Patient Self-Upload',
        'AegisVault Browser Client',
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser',
        `New record "${title}" (${category}) stored with 256-bit AES-GCM payload encryption.`
      ]
    );

    const newRecord = await dbGet(`SELECT * FROM records WHERE id = ?`, [recordId]);
    res.json({ record: newRecord });
  } catch (err) {
    console.error('Error uploading record:', err);
    res.status(500).json({ error: 'Failed to save medical record.' });
  }
});

// Delete a medical record
router.delete('/:id', authenticateUser, async (req, res) => {
  try {
    const record = await dbGet(`SELECT * FROM records WHERE id = ? AND userId = ?`, [req.params.id, req.userId]);
    if (!record) {
      return res.status(404).json({ error: 'Record not found or access denied.' });
    }

    await dbRun(`DELETE FROM records WHERE id = ?`, [req.params.id]);

    // Audit log
    await dbRun(
      `INSERT INTO audit_logs (id, userId, action, accessorRole, accessorName, accessorFacility, ipAddress, userAgent, details)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'audit_' + Date.now(),
        req.userId,
        'RECORD_DELETED',
        'PATIENT',
        'Patient Self-Action',
        'AegisVault Web',
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser',
        `Record "${record.title}" permanently removed from vault.`
      ]
    );

    res.json({ message: 'Record deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete record.' });
  }
});

module.exports = router;
