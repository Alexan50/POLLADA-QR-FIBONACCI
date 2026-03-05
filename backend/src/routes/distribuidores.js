const router = require('express').Router();
const db = require('../config/database');

// Asignar distribuidores a una actividad
router.post('/', async (req, res) => {
  const { actividad_id, nombre, celular, cantidad_asignada } = req.body;
  try {
    // Verificar disponibilidad
    const [[act]] = await db.query('SELECT platos_disponibles FROM actividades WHERE id=?', [actividad_id]);
    if (act.platos_disponibles < cantidad_asignada) {
      return res.status(400).json({ error: 'No hay suficientes platos disponibles' });
    }
    await db.query(
      'INSERT INTO distribuidores (actividad_id, nombre, celular, cantidad_asignada) VALUES (?,?,?,?)',
      [actividad_id, nombre, celular, cantidad_asignada]
    );
    await db.query(
      'UPDATE actividades SET platos_disponibles = platos_disponibles - ? WHERE id=?',
      [cantidad_asignada, actividad_id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Listar distribuidores por actividad
router.get('/:actividad_id', async (req, res) => {
  const [rows] = await db.query(
    'SELECT * FROM distribuidores WHERE actividad_id=?',
    [req.params.actividad_id]
  );
  res.json(rows);
});

module.exports = router;