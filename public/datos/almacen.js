const CIUDADES = ['Lima', 'Trujillo', 'Arequipa', 'Chiclayo', 'Piura', 'Cusco', 'Huancayo', 'Ica'];
const MODALIDADES = ['Presencial', 'Híbrido', 'Remoto'];
const CONTRATOS = ['Tiempo completo', 'Medio tiempo', 'Temporal', 'Prácticas'];
const AREAS = ['Operaciones', 'Ventas', 'Tecnología', 'Administración', 'Salud', 'Atención al cliente'];
const SECTORES = ['Comercio y retail', 'Tecnología', 'Servicios de limpieza', 'Agroindustria', 'Salud', 'Educación', 'Otro'];

const datos = {
  empresas: [],
  empleos: [],
  postulaciones: [],
  guardados: [],
  perfil: null,
  empresaActual: null
};

async function api(ruta, opciones = {}) {
  let respuesta;
  try {
    respuesta = await fetch(ruta, {
      ...opciones,
      credentials: 'same-origin',
      headers: {
        ...(opciones.body ? { 'Content-Type': 'application/json' } : {}),
        ...(opciones.headers || {})
      }
    });
  } catch {
    throw new Error('No hay conexión con el servidor.');
  }

  let contenido;
  try {
    contenido = await respuesta.json();
  } catch {
    throw new Error('El servidor respondió con un formato no válido.');
  }
  if (!respuesta.ok) {
    const error = new Error(contenido.error || 'Revisa los datos ingresados.');
    error.estado = respuesta.status;
    error.errores = contenido.errores || null;
    throw error;
  }
  return contenido;
}

async function cargarEmpleos() {
  const respuesta = await api('/api/empleos');
  datos.empleos = respuesta.empleos;
  datos.empresas = respuesta.empresas;
  return datos.empleos;
}

function buscarEmpresa(id) {
  return datos.empresas.find(empresa => String(empresa.id) === String(id));
}

function buscarEmpleo(id) {
  return datos.empleos.find(empleo => String(empleo.id) === String(id));
}

async function cargarPostulaciones() {
  const respuesta = await api('/api/postulaciones');
  datos.postulaciones = respuesta.postulaciones;
  return datos.postulaciones;
}

async function postularOferta(empleoId, mensaje) {
  return api('/api/postulaciones', {
    method: 'POST',
    body: JSON.stringify({ empleoId: String(empleoId), mensaje })
  });
}

async function cargarGuardados() {
  const respuesta = await api('/api/guardados');
  datos.guardados = respuesta.empleos;
  return datos.guardados;
}

async function guardarOferta(empleoId) {
  return api(`/api/guardados/${encodeURIComponent(empleoId)}`, { method: 'PUT' });
}

async function quitarOfertaGuardada(empleoId) {
  return api(`/api/guardados/${encodeURIComponent(empleoId)}`, { method: 'DELETE' });
}

async function cargarEmpresa() {
  const respuesta = await api('/api/empresa');
  datos.empresaActual = respuesta.empresa;
  return datos.empresaActual;
}

async function cargarOfertasEmpresa() {
  const respuesta = await api('/api/empresa/ofertas');
  datos.empleos = respuesta.empleos;
  return datos.empleos;
}

async function publicarOferta(cuerpo) {
  return api('/api/empleos', {
    method: 'POST',
    body: JSON.stringify(cuerpo)
  });
}

async function editarOferta(id, cuerpo) {
  return api(`/api/empleos/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(cuerpo)
  });
}

async function cambiarEstadoOferta(id, estado) {
  return api(`/api/empleos/${encodeURIComponent(id)}/estado`, {
    method: 'PATCH',
    body: JSON.stringify({ estado })
  });
}

async function eliminarOfertaApi(id) {
  return api(`/api/empleos/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

async function cargarPostulantes() {
  const respuesta = await api('/api/empresa/postulantes');
  return respuesta.postulantes;
}

async function actualizarEstadoPostulacion(id, estado) {
  return api(`/api/postulaciones/${encodeURIComponent(id)}/estado`, {
    method: 'PUT',
    body: JSON.stringify({ estado })
  });
}

async function cargarPerfil() {
  const respuesta = await api('/api/perfil');
  datos.perfil = respuesta.perfil;
  return datos.perfil;
}

async function guardarPerfil(cuerpo) {
  return api('/api/perfil', {
    method: 'PUT',
    body: JSON.stringify(cuerpo)
  });
}

async function guardarEmpresa(cuerpo) {
  return api('/api/empresa', {
    method: 'PUT',
    body: JSON.stringify(cuerpo)
  });
}

async function subirFoto(archivo) {
  const form = new FormData();
  form.append('archivo', archivo);
  const respuesta = await fetch('/api/perfil/foto', { method: 'PUT', credentials: 'same-origin', body: form });
  const contenido = await respuesta.json();
  if (!respuesta.ok) throw new Error(contenido.error || Object.values(contenido.errores || {})[0] || 'No pudimos subir la foto.');
  return contenido;
}

async function subirCv(archivo) {
  const form = new FormData();
  form.append('archivo', archivo);
  const respuesta = await fetch('/api/perfil/cv', { method: 'PUT', credentials: 'same-origin', body: form });
  const contenido = await respuesta.json();
  if (!respuesta.ok) throw new Error(contenido.error || Object.values(contenido.errores || {})[0] || 'No pudimos subir el CV.');
  return contenido;
}

async function subirLogo(archivo) {
  const form = new FormData();
  form.append('archivo', archivo);
  const respuesta = await fetch('/api/empresa/logo', { method: 'PUT', credentials: 'same-origin', body: form });
  const contenido = await respuesta.json();
  if (!respuesta.ok) throw new Error(contenido.error || Object.values(contenido.errores || {})[0] || 'No pudimos subir el logo.');
  return contenido;
}

async function crearExperiencia(cuerpo) {
  return api('/api/perfil/experiencias', { method: 'POST', body: JSON.stringify(cuerpo) });
}

async function eliminarExperiencia(id) {
  return api(`/api/perfil/experiencias/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

async function crearFormacion(cuerpo) {
  return api('/api/perfil/formaciones', { method: 'POST', body: JSON.stringify(cuerpo) });
}

async function eliminarFormacion(id) {
  return api(`/api/perfil/formaciones/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

async function crearHabilidad(nombre) {
  return api('/api/perfil/habilidades', {
    method: 'POST',
    body: JSON.stringify({ nombre })
  });
}

async function eliminarHabilidad(id) {
  return api(`/api/perfil/habilidades/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
