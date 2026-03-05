const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/actividades', require('./src/routes/actividades'));
app.use('/api/distribuidores', require('./src/routes/distribuidores'));
app.use('/api/tickets', require('./src/routes/tickets'));
app.use('/api/confirmacion', require('./src/routes/confirmacion'));
app.use('/api/despacho', require('./src/routes/despacho'));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});