// Fila de pestañas. lista: [['clave', 'Texto'], ...]. Al hacer clic llama accion('clave').
function Pestanas(lista, activa, accion) {
  const botones = lista.map(([clave, texto]) =>
    `<button type="button" class="pestana ${clave === activa ? 'activa' : ''}" onclick="${accion}('${clave}')">${texto}</button>`
  ).join('');
  return `<div class="pestanas">${botones}</div>`;
}
