"use client";

import { useCallback, useEffect, useState } from "react";
import { crearProducto, eliminarProducto, listarProductos } from "../lib/api";
import Encabezado from "./Encabezado";
import Pie from "./Pie";

const productoVacio = {
  nombre: "",
  categoria: "iluminacion",
  precio: "",
  wattsAntes: "",
  wattsDespues: "",
  horasDia: ""
};

const moneda = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0
});

export default function AdminApp() {
  const [productos, setProductos] = useState([]);
  const [formulario, setFormulario] = useState(productoVacio);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(true);

  const cargarProductos = useCallback(async (signal) => {
    setCargando(true);
    try {
      setProductos(await listarProductos("todas", signal));
      setError("");
    } catch (fallo) {
      if (fallo.name !== "AbortError") {
        setError(fallo.message);
      }
    } finally {
      if (!signal?.aborted) {
        setCargando(false);
      }
    }
  }, []);

  useEffect(() => {
    const controlador = new AbortController();
    cargarProductos(controlador.signal);
    return () => controlador.abort();
  }, [cargarProductos]);

  function cambiarCampo(evento) {
    const { name, value } = evento.target;
    setFormulario((actual) => ({ ...actual, [name]: value }));
  }

  async function enviarFormulario(evento) {
    evento.preventDefault();
    setError("");
    setMensaje("");
    try {
      await crearProducto({
        nombre: formulario.nombre,
        categoria: formulario.categoria,
        precio: Number(formulario.precio),
        wattsAntes: Number(formulario.wattsAntes),
        wattsDespues: Number(formulario.wattsDespues),
        horasDia: Number(formulario.horasDia)
      });
      setFormulario(productoVacio);
      setMensaje("Producto creado correctamente.");
      await cargarProductos();
    } catch (fallo) {
      setError(fallo.message);
    }
  }

  async function borrarProducto(id) {
    setError("");
    setMensaje("");
    try {
      await eliminarProducto(id);
      setMensaje(`Producto #${id} eliminado.`);
      await cargarProductos();
    } catch (fallo) {
      setError(fallo.message);
    }
  }

  return (
    <div className="contenedor">
      <Encabezado pagina="admin" />
      <main>
        <section className="pagina-intro">
          <p className="sobrelinea">Gestión de inventario</p>
          <h1>Administración de productos</h1>
          <p>Crea productos y elimina los que ya no estén disponibles.</p>
        </section>
        {error && <p className="mensaje mensaje-error" role="alert">{error}</p>}
        {mensaje && <p className="mensaje mensaje-exito" role="status">{mensaje}</p>}
        <section className="panel-admin">
          <h2>Crear producto</h2>
          <form className="formulario-admin" onSubmit={enviarFormulario}>
            <div className="campo-admin">
              <label htmlFor="nombre">Nombre</label>
              <input className="campo" id="nombre" name="nombre" value={formulario.nombre} onChange={cambiarCampo} minLength={2} maxLength={100} required />
            </div>
            <div className="campo-admin">
              <label htmlFor="categoria">Categoría</label>
              <select className="campo" id="categoria" name="categoria" value={formulario.categoria} onChange={cambiarCampo}>
                <option value="iluminacion">Iluminación</option>
                <option value="electrodomesticos">Electrodomésticos</option>
                <option value="solar">Energía solar</option>
              </select>
            </div>
            {[
              ["precio", "Precio (COP)", "0.01"],
              ["wattsAntes", "Potencia anterior (W)", "0"],
              ["wattsDespues", "Potencia nueva (W)", "0"],
              ["horasDia", "Uso diario (horas)", "0"]
            ].map(([nombre, etiqueta, minimo]) => (
              <div className="campo-admin" key={nombre}>
                <label htmlFor={nombre}>{etiqueta}</label>
                <input className="campo" id={nombre} name={nombre} type="number" step="any" min={minimo} value={formulario[nombre]} onChange={cambiarCampo} required />
              </div>
            ))}
            <button className="boton" type="submit">Guardar producto</button>
          </form>
        </section>
        <section className="panel-admin">
          <h2>Productos registrados</h2>
          {cargando ? <p>Cargando productos…</p> : (
            <div className="tabla-contenedor">
              <table>
                <thead><tr><th>Producto</th><th>Categoría</th><th>Precio</th><th>Acción</th></tr></thead>
                <tbody>
                  {productos.map(({ id, nombre, categoria, precio }) => (
                    <tr key={id}>
                      <td>{nombre}</td><td>{categoria}</td><td>{moneda.format(precio)}</td>
                      <td><button className="boton boton-peligro boton-pequeno" type="button" onClick={() => borrarProducto(id)}>Eliminar</button></td>
                    </tr>
                  ))}
                  {productos.length === 0 && <tr><td colSpan="4">No hay productos registrados.</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
      <Pie />
    </div>
  );
}
