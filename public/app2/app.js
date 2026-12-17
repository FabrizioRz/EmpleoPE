let vistaActual = 'ofertas';
let renderVersion = 0;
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
      <h1 id="titulo-vista">Mis ofertas</h1>
      <p>${esc(empresaActual.nombreComercial)} · ${esc(empresaActual.razonSocial)} · RUC ${esc(empresaActual.ruc)}</p>
    </div><div class="lado">${Boton('Cerrar sesión', 'cerrarSesionEmpresa()', 'secundario')}</div></header>
    <div id="estadisticas" class="estadisticas"></div>
    <div id="vista"></div>`;
  window.addEventListener('hashchange', aplicarHashEmpresa);
  await aplicarHashEmpresa();
}

async function aplicarHashEmpresa() {
  const version = ++renderVersion;
  const clave = window.location.hash.slice(1);
  const vistas = ['ofertas', 'publicar', 'postulantes', 'perfil'];
  vistaActual = vistas.includes(clave) ? clave : 'ofertas';
  const titulo = ({
    ofertas: 'Mis ofertas',
    publicar: 'Publicar oferta',
    postulantes: 'Postulantes',
    perfil: 'Perfil de empresa'
  })[vistaActual];
  document.getElementById('titulo-vista').textContent = titulo;
  document.title = `EmpleoPE | ${titulo}`;
  marcarNavegacionActiva(vistaActual);
  const estadisticas = pintarEstadisticas(version);
  if (version !== renderVersion) return;
  if (vistaActual === 'ofertas') await vistaOfertas(version);
  if (vistaActual === 'publicar') vistaPublicar();
  if (vistaActual === 'postulantes') await vistaPostulantes(version);
  if (vistaActual === 'perfil') await vistaPerfilEmpresa(version);
  await estadisticas;
}

async function cerrarSesionEmpresa() {
  await fetch('/api/cuenta/salida', { method: 'POST', credentials: 'same-origin' });
  window.location.assign('/');
}

async function mostrarVista(clave) {
  if (window.location.hash === `#${clave}`) {
    await aplicarHashEmpresa();
    return;
  }
  window.location.hash = clave;
}

async function pintarEstadisticas(version = renderVersion) {
  try {
    const ofertas = await cargarOfertasEmpresa();
    const postulantes = await cargarPostulantes();
    if (version !== renderVersion) return;
    const estadistica = (numero, texto) => `<div class="estadistica"><strong>${numero}</strong><span>${texto}</span></div>`;
    document.getElementById('estadisticas').innerHTML =
      estadistica(ofertas.filter(oferta => oferta.estado === 'publicado').length, 'Ofertas publicadas') +
      estadistica(postulantes.length, 'Postulaciones recibidas') +
      estadistica(postulantes.filter(postulante => postulante.estado === 'entrevista').length, 'En entrevista');
  } catch (error) {
    if (version !== renderVersion) return;
    document.getElementById('estadisticas').innerHTML = `<p class="vacio">${esc(error.message)}</p>`;
  }
}

async function vistaOfertas(version = renderVersion) {
  document.getElementById('vista').innerHTML = '<p class="vacio">Cargando ofertas...</p>';
  try {
    const ofertas = await cargarOfertasEmpresa();
    const postulantes = await cargarPostulantes();
    if (version !== renderVersion) return;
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
    if (version !== renderVersion) return;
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

async function vistaPostulantes(version = renderVersion) {
  if (vistaActual !== 'postulantes') return;
  document.getElementById('vista').innerHTML = '<p class="vacio">Cargando postulantes...</p>';
  try {
    const lista = await cargarPostulantes();
    if (version !== renderVersion) return;
    if (!lista.length) {
      document.getElementById('vista').innerHTML = Tarjeta('Postulantes', '<p>Todavía no has recibido postulaciones.</p>');
      return;
    }
    const ofertas = await cargarOfertasEmpresa();
    if (version !== renderVersion) return;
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
          ${p.experiencias && p.experiencias.length ? `<p class="resumen"><strong>Experiencia:</strong> ${esc(p.experiencias.map(x => `${x.puesto} en ${x.empresa}`).join(', '))}</p>` : ''}
          ${p.formaciones && p.formaciones.length ? `<p class="resumen"><strong>Formación:</strong> ${esc(p.formaciones.map(x => x.titulo).join(', '))}</p>` : ''}
          ${p.habilidades && p.habilidades.length ? `<p class="resumen"><strong>Habilidades:</strong> ${esc(p.habilidades.join(', '))}</p>` : ''}
          ${p.mensaje ? `<p class="resumen">Mensaje: ${esc(p.mensaje)}</p>` : ''}
          <p class="fecha">Postuló a ${esc(p.titulo)} · ${hace(p.fecha).toLowerCase()}</p>
          <div class="acciones">
            <a class="boton secundario" href="/api/archivos/cv/${esc(p.postulanteId)}" target="_blank">Ver CV</a>
          </div>
        </div><div class="lado">${Insignia(p.estado)}</div></div>
        <div class="acciones fila-estado">
          ${Selector(`estado-${p.id}`, 'Cambiar estado', ESTADOS_POSTULACION, { valor: p.estado })}
          ${Boton('Actualizar', `actualizarEstado('${esc(p.id)}')`)}
        </div>
      `)).join('')}`;
  } catch (error) {
    if (version !== renderVersion) return;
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

async function vistaPerfilEmpresa(version = renderVersion) {
  if (vistaActual !== 'perfil') return;
  document.getElementById('vista').innerHTML = '<p class="vacio">Cargando perfil de empresa...</p>';
  try {
    empresaActual = await cargarEmpresa();
    if (version !== renderVersion) return;
    document.getElementById('vista').innerHTML = Tarjeta('Datos de la empresa', `
      ${empresaActual.logoRuta ? `<img class="logo" src="/api/archivos/logo/${empresaActual.id}" alt="Logo de ${esc(empresaActual.nombreComercial)}">` : '<p class="vacio">Sin logo.</p>'}
      <label class="campo">Logo (JPG, PNG o WebP)<input id="logoArchivo" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"></label>
      <small class="error" id="error-logoArchivo"></small>
      ${Boton('Subir logo', 'subirLogoEmpresa()')}
      <div class="rejilla">
        ${Campo('empresaRazon', 'Razón social', 'text', { valor: empresaActual.razonSocial })}
        ${Campo('empresaNombre', 'Nombre comercial', 'text', { valor: empresaActual.nombreComercial })}
        ${Selector('empresaSector', 'Sector', SECTORES, { todas: 'Selecciona un sector', valor: empresaActual.sector })}
        ${Selector('empresaCiudad', 'Ciudad', CIUDADES, { todas: 'Selecciona una ciudad', valor: empresaActual.ciudad })}
        ${Campo('empresaCorreo', 'Correo de contacto', 'email', { valor: empresaActual.correo || '' })}
        ${Campo('empresaTelefono', 'Teléfono', 'text', { opcional: true, valor: empresaActual.telefono || '' })}
        ${Campo('empresaSitio', 'Sitio web', 'text', { opcional: true, valor: empresaActual.sitioWeb || '' })}
      </div>
      ${Campo('empresaDescripcion', 'Descripción', 'textarea', { opcional: true, valor: empresaActual.descripcion || '' })}
      ${Boton('Guardar datos', 'guardarPerfilEmpresa()')}
    `);
  } catch (error) {
    if (version !== renderVersion) return;
    document.getElementById('vista').innerHTML = Tarjeta('', `<p class="vacio">${esc(error.message)}</p>`);
  }
}

async function guardarPerfilEmpresa() {
  try {
    await guardarEmpresa({
      razonSocial: valor('empresaRazon'),
      nombreComercial: valor('empresaNombre'),
      sector: valor('empresaSector'),
      ciudad: valor('empresaCiudad'),
      correo: valor('empresaCorreo'),
      telefono: valor('empresaTelefono'),
      sitioWeb: valor('empresaSitio'),
      descripcion: valor('empresaDescripcion')
    });
    avisar('Datos de empresa guardados.');
    await vistaPerfilEmpresa();
  } catch (error) {
    if (error.errores) Object.entries(error.errores).forEach(([id, mensaje]) => mostrarError(id, mensaje));
    else avisar(error.message);
  }
}

async function subirLogoEmpresa() {
  const archivo = document.getElementById('logoArchivo').files[0];
  if (!archivo) return mostrarError('logoArchivo', 'Selecciona una imagen.');
  try {
    await subirLogo(archivo);
    avisar('Logo guardado.');
    await vistaPerfilEmpresa();
  } catch (error) {
    mostrarError('logoArchivo', error.message);
  }
}

iniciarApp2();
