const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDB } = require('./db');
const seedData = require('./seed');

const authRoutes = require('./routes/auth');
const recordRoutes = require('./routes/records');
const emergencyRoutes = require('./routes/emergency');
const auditRoutes = require('./routes/audit');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Static uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/records', recordRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/audit-logs', auditRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    service: 'AegisVault Cryptographic Core Backend',
    timestamp: new Date().toISOString()
  });
});

// Initialize Database & Start Server
initDB()
  .then(() => seedData())
  .then(() => {
    app.listen(PORT, () => {
      console.log(`===================================================`);
      console.log(` AegisVault Backend running on http://localhost:${PORT}`);
      console.log(` SQLite Database Connected & Demo Persona Seeded`);
      console.log(`===================================================`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize server:', err);
  });
