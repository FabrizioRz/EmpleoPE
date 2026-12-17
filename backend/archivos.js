const crypto = require('crypto');
const { put, del, get } = require('@vercel/blob');

function requiereToken() {
  return process.env.BLOB_READ_WRITE_TOKEN || null;
}

async function subirArchivo(carpeta, archivo) {
  const token = requiereToken();
  if (!token) {
    throw new Error('BLOB_NO_CONFIGURADO');
  }
  const aleatorio = crypto.randomBytes(18).toString('hex');
  const extension = archivo.originalname.split('.').pop().toLowerCase();
  const resultado = await put(`${carpeta}/${aleatorio}.${extension}`, archivo.buffer, {
    access: 'private',
    addRandomSuffix: false,
    contentType: archivo.mimetype,
    token
  });
  return resultado.url;
}

async function leerArchivo(ruta) {
  const token = requiereToken();
  if (!token) throw new Error('BLOB_NO_CONFIGURADO');
  return get(ruta, { access: 'private', token });
}

async function borrarArchivo(ruta) {
  if (!ruta) return;
  const token = requiereToken();
  if (!token) throw new Error('BLOB_NO_CONFIGURADO');
  await del(ruta, { token });
}

function validarCv(archivo) {
  if (!archivo) return 'Selecciona un archivo PDF.';
  if (archivo.size > 4 * 1024 * 1024) return 'El CV supera el límite de 4 MB.';
  if (!archivo.originalname.toLowerCase().endsWith('.pdf')) return 'El CV debe tener extensión PDF.';
  if (archivo.mimetype !== 'application/pdf') return 'El archivo no tiene el tipo PDF.';
  if (!archivo.buffer.subarray(0, 5).toString('ascii').startsWith('%PDF-')) {
    return 'El contenido no corresponde a un PDF válido.';
  }
  return null;
}

function validarImagen(archivo) {
  if (!archivo) return 'Selecciona una imagen.';
  if (archivo.size > 2 * 1024 * 1024) return 'La imagen supera el límite de 2 MB.';
  const nombre = archivo.originalname.toLowerCase();
  const jpeg = archivo.buffer.length >= 3 &&
    archivo.buffer[0] === 0xff && archivo.buffer[1] === 0xd8 && archivo.buffer[2] === 0xff;
  const png = archivo.buffer.length >= 8 &&
    archivo.buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  const webp = archivo.buffer.length >= 12 &&
    archivo.buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    archivo.buffer.subarray(8, 12).toString('ascii') === 'WEBP';
  const formatoValido = (
    (jpeg && ['image/jpeg'].includes(archivo.mimetype) && nombre.endsWith('.jpg')) ||
    (jpeg && ['image/jpeg'].includes(archivo.mimetype) && nombre.endsWith('.jpeg')) ||
    (png && archivo.mimetype === 'image/png' && nombre.endsWith('.png')) ||
    (webp && archivo.mimetype === 'image/webp' && nombre.endsWith('.webp'))
  );
  if (!formatoValido) return 'La imagen debe ser JPG, PNG o WebP válido.';
  return null;
}

module.exports = { subirArchivo, leerArchivo, borrarArchivo, validarCv, validarImagen };
