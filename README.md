# EmpleoPE

Bolsa de trabajo estilo Computrabajo, hecha con **la misma estructura del proyecto RA2-TPA**:
JavaScript puro, sin frameworks, sin base de datos y sin `npm install`.

## Cómo ejecutarlo

1. Abre la carpeta en VS Code.
2. En la terminal: `node servidor.js`
3. Abre http://localhost:3000/

## Estructura (igual que la del profe)

```text
EmpleoPE/
├── componentes/        Piezas reutilizables: cada una es una función que devuelve HTML
│   ├── boton.js        Boton(texto, accion, tipo)              <- igual que la del profe
│   ├── tarjeta.js      Tarjeta(titulo, contenido)              <- igual que la del profe
│   ├── campo.js        Campo(...) + valor(), mostrarError(), leerMonto()
│   ├── selector.js     Selector(...)  lista desplegable
│   ├── empleo.js       TarjetaEmpleo(...)  oferta en la lista de resultados
│   ├── insignia.js     Insignia(estado)  etiqueta de color (Recibida, Entrevista...)
│   ├── pestanas.js     Pestanas(...)
│   ├── aviso.js        avisar('texto')  mensaje emergente
│   ├── barra.js        Barra() y Pie()  parte superior e inferior
│   └── formato.js      esc(), soles(), hace(), sinTildes()
├── datos/
│   └── almacen.js      Guarda y lee todo en el navegador (localStorage) + datos de ejemplo
├── app1/               Postulante: buscar, postular, guardar, mis postulaciones, mi perfil
│   ├── index.html
│   └── app.js
├── app2/               Empresa: registrarse, publicar ofertas, ver postulantes y cambiar su estado
│   ├── index.html
│   └── app.js
├── estilos.css         Estilos de todo el sitio
└── servidor.js         Sirve los archivos (igual que el del profe)
```

La página de inicio (`/`) la dibuja `app1/app.js`, como en RA2-TPA.

## Cómo se conectan las dos apps

`app1` y `app2` usan el mismo `datos/almacen.js`. Todo lo que una app guarda
(`guardarDatos()`) lo lee la otra: si una empresa publica una oferta en `app2`,
aparece en la búsqueda de `app1`; si la empresa cambia el estado de una
postulación, el postulante lo ve en "Mis postulaciones".

## Para probar

- **Empresa de demostración:** en `/app2/` pulsa "Usar empresa de demostración"
  (o ingresa con el RUC `20612345678`). Ya tiene ofertas y 3 postulantes.
- **Otras empresas de ejemplo:** RUC `20501234567` (Andina Retail), `20498765432` (TecnoSur),
  `20555111222` (Valle Verde Agro), `20444333221` (Centro Médico San Gabriel).
- **Postulante:** en `/app1/` crea tu perfil (pestaña "Mi perfil") y ya puedes postular y guardar.
- Al final de cada página hay un enlace para **restablecer los datos de ejemplo**.

## Qué se simplificó respecto a EmpleoPE_Beta_JS

| Beta (Express + SQLite) | Esta versión |
|---|---|
| Registro con contraseña, sesiones, bcrypt | Sin contraseña: el perfil / RUC identifica a la persona (es una maqueta) |
| Servidor con API y base de datos SQLite | `localStorage` del navegador |
| Subida de CV, mensajería, panel de administrador | No incluido (se puede agregar como una app3 si lo necesitan) |

Los datos viven en el navegador de quien usa la página: no se comparten entre computadoras.
Todas las empresas, RUC, correos y postulantes de ejemplo son ficticios.
