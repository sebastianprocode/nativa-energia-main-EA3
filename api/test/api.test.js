const test = require("node:test");
const assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");
const { crearAplicacion } = require("../src/app");

test("expone los endpoints de productos y pedidos con estados y JSON esperados", async (t) => {
    const baseDatos = new DatabaseSync(":memory:");
    const servidor = crearAplicacion(baseDatos).listen(0);
    await new Promise((resolve) => servidor.once("listening", resolve));
    const url = `http://127.0.0.1:${servidor.address().port}`;
    t.after(async () => {
        await new Promise((resolve, reject) => servidor.close((error) => error ? reject(error) : resolve()));
        baseDatos.close();
    });

    async function solicitar(ruta, opciones) {
        const respuesta = await fetch(`${url}${ruta}`, opciones);
        return { estado: respuesta.status, cuerpo: await respuesta.json() };
    }

    const lista = await solicitar("/api/productos");
    assert.equal(lista.estado, 200);
    assert.equal(lista.cuerpo.productos.length, 8);

    const filtro = await solicitar("/api/productos?categoria=solar");
    assert.equal(filtro.estado, 200);
    assert.equal(filtro.cuerpo.productos.length, 2);

    const producto = await solicitar("/api/productos/1");
    assert.equal(producto.estado, 200);
    assert.equal(producto.cuerpo.producto.nombre, "Bombillo LED 9 W");

    const encabezados = { "content-type": "application/json" };
    const invalido = await solicitar("/api/productos", {
        method: "POST",
        headers: encabezados,
        body: JSON.stringify({ nombre: "", categoria: "inventada" })
    });
    assert.equal(invalido.estado, 400);
    assert.ok(invalido.cuerpo.error);

    const creado = await solicitar("/api/productos", {
        method: "POST",
        headers: encabezados,
        body: JSON.stringify({
            nombre: "Producto de prueba",
            categoria: "solar",
            precio: 10000,
            wattsAntes: 50,
            wattsDespues: 10,
            horasDia: 5
        })
    });
    assert.equal(creado.estado, 201);

    const actualizado = await solicitar(`/api/productos/${creado.cuerpo.producto.id}`, {
        method: "PUT",
        headers: encabezados,
        body: JSON.stringify({
            nombre: "Producto actualizado",
            categoria: "solar",
            precio: 12000,
            wattsAntes: 50,
            wattsDespues: 8,
            horasDia: 5
        })
    });
    assert.equal(actualizado.estado, 200);
    assert.equal(actualizado.cuerpo.producto.nombre, "Producto actualizado");

    const faltante = await solicitar("/api/productos/999");
    assert.equal(faltante.estado, 404);

    const pedido = await solicitar("/api/pedidos", {
        method: "POST",
        headers: encabezados,
        body: JSON.stringify({
            nombreCliente: "Juan Sebastián Molina",
            items: [{ productoId: 1, cantidad: 2 }]
        })
    });
    assert.equal(pedido.estado, 201);
    assert.equal(pedido.cuerpo.pedido.total, 17800);

    const pedidos = await solicitar("/api/pedidos");
    assert.equal(pedidos.estado, 200);
    assert.equal(pedidos.cuerpo.pedidos.length, 1);

    const borrarUsado = await solicitar("/api/productos/1", { method: "DELETE" });
    assert.equal(borrarUsado.estado, 400);

    const borrar = await solicitar(`/api/productos/${creado.cuerpo.producto.id}`, { method: "DELETE" });
    assert.equal(borrar.estado, 200);
    const borrarNoExiste = await solicitar("/api/productos/999", { method: "DELETE" });
    assert.equal(borrarNoExiste.estado, 404);
});
