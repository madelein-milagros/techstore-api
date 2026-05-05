const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const { validatePassword } = require('../utils/password.validator');
const db = require('../config/db');

// REGISTRO
router.post('/register', async (req, res) => {
  const { email, password, nombre_completo, tienda_id } = req.body;
  if (!validatePassword(password)) return res.status(400).json({ error: 'Contraseña insegura' });
  try {
    const hash = await bcrypt.hash(password, 10);
    const { rows } = await db.query('INSERT INTO usuarios (email, password_hash, nombre_completo, tienda_id) VALUES ($1,$2,$3,$4) RETURNING id', [email, hash, nombre_completo, tienda_id]);
    res.status(201).json({ message: 'Usuario creado', userId: rows[0].id });
  } catch (err) {
    res.status(500).json({ error: 'Email duplicado o error interno' });
  }
});

// LOGIN
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const { rows } = await db.query('SELECT * FROM usuarios WHERE email = $1', [email]);
    if (!rows[0] || !rows[0].activo) return res.status(401).json({ error: 'Credenciales inválidas o cuenta inactiva' });
    
    const valid = await bcrypt.compare(password, rows[0].password_hash);
    if (!valid) {
      await db.query('UPDATE usuarios SET intentos_fallidos = $1, bloqueado_hasta = CASE WHEN $1 >= 5 THEN NOW() + INTERVAL \'15 minutes\' ELSE NULL END WHERE id = $2', [rows[0].intentos_fallidos + 1, rows[0].id]);
      return res.status(401).json({ error: 'Contraseña incorrecta' });
    }

    if (rows[0].intentos_fallidos >= 5 && rows[0].bloqueado_hasta > new Date()) {
      return res.status(429).json({ error: 'Cuenta bloqueada temporalmente' });
    }
    
    await db.query('UPDATE usuarios SET intentos_fallidos = 0 WHERE id = $1', [rows[0].id]);

    // MFA Setup si no está habilitado
    if (!rows[0].mfa_habilitado) {
      const secret = speakeasy.generateSecret({ name: `TechStore:${email}` });
      await db.query('UPDATE usuarios SET mfa_secret = $1, mfa_habilitado = TRUE WHERE id = $2', [secret.base32, rows[0].id]);
      const qr = await QRCode.toDataURL(secret.otpauth_url);
      return res.json({ message: 'MFA requerido', qr, secret: secret.base32 });
    }

    // Si ya tiene MFA, generamos token parcial
    const partialToken = jwt.sign({ id: rows[0].id, mfa_pending: true }, process.env.JWT_SECRET, { expiresIn: '5m' });
    res.json({ message: 'Ingrese código MFA', token: partialToken });
  } catch (err) {
    console.error('❌ ERROR REAL:', err.message); // ← agrega esto
    res.status(500).json({ error: 'Error interno' });
  }
});

// VERIFICAR MFA
router.post('/verify-mfa', async (req, res) => {
  const { token, mfa_code } = req.body;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded.mfa_pending) return res.status(400).json({ error: 'Token inválido para MFA' });
    
    const { rows } = await db.query('SELECT mfa_secret FROM usuarios WHERE id = $1', [decoded.id]);
    const valid = speakeasy.totp.verify({ secret: rows[0].mfa_secret, encoding: 'base32', token: mfa_code, window: 1 });
    
    if (!valid) return res.status(400).json({ error: 'Código MFA incorrecto' });

    // Obtener rol
    const { rows: roleRows } = await db.query(`SELECT r.nombre FROM roles r JOIN usuario_roles ur ON r.id = ur.rol_id WHERE ur.usuario_id = $1`, [decoded.id]);
    const rol = roleRows[0]?.nombre || 'Empleado';

    const fullToken = jwt.sign({ id: decoded.id, role: rol, mfa_verified: true }, process.env.JWT_SECRET, { expiresIn: '8h' });
    res.json({ message: 'Autenticación completa', token: fullToken });
  } catch (err) {
    res.status(400).json({ error: 'Token expirado o código inválido' });
  }
});

module.exports = router;