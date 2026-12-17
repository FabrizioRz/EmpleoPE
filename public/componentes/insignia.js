// Estados que puede tener una postulación (la empresa los va cambiando).
const ESTADOS_POSTULACION = [
  ['recibida', 'Recibida'],
  ['revision', 'En revisión'],
  ['entrevista', 'Entrevista'],
  ['seleccionado', 'Seleccionado'],
  ['rechazado', 'No continúa']
];

const ESTADOS_OFERTA = {
  publicado: 'Publicada',
  pausado: 'Pausada'
};

// Etiqueta de color para mostrar un estado.
function Insignia(estado) {
  const textos = { ...Object.fromEntries(ESTADOS_POSTULACION), ...ESTADOS_OFERTA };
  return `<span class="insignia ${estado}">${esc(textos[estado] || estado)}</span>`;
}
