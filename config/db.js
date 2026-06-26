const mysql = require('mysql2/promise');
require('dotenv').config();

// Connection pool ke MariaDB
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Helper untuk cek koneksi database (dipakai di endpoint /health)
async function checkConnection() {
  try {
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    return true;
  } catch (err) {
    console.error('Database connection error:', err.message);
    return false;
  }
}

module.exports = { pool, checkConnection };
