const router = require('express').Router();
const db = require('../config/database');

// Listar tickets confirmados (pendientes de despacho)
router.get('/pendientes/:actividad_id', async (req, res) => {
  const [rows] = await db.query(
    "SELECT * FROM tickets WHERE actividad_id=? AND estado='confirmado' ORDER BY nombre_cliente",
    [req.params.actividad_id]
  );
  res.json(rows);
});

// Marcar como entregado
router.post('/entregar', async (req, res) => {
  const { ticket_id, nombre_despachador } = req.body;
  try {
    await db.query(
      "UPDATE tickets SET estado='entregado' WHERE id=?",
      [ticket_id]
    );
    await db.query(
      'INSERT INTO despachos (ticket_id, nombre_despachador) VALUES (?,?)',
      [ticket_id, nombre_despachador]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;