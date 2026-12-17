// Tarjeta de una oferta en la lista de resultados.
// opciones: activa (resaltada), guardado, alVer ("verEmpleo('e1')") y alGuardar ("alternarGuardado('e1')").
function TarjetaEmpleo(empleo, opciones = {}) {
  const empresa = buscarEmpresa(empleo.empresaId);
  const resumen = empleo.descripcion.length > 110 ? `${empleo.descripcion.slice(0, 110)}…` : empleo.descripcion;
  const estrella = 'M12 17.27l6.18 3.73-1.64-7.03L21.5 9.24l-7.19-.61L12 2 9.69 8.63l-7.19.61 4.96 4.73L5.82 21z';
  const botonGuardar = opciones.alGuardar
    ? `<button type="button" class="guardar ${opciones.guardado ? 'activo' : ''}" title="${opciones.guardado ? 'Quitar de guardados' : 'Guardar oferta'}"
         onclick="event.stopPropagation(); ${opciones.alGuardar}" aria-label="${opciones.guardado ? 'Quitar de guardados' : 'Guardar oferta'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${estrella}" fill="${opciones.guardado ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></button>`
    : '';

  return `<article class="oferta ${opciones.activa ? 'activa' : ''}" tabindex="0"
      onclick="${opciones.alVer}" onkeydown="if (event.key === 'Enter' && event.target === this) ${opciones.alVer}">
    ${botonGuardar}
    <h3 class="titulo-oferta">${esc(empleo.titulo)}</h3>
    <p class="empresa">${esc(empresa ? empresa.nombreComercial : 'Empresa')}</p>
    <p class="datos-oferta"><svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5z"/></svg> ${esc(empleo.ciudad)} · ${esc(empleo.modalidad)}</p>
    <p class="sueldo">${soles(empleo.sueldo)}</p>
    <p class="resumen">${esc(resumen)}</p>
    <div class="chips"><span class="chip">${esc(empleo.contrato)}</span><span class="chip">${esc(empleo.area)}</span></div>
    <p class="fecha">${hace(empleo.fecha)}</p>
  </article>`;
}
