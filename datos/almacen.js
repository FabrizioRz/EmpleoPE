// "Base de datos" del proyecto: todo se guarda en el navegador (localStorage).
// Las dos apps (postulante y empresa) leen y escriben aquí, así lo que publica
// una empresa lo ve el postulante, y viceversa.

// Listas que usan los formularios
const CIUDADES = ['Lima', 'Trujillo', 'Arequipa', 'Chiclayo', 'Piura', 'Cusco', 'Huancayo', 'Ica'];
const MODALIDADES = ['Presencial', 'Híbrido', 'Remoto'];
const CONTRATOS = ['Tiempo completo', 'Medio tiempo', 'Temporal', 'Prácticas'];
const AREAS = ['Operaciones', 'Ventas', 'Tecnología', 'Administración', 'Salud', 'Atención al cliente'];
const SECTORES = ['Comercio y retail', 'Tecnología', 'Servicios de limpieza', 'Agroindustria', 'Salud', 'Educación', 'Otro'];

const CLAVE_DATOS = 'empleope.datos';

/*
  Así se ve lo que se guarda:
  {
    empresas:       [{ id, razonSocial, nombreComercial, ruc, sector, ciudad, correo }],
    empleos:        [{ id, empresaId, titulo, area, ciudad, modalidad, contrato, sueldo,
                       descripcion, requisitos, fecha, estado }],
    postulaciones:  [{ id, empleoId, correo, postulante, mensaje, estado, fecha }],
    perfil:         { nombres, correo, telefono, ciudad, titular, habilidades }  // postulante actual
    guardados:      { 'correo@x.com': ['idEmpleo', ...] },
    empresaActual:  'idEmpresa'                                                   // empresa que ingresó
  }
*/

function leerAlmacen() {
  try {
    const texto = localStorage.getItem(CLAVE_DATOS);
    return texto ? JSON.parse(texto) : null;
  } catch {
    return null;
  }
}

function guardarDatos() {
  try {
    localStorage.setItem(CLAVE_DATOS, JSON.stringify(datos));
  } catch {
    // Si el navegador no deja guardar, la app sigue funcionando mientras la página esté abierta.
  }
}

function nuevoId(prefijo) {
  return prefijo + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function buscarEmpresa(id) {
  return datos.empresas.find(empresa => empresa.id === id);
}

function buscarEmpleo(id) {
  return datos.empleos.find(empleo => empleo.id === id);
}

function postulacionesDe(correo) {
  return datos.postulaciones.filter(p => p.correo === correo);
}

function guardadosDe(correo) {
  return datos.guardados[correo] || [];
}

// ---- Datos de ejemplo (todo es ficticio) ----

function datosDeEjemplo() {
  const diasAtras = n => new Date(Date.now() - n * 86400000).toISOString();

  const empresas = [
    { id: 'e1', razonSocial: 'Limpieza Integral del Norte S.A.C.', nombreComercial: 'Limpieza Integral del Norte', ruc: '20612345678', sector: 'Servicios de limpieza', ciudad: 'Trujillo', correo: 'rrhh@limpiezanorte.demo' },
    { id: 'e2', razonSocial: 'Comercial Andina Retail S.A.C.', nombreComercial: 'Andina Retail', ruc: '20501234567', sector: 'Comercio y retail', ciudad: 'Lima', correo: 'personal@andinaretail.demo' },
    { id: 'e3', razonSocial: 'TecnoSur Soluciones E.I.R.L.', nombreComercial: 'TecnoSur', ruc: '20498765432', sector: 'Tecnología', ciudad: 'Arequipa', correo: 'talento@tecnosur.demo' },
    { id: 'e4', razonSocial: 'Agroexport Valle Verde S.A.', nombreComercial: 'Valle Verde Agro', ruc: '20555111222', sector: 'Agroindustria', ciudad: 'Ica', correo: 'rrhh@valleverde.demo' },
    { id: 'e5', razonSocial: 'Centro Médico San Gabriel S.A.C.', nombreComercial: 'Centro Médico San Gabriel', ruc: '20444333221', sector: 'Salud', ciudad: 'Chiclayo', correo: 'rrhh@sangabriel.demo' }
  ];

  const oferta = (id, empresaId, titulo, area, ciudad, modalidad, contrato, sueldo, descripcion, requisitos, dias) =>
    ({ id, empresaId, titulo, area, ciudad, modalidad, contrato, sueldo, descripcion, requisitos, fecha: diasAtras(dias), estado: 'publicado' });

  const empleos = [
    oferta('j1', 'e1', 'Operario(a) de limpieza', 'Operaciones', 'Trujillo', 'Presencial', 'Tiempo completo', 1250,
      'Limpieza y desinfección de oficinas, áreas comunes y servicios higiénicos. Se brinda capacitación, uniforme y materiales de trabajo.',
      'Responsabilidad, puntualidad y disponibilidad para turnos rotativos.', 1),
    oferta('j2', 'e1', 'Supervisor(a) de servicios de limpieza', 'Operaciones', 'Trujillo', 'Presencial', 'Tiempo completo', 1900,
      'Coordinar al equipo, distribuir tareas, verificar la calidad del servicio y elaborar reportes de incidencias.',
      'Experiencia supervisando personal y capacidad de organización.', 3),
    oferta('j3', 'e1', 'Auxiliar de limpieza para oficinas', 'Operaciones', 'Trujillo', 'Presencial', 'Medio tiempo', 750,
      'Mantener limpias las oficinas, salas de reuniones y áreas compartidas. Jornada de medio tiempo.',
      'Se valora experiencia previa, aunque no es indispensable.', 6),
    oferta('j4', 'e2', 'Asesor(a) de ventas de tienda', 'Ventas', 'Lima', 'Presencial', 'Tiempo completo', 1500,
      'Atender a los clientes en tienda, recomendar productos, cumplir metas de venta y mantener ordenado el piso de ventas.',
      'Secundaria completa. Experiencia en ventas o atención al cliente.', 0),
    oferta('j5', 'e2', 'Cajero(a)', 'Atención al cliente', 'Lima', 'Presencial', 'Medio tiempo', 1100,
      'Realizar cobros, emitir comprobantes y cuadrar la caja al cierre del turno.',
      'Manejo básico de computadora. Honestidad y trato amable.', 2),
    oferta('j6', 'e3', 'Desarrollador(a) web junior', 'Tecnología', 'Arequipa', 'Híbrido', 'Tiempo completo', 2800,
      'Participar en el desarrollo de sitios y sistemas web para clientes. Trabajarás con HTML, CSS y JavaScript junto a un equipo senior.',
      'Conocimientos de JavaScript, HTML y CSS. Se valora Node.js y Git. Portafolio o proyectos propios.', 1),
    oferta('j7', 'e3', 'Soporte técnico de TI', 'Tecnología', 'Arequipa', 'Presencial', 'Tiempo completo', 1800,
      'Brindar soporte a usuarios, instalar sistemas operativos, mantener equipos y atender incidencias de red.',
      'Estudios técnicos o universitarios en sistemas. Conocimientos de Windows y redes.', 5),
    oferta('j8', 'e3', 'Practicante de análisis de datos', 'Tecnología', 'Lima', 'Remoto', 'Prácticas', 1200,
      'Apoyar en la limpieza de datos, la elaboración de reportes y tableros para el área comercial.',
      'Estudiante de Ingeniería o afines. Excel intermedio. Se valora conocer SQL.', 4),
    oferta('j9', 'e4', 'Operario(a) de packing', 'Operaciones', 'Ica', 'Presencial', 'Temporal', 1300,
      'Selección, empaque y etiquetado de fruta de exportación durante la campaña. Turnos rotativos.',
      'Disponibilidad inmediata. Buen estado de salud. No se requiere experiencia.', 2),
    oferta('j10', 'e4', 'Técnico(a) de campo', 'Operaciones', 'Ica', 'Presencial', 'Tiempo completo', 1700,
      'Supervisar el riego y el estado de los cultivos, registrar datos de campo y coordinar con el jefe de fundo.',
      'Estudios técnicos en agronomía o afines. Licencia de conducir es un plus.', 8),
    oferta('j11', 'e5', 'Enfermero(a) asistencial', 'Salud', 'Chiclayo', 'Presencial', 'Tiempo completo', 2400,
      'Brindar atención de enfermería en consulta externa y tópico, siguiendo los protocolos del centro médico.',
      'Título y colegiatura vigente. Experiencia mínima de 1 año.', 3),
    oferta('j12', 'e5', 'Recepcionista', 'Atención al cliente', 'Chiclayo', 'Presencial', 'Tiempo completo', 1300,
      'Recibir a los pacientes, programar citas, atender llamadas y orientar sobre los servicios del centro médico.',
      'Buena comunicación y manejo de Office. Experiencia previa en atención al público.', 7)
  ];

  const postulante = (nombres, telefono, ciudad, titular, habilidades) => ({ nombres, telefono, ciudad, titular, habilidades });
  const postulaciones = [
    { id: 'p1', empleoId: 'j1', correo: 'rosa.quispe@correo.demo', mensaje: 'Tengo dos años de experiencia en limpieza de oficinas y disponibilidad inmediata.',
      postulante: postulante('Rosa Quispe', '987654321', 'Trujillo', 'Auxiliar de limpieza', 'Limpieza, puntualidad, trabajo en equipo'), estado: 'revision', fecha: diasAtras(1) },
    { id: 'p2', empleoId: 'j2', correo: 'luis.vargas@correo.demo', mensaje: 'He supervisado cuadrillas de hasta ocho personas.',
      postulante: postulante('Luis Vargas', '912345678', 'Trujillo', 'Supervisor de operaciones', 'Liderazgo, control de calidad, reportes'), estado: 'entrevista', fecha: diasAtras(2) },
    { id: 'p3', empleoId: 'j1', correo: 'maria.torres@correo.demo', mensaje: '',
      postulante: postulante('María Torres', '955123456', 'Víctor Larco', 'Operaria de limpieza', 'Desinfección, uso de maquinaria'), estado: 'recibida', fecha: diasAtras(0) }
  ];

  return { empresas, empleos, postulaciones, perfil: null, guardados: {}, empresaActual: null };
}

function reiniciarDatos() {
  Object.assign(datos, datosDeEjemplo());
  guardarDatos();
}

// ---- Carga inicial ----

const datos = (() => {
  const guardado = leerAlmacen();
  const valido = guardado && ['empresas', 'empleos', 'postulaciones'].every(clave => Array.isArray(guardado[clave]));
  return valido ? guardado : datosDeEjemplo();
})();
guardarDatos();

// Si abres la app de empresa en otra pestaña, mantenemos esta copia al día
// para no pisar los cambios al guardar.
window.addEventListener('storage', evento => {
  if (evento.key !== CLAVE_DATOS) return;
  const nuevo = leerAlmacen();
  if (nuevo) Object.assign(datos, nuevo);
});
