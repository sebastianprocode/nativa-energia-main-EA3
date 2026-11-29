export default function Encabezado({ pagina }) {
  return (
    <header className="encabezado">
      <a className="marca" href="/" aria-label="Nativa Energía, inicio">nativa<span>°</span></a>
      <p className="lema">Energía inteligente para todos los días.</p>
      <nav className="menu" aria-label="Navegación principal">
        <a href="/" aria-current={pagina === "inicio" ? "page" : undefined}>Inicio</a>
        <a href="/catalogo/" aria-current={pagina === "catalogo" ? "page" : undefined}>Catálogo</a>
        <a href="/admin/" aria-current={pagina === "admin" ? "page" : undefined}>Administración</a>
      </nav>
    </header>
  );
}
