const { ErrorHttp } = require("./errores");

function crearPedidosServicio(pedidosRepositorio, productosRepositorio) {
    return {
        crear(datos) {
            if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
                throw new ErrorHttp(400, "El cuerpo debe ser un objeto JSON con el nombre y los productos.");
            }
            const nombreCliente = typeof datos.nombreCliente === "string" ? datos.nombreCliente.trim() : "";
            if (nombreCliente.length < 2 || nombreCliente.length > 100) {
                throw new ErrorHttp(400, "El nombre del cliente debe tener entre 2 y 100 caracteres.");
            }
            if (!Array.isArray(datos.items) || datos.items.length === 0) {
                throw new ErrorHttp(400, "El pedido debe incluir al menos un producto.");
            }

            const itemsPorProducto = new Map();
            for (const item of datos.items) {
                if (!item || !Number.isSafeInteger(item.productoId) || item.productoId < 1 ||
                    !Number.isSafeInteger(item.cantidad) || item.cantidad < 1 || item.cantidad > 99) {
                    throw new ErrorHttp(400, "Cada producto debe tener un productoId y una cantidad entre 1 y 99.");
                }
                itemsPorProducto.set(
                    item.productoId,
                    (itemsPorProducto.get(item.productoId) || 0) + item.cantidad
                );
            }
            if ([...itemsPorProducto.values()].some((cantidad) => cantidad > 99)) {
                throw new ErrorHttp(400, "La cantidad máxima por producto es 99.");
            }

            const items = [...itemsPorProducto.entries()].map(([productoId, cantidad]) => {
                const producto = productosRepositorio.buscarPorId(productoId);
                if (!producto) {
                    throw new ErrorHttp(400, `El producto ${productoId} no existe.`);
                }
                return { producto, cantidad };
            });
            const total = items.reduce((suma, item) => suma + item.producto.precio * item.cantidad, 0);
            if (!Number.isFinite(total) || total <= 0) {
                throw new ErrorHttp(400, "No se pudo calcular un total válido para el pedido.");
            }
            return pedidosRepositorio.crear({
                nombreCliente,
                fecha: new Date().toISOString(),
                total: Math.round(total),
                items
            });
        },

        listar() {
            return pedidosRepositorio.listar();
        }
    };
}

module.exports = { crearPedidosServicio };
