const express = require("express");

function crearProductosRutas(servicio) {
    const rutas = express.Router();

    rutas.get("/", (req, res, next) => {
        try {
            res.status(200).json({ productos: servicio.listar(req.query.categoria) });
        } catch (error) {
            next(error);
        }
    });

    rutas.get("/:id", (req, res, next) => {
        try {
            res.status(200).json({ producto: servicio.buscarPorId(req.params.id) });
        } catch (error) {
            next(error);
        }
    });

    rutas.post("/", (req, res, next) => {
        try {
            res.status(201).json({ producto: servicio.crear(req.body) });
        } catch (error) {
            next(error);
        }
    });

    rutas.put("/:id", (req, res, next) => {
        try {
            res.status(200).json({ producto: servicio.actualizar(req.params.id, req.body) });
        } catch (error) {
            next(error);
        }
    });

    rutas.delete("/:id", (req, res, next) => {
        try {
            servicio.eliminar(req.params.id);
            res.status(200).json({ mensaje: "Producto eliminado correctamente." });
        } catch (error) {
            next(error);
        }
    });

    return rutas;
}

module.exports = { crearProductosRutas };
