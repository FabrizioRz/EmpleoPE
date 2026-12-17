const app = require('./index');

const puerto = Number(process.env.PORT) || 3000;

app.listen(puerto, () => {
  console.log(`Abre http://localhost:${puerto}/`);
});
