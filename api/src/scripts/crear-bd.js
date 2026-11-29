const { abrirBaseDatos } = require("../configuracion/base-datos");
const { inicializarEsquema } = require("../repositorios/esquema-repositorio");

const baseDatos = abrirBaseDatos();
try {
    const resultado = inicializarEsquema(baseDatos);
    console.log(`Base de datos lista: ${resultado.productosIniciales} productos de ejemplo cargados si estaba vacía.`);
} finally {
    baseDatos.close();
}
