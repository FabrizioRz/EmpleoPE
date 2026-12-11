function Tarjeta(titulo, contenido) {
  return `<section class="tarjeta">${titulo ? `<h3>${titulo}</h3>` : ''}${contenido}</section>`;
}
