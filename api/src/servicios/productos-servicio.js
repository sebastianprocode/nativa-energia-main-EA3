const { ErrorHttp } = require("./errores");

const categoriasValidas = new Set(["iluminacion", "electrodomesticos", "solar"]);

function calcularAhorro(producto) {
    const ahorroKwhMes = Math.max(
        0,
        (producto.wattsAntes - producto.wattsDespues) * producto.horasDia * 30 / 1000
    );
    return {
        ...producto,
        ahorroKwhMes: Number(ahorroKwhMes.toFixed(2)),
        ahorroPesosMes: Math.round(ahorroKwhMes * 950)
    };
}

function validarProducto(datos) {
    if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
        throw new ErrorHttp(400, "El cuerpo debe ser un objeto JSON con los datos del producto.");
    }

    const nombre = typeof datos.nombre === "string" ? datos.nombre.trim() : "";
    const categoria = datos.categoria;
    const numeros = ["precio", "wattsAntes", "wattsDespues", "horasDia"];
    if (nombre.length < 2 || nombre.length > 100) {
        throw new ErrorHttp(400, "El nombre debe tener entre 2 y 100 caracteres.");
    }
    if (!categoriasValidas.has(categoria)) {
        throw new ErrorHttp(400, "La categoría debe ser iluminacion, electrodomesticos o solar.");
    }
    if (numeros.some((campo) => typeof datos[campo] !== "number" || !Number.isFinite(datos[campo]))) {
        throw new ErrorHttp(400, "Precio, potencias y horas deben ser números válidos.");
    }
    if (datos.precio <= 0 || datos.wattsAntes < 0 || datos.wattsDespues < 0 || datos.horasDia < 0) {
        throw new ErrorHttp(400, "El precio debe ser mayor que cero y las demás cantidades no pueden ser negativas.");
    }
    return {
        nombre,
        categoria,
        precio: datos.precio,
        wattsAntes: datos.wattsAntes,
        wattsDespues: datos.wattsDespues,
        horasDia: datos.horasDia
    };
}

function crearProductosServicio(repositorio) {
    return {
        listar(categoria) {
            if (categoria && !categoriasValidas.has(categoria)) {
                throw new ErrorHttp(400, "La categoría solicitada no es válida.");
            }
            return repositorio.listar(categoria).map(calcularAhorro);
        },

        buscarPorId(idTexto) {
            const id = Number(idTexto);
            if (!Number.isSafeInteger(id) || id < 1) {
                throw new ErrorHttp(400, "El id debe ser un entero positivo.");
            }
            const producto = repositorio.buscarPorId(id);
            if (!producto) {
                throw new ErrorHttp(404, "No existe un producto con ese id.");
            }
            return calcularAhorro(producto);
        },

        crear(datos) {
            return calcularAhorro(repositorio.crear(validarProducto(datos)));
        },

        actualizar(idTexto, datos) {
            const id = Number(idTexto);
            if (!Number.isSafeInteger(id) || id < 1) {
                throw new ErrorHttp(400, "El id debe ser un entero positivo.");
            }
            const producto = repositorio.actualizar(id, validarProducto(datos));
            if (!producto) {
                throw new ErrorHttp(404, "No existe un producto con ese id.");
            }
            return calcularAhorro(producto);
        },

        eliminar(idTexto) {
            const id = Number(idTexto);
            if (!Number.isSafeInteger(id) || id < 1) {
                throw new ErrorHttp(400, "El id debe ser un entero positivo.");
            }
            const resultado = repositorio.eliminar(id);
            if (resultado === "no-existe") {
                throw new ErrorHttp(404, "No existe un producto con ese id.");
            }
            if (resultado === "en-uso") {
                throw new ErrorHttp(400, "No se puede eliminar un producto incluido en un pedido.");
            }
        }
    };
}

module.exports = { crearProductosServicio, validarProducto };
