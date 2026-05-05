const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken } = require('../middlewares/auth.middleware');
const { checkRole } = require('../middlewares/rbac.middleware');

// READ - todos pueden ver roles
router.get('/', verifyToken, async (req, res) => {
  const { rows } = await db.query('SELECT * FROM roles ORDER BY id');
  res.json(rows);
});

// CREATE - solo Administrador
router.post('/', verifyToken, checkRole('Administrador'), async (req, res) => {
  const { nombre, descripcion } = req.body;
  try {
    const { rows } = await db.query(
      'INSERT INTO roles (nombre, descripcion) VALUES ($1, $2) RETURNING *',
      [nombre, descripcion]
    );
    res.status(201).json(rows[0]);
  } catch {
    res.status(400).json({ error: 'Rol ya existe o error interno' });
  }
});

// UPDATE - solo Administrador
router.put('/:id', verifyToken, checkRole('Administrador'), async (req, res) => {
  const { nombre, descripcion } = req.body;
  const { rows } = await db.query(
    'UPDATE roles SET nombre=$1, descripcion=$2 WHERE id=$3 RETURNING *',
    [nombre, descripcion, req.params.id]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Rol no encontrado' });
  res.json(rows[0]);
});

// DELETE - solo Administrador, no si tiene usuarios
router.delete('/:id', verifyToken, checkRole('Administrador'), async (req, res) => {
  const { rows } = await db.query('SELECT * FROM usuario_roles WHERE rol_id=$1', [req.params.id]);
  if (rows.length > 0) return res.status(400).json({ error: 'No se puede eliminar: rol tiene usuarios asignados' });
  await db.query('DELETE FROM roles WHERE id=$1', [req.params.id]);
  res.json({ message: 'Rol eliminado' });
});

module.exports = router;