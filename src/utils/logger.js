const db = require('../config/db');

const logAction = async (usuario_id, accion, tabla, detalle) => {
  try {
    await db.query(
      'INSERT INTO audit_log (usuario_id, accion, tabla, detalle) VALUES ($1,$2,$3,$4)',
      [usuario_id, accion, tabla, JSON.stringify(detalle)]
    );
  } catch (err) {
    console.error('Error logging:', err.message);
  }
};

module.exports = { logAction };