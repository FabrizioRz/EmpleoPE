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
      <div>
        <p class="etiqueta">Bolsa de trabajo peruana</p>
        <h1>Encuentra tu próximo empleo en Perú</h1>
        <p>Explora oportunidades reales y postula con un perfil profesional.</p>
        <form class="buscador-inicio" onsubmit="event.preventDefault(); buscarDesdeInicio();">
          <label>Puesto o empresa
            <input id="inicioQ" type="search" placeholder="Ej. ventas, tecnología">
          </label>
          ${Selector('inicioCiudad', 'Ciudad', CIUDADES, { todas: 'Todo el Perú' })}
          <button type="submit" class="boton">Buscar empleos</button>
        </form>
      </div>
      <div class="portada-diseno" aria-hidden="true">
        <div class="portada-circulo"></div>
      </div>
    </section>
    <section class="bloque">
      <p class="etiqueta">Qué es EmpleoPE</p>
      <h2>Conecta talento con oportunidades</h2>
      <p>EmpleoPE facilita la búsqueda de trabajo y ayuda a las empresas a publicar vacantes y gestionar postulaciones en un solo lugar.</p>
      <div class="cifras">
        <div><strong>${contenido.cifras.ofertas}</strong><span>ofertas publicadas</span></div>
        <div><strong>${contenido.cifras.empresas}</strong><span>empresas registradas</span></div>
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
