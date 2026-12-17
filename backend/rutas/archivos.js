const express = require('express');
const { pool } = require('../conexion');
const { leerArchivo } = require('../archivos');

const router = express.Router();

async function entregar(ruta, res, nombre, tipoFallback, descarga) {
  try {
    const resultado = await leerArchivo(ruta);
    if (resultado.statusCode !== 200 || !resultado.stream) {
      return res.status(404).json({ error: 'No pudimos encontrar el archivo.' });
    }
    res.set('Cache-Control', 'private, no-store');
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Content-Type', resultado.blob && resultado.blob.contentType ? resultado.blob.contentType : tipoFallback);
    if (nombre) {
      res.set('Content-Disposition', `${descarga ? 'attachment' : 'inline'}; filename="${nombre.replace(/["\r\n]/g, '')}"`);
    }
    const buffer = Buffer.from(await new Response(resultado.stream).arrayBuffer());
    return res.send(buffer);
  } catch (error) {
    if (error.message === 'BLOB_NO_CONFIGURADO') {
      return res.status(503).json({ error: 'El almacén de archivos no está configurado.' });
    }
    console.error('Error al leer archivo:', error.code || 'SIN_CODIGO');
    return res.status(404).json({ error: 'No pudimos encontrar el archivo.' });
  }
}

router.get('/api/archivos/foto/:postulanteId', async (req, res) => {
  if (!req.session || !req.session.usuario) return res.status(401).json({ error: 'Inicia sesión para continuar.' });
  const usuario = req.session.usuario;
  try {
    if (usuario.tipo === 'postulante' && String(usuario.id) !== String(req.params.postulanteId)) {
      return res.status(403).json({ error: 'No tienes permiso para ver esta foto.' });
    }
    if (usuario.tipo === 'empresa') {
      const [permitido] = await pool.execute(
        `SELECT 1 FROM postulaciones p
         JOIN empleos e ON e.id=p.empleo_id
         JOIN empresas em ON em.id=e.empresa_id
         WHERE p.postulante_id=? AND em.usuario_id=? LIMIT 1`,
        [req.params.postulanteId, usuario.id]
      );
      if (!permitido.length) return res.status(403).json({ error: 'No tienes permiso para ver esta foto.' });
    }
    const [filas] = await pool.execute('SELECT foto_ruta FROM postulantes WHERE usuario_id=?', [req.params.postulanteId]);
    if (!filas.length || !filas[0].foto_ruta) return res.status(404).json({ error: 'El postulante no tiene foto.' });
    return entregar(filas[0].foto_ruta, res, null, 'image/jpeg', false);
  } catch (error) {
    console.error('Error al verificar foto:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos cargar la foto.' });
  }
});

router.get('/api/archivos/cv/:postulanteId', async (req, res) => {
  if (!req.session || !req.session.usuario) return res.status(401).json({ error: 'Inicia sesión para continuar.' });
  const usuario = req.session.usuario;
  try {
    if (usuario.tipo === 'postulante' && String(usuario.id) !== String(req.params.postulanteId)) {
      return res.status(403).json({ error: 'No tienes permiso para ver este CV.' });
    }
    if (usuario.tipo === 'empresa') {
      const [permitido] = await pool.execute(
        `SELECT 1 FROM postulaciones p
         JOIN empleos e ON e.id=p.empleo_id
         JOIN empresas em ON em.id=e.empresa_id
         WHERE p.postulante_id=? AND em.usuario_id=? LIMIT 1`,
        [req.params.postulanteId, usuario.id]
      );
      if (!permitido.length) return res.status(403).json({ error: 'No tienes permiso para ver este CV.' });
    }
    const [filas] = await pool.execute(
      'SELECT cv_ruta, cv_nombre_original FROM postulantes WHERE usuario_id=?',
      [req.params.postulanteId]
    );
    if (!filas.length || !filas[0].cv_ruta) return res.status(404).json({ error: 'El postulante no tiene CV.' });
    return entregar(filas[0].cv_ruta, res, filas[0].cv_nombre_original || 'cv.pdf', 'application/pdf', req.query.descarga === '1');
  } catch (error) {
    console.error('Error al verificar CV:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos cargar el CV.' });
  }
});

router.get('/api/archivos/logo/:empresaId', async (req, res) => {
  try {
    const [filas] = await pool.execute('SELECT logo_ruta FROM empresas WHERE id=?', [req.params.empresaId]);
    if (!filas.length || !filas[0].logo_ruta) return res.status(404).json({ error: 'La empresa no tiene logo.' });
    return entregar(filas[0].logo_ruta, res, null, 'image/png', false);
  } catch (error) {
    console.error('Error al consultar logo:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos cargar el logo.' });
  }
});

module.exports = router;
