import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { BoletaCalculator } from "@/components/calculators/BoletaCalculator";
import { JsonLd } from "@/components/JsonLd";
import {
  calculateBoletaFromBruto,
  calculateBoletaFromLiquido,
} from "@/lib/calculators/chile2027";
import { formatCLP } from "@/lib/data/format";
import { POPULAR_BOLETA_AMOUNTS, parseClpMontoSlug } from "@/lib/data/indicators";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildSoftwareAppJsonLd,
} from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

export const revalidate = 3600;
export const dynamicParams = true;

export function generateStaticParams() {
  return POPULAR_BOLETA_AMOUNTS.map((m) => ({ monto: String(m) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ monto: string }>;
}) {
  const { monto: raw } = await params;
  const monto = parseClpMontoSlug(raw);
  if (monto === null) return {};

  const liqToBruto27 = calculateBoletaFromLiquido(monto, 2027);
  const brutoToLiq27 = calculateBoletaFromBruto(monto, 2027);

  return buildMetadata({
    title: `Boleta de Honorarios por ${formatCLP(monto)} en 2027 (16%): Bruto ${formatCLP(liqToBruto27.bruto)} / Líquido ${formatCLP(brutoToLiq27.liquido)}`,
    description: `Cálculo exacto de boleta de honorarios por ${formatCLP(monto)} CLP en Chile 2027 (retención 16,0% vs 15,25% en 2026): cuánto emitir en el SII y cuánto recibes líquido.`,
    path: `/boleta-honorarios/${monto}`,
  });
}

export default async function BoletaAmountPage({
  params,
}: {
  params: Promise<{ monto: string }>;
}) {
  const { monto: raw } = await params;
  const monto = parseClpMontoSlug(raw);
  if (monto === null) {
    notFound();
  }

  const l2b27 = calculateBoletaFromLiquido(monto, 2027);
  const l2b26 = calculateBoletaFromLiquido(monto, 2026);
  const b2l27 = calculateBoletaFromBruto(monto, 2027);
  const b2l26 = calculateBoletaFromBruto(monto, 2026);

  const breadcrumbs = [
    { name: "Inicio", href: "/" },
    { name: "Boleta Honorarios 2027", href: "/calculadoras/boleta-honorarios" },
    { name: `Boleta ${formatCLP(monto)}`, href: `/boleta-honorarios/${monto}` },
  ];

  const faqs = [
    {
      question: `¿Por cuánto debo hacer una boleta de honorarios en 2027 para recibir ${formatCLP(monto)} líquidos?`,
      answer: `Con la retención de 16,0% vigente en Chile desde el 1 de enero de 2027, para recibir ${formatCLP(monto)} líquidos debes emitir la boleta por ${formatCLP(l2b27.bruto)} brutos. La retención SII será de ${formatCLP(l2b27.retencion)}.`,
    },
    {
      question: `¿Cuánto recibo líquido si hago una boleta de ${formatCLP(monto)} brutos en 2027?`,
      answer: `Si emites una boleta por ${formatCLP(monto)} brutos en 2027, se retiene el 16,0% (${formatCLP(b2l27.retencion)}) y recibirás ${formatCLP(b2l27.liquido)} líquidos en tu cuenta.`,
    },
    {
      question: `¿Cuál es la diferencia entre 2026 (15,25%) y 2027 (16,0%) para ${formatCLP(monto)}?`,
      answer: `Para recibir ${formatCLP(monto)} líquidos, en 2026 emitías ${formatCLP(l2b26.bruto)} brutos; en 2027 debes emitir ${formatCLP(l2b27.bruto)} brutos (+${formatCLP(l2b27.bruto - l2b26.bruto)} de retención por boleta).`,
    },
  ];

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd
        data={buildSoftwareAppJsonLd({
          name: `Calculadora Boleta de Honorarios ${formatCLP(monto)} Chile 2027`,
          description: `Cálculo bruto y líquido para boleta de honorarios por ${formatCLP(monto)} con tasa 16,0% en 2027.`,
          url: `/boleta-honorarios/${monto}`,
        })}
      />
      <JsonLd data={buildFaqJsonLd(faqs)} />

      <section className="section">
        <div className="container">
          <Breadcrumbs items={breadcrumbs} />
          <span className="section-kicker">Retención Ley 21.133 · 2027 (16,0%) vs 2026 (15,25%)</span>
          <h1>Boleta de Honorarios por {formatCLP(monto)} en Chile 2027</h1>

          <div className="answer-capsule">
            <p>
              Con la retención del <strong>16,0% vigente en 2027</strong>: si deseas recibir{" "}
              <strong className="num">{formatCLP(monto)} líquidos</strong> debes emitir tu boleta
              por <strong className="num">{formatCLP(l2b27.bruto)} brutos</strong> (retención{" "}
              {formatCLP(l2b27.retencion)}). En cambio, si el monto pactado de{" "}
              <strong className="num">{formatCLP(monto)} es bruto</strong>, recibirás{" "}
              <strong className="num">{formatCLP(b2l27.liquido)} líquidos</strong> (retención{" "}
              {formatCLP(b2l27.retencion)}).
            </p>
          </div>

          <div className="table-wrap" style={{ marginBottom: "1.5rem" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Escenario para {formatCLP(monto)}</th>
                  <th className="align-right">Año 2026 (15,25%)</th>
                  <th className="align-right">Año 2027 (16,00%)</th>
                  <th className="align-right">Diferencia 2027 vs 2026</th>
                </tr>
              </thead>
              <tbody>
                <tr className="row-highlight">
                  <td><strong>Si quieres recibir {formatCLP(monto)} líquidos → Emitir Bruto</strong></td>
                  <td className="align-right num">{formatCLP(l2b26.bruto)}</td>
                  <td className="align-right num"><strong>{formatCLP(l2b27.bruto)}</strong></td>
                  <td className="align-right num delta-down">+{formatCLP(l2b27.bruto - l2b26.bruto)}</td>
                </tr>
                <tr>
                  <td>Retención SII (caso líquido deseado)</td>
                  <td className="align-right num">{formatCLP(l2b26.retencion)}</td>
                  <td className="align-right num">{formatCLP(l2b27.retencion)}</td>
                  <td className="align-right num">+{formatCLP(l2b27.retencion - l2b26.retencion)}</td>
                </tr>
                <tr className="row-highlight">
                  <td><strong>Si pactaste {formatCLP(monto)} brutos → Recibes Líquido</strong></td>
                  <td className="align-right num">{formatCLP(b2l26.liquido)}</td>
                  <td className="align-right num"><strong>{formatCLP(b2l27.liquido)}</strong></td>
                  <td className="align-right num delta-down">{formatCLP(b2l27.liquido - b2l26.liquido)}</td>
                </tr>
                <tr>
                  <td>Retención SII (caso bruto pactado)</td>
                  <td className="align-right num">{formatCLP(b2l26.retencion)}</td>
                  <td className="align-right num">{formatCLP(b2l27.retencion)}</td>
                  <td className="align-right num">+{formatCLP(b2l27.retencion - b2l26.retencion)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <AdSlot placement="below-answer" />

          <BoletaCalculator initialAmount={monto} initialYear={2027} />

          <div style={{ marginTop: "1.75rem" }}>
            <div className="section-header">
              <h2>Otros Montos de Boleta de Honorarios 2027</h2>
              <Link href="/calculadoras/boleta-honorarios" className="btn btn-secondary">
                Ver calendario 2020–2028
              </Link>
            </div>
            <div className="preset-links">
              {POPULAR_BOLETA_AMOUNTS.map((m) => (
                <Link
                  key={m}
                  href={`/boleta-honorarios/${m}`}
                  className={`preset-link ${m === monto ? "preset-link-active" : ""}`}
                >
                  {formatCLP(m)}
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
