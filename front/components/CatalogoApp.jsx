"use client";

import { useEffect, useState } from "react";
import { crearPedido, listarProductos } from "../lib/api";
import Carrito from "./Carrito";
import Encabezado from "./Encabezado";
import Filtros from "./Filtros";
import Pie from "./Pie";
import TarjetaProducto from "./TarjetaProducto";

export default function CatalogoApp() {
  const [productos, setProductos] = useState([]);
  const [categoria, setCategoria] = useState("todas");
  const [carrito, setCarrito] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [enviandoPedido, setEnviandoPedido] = useState(false);
  const [error, setError] = useState("");
  const [mensajePedido, setMensajePedido] = useState("");

  useEffect(() => {
    const controlador = new AbortController();
    async function cargarProductos() {
      setCargando(true);
      setError("");
      try {
        const resultado = await listarProductos(categoria, controlador.signal);
        setProductos(resultado);
      } catch (fallo) {
        if (fallo.name !== "AbortError") {
          setError(fallo.message);
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false);
        }
      }
    }
    cargarProductos();
    return () => controlador.abort();
  }, [categoria]);

  function agregar(producto) {
    setMensajePedido("");
    setCarrito((actual) => {
      const existe = actual.find((item) => item.producto.id === producto.id);
      if (existe) {
        return actual.map((item) => item.producto.id === producto.id
          ? { ...item, cantidad: item.cantidad + 1 }
          : item);
      }
      return [...actual, { producto, cantidad: 1 }];
    });
  }

  async function confirmarPedido(nombreCliente) {
    setEnviandoPedido(true);
    setError("");
    setMensajePedido("");
    try {
      const pedido = await crearPedido(nombreCliente, carrito);
      setMensajePedido(`Pedido #${pedido.id} confirmado. Total: ${new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
      }).format(pedido.total)}.`);
      setCarrito([]);
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setEnviandoPedido(false);
    }
  }

  return (
    <div className="contenedor">
      <Encabezado pagina="catalogo" />
      <main>
        <section className="pagina-intro">
          <p className="sobrelinea">Compra consciente</p>
          <h1>Equipos para consumir mejor</h1>
          <p>Busca por nombre o filtra por categoría. El ahorro mensual usa una tarifa de referencia de $950 COP/kWh.</p>
        </section>
        <section className="controles-catalogo" aria-label="Buscar y filtrar productos">
          <Filtros categoria={categoria} onCambiar={setCategoria} />
        </section>
        {error && <p className="mensaje mensaje-error" role="alert">{error}</p>}
        <div className="catalogo">
          <section aria-label="Productos disponibles">
            <p className="resultado-busqueda" aria-live="polite">
              {cargando ? "Cargando productos…" : `${productos.length} ${productos.length === 1 ? "producto disponible" : "productos disponibles"}`}
            </p>
            {!cargando && productos.length === 0 && !error && <p>No hay productos en esta categoría.</p>}
            <div className="rejilla productos">
              {productos.map((producto) => (
                <TarjetaProducto key={producto.id} producto={producto} onAgregar={agregar} />
              ))}
            </div>
          </section>
          <Carrito
            items={carrito}
            cargando={enviandoPedido}
            mensajePedido={mensajePedido}
            onConfirmar={confirmarPedido}
            onVaciar={() => setCarrito([])}
          />
        </div>
      </main>
      <Pie />
    </div>
  );
}
