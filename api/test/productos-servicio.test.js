const test = require("node:test");
const assert = require("node:assert/strict");
const { crearProductosServicio } = require("../src/servicios/productos-servicio");
const { ErrorHttp } = require("../src/servicios/errores");

test("calcula el ahorro y rechaza productos inválidos", () => {
    const servicio = crearProductosServicio({
        listar: () => [{
            id: 1,
            nombre: "Bombillo LED",
            categoria: "iluminacion",
            precio: 10000,
            wattsAntes: 60,
            wattsDespues: 9,
            horasDia: 5
        }]
    });
    assert.equal(servicio.listar()[0].ahorroKwhMes, 7.65);
    assert.equal(servicio.listar()[0].ahorroPesosMes, 7268);
    assert.throws(() => servicio.crear({ nombre: "", categoria: "solar" }), (error) =>
        error instanceof ErrorHttp && error.estado === 400
    );
});
