import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CurrencyConverter } from "@/components/calculators/CurrencyConverter";
import { JsonLd } from "@/components/JsonLd";
import { SourceBadge } from "@/components/SourceBadge";
import { formatCLP, formatNumberCL } from "@/lib/data/format";
import { getCurrencies } from "@/lib/data/indicators";
import { buildBreadcrumbJsonLd, buildDatasetJsonLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Divisas Mundiales en Pesos Chilenos (CLP) Hoy — 58 Monedas",
  description:
    "Tipo de cambio referencial de 58 divisas internacionales en pesos chilenos (USD, EUR, GBP, BRL, ARS, PEN, COP, MXN, JPY, CNY y más) con conversor interactivo.",
  path: "/divisas",
  keywords: [
    "divisas en pesos chilenos hoy",
    "tipo de cambio monedas chile",
    "convertir dolares euros reales pesos argentinos a clp",
  ],
});

export default async function DivisasPage() {
  const { data: currencies, meta } = await getCurrencies();
  const breadcrumbs = [
    { name: "Inicio", href: "/" },
    { name: "Divisas Mundiales", href: "/divisas" },
  ];

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd
        data={buildDatasetJsonLd({
          name: "Paridades de Divisas Internacionales frente al Peso Chileno (CLP)",
          description:
            "Tabla diaria de tipos de cambio referenciales de monedas internacionales expresadas en pesos chilenos.",
          url: "/divisas",
          dateModified: meta.fetchedAt.slice(0, 10),
          creatorName: "Banco Central de Chile (vía Gael Cloud)",
          creatorUrl: "https://www.bcentral.cl",
        })}
      />

      <section className="section">
        <div className="container">
          <Breadcrumbs items={breadcrumbs} />
          <span className="section-kicker">Paridades Internacionales · {currencies.length} Monedas</span>
          <h1>Divisas Mundiales en Pesos Chilenos (CLP) Hoy</h1>

          <div className="answer-capsule">
            <p>
              Consulta la cotización referencial en pesos chilenos (CLP) de{" "}
              <strong>{currencies.length} divisas internacionales</strong> (incluyendo Dólar
              USD, Euro EUR, Libra Esterlina GBP, Real Brasileño BRL, Sol Peruano PEN y Peso
              Argentino ARS). <em>Nota editorial:</em> para UF y UTM utiliza siempre nuestras
              páginas oficiales del Banco Central y SII.
            </p>
          </div>

          <SourceBadge meta={meta} />

          <div style={{ marginTop: "1.5rem" }}>
            <CurrencyConverter currencies={currencies} initialCode="USD" />
          </div>

          <AdSlot placement="below-answer" />

          <div style={{ marginTop: "1.75rem" }}>
            <div className="section-header">
              <h2>Tabla Completa de Divisas frente al Peso Chileno</h2>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Divisa</th>
                    <th className="align-right">1 Unidad en CLP</th>
                    <th className="align-right">100 Unidades en CLP</th>
                    <th className="align-right">$10.000 CLP en Divisa</th>
                    <th className="align-right">Detalle</th>
                  </tr>
                </thead>
                <tbody>
                  {currencies.map((c) => (
                    <tr key={c.codigo}>
                      <td className="num"><strong>{c.codigo}</strong></td>
                      <td>{c.nombre}</td>
                      <td className="align-right num"><strong>{formatCLP(c.valor, 2)}</strong></td>
                      <td className="align-right num">{formatCLP(c.valor * 100, 0)}</td>
                      <td className="align-right num">
                        {formatNumberCL(10000 / c.valor, 2)} {c.codigo}
                      </td>
                      <td className="align-right">
                        <Link href={`/divisas/${c.codigo.toLowerCase()}`}>Convertir →</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <AdSlot placement="pre-footer" />
        </div>
      </section>
    </>
  );
}
