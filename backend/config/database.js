const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME || 'personnel_skills_db',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    define: {
      timestamps: true,
      underscored: false,
      freezeTableName: true
    }
  }
);

// Test connection
async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to MySQL database');
    return true;
  } catch (error) {
    console.error('❌ MySQL connection error:', error.message);
    console.error('\n🔧 Troubleshooting steps:');
    console.error('1. Make sure MySQL server is running');
    console.error('2. Check your .env file has correct DB credentials');
    console.error('3. Verify database exists: CREATE DATABASE personnel_skills_db;');
    console.error('4. Check MySQL user has proper permissions\n');
    return false;
  }
}

module.exports = { sequelize, testConnection };

