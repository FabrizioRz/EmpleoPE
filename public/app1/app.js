let sesionActual = null;
let vistaActual = 'empleos';
let renderVersion = 0;
let filtros = { q: '', ciudad: '', modalidad: '', contrato: '', orden: 'reciente' };
let ofertasMostradas = [];
let empleoAbierto = null;
let guardadosIds = [];
let cargando = true;

async function iniciarApp1() {
  armarMarco('app1');
  const parametros = new URLSearchParams(window.location.search);
  filtros.q = parametros.get('q') || '';
  filtros.ciudad = parametros.get('ciudad') || '';
  try {
    const respuesta = await fetch('/api/cuenta/sesion', { credentials: 'same-origin' });
    const cuerpo = await respuesta.json();
    sesionActual = cuerpo.sesion;
    if (sesionActual && sesionActual.tipo === 'empresa') {
      window.location.replace('/app2/');
      return;
    }
  } catch {
    sesionActual = null;
  }

  document.getElementById('app').innerHTML = `
    <header class="encabezado">
      <p class="etiqueta">Postulantes</p>
      <h1 id="titulo-vista">Buscar empleo</h1>
    </header>
    <div id="pestanas"></div>
    <div id="vista"><p class="vacio">Cargando ofertas...</p></div>`;

  window.addEventListener('hashchange', aplicarHash);
  await cargarPagina();
}

function aplicarHash() {
  const version = ++renderVersion;
  const clave = window.location.hash.slice(1);
  const vistas = ['empleos', 'postulaciones', 'guardados', 'perfil'];
  vistaActual = vistas.includes(clave) ? clave : 'empleos';
  const titulo = ({
    empleos: 'Buscar empleo',
    postulaciones: 'Mis postulaciones',
    guardados: 'Empleos guardados',
    perfil: 'Mi perfil'
  })[vistaActual];
  document.getElementById('titulo-vista').textContent = titulo;
  document.title = `EmpleoPE | ${titulo}`;
  marcarNavegacionActiva(vistaActual);
  pintarPestanas();
  if (cargando) return;

  if (vistaActual === 'empleos') vistaEmpleos();
  if (vistaActual === 'postulaciones') vistaPostulaciones(version);
  if (vistaActual === 'guardados') vistaGuardados(version);
  if (vistaActual === 'perfil') vistaPerfil(version);
}

async function cargarPagina() {
  try {
    await cargarEmpleos();
    if (sesionActual && sesionActual.tipo === 'postulante') {
      await cargarGuardados().then(lista => guardadosIds = lista.map(oferta => String(oferta.id)));
    }
  } catch (error) {
    document.getElementById('vista').innerHTML = Tarjeta('', `<p class="vacio">${esc(error.message)}</p>`);
    return;
  }
  cargando = false;
  aplicarHash();
}

function pintarPestanas() {
  const contenedor = document.getElementById('pestanas');
  if (sesionActual && sesionActual.tipo === 'postulante') {
    contenedor.innerHTML = '';
    return;
  }
  const pestañas = [['empleos', 'Empleos']];
  contenedor.innerHTML = Pestanas(pestañas, vistaActual);
}

function mostrarVista(clave) {
  if (window.location.hash === `#${clave}`) {
    aplicarHash();
    return;
  }
  window.location.hash = clave;
}

function vistaEmpleos() {
  document.getElementById('vista').innerHTML = `
    ${Tarjeta('', `
      <div class="filtros">
        <div class="ancho-doble">${Campo('q', 'Puesto, empresa o palabra clave', 'text', { filtro: true, placeholder: 'Ej. ventas, soporte, limpieza', valor: filtros.q })}</div>
        ${Selector('ciudad', 'Ciudad', CIUDADES, { todas: 'Todo el Perú', valor: filtros.ciudad })}
        ${Selector('modalidad', 'Modalidad', MODALIDADES, { todas: 'Todas', valor: filtros.modalidad })}
        ${Selector('contrato', 'Tipo de contrato', CONTRATOS, { todas: 'Todos', valor: filtros.contrato })}
        ${Selector('orden', 'Ordenar por', [['reciente', 'Más recientes'], ['sueldo', 'Mayor sueldo']], { valor: filtros.orden })}
      </div>
      <div class="acciones">${Boton('Buscar', 'buscarEmpleos()')}${Boton('Limpiar', 'limpiarFiltros()', 'secundario')}</div>
    `)}
    <div class="dos-columnas"><div id="lista"></div><div id="detalle" class="detalle"></div></div>`;
  buscarEmpleos(false);
}

function buscarEmpleos(redibujar = true) {
  if (redibujar) {
    filtros = {
      q: valor('q'),
      ciudad: valor('ciudad'),
      modalidad: valor('modalidad'),
      contrato: valor('contrato'),
      orden: valor('orden')
    };
  }
  const palabras = sinTildes(filtros.q).split(/\s+/).filter(Boolean);
  const resultado = datos.empleos.filter(empleo => {
    const empresa = buscarEmpresa(empleo.empresaId);
    const texto = sinTildes([empleo.titulo, empleo.area, empleo.descripcion, empresa && empresa.nombreComercial].join(' '));
    return palabras.every(palabra => texto.includes(palabra))
      && (!filtros.ciudad || empleo.ciudad === filtros.ciudad)
      && (!filtros.modalidad || empleo.modalidad === filtros.modalidad)
      && (!filtros.contrato || empleo.contrato === filtros.contrato);
  }).sort(filtros.orden === 'sueldo'
    ? (a, b) => (b.sueldo || 0) - (a.sueldo || 0)
    : (a, b) => new Date(b.fecha) - new Date(a.fecha));
  mostrarOfertas(resultado);
}

function limpiarFiltros() {
  filtros = { q: '', ciudad: '', modalidad: '', contrato: '', orden: 'reciente' };
  vistaEmpleos();
}

function mostrarOfertas(ofertas) {
  ofertasMostradas = ofertas;
  if (!ofertas.some(oferta => String(oferta.id) === String(empleoAbierto))) {
    empleoAbierto = ofertas.length ? String(ofertas[0].id) : null;
  }
  pintarLista();
  pintarDetalle();
}

function pintarLista() {
  document.getElementById('lista').innerHTML = ofertasMostradas.length
    ? `<p class="contador">${ofertasMostradas.length} ofertas</p>` + ofertasMostradas.map(oferta =>
      TarjetaEmpleo(oferta, {
        activa: String(oferta.id) === String(empleoAbierto),
        guardado: guardadosIds.includes(String(oferta.id)),
        alVer: `verEmpleo('${esc(oferta.id)}')`,
        alGuardar: sesionActual && sesionActual.tipo === 'postulante' ? `alternarGuardado('${esc(oferta.id)}')` : `irIniciarSesion('${esc(window.location.pathname + window.location.search + window.location.hash)}')`
      })).join('')
    : Tarjeta('', '<p class="vacio">No encontramos ofertas con esos filtros.</p>');
}

function verEmpleo(id) {
  empleoAbierto = String(id);
  pintarLista();
  pintarDetalle();
}

async function pintarDetalle() {
  const empleo = empleoAbierto && buscarEmpleo(empleoAbierto);
  const caja = document.getElementById('detalle');
  if (!empleo) {
    caja.innerHTML = Tarjeta('', '<p class="vacio">Selecciona una oferta.</p>');
    return;
  }
  const empresa = buscarEmpresa(empleo.empresaId);
  let yaPostulo = false;
  if (sesionActual && sesionActual.tipo === 'postulante') {
    try {
      const respuesta = await api('/api/postulaciones');
      yaPostulo = respuesta.postulaciones.some(p => String(p.empleoId) === String(empleo.id));
    } catch {
      yaPostulo = false;
    }
  }
  caja.innerHTML = Tarjeta('', `
    <p class="etiqueta">${esc(empleo.area)}</p>
    <h2 class="titulo-detalle">${esc(empleo.titulo)}</h2>
    <p class="empresa">${esc(empresa && empresa.nombreComercial)} · ${esc(empresa && empresa.sector)}</p>
    <div class="chips"><span class="chip">${esc(empleo.ciudad)}</span><span class="chip">${esc(empleo.modalidad)}</span><span class="chip">${esc(empleo.contrato)}</span></div>
    <p class="sueldo grande">${soles(empleo.sueldo)}</p>
    <p class="fecha">Publicada: ${hace(empleo.fecha).toLowerCase()}</p>
    <h4>Descripción del puesto</h4><p class="texto-largo">${esc(empleo.descripcion)}</p>
    <h4>Requisitos</h4><p class="texto-largo">${esc(empleo.requisitos || 'No especificados.')}</p>
    <div class="acciones"><a class="boton secundario" href="/test/?puesto=${encodeURIComponent(empleo.titulo)}">Evaluar mi compatibilidad</a></div>
    <div class="zona-postular">${zonaPostular(empleo, yaPostulo)}</div>
  `);
}

function zonaPostular(empleo, yaPostulo) {
  if (!sesionActual) {
    return `<p class="caja-aviso">Inicia sesión para postular o guardar esta oferta.</p>
      ${Boton('Iniciar sesión', `irIniciarSesion('/app1/#empleos')`)}`;
  }
  if (yaPostulo) return '<p class="caja-aviso">Ya postulaste a esta oferta.</p>';
  return `${Campo('mensaje', 'Mensaje de presentación', 'textarea', { opcional: true, maxlength: 500, placeholder: 'Cuéntale a la empresa por qué te interesa' })}
    <div class="acciones">${Boton('Postularme', `postular('${esc(empleo.id)}')`)}</div>`;
}

function irIniciarSesion(destino) {
  window.location.assign('/cuenta/?destino=' + encodeURIComponent(destino));
}

async function postular(id) {
  try {
    await postularOferta(id, document.getElementById('mensaje') ? valor('mensaje') : '');
    avisar('¡Postulación enviada!');
    pintarDetalle();
  } catch (error) {
    avisar(error.errores ? Object.values(error.errores)[0] : error.message);
  }
}

async function alternarGuardado(id) {
  if (!sesionActual) {
    irIniciarSesion('/app1/#empleos');
    return;
  }
  try {
    if (guardadosIds.includes(String(id))) {
      await quitarOfertaGuardada(id);
      guardadosIds = guardadosIds.filter(x => x !== String(id));
      avisar('Oferta quitada de guardados.');
    } else {
      await guardarOferta(id);
      guardadosIds.push(String(id));
      avisar('Oferta guardada.');
    }
    if (vistaActual === 'guardados') await vistaGuardados();
    else pintarLista();
  } catch (error) {
    avisar(error.message);
  }
}

async function vistaPostulaciones(version = renderVersion) {
  document.getElementById('vista').innerHTML = '<p class="vacio">Cargando postulaciones...</p>';
  try {
    const respuesta = await cargarPostulaciones();
    if (version !== renderVersion) return;
    if (!respuesta.length) {
      document.getElementById('vista').innerHTML = Tarjeta('Mis postulaciones', '<p>Aún no has postulado a ninguna oferta.</p>');
      return;
    }
    document.getElementById('vista').innerHTML = respuesta.map(p => Tarjeta('', `
      <div class="fila"><div>
        <h3 class="titulo-oferta">${esc(p.titulo)}</h3>
        <p class="empresa">${esc(p.empresa)} · ${esc(p.ciudad)}</p>
        <p class="fecha">Postulaste: ${hace(p.fecha).toLowerCase()}</p>
        ${p.mensaje ? `<p class="resumen">${esc(p.mensaje)}</p>` : ''}
      </div><div class="lado">${Insignia(p.estado)}${p.empleoEstado === 'publicado' ? Boton('Ver oferta', `abrirOferta('${esc(p.empleoId)}')`, 'secundario') : ''}</div></div>
    `)).join('');
  } catch (error) {
    if (version !== renderVersion) return;
    document.getElementById('vista').innerHTML = Tarjeta('', `<p class="vacio">${esc(error.message)}</p>`);
  }
}

function abrirOferta(id) {
  empleoAbierto = String(id);
  mostrarVista('empleos');
}

async function vistaGuardados(version = renderVersion) {
  document.getElementById('vista').innerHTML = '<p class="vacio">Cargando guardados...</p>';
  try {
    const lista = await cargarGuardados();
    if (version !== renderVersion) return;
    guardadosIds = lista.map(oferta => String(oferta.id));
    if (!lista.length) {
      document.getElementById('vista').innerHTML = Tarjeta('Guardados', '<p>Todavía no guardaste ofertas.</p>');
      return;
    }
    document.getElementById('vista').innerHTML = '<div class="dos-columnas"><div id="lista"></div><div id="detalle" class="detalle"></div></div>';
    mostrarOfertas(lista);
  } catch (error) {
    if (version !== renderVersion) return;
    document.getElementById('vista').innerHTML = Tarjeta('', `<p class="vacio">${esc(error.message)}</p>`);
  }
}

async function vistaPerfil(version = renderVersion) {
  if (vistaActual !== 'perfil') return;
  document.getElementById('vista').innerHTML = '<p class="vacio">Cargando perfil...</p>';
  try {
    const perfil = await cargarPerfil();
    if (version !== renderVersion) return;
    const elementos = [
      perfil.nombres, perfil.apellidos, perfil.telefono, perfil.ciudad,
      perfil.titular, perfil.presentacion, perfil.fotoRuta, perfil.cvRuta,
      perfil.experiencias.length, perfil.formaciones.length, perfil.habilidades.length
    ];
    const completos = elementos.filter(Boolean).length;
    document.getElementById('vista').innerHTML = `
      ${Tarjeta('Indicador de perfil', `<p>Completado: ${completos} de ${elementos.length} datos principales.</p>`)}
      ${Tarjeta('Datos personales y presentación', `
        <div class="rejilla">
          ${Campo('nombres', 'Nombres', 'text', { valor: perfil.nombres })}
          ${Campo('apellidos', 'Apellidos', 'text', { valor: perfil.apellidos })}
          ${Campo('telefono', 'Celular', 'text', { maxlength: 9, valor: perfil.telefono || '' })}
          ${Selector('ciudadPerfil', 'Ciudad', CIUDADES, { todas: 'Selecciona una ciudad', valor: perfil.ciudad || '' })}
          ${Campo('titular', 'Titular profesional', 'text', { valor: perfil.titular || '' })}
          ${Campo('fechaNacimiento', 'Fecha de nacimiento', 'date', { opcional: true, valor: perfil.fechaNacimiento || '' })}
        </div>
        ${Campo('presentacion', 'Presentación', 'textarea', { opcional: true, maxlength: 1000, valor: perfil.presentacion || '' })}
        <div class="acciones">${Boton('Guardar datos', 'guardarPerfilCompleto()')}</div>
      `)}
      ${Tarjeta('Foto', `
        ${perfil.fotoRuta ? `<img class="avatar" src="/api/archivos/foto/${sesionActual.id}" alt="Foto de ${esc(perfil.nombres)}">` : '<p class="vacio">Sin foto.</p>'}
        <label class="campo">Seleccionar foto<input id="fotoArchivo" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"></label>
        <small class="error" id="error-fotoArchivo"></small>
        <div class="acciones">${Boton('Subir foto', 'subirFotoPerfil()')}${perfil.fotoRuta ? Boton('Quitar foto', 'quitarFotoPerfil()', 'peligro') : ''}</div>
      `)}
      ${Tarjeta('Experiencia', `
        ${perfil.experiencias.map(x => `<div class="fila"><div><strong>${esc(x.puesto)}</strong><p>${esc(x.empresa)} · ${esc(x.fechaInicio)} a ${esc(x.fechaFin || 'Actualmente')}</p></div>${Boton('Eliminar', `eliminarExperienciaPerfil('${esc(x.id)}')`, 'peligro')}</div>`).join('') || '<p class="vacio">Sin experiencias.</p>'}
        ${Campo('experienciaPuesto', 'Puesto')}
        ${Campo('experienciaEmpresa', 'Empresa')}
        ${Campo('experienciaInicio', 'Fecha de inicio', 'date')}
        ${Campo('experienciaFin', 'Fecha de fin', 'date', { opcional: true })}
        <label class="campo"><input id="experienciaActual" type="checkbox" onchange="document.getElementById('experienciaFin').disabled=this.checked"> Trabajo aquí actualmente</label>
        ${Campo('experienciaDescripcion', 'Descripción', 'textarea', { opcional: true })}
        ${Boton('Agregar experiencia', 'agregarExperienciaPerfil()')}
      `)}
      ${Tarjeta('Formación', `
        ${perfil.formaciones.map(x => `<div class="fila"><div><strong>${esc(x.titulo)}</strong><p>${esc(x.institucion)} · ${esc(x.nivel)}</p></div>${Boton('Eliminar', `eliminarFormacionPerfil('${esc(x.id)}')`, 'peligro')}</div>`).join('') || '<p class="vacio">Sin formación.</p>'}
        ${Campo('formacionInstitucion', 'Institución')}
        ${Campo('formacionTitulo', 'Título')}
        ${Campo('formacionNivel', 'Nivel')}
        ${Campo('formacionInicio', 'Fecha de inicio', 'date')}
        ${Campo('formacionFin', 'Fecha de fin', 'date', { opcional: true })}
        <label class="campo"><input id="formacionCurso" type="checkbox" onchange="document.getElementById('formacionFin').disabled=this.checked"> En curso</label>
        ${Boton('Agregar formación', 'agregarFormacionPerfil()')}
      `)}
      ${Tarjeta('Habilidades', `
        ${perfil.habilidades.map(x => `<div class="chip">${esc(x.nombre)} <button type="button" onclick="eliminarHabilidadPerfil('${esc(x.id)}')">Quitar</button></div>`).join('') || '<p class="vacio">Sin habilidades.</p>'}
        ${Campo('habilidadNombre', 'Habilidad')}
        ${Boton('Agregar habilidad', 'agregarHabilidadPerfil()')}
      `)}
      ${Tarjeta('CV', `
        ${perfil.cvRuta ? `<p><strong>${esc(perfil.cvNombreOriginal)}</strong></p>
          <p class="fecha">${perfil.cvSubidoEn ? hace(perfil.cvSubidoEn).toLowerCase() : ''}</p>
          <div class="acciones">
            <a class="boton" href="/api/archivos/cv/${sesionActual.id}" target="_blank">Ver CV</a>
            <a class="boton secundario" href="/api/archivos/cv/${sesionActual.id}?descarga=1">Descargar</a>
            ${Boton('Quitar CV', 'quitarCvPerfil()', 'peligro')}
          </div>` : '<p class="vacio">Sin CV.</p>'}
        <label class="campo">Seleccionar CV PDF<input id="cvArchivo" type="file" accept=".pdf,application/pdf"></label>
        <small class="error" id="error-cvArchivo"></small>
        ${Boton('Subir o reemplazar CV', 'subirCvPerfil()')}
      `)}
    `;
  } catch (error) {
    if (version !== renderVersion) return;
    document.getElementById('vista').innerHTML = Tarjeta('', `<p class="vacio">${esc(error.message)}</p>`);
  }
}

async function guardarPerfilCompleto() {
  try {
    await guardarPerfil({
      nombres: valor('nombres'),
      apellidos: valor('apellidos'),
      telefono: valor('telefono'),
      ciudad: valor('ciudadPerfil'),
      titular: valor('titular'),
      fechaNacimiento: valor('fechaNacimiento'),
      presentacion: valor('presentacion')
    });
    avisar('Perfil guardado.');
    await vistaPerfil();
  } catch (error) {
    if (error.errores) Object.entries(error.errores).forEach(([id, mensaje]) => mostrarError(id, mensaje));
    else avisar(error.message);
  }
}

async function subirFotoPerfil() {
  const archivo = document.getElementById('fotoArchivo').files[0];
  if (!archivo) return mostrarError('fotoArchivo', 'Selecciona una imagen.');
  try { await subirFoto(archivo); avisar('Foto guardada.'); await vistaPerfil(); }
  catch (error) { mostrarError('fotoArchivo', error.message); }
}

async function quitarFotoPerfil() {
  if (!confirm('¿Quitar tu foto?')) return;
  try { await api('/api/perfil/foto', { method: 'DELETE' }); avisar('Foto eliminada.'); await vistaPerfil(); }
  catch (error) { avisar(error.message); }
}

async function subirCvPerfil() {
  const archivo = document.getElementById('cvArchivo').files[0];
  if (!archivo) return mostrarError('cvArchivo', 'Selecciona un PDF.');
  try { await subirCv(archivo); avisar('CV guardado.'); await vistaPerfil(); }
  catch (error) { mostrarError('cvArchivo', error.message); }
}

async function quitarCvPerfil() {
  if (!confirm('¿Quitar tu CV?')) return;
  try { await api('/api/perfil/cv', { method: 'DELETE' }); avisar('CV eliminado.'); await vistaPerfil(); }
  catch (error) { avisar(error.message); }
}

async function agregarExperienciaPerfil() {
  try {
    await crearExperiencia({
      puesto: valor('experienciaPuesto'), empresa: valor('experienciaEmpresa'),
      fechaInicio: valor('experienciaInicio'), fechaFin: document.getElementById('experienciaActual').checked ? '' : valor('experienciaFin'),
      descripcion: valor('experienciaDescripcion')
    });
    avisar('Experiencia agregada.');
    await vistaPerfil();
  } catch (error) { avisar(error.errores ? Object.values(error.errores)[0] : error.message); }
}

async function eliminarExperienciaPerfil(id) {
  if (!confirm('¿Eliminar esta experiencia?')) return;
  await eliminarExperiencia(id); await vistaPerfil();
}

async function agregarFormacionPerfil() {
  try {
    await crearFormacion({
      institucion: valor('formacionInstitucion'), titulo: valor('formacionTitulo'),
      nivel: valor('formacionNivel'), fechaInicio: valor('formacionInicio'),
      fechaFin: document.getElementById('formacionCurso').checked ? '' : valor('formacionFin')
    });
    avisar('Formación agregada.');
    await vistaPerfil();
  } catch (error) { avisar(error.errores ? Object.values(error.errores)[0] : error.message); }
}

async function eliminarFormacionPerfil(id) {
  if (!confirm('¿Eliminar esta formación?')) return;
  await eliminarFormacion(id); await vistaPerfil();
}

async function agregarHabilidadPerfil() {
  try { await crearHabilidad(valor('habilidadNombre')); avisar('Habilidad agregada.'); await vistaPerfil(); }
  catch (error) { avisar(error.errores ? Object.values(error.errores)[0] : error.message); }
}

async function eliminarHabilidadPerfil(id) {
  await eliminarHabilidad(id); await vistaPerfil();
}

document.addEventListener('keydown', evento => {
  if (evento.key === 'Enter' && evento.target.id === 'q') buscarEmpleos();
});

iniciarApp1();
