const opciones = [
  ["todas", "Todas"],
  ["iluminacion", "Iluminación"],
  ["electrodomesticos", "Electrodomésticos"],
  ["solar", "Energía solar"]
];

export default function Filtros({ categoria, onCambiar }) {
  return (
    <div className="filtros" role="group" aria-label="Filtrar por categoría">
      {opciones.map(([valor, etiqueta]) => (
        <button
          className={`filtro${categoria === valor ? " activo" : ""}`}
          type="button"
          key={valor}
          aria-pressed={categoria === valor}
          onClick={() => onCambiar(valor)}
        >
          {etiqueta}
        </button>
      ))}
    </div>
  );
}
