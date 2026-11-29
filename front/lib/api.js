const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001").replace(/\/$/, "");

async function solicitar(ruta, opciones = {}) {
  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      ...opciones,
      headers: {
        ...(opciones.body ? { "Content-Type": "application/json" } : {}),
        ...opciones.headers
      }
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }
    throw new Error(`No fue posible conectar con la API (${API_URL}). Comprueba que esté iniciada.`);
  }

  let datos;
  try {
    datos = await respuesta.json();
  } catch {
    if (!respuesta.ok) {
      throw new Error(`La API respondió con estado ${respuesta.status} y un cuerpo que no es JSON válido.`);
    }
    throw new Error("La API devolvió una respuesta que no contiene JSON válido.");
  }
  if (!respuesta.ok) {
    throw new Error(datos.error || `La API respondió con el estado ${respuesta.status}.`);
  }
  return datos;
}

export async function listarProductos(categoria = "todas", signal) {
  const parametro = categoria === "todas" ? "" : `?categoria=${encodeURIComponent(categoria)}`;
  const datos = await solicitar(`/api/productos${parametro}`, { signal });
  return datos.productos;
}

export async function crearProducto(producto) {
  const datos = await solicitar("/api/productos", {
    method: "POST",
    body: JSON.stringify(producto)
  });
  return datos.producto;
}

export async function eliminarProducto(id) {
  return solicitar(`/api/productos/${id}`, { method: "DELETE" });
}

export async function crearPedido(nombreCliente, items) {
  const datos = await solicitar("/api/pedidos", {
    method: "POST",
    body: JSON.stringify({
      nombreCliente,
      items: items.map(({ producto, cantidad }) => ({
        productoId: producto.id,
        cantidad
      }))
    })
  });
  return datos.pedido;
}
