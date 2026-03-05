const router = require('express').Router();
const db = require('../config/database');

// Crear actividad
router.post('/', async (req, res) => {
  const { nombre, fecha, total_platos } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO actividades (nombre, fecha, total_platos, platos_disponibles) VALUES (?,?,?,?)',
      [nombre, fecha, total_platos, total_platos]
    );
    res.json({ success: true, id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Listar actividades
router.get('/', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM actividades ORDER BY created_at DESC');
  res.json(rows);
});

module.exports = router;