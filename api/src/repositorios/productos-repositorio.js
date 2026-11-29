function crearProductosRepositorio(baseDatos) {
    return {
        listar(categoria) {
            if (categoria) {
                return baseDatos.prepare(`
                    SELECT id, nombre, categoria, precio,
                           watts_antes AS wattsAntes,
                           watts_despues AS wattsDespues,
                           horas_dia AS horasDia
                    FROM productos
                    WHERE categoria = ?
                    ORDER BY id
                `).all(categoria);
            }

            return baseDatos.prepare(`
                SELECT id, nombre, categoria, precio,
                       watts_antes AS wattsAntes,
                       watts_despues AS wattsDespues,
                       horas_dia AS horasDia
                FROM productos
                ORDER BY id
            `).all();
        },

        buscarPorId(id) {
            return baseDatos.prepare(`
                SELECT id, nombre, categoria, precio,
                       watts_antes AS wattsAntes,
                       watts_despues AS wattsDespues,
                       horas_dia AS horasDia
                FROM productos
                WHERE id = ?
            `).get(id);
        },

        crear(producto) {
            const resultado = baseDatos.prepare(`
                INSERT INTO productos
                    (nombre, categoria, precio, watts_antes, watts_despues, horas_dia)
                VALUES (?, ?, ?, ?, ?, ?)
            `).run(
                producto.nombre,
                producto.categoria,
                producto.precio,
                producto.wattsAntes,
                producto.wattsDespues,
                producto.horasDia
            );
            return this.buscarPorId(Number(resultado.lastInsertRowid));
        },

        actualizar(id, producto) {
            const resultado = baseDatos.prepare(`
                UPDATE productos
                SET nombre = ?, categoria = ?, precio = ?, watts_antes = ?,
                    watts_despues = ?, horas_dia = ?
                WHERE id = ?
            `).run(
                producto.nombre,
                producto.categoria,
                producto.precio,
                producto.wattsAntes,
                producto.wattsDespues,
                producto.horasDia,
                id
            );
            return resultado.changes ? this.buscarPorId(id) : undefined;
        },

        eliminar(id) {
            const resultado = baseDatos.prepare(`
                DELETE FROM productos
                WHERE id = ?
                  AND NOT EXISTS (
                      SELECT 1 FROM detalle_pedidos WHERE producto_id = productos.id
                  )
            `).run(id);
            if (resultado.changes) {
                return "eliminado";
            }
            return this.buscarPorId(id) ? "en-uso" : "no-existe";
        }
    };
}

module.exports = { crearProductosRepositorio };
