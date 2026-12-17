const express = require('express');
const { pool } = require('../conexion');
const { exigirTipo } = require('../permisos');

const router = express.Router();

function filaPostulacion(fila) {
  return {
    id: String(fila.id),
    empleoId: String(fila.empleo_id),
    postulanteId: String(fila.postulante_id),
    mensaje: fila.mensaje,
    estado: fila.estado,
    fecha: new Date(fila.creado_en).toISOString()
  };
}

router.post('/api/postulaciones', exigirTipo('postulante'), async (req, res) => {
  const empleoId = String(req.body && req.body.empleoId || '');
  const mensaje = String(req.body && req.body.mensaje || '').slice(0, 500);
  if (!empleoId) return res.status(422).json({ errores: { empleoId: 'Selecciona una oferta.' } });
  try {
    const [ofertas] = await pool.execute(
      'SELECT id FROM empleos WHERE id=? AND estado=?',
      [empleoId, 'publicado']
    );
    if (!ofertas.length) return res.status(409).json({ error: 'Esta oferta ya no está disponible.' });
    const [resultado] = await pool.execute(
      'INSERT INTO postulaciones (empleo_id, postulante_id, mensaje, estado) VALUES (?, ?, ?, ?)',
      [empleoId, req.session.usuario.id, mensaje || null, 'recibida']
    );
    return res.status(201).json({ id: String(resultado.insertId) });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Ya postulaste a esta oferta.' });
    }
    console.error('Error al crear postulación:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos enviar tu postulación.' });
  }
});

router.get('/api/postulaciones', exigirTipo('postulante'), async (req, res) => {
  try {
    const [filas] = await pool.execute(
      `SELECT p.*, e.titulo, e.ciudad, e.estado AS empleo_estado,
              em.nombre_comercial
       FROM postulaciones p
       JOIN empleos e ON e.id=p.empleo_id
       JOIN empresas em ON em.id=e.empresa_id
       WHERE p.postulante_id=?
       ORDER BY p.creado_en DESC, p.id DESC`,
      [req.session.usuario.id]
    );
    return res.json({
      postulaciones: filas.map(fila => ({
        ...filaPostulacion(fila),
        titulo: fila.titulo,
        ciudad: fila.ciudad,
        empleoEstado: fila.empleo_estado,
        empresa: fila.nombre_comercial
      }))
    });
  } catch (error) {
    console.error('Error al listar postulaciones:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos cargar tus postulaciones.' });
  }
});

router.put('/api/postulaciones/:id/estado', exigirTipo('empresa'), async (req, res) => {
  const estado = req.body && req.body.estado;
  const permitidos = ['recibida', 'revision', 'entrevista', 'seleccionado', 'rechazado'];
  if (!permitidos.includes(estado)) {
    return res.status(422).json({ errores: { estado: 'Estado no válido.' } });
  }
  try {
    const [filas] = await pool.execute(
      `SELECT p.id FROM postulaciones p
       JOIN empleos e ON e.id=p.empleo_id
       JOIN empresas em ON em.id=e.empresa_id
       WHERE p.id=? AND em.usuario_id=?`,
      [req.params.id, req.session.usuario.id]
    );
    if (!filas.length) return res.status(403).json({ error: 'No puedes cambiar esta postulación.' });
    await pool.execute('UPDATE postulaciones SET estado=? WHERE id=?', [estado, req.params.id]);
    return res.json({ id: String(req.params.id), estado });
  } catch (error) {
    console.error('Error al cambiar postulación:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos cambiar el estado.' });
  }
});

router.get('/api/empresa/postulantes', exigirTipo('empresa'), async (req, res) => {
  try {
    const [filas] = await pool.execute(
      `SELECT p.id, p.empleo_id, p.postulante_id, p.mensaje, p.estado, p.creado_en,
              e.titulo,
              po.nombres, po.apellidos, po.telefono, po.ciudad, po.titular, po.presentacion
       FROM postulaciones p
       JOIN empleos e ON e.id=p.empleo_id
       JOIN empresas em ON em.id=e.empresa_id
       JOIN postulantes po ON po.usuario_id=p.postulante_id
       WHERE em.usuario_id=?
       ORDER BY p.creado_en DESC, p.id DESC`,
      [req.session.usuario.id]
    );
    const detalles = [];
    for (const fila of filas) {
      const [experiencias] = await pool.execute(
        'SELECT puesto, empresa, fecha_inicio, fecha_fin, descripcion FROM experiencias WHERE postulante_id=? ORDER BY fecha_inicio DESC',
        [fila.postulante_id]
      );
      const [formaciones] = await pool.execute(
        'SELECT institucion, titulo, nivel, fecha_inicio, fecha_fin FROM formaciones WHERE postulante_id=? ORDER BY fecha_inicio DESC',
        [fila.postulante_id]
      );
      const [habilidades] = await pool.execute(
        'SELECT nombre FROM habilidades WHERE postulante_id=? ORDER BY nombre',
        [fila.postulante_id]
      );
      detalles.push({
        id: String(fila.id),
        empleoId: String(fila.empleo_id),
        postulanteId: String(fila.postulante_id),
        titulo: fila.titulo,
        mensaje: fila.mensaje,
        estado: fila.estado,
        fecha: new Date(fila.creado_en).toISOString(),
        nombres: `${fila.nombres} ${fila.apellidos}`.trim(),
        telefono: fila.telefono,
        ciudad: fila.ciudad,
        titular: fila.titular,
        presentacion: fila.presentacion,
        experiencias: experiencias.map(x => ({
          puesto: x.puesto, empresa: x.empresa,
          fechaInicio: x.fecha_inicio ? new Date(x.fecha_inicio).toISOString().slice(0, 10) : '',
          fechaFin: x.fecha_fin ? new Date(x.fecha_fin).toISOString().slice(0, 10) : '',
          descripcion: x.descripcion
        })),
        formaciones: formaciones.map(x => ({
          institucion: x.institucion, titulo: x.titulo, nivel: x.nivel,
          fechaInicio: x.fecha_inicio ? new Date(x.fecha_inicio).toISOString().slice(0, 10) : '',
          fechaFin: x.fecha_fin ? new Date(x.fecha_fin).toISOString().slice(0, 10) : ''
        })),
        habilidades: habilidades.map(x => x.nombre)
      });
    }
    return res.json({
      postulantes: detalles
    });
  } catch (error) {
    console.error('Error al listar postulantes:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos cargar los postulantes.' });
  }
});

module.exports = router;
