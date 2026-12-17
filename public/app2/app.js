let vistaActual = 'ofertas';
let filtroOferta = '';
let empresaActual = null;
let ofertaEditando = null;

async function iniciarApp2() {
  armarMarco('app2');
  try {
    const respuesta = await fetch('/api/cuenta/sesion', { credentials: 'same-origin' });
    const cuerpo = await respuesta.json();
    if (!cuerpo.sesion) {
      window.location.replace('/cuenta/?destino=' + encodeURIComponent('/app2/'));
      return;
    }
    if (cuerpo.sesion.tipo !== 'empresa') {
      window.location.replace('/app1/');
      return;
    }
  } catch {
    window.location.replace('/cuenta/?destino=' + encodeURIComponent('/app2/'));
    return;
  }

  document.getElementById('app').innerHTML = '<p class="vacio">Cargando panel...</p>';
  await cargarPaginaEmpresa();
}

async function cargarPaginaEmpresa() {
  try {
    empresaActual = await cargarEmpresa();
  } catch (error) {
    document.getElementById('app').innerHTML = Tarjeta('', `<p class="vacio">${esc(error.message)}</p>`);
    return;
  }
  document.getElementById('app').innerHTML = `
    <header class="encabezado fila"><div>
      <p class="etiqueta">Panel de empresa</p>
      <h1>${esc(empresaActual.nombreComercial)}</h1>
      <p>${esc(empresaActual.razonSocial)} · RUC ${esc(empresaActual.ruc)}</p>
    </div><div class="lado">${Boton('Cerrar sesión', 'cerrarSesionEmpresa()', 'secundario')}</div></header>
    <div id="estadisticas" class="estadisticas"></div>
    <div id="pestanas"></div><div id="vista"></div>`;
  aplicarHashEmpresa();
  window.addEventListener('hashchange', aplicarHashEmpresa);
  await mostrarVista(vistaActual, false);
}

function aplicarHashEmpresa() {
  const clave = window.location.hash.replace('#', '');
  if (['ofertas', 'publicar', 'postulantes'].includes(clave)) vistaActual = clave;
}

async function cerrarSesionEmpresa() {
  await fetch('/api/cuenta/salida', { method: 'POST', credentials: 'same-origin' });
  window.location.assign('/');
}

async function mostrarVista(clave, cambiarHash = true) {
  vistaActual = clave;
  if (cambiarHash) window.location.hash = clave;
  document.getElementById('pestanas').innerHTML = Pestanas([
    ['ofertas', 'Mis ofertas'],
    ['publicar', ofertaEditando ? 'Editar oferta' : 'Publicar oferta'],
    ['postulantes', 'Postulantes']
  ], vistaActual, 'mostrarVista');
  await pintarEstadisticas();
  if (clave === 'ofertas') await vistaOfertas();
  if (clave === 'publicar') vistaPublicar();
  if (clave === 'postulantes') await vistaPostulantes();
}

async function pintarEstadisticas() {
  try {
    const ofertas = await cargarOfertasEmpresa();
    const postulantes = await cargarPostulantes();
    const estadistica = (numero, texto) => `<div class="estadistica"><strong>${numero}</strong><span>${texto}</span></div>`;
    document.getElementById('estadisticas').innerHTML =
      estadistica(ofertas.filter(oferta => oferta.estado === 'publicado').length, 'Ofertas publicadas') +
      estadistica(postulantes.length, 'Postulaciones recibidas') +
      estadistica(postulantes.filter(postulante => postulante.estado === 'entrevista').length, 'En entrevista');
  } catch (error) {
    document.getElementById('estadisticas').innerHTML = `<p class="vacio">${esc(error.message)}</p>`;
  }
}

async function vistaOfertas() {
  document.getElementById('vista').innerHTML = '<p class="vacio">Cargando ofertas...</p>';
  try {
    const ofertas = await cargarOfertasEmpresa();
    const postulantes = await cargarPostulantes();
    if (!ofertas.length) {
      document.getElementById('vista').innerHTML = Tarjeta('Mis ofertas', `
        <p>Todavía no has publicado ofertas.</p>${Boton('Publicar mi primera oferta', "mostrarVista('publicar')")}`);
      return;
    }
    document.getElementById('vista').innerHTML = ofertas.map(oferta => {
      const cantidad = postulantes.filter(postulante => String(postulante.empleoId) === String(oferta.id)).length;
      const pausada = oferta.estado === 'pausado';
      return Tarjeta('', `
        <div class="fila"><div>
          <h3 class="titulo-oferta">${esc(oferta.titulo)}</h3>
          <p class="datos-oferta">${esc(oferta.ciudad)} · ${esc(oferta.modalidad)} · ${esc(oferta.contrato)}</p>
          <p class="sueldo">${soles(oferta.sueldo)}</p>
          <p class="fecha">${hace(oferta.fecha)} · ${cantidad} postulantes</p>
        </div><div class="lado">${Insignia(oferta.estado)}
          <div class="acciones">
            ${Boton('Editar', `editarOfertaVista('${esc(oferta.id)}')`, 'secundario')}
            ${Boton(pausada ? 'Reactivar' : 'Pausar', `cambiarEstadoOfertaEmpresa('${esc(oferta.id)}','${pausada ? 'publicado' : 'pausado'}')`, 'secundario')}
            ${Boton('Eliminar', `eliminarOfertaEmpresa('${esc(oferta.id)}','${esc(oferta.titulo)}')`, 'peligro')}
          </div>
        </div></div>
      `);
    }).join('');
  } catch (error) {
    document.getElementById('vista').innerHTML = Tarjeta('', `<p class="vacio">${esc(error.message)}</p>`);
  }
}

async function editarOfertaVista(id) {
  const oferta = datos.empleos.find(x => String(x.id) === String(id));
  if (!oferta) return;
  ofertaEditando = oferta;
  await mostrarVista('publicar');
}

function vistaPublicar() {
  const oferta = ofertaEditando;
  document.getElementById('vista').innerHTML = Tarjeta(oferta ? 'Editar oferta laboral' : 'Nueva oferta laboral', `
    <div class="rejilla">
      ${Campo('titulo', 'Título del puesto', 'text', { maxlength: 100, valor: oferta ? oferta.titulo : '', placeholder: 'Ej. Asesor(a) de ventas' })}
      ${Selector('area', 'Área', AREAS, { todas: 'Selecciona un área', valor: oferta ? oferta.area : '' })}
      ${Selector('ciudad', 'Ciudad', CIUDADES, { todas: 'Selecciona una ciudad', valor: oferta ? oferta.ciudad : empresaActual.ciudad })}
      ${Selector('modalidad', 'Modalidad', MODALIDADES, { todas: 'Selecciona una modalidad', valor: oferta ? oferta.modalidad : '' })}
      ${Selector('contrato', 'Tipo de contrato', CONTRATOS, { todas: 'Selecciona un contrato', valor: oferta ? oferta.contrato : '' })}
      ${Campo('sueldo', 'Sueldo mensual (S/)', 'number', { opcional: true, valor: oferta && oferta.sueldo != null ? oferta.sueldo : '' })}
    </div>
    ${Campo('descripcion', 'Descripción del puesto', 'textarea', { maxlength: 1000, valor: oferta ? oferta.descripcion : '' })}
    ${Campo('requisitos', 'Requisitos', 'textarea', { opcional: true, maxlength: 600, valor: oferta ? oferta.requisitos : '' })}
    <div class="acciones">
      ${Boton(oferta ? 'Guardar cambios' : 'Publicar oferta', 'guardarOfertaEmpresa()')}
      ${oferta ? Boton('Cancelar', 'cancelarEdicionOferta()', 'secundario') : Boton('Limpiar', 'vistaPublicar()', 'secundario')}
    </div>
  `);
}

async function guardarOfertaEmpresa() {
  ['titulo','area','ciudad','modalidad','contrato','sueldo','descripcion','requisitos'].forEach(id => mostrarError(id, ''));
  const cuerpo = {
    titulo: valor('titulo'),
    area: valor('area'),
    ciudad: valor('ciudad'),
    modalidad: valor('modalidad'),
    contrato: valor('contrato'),
    sueldo: valor('sueldo'),
    descripcion: valor('descripcion'),
    requisitos: valor('requisitos')
  };
  try {
    if (ofertaEditando) {
      await editarOferta(ofertaEditando.id, cuerpo);
      avisar('Oferta editada.');
      ofertaEditando = null;
    } else {
      await publicarOferta(cuerpo);
      avisar('Oferta publicada.');
    }
    await mostrarVista('ofertas');
  } catch (error) {
    if (error.errores) {
      Object.entries(error.errores).forEach(([id, mensaje]) => mostrarError(id, mensaje));
    } else avisar(error.message);
  }
}

async function cancelarEdicionOferta() {
  ofertaEditando = null;
  await mostrarVista('ofertas');
}

async function cambiarEstadoOfertaEmpresa(id, estado) {
  try {
    await cambiarEstadoOferta(id, estado);
    avisar(estado === 'publicado' ? 'Oferta reactivada.' : 'Oferta pausada.');
    await mostrarVista('ofertas');
  } catch (error) {
    avisar(error.message);
  }
}

async function eliminarOfertaEmpresa(id, titulo) {
  if (!confirm(`¿Eliminar "${titulo}"? También se borrarán sus postulaciones.`)) return;
  try {
    await eliminarOfertaApi(id);
    avisar('Oferta eliminada.');
    await mostrarVista('ofertas');
  } catch (error) {
    avisar(error.message);
  }
}

async function vistaPostulantes() {
  document.getElementById('vista').innerHTML = '<p class="vacio">Cargando postulantes...</p>';
  try {
    const lista = await cargarPostulantes();
    if (!lista.length) {
      document.getElementById('vista').innerHTML = Tarjeta('Postulantes', '<p>Todavía no has recibido postulaciones.</p>');
      return;
    }
    const ofertas = await cargarOfertasEmpresa();
    const opciones = [['', 'Todas las ofertas'], ...ofertas.map(oferta => [oferta.id, oferta.titulo])];
    const filtrada = filtroOferta ? lista.filter(p => String(p.empleoId) === String(filtroOferta)) : lista;
    document.getElementById('vista').innerHTML = `
      ${Tarjeta('', Selector('filtroOferta', 'Filtrar por oferta', opciones, { todas: '', valor: filtroOferta, alCambiar: 'filtrarPostulantes()' }))}
      <p class="contador">${filtrada.length} postulantes</p>
      ${filtrada.map(p => Tarjeta('', `
        <div class="fila"><div>
          <h3 class="titulo-oferta">${esc(p.nombres)}</h3>
          <p class="empresa">${esc(p.titular || 'Postulante')} · ${esc(p.ciudad || '')}</p>
          ${p.presentacion ? `<p class="resumen">${esc(p.presentacion)}</p>` : ''}
          ${p.mensaje ? `<p class="resumen">Mensaje: ${esc(p.mensaje)}</p>` : ''}
          <p class="fecha">Postuló a ${esc(p.titulo)} · ${hace(p.fecha).toLowerCase()}</p>
        </div><div class="lado">${Insignia(p.estado)}</div></div>
        <div class="acciones fila-estado">
          ${Selector(`estado-${p.id}`, 'Cambiar estado', ESTADOS_POSTULACION, { valor: p.estado })}
          ${Boton('Actualizar', `actualizarEstado('${esc(p.id)}')`)}
        </div>
      `)).join('')}`;
  } catch (error) {
    document.getElementById('vista').innerHTML = Tarjeta('', `<p class="vacio">${esc(error.message)}</p>`);
  }
}

function filtrarPostulantes() {
  filtroOferta = valor('filtroOferta');
  vistaPostulantes();
}

async function actualizarEstado(id) {
  const estado = valor(`estado-${id}`);
  try {
    await actualizarEstadoPostulacion(id, estado);
    avisar('Estado actualizado.');
    await mostrarVista('postulantes');
  } catch (error) {
    avisar(error.message);
  }
}

iniciarApp2();
