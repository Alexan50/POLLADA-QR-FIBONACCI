const router = require('express').Router();
const db = require('../config/database');

// Escanear QR - obtener datos del ticket
router.get('/scan/:codigo_qr', async (req, res) => {
  try {
    const [[ticket]] = await db.query(
      `SELECT t.*, d.nombre as distribuidor 
       FROM tickets t 
       JOIN distribuidores d ON t.distribuidor_id = d.id
       WHERE t.codigo_qr=?`,
      [req.params.codigo_qr]
    );
    if (!ticket) return res.status(404).json({ error: 'Ticket no encontrado' });
    res.json(ticket);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Buscar ticket por clave de confirmación
router.get('/clave/:clave', async (req, res) => {
  try {
    const [[ticket]] = await db.query(
      `SELECT t.*, d.nombre as distribuidor 
       FROM tickets t 
       JOIN distribuidores d ON t.distribuidor_id = d.id
       WHERE t.clave_confirmacion=? AND t.estado='pendiente'`,
      [req.params.clave]
    );
    if (!ticket) return res.status(404).json({ error: 'Clave incorrecta o ticket ya procesado' });
    res.json(ticket);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Validar clave de confirmación
router.post('/validar', async (req, res) => {
  const { codigo_qr, clave } = req.body;
  try {
    const [[ticket]] = await db.query(
      'SELECT * FROM tickets WHERE codigo_qr=?',
      [codigo_qr]
    );
    if (!ticket) return res.status(404).json({ error: 'Ticket no encontrado' });
    if (ticket.estado !== 'pendiente') return res.status(400).json({ error: 'Ticket ya procesado' });
    if (ticket.clave_confirmacion !== clave) return res.status(400).json({ error: 'Clave incorrecta' });

    await db.query(
      "UPDATE tickets SET estado='confirmado' WHERE codigo_qr=?",
      [codigo_qr]
    );
    await db.query(
      'INSERT INTO confirmaciones (ticket_id, clave_usada) VALUES (?,?)',
      [ticket.id, clave]
    );
    res.json({ success: true, ticket });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;