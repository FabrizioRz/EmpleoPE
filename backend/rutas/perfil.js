const express = require('express');
const multer = require('multer');
const { pool } = require('../conexion');
const { exigirTipo } = require('../permisos');
const archivos = require('../archivos');

const router = express.Router();
const carga = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, files: 1 }
});

router.get('/api/perfil', exigirTipo('postulante'), async (req, res) => {
  try {
    const usuarioId = req.session.usuario.id;
    const [postulantes] = await pool.execute(
      `SELECT nombres, apellidos, telefono, ciudad, fecha_nacimiento, titular, presentacion,
              foto_ruta, cv_ruta, cv_nombre_original, cv_subido_en
       FROM postulantes WHERE usuario_id=?`,
      [usuarioId]
    );
    if (!postulantes.length) return res.status(404).json({ error: 'No encontramos tu perfil.' });
    const perfil = postulantes[0];
    const [experiencias] = await pool.execute(
      'SELECT id, puesto, empresa, fecha_inicio, fecha_fin, descripcion FROM experiencias WHERE postulante_id=? ORDER BY fecha_inicio DESC',
      [usuarioId]
    );
    const [formaciones] = await pool.execute(
      'SELECT id, institucion, titulo, nivel, fecha_inicio, fecha_fin FROM formaciones WHERE postulante_id=? ORDER BY fecha_inicio DESC',
      [usuarioId]
    );
    const [habilidades] = await pool.execute(
      'SELECT id, nombre FROM habilidades WHERE postulante_id=? ORDER BY nombre',
      [usuarioId]
    );
    const [usuario] = await pool.execute('SELECT correo FROM usuarios WHERE id=?', [usuarioId]);
    const datos = {
      correo: usuario[0].correo,
      nombres: perfil.nombres,
      apellidos: perfil.apellidos,
      telefono: perfil.telefono,
      ciudad: perfil.ciudad,
      fechaNacimiento: perfil.fecha_nacimiento ? new Date(perfil.fecha_nacimiento).toISOString().slice(0, 10) : '',
      titular: perfil.titular,
      presentacion: perfil.presentacion,
      fotoRuta: perfil.foto_ruta,
      cvRuta: perfil.cv_ruta,
      cvNombreOriginal: perfil.cv_nombre_original,
      cvSubidoEn: perfil.cv_subido_en ? new Date(perfil.cv_subido_en).toISOString() : null,
      experiencias: experiencias.map(x => ({
        id: String(x.id), puesto: x.puesto, empresa: x.empresa,
        fechaInicio: x.fecha_inicio ? new Date(x.fecha_inicio).toISOString().slice(0, 10) : '',
        fechaFin: x.fecha_fin ? new Date(x.fecha_fin).toISOString().slice(0, 10) : '',
        descripcion: x.descripcion
      })),
      formaciones: formaciones.map(x => ({
        id: String(x.id), institucion: x.institucion, titulo: x.titulo, nivel: x.nivel,
        fechaInicio: x.fecha_inicio ? new Date(x.fecha_inicio).toISOString().slice(0, 10) : '',
        fechaFin: x.fecha_fin ? new Date(x.fecha_fin).toISOString().slice(0, 10) : ''
      })),
      habilidades: habilidades.map(x => ({ id: String(x.id), nombre: x.nombre }))
    };
    return res.json({ perfil: datos });
  } catch (error) {
    console.error('Error al consultar perfil:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos cargar tu perfil.' });
  }
});

router.put('/api/perfil', exigirTipo('postulante'), async (req, res) => {
  const cuerpo = req.body || {};
  const errores = {};
  if (!String(cuerpo.nombres || '').trim()) errores.nombres = 'Este campo es obligatorio.';
  if (!String(cuerpo.apellidos || '').trim()) errores.apellidos = 'Este campo es obligatorio.';
  if (cuerpo.telefono && !/^9\d{8}$/.test(String(cuerpo.telefono))) errores.telefono = 'Debe tener 9 dígitos y empezar con 9.';
  if (!String(cuerpo.ciudad || '').trim()) errores.ciudad = 'Selecciona tu ciudad.';
  if (Object.keys(errores).length) return res.status(422).json({ errores });
  try {
    await pool.execute(
      `UPDATE postulantes SET nombres=?, apellidos=?, telefono=?, ciudad=?, fecha_nacimiento=?,
       titular=?, presentacion=? WHERE usuario_id=?`,
      [
        String(cuerpo.nombres).trim(),
        String(cuerpo.apellidos).trim(),
        String(cuerpo.telefono || '').trim() || null,
        cuerpo.ciudad,
        cuerpo.fechaNacimiento || null,
        String(cuerpo.titular || '').trim() || null,
        String(cuerpo.presentacion || '').trim() || null,
        req.session.usuario.id
      ]
    );
    return res.json({ actualizado: true });
  } catch (error) {
    console.error('Error al actualizar perfil:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos guardar tu perfil.' });
  }
});

router.post('/api/perfil/experiencias', exigirTipo('postulante'), async (req, res) => {
  const c = req.body || {};
  const errores = {};
  if (!c.puesto) errores.puesto = 'Este campo es obligatorio.';
  if (!c.empresa) errores.empresa = 'Este campo es obligatorio.';
  if (!c.fechaInicio) errores.fechaInicio = 'Este campo es obligatorio.';
  if (c.fechaFin && c.fechaInicio && c.fechaFin < c.fechaInicio) errores.fechaFin = 'No puede ser anterior al inicio.';
  if (Object.keys(errores).length) return res.status(422).json({ errores });
  try {
    const [r] = await pool.execute(
      'INSERT INTO experiencias (postulante_id, puesto, empresa, fecha_inicio, fecha_fin, descripcion) VALUES (?, ?, ?, ?, ?, ?)',
      [req.session.usuario.id, c.puesto.trim(), c.empresa.trim(), c.fechaInicio, c.fechaFin || null, c.descripcion || null]
    );
    return res.status(201).json({ id: String(r.insertId) });
  } catch (error) {
    console.error('Error al crear experiencia:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos guardar la experiencia.' });
  }
});

router.delete('/api/perfil/experiencias/:id', exigirTipo('postulante'), async (req, res) => {
  await pool.execute('DELETE FROM experiencias WHERE id=? AND postulante_id=?', [req.params.id, req.session.usuario.id]);
  return res.json({ eliminado: true });
});

router.post('/api/perfil/formaciones', exigirTipo('postulante'), async (req, res) => {
  const c = req.body || {};
  const errores = {};
  if (!c.institucion) errores.institucion = 'Este campo es obligatorio.';
  if (!c.titulo) errores.titulo = 'Este campo es obligatorio.';
  if (!c.nivel) errores.nivel = 'Este campo es obligatorio.';
  if (!c.fechaInicio) errores.fechaInicio = 'Este campo es obligatorio.';
  if (c.fechaFin && c.fechaInicio && c.fechaFin < c.fechaInicio) errores.fechaFin = 'No puede ser anterior al inicio.';
  if (Object.keys(errores).length) return res.status(422).json({ errores });
  try {
    const [r] = await pool.execute(
      'INSERT INTO formaciones (postulante_id, institucion, titulo, nivel, fecha_inicio, fecha_fin) VALUES (?, ?, ?, ?, ?, ?)',
      [req.session.usuario.id, c.institucion.trim(), c.titulo.trim(), c.nivel, c.fechaInicio, c.fechaFin || null]
    );
    return res.status(201).json({ id: String(r.insertId) });
  } catch (error) {
    console.error('Error al crear formación:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos guardar la formación.' });
  }
});

router.delete('/api/perfil/formaciones/:id', exigirTipo('postulante'), async (req, res) => {
  await pool.execute('DELETE FROM formaciones WHERE id=? AND postulante_id=?', [req.params.id, req.session.usuario.id]);
  return res.json({ eliminado: true });
});

router.post('/api/perfil/habilidades', exigirTipo('postulante'), async (req, res) => {
  const nombre = String(req.body && req.body.nombre || '').trim();
  if (!nombre) return res.status(422).json({ errores: { nombre: 'Escribe una habilidad.' } });
  try {
    const [r] = await pool.execute(
      'INSERT IGNORE INTO habilidades (postulante_id, nombre) VALUES (?, ?)',
      [req.session.usuario.id, nombre]
    );
    return res.status(201).json({ id: r.insertId ? String(r.insertId) : null, nombre });
  } catch (error) {
    console.error('Error al crear habilidad:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos guardar la habilidad.' });
  }
});

router.delete('/api/perfil/habilidades/:id', exigirTipo('postulante'), async (req, res) => {
  await pool.execute('DELETE FROM habilidades WHERE id=? AND postulante_id=?', [req.params.id, req.session.usuario.id]);
  return res.json({ eliminado: true });
});

router.put('/api/perfil/foto', exigirTipo('postulante'), carga.single('archivo'), async (req, res) => {
  const error = archivos.validarImagen(req.file);
  if (error) return res.status(422).json({ errores: { archivo: error } });
  let nuevaRuta;
  let rutaAnterior;
  try {
    const [anteriores] = await pool.execute('SELECT foto_ruta FROM postulantes WHERE usuario_id=?', [req.session.usuario.id]);
    rutaAnterior = anteriores[0] && anteriores[0].foto_ruta;
    nuevaRuta = await archivos.subirArchivo('fotos', req.file);
    await pool.execute('UPDATE postulantes SET foto_ruta=? WHERE usuario_id=?', [nuevaRuta, req.session.usuario.id]);
    if (rutaAnterior && rutaAnterior !== nuevaRuta) await archivos.borrarArchivo(rutaAnterior);
  } catch (errorArchivo) {
    if (nuevaRuta) await archivos.borrarArchivo(nuevaRuta).catch(() => {});
    if (errorArchivo.message === 'BLOB_NO_CONFIGURADO') {
      return res.status(503).json({ error: 'El almacén de archivos no está configurado.' });
    }
    console.error('Error al subir foto:', errorArchivo.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos guardar la foto.' });
  }
  return res.json({ ruta: nuevaRuta });
});

router.delete('/api/perfil/foto', exigirTipo('postulante'), async (req, res) => {
  try {
    const [filas] = await pool.execute('SELECT foto_ruta FROM postulantes WHERE usuario_id=?', [req.session.usuario.id]);
    const ruta = filas[0] && filas[0].foto_ruta;
    await pool.execute('UPDATE postulantes SET foto_ruta=NULL WHERE usuario_id=?', [req.session.usuario.id]);
    await archivos.borrarArchivo(ruta);
    return res.json({ eliminado: true });
  } catch (error) {
    if (error.message === 'BLOB_NO_CONFIGURADO') return res.status(503).json({ error: 'El almacén de archivos no está configurado.' });
    console.error('Error al quitar foto:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos quitar la foto.' });
  }
});

router.put('/api/perfil/cv', exigirTipo('postulante'), carga.single('archivo'), async (req, res) => {
  const error = archivos.validarCv(req.file);
  if (error) return res.status(422).json({ errores: { archivo: error } });
  let nuevaRuta;
  let rutaAnterior;
  try {
    const [anteriores] = await pool.execute('SELECT cv_ruta FROM postulantes WHERE usuario_id=?', [req.session.usuario.id]);
    rutaAnterior = anteriores[0] && anteriores[0].cv_ruta;
    nuevaRuta = await archivos.subirArchivo('cv', req.file);
    await pool.execute(
      'UPDATE postulantes SET cv_ruta=?, cv_nombre_original=?, cv_subido_en=UTC_TIMESTAMP() WHERE usuario_id=?',
      [nuevaRuta, req.file.originalname, req.session.usuario.id]
    );
    if (rutaAnterior && rutaAnterior !== nuevaRuta) await archivos.borrarArchivo(rutaAnterior);
  } catch (errorArchivo) {
    if (nuevaRuta) await archivos.borrarArchivo(nuevaRuta).catch(() => {});
    if (errorArchivo.message === 'BLOB_NO_CONFIGURADO') {
      return res.status(503).json({ error: 'El almacén de archivos no está configurado.' });
    }
    console.error('Error al subir CV:', errorArchivo.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos guardar el CV.' });
  }
  return res.json({ ruta: nuevaRuta });
});

router.delete('/api/perfil/cv', exigirTipo('postulante'), async (req, res) => {
  try {
    const [filas] = await pool.execute('SELECT cv_ruta FROM postulantes WHERE usuario_id=?', [req.session.usuario.id]);
    const ruta = filas[0] && filas[0].cv_ruta;
    await pool.execute('UPDATE postulantes SET cv_ruta=NULL, cv_nombre_original=NULL, cv_subido_en=NULL WHERE usuario_id=?', [req.session.usuario.id]);
    await archivos.borrarArchivo(ruta);
    return res.json({ eliminado: true });
  } catch (error) {
    if (error.message === 'BLOB_NO_CONFIGURADO') return res.status(503).json({ error: 'El almacén de archivos no está configurado.' });
    console.error('Error al quitar CV:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos quitar el CV.' });
  }
});

module.exports = router;
