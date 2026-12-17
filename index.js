const path = require('path');
const express = require('express');
const { probarConexion } = require('./backend/conexion');

const app = express();

app.set('trust proxy', 1);
app.use(express.json({ limit: '4.5mb' }));

app.use('/app1', (req, res, next) => {
  if (req.path === '/') return next();
  if (!req.path) return res.redirect(301, '/app1/');
  return next();
});

app.use(express.static(path.join(__dirname, 'public'), {
  extensions: ['html']
}));

app.get('/api/prueba-conexion', async (req, res) => {
  try {
    await probarConexion();
    return res.status(200).json({ conectado: true });
  } catch (error) {
    console.error('Error al probar la conexión con MySQL:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ conectado: false });
  }
});

module.exports = app;
