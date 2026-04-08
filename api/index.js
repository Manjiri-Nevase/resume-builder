// ============================================================
// Vercel Serverless Function Entry Point
// ============================================================
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('../routes/authRoutes');
const resumeRoutes = require('../routes/resumeRoutes');

const app = express();

// ---------------- Middleware ----------------
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ---------------- API Routes ----------------
app.use('/api/auth', authRoutes);
app.use('/api/resume', resumeRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Smart Resume Builder API is running' });
});

// Export the Express app as a serverless function
module.exports = app;
