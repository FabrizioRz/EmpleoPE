const express = require('express');
const multer = require('multer');
const { pool } = require('../conexion');
const { exigirTipo } = require('../permisos');
const archivos = require('../archivos');

const router = express.Router();
const carga = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024, files: 1 } });

router.get('/api/empresa', exigirTipo('empresa'), async (req, res) => {
  try {
    const [filas] = await pool.execute(
      `SELECT id, razon_social, nombre_comercial, ruc, sector, ciudad,
              correo_contacto, telefono, sitio_web, descripcion, logo_ruta
       FROM empresas WHERE usuario_id=?`,
      [req.session.usuario.id]
    );
    if (!filas.length) return res.status(404).json({ error: 'No encontramos tu empresa.' });
    const fila = filas[0];
    return res.json({
      empresa: {
        id: String(fila.id),
        razonSocial: fila.razon_social,
        nombreComercial: fila.nombre_comercial,
        ruc: fila.ruc,
        sector: fila.sector,
        ciudad: fila.ciudad,
        correo: fila.correo_contacto,
        telefono: fila.telefono,
        sitioWeb: fila.sitio_web,
        descripcion: fila.descripcion,
        logoRuta: fila.logo_ruta
      }
    });
  } catch (error) {
    console.error('Error al consultar empresa:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos cargar los datos de tu empresa.' });
  }
});

router.put('/api/empresa', exigirTipo('empresa'), async (req, res) => {
  const cuerpo = req.body || {};
  const errores = {};
  if (!String(cuerpo.razonSocial || '').trim()) errores.razonSocial = 'Este campo es obligatorio.';
  if (!String(cuerpo.nombreComercial || '').trim()) errores.nombreComercial = 'Este campo es obligatorio.';
  if (!String(cuerpo.sector || '').trim()) errores.sector = 'Selecciona un sector.';
  if (!String(cuerpo.ciudad || '').trim()) errores.ciudad = 'Selecciona una ciudad.';
  if (Object.keys(errores).length) return res.status(422).json({ errores });
  try {
    await pool.execute(
      `UPDATE empresas SET razon_social=?, nombre_comercial=?, sector=?, ciudad=?,
       correo_contacto=?, telefono=?, sitio_web=?, descripcion=?
       WHERE usuario_id=?`,
      [
        String(cuerpo.razonSocial).trim(),
        String(cuerpo.nombreComercial).trim(),
        cuerpo.sector,
        cuerpo.ciudad,
        String(cuerpo.correo || '').trim(),
        String(cuerpo.telefono || '').trim() || null,
        String(cuerpo.sitioWeb || '').trim() || null,
        String(cuerpo.descripcion || '').trim() || null,
        req.session.usuario.id
      ]
    );
    return res.json({ actualizado: true });
  } catch (error) {
    console.error('Error al editar empresa:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos guardar los datos de tu empresa.' });
  }
});

router.put('/api/empresa/logo', exigirTipo('empresa'), carga.single('archivo'), async (req, res) => {
  const error = archivos.validarImagen(req.file);
  if (error) return res.status(422).json({ errores: { archivo: error } });
  let nuevaRuta;
  let rutaAnterior;
  try {
    const [anteriores] = await pool.execute('SELECT logo_ruta FROM empresas WHERE usuario_id=?', [req.session.usuario.id]);
    rutaAnterior = anteriores[0] && anteriores[0].logo_ruta;
    nuevaRuta = await archivos.subirArchivo('logos', req.file);
    await pool.execute('UPDATE empresas SET logo_ruta=? WHERE usuario_id=?', [nuevaRuta, req.session.usuario.id]);
    if (rutaAnterior && rutaAnterior !== nuevaRuta) await archivos.borrarArchivo(rutaAnterior);
  } catch (errorArchivo) {
    if (nuevaRuta) await archivos.borrarArchivo(nuevaRuta).catch(() => {});
    if (errorArchivo.message === 'BLOB_NO_CONFIGURADO') {
      return res.status(503).json({ error: 'El almacén de archivos no está configurado.' });
    }
    console.error('Error al subir logo:', errorArchivo.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos guardar el logo.' });
  }
  return res.json({ ruta: nuevaRuta });
});

module.exports = router;
