const express = require('express');
const { pool } = require('../conexion');
const { exigirTipo } = require('../permisos');

const router = express.Router();

router.get('/api/guardados', exigirTipo('postulante'), async (req, res) => {
  try {
    const [filas] = await pool.execute(
      `SELECT g.empleo_id, g.creado_en,
              e.titulo, e.empresa_id, e.area, e.ciudad, e.modalidad, e.contrato,
              e.sueldo, e.descripcion, e.requisitos, e.estado, e.creado_en AS empleo_fecha,
              em.nombre_comercial, em.sector
       FROM guardados g
       JOIN empleos e ON e.id=g.empleo_id
       JOIN empresas em ON em.id=e.empresa_id
       WHERE g.postulante_id=? AND e.estado='publicado'
       ORDER BY g.creado_en DESC`,
      [req.session.usuario.id]
    );
    return res.json({
      empleos: filas.map(fila => ({
        id: String(fila.empleo_id),
        empresaId: String(fila.empresa_id),
        titulo: fila.titulo,
        area: fila.area,
        ciudad: fila.ciudad,
        modalidad: fila.modalidad,
        contrato: fila.contrato,
        sueldo: fila.sueldo === null ? null : Number(fila.sueldo),
        descripcion: fila.descripcion,
        requisitos: fila.requisitos,
        estado: fila.estado,
        fecha: new Date(fila.empleo_fecha).toISOString(),
        nombreComercial: fila.nombre_comercial,
        sector: fila.sector
      }))
    });
  } catch (error) {
    console.error('Error al listar guardados:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos cargar tus guardados.' });
  }
});

router.put('/api/guardados/:empleoId', exigirTipo('postulante'), async (req, res) => {
   if (!/^\d+$/.test(req.params.empleoId)) {
    return res.status(400).json({ error: 'La oferta indicada no es válida.' });
  }
  try {
    await pool.execute(
      'INSERT IGNORE INTO guardados (postulante_id, empleo_id) VALUES (?, ?)',
      [req.session.usuario.id, req.params.empleoId]
    );
    return res.status(201).json({ empleoId: String(req.params.empleoId) });
  } catch (error) {
    console.error('Error al guardar oferta:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos guardar la oferta.' });
  }
});

router.delete('/api/guardados/:empleoId', exigirTipo('postulante'), async (req, res) => {
   if (!/^\d+$/.test(req.params.empleoId)) {
    return res.status(400).json({ error: 'La oferta indicada no es válida.' });
  }  
  try {
    await pool.execute(
      'DELETE FROM guardados WHERE postulante_id=? AND empleo_id=?',
      [req.session.usuario.id, req.params.empleoId]
    );
    return res.json({ eliminado: true });
  } catch (error) {
    console.error('Error al quitar oferta:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos quitar la oferta.' });
  }
});

module.exports = router;
