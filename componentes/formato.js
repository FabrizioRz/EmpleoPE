// Funciones pequeñas para dar formato a textos, montos y fechas.

// Evita que el texto escrito por el usuario se interprete como HTML.
function esc(texto) {
  return String(texto ?? '').replace(/[&<>"']/g, caracter => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[caracter]));
}

function soles(monto) {
  return monto ? `S/ ${Number(monto).toLocaleString('es-PE')} al mes` : 'Sueldo a tratar';
}

// "Hoy", "Ayer", "Hace 3 días"...
function hace(fechaIso) {
  const dias = Math.floor((Date.now() - new Date(fechaIso).getTime()) / 86400000);
  if (dias <= 0) return 'Hoy';
  if (dias === 1) return 'Ayer';
  if (dias < 30) return `Hace ${dias} días`;
  const meses = Math.floor(dias / 30);
  return meses === 1 ? 'Hace 1 mes' : `Hace ${meses} meses`;
}

// Para buscar sin importar mayúsculas ni tildes: "Técnico" coincide con "tecnico".
function sinTildes(texto) {
  return String(texto ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}
