import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { BoletaCalculator } from "@/components/calculators/BoletaCalculator";
import { JsonLd } from "@/components/JsonLd";
import {
  RETENCION_HONORARIOS_SCHEDULE,
  calculateBoletaFromLiquido,
} from "@/lib/calculators/chile2027";
import { formatCLP } from "@/lib/data/format";
import { POPULAR_BOLETA_AMOUNTS } from "@/lib/data/indicators";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildSoftwareAppJsonLd,
} from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Calculadora Boleta de Honorarios Chile 2027 (Retención 16,0% vs 15,25%)",
  description:
    "Calcula tu boleta de honorarios en Chile 2027 con la nueva tasa de retención del 16,0% (Ley 21.133). Conversor bruto a líquido y líquido a bruto, tabla 2020–2028 y comparativa 2026 vs 2027.",
  path: "/calculadoras/boleta-honorarios",
  keywords: [
    "calculadora boleta de honorarios 2027",
    "retencion boleta honorarios 16%",
    "calcular boleta honorarios chile sii",
    "liquido a bruto boleta honorarios 2027",
  ],
});

const FAQS = [
  {
    question: "¿Cuál es el porcentaje de retención de la boleta de honorarios en Chile en 2027?",
    answer:
      "Desde el 1 de enero de 2027, la tasa legal de retención de boletas de honorarios en Chile es de 16,0% (subiendo 0,75 puntos porcentuales respecto al 15,25% vigente durante 2026), según el calendario de la Ley 21.133.",
  },
  {
    question: "¿Cómo pasar de líquido a bruto con la retención de 16,0% en 2027?",
    answer:
      "Para saber qué monto bruto emitir en el SII y recibir un líquido exacto en 2027, debes dividir el monto líquido por 0,84 (1 − 0,16). Por ejemplo, para recibir $1.000.000 líquidos debes emitir la boleta por $1.190.476 brutos (retención de $190.476).",
  },
  {
    question: "¿Hasta qué porcentaje subirá la retención de honorarios según la Ley 21.133?",
    answer:
      "La Ley 21.133 establece alzas graduales hasta llegar al tope definitivo de 17,0% a partir del 1 de enero de 2028, con el objetivo de financiar cotizaciones previsionales y de salud de trabajadores independientes en la Operación Renta.",
  },
];

export default function BoletaHonorariosPage() {
  const breadcrumbs = [
    { name: "Inicio", href: "/" },
    { name: "Calculadoras", href: "/calculadoras" },
    { name: "Boleta de Honorarios 2027", href: "/calculadoras/boleta-honorarios" },
  ];

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd
        data={buildSoftwareAppJsonLd({
          name: "Calculadora de Boleta de Honorarios Chile 2027 (16,0%)",
          description:
            "Herramienta gratuita para calcular el monto bruto, retención del 16,0% y monto líquido de boletas de honorarios electrónicas SII en Chile 2027.",
          url: "/calculadoras/boleta-honorarios",
          dateModified: "2026-12-30",
        })}
      />
      <JsonLd data={buildFaqJsonLd(FAQS)} />

      <section className="section">
        <div className="container">
          <Breadcrumbs items={breadcrumbs} />
          <span className="section-kicker">
            Ley 21.133 · Servicio de Impuestos Internos (SII)
          </span>
          <h1>Calculadora de Boleta de Honorarios Chile 2027 (16,0%)</h1>

          <div className="answer-capsule">
            <p>
              A partir del <strong>1 de enero de 2027</strong>, la retención de boletas de
              honorarios en Chile aumenta de <strong>15,25% (2026)</strong> a{" "}
              <strong>16,0% (2027)</strong>. Para recibir <strong>$1.000.000 líquidos</strong>{" "}
              en 2027 debes emitir una boleta por <strong>$1.190.476 brutos</strong> (factor
              divisor <code className="num">0,84</code>), frente a $1.179.941 en 2026.
            </p>
          </div>

          <BoletaCalculator initialAmount={1000000} initialYear={2027} />

          <AdSlot placement="below-answer" />

          {/* Ley 21.133 Schedule Table */}
          <div style={{ marginTop: "2rem" }}>
            <div className="section-header">
              <h2>Calendario Oficial de Retención Ley 21.133 (2020–2028)</h2>
              <span className="small muted">Ejemplo referencial para recibir $1.000.000 líquidos</span>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Año</th>
                    <th>Tasa Retención</th>
                    <th>Divisor Líquido → Bruto</th>
                    <th className="align-right">Bruto para $1.000.000 Líq.</th>
                    <th className="align-right">Retención SII</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {RETENCION_HONORARIOS_SCHEDULE.map((row) => {
                    const ex = calculateBoletaFromLiquido(1000000, row.year);
                    return (
                      <tr
                        key={row.year}
                        className={row.year === 2027 ? "row-highlight" : undefined}
                      >
                        <td className="num"><strong>{row.year}</strong></td>
                        <td className="num"><strong>{row.label}</strong></td>
                        <td className="num">{(1 - row.rate).toFixed(4).replace(".", ",")}</td>
                        <td className="align-right num">{formatCLP(ex.bruto)}</td>
                        <td className="align-right num">{formatCLP(ex.retencion)}</td>
                        <td className="small muted">{row.lawNote}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Preset Amounts */}
          <div style={{ marginTop: "2rem" }}>
            <div className="section-header">
              <h2>Montos Frecuentes de Boletas de Honorarios 2027</h2>
            </div>
            <div className="preset-links">
              {POPULAR_BOLETA_AMOUNTS.map((m) => (
                <Link key={m} href={`/boleta-honorarios/${m}`} className="preset-link">
                  Boleta {formatCLP(m)}
                </Link>
              ))}
            </div>
          </div>

          <AdSlot placement="in-content" />

          {/* FAQs */}
          <div style={{ marginTop: "2rem" }}>
            <div className="section-header">
              <h2>Preguntas Frecuentes sobre Boletas de Honorarios 2027</h2>
            </div>
            <div className="faq-list">
              {FAQS.map((faq) => (
                <article key={faq.question} className="faq-item">
                  <h3>{faq.question}</h3>
                  <p>{faq.answer}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="notice-box" style={{ marginTop: "1.75rem" }}>
            <p>
              <strong>Descargo tributario:</strong> Cálculo referencial basado en el artículo
              transitorio de la Ley 21.133 y parámetros públicos del SII. No reemplaza la
              emisión oficial en sii.cl ni la asesoría de un contador auditor.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
