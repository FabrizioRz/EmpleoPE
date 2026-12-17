// App 1: portal del postulante (buscar empleos, postular, guardar y ver el estado).

const camposPerfil = ['nombres', 'correo', 'telefono', 'ciudad', 'titular'];

let vistaActual = 'empleos';
let filtros = { q: '', ciudad: '', modalidad: '', contrato: '', orden: 'reciente' };
let ofertasMostradas = [];   // las ofertas que se ven ahora en la lista
let empleoAbierto = null;    // id de la oferta que se ve en el detalle

// ---------- Inicio ("/") ----------

function pantallaInicio() {
  armarMarco('');
  const publicadas = datos.empleos.filter(e => e.estado === 'publicado').length;
  document.getElementById('app').innerHTML = `
    <header class="encabezado">
      <p class="etiqueta">Bolsa de trabajo</p>
      <h1>Encuentra tu próximo empleo en el Perú</h1>
      <p>Busca ofertas, postula en un clic y sigue el estado de cada postulación.</p>
    </header>
    <div class="rejilla">
      ${Tarjeta('Busco empleo', `
        <p>Explora las ofertas por puesto, ciudad y modalidad, y postula con tu perfil.</p>
        <p class="umbral">${publicadas} ofertas publicadas</p>
        ${Boton('Buscar ofertas', "window.location.href='/app1/'")}
      `)}
      ${Tarjeta('Soy empresa', `
        <p>Publica vacantes, revisa a los postulantes y actualiza el estado de cada uno.</p>
        <p class="umbral">${datos.empresas.length} empresas registradas</p>
        ${Boton('Ir al panel de empresa', "window.location.href='/app2/'")}
      `)}
    </div>
  `;
}

// ---------- Estructura de la app ----------

function pantallaPostulante() {
  armarMarco('app1');
  document.getElementById('app').innerHTML = `
    <header class="encabezado">
      <p class="etiqueta">Postulantes</p>
      <h1>Buscar empleo</h1>
      <p>Encuentra ofertas y postula con tu perfil.</p>
    </header>
    <div id="pestanas"></div>
    <div id="vista"></div>
  `;
  mostrarVista('empleos');
}

function pintarPestanas() {
  const correo = datos.perfil ? datos.perfil.correo : null;
  const nPostulaciones = correo ? postulacionesDe(correo).length : 0;
  const nGuardados = correo ? ofertasGuardadas().length : 0;
  document.getElementById('pestanas').innerHTML = Pestanas([
    ['empleos', 'Empleos'],
    ['postulaciones', `Mis postulaciones (${nPostulaciones})`],
    ['guardados', `Guardados (${nGuardados})`],
    ['perfil', 'Mi perfil']
  ], vistaActual, 'mostrarVista');
}

function mostrarVista(clave) {
  vistaActual = clave;
  pintarPestanas();
  if (clave === 'empleos') vistaEmpleos();
  if (clave === 'postulaciones') vistaPostulaciones();
  if (clave === 'guardados') vistaGuardados();
  if (clave === 'perfil') vistaPerfil();
}

// ---------- Vista: empleos ----------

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
      <div class="acciones">
        ${Boton('Buscar', 'buscarEmpleos()')}
        ${Boton('Limpiar', 'limpiarFiltros()', 'secundario')}
      </div>
    `)}
    <div class="dos-columnas">
      <div id="lista" aria-live="polite"></div>
      <div id="detalle" class="detalle"></div>
    </div>
  `;
  mostrarOfertas(filtrarEmpleos(), 'No encontramos ofertas con esos filtros. Prueba con otra búsqueda.');
}

function filtrarEmpleos() {
  const palabras = sinTildes(filtros.q).split(/\s+/).filter(Boolean);

  const resultado = datos.empleos.filter(empleo => {
    if (empleo.estado !== 'publicado') return false;
    const empresa = buscarEmpresa(empleo.empresaId);
    const texto = sinTildes([empleo.titulo, empleo.area, empleo.descripcion, empresa && empresa.nombreComercial].join(' '));
    return palabras.every(palabra => texto.includes(palabra))
      && (!filtros.ciudad || empleo.ciudad === filtros.ciudad)
      && (!filtros.modalidad || empleo.modalidad === filtros.modalidad)
      && (!filtros.contrato || empleo.contrato === filtros.contrato);
  });

  return resultado.sort(filtros.orden === 'sueldo'
    ? (a, b) => (b.sueldo || 0) - (a.sueldo || 0)
    : (a, b) => new Date(b.fecha) - new Date(a.fecha));
}

function buscarEmpleos() {
  filtros = {
    q: valor('q'),
    ciudad: valor('ciudad'),
    modalidad: valor('modalidad'),
    contrato: valor('contrato'),
    orden: valor('orden')
  };
  mostrarOfertas(filtrarEmpleos(), 'No encontramos ofertas con esos filtros. Prueba con otra búsqueda.');
}

function limpiarFiltros() {
  filtros = { q: '', ciudad: '', modalidad: '', contrato: '', orden: 'reciente' };
  vistaEmpleos();
}

// Pulsar Enter en el buscador equivale a pulsar "Buscar".
document.addEventListener('keydown', evento => {
  if (evento.key === 'Enter' && evento.target.id === 'q') buscarEmpleos();
});

// ---------- Lista de ofertas + detalle (la usan "Empleos" y "Guardados") ----------

function mostrarOfertas(ofertas, textoVacio) {
  ofertasMostradas = ofertas;
  if (!ofertas.some(oferta => oferta.id === empleoAbierto)) {
    empleoAbierto = ofertas.length ? ofertas[0].id : null;
  }
  pintarLista(textoVacio);
  pintarDetalle();
}

function pintarLista(textoVacio = 'No hay ofertas para mostrar.') {
  const guardados = ofertasGuardadasIds();
  const tarjetas = ofertasMostradas.map(oferta => TarjetaEmpleo(oferta, {
    activa: oferta.id === empleoAbierto,
    guardado: guardados.includes(oferta.id),
    alVer: `verEmpleo('${oferta.id}')`,
    alGuardar: `alternarGuardado('${oferta.id}')`
  })).join('');

  document.getElementById('lista').innerHTML = ofertasMostradas.length
    ? `<p class="contador">${ofertasMostradas.length} ${ofertasMostradas.length === 1 ? 'oferta' : 'ofertas'}</p>${tarjetas}`
    : Tarjeta('', `<p class="vacio">${textoVacio}</p>`);
}

function verEmpleo(id) {
  empleoAbierto = id;
  pintarLista();
  pintarDetalle();
  // En pantallas pequeñas el detalle queda debajo de la lista: lo acercamos.
  if (window.innerWidth <= 800) {
    document.getElementById('detalle').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function pintarDetalle() {
  const empleo = empleoAbierto && buscarEmpleo(empleoAbierto);
  const caja = document.getElementById('detalle');
  if (!empleo) {
    caja.innerHTML = Tarjeta('', '<p class="vacio">Selecciona una oferta para ver su detalle.</p>');
    return;
  }

  const empresa = buscarEmpresa(empleo.empresaId);
  const guardado = ofertasGuardadasIds().includes(empleo.id);
  caja.innerHTML = Tarjeta('', `
    <p class="etiqueta">${esc(empleo.area)}</p>
    <h2 class="titulo-detalle">${esc(empleo.titulo)}</h2>
    <p class="empresa">${esc(empresa.nombreComercial)} · ${esc(empresa.sector)}</p>
    <div class="chips">
      <span class="chip">📍 ${esc(empleo.ciudad)}</span>
      <span class="chip">${esc(empleo.modalidad)}</span>
      <span class="chip">${esc(empleo.contrato)}</span>
    </div>
    <p class="sueldo grande">${soles(empleo.sueldo)}</p>
    <p class="fecha">Publicada: ${hace(empleo.fecha).toLowerCase()}</p>
    <h4>Descripción del puesto</h4>
    <p class="texto-largo">${esc(empleo.descripcion)}</p>
    <h4>Requisitos</h4>
    <p class="texto-largo">${esc(empleo.requisitos || 'No especificados.')}</p>
    <div class="zona-postular">${zonaPostular(empleo, guardado)}</div>
  `);
}

function zonaPostular(empleo, guardado) {
  const botonGuardar = Boton(guardado ? '★ Guardada' : '☆ Guardar', `alternarGuardado('${empleo.id}')`, 'secundario');

  if (!datos.perfil) {
    return `<p class="caja-aviso">Para postular o guardar ofertas, primero crea tu perfil.</p>
      <div class="acciones">${Boton('Crear mi perfil', "mostrarVista('perfil')")}</div>`;
  }

  const previa = postulacionesDe(datos.perfil.correo).find(p => p.empleoId === empleo.id);
  if (previa) {
    return `<p class="caja-aviso">Ya postulaste a esta oferta ${hace(previa.fecha).toLowerCase()}. Estado: ${Insignia(previa.estado)}</p>
      <div class="acciones">${botonGuardar}</div>`;
  }

  return `
    ${Campo('mensaje', 'Mensaje de presentación', 'textarea', { opcional: true, maxlength: 500, placeholder: 'Cuéntale a la empresa por qué te interesa este puesto' })}
    <div class="acciones">
      ${Boton('Postularme', `postular('${empleo.id}')`)}
      ${botonGuardar}
    </div>`;
}

// ---------- Postular y guardar ----------

function postular(idEmpleo) {
  const empleo = buscarEmpleo(idEmpleo);
  if (!empleo || empleo.estado !== 'publicado') {
    avisar('Esta oferta ya no está disponible.');
    return;
  }
  if (!datos.perfil) {
    avisar('Crea tu perfil para postular.');
    return;
  }
  if (postulacionesDe(datos.perfil.correo).some(p => p.empleoId === idEmpleo)) {
    avisar('Ya postulaste a esta oferta.');
    return;
  }

  const perfil = datos.perfil;
  datos.postulaciones.push({
    id: nuevoId('p'),
    empleoId: idEmpleo,
    correo: perfil.correo,
    mensaje: valor('mensaje').slice(0, 500),
    postulante: {
      nombres: perfil.nombres,
      telefono: perfil.telefono,
      ciudad: perfil.ciudad,
      titular: perfil.titular,
      habilidades: perfil.habilidades
    },
    estado: 'recibida',
    fecha: new Date().toISOString()
  });
  guardarDatos();
  avisar('¡Postulación enviada!');
  pintarPestanas();
  pintarDetalle();
}

function ofertasGuardadasIds() {
  return datos.perfil ? guardadosDe(datos.perfil.correo) : [];
}

function ofertasGuardadas() {
  return ofertasGuardadasIds().map(buscarEmpleo).filter(e => e && e.estado === 'publicado');
}

function alternarGuardado(id) {
  if (!datos.perfil) {
    avisar('Crea tu perfil para guardar ofertas.');
    return;
  }
  const correo = datos.perfil.correo;
  const lista = guardadosDe(correo);
  datos.guardados[correo] = lista.includes(id) ? lista.filter(x => x !== id) : [...lista, id];
  guardarDatos();
  pintarPestanas();

  if (vistaActual === 'guardados') {
    vistaGuardados();   // la oferta quitada desaparece de la lista
  } else {
    pintarLista();
    pintarDetalle();
  }
}

// ---------- Vista: guardados ----------

function vistaGuardados() {
  document.getElementById('vista').innerHTML = `
    <div class="dos-columnas">
      <div id="lista" aria-live="polite"></div>
      <div id="detalle" class="detalle"></div>
    </div>
  `;
  mostrarOfertas(ofertasGuardadas(), datos.perfil
    ? 'Todavía no guardaste ofertas. Usa la estrella ☆ para guardarlas.'
    : 'Crea tu perfil para poder guardar ofertas.');
}

// ---------- Vista: mis postulaciones ----------

function vistaPostulaciones() {
  const vista = document.getElementById('vista');
  if (!datos.perfil) {
    vista.innerHTML = Tarjeta('Mis postulaciones', `
      <p>Crea tu perfil para postular y ver aquí el estado de cada postulación.</p>
      ${Boton('Crear mi perfil', "mostrarVista('perfil')")}`);
    return;
  }

  const mias = postulacionesDe(datos.perfil.correo).sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  if (!mias.length) {
    vista.innerHTML = Tarjeta('Mis postulaciones', `
      <p>Aún no has postulado a ninguna oferta.</p>
      ${Boton('Buscar ofertas', "mostrarVista('empleos')")}`);
    return;
  }

  vista.innerHTML = mias.map(p => {
    const empleo = buscarEmpleo(p.empleoId);
    const empresa = empleo && buscarEmpresa(empleo.empresaId);
    const disponible = empleo && empleo.estado === 'publicado';
    return Tarjeta('', `
      <div class="fila">
        <div>
          <h3 class="titulo-oferta">${empleo ? esc(empleo.titulo) : 'Oferta eliminada'}</h3>
          <p class="empresa">${empresa ? esc(empresa.nombreComercial) : ''}${empleo ? ` · 📍 ${esc(empleo.ciudad)}` : ''}</p>
          <p class="fecha">Postulaste: ${hace(p.fecha).toLowerCase()}</p>
          ${p.mensaje ? `<p class="resumen">“${esc(p.mensaje)}”</p>` : ''}
        </div>
        <div class="lado">
          ${Insignia(p.estado)}
          ${disponible ? Boton('Ver oferta', `abrirOferta('${empleo.id}')`, 'secundario') : ''}
        </div>
      </div>`);
  }).join('');
}

// Desde "Mis postulaciones" vuelve a la búsqueda con esa oferta abierta.
function abrirOferta(id) {
  filtros = { q: '', ciudad: '', modalidad: '', contrato: '', orden: 'reciente' };
  empleoAbierto = id;
  mostrarVista('empleos');
}

// ---------- Vista: mi perfil ----------

function vistaPerfil() {
  const p = datos.perfil || {};
  document.getElementById('vista').innerHTML = `
    ${Tarjeta(datos.perfil ? 'Mi perfil' : 'Crea tu perfil', `
      <p class="umbral">${datos.perfil
        ? 'Estos datos se envían a la empresa cuando postulas.'
        : 'Con tu perfil podrás postular y guardar ofertas. No necesitas contraseña: es una demostración.'}</p>
      <div class="rejilla">
        ${Campo('nombres', 'Nombres y apellidos', 'text', { valor: p.nombres })}
        ${Campo('correo', 'Correo electrónico', 'email', { valor: p.correo, soloLectura: Boolean(datos.perfil) })}
        ${Campo('telefono', 'Celular (9 dígitos)', 'text', { maxlength: 9, pattern: '[0-9]{9}', inputmode: 'numeric', valor: p.telefono })}
        ${Selector('ciudad', 'Ciudad', CIUDADES, { todas: 'Selecciona tu ciudad', valor: p.ciudad })}
        ${Campo('titular', 'Titular profesional', 'text', { placeholder: 'Ej. Auxiliar administrativo', valor: p.titular })}
        ${Campo('habilidades', 'Habilidades', 'text', { opcional: true, placeholder: 'Separadas por comas', valor: p.habilidades })}
      </div>
      <div class="acciones">
        ${Boton(datos.perfil ? 'Guardar cambios' : 'Crear perfil', 'guardarPerfil()')}
        ${datos.perfil ? Boton('Cerrar perfil', 'cerrarPerfil()', 'secundario') : ''}
      </div>
    `)}
  `;
}

function guardarPerfil() {
  camposPerfil.forEach(id => mostrarError(id, ''));
  let hayErrores = false;
  const fallo = (id, mensaje) => { mostrarError(id, mensaje); hayErrores = true; };

  const nombres = valor('nombres');
  if (!nombres) fallo('nombres', 'Este campo es obligatorio.');

  const correo = valor('correo').toLowerCase();
  if (!correo) fallo('correo', 'Este campo es obligatorio.');
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) fallo('correo', 'Ingresa un correo válido.');

  const telefono = valor('telefono');
  if (!telefono) fallo('telefono', 'Este campo es obligatorio.');
  else if (!/^9\d{8}$/.test(telefono)) fallo('telefono', 'Debe tener 9 dígitos y empezar con 9.');

  const ciudad = valor('ciudad');
  if (!ciudad) fallo('ciudad', 'Selecciona tu ciudad.');

  const titular = valor('titular');
  if (!titular) fallo('titular', 'Este campo es obligatorio.');

  if (hayErrores) return;

  datos.perfil = { nombres, correo, telefono, ciudad, titular, habilidades: valor('habilidades') };
  guardarDatos();
  avisar('Perfil guardado.');
  pintarPestanas();
  vistaPerfil();
}

function cerrarPerfil() {
  datos.perfil = null;
  guardarDatos();
  avisar('Cerraste tu perfil.');
  mostrarVista('perfil');
}

// ---------- Arranque ----------

async function iniciarApp1() {
  try {
    const respuesta = await fetch('/api/cuenta/sesion', { credentials: 'same-origin' });
    if (!respuesta.ok) throw new Error();
    const datosSesion = await respuesta.json();
    if (datosSesion.sesion && datosSesion.sesion.tipo === 'empresa') {
      window.location.replace('/app2/');
      return;
    }
  } catch {
    // La búsqueda pública sigue disponible si la sesión no puede consultarse.
  }

  if (window.location.pathname === '/') {
    pantallaInicio();
  } else {
    pantallaPostulante();
  }
}

iniciarApp1();
