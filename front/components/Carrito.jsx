"use client";

import { useState } from "react";

const moneda = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0
});

export default function Carrito({ items, cargando, mensajePedido, onConfirmar, onVaciar }) {
  const [nombreCliente, setNombreCliente] = useState("");
  const total = items.reduce((suma, item) => suma + item.producto.precio * item.cantidad, 0);

  function confirmar(evento) {
    evento.preventDefault();
    onConfirmar(nombreCliente);
  }

  return (
    <aside className="carrito" aria-labelledby="titulo-carrito">
      <p className="sobrelinea">Tu selección</p>
      <h2 id="titulo-carrito">Carrito</h2>
      {items.length === 0 ? <p>El carrito está vacío.</p> : (
        <ul className="lista-carrito">
          {items.map(({ producto, cantidad }) => (
            <li key={producto.id}>{producto.nombre} × {cantidad} <span>{moneda.format(producto.precio * cantidad)}</span></li>
          ))}
        </ul>
      )}
      <p className="total-carrito">Total: {moneda.format(total)}</p>
      <button className="boton boton-secundario boton-pequeno" type="button" onClick={onVaciar} disabled={!items.length}>
        Vaciar carrito
      </button>
      <form className="formulario-pedido" onSubmit={confirmar}>
        <label htmlFor="nombre-cliente">Nombre del cliente</label>
        <input
          id="nombre-cliente"
          className="campo"
          value={nombreCliente}
          onChange={(evento) => setNombreCliente(evento.target.value)}
          required
          minLength={2}
          maxLength={100}
        />
        <button className="boton boton-pequeno" type="submit" disabled={!items.length || cargando}>
          {cargando ? "Enviando…" : "Confirmar pedido"}
        </button>
      </form>
      {mensajePedido && <p className="mensaje mensaje-exito" role="status">{mensajePedido}</p>}
    </aside>
  );
}
