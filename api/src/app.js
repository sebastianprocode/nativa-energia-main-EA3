const express = require("express");
const { crearProductosRepositorio } = require("./repositorios/productos-repositorio");
const { crearPedidosRepositorio } = require("./repositorios/pedidos-repositorio");
const { inicializarEsquema } = require("./repositorios/esquema-repositorio");
const { crearProductosServicio } = require("./servicios/productos-servicio");
const { crearPedidosServicio } = require("./servicios/pedidos-servicio");
const { ErrorHttp } = require("./servicios/errores");
const { crearProductosRutas } = require("./rutas/productos-rutas");
const { crearPedidosRutas } = require("./rutas/pedidos-rutas");

function crearAplicacion(baseDatos) {
    inicializarEsquema(baseDatos);
    const productosRepositorio = crearProductosRepositorio(baseDatos);
    const pedidosRepositorio = crearPedidosRepositorio(baseDatos);
    const productosServicio = crearProductosServicio(productosRepositorio);
    const pedidosServicio = crearPedidosServicio(pedidosRepositorio, productosRepositorio);
    const app = express();

    app.disable("x-powered-by");
    app.use((req, res, next) => {
        const origen = req.get("origin");
        const permitidos = (process.env.ORIGENES_PERMITIDOS || "http://localhost:3000,http://127.0.0.1:3000")
            .split(",")
            .map((valor) => valor.trim());
        if (origen && permitidos.includes(origen)) {
            res.set("Access-Control-Allow-Origin", origen);
            res.set("Vary", "Origin");
        }
        res.set("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
        res.set("Access-Control-Allow-Headers", "Content-Type");
        if (req.method === "OPTIONS") {
            return res.sendStatus(204);
        }
        return next();
    });
    app.use(express.json({ limit: "32kb" }));
    app.get("/", (req, res) => res.status(200).json({ mensaje: "API Nativa Energía" }));
    app.use("/api/productos", crearProductosRutas(productosServicio));
    app.use("/api/pedidos", crearPedidosRutas(pedidosServicio));
    app.use((req, res) => res.status(404).json({ error: "Ruta no encontrada." }));
    app.use((error, req, res, next) => {
        if (res.headersSent) {
            return next(error);
        }
        if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
            return res.status(400).json({ error: "El cuerpo de la petición no contiene JSON válido." });
        }
        if (error instanceof ErrorHttp) {
            return res.status(error.estado).json({ error: error.message });
        }
        console.error("Error interno de la API:", error);
        return res.status(500).json({ error: "Ocurrió un error interno. Intenta de nuevo más tarde." });
    });
    return app;
}

module.exports = { crearAplicacion };
