const mysql = require('mysql2/promise');
const pool = mysql.createPool({
  host: 'localhost',
  port: 3306,
  user: 'pollada',
  password: 'pollada123',
  database: 'pollada_qr',
  waitForConnections: true,
  connectionLimit: 10,
});
module.exports = pool;
