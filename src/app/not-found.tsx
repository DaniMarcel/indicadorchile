import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: "700px", paddingBlock: "2rem" }}>
        <span className="section-kicker">Error 404 · Página no encontrada</span>
        <h1>No encontramos el indicador o cálculo solicitado</h1>
        <p className="muted">
          Verifica la dirección ingresada o vuelve a nuestra portada para consultar el valor
          oficial de la UF hoy, Dólar Observado, UTM y las calculadoras Chile 2027.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.25rem" }}>
          <Link href="/" className="btn btn-primary">
            Ir a IndicadorChile
          </Link>
          <Link href="/indicador/uf" className="btn btn-secondary">
            Valor UF Hoy
          </Link>
          <Link href="/calculadoras/boleta-honorarios" className="btn btn-secondary">
            Boleta Honorarios 2027 (16%)
          </Link>
        </div>
      </div>
    </section>
  );
}
