// Fila de pestañas que navega usando el hash de la URL.
function Pestanas(lista, activa) {
  const botones = lista.map(([clave, texto]) =>
    `<a class="pestana ${clave === activa ? 'activa' : ''}" href="#${clave}">${texto}</a>`
  ).join('');
  return `<div class="pestanas">${botones}</div>`;
}
