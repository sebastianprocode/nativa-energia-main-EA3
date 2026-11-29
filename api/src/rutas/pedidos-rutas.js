const express = require("express");

function crearPedidosRutas(servicio) {
    const rutas = express.Router();
    rutas.get("/", (req, res, next) => {
        try {
            res.status(200).json({ pedidos: servicio.listar() });
        } catch (error) {
            next(error);
        }
    });
    rutas.post("/", (req, res, next) => {
        try {
            res.status(201).json({ pedido: servicio.crear(req.body) });
        } catch (error) {
            next(error);
        }
    });
    return rutas;
}

module.exports = { crearPedidosRutas };
