const { abrirBaseDatos } = require("./configuracion/base-datos");
const { crearAplicacion } = require("./app");

const baseDatos = abrirBaseDatos();
const app = crearAplicacion(baseDatos);
const puerto = Number(process.env.PORT) || 3001;
const servidor = app.listen(puerto, () => {
    console.log(`API lista en http://localhost:${puerto}`);
});

function cerrar() {
    servidor.close(() => {
        baseDatos.close();
        process.exit(0);
    });
}

process.on("SIGINT", cerrar);
process.on("SIGTERM", cerrar);
