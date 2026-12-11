// Campo de texto, número, fecha o área de texto con su mensaje de error.
// opciones: maxlength, pattern, inputmode, placeholder, valor, soloLectura,
//           opcional (muestra "(opcional)") y filtro (campo de búsqueda, sin "required").
function Campo(id, etiqueta, tipo = 'text', opciones = {}) {
  const atributos = [
    `id="${id}"`,
    `name="${id}"`,
    `aria-describedby="error-${id}"`
  ];

  if (!opciones.opcional && !opciones.filtro) atributos.push('required');
  if (opciones.maxlength) atributos.push(`maxlength="${opciones.maxlength}"`);
  if (opciones.placeholder) atributos.push(`placeholder="${esc(opciones.placeholder)}"`);
  if (opciones.soloLectura) atributos.push('readonly');

  const marca = opciones.opcional ? ' <span class="opcional">(opcional)</span>' : '';
  const valor = opciones.valor ?? '';
  let control;

  if (tipo === 'textarea') {
    control = `<textarea ${atributos.join(' ')} rows="4">${esc(valor)}</textarea>`;
  } else {
    atributos.unshift(`type="${tipo}"`);
    if (tipo === 'number') {
      atributos.push('min="0"', 'step="any"', 'inputmode="decimal"');
    }
    if (opciones.pattern) atributos.push(`pattern="${opciones.pattern}"`);
    if (opciones.inputmode) atributos.push(`inputmode="${opciones.inputmode}"`);
    if (valor !== '') atributos.push(`value="${esc(valor)}"`);
    control = `<input ${atributos.join(' ')}>`;
  }

  return `<label class="campo" for="${id}">${etiqueta}${marca}
    ${control}
    <small class="error" id="error-${id}"></small>
  </label>`;
}

// ---- Funciones para leer y validar lo que escribió el usuario ----

function valor(id) {
  return document.getElementById(id).value.trim();
}

function mostrarError(id, mensaje) {
  document.getElementById(`error-${id}`).textContent = mensaje;
}

// Devuelve el monto como número, o null si hay un error (ya mostrado bajo el campo).
// Si el campo es opcional y está vacío devuelve 0.
function leerMonto(id, etiqueta, obligatorio = true) {
  const texto = valor(id);
  if (!texto) {
    if (!obligatorio) return 0;
    mostrarError(id, 'Este campo es obligatorio.');
    return null;
  }
  if (Number(texto) < 0) {
    mostrarError(id, 'El monto no puede ser negativo.');
    return null;
  }
  if (!/^\d+(?:\.\d{1,2})?$/.test(texto)) {
    mostrarError(id, `Ingresa un monto válido para ${etiqueta}.`);
    return null;
  }
  return Number(texto);
}
