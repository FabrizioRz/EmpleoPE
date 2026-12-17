// App 2: portal de empresa (registrarse, publicar ofertas y gestionar postulantes).

const camposEmpresa = ['razonSocial', 'nombreComercial', 'ruc', 'sector', 'ciudad', 'correo'];
const camposOferta = ['titulo', 'area', 'ciudad', 'modalidad', 'contrato', 'sueldo', 'descripcion', 'requisitos'];

let vistaActual = 'ofertas';
let filtroOferta = '';   // id de la oferta por la que se filtran los postulantes ('' = todas)

// ---------- Estructura de la app ----------

function pantallaEmpresa() {
  armarMarco('app2');
  if (empresaActual()) {
    pantallaPanel();
  } else {
    pantallaIngreso();
  }
}

function empresaActual() {
  return datos.empresaActual ? buscarEmpresa(datos.empresaActual) : null;
}

// ---------- Ingreso y registro ----------

function pantallaIngreso() {
  document.getElementById('app').innerHTML = `
    <header class="encabezado">
      <p class="etiqueta">Empresas</p>
      <h1>Publica ofertas y encuentra talento</h1>
      <p>Registra tu empresa para publicar vacantes y gestionar a los postulantes.</p>
    </header>
    <div class="rejilla">
      ${Tarjeta('Ya registré mi empresa', `
        <p>Ingresa con el RUC de tu empresa. No necesitas contraseña: es una demostración.</p>
        ${Campo('rucIngreso', 'RUC (11 dígitos)', 'text', { maxlength: 11, pattern: '[0-9]{11}', inputmode: 'numeric' })}
        <div class="acciones">
          ${Boton('Ingresar', 'ingresarEmpresa()')}
          ${Boton('Usar empresa de demostración', 'ingresarDemostracion()', 'secundario')}
        </div>
      `)}
      ${Tarjeta('Registrar mi empresa', `
        ${Campo('razonSocial', 'Razón social')}
        ${Campo('nombreComercial', 'Nombre comercial')}
        ${Campo('ruc', 'RUC (11 dígitos)', 'text', { maxlength: 11, pattern: '[0-9]{11}', inputmode: 'numeric' })}
        ${Selector('sector', 'Sector', SECTORES, { todas: 'Selecciona un sector' })}
        ${Selector('ciudad', 'Ciudad', CIUDADES, { todas: 'Selecciona una ciudad' })}
        ${Campo('correo', 'Correo de contacto', 'email')}
        <div class="acciones">${Boton('Registrar empresa', 'registrarEmpresa()')}</div>
      `)}
    </div>
  `;
}

function ingresarEmpresa() {
  mostrarError('rucIngreso', '');
  const ruc = valor('rucIngreso');
  if (!/^\d{11}$/.test(ruc)) {
    mostrarError('rucIngreso', 'El RUC debe tener exactamente 11 dígitos.');
    return;
  }
  const empresa = datos.empresas.find(e => e.ruc === ruc);
  if (!empresa) {
    mostrarError('rucIngreso', 'No hay una empresa registrada con ese RUC.');
    return;
  }
  entrarComo(empresa.id);
}

function ingresarDemostracion() {
  entrarComo('e1');
}

function entrarComo(idEmpresa) {
  datos.empresaActual = idEmpresa;
  guardarDatos();
  vistaActual = 'ofertas';
  filtroOferta = '';
  pantallaEmpresa();
}

function registrarEmpresa() {
  camposEmpresa.forEach(id => mostrarError(id, ''));
  let hayErrores = false;
  const fallo = (id, mensaje) => { mostrarError(id, mensaje); hayErrores = true; };

  const razonSocial = valor('razonSocial');
  if (!razonSocial) fallo('razonSocial', 'Este campo es obligatorio.');

  const nombreComercial = valor('nombreComercial');
  if (!nombreComercial) fallo('nombreComercial', 'Este campo es obligatorio.');

  const ruc = valor('ruc');
  if (!ruc) fallo('ruc', 'Este campo es obligatorio.');
  else if (!/^\d{11}$/.test(ruc)) fallo('ruc', 'El RUC debe tener exactamente 11 dígitos.');
  else if (datos.empresas.some(e => e.ruc === ruc)) fallo('ruc', 'Ya existe una empresa con ese RUC.');

  const sector = valor('sector');
  if (!sector) fallo('sector', 'Selecciona un sector.');

  const ciudad = valor('ciudad');
  if (!ciudad) fallo('ciudad', 'Selecciona una ciudad.');

  const correo = valor('correo');
  if (!correo) fallo('correo', 'Este campo es obligatorio.');
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) fallo('correo', 'Ingresa un correo válido.');

  if (hayErrores) return;

  const empresa = { id: nuevoId('e'), razonSocial, nombreComercial, ruc, sector, ciudad, correo };
  datos.empresas.push(empresa);
  guardarDatos();
  avisar('Empresa registrada.');
  entrarComo(empresa.id);
}

function salirEmpresa() {
  datos.empresaActual = null;
  guardarDatos();
  pantallaEmpresa();
}

// ---------- Panel de la empresa ----------

function pantallaPanel() {
  const empresa = empresaActual();
  document.getElementById('app').innerHTML = `
    <header class="encabezado fila">
      <div>
        <p class="etiqueta">Panel de empresa</p>
        <h1>${esc(empresa.nombreComercial)}</h1>
        <p>${esc(empresa.razonSocial)} · RUC ${esc(empresa.ruc)}</p>
      </div>
      <div class="lado">${Boton('Cerrar sesión', 'salirEmpresa()', 'secundario')}</div>
    </header>
    <div id="estadisticas" class="estadisticas"></div>
    <div id="pestanas"></div>
    <div id="vista"></div>
  `;
  mostrarVista(vistaActual);
}

function ofertasDeEmpresa() {
  return datos.empleos
    .filter(e => e.empresaId === datos.empresaActual)
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
}

function postulacionesDeEmpresa() {
  const ids = ofertasDeEmpresa().map(e => e.id);
  return datos.postulaciones
    .filter(p => ids.includes(p.empleoId))
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
}

function pintarEstadisticas() {
  const ofertas = ofertasDeEmpresa();
  const postulaciones = postulacionesDeEmpresa();
  const dato = (numero, texto) => `<div class="estadistica"><strong>${numero}</strong><span>${texto}</span></div>`;
  document.getElementById('estadisticas').innerHTML =
    dato(ofertas.filter(e => e.estado === 'publicado').length, 'Ofertas publicadas') +
    dato(postulaciones.length, 'Postulaciones recibidas') +
    dato(postulaciones.filter(p => p.estado === 'entrevista').length, 'En entrevista');
}

function mostrarVista(clave) {
  vistaActual = clave;
  pintarEstadisticas();
  document.getElementById('pestanas').innerHTML = Pestanas([
    ['ofertas', 'Mis ofertas'],
    ['publicar', 'Publicar oferta'],
    ['postulantes', 'Postulantes']
  ], vistaActual, 'mostrarVista');

  if (clave === 'ofertas') vistaOfertas();
  if (clave === 'publicar') vistaPublicar();
  if (clave === 'postulantes') vistaPostulantes();
}

// ---------- Vista: mis ofertas ----------

function vistaOfertas() {
  const ofertas = ofertasDeEmpresa();
  const vista = document.getElementById('vista');
  if (!ofertas.length) {
    vista.innerHTML = Tarjeta('Mis ofertas', `
      <p>Todavía no has publicado ofertas.</p>
      ${Boton('Publicar mi primera oferta', "mostrarVista('publicar')")}`);
    return;
  }

  vista.innerHTML = ofertas.map(oferta => {
    const cantidad = datos.postulaciones.filter(p => p.empleoId === oferta.id).length;
    const pausada = oferta.estado === 'pausado';
    return Tarjeta('', `
      <div class="fila">
        <div>
          <h3 class="titulo-oferta">${esc(oferta.titulo)}</h3>
          <p class="datos-oferta">📍 ${esc(oferta.ciudad)} · ${esc(oferta.modalidad)} · ${esc(oferta.contrato)}</p>
          <p class="sueldo">${soles(oferta.sueldo)}</p>
          <p class="fecha">${hace(oferta.fecha)} · ${cantidad} ${cantidad === 1 ? 'postulante' : 'postulantes'}</p>
        </div>
        <div class="lado">
          ${Insignia(oferta.estado)}
          <div class="acciones">
            ${Boton(pausada ? 'Reactivar' : 'Pausar', `cambiarEstadoOferta('${oferta.id}')`, 'secundario')}
            ${Boton('Eliminar', `eliminarOferta('${oferta.id}')`, 'peligro')}
          </div>
        </div>
      </div>`);
  }).join('');
}

function cambiarEstadoOferta(id) {
  const oferta = buscarEmpleo(id);
  if (!oferta || oferta.empresaId !== datos.empresaActual) return;
  oferta.estado = oferta.estado === 'publicado' ? 'pausado' : 'publicado';
  guardarDatos();
  avisar(oferta.estado === 'publicado' ? 'Oferta reactivada.' : 'Oferta pausada: ya no aparece en las búsquedas.');
  mostrarVista('ofertas');
}

function eliminarOferta(id) {
  const oferta = buscarEmpleo(id);
  if (!oferta || oferta.empresaId !== datos.empresaActual) return;
  if (!confirm(`¿Eliminar "${oferta.titulo}"? También se borrarán sus postulaciones.`)) return;
  datos.empleos = datos.empleos.filter(e => e.id !== id);
  datos.postulaciones = datos.postulaciones.filter(p => p.empleoId !== id);
  if (filtroOferta === id) filtroOferta = '';
  guardarDatos();
  avisar('Oferta eliminada.');
  mostrarVista('ofertas');
}

// ---------- Vista: publicar oferta ----------

function vistaPublicar() {
  const empresa = empresaActual();
  document.getElementById('vista').innerHTML = Tarjeta('Nueva oferta laboral', `
    <div class="rejilla">
      ${Campo('titulo', 'Título del puesto', 'text', { maxlength: 100, placeholder: 'Ej. Asesor(a) de ventas' })}
      ${Selector('area', 'Área', AREAS, { todas: 'Selecciona un área' })}
      ${Selector('ciudad', 'Ciudad', CIUDADES, { valor: empresa.ciudad, todas: 'Selecciona una ciudad' })}
      ${Selector('modalidad', 'Modalidad', MODALIDADES, { todas: 'Selecciona una modalidad' })}
      ${Selector('contrato', 'Tipo de contrato', CONTRATOS, { todas: 'Selecciona un contrato' })}
      ${Campo('sueldo', 'Sueldo mensual (S/)', 'number', { opcional: true })}
    </div>
    ${Campo('descripcion', 'Descripción del puesto', 'textarea', { maxlength: 1000, placeholder: 'Funciones, horario, beneficios…' })}
    ${Campo('requisitos', 'Requisitos', 'textarea', { opcional: true, maxlength: 600 })}
    <div class="acciones">
      ${Boton('Publicar oferta', 'publicarOferta()')}
      ${Boton('Limpiar', 'limpiarOferta()', 'secundario')}
    </div>
  `);
}

function publicarOferta() {
  camposOferta.forEach(id => mostrarError(id, ''));
  let hayErrores = false;
  const fallo = (id, mensaje) => { mostrarError(id, mensaje); hayErrores = true; };

  const titulo = valor('titulo');
  if (!titulo) fallo('titulo', 'Este campo es obligatorio.');
  else if (titulo.length < 5) fallo('titulo', 'Escribe un título de al menos 5 caracteres.');

  const area = valor('area');
  if (!area) fallo('area', 'Selecciona un área.');
  const ciudad = valor('ciudad');
  if (!ciudad) fallo('ciudad', 'Selecciona una ciudad.');
  const modalidad = valor('modalidad');
  if (!modalidad) fallo('modalidad', 'Selecciona una modalidad.');
  const contrato = valor('contrato');
  if (!contrato) fallo('contrato', 'Selecciona un tipo de contrato.');

  const sueldo = leerMonto('sueldo', 'sueldo mensual', false);
  if (sueldo === null) hayErrores = true;

  const descripcion = valor('descripcion');
  if (!descripcion) fallo('descripcion', 'Este campo es obligatorio.');
  else if (descripcion.length < 20) fallo('descripcion', 'Describe el puesto con al menos 20 caracteres.');

  if (hayErrores) return;

  datos.empleos.push({
    id: nuevoId('j'),
    empresaId: datos.empresaActual,
    titulo, area, ciudad, modalidad, contrato, sueldo,
    descripcion,
    requisitos: valor('requisitos'),
    fecha: new Date().toISOString(),
    estado: 'publicado'
  });
  guardarDatos();
  avisar('¡Oferta publicada! Ya aparece en las búsquedas.');
  mostrarVista('ofertas');
}

function limpiarOferta() {
  vistaPublicar();
}

// ---------- Vista: postulantes ----------

function vistaPostulantes() {
  const ofertas = ofertasDeEmpresa();
  const todas = postulacionesDeEmpresa();
  const lista = filtroOferta ? todas.filter(p => p.empleoId === filtroOferta) : todas;
  const vista = document.getElementById('vista');

  if (!todas.length) {
    vista.innerHTML = Tarjeta('Postulantes', '<p>Todavía no has recibido postulaciones.</p>');
    return;
  }

  const tarjetas = lista.map(p => {
    const oferta = buscarEmpleo(p.empleoId);
    const c = p.postulante;
    return Tarjeta('', `
      <div class="fila">
        <div>
          <h3 class="titulo-oferta">${esc(c.nombres)}</h3>
          <p class="empresa">${esc(c.titular)} · 📍 ${esc(c.ciudad)}</p>
          <p class="datos-oferta">${esc(p.correo)} · ${esc(c.telefono)}</p>
          ${c.habilidades ? `<p class="resumen">Habilidades: ${esc(c.habilidades)}</p>` : ''}
          <p class="fecha">Postuló a <strong>${esc(oferta.titulo)}</strong> · ${hace(p.fecha).toLowerCase()}</p>
          ${p.mensaje ? `<p class="resumen">“${esc(p.mensaje)}”</p>` : ''}
        </div>
        <div class="lado">${Insignia(p.estado)}</div>
      </div>
      <div class="acciones fila-estado">
        ${Selector(`estado-${p.id}`, 'Cambiar estado', ESTADOS_POSTULACION, { valor: p.estado })}
        ${Boton('Actualizar', `actualizarEstado('${p.id}')`)}
      </div>`);
  }).join('');

  vista.innerHTML = `
    ${Tarjeta('', Selector('filtroOferta', 'Filtrar por oferta',
      ofertas.map(o => [o.id, o.titulo]), { todas: 'Todas las ofertas', valor: filtroOferta, alCambiar: 'filtrarPostulantes()' }))}
    <p class="contador">${lista.length} ${lista.length === 1 ? 'postulante' : 'postulantes'}</p>
    ${tarjetas || Tarjeta('', '<p class="vacio">Esta oferta aún no tiene postulantes.</p>')}
  `;
}

function filtrarPostulantes() {
  filtroOferta = valor('filtroOferta');
  vistaPostulantes();
}

function actualizarEstado(idPostulacion) {
  const postulacion = datos.postulaciones.find(p => p.id === idPostulacion);
  const oferta = postulacion && buscarEmpleo(postulacion.empleoId);
  if (!oferta || oferta.empresaId !== datos.empresaActual) return;

  const estado = valor(`estado-${idPostulacion}`);
  if (!ESTADOS_POSTULACION.some(([clave]) => clave === estado)) return;

  postulacion.estado = estado;
  guardarDatos();
  avisar('Estado actualizado. El postulante lo verá en su panel.');
  mostrarVista('postulantes');
}

// ---------- Arranque ----------

async function iniciarApp2() {
  try {
    const respuesta = await fetch('/api/cuenta/sesion', { credentials: 'same-origin' });
    if (!respuesta.ok) throw new Error();
    const datosSesion = await respuesta.json();
    if (!datosSesion.sesion) {
      window.location.replace('/cuenta/?destino=' + encodeURIComponent('/app2/'));
      return;
    }
    if (datosSesion.sesion.tipo !== 'empresa') {
      window.location.replace('/app1/');
      return;
    }
  } catch {
    window.location.replace('/cuenta/?destino=' + encodeURIComponent('/app2/'));
    return;
  }
  pantallaEmpresa();
}

iniciarApp2();
