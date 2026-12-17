# Prompt maestro: EmpleoPE, entrega final RA4

## 1. Tu rol y el objetivo

Actúa como desarrollador full stack senior. Vas a **mejorar un proyecto que ya existe**, EmpleoPE, una bolsa de trabajo peruana. Es la entrega final universitaria (RA4, Ingeniería de Sistemas) y **debe quedar publicada y funcionando en Vercel**. El docente autorizó el uso de paquetes de npm.

Al terminar, EmpleoPE debe tener:

1. Una página de inicio profesional, en lugar de la pantalla que pide elegir entre "Busco empleo" y "Soy empresa".
2. Registro e inicio de sesión centralizados, con dos tipos de cuenta: `postulante` y `empresa`.
3. Perfil profesional completo, con foto y CV en PDF.
4. Datos permanentes en una base MySQL en la nube, en lugar de `localStorage`. XAMPP se usa solo para desarrollar en local.
5. Permisos separados y verificados en el servidor.
6. Un enlace público de Vercel donde todo lo anterior funcione para cualquier visitante.

**No reconstruyas el proyecto desde cero.** Trabaja sobre los archivos actuales.

## 2. Reglas de trabajo

1. Inspecciona el proyecto completo antes de modificar cualquier archivo. Si algo de este documento no coincide con el código real, manda el código: avísame de la diferencia.
2. Respeta la arquitectura, los nombres en español y el estilo actual: funciones simples, comentarios cortos y JavaScript sin frameworks.
3. Reutiliza las funciones y componentes existentes. El proyecto no usa clases; no las introduzcas sin necesidad.
4. No elimines funcionalidades sin justificarlo. Los únicos retiros ya aprobados están en la sección 5.4.
5. No crees archivos duplicados (`app_nuevo.js`, `estilos2.css`, copias de respaldo) ni código que nadie use.
6. Integra cada función de extremo a extremo: interfaz, API, base de datos y mensaje al usuario. No entregues ejemplos aislados, datos simulados, `TODO` ni botones sin acción.
7. No uses React, Vue, Angular, TypeScript, Tailwind, Bootstrap, un ORM, PHP, MongoDB ni SQLite.
8. No inventes resultados. Si no pudiste ejecutar una prueba, dilo.
9. Si algo obliga a cambiar una parte importante de la arquitectura, evalúa primero la alternativa que menos afecte lo existente y explícame la elección.
10. **Trabaja por fases (sección 12).** Al final de cada una, detente, informa y espera a que yo escriba "continúa".

## 3. Estado actual del proyecto

### 3.1 Tecnologías

HTML, CSS y JavaScript puro en el navegador, con scripts clásicos (sin `import`/`export`). `servidor.js` usa solo módulos nativos de Node (`http`, `fs`, `path`) y entrega archivos estáticos en el puerto 3000. No hay `package.json`, API, base de datos ni autenticación.

### 3.2 Estructura

```text
EmpleoPE/
├── app1/            Postulante: index.html + app.js (también dibuja "/")
├── app2/            Empresa: index.html + app.js
├── componentes/     Funciones que devuelven HTML y utilidades
│   ├── aviso.js     avisar(texto)
│   ├── barra.js     Barra(activa), Pie(), restablecerDatos(), armarMarco(activa)
│   ├── boton.js     Boton(texto, accion, tipo)
│   ├── campo.js     Campo(...), valor(id), mostrarError(id, mensaje), leerMonto(...)
│   ├── empleo.js    TarjetaEmpleo(empleo, opciones)
│   ├── formato.js   esc(), soles(), hace(), sinTildes()
│   ├── insignia.js  ESTADOS_POSTULACION, ESTADOS_OFERTA, Insignia(estado)
│   ├── pestanas.js  Pestanas(lista, activa, accion)
│   ├── selector.js  Selector(id, etiqueta, opciones, config)
│   └── tarjeta.js   Tarjeta(titulo, contenido)
├── datos/almacen.js Objeto global `datos`, listas, búsquedas, localStorage y datos de ejemplo
├── estilos.css      Estilos de todo el sitio, con variables en :root
├── servidor.js
├── vercel.json      Redirige "/" a "/app1/"
└── README.md
```

### 3.3 Funcionalidades que ya existen y deben seguir funcionando

**Postulante (`app1/app.js`)**
- Búsqueda por palabra clave (sin distinguir tildes ni mayúsculas), ciudad, modalidad y contrato; orden por fecha o sueldo; Enter para buscar.
- Lista de ofertas con panel de detalle.
- Postular con mensaje opcional (máximo 500 caracteres), sin postulaciones repetidas.
- Guardar y quitar ofertas.
- "Mis postulaciones" con su estado, y perfil básico con validación.

**Empresa (`app2/app.js`)**
- Registro e ingreso por RUC.
- Estadísticas: ofertas publicadas, postulaciones recibidas y en entrevista.
- Publicar, pausar, reactivar y eliminar ofertas.
- Ver postulantes, filtrarlos por oferta y cambiar su estado: `recibida`, `revision`, `entrevista`, `seleccionado`, `rechazado`.

### 3.4 Cómo funcionan la navegación y los formularios

- Cada app es una página. Dentro de ella, `mostrarVista(clave)` cambia de pestaña y redibuja con `innerHTML`.
- Los botones usan `onclick` en línea que llama a funciones globales.
- Los formularios se leen con `valor(id)`, se validan en funciones como `guardarPerfil()`, `registrarEmpresa()` y `publicarOferta()`, y muestran errores con `mostrarError(id, mensaje)`.
- Las vistas leen el objeto global `datos` y lo modifican directamente; luego llaman a `guardarDatos()`, que escribe todo en `localStorage`.

### 3.5 Problemas que debes resolver

| Problema | Dónde |
|---|---|
| Los datos viven solo en un navegador | `datos/almacen.js` |
| Cualquiera entra a una empresa conociendo su RUC, sin contraseña | `ingresarEmpresa()` |
| Cualquiera puede escribir el correo de otra persona y ver sus postulaciones | `guardarPerfil()`, `postulacionesDe(correo)` |
| "Cerrar perfil" borra el perfil | `cerrarPerfil()` |
| No hay permisos: `/app1/` y `/app2/` están abiertas a todos | ambas apps |
| La empresa no puede editar sus datos ni sus ofertas | `app2/app.js` |
| `servidor.js` entrega casi cualquier archivo de la raíz: hoy responde `/README.md` y `/vercel.json`, y también expondría `package.json`, el backend, el `.sql` y los CV | `servidor.js` |
| `/app1` y `/app2` sin barra final dan 404 | `servidor.js` |
| En Vercel, "/" redirige a `/app1/`, así que la página de inicio nunca se ve | `vercel.json` |

## 4. Decisiones técnicas ya tomadas

### 4.1 Arquitectura

| Parte | En línea (entrega) | En local (desarrollo) |
|---|---|---|
| Páginas y archivos estáticos | CDN de Vercel, desde `public/` | Express, desde `public/` |
| API | Express como función de Vercel | `node servidor.js`, en `http://localhost:3000` |
| Base de datos | TiDB Cloud Starter, compatible con MySQL | MySQL/MariaDB de XAMPP |
| Fotos, logos y CV | Vercel Blob, almacén **privado** | El mismo almacén de Vercel Blob |

**Es el mismo código en ambos entornos: solo cambian las variables de entorno.** Se mantiene Node.js. No uses PHP, porque obligaría a reescribir el servidor. El proyecto no va dentro de `htdocs`.

### 4.2 Condiciones de Vercel que debes respetar

Confírmalas en la documentación oficial (`https://vercel.com/docs/frameworks/backend/express`) antes de implementar:

1. **Archivo de entrada.** Vercel detecta Express solo en nombres como `index.js`, `app.js` o `server.js` que importen `express`. **`servidor.js` no está en esa lista.** Por eso, `index.js` crea, configura y exporta la aplicación, y `servidor.js` solo la importa y llama a `listen()` en local. No repitas lógica entre ambos.
2. **Archivos estáticos.** Vercel los sirve desde `public/` e ignora `express.static()`. Mueve ahí las carpetas del frontend con `git mv`, para conservar su historial.
3. **Páginas públicas.** Como el CDN entrega el HTML antes de llegar a Express, un middleware no puede proteger `/app2/`. La protección real está en la API (sección 7.2).
4. **Disco.** No guarda archivos de forma permanente. No escribas archivos subidos en el disco del proyecto.
5. **Tamaño.** El cuerpo de cada petición tiene un límite de 4.5 MB. Por eso el CV admite como máximo 4 MB.
6. **Memoria.** No guardes sesiones, usuarios ni contadores en variables del servidor: puede haber varias instancias.
7. **Configuración.** En `vercel.json` quita la redirección de "/" a `/app1/`. No agregues `builds`, `routes` ni reescrituras que no hagan falta.

### 4.3 Dependencias permitidas

| Paquete | Para qué |
|---|---|
| `express` | Rutas de la API |
| `mysql2` | Conexión con promesas y consultas preparadas |
| `express-session` y `express-mysql-session` | Sesiones guardadas en la base de datos |
| `bcryptjs` | Hash de contraseñas |
| `multer` | Recepción de archivos, **en memoria** |
| `@vercel/blob` (2.3 o superior) | Almacenamiento privado de archivos |
| `dotenv` | Configuración local por `.env` |

Usa versiones estables compatibles entre sí y sube `package-lock.json` al repositorio. No agregues otras sin consultarme.

### 4.4 Estructura final propuesta

Crea solo lo necesario:

```text
EmpleoPE/
├── public/                  Todo lo que ve el navegador
│   ├── index.html           NUEVO  Página de inicio ("/")
│   ├── inicio/app.js        NUEVO  Lógica de la página de inicio
│   ├── cuenta/              NUEVO  Iniciar sesión y registrarse: index.html + app.js
│   ├── app1/                Postulante (se mueve y amplía)
│   ├── app2/                Empresa (se mueve y amplía)
│   ├── componentes/         Se mueve y reutiliza
│   ├── datos/almacen.js     Se mueve; única capa que habla con la API
│   ├── img/                 NUEVO  Imágenes del sitio
│   └── estilos.css          Se mueve
├── backend/                 NUEVO  Conexión, middlewares, validaciones, archivos y rutas
├── base_datos/empleope.sql  NUEVO
├── base_datos/importar.js   NUEVO  Ejecuta el .sql en la base configurada
├── index.js                 NUEVO  Crea y exporta la aplicación Express
├── servidor.js              Arranque local
├── package.json, package-lock.json, .env.example, .gitignore   NUEVOS
└── vercel.json, README.md
```

- `pantallaInicio()` sale de `app1/app.js` y pasa a `inicio/app.js`.
- Usa rutas absolutas en los HTML (`/estilos.css`, `/componentes/boton.js`). Las relativas actuales (`../estilos.css`) fallan si se abre `/app1` sin barra final.
- `.gitignore` incluye `node_modules`, `.env*` (excepto `.env.example`) y `.vercel`.

## 5. Cómo migrar sin romper las vistas

### 5.1 Estrategia

Conserva el objeto `datos` como **copia temporal de lo que respondió el servidor**, para que sigan sirviendo las funciones de lectura (`buscarEmpleo`, `buscarEmpresa`, `filtrarEmpleos`, etc.). La base de datos es la única fuente de verdad:

1. Al abrir una página, una función `async` pide la sesión y los datos permitidos para esa cuenta, llena `datos` y recién entonces dibuja.
2. Cada cambio llama primero a la API. Solo si responde bien se actualiza `datos` y se redibuja.
3. Reemplaza `guardarDatos()` por funciones concretas en `datos/almacen.js` (por ejemplo, postular, guardar oferta, publicar oferta).
4. Centraliza `fetch` en una sola función que envíe la sesión, lea JSON y distinga errores de validación, 401, 403 y fallos de conexión.

Quita el `localStorage` de datos, contraseñas y sesión. Solo puede quedar para comodidades como las últimas búsquedas.

### 5.2 Errores concretos que debes evitar

- **Identificadores:** hoy los `id` son textos y se comparan con `===`. Con `id` numéricos fallan `buscarEmpleo('1')`, la opción marcada en `Selector` y el filtro de postulantes. La API debe devolver **todos los `id` y claves foráneas como texto**.
- **Nombres:** la base usa `snake_case`; el JSON conserva los nombres actuales en `camelCase` (`razonSocial`, `empresaId`, `empleoId`).
- **Sueldo:** `DECIMAL` puede llegar como texto desde `mysql2`; devuélvelo como número. Vacío o 0 sigue significando "Sueldo a tratar".
- **Fechas:** guárdalas en UTC, configura la conexión en UTC y envíalas en ISO 8601, porque `hace()` depende de eso.
- **Carga:** los scripts son clásicos y no admiten `await` fuera de una función. Dibuja después de recibir los datos, con un estado de carga visible.
- **Seguridad de la vista:** todo se dibuja con `innerHTML`. Pasa por `esc()` **todo** dato que venga de la base o del usuario. `Tarjeta()`, `Boton()` y `Pestanas()` no escapan sus textos.
- **Ciudad:** un postulante de ejemplo usa "Víctor Larco", que no existe en `CIUDADES`. Usa "Trujillo".

### 5.3 Formularios

La API responde los errores de validación con estado 422 y `{ "errores": { "idDelCampo": "mensaje" } }`, para mostrarlos con `mostrarError()`. Valida en el navegador y **otra vez en el servidor**. Mientras se envía, deshabilita el botón para evitar envíos dobles.

### 5.4 Retiros aprobados

- Tarjetas "Busco empleo" y "Soy empresa" de la pantalla inicial: las reemplaza la nueva página de inicio.
- Ingreso solo con RUC y botón "Usar empresa de demostración": los reemplaza el inicio de sesión. Las cuentas de prueba van en el README.
- "Cerrar perfil": pasa a ser "Cerrar sesión", sin borrar datos.
- "Restablecer datos de ejemplo" del pie: sería peligroso con una base compartida. Se restablece importando otra vez el `.sql`.

## 6. Base de datos

Crea `base_datos/empleope.sql`. Debe crear la base `empleope` si no existe, las tablas en orden, sus relaciones, índices y datos de ejemplo. **El mismo archivo** debe importarse en un solo paso en phpMyAdmin (XAMPP) y en TiDB Cloud.

Crea también `base_datos/importar.js`, ejecutable con `npm run importar-bd`, que cargue ese archivo en la base del `.env`. Debe mostrar a qué servidor se conecta y detenerse si las tablas ya existen. Solo las borra y recrea con una opción explícita (`-- --reiniciar`).

**Compatibilidad con ambos motores:** InnoDB, `utf8mb4` y cotejamiento `utf8mb4_unicode_ci`. No uses `utf8mb4_0900_ai_ci`, que falla en MariaDB, ni procedimientos almacenados, triggers o eventos, que TiDB no admite. En TiDB los `AUTO_INCREMENT` pueden dar saltos: ordena por fecha, nunca por `id`.

| Tabla | Campos principales | Relaciones y reglas |
|---|---|---|
| `usuarios` | `id` PK, `correo`, `clave_hash`, `tipo` ENUM('postulante','empresa'), `creado_en` | `correo` único |
| `postulantes` | `usuario_id` PK, `nombres`, `apellidos`, `telefono`, `ciudad`, `fecha_nacimiento` opcional, `titular`, `presentacion`, `foto_ruta`, `cv_ruta`, `cv_nombre_original`, `cv_subido_en` | FK a `usuarios` (1 a 1) |
| `experiencias` | `id` PK, `postulante_id`, `puesto`, `empresa`, `fecha_inicio`, `fecha_fin` nula si es el trabajo actual, `descripcion` | FK a `postulantes` |
| `formaciones` | `id` PK, `postulante_id`, `institucion`, `titulo`, `nivel`, `fecha_inicio`, `fecha_fin` nula si está en curso | FK a `postulantes` |
| `habilidades` | `id` PK, `postulante_id`, `nombre` | FK a `postulantes`; única por postulante y nombre |
| `empresas` | `id` PK, `usuario_id`, `razon_social`, `nombre_comercial`, `ruc` CHAR(11), `sector`, `ciudad`, `correo_contacto`, `telefono`, `sitio_web`, `descripcion`, `logo_ruta` | FK a `usuarios`, única (1 a 1); `ruc` único |
| `empleos` | `id` PK, `empresa_id`, `titulo`, `area`, `ciudad`, `modalidad`, `contrato`, `sueldo` DECIMAL(10,2) nulo, `descripcion`, `requisitos`, `estado` ENUM('publicado','pausado'), `creado_en` | FK a `empresas` |
| `postulaciones` | `id` PK, `empleo_id`, `postulante_id`, `mensaje` VARCHAR(500), `estado` ENUM con los 5 estados actuales, `creado_en` | FK a `empleos` y `postulantes`; única por empleo y postulante |
| `guardados` | `postulante_id`, `empleo_id`, `creado_en` | PK compuesta; FK a ambas |

Reglas:
- `ON DELETE CASCADE` en los datos dependientes. Conserva el comportamiento actual: eliminar una oferta borra sus postulaciones, previa confirmación.
- Índices para las búsquedas reales: estado, ciudad y fecha de `empleos`, además de las claves foráneas.
- La empresa ve el perfil actual del postulante mediante la relación. No dupliques sus datos dentro de `postulaciones`.
- La tabla de sesiones la crea `express-mysql-session`.
- Usa transacciones cuando una operación escriba en varias tablas, como el registro.
- Migra los datos actuales de `datosDeEjemplo()`: 5 empresas, 12 ofertas, 3 postulantes y 3 postulaciones, con fechas relativas al día de importación.
- Genera los hash de las cuentas de ejemplo **ejecutando `bcryptjs`** y comprueba que la contraseña coincide. No inventes un hash.

**Conexión:**
- Usa un *pool* pequeño de `mysql2`, creado una sola vez y reutilizado, también por el almacén de sesiones.
- TiDB Cloud exige TLS en su conexión pública. Actívalo con `DB_SSL=true`, versión mínima TLS 1.2 y **verificación del certificado**. Nunca uses `rejectUnauthorized: false`.
- Si la base no responde, registra un error claro y contesta 503 con un mensaje entendible.

**Variables de entorno** (documéntalas en `.env.example`, sin valores reales):

| Variable | Local con XAMPP | En Vercel |
|---|---|---|
| `DB_HOST`, `DB_PORT` | `localhost`, `3306` | Los de TiDB Cloud; puerto `4000` |
| `DB_USER`, `DB_PASSWORD` | `root`, vacía | Los de TiDB Cloud; el usuario lleva prefijo, como `abc123.root` |
| `DB_NAME` | `empleope` | `empleope` |
| `DB_SSL` | `false` | `true` |
| `SESSION_SECRET` | Texto largo al azar | Otro distinto |
| `BLOB_READ_WRITE_TOKEN` | El del almacén privado | No hace falta si el almacén está conectado al proyecto |

Las credenciales nunca van en el código ni en GitHub.

## 7. Autenticación, permisos y seguridad

### 7.1 Registro e inicio de sesión

- **Registro (`/cuenta/`)**: la persona elige **una sola vez** si crea una cuenta de postulante o de empresa, y el formulario muestra los campos que corresponden. Pide confirmar la contraseña. Se crean `usuarios` y `postulantes` o `empresas` en una transacción, y la sesión queda iniciada.
- **Inicio de sesión**: un único formulario con correo y contraseña, **sin preguntar el tipo de cuenta**. El servidor lee `usuarios.tipo` y envía al postulante a `/app1/` y a la empresa a `/app2/`.
- Si un visitante intenta postular o guardar, llévalo a iniciar sesión y luego devuélvelo a esa oferta. Acepta solo rutas internas como destino.
- No incluyas "Olvidé mi contraseña" ni acceso con Google si no van a funcionar.

### 7.2 Permisos

| Recurso | Visitante | Postulante | Empresa |
|---|---|---|---|
| Inicio | Sí | Sí | Sí |
| Buscar y ver ofertas publicadas (`/app1/`) | Sí | Sí | No: va a `/app2/` |
| Postular, guardar, mis postulaciones, mi perfil | No: inicia sesión | Sí, solo lo suyo | No |
| Panel de empresa (`/app2/`) | No: inicia sesión | No: va a `/app1/` | Sí, solo lo suyo |
| CV y foto del postulante | No | Solo los suyos | Solo de quien postuló a sus ofertas |

Al abrir `/app1/` o `/app2/`, la página consulta la sesión y redirige **antes de dibujar** contenido privado. Eso es solo navegación: el HTML es público y no debe contener datos. Ocultar botones tampoco basta. **Cada ruta de la API debe comprobar sesión, tipo de cuenta y propiedad del registro.** Usa 401 sin sesión y 403 sin permiso. Obtén el usuario siempre de la sesión, nunca de un `id` enviado por el navegador. No envíes al navegador datos de otras cuentas, como los correos de otros postulantes.

### 7.3 Seguridad

- Contraseñas con `bcryptjs` (costo 10 o más), mínimo 8 caracteres y máximo 72 bytes. Nunca en texto plano, en respuestas ni en registros de consola.
- Mensaje único para credenciales incorrectas: "Correo o contraseña incorrectos".
- Correo en minúsculas y sin espacios sobrantes.
- Sesión: regenera el identificador al ingresar, destrúyela al salir, cookie `httpOnly`, `sameSite: 'lax'`, `secure` en producción y vencimiento definido. `SESSION_SECRET` sale de las variables de entorno. Configura `trust proxy`, porque detrás del proxy de Vercel la cookie `secure` no se enviaría.
- Consultas preparadas siempre; nunca concatenes valores en SQL.
- Solo es público el contenido de `public/`. Nunca deben entregarse `backend`, `base_datos`, `.env`, `package.json` ni `README.md`, ni en local ni en Vercel.
- Las respuestas de la API con datos de una cuenta llevan `Cache-Control: private, no-store`.
- Errores internos: detalle en consola y mensaje genérico al usuario.

### 7.4 Archivos

- CV: solo PDF, máximo 4 MB. Foto y logo: JPG, PNG o WebP, máximo 2 MB. No aceptes SVG.
- Comprueba extensión, tipo MIME y **firma real del archivo** (por ejemplo, `%PDF-`).
- Recíbelos en memoria, valídalos y súbelos a Vercel Blob con `access: 'private'` y un nombre aleatorio, en las carpetas `fotos/`, `logos/` y `cv/`. En la base van la ruta del archivo en Blob y el nombre original, nunca el archivo.
- Al reemplazar, guarda el nuevo, actualiza la base y después borra el anterior. Si falla la base, borra el nuevo.
- Entrégalos mediante rutas de la API que apliquen los permisos de 7.2 y lean el archivo desde Blob, con `X-Content-Type-Options: nosniff`. No devuelvas la URL de Blob al navegador. El CV debe poder verse y descargarse.
- Los logos también pasan por la API, pero su ruta no exige sesión.
- Aísla subir, leer y borrar en un solo módulo del backend.

## 8. API mínima

Todas las rutas empiezan con `/api` y usan JSON, salvo la subida de archivos. Puedes ajustar nombres si lo justificas.

| Recurso | Operaciones |
|---|---|
| `/cuenta` | `POST /registro`, `POST /ingreso`, `POST /salida`, `GET /sesion` |
| `/empleos` | `GET` público de publicadas; la empresa crea, edita, pausa, reactiva y elimina las suyas |
| `/perfil` | `GET` y `PUT` del postulante; crear, editar y eliminar experiencias, formaciones y habilidades; subir y quitar foto y CV |
| `/empresa` | `GET` y `PUT` de sus datos; subir logo; listar sus ofertas y postulantes |
| `/postulaciones` | El postulante crea y lista las suyas; la empresa cambia el estado de las recibidas |
| `/guardados` | El postulante lista, agrega y quita |
| `/archivos` | Entrega de foto, CV y logo con control de acceso |

Solo se puede postular a ofertas publicadas. El duplicado lo impide la restricción única de la base y se responde con un mensaje entendible (409).

## 9. Interfaz

### 9.1 Dirección visual

Debe sentirse como un portal de empleo real. Toma de Computrabajo y LinkedIn los **patrones** (buscador protagonista, jerarquía clara, tarjetas limpias), pero **no copies** sus logotipos, textos, fotografías ni diseño exacto. Conserva la marca Empleo**PE**.

- Parte de las variables de `:root` y amplíalas: azul como color principal, neutros, estados, espaciados, radios y sombras. No escribas colores sueltos en los componentes.
- Una sola familia tipográfica con alternativa del sistema y una escala de tamaños definida.
- Reemplaza los emojis usados como iconos (📍, ☆, ★) por un único juego de SVG en línea.
- Contraste legible, foco visible con teclado, etiquetas en todos los campos y `alt` en las imágenes.
- Responsive a 360, 768 y 1280 px, sin desplazamiento horizontal. En móvil, menú desplegable accesible.

### 9.2 Barra de navegación (`Barra()`)

- **Visitante:** Buscar empleos, Para empresas, Iniciar sesión, Registrarse (botón destacado).
- **Postulante:** Buscar empleos, Mis postulaciones, Guardados, y menú con foto o iniciales (Mi perfil, Cerrar sesión).
- **Empresa:** Mis ofertas, Publicar oferta, Postulantes, y menú con logo o iniciales (Perfil de empresa, Cerrar sesión).

Las secciones deben poder abrirse con un enlace (por ejemplo, `/app1/#postulaciones`) y responder a los botones Atrás y Adelante del navegador.

### 9.3 Página de inicio (`/`)

1. **Portada:** título, frase que explique qué es EmpleoPE y buscador con dos campos (puesto o empresa, y ciudad). Al buscar, abre `/app1/` con los filtros ya aplicados.
2. **Qué es EmpleoPE:** propósito, en pocas líneas.
3. **Servicios y beneficios**, para postulantes y para empresas.
4. **Cómo funciona**, en 3 pasos.
5. **Ofertas recientes**, reales, desde la base y con `TarjetaEmpleo()`.
6. **Llamado final** a registrarse y pie de página ordenado.

Las cifras deben salir de la base. No inventes testimonios, cantidades ni empresas aliadas, y no pongas enlaces que no lleven a ningún lado. Para la portada usa una imagen local de licencia libre o un diseño con CSS/SVG; si falta la imagen, dímelo.

### 9.4 Perfil del postulante

Organízalo en secciones que se editan y guardan por separado: foto y datos personales, presentación, experiencia, formación, habilidades y CV.
- Celular: 9 dígitos que empiezan con 9, como ahora.
- Fecha de fin no anterior a la de inicio, con opción "Trabajo aquí actualmente" o "En curso".
- CV: ver, descargar, reemplazar y quitar, mostrando nombre y fecha.
- Indicador de perfil completo calculado con los datos reales y con lo que falta.

### 9.5 Panel de empresa

Conserva pestañas y estadísticas. Agrega **perfil de empresa editable con logo**, **edición de ofertas** (reutilizando el formulario de publicar) y, en "Postulantes", un detalle con presentación, experiencia, formación, habilidades y CV.

### 9.6 Estados de la interfaz

Toda vista contempla carga, vacío, error y éxito. Usa `avisar()` para confirmar y `mostrarError()` bajo cada campo. Pide confirmación antes de eliminar. Los textos van en español, claros y con tuteo.

## 10. Despliegue en Vercel

El repositorio ya está conectado a Vercel. Trabaja en la rama `ra4`, que genera una vista previa; `main` publica la versión final.

**Tú (Copilot):** deja el código listo, verifica que compile y entrégame la lista exacta de pasos y variables. No hagas `push` a `main`, no despliegues a producción y no me pidas pegar contraseñas en el chat.

**Yo (persona), guiado por tu README:**
1. Crear la base en TiDB Cloud Starter y obtener los datos de conexión públicos.
2. Crear en Vercel un almacén Blob **privado** y conectarlo al proyecto.
3. Cargar las variables de entorno de la sección 6 en Vercel, para *Preview* y *Production*.
4. Ejecutar `npm run importar-bd` contra la base en la nube.
5. Probar la vista previa y, cuando todo pase, unir `ra4` con `main`.

## 11. Pruebas obligatorias

Ejecuta cada caso en local contra la aplicación y la base reales, e informa del resultado. Los marcados con **(V)** se repiten en la vista previa de Vercel: si no tienes acceso, dame los pasos exactos para hacerlos yo y márcalos como pendientes.

1. **(V)** Importar `empleope.sql` en una base vacía, sin errores: en XAMPP y en TiDB Cloud.
2. **(V)** Registrar un postulante y una empresa; comprobar en `usuarios` que la clave es un hash.
3. Rechazar correo repetido, RUC repetido, contraseña corta y campos vacíos.
4. **(V)** Iniciar sesión con ambos tipos desde el mismo formulario y llegar al panel correcto.
5. **(V)** Completar el perfil, cerrar sesión, **reiniciar el servidor (en Vercel, volver a desplegar)**, volver a entrar y encontrar todo, incluidos foto y CV.
6. **(V)** Reemplazar el CV; rechazar un `.exe` renombrado a `.pdf` y un archivo demasiado grande.
7. **(V)** La empresa publica una oferta → aparece en la búsqueda → el postulante postula → la empresa lo ve y cambia el estado → el postulante ve el nuevo estado.
8. Impedir una segunda postulación a la misma oferta.
9. Pausar, reactivar, editar y eliminar ofertas.
10. **(V)** Permisos: un postulante no entra a `/app2/` ni a su API; una empresa no usa las funciones del postulante, ni modifica ofertas ajenas, ni abre el CV de quien no le postuló. Pruébalo llamando directamente a la API.
11. **(V)** `/.env`, `/README.md`, `/package.json`, `/servidor.js`, `/backend/...` y `/base_datos/empleope.sql` no se entregan. Un archivo de Blob no se abre sin pasar por la API.
12. Escribir `<img src=x onerror=alert(1)>` en el perfil, una oferta y un mensaje: debe verse como texto.
13. **(V)** `/`, `/app1`, `/app2` y `/cuenta` cargan con sus estilos, con y sin barra final. `/` muestra la página de inicio.
14. Detener MySQL en local: la página muestra un error entendible.
15. Revisar las pantallas a 360, 768 y 1280 px, sin errores en la consola del navegador.
16. **(V)** Abrir el enlace final en una ventana de incógnito y en un celular, y completar el registro y el inicio de sesión.

## 12. Fases

| Fase | Contenido | Termina cuando |
|---|---|---|
| 0. Análisis | Inspección, diferencias con este documento, plan y lista de archivos. **Sin modificar nada** | Apruebo el plan |
| 1. Base | Mover el frontend a `public/`, `index.js`, `servidor.js`, `package.json`, variables, `.sql`, conexión y `vercel.json` | El sitio actual se ve igual en local **y en la vista previa de Vercel**, y una ruta de prueba confirma la conexión a ambas bases |
| 2. Cuentas | Registro, ingreso, salida, sesión, permisos y `cuenta/` | Pasan las pruebas 1 a 4 |
| 3. Migración | `almacen.js`, `app1` y `app2` usando la API; retiro de `localStorage` | Pasan las pruebas 7 a 9 |
| 4. Perfiles | Perfil del postulante, perfil de empresa y archivos | Pasan las pruebas 5 y 6 |
| 5. Interfaz | Inicio, navegación, estilos y responsive | Pasa la prueba 15 |
| 6. Cierre | Todas las pruebas, limpieza de código sin uso (incluida la ruta de prueba), README y publicación | Pasan las 16 pruebas, las marcadas (V) también en línea |

La aplicación debe poder ejecutarse al final de cada fase.

## 13. Qué debes entregarme

**Al final de cada fase:** archivos modificados, creados y eliminados, con el motivo de cada uno; pruebas ejecutadas y su resultado; problemas pendientes; y un mensaje de commit sugerido.

**Al final del proyecto**, un README actualizado con:
- Enlace público, descripción, tecnologías, estructura y funcionalidades por tipo de cuenta.
- Instalación desde cero en Windows: instalar Node y XAMPP, iniciar Apache y MySQL, importar el `.sql` en phpMyAdmin, copiar `.env.example` a `.env`, `npm install` y `node servidor.js`.
- Publicación en línea, paso a paso: TiDB Cloud, Vercel Blob, variables de entorno, importación y despliegue.
- Cuentas de prueba de ambos tipos.
- Diagrama entidad-relación en Mermaid y tabla de rutas de la API.
- Solución de problemas frecuentes: MySQL apagado, puerto 3306 o 3000 ocupado, credenciales incorrectas, error de TLS y variables que faltan en Vercel.
- Limitaciones conocidas.

**Empieza ahora por la fase 0: inspecciona el proyecto, preséntame el análisis y el plan, y espera mi aprobación.**
