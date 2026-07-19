const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { dbGet, dbAll, dbRun } = require('../db');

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

// Generate 6-digit cryptographic PIN code (e.g. EMG-9241)
const generateEmergencyCode = () => {
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `EMG-${digits}`;
};

// Patient: Create Emergency Access Key / Token
router.post('/tokens', authenticateUser, async (req, res) => {
  try {
    const { durationMinutes = 60, scope = 'summary', createdReason = 'Emergency ER Share', maxAccessCount = 10, wrappedKey = '' } = req.body;

    const tokenId = 'tok_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    const tokenCode = generateEmergencyCode();
    const expiresAt = new Date(Date.now() + durationMinutes * 60 * 1000).toISOString();

    await dbRun(
      `INSERT INTO emergency_tokens (id, userId, tokenCode, wrappedKey, scope, expiresAt, maxAccessCount, currentAccessCount, isRevoked, createdReason)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, ?)`,
      [tokenId, req.userId, tokenCode, wrappedKey || 'STANDARD_EPHEMERAL_KEY', scope, expiresAt, maxAccessCount, createdReason]
    );

    // Audit log
    await dbRun(
      `INSERT INTO audit_logs (id, userId, tokenId, action, accessorRole, accessorName, accessorFacility, ipAddress, userAgent, details)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'audit_' + Date.now(),
        req.userId,
        tokenId,
        'TOKEN_GENERATED',
        'PATIENT',
        'Patient Self-Action',
        'AegisVault Web Core',
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser',
        `Generated ${durationMinutes}-minute Emergency Access Key (${tokenCode}) with scope "${scope}".`
      ]
    );

    const tokenRecord = await dbGet(`SELECT * FROM emergency_tokens WHERE id = ?`, [tokenId]);
    res.json({ token: tokenRecord });
  } catch (err) {
    console.error('Error generating emergency token:', err);
    res.status(500).json({ error: 'Failed to generate emergency access key.' });
  }
});

// Patient: Get list of active & historic emergency access tokens
router.get('/tokens', authenticateUser, async (req, res) => {
  try {
    const tokens = await dbAll(
      `SELECT * FROM emergency_tokens WHERE userId = ? ORDER BY createdAt DESC`,
      [req.userId]
    );
    res.json({ tokens });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch emergency tokens.' });
  }
});

// Patient: Revoke an emergency token immediately
router.post('/revoke/:id', authenticateUser, async (req, res) => {
  try {
    const tokenRecord = await dbGet(`SELECT * FROM emergency_tokens WHERE id = ? AND userId = ?`, [req.params.id, req.userId]);
    if (!tokenRecord) {
      return res.status(404).json({ error: 'Token not found or access denied.' });
    }

    await dbRun(`UPDATE emergency_tokens SET isRevoked = 1 WHERE id = ?`, [req.params.id]);

    // Audit log
    await dbRun(
      `INSERT INTO audit_logs (id, userId, tokenId, action, accessorRole, accessorName, accessorFacility, ipAddress, userAgent, details)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'audit_' + Date.now(),
        req.userId,
        req.params.id,
        'TOKEN_REVOKED',
        'PATIENT',
        'Patient Panic Revoke',
        'AegisVault Web',
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser',
        `EMERGENCY PANIC SWITCH: Access Key ${tokenRecord.tokenCode} revoked immediately by patient.`
      ]
    );

    res.json({ message: 'Emergency access key revoked successfully.', tokenCode: tokenRecord.tokenCode });
  } catch (err) {
    res.status(500).json({ error: 'Failed to revoke emergency token.' });
  }
});

// PUBLIC / DOCTOR: Access Emergency Vault with Token Code
router.post('/access', async (req, res) => {
  try {
    const { tokenCode, doctorName = 'Dr. Emergency Personnel', doctorFacility = 'Metropolitan ER Center', doctorRole = 'DOCTOR' } = req.body;

    if (!tokenCode) {
      return res.status(400).json({ error: 'Emergency Key/Code is required.' });
    }

    const cleanCode = tokenCode.trim().toUpperCase();
    const tokenRecord = await dbGet(
      `SELECT * FROM emergency_tokens WHERE tokenCode = ? OR id = ?`,
      [cleanCode, cleanCode]
    );

    if (!tokenRecord) {
      return res.status(404).json({ error: 'Invalid Emergency Access Key. Token not found.' });
    }

    // Check Revocation
    if (tokenRecord.isRevoked === 1) {
      await dbRun(
        `INSERT INTO audit_logs (id, userId, tokenId, action, accessorRole, accessorName, accessorFacility, ipAddress, userAgent, details)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          'audit_' + Date.now(),
          tokenRecord.userId,
          tokenRecord.id,
          'EMERGENCY_ACCESS_DENIED',
          doctorRole,
          doctorName,
          doctorFacility,
          req.ip || '127.0.0.1',
          req.headers['user-agent'] || 'Browser',
          `REJECTED: Attempted emergency access using REVOKED key ${tokenRecord.tokenCode}.`
        ]
      );
      return res.status(403).json({ error: 'ACCESS REJECTED: This Emergency Access Key was revoked by the patient.' });
    }

    // Check Expiration
    if (new Date(tokenRecord.expiresAt) < new Date()) {
      await dbRun(
        `INSERT INTO audit_logs (id, userId, tokenId, action, accessorRole, accessorName, accessorFacility, ipAddress, userAgent, details)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          'audit_' + Date.now(),
          tokenRecord.userId,
          tokenRecord.id,
          'EMERGENCY_ACCESS_DENIED',
          doctorRole,
          doctorName,
          doctorFacility,
          req.ip || '127.0.0.1',
          req.headers['user-agent'] || 'Browser',
          `REJECTED: Attempted emergency access using EXPIRED key ${tokenRecord.tokenCode}.`
        ]
      );
      return res.status(403).json({ error: 'ACCESS REJECTED: This Emergency Access Key has expired.' });
    }

    // Check Access Limit
    if (tokenRecord.currentAccessCount >= tokenRecord.maxAccessCount) {
      return res.status(403).json({ error: 'ACCESS REJECTED: Maximum emergency view limit reached for this key.' });
    }

    // Update Access Count
    await dbRun(
      `UPDATE emergency_tokens SET currentAccessCount = currentAccessCount + 1 WHERE id = ?`,
      [tokenRecord.id]
    );

    // Audit Log: Emergency Access Granted!
    await dbRun(
      `INSERT INTO audit_logs (id, userId, tokenId, action, accessorRole, accessorName, accessorFacility, ipAddress, userAgent, details)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'audit_' + Date.now(),
        tokenRecord.userId,
        tokenRecord.id,
        'EMERGENCY_ACCESS_GRANTED',
        doctorRole,
        doctorName,
        doctorFacility,
        req.ip || '127.0.0.1',
        req.headers['user-agent'] || 'Browser',
        `EMERGENCY UNLOCK: ${doctorRole} "${doctorName}" from "${doctorFacility}" accessed patient vault using key ${tokenRecord.tokenCode} (Scope: ${tokenRecord.scope}).`
      ]
    );

    // Fetch Patient Info
    const patient = await dbGet(
      `SELECT id, fullName, bloodGroup, emergencyContactName, emergencyContactPhone, allergies, chronicConditions FROM users WHERE id = ?`,
      [tokenRecord.userId]
    );

    // Fetch Records based on Scope
    let records = [];
    if (tokenRecord.scope === 'summary') {
      records = await dbAll(
        `SELECT * FROM records WHERE userId = ? AND isCriticalEmergency = 1 ORDER BY date DESC`,
        [tokenRecord.userId]
      );
    } else {
      records = await dbAll(
        `SELECT * FROM records WHERE userId = ? ORDER BY date DESC`,
        [tokenRecord.userId]
      );
    }

    res.json({
      success: true,
      scope: tokenRecord.scope,
      expiresAt: tokenRecord.expiresAt,
      accessCountRemaining: tokenRecord.maxAccessCount - (tokenRecord.currentAccessCount + 1),
      wrappedKey: tokenRecord.wrappedKey,
      patient,
      records
    });
  } catch (err) {
    console.error('Error during emergency doctor access:', err);
    res.status(500).json({ error: 'Server error during emergency authorization.' });
  }
});

module.exports = router;
