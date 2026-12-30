import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { QuickUfConverter } from "@/components/calculators/QuickUfConverter";
import { JsonLd } from "@/components/JsonLd";
import { SourceBadge } from "@/components/SourceBadge";
import { SparklineChart } from "@/components/SparklineChart";
import {
  formatCLP,
  formatDateLongCL,
  formatDateShortCL,
  formatDelta,
  formatIndicatorValue,
  formatNumberCL,
  formatPercent,
} from "@/lib/data/format";
import {
  INDICATOR_META,
  INDICATOR_SLUGS,
  POPULAR_UF_AMOUNTS,
  buildIndicatorFaqs,
  getAllIndicators,
  getIndicatorSeries,
  isIndicatorSlug,
} from "@/lib/data/indicators";
import { buildBreadcrumbJsonLd, buildDatasetJsonLd, buildFaqJsonLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return INDICATOR_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!isIndicatorSlug(slug)) return {};

  const [{ data: indicators }, { data: series }] = await Promise.all([
    getAllIndicators(),
    getIndicatorSeries(slug),
  ]);
  const item = indicators[slug];
  const meta = INDICATOR_META[slug];
  const valStr = formatIndicatorValue(item.valor, item.unidad, meta.decimales);

  return buildMetadata({
    title: `${meta.nombre} Hoy (${valStr}) — Historial ${series.anio} Chile`,
    description: `Valor oficial de ${meta.nombre} hoy en Chile (${valStr} al ${formatDateLongCL(item.fecha)}). Gráfico histórico ${series.anio}, tabla de variación diaria/mensual y fuente oficial ${meta.institucion}.`,
    path: `/indicador/${slug}`,
    keywords: [
      `valor ${meta.nombreCorto.toLowerCase()} hoy chile`,
      `${meta.nombreCorto.toLowerCase()} ${series.anio} chile`,
      `historial ${meta.nombreCorto.toLowerCase()} banco central`,
    ],
  });
}

export default async function IndicatorDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!isIndicatorSlug(slug)) {
    notFound();
  }

  const [indicatorsEnv, seriesEnv] = await Promise.all([
    getAllIndicators(),
    getIndicatorSeries(slug),
  ]);

  const item = indicatorsEnv.data[slug];
  const series = seriesEnv.data;
  const meta = INDICATOR_META[slug];
  const valStr = formatIndicatorValue(item.valor, item.unidad, meta.decimales);
  const faqs = buildIndicatorFaqs(item, series);

  const breadcrumbs = [
    { name: "Inicio", href: "/" },
    { name: "Indicadores", href: "/" },
    { name: meta.nombre, href: `/indicador/${slug}` },
  ];

  // Show up to 90 most recent rows for clean HTML tables (all months for monthly series)
  const tableRows = series.serie.slice(0, 90);

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd
        data={buildDatasetJsonLd({
          name: `${meta.nombre} en Chile — Serie Histórica ${series.anio}`,
          description: meta.resumen,
          url: `/indicador/${slug}`,
          dateModified: item.fecha,
          creatorName: meta.institucion,
          creatorUrl: meta.institucionUrl,
          temporalCoverage: String(series.anio),
          distributionUrl: slug === "uf" ? "/api/v1/uf" : "/api/v1/indicadores",
        })}
      />
      <JsonLd data={buildFaqJsonLd(faqs)} />

      <section className="section">
        <div className="container">
          <Breadcrumbs items={breadcrumbs} />

          <div className="layout-sidebar">
            <div>
              <span className="section-kicker">
                {meta.institucion} · {meta.unidadTexto}
              </span>
              <h1>
                {meta.nombre} Hoy en Chile: <span className="num">{valStr}</span>
              </h1>

              <div className="answer-capsule">
                <p>
                  Al <strong>{formatDateLongCL(item.fecha)}</strong>, el valor oficial de{" "}
                  <strong>{meta.nombre}</strong> en Chile es de{" "}
                  <strong className="num">{valStr}</strong> ({meta.unidadTexto}), informado por{" "}
                  <strong>{meta.institucion}</strong>.
                  {series.variacionAbsoluta !== undefined && series.anterior
                    ? ` Respecto al registro previo del ${formatDateShortCL(series.anterior.fecha)} (${formatIndicatorValue(series.anterior.valor, item.unidad, meta.decimales)}), registra una variación de ${formatDelta(series.variacionAbsoluta, item.unidad, meta.decimales)}.`
                    : ""}
                  {slug === "uf" && series.manana
                    ? ` Para mañana (${formatDateLongCL(series.manana.fecha)}), la UF oficial publicada es de ${formatCLP(series.manana.valor, 2)}.`
                    : ""}
                </p>
              </div>

              <SourceBadge meta={seriesEnv.meta} dataDate={item.fecha} />

              {/* KPI Summary Strip */}
              <div className="grid-4" style={{ marginTop: "1.25rem" }}>
                <div className="card">
                  <span className="section-kicker">Valor Actual</span>
                  <div className="num" style={{ fontSize: "1.45rem", fontWeight: 700, color: "var(--color-forest)" }}>
                    {valStr}
                  </div>
                  <span className="small muted">{formatDateShortCL(item.fecha)}</span>
                </div>

                <div className="card">
                  <span className="section-kicker">Mínimo {series.anio}</span>
                  <div className="num" style={{ fontSize: "1.3rem", fontWeight: 700 }}>
                    {formatIndicatorValue(series.min.valor, item.unidad, meta.decimales)}
                  </div>
                  <span className="small muted">{formatDateShortCL(series.min.fecha)}</span>
                </div>

                <div className="card">
                  <span className="section-kicker">Máximo {series.anio}</span>
                  <div className="num" style={{ fontSize: "1.3rem", fontWeight: 700 }}>
                    {formatIndicatorValue(series.max.valor, item.unidad, meta.decimales)}
                  </div>
                  <span className="small muted">{formatDateShortCL(series.max.fecha)}</span>
                </div>

                <div className="card">
                  <span className="section-kicker">Promedio {series.anio}</span>
                  <div className="num" style={{ fontSize: "1.3rem", fontWeight: 700 }}>
                    {formatIndicatorValue(series.promedio, item.unidad, meta.decimales)}
                  </div>
                  <span className="small muted">{series.serie.length} registros</span>
                </div>
              </div>

              <AdSlot placement="below-answer" />

              {slug === "uf" && (
                <div style={{ marginTop: "1.5rem" }}>
                  <QuickUfConverter
                    ufValor={item.valor}
                    ufFecha={item.fecha}
                    initialUf={100}
                  />
                </div>
              )}

              {/* Chart */}
              <div style={{ marginTop: "1.75rem" }}>
                <div className="section-header">
                  <h2>Gráfico Histórico {series.anio} — {meta.nombreCorto}</h2>
                  <span className="small muted">{series.serie.length} observaciones oficiales</span>
                </div>
                <SparklineChart
                  points={series.serie}
                  unit={item.unidad}
                  decimals={meta.decimales}
                  label={`Serie histórica ${series.anio} de ${meta.nombre} en Chile`}
                  variant="detailed"
                />
              </div>

              {/* Historical Table */}
              <div style={{ marginTop: "1.75rem" }}>
                <div className="section-header">
                  <h2>Tabla Histórica de {meta.nombre} ({series.anio})</h2>
                  <span className="small muted">
                    Mostrando los {tableRows.length} registros más recientes
                  </span>
                </div>

                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Fecha</th>
                        <th className="align-right">Valor ({meta.unidad})</th>
                        <th className="align-right">Variación vs Registro Anterior</th>
                        <th className="align-right">Variación (%)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tableRows.map((pt, idx) => {
                        const prev = series.serie[idx + 1];
                        const diff = prev ? pt.valor - prev.valor : undefined;
                        const pct =
                          prev && prev.valor !== 0
                            ? ((pt.valor - prev.valor) / prev.valor) * 100
                            : undefined;

                        return (
                          <tr key={pt.fecha} className={pt.fecha === item.fecha ? "row-highlight" : undefined}>
                            <td>
                              <time dateTime={pt.fecha}>{formatDateLongCL(pt.fecha)}</time>
                              {pt.fecha === item.fecha && (
                                <span className="small muted"> (Vigente hoy)</span>
                              )}
                            </td>
                            <td className="align-right num">
                              <strong>
                                {formatIndicatorValue(pt.valor, item.unidad, meta.decimales)}
                              </strong>
                            </td>
                            <td
                              className={`align-right num ${
                                diff && diff > 0
                                  ? "delta-up"
                                  : diff && diff < 0
                                    ? "delta-down"
                                    : "delta-flat"
                              }`}
                            >
                              {diff !== undefined
                                ? formatDelta(diff, item.unidad, meta.decimales)
                                : "—"}
                            </td>
                            <td className="align-right num">
                              {pct !== undefined ? formatPercent(pct, 3, true) : "—"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <AdSlot placement="in-content" />

              {/* Editorial Context */}
              <div style={{ marginTop: "1.75rem" }} className="card">
                <h2>¿Qué es {meta.nombre} y cómo se calcula?</h2>
                <p>{meta.resumen}</p>
                <h3>Uso práctico en Chile</h3>
                <p>{meta.paraQueSirve}</p>
                <h3>Metodología oficial</h3>
                <p style={{ marginBottom: 0 }}>{meta.metodologia}</p>
              </div>

              {/* FAQs */}
              <div style={{ marginTop: "1.75rem" }}>
                <div className="section-header">
                  <h2>Preguntas Frecuentes sobre {meta.nombreCorto}</h2>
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

            {/* Sidebar */}
            <aside className="sidebar-sticky">
              <div className="card">
                <span className="section-kicker">Todos los Indicadores</span>
                <h3>Boletín Hoy</h3>
                <div className="table-wrap">
                  <table className="data-table">
                    <tbody>
                      {INDICATOR_SLUGS.map((s) => {
                        const row = indicatorsEnv.data[s];
                        const m = INDICATOR_META[s];
                        return (
                          <tr key={s} className={s === slug ? "row-highlight" : undefined}>
                            <td>
                              <Link href={`/indicador/${s}`}>{m.nombreCorto}</Link>
                            </td>
                            <td className="align-right num">
                              {formatIndicatorValue(row.valor, row.unidad, m.decimales)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {slug === "uf" && (
                <div className="card">
                  <span className="section-kicker">Conversiones Exactas</span>
                  <h3>UF a Pesos Hoy</h3>
                  <div className="preset-links">
                    {POPULAR_UF_AMOUNTS.slice(0, 18).map((m) => (
                      <Link key={m} href={`/uf/${m}`} className="preset-link">
                        {formatNumberCL(m, 0)} UF
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="card">
                <span className="section-kicker">Herramientas 2027</span>
                <h3>Calculadoras Relacionadas</h3>
                <ul style={{ paddingLeft: "1.1rem", margin: 0, display: "grid", gap: "0.45rem" }}>
                  <li><Link href="/calculadoras/boleta-honorarios">Boleta Honorarios 16% (2027)</Link></li>
                  <li><Link href="/calculadoras/sueldo-liquido">Sueldo Bruto a Líquido</Link></li>
                  <li><Link href="/calculadoras/finiquito">Calculadora de Finiquito</Link></li>
                  <li><Link href="/calculadoras/reajuste-arriendo">Reajuste de Arriendo IPC/UF</Link></li>
                  <li><Link href="/divisas">Conversor de 58 Divisas</Link></li>
                </ul>
              </div>

              <AdSlot placement="sidebar" />
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
