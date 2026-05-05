const { Pool } = require('pg');

const pool = new Pool({
  user: 'admin',
  host: 'localhost',
  database: 'techstore_db',
  password: 'techstore2026',
  port: 5433,
});

pool.query('SELECT NOW()', (err, result) => {
  if (err) {
    console.error('❌ Error:', err.message);
  } else {
    console.log('✅ Conexión exitosa:', result.rows[0].now);
  }
  process.exit();
});