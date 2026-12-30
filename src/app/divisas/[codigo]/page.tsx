import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CurrencyConverter } from "@/components/calculators/CurrencyConverter";
import { JsonLd } from "@/components/JsonLd";
import { SourceBadge } from "@/components/SourceBadge";
import { formatCLP, formatNumberCL } from "@/lib/data/format";
import { getCurrencies } from "@/lib/data/indicators";
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  const { data } = await getCurrencies();
  return data.map((c) => ({ codigo: c.codigo.toLowerCase() }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ codigo: string }>;
}) {
  const { codigo } = await params;
  const code = codigo.toUpperCase();
  const { data } = await getCurrencies();
  const currency = data.find((c) => c.codigo === code);
  if (!currency) return {};

  return buildMetadata({
    title: `${currency.nombre} (${currency.codigo}) a Pesos Chilenos Hoy: ${formatCLP(currency.valor, 2)}`,
    description: `Tipo de cambio hoy de ${currency.nombre} (${currency.codigo}) a Peso Chileno (CLP): 1 ${currency.codigo} = ${formatCLP(currency.valor, 2)}. Conversor rápido y tabla de equivalencias.`,
    path: `/divisas/${codigo.toLowerCase()}`,
  });
}

const FX_PRESETS = [1, 5, 10, 20, 50, 100, 250, 500, 1000, 5000];

export default async function CurrencyDetailPage({
  params,
}: {
  params: Promise<{ codigo: string }>;
}) {
  const { codigo } = await params;
  const code = codigo.toUpperCase();
  const { data: currencies, meta } = await getCurrencies();
  const currency = currencies.find((c) => c.codigo === code);

  if (!currency) {
    notFound();
  }

  const breadcrumbs = [
    { name: "Inicio", href: "/" },
    { name: "Divisas", href: "/divisas" },
    { name: `${currency.codigo} a CLP`, href: `/divisas/${codigo.toLowerCase()}` },
  ];

  const faqs = [
    {
      question: `¿Cuánto vale 1 ${currency.nombre} (${currency.codigo}) en pesos chilenos hoy?`,
      answer: `Según la paridad referencial vigente, 1 ${currency.codigo} (${currency.nombre}) equivale a ${formatCLP(currency.valor, 2)} CLP.`,
    },
    {
      question: `¿Cuánto son 100 ${currency.codigo} en pesos chilenos?`,
      answer: `Al tipo de cambio referencial actual (${formatCLP(currency.valor, 2)} por unidad), 100 ${currency.codigo} equivalen a ${formatCLP(Math.round(currency.valor * 100))} CLP.`,
    },
  ];

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={buildFaqJsonLd(faqs)} />

      <section className="section">
        <div className="container">
          <Breadcrumbs items={breadcrumbs} />
          <span className="section-kicker">Paridad Cambiaria · {currency.codigo} / CLP</span>
          <h1>
            {currency.nombre} ({currency.codigo}) a Pesos Chilenos:{" "}
            <span className="num" style={{ color: "var(--color-forest)" }}>
              {formatCLP(currency.valor, 2)}
            </span>
          </h1>

          <div className="answer-capsule">
            <p>
              El tipo de cambio referencial de <strong>1 {currency.nombre} ({currency.codigo})</strong>{" "}
              en Chile es de <strong className="num">{formatCLP(currency.valor, 2)} CLP</strong>.
              Por su parte, <strong>$10.000 CLP</strong> equivalen aproximadamente a{" "}
              <strong className="num">
                {formatNumberCL(10000 / currency.valor, 2)} {currency.codigo}
              </strong>
              .
            </p>
          </div>

          <SourceBadge meta={meta} />

          <div style={{ marginTop: "1.5rem" }}>
            <CurrencyConverter currencies={currencies} initialCode={currency.codigo} />
          </div>

          <AdSlot placement="below-answer" />

          <div className="grid-2" style={{ marginTop: "1.75rem" }}>
            <div>
              <div className="section-header">
                <h2>Tabla {currency.codigo} → CLP</h2>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{currency.codigo}</th>
                      <th className="align-right">Pesos Chilenos (CLP)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {FX_PRESETS.map((amt) => (
                      <tr key={amt}>
                        <td className="num">{formatNumberCL(amt, 0)} {currency.codigo}</td>
                        <td className="align-right num">
                          <strong>{formatCLP(Math.round(amt * currency.valor))}</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <div className="section-header">
                <h2>Tabla CLP → {currency.codigo}</h2>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Pesos Chilenos (CLP)</th>
                      <th className="align-right">{currency.codigo}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[1000, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000, 5000000].map(
                      (clp) => (
                        <tr key={clp}>
                          <td className="num">{formatCLP(clp)}</td>
                          <td className="align-right num">
                            <strong>
                              {formatNumberCL(clp / currency.valor, 2)} {currency.codigo}
                            </strong>
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div style={{ marginTop: "1.75rem" }}>
            <div className="section-header">
              <h2>Otras Divisas Populares</h2>
              <Link href="/divisas" className="btn btn-secondary">
                Ver las {currencies.length} divisas
              </Link>
            </div>
            <div className="preset-links">
              {currencies.slice(0, 24).map((c) => (
                <Link
                  key={c.codigo}
                  href={`/divisas/${c.codigo.toLowerCase()}`}
                  className={`preset-link ${c.codigo === currency.codigo ? "preset-link-active" : ""}`}
                >
                  {c.codigo} ({formatCLP(c.valor, 2)})
                </Link>
              ))}
            </div>
          </div>

          <div style={{ marginTop: "1.75rem" }}>
            <div className="section-header">
              <h2>Preguntas Frecuentes ({currency.codigo})</h2>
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
