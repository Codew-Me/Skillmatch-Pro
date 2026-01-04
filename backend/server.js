const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { sequelize, testConnection } = require('./config/database');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MySQL Connection
async function initializeDatabase() {
  const connected = await testConnection();
  if (!connected) {
    process.exit(1);
  }
  
  // Sync database (creates tables if they don't exist)
  // Use { alter: true } in development, { force: true } to drop and recreate
  try {
    await sequelize.sync({ alter: false });
    console.log('✅ Database tables synchronized');
  } catch (error) {
    console.error('❌ Database sync error:', error.message);
  }
}

initializeDatabase();

// Routes
app.use('/api/personnel', require('./routes/personnel'));
app.use('/api/skills', require('./routes/skills'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/matching', require('./routes/matching'));
app.use('/api/utilization', require('./routes/utilization'));
app.use('/api/allocations', require('./routes/allocations'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: err.message 
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

