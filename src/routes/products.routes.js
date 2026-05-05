const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken } = require('../middlewares/auth.middleware');
const { logAction } = require('../utils/logger');

// GET
router.get('/', verifyToken, async (req, res) => {
  const { role, id } = req.user;
  try {
    let query, params = [];
    if (role === 'Administrador' || role === 'Auditor') {
      query = 'SELECT * FROM productos';
    } else {
      const { rows: u } = await db.query('SELECT tienda_id FROM usuarios WHERE id=$1', [id]);
      query = 'SELECT * FROM productos WHERE tienda_id=$1';
      params = [u[0].tienda_id];
    }
    const { rows } = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST
router.post('/', verifyToken, async (req, res) => {
  const { role, id } = req.user;
  const { nombre, descripcion, precio, stock, categoria, tienda_id, es_premium } = req.body;
  try {
    if (role === 'Auditor') return res.status(403).json({ error: 'Auditores no pueden crear productos' });
    const { rows: u } = await db.query('SELECT tienda_id FROM usuarios WHERE id=$1', [id]);
    const miTienda = u[0].tienda_id;
    if (role === 'Gerente' && tienda_id !== miTienda)
      return res.status(403).json({ error: 'Solo puedes crear productos en tu tienda' });
    if (role === 'Empleado') {
      if (tienda_id !== miTienda) return res.status(403).json({ error: 'Solo puedes crear productos en tu tienda' });
      if (es_premium) return res.status(403).json({ error: 'Empleados no pueden crear productos premium' });
    }
    const { rows } = await db.query(
      `INSERT INTO productos (nombre, descripcion, precio, stock, categoria, tienda_id, es_premium, creado_por)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [nombre, descripcion, precio, stock, categoria, tienda_id, es_premium || false, id]
    );
    await logAction(id, 'CREATE', 'productos', { nombre, tienda_id });
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT
router.put('/:id', verifyToken, async (req, res) => {
  const { role, id: userId } = req.user;
  const { nombre, descripcion, precio, stock, categoria, tienda_id, es_premium } = req.body;
  try {
    if (role === 'Auditor') return res.status(403).json({ error: 'Sin permisos para actualizar' });
    const { rows: p } = await db.query('SELECT * FROM productos WHERE id=$1', [req.params.id]);
    if (!p[0]) return res.status(404).json({ error: 'Producto no encontrado' });
    const { rows: u } = await db.query('SELECT tienda_id FROM usuarios WHERE id=$1', [userId]);
    const miTienda = u[0].tienda_id;
    if (role === 'Empleado') {
      if (p[0].tienda_id !== miTienda) return res.status(403).json({ error: 'Producto no es de tu tienda' });
      const { rows } = await db.query(
        'UPDATE productos SET stock=$1, fecha_actualizacion=NOW() WHERE id=$2 RETURNING *',
        [stock, req.params.id]
      );
      await logAction(userId, 'UPDATE', 'productos', { id: req.params.id, stock });
      return res.json(rows[0]);
    }
    if (role === 'Gerente') {
      if (p[0].tienda_id !== miTienda) return res.status(403).json({ error: 'Producto no es de tu tienda' });
      const { rows } = await db.query(
        `UPDATE productos SET nombre=$1, descripcion=$2, precio=$3, stock=$4,
         tienda_id=$5, es_premium=$6, fecha_actualizacion=NOW() WHERE id=$7 RETURNING *`,
        [nombre, descripcion, precio, stock, tienda_id, es_premium, req.params.id]
      );
      await logAction(userId, 'UPDATE', 'productos', { id: req.params.id });
      return res.json(rows[0]);
    }
    const { rows } = await db.query(
      `UPDATE productos SET nombre=$1, descripcion=$2, precio=$3, stock=$4,
       categoria=$5, tienda_id=$6, es_premium=$7, fecha_actualizacion=NOW() WHERE id=$8 RETURNING *`,
      [nombre, descripcion, precio, stock, categoria, tienda_id, es_premium, req.params.id]
    );
    await logAction(userId, 'UPDATE', 'productos', { id: req.params.id });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE
router.delete('/:id', verifyToken, async (req, res) => {
  const { role, id: userId } = req.user;
  try {
    if (role === 'Auditor' || role === 'Empleado')
      return res.status(403).json({ error: 'Sin permisos para eliminar' });
    const { rows: p } = await db.query('SELECT * FROM productos WHERE id=$1', [req.params.id]);
    if (!p[0]) return res.status(404).json({ error: 'Producto no encontrado' });
    const { rows: u } = await db.query('SELECT tienda_id FROM usuarios WHERE id=$1', [userId]);
    if (role === 'Gerente') {
      if (p[0].tienda_id !== u[0].tienda_id) return res.status(403).json({ error: 'Producto no es de tu tienda' });
      if (p[0].es_premium) return res.status(403).json({ error: 'Gerentes no pueden eliminar productos premium' });
    }
    await db.query('DELETE FROM productos WHERE id=$1', [req.params.id]);
    await logAction(userId, 'DELETE', 'productos', { id: req.params.id });
    res.json({ message: 'Producto eliminado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;