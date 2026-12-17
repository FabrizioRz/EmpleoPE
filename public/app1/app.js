let sesionActual = null;
let vistaActual = 'empleos';
let filtros = { q: '', ciudad: '', modalidad: '', contrato: '', orden: 'reciente' };
let ofertasMostradas = [];
let empleoAbierto = null;
let guardadosIds = [];
let cargando = true;

async function iniciarApp1() {
  armarMarco('app1');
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
      <h1>Buscar empleo</h1>
    </header>
    <div id="pestanas"></div>
    <div id="vista"><p class="vacio">Cargando ofertas...</p></div>`;

  aplicarHash();
  window.addEventListener('hashchange', aplicarHash);
  await cargarPagina();
}

function aplicarHash() {
  const clave = window.location.hash.replace('#', '');
  if (['empleos', 'postulaciones', 'guardados'].includes(clave)) {
    vistaActual = clave;
  } else {
    vistaActual = 'empleos';
  }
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
  mostrarVista(vistaActual, false);
}

function pintarPestanas() {
  const pestañas = [['empleos', 'Empleos']];
  if (sesionActual && sesionActual.tipo === 'postulante') {
    pestañas.push(['postulaciones', 'Mis postulaciones'], ['guardados', 'Guardados']);
  }
  document.getElementById('pestanas').innerHTML = Pestanas(pestañas, vistaActual, 'mostrarVista');
}

function mostrarVista(clave, cambiarHash = true) {
  vistaActual = clave;
  pintarPestanas();
  if (cambiarHash) window.location.hash = clave;
  if (clave === 'empleos') vistaEmpleos();
  if (clave === 'postulaciones') vistaPostulaciones();
  if (clave === 'guardados') vistaGuardados();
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

async function vistaPostulaciones() {
  document.getElementById('vista').innerHTML = '<p class="vacio">Cargando postulaciones...</p>';
  try {
    const respuesta = await cargarPostulaciones();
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
    document.getElementById('vista').innerHTML = Tarjeta('', `<p class="vacio">${esc(error.message)}</p>`);
  }
}

function abrirOferta(id) {
  empleoAbierto = String(id);
  mostrarVista('empleos');
}

async function vistaGuardados() {
  document.getElementById('vista').innerHTML = '<p class="vacio">Cargando guardados...</p>';
  try {
    const lista = await cargarGuardados();
    guardadosIds = lista.map(oferta => String(oferta.id));
    if (!lista.length) {
      document.getElementById('vista').innerHTML = Tarjeta('Guardados', '<p>Todavía no guardaste ofertas.</p>');
      return;
    }
    document.getElementById('vista').innerHTML = '<div class="dos-columnas"><div id="lista"></div><div id="detalle" class="detalle"></div></div>';
    mostrarOfertas(lista);
  } catch (error) {
    document.getElementById('vista').innerHTML = Tarjeta('', `<p class="vacio">${esc(error.message)}</p>`);
  }
}

document.addEventListener('keydown', evento => {
  if (evento.key === 'Enter' && evento.target.id === 'q') buscarEmpleos();
});

iniciarApp1();
