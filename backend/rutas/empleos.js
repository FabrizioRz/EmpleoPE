const express = require('express');
const { pool } = require('../conexion');
const { exigirTipo } = require('../permisos');

const router = express.Router();

router.get('/api/inicio', async (req, res) => {
  try {
    const [conteos] = await pool.query(
      `SELECT
        (SELECT COUNT(*) FROM empleos WHERE estado='publicado') AS ofertas,
        (SELECT COUNT(*) FROM empresas) AS empresas,
        (SELECT COUNT(DISTINCT ciudad) FROM empleos WHERE estado='publicado') AS ciudades`
    );
    const [recientes] = await pool.query(
      `SELECT e.id, e.empresa_id, e.titulo, e.area, e.ciudad, e.modalidad, e.contrato,
              e.sueldo, e.descripcion, e.requisitos, e.estado, e.creado_en,
              em.nombre_comercial, em.sector
       FROM empleos e
       JOIN empresas em ON em.id=e.empresa_id
       WHERE e.estado='publicado'
       ORDER BY e.creado_en DESC, e.id DESC
       LIMIT 6`
    );
    return res.json({
      cifras: {
        ofertas: Number(conteos[0].ofertas),
        empresas: Number(conteos[0].empresas),
        ciudades: Number(conteos[0].ciudades)
      },
      empleos: recientes.map(textoEmpleo),
      empresas: recientes.map(fila => ({
        id: String(fila.empresa_id),
        nombreComercial: fila.nombre_comercial,
        sector: fila.sector
      })).filter((empresa, indice, lista) =>
        lista.findIndex(x => x.id === empresa.id) === indice)
    });
  } catch (error) {
    console.error('Error al cargar inicio:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos cargar las ofertas recientes.' });
  }
});

function textoEmpleo(fila) {
  return {
    id: String(fila.id),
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
    fecha: new Date(fila.creado_en).toISOString()
  };
}

async function empresaDeUsuario(usuarioId) {
  const [filas] = await pool.execute(
    'SELECT id, razon_social, nombre_comercial, ruc, sector, ciudad, correo_contacto FROM empresas WHERE usuario_id = ?',
    [usuarioId]
  );
  if (!filas.length) return null;
  const fila = filas[0];
  return {
    id: String(fila.id),
    razonSocial: fila.razon_social,
    nombreComercial: fila.nombre_comercial,
    ruc: fila.ruc,
    sector: fila.sector,
    ciudad: fila.ciudad,
    correo: fila.correo_contacto
  };
}

router.get('/api/empleos', async (req, res) => {
  try {
    const [filas] = await pool.query(
      `SELECT e.id, e.empresa_id, e.titulo, e.area, e.ciudad, e.modalidad, e.contrato,
              e.sueldo, e.descripcion, e.requisitos, e.estado, e.creado_en,
              em.nombre_comercial, em.sector
       FROM empleos e
       JOIN empresas em ON em.id = e.empresa_id
       WHERE e.estado = 'publicado'
       ORDER BY e.creado_en DESC, e.id DESC`
    );
    const empleos = filas.map(textoEmpleo);
    const empresas = [];
    filas.forEach(fila => {
      if (!empresas.some(empresa => empresa.id === String(fila.empresa_id))) {
        empresas.push({
          id: String(fila.empresa_id),
          nombreComercial: fila.nombre_comercial,
          sector: fila.sector
        });
      }
    });
    return res.json({ empleos, empresas });
  } catch (error) {
    console.error('Error al listar empleos:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos consultar las ofertas en este momento.' });
  }
});

router.post('/api/empleos', exigirTipo('empresa'), async (req, res) => {
  const cuerpo = req.body || {};
  const errores = {};
  if (!String(cuerpo.titulo || '').trim()) errores.titulo = 'Este campo es obligatorio.';
  if (!String(cuerpo.area || '').trim()) errores.area = 'Selecciona un área.';
  if (!String(cuerpo.ciudad || '').trim()) errores.ciudad = 'Selecciona una ciudad.';
  if (!String(cuerpo.modalidad || '').trim()) errores.modalidad = 'Selecciona una modalidad.';
  if (!String(cuerpo.contrato || '').trim()) errores.contrato = 'Selecciona un contrato.';
  if (!String(cuerpo.descripcion || '').trim()) errores.descripcion = 'Este campo es obligatorio.';
  if (cuerpo.sueldo !== null && cuerpo.sueldo !== '' && !/^\d+(?:\.\d{1,2})?$/.test(String(cuerpo.sueldo))) {
    errores.sueldo = 'Ingresa un monto válido.';
  }
  if (Object.keys(errores).length) return res.status(422).json({ errores });

  try {
    const empresa = await empresaDeUsuario(req.session.usuario.id);
    if (!empresa) return res.status(403).json({ error: 'No tienes permiso para publicar ofertas.' });
    const sueldo = cuerpo.sueldo === '' || cuerpo.sueldo === null ? null : Number(cuerpo.sueldo);
    const [resultado] = await pool.execute(
      `INSERT INTO empleos
       (empresa_id, titulo, area, ciudad, modalidad, contrato, sueldo, descripcion, requisitos, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'publicado')`,
      [empresa.id, String(cuerpo.titulo).trim(), cuerpo.area, cuerpo.ciudad, cuerpo.modalidad, cuerpo.contrato,
       sueldo, String(cuerpo.descripcion).trim(), String(cuerpo.requisitos || '').trim() || null]
    );
    return res.status(201).json({ id: String(resultado.insertId) });
  } catch (error) {
    console.error('Error al publicar empleo:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos publicar la oferta en este momento.' });
  }
});

async function obtenerOfertaPropia(usuarioId, empleoId) {
  const [filas] = await pool.execute(
    `SELECT e.* FROM empleos e
     JOIN empresas em ON em.id = e.empresa_id
     WHERE e.id = ? AND em.usuario_id = ?`,
    [empleoId, usuarioId]
  );
  return filas[0] || null;
}

router.put('/api/empleos/:id', exigirTipo('empresa'), async (req, res) => {
  try {
    const oferta = await obtenerOfertaPropia(req.session.usuario.id, req.params.id);
    if (!oferta) return res.status(403).json({ error: 'No puedes modificar esta oferta.' });
    const cuerpo = req.body || {};
    const [resultado] = await pool.execute(
      `UPDATE empleos SET titulo=?, area=?, ciudad=?, modalidad=?, contrato=?,
       sueldo=?, descripcion=?, requisitos=? WHERE id=?`,
      [
        String(cuerpo.titulo || oferta.titulo).trim(),
        cuerpo.area || oferta.area,
        cuerpo.ciudad || oferta.ciudad,
        cuerpo.modalidad || oferta.modalidad,
        cuerpo.contrato || oferta.contrato,
        cuerpo.sueldo === '' || cuerpo.sueldo === null ? null : Number(cuerpo.sueldo),
        String(cuerpo.descripcion || oferta.descripcion).trim(),
        String(cuerpo.requisitos || '').trim() || null,
        req.params.id
      ]
    );
    if (!resultado.affectedRows) return res.status(404).json({ error: 'La oferta no existe.' });
    return res.json({ id: String(req.params.id) });
  } catch (error) {
    console.error('Error al editar empleo:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos guardar los cambios.' });
  }
});

router.patch('/api/empleos/:id/estado', exigirTipo('empresa'), async (req, res) => {
  try {
    const oferta = await obtenerOfertaPropia(req.session.usuario.id, req.params.id);
    if (!oferta) return res.status(403).json({ error: 'No puedes modificar esta oferta.' });
    if (!['publicado', 'pausado'].includes(req.body.estado)) {
      return res.status(422).json({ errores: { estado: 'Estado no válido.' } });
    }
    await pool.execute('UPDATE empleos SET estado=? WHERE id=?', [req.body.estado, req.params.id]);
    return res.json({ id: String(req.params.id), estado: req.body.estado });
  } catch (error) {
    console.error('Error al cambiar empleo:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos cambiar el estado.' });
  }
});

router.delete('/api/empleos/:id', exigirTipo('empresa'), async (req, res) => {
  try {
    const oferta = await obtenerOfertaPropia(req.session.usuario.id, req.params.id);
    if (!oferta) return res.status(403).json({ error: 'No puedes eliminar esta oferta.' });
    await pool.execute('DELETE FROM empleos WHERE id=?', [req.params.id]);
    return res.json({ eliminado: true });
  } catch (error) {
    console.error('Error al eliminar empleo:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos eliminar la oferta.' });
  }
});

router.get('/api/empresa/ofertas', exigirTipo('empresa'), async (req, res) => {
  try {
    const [filas] = await pool.query(
      `SELECT e.* FROM empleos e
       JOIN empresas em ON em.id=e.empresa_id
       WHERE em.usuario_id=?
       ORDER BY e.creado_en DESC, e.id DESC`,
      [req.session.usuario.id]
    );
    return res.json({ empleos: filas.map(textoEmpleo) });
  } catch (error) {
    console.error('Error al listar ofertas propias:', error.code || 'SIN_CODIGO');
    return res.status(503).json({ error: 'No pudimos cargar tus ofertas.' });
  }
});

module.exports = router;
