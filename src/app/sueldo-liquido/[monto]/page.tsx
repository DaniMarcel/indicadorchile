import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SueldoCalculator } from "@/components/calculators/SueldoCalculator";
import { JsonLd } from "@/components/JsonLd";
import { SourceBadge } from "@/components/SourceBadge";
import { AFP_CHILE_2027, calculateSueldoLiquido } from "@/lib/calculators/chile2027";
import { formatCLP, formatPercent } from "@/lib/data/format";
import {
  POPULAR_SUELDO_AMOUNTS,
  getAllIndicators,
  parseClpMontoSlug,
} from "@/lib/data/indicators";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildSoftwareAppJsonLd,
} from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

export const revalidate = 3600;
export const dynamicParams = true;

export function generateStaticParams() {
  return POPULAR_SUELDO_AMOUNTS.map((m) => ({ monto: String(m) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ monto: string }>;
}) {
  const { monto: raw } = await params;
  const monto = parseClpMontoSlug(raw);
  if (monto === null) return {};

  const { data } = await getAllIndicators();
  const sample = calculateSueldoLiquido({
    sueldoBase: monto,
    incluirGratificacion: false,
    afpId: "uno",
    sistemaSalud: "fonasa",
    tipoContrato: "indefinido",
    ufClp: data.uf.valor,
    utmClp: data.utm.valor,
  });

  return buildMetadata({
    title: `Sueldo Bruto de ${formatCLP(monto)} a Líquido en Chile 2027: ≈ ${formatCLP(sample.sueldoLiquido)}`,
    description: `¿Cuánto es un sueldo bruto de ${formatCLP(monto)} líquido en Chile 2027? Comparativa en las 7 AFP (UNO a ProVida), Fonasa 7%, Seguro de Cesantía e Impuesto Único SII.`,
    path: `/sueldo-liquido/${monto}`,
  });
}

export default async function SueldoAmountPage({
  params,
}: {
  params: Promise<{ monto: string }>;
}) {
  const { monto: raw } = await params;
  const monto = parseClpMontoSlug(raw);
  if (monto === null) {
    notFound();
  }

  const indicatorsEnv = await getAllIndicators();
  const { uf, utm } = indicatorsEnv.data;

  // Compare across all 7 AFPs (without extra gratificacion so the gross amount matches the URL exactly)
  const afpComparisons = AFP_CHILE_2027.map((afp) =>
    calculateSueldoLiquido({
      sueldoBase: monto,
      incluirGratificacion: false,
      afpId: afp.id,
      sistemaSalud: "fonasa",
      tipoContrato: "indefinido",
      ufClp: uf.valor,
      utmClp: utm.valor,
    })
  );

  const highestNet = afpComparisons[0]; // AFP UNO (lowest commission)
  const lowestNet = afpComparisons[afpComparisons.length - 1]; // AFP ProVida

  const breadcrumbs = [
    { name: "Inicio", href: "/" },
    { name: "Sueldo Líquido 2027", href: "/calculadoras/sueldo-liquido" },
    { name: `Sueldo ${formatCLP(monto)}`, href: `/sueldo-liquido/${monto}` },
  ];

  const faqs = [
    {
      question: `¿Cuánto queda líquido un sueldo bruto de ${formatCLP(monto)} en Chile 2027?`,
      answer: `Para una remuneración imponible de ${formatCLP(monto)} con Fonasa (7%) y contrato indefinido (0,6% AFC), el sueldo líquido estimado oscila entre ${formatCLP(lowestNet.sueldoLiquido)} (${lowestNet.afp.nombre}) y ${formatCLP(highestNet.sueldoLiquido)} (${highestNet.afp.nombre}), considerando un Impuesto Único aproximado de ${formatCLP(highestNet.impuestoUnico)}.`,
    },
    {
      question: `¿Cuánto paga de Impuesto Único un sueldo bruto de ${formatCLP(monto)}?`,
      answer: `Con la UTM vigente (${formatCLP(utm.valor, 0)}), la base tributable aproximada de ${formatCLP(highestNet.baseTributable)} cae en el tramo ${highestNet.tramoImpuesto.etiqueta}, resultando en un Impuesto Único estimado de ${formatCLP(highestNet.impuestoUnico)} mensuales.`,
    },
  ];

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd
        data={buildSoftwareAppJsonLd({
          name: `Simulador Sueldo Bruto ${formatCLP(monto)} a Líquido Chile 2027`,
          description: `Desglose de sueldo bruto ${formatCLP(monto)} a líquido comparando todas las AFP de Chile.`,
          url: `/sueldo-liquido/${monto}`,
        })}
      />
      <JsonLd data={buildFaqJsonLd(faqs)} />

      <section className="section">
        <div className="container">
          <Breadcrumbs items={breadcrumbs} />
          <span className="section-kicker">
            Simulación Imponible Chile 2027 · UF {formatCLP(uf.valor, 2)} · UTM {formatCLP(utm.valor, 0)}
          </span>
          <h1>
            Sueldo Bruto de {formatCLP(monto)} a Líquido en Chile 2027:{" "}
            <span className="num" style={{ color: "var(--color-forest)" }}>
              {formatCLP(highestNet.sueldoLiquido)}
            </span>
          </h1>

          <div className="answer-capsule">
            <p>
              Un sueldo imponible de <strong className="num">{formatCLP(monto)}</strong> en
              Chile (con Fonasa 7% y contrato indefinido) genera un sueldo líquido estimado de{" "}
              <strong className="num">{formatCLP(highestNet.sueldoLiquido)}</strong> en{" "}
              <strong>{highestNet.afp.nombre}</strong> (comisión 0,46%) y{" "}
              <strong className="num">{formatCLP(lowestNet.sueldoLiquido)}</strong> en{" "}
              <strong>{lowestNet.afp.nombre}</strong> (comisión 1,45%), una diferencia de{" "}
              <strong className="num">
                {formatCLP(highestNet.sueldoLiquido - lowestNet.sueldoLiquido)}
              </strong>{" "}
              al mes solo por comisión de AFP.
            </p>
          </div>

          <SourceBadge meta={indicatorsEnv.meta} dataDate={uf.fecha} />

          {/* 7 AFP Comparison Table */}
          <div style={{ marginTop: "1.5rem" }}>
            <div className="section-header">
              <h2>Comparativa por AFP para {formatCLP(monto)} Imponibles (Fonasa 7%)</h2>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>AFP</th>
                    <th className="align-right">Desc. AFP</th>
                    <th className="align-right">Fonasa 7%</th>
                    <th className="align-right">AFC 0,6%</th>
                    <th className="align-right">Imp. Único</th>
                    <th className="align-right">Sueldo Líquido</th>
                  </tr>
                </thead>
                <tbody>
                  {afpComparisons.map((row, idx) => (
                    <tr key={row.afp.id} className={idx === 0 ? "row-highlight" : undefined}>
                      <td>
                        <strong>{row.afp.nombre}</strong>{" "}
                        <span className="small muted">({formatPercent(row.afp.totalPct, 2)})</span>
                      </td>
                      <td className="align-right num">-{formatCLP(row.descuentoAfp)}</td>
                      <td className="align-right num">-{formatCLP(row.descuentoSaludTotal)}</td>
                      <td className="align-right num">-{formatCLP(row.descuentoAfc)}</td>
                      <td className="align-right num">-{formatCLP(row.impuestoUnico)}</td>
                      <td className="align-right num">
                        <strong>{formatCLP(row.sueldoLiquido)}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <AdSlot placement="below-answer" />

          <div style={{ marginTop: "1.75rem" }}>
            <SueldoCalculator ufClp={uf.valor} utmClp={utm.valor} initialSueldoBase={monto} />
          </div>

          <div style={{ marginTop: "1.75rem" }}>
            <div className="section-header">
              <h2>Otros Sueldos Brutos Frecuentes</h2>
              <Link href="/calculadoras/sueldo-liquido" className="btn btn-secondary">
                Ver tabla Impuesto Único SII
              </Link>
            </div>
            <div className="preset-links">
              {POPULAR_SUELDO_AMOUNTS.map((s) => (
                <Link
                  key={s}
                  href={`/sueldo-liquido/${s}`}
                  className={`preset-link ${s === monto ? "preset-link-active" : ""}`}
                >
                  {formatCLP(s)}
                </Link>
              ))}
            </div>
          </div>

          <div style={{ marginTop: "1.75rem" }}>
            <div className="section-header">
              <h2>Preguntas Frecuentes ({formatCLP(monto)})</h2>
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
        </div>
      </section>
    </>
  );
}
