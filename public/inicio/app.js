async function iniciarInicio() {
  armarMarco('');
  document.getElementById('app').innerHTML = '<p class="vacio">Cargando portada...</p>';
  try {
    const respuesta = await fetch('/api/inicio', { credentials: 'same-origin' });
    const contenido = await respuesta.json();
    if (!respuesta.ok) throw new Error(contenido.error || 'No pudimos cargar la página.');
    datos.empleos = contenido.empleos;
    datos.empresas = contenido.empresas;
    pintarInicio(contenido);
  } catch (error) {
    document.getElementById('app').innerHTML = `
      <section class="portada"><h1>Encuentra tu próximo empleo en Perú</h1>
      <p class="caja-aviso">${esc(error.message)}</p></section>`;
  }
}

function buscarDesdeInicio() {
  const q = document.getElementById('inicioQ').value.trim();
  const ciudad = document.getElementById('inicioCiudad').value;
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (ciudad) params.set('ciudad', ciudad);
  window.location.assign('/app1/' + (params.toString() ? '?' + params.toString() : '') + '#empleos');
}

function pintarInicio(contenido) {
  document.getElementById('app').innerHTML = `
    <section class="portada">
      <div class="portada-contenido">
        <p class="etiqueta">Bolsa de trabajo peruana</p>
        <h1>Encuentra tu próximo empleo en Perú</h1>
        <p>Explora oportunidades reales y postula con un perfil profesional.</p>
        <div class="portada-ilustracion">
          <svg viewBox="0 0 420 300" role="img" aria-labelledby="ilustracion-titulo ilustracion-descripcion">
            <title id="ilustracion-titulo">Búsqueda de empleo en línea</title>
            <desc id="ilustracion-descripcion">Una persona revisa ofertas laborales en una laptop junto a tarjetas de empleo.</desc>
            <rect x="30" y="214" width="360" height="12" rx="6" fill="#dce8f8"/>
            <rect x="253" y="49" width="127" height="77" rx="12" fill="#fff" stroke="#bfd0e8" stroke-width="3"/>
            <rect x="269" y="66" width="48" height="8" rx="4" fill="#1f5fbf"/>
            <rect x="269" y="83" width="91" height="6" rx="3" fill="#d5dbe5"/>
            <rect x="269" y="98" width="70" height="6" rx="3" fill="#d5dbe5"/>
            <rect x="269" y="112" width="47" height="6" rx="3" fill="#88aee5"/>
            <rect x="283" y="139" width="112" height="63" rx="11" fill="#fff" stroke="#bfd0e8" stroke-width="3"/>
            <rect x="298" y="154" width="40" height="7" rx="3.5" fill="#1f5fbf"/>
            <rect x="298" y="170" width="78" height="6" rx="3" fill="#d5dbe5"/>
            <rect x="298" y="184" width="60" height="6" rx="3" fill="#d5dbe5"/>
            <path d="M75 209h202l-18 17H91z" fill="#17488f"/>
            <path d="M92 124h170a9 9 0 0 1 9 9v76H83v-76a9 9 0 0 1 9-9z" fill="#1f5fbf"/>
            <rect x="96" y="137" width="162" height="59" rx="4" fill="#e9f0fb"/>
            <rect x="108" y="148" width="65" height="7" rx="3.5" fill="#1f5fbf"/>
            <rect x="108" y="163" width="130" height="5" rx="2.5" fill="#b9c9de"/>
            <rect x="108" y="175" width="103" height="5" rx="2.5" fill="#b9c9de"/>
            <path d="M177 196h29l8 13h-45z" fill="#bfd0e8"/>
            <circle cx="133" cy="83" r="24" fill="#f2c7a5"/>
            <path d="M109 83c1-24 47-37 52 3l-8-7-11-18-28 11z" fill="#273c5a"/>
            <path d="M96 124c5-23 23-34 38-34s33 11 38 34z" fill="#4a8fcb"/>
            <path d="M109 115l-20 23 14 12 20-21M159 114l22 17-11 13-22-17" fill="#f2c7a5"/>
            <circle cx="342" cy="89" r="17" fill="none" stroke="#e0a100" stroke-width="7"/>
            <path d="m355 102 17 17" stroke="#e0a100" stroke-width="7" stroke-linecap="round"/>
            <path d="M57 63h35m-17-17v35" stroke="#88aee5" stroke-width="5" stroke-linecap="round"/>
          </svg>
        </div>
        <form class="buscador-inicio" onsubmit="event.preventDefault(); buscarDesdeInicio();">
          <label class="buscador-campo">Puesto o empresa
            <input id="inicioQ" type="search" placeholder="Ej. ventas, tecnología">
          </label>
          ${Selector('inicioCiudad', 'Ciudad', CIUDADES, { todas: 'Todo el Perú' })}
          <button type="submit" class="boton">Buscar empleos</button>
        </form>
      </div>
    </section>
    <section class="bloque">
      <p class="etiqueta">Qué es EmpleoPE</p>
      <h2>Conecta talento con oportunidades</h2>
      <p>EmpleoPE facilita la búsqueda de trabajo y ayuda a las empresas a publicar vacantes y gestionar postulaciones en un solo lugar.</p>
      <div class="cifras">
        <div><strong>${contenido.cifras.ofertas}</strong><span>ofertas publicadas</span></div>
        <div><strong>${contenido.cifras.empresas}</strong><span>empresas registradas</span></div>
        <div><strong>${contenido.cifras.ciudades}</strong><span>ciudades con ofertas</span></div>
      </div>
    </section>
    <section class="bloque servicios">
      ${Tarjeta('Para postulantes', '<p>Busca por puesto y ciudad, guarda ofertas y sigue el estado de tus postulaciones.</p><a class="boton" href="/app1/">Buscar empleo</a>')}
      ${Tarjeta('Para empresas', '<p>Publica vacantes, revisa perfiles y actualiza cada postulación.</p><a class="boton" href="/cuenta/?destino=%2Fapp2%2F">Ir al panel</a>')}
    </section>
    <section class="bloque">
      <p class="etiqueta">Cómo funciona</p>
      <h2>En tres pasos</h2>
      <div class="pasos">
        <div><strong>1</strong><h3>Crea tu cuenta</h3><p>Elige si buscas empleo o buscas talento.</p></div>
        <div><strong>2</strong><h3>Postula o publica</h3><p>Usa tu perfil o administra tus ofertas.</p></div>
        <div><strong>3</strong><h3>Haz seguimiento</h3><p>Revisa los estados y toma decisiones.</p></div>
      </div>
    </section>
    <section class="bloque">
      <p class="etiqueta">Ofertas recientes</p>
      <h2>Oportunidades disponibles</h2>
      <div class="inicio-ofertas">
        ${contenido.empleos.map(oferta => TarjetaEmpleo(oferta, {
          activa: false,
          alVer: `window.location.href='/app1/?q=${encodeURIComponent(oferta.titulo)}#empleos'`
        })).join('') || '<p class="vacio">No hay ofertas publicadas.</p>'}
      </div>
    </section>
    <section class="llamado"><h2>Da el siguiente paso</h2><p>Regístrate y comienza a usar EmpleoPE.</p><a class="boton" href="/cuenta/?registro=1">Crear cuenta</a></section>
  `;
}

iniciarInicio();
