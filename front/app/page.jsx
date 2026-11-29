import Encabezado from "../components/Encabezado";
import Pie from "../components/Pie";

export default function Inicio() {
  return (
    <div className="contenedor">
      <Encabezado pagina="inicio" />
      <main>
        <section className="hero">
          <p className="sobrelinea">Eficiencia que se nota</p>
          <h1>Menos consumo.<br />Más tranquilidad.</h1>
          <p>
            Encuentra equipos eficientes que ayudan a reducir tu consumo y a cuidar tu
            presupuesto, incluso cuando sube el costo de la energía.
          </p>
          <a className="boton" href="/catalogo/">Explorar equipos</a>
        </section>
        <section className="seccion">
          <p className="sobrelinea">Una decisión práctica</p>
          <h2>¿Por qué elegir un equipo eficiente?</h2>
          <div className="rejilla beneficios">
            <article className="tarjeta"><span className="numero">01</span><h3>Reduce el consumo</h3><p>Un equipo eficiente entrega el mismo servicio usando menos energía, día tras día.</p></article>
            <article className="tarjeta"><span className="numero">02</span><h3>Cuida tu presupuesto</h3><p>Consulta el ahorro mensual estimado de cada equipo y compáralo con su precio.</p></article>
            <article className="tarjeta"><span className="numero">03</span><h3>Compra con criterio</h3><p>Conoce la potencia del equipo nuevo y del equipo que puede reemplazar.</p></article>
          </div>
        </section>
      </main>
      <Pie />
    </div>
  );
}
