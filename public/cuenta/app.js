let modoCuenta = 'ingreso';

function destinoDesdeUrl() {
  const destino = new URLSearchParams(window.location.search).get('destino');
  return destino && destino.startsWith('/') && !destino.startsWith('//') && !destino.includes('\\')
    ? destino
    : null;
}

function marcarErrores(errores) {
  document.querySelectorAll('.error').forEach(caja => caja.textContent = '');
  Object.entries(errores || {}).forEach(([id, mensaje]) => mostrarError(id, mensaje));
}

function dibujarCuenta() {
  armarMarco('');
  document.getElementById('app').innerHTML = `
    <div class="cuenta">
      <div class="cuenta-cabecera">
        <p class="etiqueta">${modoCuenta === 'ingreso' ? 'Bienvenido' : 'Crea tu cuenta'}</p>
        <h1>${modoCuenta === 'ingreso' ? 'Iniciar sesión' : 'Registrarse'}</h1>
      </div>
      ${modoCuenta === 'ingreso' ? formularioIngreso() : formularioRegistro()}
    </div>`;
}

function formularioIngreso() {
  return `
    <form onsubmit="event.preventDefault(); ingresarCuenta();">
      ${Campo('correo', 'Correo electrónico', 'email', { filtro: true })}
      ${Campo('clave', 'Contraseña', 'password')}
      <button type="submit" class="boton">Iniciar sesión</button>
      <button type="button" class="boton secundario" onclick="modoCuenta='registro'; dibujarCuenta();">Crear una cuenta</button>
      <small class="error" id="error-credenciales"></small>
    </form>`;
}

function formularioRegistro() {
  return `
    <form onsubmit="event.preventDefault(); registrarCuenta();">
      <fieldset class="tipo-cuenta">
        <legend>Tipo de cuenta</legend>
        <label><input type="radio" name="tipo" value="postulante" checked onchange="cambiarTipoRegistro()"> Postulante</label>
        <label><input type="radio" name="tipo" value="empresa" onchange="cambiarTipoRegistro()"> Empresa</label>
      </fieldset>
      ${Campo('correo', 'Correo electrónico', 'email', { filtro: true })}
      ${Campo('clave', 'Contraseña', 'password')}
      ${Campo('confirmacion', 'Confirmar contraseña', 'password')}
      <div id="campos-registro"></div>
      <div class="acciones">
        <button type="submit" class="boton">Crear cuenta</button>
        <button type="button" class="boton secundario" onclick="modoCuenta='ingreso'; dibujarCuenta();">Ya tengo cuenta</button>
      </div>
    </form>`;
}

function tipoRegistro() {
  const elegido = document.querySelector('input[name="tipo"]:checked');
  return elegido ? elegido.value : 'postulante';
}

function cambiarTipoRegistro() {
  const contenedor = document.getElementById('campos-registro');
  if (!contenedor) return;
  if (tipoRegistro() === 'empresa') {
    contenedor.innerHTML = `
      ${Campo('razonSocial', 'Razón social')}
      ${Campo('nombreComercial', 'Nombre comercial')}
      ${Campo('ruc', 'RUC', 'text', { maxlength: 11, pattern: '[0-9]{11}', inputmode: 'numeric' })}
      ${Selector('sector', 'Sector', SECTORES, { todas: 'Selecciona un sector' })}
      ${Selector('ciudad', 'Ciudad', CIUDADES, { todas: 'Selecciona una ciudad' })}`;
  } else {
    contenedor.innerHTML = `
      ${Campo('nombres', 'Nombres')}
      ${Campo('apellidos', 'Apellidos')}
      ${Campo('telefono', 'Celular', 'text', { opcional: true, maxlength: 9, pattern: '[0-9]{9}', inputmode: 'numeric' })}
      ${Selector('ciudad', 'Ciudad', CIUDADES, { todas: 'Selecciona una ciudad', valor: '' })}
      ${Campo('titular', 'Titular profesional', 'text', { opcional: true })}`;
  }
}

async function enviarCuenta(ruta, cuerpo) {
  const respuesta = await fetch(ruta, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo)
  });
  let contenido;
  try {
    contenido = await respuesta.json();
  } catch {
    throw new Error('No pudimos procesar la respuesta.');
  }
  if (!respuesta.ok) {
    const error = new Error(contenido.error || 'Revisa los datos ingresados.');
    error.errores = contenido.errores || null;
    throw error;
  }
  return contenido;
}

async function ingresarCuenta() {
  marcarErrores({});
  const boton = document.querySelector('form button[type="submit"]');
  boton.disabled = true;
  try {
    const resultado = await enviarCuenta('/api/cuenta/ingreso', {
      correo: valor('correo'),
      clave: valor('clave'),
      destino: destinoDesdeUrl()
    });
    window.location.assign(resultado.destino);
  } catch (error) {
    marcarErrores(error.errores);
    if (!error.errores) mostrarError('credenciales', error.message);
  } finally {
    boton.disabled = false;
  }
}

async function registrarCuenta() {
  marcarErrores({});
  const tipo = tipoRegistro();
  const cuerpo = {
    tipo,
    correo: valor('correo'),
    clave: valor('clave'),
    confirmacion: valor('confirmacion')
  };
  if (tipo === 'postulante') {
    cuerpo.nombres = valor('nombres');
    cuerpo.apellidos = valor('apellidos');
    cuerpo.telefono = valor('telefono');
    cuerpo.ciudad = valor('ciudad');
    cuerpo.titular = valor('titular');
  } else {
    cuerpo.razonSocial = valor('razonSocial');
    cuerpo.nombreComercial = valor('nombreComercial');
    cuerpo.ruc = valor('ruc');
    cuerpo.sector = valor('sector');
    cuerpo.ciudad = valor('ciudad');
  }

  const boton = document.querySelector('form button[type="submit"]');
  boton.disabled = true;
  try {
    const resultado = await enviarCuenta('/api/cuenta/registro', cuerpo);
    window.location.assign(resultado.destino);
  } catch (error) {
    marcarErrores(error.errores);
  } finally {
    boton.disabled = false;
  }
}

async function cerrarSesion() {
  await fetch('/api/cuenta/salida', { method: 'POST', credentials: 'same-origin' });
  window.location.assign('/');
}

async function iniciarCuenta() {
  if (window.location.search.includes('registro')) modoCuenta = 'registro';
  dibujarCuenta();
  if (modoCuenta === 'registro') cambiarTipoRegistro();
}

iniciarCuenta();
