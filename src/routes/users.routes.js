const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../config/db');
const { verifyToken } = require('../middlewares/auth.middleware');
const { checkRole } = require('../middlewares/rbac.middleware');

// READ - solo Administrador
router.get('/', verifyToken, checkRole('Administrador'), async (req, res) => {
  const { rows } = await db.query(
    'SELECT id, email, nombre_completo, tienda_id, activo, fecha_creacion FROM usuarios'
  );
  res.json(rows);
});

// Asignar rol a usuario - solo Administrador
router.post('/:id/roles', verifyToken, checkRole('Administrador'), async (req, res) => {
  const { rol_id } = req.body;
  try {
    const { rows } = await db.query(
      'INSERT INTO usuario_roles (usuario_id, rol_id, asignado_por) VALUES ($1, $2, $3) RETURNING *',
      [req.params.id, rol_id, req.user.id]
    );
    res.status(201).json({ message: 'Rol asignado', data: rows[0] });
  } catch {
    res.status(400).json({ error: 'Error asignando rol' });
  }
});

// Desactivar usuario - solo Administrador
router.patch('/:id/desactivar', verifyToken, checkRole('Administrador'), async (req, res) => {
  await db.query('UPDATE usuarios SET activo=FALSE WHERE id=$1', [req.params.id]);
  res.json({ message: 'Usuario desactivado' });
});

module.exports = router;