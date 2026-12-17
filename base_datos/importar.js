const path = require('path');
const fs = require('fs');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const reiniciar = process.argv.includes('--reiniciar');
const host = process.env.DB_HOST || 'localhost';
const port = Number(process.env.DB_PORT) || 3306;
const user = process.env.DB_USER || 'root';
const password = process.env.DB_PASSWORD || '';
const database = process.env.DB_NAME || 'empleope';
const ssl = String(process.env.DB_SSL || 'false').toLowerCase() === 'true';

async function main() {
  if (reiniciar && !['localhost', '127.0.0.1', '::1'].includes(host)) {
    console.error('El reinicio automático está bloqueado fuera de localhost.');
    process.exitCode = 1;
    return;
  }
  let conexion;
  try {
    conexion = await mysql.createConnection({
      host,
      port,
      user,
      password,
      multipleStatements: true,
      charset: 'utf8mb4',
      timezone: '+00:00',
      ssl: ssl ? { rejectUnauthorized: true, minVersion: 'TLSv1.2' } : undefined
    });

    console.log(`Conectando a ${host}:${port} / base ${database}`);

    const [filas] = await conexion.query(
      'SELECT table_name AS nombre FROM information_schema.tables WHERE table_schema = ?',
      [database]
    );

    if (filas.length && !reiniciar) {
      console.error('La base ya contiene tablas. No se modificó. Usa --reiniciar solo si quieres recrearla.');
      process.exitCode = 1;
      return;
    }

    let sql = fs.readFileSync(path.join(__dirname, 'empleope.sql'), 'utf8');

    if (reiniciar) {
      const inicioTablas = sql.indexOf('CREATE TABLE usuarios');
      const definiciones = inicioTablas >= 0 ? sql.substring(inicioTablas) : sql;
      sql = `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; USE \`${database}\`; ` +
        'SET FOREIGN_KEY_CHECKS=0; ' +
        'DROP TABLE IF EXISTS guardados, postulaciones, empleos, empresas, habilidades, formaciones, experiencias, postulantes, usuarios; ' +
        'SET FOREIGN_KEY_CHECKS=1; ' +
        definiciones;
    }

    await conexion.query(sql);

    const [hashes] = await conexion.query(
      'SELECT clave_hash FROM empleope.usuarios LIMIT 1'
    );
    if (!hashes.length || !bcrypt.getRounds(hashes[0].clave_hash)) {
      throw new Error('No se pudo validar el hash de una cuenta de ejemplo.');
    }

    const [conteo] = await conexion.query(
      `SELECT
        (SELECT COUNT(*) FROM empleope.empresas) AS empresas,
        (SELECT COUNT(*) FROM empleope.empleos) AS empleos,
        (SELECT COUNT(*) FROM empleope.postulantes) AS postulantes,
        (SELECT COUNT(*) FROM empleope.postulaciones) AS postulaciones`
    );
    console.log(
      `Importación completada: ${conteo[0].empresas} empresas, ` +
      `${conteo[0].empleos} ofertas, ${conteo[0].postulantes} postulantes y ` +
      `${conteo[0].postulaciones} postulaciones.`
    );
  } catch (error) {
    console.error('La importación falló:', error.code || 'ERROR_BASE_DATOS');
    process.exitCode = 1;
  } finally {
    if (conexion) await conexion.end();
  }
}

main();
