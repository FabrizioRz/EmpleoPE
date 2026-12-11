// Mensaje corto que aparece abajo y se oculta solo: avisar('Postulación enviada').
function avisar(texto) {
  let caja = document.getElementById('aviso');
  if (!caja) {
    caja = document.createElement('div');
    caja.id = 'aviso';
    caja.className = 'aviso';
    caja.setAttribute('role', 'status');
    document.body.appendChild(caja);
  }
  caja.textContent = texto;
  caja.classList.add('visible');
  clearTimeout(avisar.temporizador);
  avisar.temporizador = setTimeout(() => caja.classList.remove('visible'), 2800);
}
