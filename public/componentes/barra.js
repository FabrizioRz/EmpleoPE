// Barra superior y pie de página compartidos por todas las pantallas.
function Barra(activa) {
  const enlace = (clave, direccion, texto) =>
    `<a href="${direccion}" class="${clave === activa ? 'activo' : ''}">${texto}</a>`;
  return `<div class="barra">
    <a class="marca" href="/">Empleo<span>PE</span></a>
    <button type="button" class="menu-movil" aria-expanded="false" aria-controls="navegacion" onclick="alternarMenu()">Menú</button>
    <nav id="navegacion"></nav>
  </div>`;
}

function BarraSesion(sesion, activa) {
  const enlace = (clave, direccion, texto, vista) =>
    `<a href="${direccion}" class="${clave === activa ? 'activo' : ''}"${vista ? ` data-vista="${vista}"` : ''}>${texto}</a>`;
  let enlaces = '';
  if (!sesion) {
    enlaces = `${enlace('app1', '/app1/', 'Buscar empleos')}${enlace('test', '/test/', 'Test laboral')}${enlace('empresas', '/cuenta/?destino=%2Fapp2%2F', 'Para empresas')}<a href="/cuenta/">Iniciar sesión</a><a class="boton barra-registro" href="/cuenta/?registro=1">Registrarse</a>`;
  } else if (sesion.tipo === 'postulante') {
    enlaces = `${enlace('app1', '/app1/#empleos', 'Buscar empleos', 'empleos')}${enlace('app1', '/app1/#postulaciones', 'Mis postulaciones', 'postulaciones')}${enlace('app1', '/app1/#guardados', 'Guardados', 'guardados')}${enlace('app1', '/app1/#perfil', 'Mi perfil', 'perfil')}${enlace('test', '/test/', 'Test laboral')}<button type="button" class="boton secundario" onclick="cerrarSesionGlobal()">Cerrar sesión</button>`;
  } else {
    enlaces = `${enlace('app2', '/app2/#ofertas', 'Mis ofertas', 'ofertas')}${enlace('app2', '/app2/#publicar', 'Publicar oferta', 'publicar')}${enlace('app2', '/app2/#postulantes', 'Postulantes', 'postulantes')}${enlace('app2', '/app2/#perfil', 'Perfil de empresa', 'perfil')}<button type="button" class="boton secundario" onclick="cerrarSesionGlobal()">Cerrar sesión</button>`;
  }
  return `<div class="barra">
    <a class="marca" href="/">Empleo<span>PE</span></a>
    <button type="button" class="menu-movil" aria-expanded="false" aria-controls="navegacion" onclick="alternarMenu()">Menú</button>
    <nav id="navegacion" onclick="cerrarMenu()">${enlaces}</nav>
  </div>`;
}

function Pie() {
  return `<div class="pie">
    <span>EmpleoPE · bolsa de trabajo</span>
  </div>`;
}

// Dibuja la barra y el pie. Cada app lo llama una vez al empezar.
function armarMarco(activa) {
  document.getElementById('barra').innerHTML = Barra(activa);
  document.getElementById('pie').innerHTML = Pie();
  fetch('/api/cuenta/sesion', { credentials: 'same-origin' })
    .then(respuesta => respuesta.ok ? respuesta.json() : { sesion: null })
    .then(contenido => {
      document.getElementById('barra').innerHTML = BarraSesion(contenido.sesion, activa);
      marcarNavegacionActiva();
    })
    .catch(() => {
      document.getElementById('barra').innerHTML = BarraSesion(null, activa);
    });
}

function alternarMenu() {
  const nav = document.getElementById('navegacion');
  const boton = document.querySelector('.menu-movil');
  if (!nav || !boton) return;
  const abierto = nav.classList.toggle('abierto');
  boton.setAttribute('aria-expanded', String(abierto));
}

function cerrarMenu() {
  const nav = document.getElementById('navegacion');
  const boton = document.querySelector('.menu-movil');
  if (!nav || !boton) return;
  nav.classList.remove('abierto');
  boton.setAttribute('aria-expanded', 'false');
}

function marcarNavegacionActiva(vista) {
  const vistas = window.location.pathname.startsWith('/app2/')
    ? ['ofertas', 'publicar', 'postulantes', 'perfil']
    : ['empleos', 'postulaciones', 'guardados', 'perfil'];
  const predeterminada = vistas[0];
  const hash = window.location.hash.slice(1);
  const clave = vista || (vistas.includes(hash) ? hash : predeterminada);
  document.querySelectorAll('#navegacion [data-vista]').forEach(enlace => {
    enlace.classList.toggle('activo', enlace.dataset.vista === clave);
  });
}

async function cerrarSesionGlobal() {
  await fetch('/api/cuenta/salida', { method: 'POST', credentials: 'same-origin' });
  window.location.assign('/');
}
