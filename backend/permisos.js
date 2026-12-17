function sesionActiva(req) {
  return req.session && req.session.usuario;
}

function exigirSesion(req, res, next) {
  if (!sesionActiva(req)) {
    return res.status(401).json({ error: 'Inicia sesión para continuar.' });
  }
  res.set('Cache-Control', 'private, no-store');
  return next();
}

function exigirTipo(tipo) {
  return (req, res, next) => {
    if (!sesionActiva(req)) {
      return res.status(401).json({ error: 'Inicia sesión para continuar.' });
    }
    if (req.session.usuario.tipo !== tipo) {
      return res.status(403).json({ error: 'No tienes permiso para realizar esta acción.' });
    }
    res.set('Cache-Control', 'private, no-store');
    return next();
  };
}

function destinoInterno(destino) {
  if (typeof destino !== 'string') return null;
  if (!destino.startsWith('/') || destino.startsWith('//')) return null;
  if (destino.includes('\\') || destino.includes('\r') || destino.includes('\n')) return null;
  return destino;
}

module.exports = { exigirSesion, exigirTipo, destinoInterno };
