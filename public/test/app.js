// Test de competencias laborales (30 ítems, 5 dimensiones).
// Todo se calcula en el navegador: las respuestas no se envían ni se guardan.

const POR_DIMENSION = 6;

const estado = {
  vista: 'inicio',        // 'inicio' | 'preguntas' | 'resultados'
  puesto: '',
  modo: 'bloque',         // 'bloque' (una dimensión) | 'una' (un ítem a la vez)
  bloque: 0,
  indice: 0,
  respuestas: {},         // { idItem: 1..5 }
  resaltarFaltantes: false,
  mensaje: '',
  resultado: null
};

function iniciarTest() {
  armarMarco('test');
  const parametros = new URLSearchParams(window.location.search);
  estado.puesto = (parametros.get('puesto') || '').trim().slice(0, 80);
  pintar();
}

function pintar() {
  const contenedor = document.getElementById('app');
  if (estado.vista === 'inicio') contenedor.innerHTML = vistaInicio();
  if (estado.vista === 'preguntas') contenedor.innerHTML = vistaPreguntas();
  if (estado.vista === 'resultados') contenedor.innerHTML = vistaResultados();
}

function subirAlInicio() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------- Clasificación y colores ---------- */

function clasificar(porcentaje) {
  if (porcentaje >= 85) return { nivel: 'Sobresaliente', clase: 'sobresaliente' };
  if (porcentaje >= 65) return { nivel: 'Alto', clase: 'alto' };
  if (porcentaje >= 45) return { nivel: 'Moderado', clase: 'moderado' };
  return { nivel: 'Bajo', clase: 'bajo' };
}

function dimensionDeItem(item) {
  return DIMENSIONS[item.dimIndex];
}

/* ---------- Vista 1: inicio ---------- */

function vistaInicio() {
  const dimensiones = DIMENSIONS.map((dimension, i) => `
    <div class="ev-dim">
      <strong>${i + 1}. ${esc(dimension.title)}</strong>
      <span>${esc(dimension.subtitle.split(':')[1] ? dimension.subtitle.split(':')[1].trim() : dimension.subtitle)}</span>
    </div>`).join('');

  return `
    <header class="encabezado">
      <p class="etiqueta">Postulantes</p>
      <h1>Test de competencias laborales</h1>
      <p>30 afirmaciones, 5 dimensiones y unos 8–10 minutos. Al final verás tu compatibilidad con el puesto que buscas y consejos para mejorar.</p>
    </header>

    <section class="tarjeta">
      <h3>Qué mide el test</h3>
      <p class="umbral">Se basa en el modelo de los Cinco Grandes factores, la inteligencia emocional y la autoeficacia, según <em>Psicología del Trabajo</em> de Arnold y Randall (5.ª ed.).</p>
      <div class="ev-dims">${dimensiones}</div>
    </section>

    <section class="tarjeta">
      <h3>Antes de empezar</h3>
      <ul class="ev-lista">
        <li><strong>Participación voluntaria.</strong> Conoces el propósito, la duración y las dimensiones evaluadas.</li>
        <li><strong>Privacidad.</strong> Tus respuestas se procesan en tu navegador; EmpleoPE no las guarda ni las envía a empresas.</li>
        <li><strong>Uso orientativo.</strong> Ningún test decide por sí solo una contratación: sirve para conocerte y preparar entrevistas.</li>
        <li><strong>No hay respuestas correctas ni incorrectas.</strong> Responde según cómo te comportas normalmente en el trabajo o en tus estudios.</li>
      </ul>
    </section>

    <section class="tarjeta">
      <form onsubmit="event.preventDefault(); comenzarTest();" novalidate>
        <div class="campo">
          <label for="evPuesto">Puesto o área al que postulas</label>
          <input id="evPuesto" name="evPuesto" type="text" maxlength="80" value="${esc(estado.puesto)}" placeholder="Ej. Atención al cliente, Analista contable" aria-describedby="error-evPuesto" oninput="limpiarErrorPuesto()">
          <p class="error" id="error-evPuesto"></p>
          <p class="umbral">Con este dato se ponderan las competencias más importantes para el puesto y se calcula tu compatibilidad.</p>
        </div>
        <label class="ev-consentimiento">
          <input type="checkbox" id="evConsentimiento" onchange="limpiarErrorConsentimiento()">
          <span>He leído las condiciones y acepto participar voluntariamente en esta evaluación.</span>
        </label>
        <p class="error" id="error-evConsentimiento"></p>
        <div class="acciones">
          <button type="submit" class="boton">Comenzar test</button>
          <a class="boton secundario" href="/app1/">Volver a las ofertas</a>
        </div>
      </form>
    </section>`;
}

function limpiarErrorPuesto() {
  const error = document.getElementById('error-evPuesto');
  if (error) error.textContent = '';
}

function limpiarErrorConsentimiento() {
  const error = document.getElementById('error-evConsentimiento');
  if (error) error.textContent = '';
}

function comenzarTest() {
  const puesto = document.getElementById('evPuesto').value.trim();
  const acepto = document.getElementById('evConsentimiento').checked;
  let hayError = false;

  if (!puesto) {
    document.getElementById('error-evPuesto').textContent = 'Escribe el puesto o área al que postulas.';
    document.getElementById('evPuesto').focus();
    hayError = true;
  }
  if (!acepto) {
    document.getElementById('error-evConsentimiento').textContent = 'Debes aceptar para iniciar el test.';
    hayError = true;
  }
  if (hayError) return;

  estado.puesto = puesto;
  estado.respuestas = {};
  estado.bloque = 0;
  estado.indice = 0;
  estado.resaltarFaltantes = false;
  estado.mensaje = '';
  estado.resultado = null;
  estado.vista = 'preguntas';
  pintar();
  subirAlInicio();
}

/* ---------- Vista 2: preguntas ---------- */

function itemsVisibles() {
  return estado.modo === 'bloque'
    ? QUESTIONS.filter(item => item.dimIndex === estado.bloque)
    : [QUESTIONS[estado.indice]];
}

function dimensionActiva() {
  return estado.modo === 'bloque' ? estado.bloque : QUESTIONS[estado.indice].dimIndex;
}

function vistaPreguntas() {
  const respondidas = Object.keys(estado.respuestas).length;
  const porcentaje = Math.round((respondidas / QUESTIONS.length) * 100);
  const activa = dimensionActiva();
  const dimension = DIMENSIONS[activa];
  const ultimo = estado.modo === 'bloque'
    ? estado.bloque === DIMENSIONS.length - 1
    : estado.indice === QUESTIONS.length - 1;
  const primero = estado.modo === 'bloque' ? estado.bloque === 0 : estado.indice === 0;
  const etiquetaSiguiente = ultimo
    ? 'Finalizar y ver resultados'
    : (estado.modo === 'bloque' ? 'Siguiente dimensión' : 'Siguiente');
  const etiquetaDimension = estado.modo === 'bloque'
    ? `Dimensión ${activa + 1} de ${DIMENSIONS.length}`
    : `Ítem ${estado.indice + 1} de ${QUESTIONS.length} · Dimensión ${activa + 1}`;

  const pildoras = DIMENSIONS.map((d, i) => {
    const hechas = QUESTIONS.filter(q => q.dimIndex === i && estado.respuestas[q.id]).length;
    const clases = ['ev-pildora'];
    if (i === activa) clases.push('activa');
    else if (hechas === POR_DIMENSION) clases.push('completa');
    return `<button type="button" class="${clases.join(' ')}" onclick="irADimension(${i})">
      <span class="ev-pildora-num">D${i + 1} <b>${hechas}/${POR_DIMENSION}</b></span>
      <span class="ev-pildora-nombre">${esc(d.shortTitle)}</span>
    </button>`;
  }).join('');

  const tarjetas = itemsVisibles().map(item => {
    const elegida = estado.respuestas[item.id];
    const falta = estado.resaltarFaltantes && !elegida;
    const opciones = LIKERT_OPTIONS.map(opcion => `
      <button type="button" class="ev-opcion ${elegida === opcion.value ? 'elegida' : ''}" aria-pressed="${elegida === opcion.value}" onclick="responder(${item.id}, ${opcion.value})">
        <span class="ev-opcion-num">${opcion.short}</span>
        <span>${esc(opcion.label)}</span>
      </button>`).join('');
    return `
      <section class="tarjeta ev-item ${falta ? 'falta' : ''}" id="item-${item.id}">
        <div class="ev-item-texto">
          <span class="ev-item-num">${item.id}</span>
          <p>${esc(item.text)}</p>
          ${elegida ? '<span class="insignia seleccionado">Respondida</span>' : ''}
        </div>
        <div class="ev-opciones" role="group" aria-label="Respuesta al ítem ${item.id}">${opciones}</div>
      </section>`;
  }).join('');

  return `
    <header class="encabezado">
      <p class="etiqueta">${esc(etiquetaDimension)}</p>
      <h1>${esc(dimension.title)}</h1>
      <p>${esc(dimension.subtitle)}</p>
    </header>

    <section class="tarjeta">
      <div class="ev-progreso-cabecera">
        <strong>${respondidas} de ${QUESTIONS.length} respondidas (${porcentaje}%)</strong>
        <div class="ev-modo" role="group" aria-label="Modo de navegación">
          <button type="button" class="${estado.modo === 'bloque' ? 'activo' : ''}" onclick="cambiarModo('bloque')">Por dimensión</button>
          <button type="button" class="${estado.modo === 'una' ? 'activo' : ''}" onclick="cambiarModo('una')">Una por una</button>
        </div>
      </div>
      <div class="ev-barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${porcentaje}"><div style="width:${porcentaje}%"></div></div>
      <div class="ev-pildoras">${pildoras}</div>
    </section>

    ${estado.mensaje ? `<p class="caja-aviso ev-alerta" role="alert">${esc(estado.mensaje)}</p>` : ''}
    ${tarjetas}

    <div class="acciones ev-navegacion">
      <button type="button" class="boton secundario" onclick="anterior()" ${primero ? 'disabled' : ''}>Anterior</button>
      <button type="button" class="boton" onclick="siguiente()">${etiquetaSiguiente}</button>
    </div>`;
}

function responder(idItem, valor) {
  estado.respuestas[idItem] = valor;
  const faltan = itemsVisibles().some(item => !estado.respuestas[item.id]);
  if (!faltan) {
    estado.resaltarFaltantes = false;
    estado.mensaje = '';
  }
  pintar();
}

function irADimension(indice) {
  estado.resaltarFaltantes = false;
  estado.mensaje = '';
  if (estado.modo === 'bloque') estado.bloque = indice;
  else estado.indice = indice * POR_DIMENSION;
  pintar();
  subirAlInicio();
}

function cambiarModo(modo) {
  if (estado.modo === modo) return;
  estado.resaltarFaltantes = false;
  estado.mensaje = '';
  if (modo === 'bloque') {
    estado.bloque = QUESTIONS[estado.indice].dimIndex;
  } else {
    const delBloque = QUESTIONS.filter(q => q.dimIndex === estado.bloque);
    const primeraPendiente = delBloque.find(q => !estado.respuestas[q.id]) || delBloque[0];
    estado.indice = QUESTIONS.findIndex(q => q.id === primeraPendiente.id);
  }
  estado.modo = modo;
  pintar();
}

function anterior() {
  estado.resaltarFaltantes = false;
  estado.mensaje = '';
  if (estado.modo === 'bloque' && estado.bloque > 0) estado.bloque--;
  else if (estado.modo === 'una' && estado.indice > 0) estado.indice--;
  else return;
  pintar();
  subirAlInicio();
}

function siguiente() {
  const faltantes = itemsVisibles().filter(item => !estado.respuestas[item.id]);
  if (faltantes.length) {
    estado.resaltarFaltantes = true;
    estado.mensaje = faltantes.length === 1
      ? `Falta responder el ítem ${faltantes[0].id}. Elige una opción para continuar.`
      : `Faltan ${faltantes.length} ítems en esta dimensión (${faltantes.map(f => f.id).join(', ')}).`;
    pintar();
    const tarjeta = document.getElementById(`item-${faltantes[0].id}`);
    if (tarjeta) tarjeta.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  estado.resaltarFaltantes = false;
  estado.mensaje = '';

  if (estado.modo === 'bloque') {
    if (estado.bloque < DIMENSIONS.length - 1) estado.bloque++;
    else return finalizar();
  } else {
    if (estado.indice < QUESTIONS.length - 1) estado.indice++;
    else return finalizar();
  }
  pintar();
  if (estado.modo === 'bloque') subirAlInicio();
}

/* ---------- Cálculo ---------- */

function calcularResultados() {
  return DIMENSIONS.map((dimension, indice) => {
    const items = QUESTIONS.filter(q => q.dimIndex === indice);
    // Los ítems inversos se puntúan como 6 - respuesta. Rango por dimensión: 6 a 30.
    const suma = items.reduce((total, q) => {
      const valor = estado.respuestas[q.id];
      return total + (q.reverse ? 6 - valor : valor);
    }, 0);
    const porcentaje = Math.round(((suma - 6) / 24) * 100);
    return { ...dimension, indice, suma, porcentaje, ...clasificar(porcentaje) };
  });
}

// Pesos: [Responsabilidad, Estabilidad, Interpersonal, Apertura, Autoeficacia]
function calcularCompatibilidad(puesto, resultados) {
  const texto = sinTildes(puesto);
  let pesos = [0.22, 0.20, 0.20, 0.18, 0.20];
  let perfil = 'Perfil competencial integral';

  if (/(gerent|director|lider|jefe|coordinador|supervisor|project|scrum|agile)/.test(texto)) {
    pesos = [0.20, 0.22, 0.23, 0.15, 0.20];
    perfil = 'Liderazgo, gestión y coordinación de equipos';
  } else if (/(venta|comercial|cliente|soporte|atencion|rrhh|recursos humanos|talento|psicolog|comunicacion|marketing)/.test(texto)) {
    pesos = [0.16, 0.22, 0.28, 0.16, 0.18];
    perfil = 'Orientación interpersonal, servicio e influencia';
  } else if (/(operacion|finanz|contab|auditor|calidad|logistica|analista|administr|legal|ingenier|datos)/.test(texto)) {
    pesos = [0.28, 0.22, 0.14, 0.16, 0.20];
    perfil = 'Precisión operativa, análisis y rigor técnico';
  } else if (/(disen|\bux\b|\bui\b|innovacion|desarroll|software|\bti\b|tecnologia|creativ|investigacion|producto)/.test(texto)) {
    pesos = [0.18, 0.18, 0.16, 0.28, 0.20];
    perfil = 'Innovación, pensamiento divergente y adaptabilidad';
  }

  const puntaje = Math.round(resultados.reduce((total, r, i) => total + r.porcentaje * pesos[i], 0));
  let nivel = 'Compatibilidad moderada';
  let clase = 'moderado';
  let color = '#b9770e';
  let resumen = `Tu perfil muestra un ajuste parcial (${puntaje}%) con “${puesto}”. Tienes bases funcionales; reforzar las competencias clave del puesto aumentará tu efectividad.`;

  if (puntaje >= 82) {
    nivel = 'Compatibilidad muy alta'; clase = 'sobresaliente'; color = '#1d7a46';
    resumen = `Excelente alineación con el puesto (${puntaje}%). Tus disposiciones y tu manejo emocional responden muy bien a lo que exige “${puesto}”.`;
  } else if (puntaje >= 65) {
    nivel = 'Compatibilidad alta'; clase = 'alto'; color = '#1f5fbf';
    resumen = `Buen nivel de ajuste (${puntaje}%) con “${puesto}”. Tienes fortalezas en las dimensiones prioritarias del rol y poco margen de mejora pendiente.`;
  } else if (puntaje < 45) {
    nivel = 'Compatibilidad en desarrollo'; clase = 'bajo'; color = '#c0392b';
    resumen = `El ajuste actual (${puntaje}%) muestra brechas frente a lo que suele pedir “${puesto}”. El plan de mejora de abajo te ayudará a fortalecer los hábitos clave.`;
  }

  return { puntaje, nivel, clase, color, resumen, perfil, pesos };
}

function finalizar() {
  const sinResponder = QUESTIONS.filter(q => !estado.respuestas[q.id]);
  if (sinResponder.length) {
    estado.modo = 'bloque';
    estado.bloque = sinResponder[0].dimIndex;
    estado.resaltarFaltantes = true;
    estado.mensaje = `Aún quedan ${sinResponder.length} ítems sin responder (empezando por el ${sinResponder[0].id}).`;
    pintar();
    return;
  }

  const resultados = calcularResultados();
  const promedio = Math.round(resultados.reduce((total, r) => total + r.porcentaje, 0) / resultados.length);
  estado.resultado = {
    resultados,
    promedio,
    compatibilidad: calcularCompatibilidad(estado.puesto, resultados),
    fecha: new Date().toLocaleDateString('es-PE', { year: 'numeric', month: 'long', day: 'numeric' })
  };
  estado.vista = 'resultados';
  pintar();
  subirAlInicio();
}

/* ---------- Vista 3: resultados ---------- */

function vistaResultados() {
  const { resultados, promedio, compatibilidad, fecha } = estado.resultado;
  return `
    <header class="encabezado">
      <p class="etiqueta">Resultados</p>
      <h1>${esc(estado.puesto)}</h1>
      <p>${esc(fecha)} · Promedio global: ${promedio}%</p>
    </header>

    ${seccionCompatibilidad(compatibilidad, resultados)}

    <div class="ev-dos">
      <section class="tarjeta"><h3>Perfil competencial</h3>${radar(resultados)}</section>
      <section class="tarjeta"><h3>Puntaje por dimensión</h3>${barras(resultados)}</section>
    </div>

    ${seccionFortalezas(resultados)}
    ${seccionMejora(resultados)}
    ${seccionDetalle(resultados)}

    <p class="umbral">Este informe es orientativo. Ningún test decide por sí solo una contratación: úsalo para conocerte mejor y preparar tus entrevistas.</p>
    <div class="acciones ev-noimprimir">
      <button type="button" class="boton" onclick="window.print()">Imprimir o guardar en PDF</button>
      <button type="button" class="boton secundario" onclick="repetirTest()">Repetir test</button>
      <a class="boton secundario" href="/app1/">Buscar empleos</a>
    </div>`;
}

function seccionCompatibilidad(c, resultados) {
  const circunferencia = 2 * Math.PI * 50;
  const desplazamiento = (circunferencia - (c.puntaje / 100) * circunferencia).toFixed(2);
  const etiquetas = resultados.map((r, i) =>
    `<span class="chip">${esc(r.shortTitle)}: peso ${Math.round(c.pesos[i] * 100)}%</span>`).join('');
  return `
    <section class="tarjeta ev-compat">
      <div class="ev-anillo" aria-label="Compatibilidad ${c.puntaje}%">
        <svg viewBox="0 0 120 120" width="140" height="140" role="img">
          <circle cx="60" cy="60" r="50" fill="none" stroke="#e8edf5" stroke-width="10"/>
          <circle cx="60" cy="60" r="50" fill="none" stroke="${c.color}" stroke-width="10" stroke-linecap="round"
            stroke-dasharray="${circunferencia.toFixed(2)}" stroke-dashoffset="${desplazamiento}" transform="rotate(-90 60 60)"/>
        </svg>
        <strong>${c.puntaje}%</strong>
      </div>
      <div>
        <p class="etiqueta">Compatibilidad con el puesto</p>
        <h3>${esc(estado.puesto)} <span class="ev-nivel ${c.clase}">${esc(c.nivel)}</span></h3>
        <p>${esc(c.resumen)}</p>
        <p class="umbral"><strong>Perfil de ponderación:</strong> ${esc(c.perfil)}</p>
        <div class="chips">${etiquetas}</div>
      </div>
    </section>`;
}

function barras(resultados) {
  return resultados.map(r => `
    <div class="ev-barra-fila">
      <div class="ev-barra-texto">
        <span>${r.indice + 1}. ${esc(r.title)}</span>
        <span><b>${r.porcentaje}%</b> <span class="ev-nivel ${r.clase}">${r.nivel}</span></span>
      </div>
      <div class="ev-barra"><div class="${r.clase}" style="width:${r.porcentaje}%"></div></div>
    </div>`).join('');
}

function radar(resultados) {
  const cx = 230, cy = 170, radioMax = 105, total = resultados.length;
  const punto = (i, pct) => {
    const angulo = (Math.PI * 2 * i) / total - Math.PI / 2;
    const r = (pct / 100) * radioMax;
    return { x: cx + r * Math.cos(angulo), y: cy + r * Math.sin(angulo) };
  };
  const fmt = p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  let svg = '';

  [25, 50, 75, 100].forEach(nivel => {
    svg += `<polygon points="${resultados.map((_, i) => fmt(punto(i, nivel))).join(' ')}" fill="none" stroke="#e1e6ee" stroke-width="1"/>`;
  });

  resultados.forEach((r, i) => {
    const borde = punto(i, 100);
    svg += `<line x1="${cx}" y1="${cy}" x2="${borde.x.toFixed(1)}" y2="${borde.y.toFixed(1)}" stroke="#d5dbe5" stroke-width="1"/>`;
    const etiqueta = punto(i, 125);
    const ancla = etiqueta.x < cx - 15 ? 'end' : etiqueta.x > cx + 15 ? 'start' : 'middle';
    svg += `<text x="${etiqueta.x.toFixed(1)}" y="${etiqueta.y.toFixed(1)}" text-anchor="${ancla}" font-size="12" font-weight="600" fill="#202b3b">${esc(r.shortTitle)}</text>
      <text x="${etiqueta.x.toFixed(1)}" y="${(etiqueta.y + 15).toFixed(1)}" text-anchor="${ancla}" font-size="12" font-weight="700" fill="#1f5fbf">${r.porcentaje}%</text>`;
  });

  const puntos = resultados.map((r, i) => punto(i, Math.max(r.porcentaje, 5)));
  svg += `<polygon points="${puntos.map(fmt).join(' ')}" fill="rgba(31,95,191,0.2)" stroke="#1f5fbf" stroke-width="2.5" stroke-linejoin="round"/>`;
  puntos.forEach(p => {
    svg += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="#1d7a46" stroke="#fff" stroke-width="1.5"/>`;
  });

  return `<svg class="ev-radar" viewBox="0 0 460 340" role="img" aria-label="Gráfico radar de las cinco dimensiones">${svg}</svg>`;
}

function seccionFortalezas(resultados) {
  const ordenadas = [...resultados].sort((a, b) => b.porcentaje - a.porcentaje);
  const fuertes = ordenadas.slice(0, 2);
  const debiles = [...ordenadas].reverse().slice(0, 2);

  const tarjetaFuerte = r => `
    <div class="ev-bloque verde">
      <div class="ev-bloque-cabecera"><strong>${esc(r.title)}</strong><span>${r.porcentaje}% · ${r.nivel}</span></div>
      <p>${esc(r.highDesc)}</p>
    </div>`;

  const tarjetaDebil = r => {
    const texto = r.porcentaje >= 65
      ? `Aunque tu nivel es ${r.nivel.toLowerCase()} (${r.porcentaje}%), es tu dimensión menos predominante; potenciarla equilibrará tu perfil.`
      : r.porcentaje >= 45 ? r.midDesc : r.lowDesc;
    return `
    <div class="ev-bloque naranja">
      <div class="ev-bloque-cabecera"><strong>${esc(r.title)}</strong><span>${r.porcentaje}% · ${r.nivel}</span></div>
      <p>${esc(texto)}</p>
    </div>`;
  };

  return `
    <div class="ev-dos">
      <section class="tarjeta"><h3>Tus fortalezas</h3>${fuertes.map(tarjetaFuerte).join('')}</section>
      <section class="tarjeta"><h3>Áreas para desarrollar</h3>${debiles.map(tarjetaDebil).join('')}</section>
    </div>`;
}

function seccionMejora(resultados) {
  const prioridades = [...resultados].sort((a, b) => a.porcentaje - b.porcentaje).slice(0, 3);
  const etiquetas = ['Prioridad 1 · Mayor impacto', 'Prioridad 2 · Consolidación', 'Prioridad 3 · Optimización continua'];
  const tarjetas = prioridades.map((r, i) => `
    <div class="ev-bloque ${r.porcentaje < 50 ? 'naranja' : ''}">
      <div class="ev-bloque-cabecera"><small>${etiquetas[i]}</small><span>Actual: ${r.porcentaje}%</span></div>
      <h4>${esc(r.title)}</h4>
      <ul class="ev-lista">${r.improvementTips.map(consejo => `<li>${esc(consejo)}</li>`).join('')}</ul>
    </div>`).join('');
  return `
    <section class="tarjeta">
      <h3>Cómo mejorar para ${esc(estado.puesto)}</h3>
      <p class="umbral">Consejos prácticos para tus tres dimensiones con menor puntaje.</p>
      ${tarjetas}
    </section>`;
}

function seccionDetalle(resultados) {
  const articulos = resultados.map(r => {
    const texto = r.porcentaje >= 65 ? r.highDesc : r.porcentaje >= 45 ? r.midDesc : r.lowDesc;
    return `
      <article class="ev-detalle">
        <div class="ev-bloque-cabecera">
          <div><small>Dimensión ${r.indice + 1}</small><h4>${esc(r.title)}</h4></div>
          <span>${r.porcentaje}% <span class="ev-nivel ${r.clase}">${r.nivel}</span></span>
        </div>
        <p>${esc(texto)}</p>
        <p class="umbral"><strong>Fundamento teórico:</strong> ${esc(r.theoryRef)}</p>
        <h5>Indicadores de conducta observables</h5>
        <ul class="ev-lista">${r.behavioralIndicators.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
        <h5>Pregunta de entrevista para practicar</h5>
        <p class="umbral"><em>${esc(r.interviewQuestion)}</em></p>
      </article>`;
  }).join('');
  return `<section class="tarjeta"><h3>Análisis detallado por dimensión</h3>${articulos}</section>`;
}

function repetirTest() {
  estado.vista = 'inicio';
  estado.respuestas = {};
  estado.resultado = null;
  estado.bloque = 0;
  estado.indice = 0;
  estado.mensaje = '';
  pintar();
  subirAlInicio();
}

iniciarTest();
