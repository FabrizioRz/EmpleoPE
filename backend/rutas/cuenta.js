const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('../conexion');
const { destinoInterno } = require('../permisos');

const router = express.Router();

function correoNormalizado(correo) {
  return String(correo || '').trim().toLowerCase();
}

function bytesTexto(texto) {
  return Buffer.byteLength(String(texto || ''), 'utf8');
}

router.post('/api/cuenta/registro', async (req, res) => {
  const cuerpo = req.body || {};
  const correo = correoNormalizado(cuerpo.correo);
  const clave = String(cuerpo.clave || '');
  const confirmacion = String(cuerpo.confirmacion || '');
  const tipo = cuerpo.tipo;
  const errores = {};

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
    errores.correo = 'Ingresa un correo válido.';
  }
  if (clave.length < 8) {
    errores.clave = 'La contraseña debe tener al menos 8 caracteres.';
  } else if (bytesTexto(clave) > 72) {
    errores.clave = 'La contraseña supera el límite permitido.';
  }
  if (confirmacion !== clave) {
    errores.confirmacion = 'Las contraseñas no coinciden.';
  }
  if (!['postulante', 'empresa'].includes(tipo)) {
    errores.tipo = 'Selecciona el tipo de cuenta.';
  }

  if (tipo === 'postulante') {
    if (!String(cuerpo.nombres || '').trim()) errores.nombres = 'Este campo es obligatorio.';
    if (!String(cuerpo.apellidos || '').trim()) errores.apellidos = 'Este campo es obligatorio.';
    if (cuerpo.telefono && !/^9\d{8}$/.test(String(cuerpo.telefono))) {
      errores.telefono = 'Debe tener 9 dígitos y empezar con 9.';
    }
  }

  if (tipo === 'empresa') {
    if (!String(cuerpo.razonSocial || '').trim()) errores.razonSocial = 'Este campo es obligatorio.';
    if (!String(cuerpo.nombreComercial || '').trim()) errores.nombreComercial = 'Este campo es obligatorio.';
    if (!/^\d{11}$/.test(String(cuerpo.ruc || ''))) errores.ruc = 'El RUC debe tener exactamente 11 dígitos.';
    if (!String(cuerpo.sector || '').trim()) errores.sector = 'Selecciona un sector.';
    if (!String(cuerpo.ciudad || '').trim()) errores.ciudad = 'Selecciona una ciudad.';
  }

  if (Object.keys(errores).length) {
    return res.status(422).json({ errores });
  }

  const conexion = await pool.getConnection();
  try {
    await conexion.beginTransaction();
    const claveHash = await bcrypt.hash(clave, 10);
    const [existentes] = await conexion.execute(
      'SELECT id FROM usuarios WHERE correo = ?',
      [correo]
    );
    if (existentes.length) {
      await conexion.rollback();
      return res.status(422).json({ errores: { correo: 'Ya existe una cuenta con este correo.' } });
    }

    const [resultadoUsuario] = await conexion.execute(
      'INSERT INTO usuarios (correo, clave_hash, tipo) VALUES (?, ?, ?)',
      [correo, claveHash, tipo]
    );
    const usuarioId = resultadoUsuario.insertId;

    if (tipo === 'postulante') {
      await conexion.execute(
        'INSERT INTO postulantes (usuario_id, nombres, apellidos, telefono, ciudad, titular) VALUES (?, ?, ?, ?, ?, ?)',
        [
          usuarioId,
          String(cuerpo.nombres).trim(),
          String(cuerpo.apellidos).trim(),
          String(cuerpo.telefono || '').trim() || null,
          String(cuerpo.ciudad || '').trim() || null,
          String(cuerpo.titular || '').trim() || null
        ]
      );
    } else {
      const [rucExistente] = await conexion.execute(
        'SELECT id FROM empresas WHERE ruc = ?',
        [String(cuerpo.ruc)]
      );
      if (rucExistente.length) {
        await conexion.rollback();
        return res.status(422).json({ errores: { ruc: 'Ya existe una empresa con este RUC.' } });
      }
      await conexion.execute(
        'INSERT INTO empresas (usuario_id, razon_social, nombre_comercial, ruc, sector, ciudad, correo_contacto) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [
          usuarioId,
          String(cuerpo.razonSocial).trim(),
          String(cuerpo.nombreComercial).trim(),
          String(cuerpo.ruc),
          String(cuerpo.sector).trim(),
          String(cuerpo.ciudad).trim(),
          correo
        ]
      );
    }

    await conexion.commit();
  } catch (error) {
    await conexion.rollback();
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Correo o RUC ya registrado.' });
    }
    console.error('Error al registrar cuenta:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos crear la cuenta en este momento.' });
  } finally {
    conexion.release();
  }

  const [filas] = await pool.execute(
    'SELECT id, correo, tipo FROM usuarios WHERE correo = ?',
    [correo]
  );
  const usuario = filas[0];
  req.session.regenerate(async error => {
    if (error) {
      return res.status(503).json({ error: 'No pudimos iniciar la sesión.' });
    }
    req.session.usuario = { id: String(usuario.id), correo: usuario.correo, tipo: usuario.tipo };
    req.session.save(errorGuardar => {
      if (errorGuardar) {
        return res.status(503).json({ error: 'No pudimos iniciar la sesión.' });
      }
      return res.status(201).json({
        tipo: usuario.tipo,
        destino: usuario.tipo === 'empresa' ? '/app2/' : '/app1/'
      });
    });
  });
});

router.post('/api/cuenta/ingreso', async (req, res) => {
  const correo = correoNormalizado(req.body && req.body.correo);
  const clave = String(req.body && req.body.clave || '');

  try {
    const [filas] = await pool.execute(
      'SELECT id, correo, clave_hash, tipo FROM usuarios WHERE correo = ?',
      [correo]
    );
    const usuario = filas[0];
    if (!usuario || !(await bcrypt.compare(clave, usuario.clave_hash))) {
      return res.status(401).json({ error: 'Correo o contraseña incorrectos.' });
    }

    req.session.regenerate(error => {
      if (error) {
        console.error('Error al regenerar la sesión:', error.code || 'SIN_CODIGO');
        return res.status(503).json({ error: 'No pudimos iniciar la sesión.' });
      }
      req.session.usuario = { id: String(usuario.id), correo: usuario.correo, tipo: usuario.tipo };
      req.session.save(errorGuardar => {
        if (errorGuardar) {
          console.error('Error al guardar la sesión:', errorGuardar.code || 'SIN_CODIGO');
          return res.status(503).json({ error: 'No pudimos iniciar la sesión.' });
        }
        const destinoSolicitado = destinoInterno(req.body.destino);
        const destinoTipo = usuario.tipo === 'empresa' ? '/app2/' : '/app1/';
        const destino = destinoSolicitado || destinoTipo;
        return res.json({ tipo: usuario.tipo, destino });
      });
    });
  } catch (error) {
    console.error('Error al iniciar sesión:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos iniciar sesión en este momento.' });
  }
});

router.post('/api/cuenta/salida', (req, res) => {
  req.session.destroy(error => {
    if (error) {
      return res.status(503).json({ error: 'No pudimos cerrar la sesión.' });
    }
    res.clearCookie('empleope.sid');
    return res.json({ destino: '/' });
  });
});

router.get('/api/cuenta/sesion', (req, res) => {
  res.set('Cache-Control', 'private, no-store');
  if (!req.session || !req.session.usuario) {
    return res.status(200).json({ sesion: null });
  }
  return res.json({ sesion: req.session.usuario });
});

module.exports = router;
