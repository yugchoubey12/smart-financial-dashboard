require('dotenv').config();
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectMongoDB = require('./src/config/mongodb');
const { sequelize } = require('./src/config/azuresql');

dotenv.config();

const app = express();

// Middleware
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

// Routes
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/transactions', require('./src/routes/transactions'));
app.use('/api/goals', require('./src/routes/goals'));
app.use('/api/dashboard', require('./src/routes/dashboard'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Smart Financial Dashboard API running', version: '1.0.0' });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // Connect MongoDB
  await connectMongoDB();

  // Sync Azure SQL tables
  try {
    await sequelize.sync({ alter: true });
    console.log('✓ Azure SQL connected and tables synced');
  } catch (err) {
    console.log('✗ Azure SQL failed:', err.message);
    console.log('  → Check firewall rules in Azure portal');
  }

  app.listen(PORT, () => {
    console.log(`✓ Server running on port ${PORT}`);
  });
};

startServer();