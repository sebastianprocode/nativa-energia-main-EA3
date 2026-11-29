function crearPedidosRepositorio(baseDatos) {
    return {
        crear(pedido) {
            baseDatos.exec("BEGIN IMMEDIATE");
            try {
                const resultado = baseDatos.prepare(`
                    INSERT INTO pedidos (nombre_cliente, fecha, total)
                    VALUES (?, ?, ?)
                `).run(pedido.nombreCliente, pedido.fecha, pedido.total);
                const id = Number(resultado.lastInsertRowid);
                const insertarDetalle = baseDatos.prepare(`
                    INSERT INTO detalle_pedidos (pedido_id, producto_id, cantidad, precio_unitario)
                    VALUES (?, ?, ?, ?)
                `);
                for (const item of pedido.items) {
                    insertarDetalle.run(id, item.producto.id, item.cantidad, item.producto.precio);
                }
                baseDatos.exec("COMMIT");
                return this.buscarPorId(id);
            } catch (error) {
                baseDatos.exec("ROLLBACK");
                throw error;
            }
        },

        buscarPorId(id) {
            const pedido = baseDatos.prepare(`
                SELECT id, nombre_cliente AS nombreCliente, fecha, total
                FROM pedidos
                WHERE id = ?
            `).get(id);
            if (!pedido) {
                return undefined;
            }
            pedido.items = baseDatos.prepare(`
                SELECT dp.producto_id AS productoId, p.nombre, dp.cantidad,
                       dp.precio_unitario AS precioUnitario
                FROM detalle_pedidos dp
                JOIN productos p ON p.id = dp.producto_id
                WHERE dp.pedido_id = ?
                ORDER BY dp.producto_id
            `).all(id);
            return pedido;
        },

        listar() {
            const pedidos = baseDatos.prepare(`
                SELECT id, nombre_cliente AS nombreCliente, fecha, total
                FROM pedidos
                ORDER BY id DESC
            `).all();
            const obtenerItems = baseDatos.prepare(`
                SELECT dp.producto_id AS productoId, p.nombre, dp.cantidad,
                       dp.precio_unitario AS precioUnitario
                FROM detalle_pedidos dp
                JOIN productos p ON p.id = dp.producto_id
                WHERE dp.pedido_id = ?
                ORDER BY dp.producto_id
            `);
            return pedidos.map((pedido) => ({
                ...pedido,
                items: obtenerItems.all(pedido.id)
            }));
        }
    };
}

module.exports = { crearPedidosRepositorio };
