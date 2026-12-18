# EmpleoPE

EmpleoPE es una bolsa de trabajo peruana construida con JavaScript clásico, Express y MySQL. Permite buscar ofertas, gestionar postulaciones, completar perfiles profesionales y administrar vacantes de empresa.

## Tecnologías

- JavaScript sin frameworks
- Express y CommonJS
- MySQL/MariaDB y TiDB Cloud
- express-session y express-mysql-session
- bcryptjs
- Multer y Vercel Blob privado
- Vercel para archivos estáticos y funciones

## Funcionalidades

### Postulante

- Búsqueda por puesto, empresa, ciudad, modalidad y contrato.
- Guardados y mis postulaciones.
- Perfil profesional, experiencia, formación, habilidades y CV.
- Foto de perfil privada.

### Empresa

- Publicación, edición, pausa, reactivación y eliminación de ofertas.
- Revisión de postulantes y cambio de estado.
- Perfil de empresa y logo.
- Acceso al CV y perfil solo de postulantes que solicitaron sus ofertas.

## Cuentas de prueba

Después de importar el SQL:

| Tipo | Correo | Contraseña |
|---|---|---|
| Postulante | `rosa.quispe@correo.demo` | `EmpleoPE2026!` |
| Empresa | `rrhh@limpiezanorte.demo` | `EmpleoPE2026!` |

Las contraseñas se generan con bcryptjs durante la preparación del SQL y no deben aparecer en texto plano en la aplicación.

## Instalación local en Windows

1. Instala Node.js y XAMPP.
2. Inicia Apache y MySQL en XAMPP.
3. Copia `.env.example` a `.env`:

```powershell
Copy-Item .env.example .env
```

4. Para XAMPP, configura `.env` con:

```text
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=empleope
DB_SSL=false
SESSION_SECRET=texto-largo-local-distinto
BLOB_READ_WRITE_TOKEN=
```

No escribas contraseñas reales en documentación o Git.

5. Instala dependencias e importa la base:

```powershell
npm install
npm run importar-bd
node servidor.js
```

6. Abre `http://localhost:3000/`.

Para recrear la base local:

```powershell
npm run importar-bd -- --reiniciar
```

El reinicio está bloqueado si `DB_HOST` no apunta a localhost.

También puedes importar `base_datos/empleope.sql` desde phpMyAdmin.

## Publicación en Vercel

1. Crea una base TiDB Cloud Starter.
2. Obtén `DB_HOST`, `DB_PORT=4000`, `DB_USER`, `DB_PASSWORD` y `DB_NAME=empleope`.
3. En Vercel, crea un Blob Store privado y conéctalo al proyecto.
4. Configura las variables en Preview y Production:

```text
DB_HOST
DB_PORT
DB_USER
DB_PASSWORD
DB_NAME
DB_SSL=true
SESSION_SECRET
BLOB_READ_WRITE_TOKEN
```

En Vercel usa otro `SESSION_SECRET` distinto del local. Las variables pueden quedar ocultas en Vercel.

5. Importa la base desde tu equipo solo cuando uses XAMPP o un `.env.tidb` seguro:

```powershell
npm run importar-bd
```

No uses `--reiniciar` contra TiDB.

6. Despliega la rama `ra4` como vista previa desde el repositorio. No hagas push a `main` ni despliegues producción hasta validar.

## Diagrama entidad-relación

```mermaid
erDiagram
  usuarios ||--o| postulantes : tiene
  usuarios ||--o| empresas : tiene
  postulantes ||--o{ experiencias : registra
  postulantes ||--o{ formaciones : registra
  postulantes ||--o{ habilidades : registra
  empresas ||--o{ empleos : publica
  empleos ||--o{ postulaciones : recibe
  postulantes ||--o{ postulaciones : realiza
  postulantes ||--o{ guardados : guarda
  empleos ||--o{ guardados : aparece
```

## Rutas API principales

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/api/cuenta/registro` | Público |
| POST | `/api/cuenta/ingreso` | Público |
| POST | `/api/cuenta/salida` | Sesión |
| GET | `/api/cuenta/sesion` | Público |
| GET | `/api/inicio` | Público |
| GET | `/api/empleos` | Público |
| POST, PUT, PATCH, DELETE | `/api/empleos...` | Empresa propietaria |
| GET, PUT | `/api/perfil` | Postulante |
| POST, DELETE | `/api/perfil/experiencias...` | Postulante |
| POST, DELETE | `/api/perfil/formaciones...` | Postulante |
| POST, DELETE | `/api/perfil/habilidades...` | Postulante |
| PUT, DELETE | `/api/perfil/foto` | Postulante |
| PUT, DELETE | `/api/perfil/cv` | Postulante |
| GET, PUT | `/api/empresa` | Empresa |
| PUT | `/api/empresa/logo` | Empresa |
| GET | `/api/empresa/ofertas` | Empresa |
| GET | `/api/empresa/postulantes` | Empresa |
| POST, GET | `/api/postulaciones` | Postulante |
| PUT | `/api/postulaciones/:id/estado` | Empresa propietaria |
| GET, PUT, DELETE | `/api/guardados...` | Postulante |
| GET | `/api/archivos/foto/:postulanteId` | Propietario o empresa relacionada |
| GET | `/api/archivos/cv/:postulanteId` | Propietario o empresa relacionada |
| GET | `/api/archivos/logo/:empresaId` | Público |

## Solución de problemas

- **MySQL apagado:** inicia MySQL en XAMPP. La API debe responder con un error entendible.
- **Puerto 3306 ocupado:** revisa el proceso de MySQL o configura otro puerto en XAMPP y `.env`.
- **Puerto 3000 ocupado:** detén el proceso anterior o define `PORT=3001`.
- **Credenciales incorrectas:** revisa `DB_USER`, `DB_PASSWORD` y `DB_NAME` sin publicar secretos.
- **Error TLS:** local usa `DB_SSL=false`; TiDB usa `DB_SSL=true` con verificación de certificado.
- **Variables faltantes:** copia `.env.example` y configura Preview y Production en Vercel.
- **Archivos pendientes:** si falta `BLOB_READ_WRITE_TOKEN`, las cargas quedan pendientes y no escriben archivos en disco.

## Limitaciones conocidas

- Las cargas a Vercel Blob requieren el token configurado en el entorno.
- Las comprobaciones visuales en navegador y las pruebas marcadas (V) en Vercel requieren el entorno de despliegue.
- El enlace público final debe completarse con la URL de la vista previa o producción.

## Integrantes

- Selene Diaz
