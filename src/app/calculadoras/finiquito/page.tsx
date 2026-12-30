import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { FiniquitoCalculator } from "@/components/calculators/FiniquitoCalculator";
import { JsonLd } from "@/components/JsonLd";
import { SourceBadge } from "@/components/SourceBadge";
import { STATUTORY_PARAMS_2027 } from "@/lib/calculators/chile2027";
import { formatCLP } from "@/lib/data/format";
import { getAllIndicators } from "@/lib/data/indicators";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildSoftwareAppJsonLd,
} from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Calculadora de Finiquito Chile 2027 — Años de Servicio, Aviso y Vacaciones",
  description:
    "Calcula tu finiquito laboral en Chile según causal del Código del Trabajo (Art. 159, 160 y 161), tope legal de 11 años y 90 UF vigentes, mes de aviso previo y vacaciones proporcionales.",
  path: "/calculadoras/finiquito",
  keywords: [
    "calculadora finiquito chile 2027",
    "calcular finiquito necesidades de la empresa art 161",
    "vacaciones proporcionales chile finiquito",
    "tope 90 uf finiquito",
  ],
});

export default async function FiniquitoPage() {
  const indicatorsEnv = await getAllIndicators();
  const { uf } = indicatorsEnv.data;
  const tope90Uf = Math.round(STATUTORY_PARAMS_2027.topeFiniquitoUf * uf.valor);

  const breadcrumbs = [
    { name: "Inicio", href: "/" },
    { name: "Calculadoras", href: "/calculadoras" },
    { name: "Finiquito Chile", href: "/calculadoras/finiquito" },
  ];

  const faqs = [
    {
      question: "¿Cuál es el tope en pesos de las 90 UF para la indemnización por años de servicio hoy?",
      answer: `Con la UF vigente (${formatCLP(uf.valor, 2)}), el tope de remuneración de 90 UF establecido en el artículo 172 del Código del Trabajo equivale a ${formatCLP(tope90Uf)} por cada año indemnizable, con un máximo de 11 años para contratos celebrados después del 14 de agosto de 1981.`,
    },
    {
      question: "¿Cuándo corresponde indemnización por años de servicio y mes de aviso?",
      answer:
        "Corresponden principalmente cuando el contrato termina por necesidades de la empresa (Art. 161 del Código del Trabajo) y el trabajador tiene al menos 1 año de antigüedad (fracción superior a 6 meses suma un año adicional). En renuncia voluntaria (Art. 159 N°2) o despido disciplinario (Art. 160) solo se pagan vacaciones proporcionales y remuneraciones pendientes.",
    },
    {
      question: "¿Cuál es el plazo legal para pagar el finiquito en Chile?",
      answer:
        "De acuerdo con el artículo 177 del Código del Trabajo, el empleador debe otorgar el finiquito y poner su pago a disposición del trabajador dentro de los 10 días hábiles siguientes a la separación.",
    },
  ];

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd
        data={buildSoftwareAppJsonLd({
          name: "Calculadora de Finiquito Laboral Chile 2027",
          description:
            "Simulador de finiquito laboral según el Código del Trabajo de Chile (Art. 159, 160 y 161), tope 90 UF, mes de aviso y feriado proporcional.",
          url: "/calculadoras/finiquito",
          dateModified: uf.fecha,
        })}
      />
      <JsonLd data={buildFaqJsonLd(faqs)} />

      <section className="section">
        <div className="container">
          <Breadcrumbs items={breadcrumbs} />
          <span className="section-kicker">
            Código del Trabajo de Chile · Tope 90 UF = {formatCLP(tope90Uf)}
          </span>
          <h1>Calculadora de Finiquito Laboral Chile 2027</h1>

          <div className="answer-capsule">
            <p>
              Estima tu finiquito en Chile aplicando las causales del{" "}
              <strong>Código del Trabajo (Art. 159, 160 y 161)</strong> con la{" "}
              <strong>UF de hoy ({formatCLP(uf.valor, 2)})</strong>: tope remuneracional de{" "}
              <strong>90 UF ({formatCLP(tope90Uf)})</strong>, límite de <strong>11 años</strong>{" "}
              de servicio, indemnización sustitutiva de aviso previo y cálculo de vacaciones
              proporcionales (1,25 días hábiles por mes trabajado).
            </p>
          </div>

          <SourceBadge meta={indicatorsEnv.meta} dataDate={uf.fecha} />

          <div style={{ marginTop: "1.35rem" }}>
            <FiniquitoCalculator ufClp={uf.valor} />
          </div>

          <AdSlot placement="below-answer" />

          <div style={{ marginTop: "2rem" }}>
            <div className="section-header">
              <h2>Derechos Según Causal de Término de Contrato</h2>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Causal Legal</th>
                    <th>Años de Servicio</th>
                    <th>Mes de Aviso</th>
                    <th>Vacaciones Proporcionales</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="row-highlight">
                    <td><strong>Art. 161 — Necesidades de la empresa</strong></td>
                    <td>Sí (≥1 año, tope 11 años / 90 UF)</td>
                    <td>Sí (si no hubo aviso 30 días)</td>
                    <td>Sí, siempre</td>
                  </tr>
                  <tr>
                    <td><strong>Art. 159 N°2 — Renuncia voluntaria</strong></td>
                    <td>No</td>
                    <td>No</td>
                    <td>Sí, siempre</td>
                  </tr>
                  <tr>
                    <td><strong>Art. 159 N°1 — Mutuo acuerdo</strong></td>
                    <td>Solo si se pacta</td>
                    <td>No</td>
                    <td>Sí, siempre</td>
                  </tr>
                  <tr>
                    <td><strong>Art. 159 N°4 — Vencimiento del plazo</strong></td>
                    <td>No</td>
                    <td>No</td>
                    <td>Sí, siempre</td>
                  </tr>
                  <tr>
                    <td><strong>Art. 160 — Causales disciplinarias</strong></td>
                    <td>No</td>
                    <td>No</td>
                    <td>Sí, siempre</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ marginTop: "2rem" }}>
            <div className="section-header">
              <h2>Preguntas Frecuentes sobre Finiquitos en Chile</h2>
            </div>
            <div className="faq-list">
              {faqs.map((faq) => (
                <article key={faq.question} className="faq-item">
                  <h3>{faq.question}</h3>
                  <p>{faq.answer}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="notice-box" style={{ marginTop: "1.75rem" }}>
            <p>
              <strong>Descargo laboral:</strong> Simulación estrictamente referencial. En
              despidos por Art. 161, el empleador puede descontar el saldo aportado a la Cuenta
              Individual de Cesantía (AFC). Ante dudas, verifica tu liquidación en la Dirección
              del Trabajo (dt.gob.cl).
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
