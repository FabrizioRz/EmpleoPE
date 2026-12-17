// Lista desplegable.
// opciones: ['Lima', 'Trujillo'] o pares [valor, texto] como [['reciente', 'Más recientes']].
// config: valor (seleccionado), todas (texto de la primera opción vacía) y alCambiar (acción).
function Selector(id, etiqueta, opciones, config = {}) {
  const lista = opciones.map(opcion => Array.isArray(opcion) ? opcion : [opcion, opcion]);
  if (config.todas) lista.unshift(['', config.todas]);

  const items = lista.map(([valorOpcion, texto]) =>
    `<option value="${esc(valorOpcion)}"${valorOpcion === config.valor ? ' selected' : ''}>${esc(texto)}</option>`
  ).join('');
  const cambio = config.alCambiar ? ` onchange="${config.alCambiar}"` : '';

  return `<label class="campo" for="${id}">${etiqueta}
    <select id="${id}" name="${id}"${cambio} aria-describedby="error-${id}">${items}</select>
    <small class="error" id="error-${id}"></small>
  </label>`;
}
