// Barra superior y pie de página compartidos por todas las pantallas.
function Barra(activa) {
  const enlace = (clave, direccion, texto) =>
    `<a href="${direccion}" class="${clave === activa ? 'activo' : ''}">${texto}</a>`;
  return `<div class="barra">
    <a class="marca" href="/">Empleo<span>PE</span></a>
    <nav>
      ${enlace('app1', '/app1/', 'Buscar empleo')}
      ${enlace('app2', '/app2/', 'Soy empresa')}
    </nav>
  </div>`;
}

function Pie() {
  return `<div class="pie">
    <span>EmpleoPE · proyecto académico con datos de demostración</span>
    ${Boton('Restablecer datos de ejemplo', 'restablecerDatos()', 'enlace')}
  </div>`;
}

function restablecerDatos() {
  if (!confirm('Se borrarán tus cambios y volverán los datos de ejemplo. ¿Continuar?')) return;
  reiniciarDatos();
  window.location.href = '/';
}

// Dibuja la barra y el pie. Cada app lo llama una vez al empezar.
function armarMarco(activa) {
  document.getElementById('barra').innerHTML = Barra(activa);
  document.getElementById('pie').innerHTML = Pie();
}
