const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const directorioDatos = path.resolve(__dirname, "../../datos");
const rutaBaseDatos = path.join(directorioDatos, "tienda.db");

function abrirBaseDatos() {
    fs.mkdirSync(directorioDatos, { recursive: true });
    return new DatabaseSync(rutaBaseDatos);
}

module.exports = { abrirBaseDatos, rutaBaseDatos };
