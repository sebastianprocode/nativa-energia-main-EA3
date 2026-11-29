const categorias = {
  iluminacion: "Iluminación",
  electrodomesticos: "Electrodomésticos",
  solar: "Energía solar"
};

const moneda = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0
});

export default function TarjetaProducto({ producto, onAgregar }) {
  const { nombre, categoria, precio, wattsAntes, wattsDespues, horasDia, ahorroKwhMes, ahorroPesosMes } = producto;

  return (
    <article className="tarjeta tarjeta-producto">
      <span className="categoria">{categorias[categoria] || categoria}</span>
      <h2>{nombre}</h2>
      <p>Potencia anterior: <strong>{wattsAntes} W</strong></p>
      <p>Potencia nueva: <strong>{wattsDespues} W</strong></p>
      <p>Uso estimado: <strong>{horasDia} h/día</strong></p>
      <p>Ahorro estimado: <span className="ahorro">{ahorroKwhMes} kWh/mes</span></p>
      <p className="precio">{moneda.format(precio)}</p>
      <p>Ahorro al mes: <span className="ahorro">{moneda.format(ahorroPesosMes)}</span></p>
      <button className="boton boton-pequeno" type="button" onClick={() => onAgregar(producto)}>
        Agregar al carrito
      </button>
    </article>
  );
}
