const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'database.sqlite');
const uploadsDir = path.join(__dirname, 'uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to SQLite database:', err);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
  }
});

// Utility wrappers for async/await
const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
};

const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

// Initialize Tables
const initDB = async () => {
  // Users table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      fullName TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      passwordHash TEXT NOT NULL,
      bloodGroup TEXT,
      emergencyContactName TEXT,
      emergencyContactPhone TEXT,
      allergies TEXT,
      chronicConditions TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Medical Records table (Payloads are AES-256-GCM encrypted in JSON format)
  await dbRun(`
    CREATE TABLE IF NOT EXISTS records (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL, -- EHR, Lab, Imaging, Prescription, Immunization
      date TEXT NOT NULL,
      doctorName TEXT,
      facility TEXT,
      encryptedPayload TEXT NOT NULL, -- JSON string containing { ciphertext, iv, salt }
      isCriticalEmergency BOOLEAN DEFAULT 0, -- flag to include in 1-click Emergency Triage Summary
      fileMimeType TEXT,
      fileOriginalName TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);

  // Ephemeral Emergency Access Tokens table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS emergency_tokens (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      tokenCode TEXT UNIQUE NOT NULL,
      wrappedKey TEXT NOT NULL, -- Ephemeral key wrapper payload
      scope TEXT NOT NULL, -- "summary" or "full"
      expiresAt DATETIME NOT NULL,
      maxAccessCount INT DEFAULT 10,
      currentAccessCount INT DEFAULT 0,
      isRevoked BOOLEAN DEFAULT 0,
      createdReason TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);

  // Security Audit Logs
  await dbRun(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      tokenId TEXT,
      action TEXT NOT NULL, -- "EMERGENCY_ACCESS_GRANTED", "TOKEN_GENERATED", "TOKEN_REVOKED", "RECORD_UPLOADED", "RECORD_DELETED"
      accessorRole TEXT NOT NULL, -- "DOCTOR", "FIRST_RESPONDER", "PATIENT"
      accessorName TEXT,
      accessorFacility TEXT,
      ipAddress TEXT,
      userAgent TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      details TEXT,
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);

  console.log('Database tables verified successfully.');
};

module.exports = {
  db,
  dbRun,
  dbGet,
  dbAll,
  initDB
};
