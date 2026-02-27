const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const clientsRoutes = require('./routes/clients');
const packagesRoutes = require('./routes/packages');
const lessonsRoutes = require('./routes/lessons');
const paymentsRoutes = require('./routes/payments');
const usersRoutes = require('./routes/users');
const authMiddleware = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', authMiddleware, usersRoutes);
app.use('/api/clients', authMiddleware, clientsRoutes);
app.use('/api/packages', authMiddleware, packagesRoutes);
app.use('/api/lessons', authMiddleware, lessonsRoutes);
app.use('/api/payments', authMiddleware, paymentsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Tennis Lesson Tracker API is running' });
});

app.listen(PORT, () => {
  console.log(`🎾 Server is running on port ${PORT}`);
});
