import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { formatCLP } from "@/lib/data/format";
import { getAllIndicators } from "@/lib/data/indicators";
import { buildBreadcrumbJsonLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Calculadoras Laborales y Tributarias Chile 2027 (Boleta 16%, Sueldo, Finiquito)",
  description:
    "Calculadoras financieras gratuitas actualizadas a Chile 2027: boleta de honorarios 16,0% (Ley 21.133), sueldo bruto a líquido con 7 AFP y SII UTM, finiquito laboral, reajuste de arriendo y conversor UF.",
  path: "/calculadoras",
});

export default async function CalculadorasHubPage() {
  const { data: ind } = await getAllIndicators();
  const breadcrumbs = [
    { name: "Inicio", href: "/" },
    { name: "Calculadoras 2027", href: "/calculadoras" },
  ];

  const tools = [
    {
      kicker: "Ley 21.133 · Vigente 1 ene 2027",
      title: "Calculadora Boleta de Honorarios 2027 (16,0%)",
      desc: "Calcula el monto bruto a emitir en el SII y el líquido a recibir con la nueva retención de 16,0% (vs 15,25% en 2026).",
      href: "/calculadoras/boleta-honorarios",
      cta: "Abrir calculadora de boleta",
    },
    {
      kicker: "AFP · Fonasa/Isapre · Impuesto Único SII",
      title: "Calculadora Sueldo Bruto a Líquido Chile 2027",
      desc: `Simula tu liquidación de sueldo con UF (${formatCLP(ind.uf.valor, 2)}) y UTM (${formatCLP(ind.utm.valor, 0)}) vigentes, 7 AFP, AFC y tramos SII.`,
      href: "/calculadoras/sueldo-liquido",
      cta: "Abrir calculadora de sueldo",
    },
    {
      kicker: "Código del Trabajo · Art. 159, 160 y 161",
      title: "Calculadora de Finiquito Chile",
      desc: "Estima indemnización por años de servicio (tope 11 años y 90 UF), mes de aviso previo y vacaciones proporcionales.",
      href: "/calculadoras/finiquito",
      cta: "Abrir calculadora de finiquito",
    },
    {
      kicker: "Contratos de Arriendo Chile",
      title: "Calculadora Reajuste de Arriendo (IPC y UF)",
      desc: "Actualiza tu canon de arriendo mensual por porcentaje de IPC acumulado o variación oficial de la UF.",
      href: "/calculadoras/reajuste-arriendo",
      cta: "Abrir calculadora de arriendo",
    },
    {
      kicker: "Banco Central de Chile",
      title: "Conversor Exacto UF a Pesos Chilenos",
      desc: `Convierte cualquier monto entre UF y CLP al instante usando el valor oficial del día (${formatCLP(ind.uf.valor, 2)}).`,
      href: "/uf/100",
      cta: "Abrir conversor UF",
    },
    {
      kicker: "58 Monedas Internacionales",
      title: "Conversor de Divisas Mundiales a CLP",
      desc: "Convierte Dólar, Euro, Libra Esterlina, Real Brasileño, Sol Peruano, Peso Argentino y 52 divisas adicionales.",
      href: "/divisas",
      cta: "Abrir conversor de divisas",
    },
  ];

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />

      <section className="section">
        <div className="container">
          <Breadcrumbs items={breadcrumbs} />
          <span className="section-kicker">Herramientas Gratuitas · Normativa Chile 2027</span>
          <h1>Calculadoras Laborales, Tributarias y Financieras de Chile</h1>

          <div className="answer-capsule">
            <p>
              Todas nuestras calculadoras utilizan los valores vigentes de la{" "}
              <strong>UF ({formatCLP(ind.uf.valor, 2)})</strong> y la{" "}
              <strong>UTM ({formatCLP(ind.utm.valor, 0)})</strong> publicados por el Banco
              Central y el SII, junto con las tasas legales actualizadas a 2027 (retención de
              honorarios <strong>16,0%</strong>, comisiones de las 7 AFP y tramos oficiales del
              Impuesto Único de Segunda Categoría).
            </p>
          </div>

          <div className="grid-2" style={{ marginTop: "1.5rem" }}>
            {tools.map((t) => (
              <article key={t.href} className="card" style={{ borderTop: "3px solid var(--color-forest)", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "0.9rem" }}>
                <div>
                  <span className="section-kicker">{t.kicker}</span>
                  <h2>{t.title}</h2>
                  <p className="muted" style={{ marginBottom: 0 }}>{t.desc}</p>
                </div>
                <div>
                  <Link href={t.href} className="btn btn-primary">
                    {t.cta}
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="notice-box" style={{ marginTop: "1.75rem" }}>
            <p>
              <strong>Nota informativa:</strong> Los resultados son estimaciones referenciales
              basadas en fórmulas legales vigentes en Chile. No constituyen asesoría tributaria,
              contable ni jurídica.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
