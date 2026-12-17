const path = require('path');
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const ssl = String(process.env.DB_SSL || 'false').toLowerCase() === 'true';

const configuracion = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'empleope',
  charset: 'utf8mb4_unicode_ci',
  timezone: '+00:00',
  ssl: ssl ? {
    rejectUnauthorized: true,
    minVersion: 'TLSv1.2'
  } : undefined,
  enableKeepAlive: true
};

const pool = mysql.createPool({
  ...configuracion,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

async function probarConexion() {
  const conexion = await pool.getConnection();
  try {
    await conexion.query('SELECT 1');
  } finally {
    conexion.release();
  }
}

module.exports = { pool, configuracion, probarConexion };
