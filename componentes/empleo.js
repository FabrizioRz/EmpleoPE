// Tarjeta de una oferta en la lista de resultados.
// opciones: activa (resaltada), guardado, alVer ("verEmpleo('e1')") y alGuardar ("alternarGuardado('e1')").
function TarjetaEmpleo(empleo, opciones = {}) {
  const empresa = buscarEmpresa(empleo.empresaId);
  const resumen = empleo.descripcion.length > 110 ? `${empleo.descripcion.slice(0, 110)}…` : empleo.descripcion;
  const botonGuardar = opciones.alGuardar
    ? `<button type="button" class="guardar ${opciones.guardado ? 'activo' : ''}" title="${opciones.guardado ? 'Quitar de guardados' : 'Guardar oferta'}"
         onclick="event.stopPropagation(); ${opciones.alGuardar}">${opciones.guardado ? '★' : '☆'}</button>`
    : '';

  return `<article class="oferta ${opciones.activa ? 'activa' : ''}" tabindex="0"
      onclick="${opciones.alVer}" onkeydown="if (event.key === 'Enter' && event.target === this) ${opciones.alVer}">
    ${botonGuardar}
    <h3 class="titulo-oferta">${esc(empleo.titulo)}</h3>
    <p class="empresa">${esc(empresa ? empresa.nombreComercial : 'Empresa')}</p>
    <p class="datos-oferta">📍 ${esc(empleo.ciudad)} · ${esc(empleo.modalidad)}</p>
    <p class="sueldo">${soles(empleo.sueldo)}</p>
    <p class="resumen">${esc(resumen)}</p>
    <div class="chips"><span class="chip">${esc(empleo.contrato)}</span><span class="chip">${esc(empleo.area)}</span></div>
    <p class="fecha">${hace(empleo.fecha)}</p>
  </article>`;
}
