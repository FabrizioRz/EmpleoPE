const path = require('path');
const express = require('express');
const session = require('express-session');
const MySQLStoreFactory = require('express-mysql-session');
const { pool } = require('./backend/conexion');
const { probarConexion } = require('./backend/conexion');
const rutasCuenta = require('./backend/rutas/cuenta');
const rutasEmpleos = require('./backend/rutas/empleos');
const rutasPostulaciones = require('./backend/rutas/postulaciones');
const rutasGuardados = require('./backend/rutas/guardados');
const rutasEmpresa = require('./backend/rutas/empresa');
const rutasPerfil = require('./backend/rutas/perfil');
const rutasArchivos = require('./backend/rutas/archivos');

const app = express();

app.set('trust proxy', 1);
app.use(express.json({ limit: '4.5mb' }));
app.use(express.urlencoded({ extended: false, limit: '4.5mb' }));

const MySQLStore = MySQLStoreFactory(session);
const almacenSesiones = new MySQLStore({
  clearExpired: true,
  checkExpirationInterval: 900000,
  expiration: 24 * 60 * 60 * 1000,
  createDatabaseTable: true,
  charset: 'utf8mb4_unicode_ci'
}, pool);

const middlewareSesion = session({
  name: 'empleope.sid',
  secret: process.env.SESSION_SECRET,
  store: almacenSesiones,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000
  }
});

app.use(middlewareSesion);

app.get('/api/cuenta/sesion', (req, res) => {
  res.set('Cache-Control', 'private, no-store');
  return res.json({ sesion: req.session && req.session.usuario ? req.session.usuario : null });
});
app.use(rutasCuenta);
app.use(rutasEmpleos);
app.use(rutasPostulaciones);
app.use(rutasGuardados);
app.use(rutasEmpresa);
app.use(rutasPerfil);
app.use(rutasArchivos);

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

app.use((error, req, res, next) => {
  if (error && error.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ errores: { archivo: 'El archivo supera el tamaño máximo permitido.' } });
  }
  if (error) {
    console.error('Error interno:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos procesar la solicitud.' });
  }
  return next();
});

module.exports = app;
