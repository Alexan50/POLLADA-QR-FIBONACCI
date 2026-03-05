const router = require('express').Router();
const db = require('../config/database');
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');

// Crear ticket con múltiples platos (mismo QR y clave para todos)
router.post('/', async (req, res) => {
  const { distribuidor_id, actividad_id, nombre_cliente, celular_cliente, platos } = req.body;
  // platos = [{ tipo_pieza: 'pecho' }, { tipo_pieza: 'pierna' }, ...]
  
  const cantidad = platos ? platos.length : req.body.cantidad;
  const tipo_pieza = req.body.tipo_pieza || 'pecho';

  try {
    // Verificar cupo del distribuidor
    const [[dist]] = await db.query(
      'SELECT cantidad_asignada, cantidad_vendida FROM distribuidores WHERE id=?',
      [distribuidor_id]
    );
    if ((dist.cantidad_vendida + cantidad) > dist.cantidad_asignada) {
      return res.status(400).json({ error: 'Supera el cupo del distribuidor' });
    }

    // Generar UN solo QR y clave para todos los platos
    const codigo_qr = uuidv4();
    const clave_confirmacion = Math.floor(100000 + Math.random() * 900000).toString();

    // Guardar detalle de platos como JSON si se envían platos individuales
    const detalle_platos = platos ? JSON.stringify(platos) : null;
    const pechos = platos ? platos.filter(p => p.tipo_pieza === 'pecho').length : (tipo_pieza === 'pecho' ? cantidad : 0);
    const piernas = platos ? platos.filter(p => p.tipo_pieza === 'pierna').length : (tipo_pieza === 'pierna' ? cantidad : 0);
    const tipo_resumen = platos 
      ? (pechos > 0 && piernas > 0 ? 'mixto' : pechos > 0 ? 'pecho' : 'pierna')
      : tipo_pieza;

    await db.query(
      `INSERT INTO tickets 
       (distribuidor_id, actividad_id, nombre_cliente, celular_cliente, cantidad, tipo_pieza, codigo_qr, clave_confirmacion, detalle_platos) 
       VALUES (?,?,?,?,?,?,?,?,?)`,
      [distribuidor_id, actividad_id, nombre_cliente, celular_cliente, cantidad, tipo_resumen, codigo_qr, clave_confirmacion, detalle_platos]
    );

    // Actualizar vendidos
    await db.query(
      'UPDATE distribuidores SET cantidad_vendida = cantidad_vendida + ? WHERE id=?',
      [cantidad, distribuidor_id]
    );

    // Generar imagen QR
    const qrImage = await QRCode.toDataURL(codigo_qr);

    res.json({
      success: true,
      codigo_qr,
      clave_confirmacion,
      qrImage,
      cantidad,
      pechos,
      piernas,
      platos: platos || [],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Listar tickets por distribuidor
router.get('/distribuidor/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM tickets WHERE distribuidor_id=? ORDER BY created_at DESC',
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;