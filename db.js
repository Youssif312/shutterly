// Shared MySQL connection pool. Do not edit after kickoff.
// Usage in a route:  const [rows] = await pool.query('SELECT ...', [params]);
require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'photo_studio',
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,     // DATE columns come back as 'YYYY-MM-DD' strings
  decimalNumbers: true   // DECIMAL columns come back as numbers, not strings
});

module.exports = pool;
