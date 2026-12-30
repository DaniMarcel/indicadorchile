import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { QuickUfConverter } from "@/components/calculators/QuickUfConverter";
import { JsonLd } from "@/components/JsonLd";
import { SourceBadge } from "@/components/SourceBadge";
import {
  formatCLP,
  formatDateLongCL,
  formatDateShortCL,
  formatDelta,
  formatNumberCL,
  formatPercent,
} from "@/lib/data/format";
import {
  POPULAR_UF_AMOUNTS,
  formatUfAmountLabel,
  getAllIndicators,
  getIndicatorSeries,
  parseUfMontoSlug,
} from "@/lib/data/indicators";
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

export const revalidate = 3600;
export const dynamicParams = true;

export function generateStaticParams() {
  return POPULAR_UF_AMOUNTS.map((m) => ({ monto: String(m) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ monto: string }>;
}) {
  const { monto: raw } = await params;
  const monto = parseUfMontoSlug(raw);
  if (monto === null) return {};

  const { data } = await getAllIndicators();
  const ufVal = data.uf.valor;
  const totalClp = Math.round(monto * ufVal);
  const label = formatUfAmountLabel(monto);

  return buildMetadata({
    title: `¿Cuánto es ${label} UF en Pesos Chilenos Hoy? (${formatCLP(totalClp)})`,
    description: `${label} UF equivalen hoy a ${formatCLP(totalClp)} CLP (${formatCLP(monto * ufVal, 2)} exactos) con la UF del ${formatDateLongCL(data.uf.fecha)} a ${formatCLP(ufVal, 2)}. Tabla de dividendo, arriendo y variación 30 días.`,
    path: `/uf/${raw}`,
    keywords: [
      `${label} uf a pesos`,
      `cuanto es ${label} uf en pesos chilenos`,
      `convertir ${label} uf a clp hoy`,
      "conversor uf a pesos chile",
    ],
  });
}

function estimateMonthlyMortgageClp(principalClp: number, annualRatePct: number, years: number) {
  const r = annualRatePct / 100 / 12;
  const n = years * 12;
  if (r <= 0 || n <= 0) return Math.round(principalClp / Math.max(1, n));
  return Math.round((principalClp * r) / (1 - Math.pow(1 + r, -n)));
}

export default async function UfAmountPage({
  params,
}: {
  params: Promise<{ monto: string }>;
}) {
  const { monto: raw } = await params;
  const monto = parseUfMontoSlug(raw);
  if (monto === null) {
    notFound();
  }

  const [indicatorsEnv, ufSeriesEnv] = await Promise.all([
    getAllIndicators(),
    getIndicatorSeries("uf"),
  ]);

  const uf = indicatorsEnv.data.uf;
  const ufSeries = ufSeriesEnv.data;
  const totalExact = monto * uf.valor;
  const totalRounded = Math.round(totalExact);
  const label = formatUfAmountLabel(monto);

  const prevTotal = ufSeries.anterior ? monto * ufSeries.anterior.valor : undefined;
  const diffDay = prevTotal !== undefined ? totalExact - prevTotal : undefined;

  const ago30Total = ufSeries.hace30Dias ? monto * ufSeries.hace30Dias.valor : undefined;
  const diff30 = ago30Total !== undefined ? totalExact - ago30Total : undefined;

  const mananaTotal = ufSeries.manana ? monto * ufSeries.manana.valor : undefined;

  // Contextual breakdown (rent/savings vs real estate mortgage for larger UF values)
  const isPropertyScale = monto >= 500;
  const pie20 = Math.round(totalExact * 0.2);
  const credito80 = Math.round(totalExact * 0.8);
  const div20Anios = estimateMonthlyMortgageClp(credito80, 4.8, 20);
  const div25Anios = estimateMonthlyMortgageClp(credito80, 4.8, 25);
  const div30Anios = estimateMonthlyMortgageClp(credito80, 4.8, 30);

  // Adjacent preset amounts for internal linking
  const nearbyAmounts = POPULAR_UF_AMOUNTS.filter((m) => m !== monto)
    .sort((a, b) => Math.abs(a - monto) - Math.abs(b - monto))
    .slice(0, 12)
    .sort((a, b) => a - b);

  const breadcrumbs = [
    { name: "Inicio", href: "/" },
    { name: "UF Hoy", href: "/indicador/uf" },
    { name: `${label} UF en Pesos`, href: `/uf/${raw}` },
  ];

  const faqs = [
    {
      question: `¿Cuánto es ${label} UF en pesos chilenos hoy?`,
      answer: `Al ${formatDateLongCL(uf.fecha)}, con la UF oficial del Banco Central en ${formatCLP(uf.valor, 2)}, ${label} UF equivalen a ${formatCLP(totalRounded)} CLP (exactamente ${formatCLP(totalExact, 2)} CLP).`,
    },
    {
      question: `¿Cuánto varió el equivalente de ${label} UF en los últimos 30 días?`,
      answer:
        diff30 !== undefined && ufSeries.hace30Dias
          ? `Hace 30 días (${formatDateShortCL(ufSeries.hace30Dias.fecha)}), ${label} UF equivalían a ${formatCLP(Math.round(ago30Total ?? 0))}. Hoy equivalen a ${formatCLP(totalRounded)}, una diferencia de ${formatDelta(diff30, "CLP", 0)}.`
          : `El valor se reajusta diariamente entre el día 10 de cada mes y el día 9 del mes siguiente según el IPC.`,
    },
    {
      question: `¿Cómo se calcula la conversión de ${label} UF a CLP?`,
      answer: `Se multiplica el monto en UF (${label}) por el valor oficial de la Unidad de Fomento del día (${formatCLP(uf.valor, 2)}): ${label} × ${formatNumberCL(uf.valor, 2)} = ${formatCLP(totalExact, 2)} CLP.`,
    },
  ];

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={buildFaqJsonLd(faqs)} />

      <section className="section">
        <div className="container">
          <Breadcrumbs items={breadcrumbs} />

          <div className="layout-sidebar">
            <div>
              <span className="section-kicker">
                Conversión Oficial Banco Central · {formatDateLongCL(uf.fecha)}
              </span>
              <h1>
                {label} UF en Pesos Chilenos Hoy:{" "}
                <span className="num" style={{ color: "var(--color-forest)" }}>
                  {formatCLP(totalRounded)}
                </span>
              </h1>

              <div className="answer-capsule">
                <p>
                  Hoy <strong>{formatDateLongCL(uf.fecha)}</strong>,{" "}
                  <strong>{label} UF</strong> equivalen a{" "}
                  <strong className="num">{formatCLP(totalRounded)} CLP</strong> (valor exacto:{" "}
                  <strong className="num">{formatCLP(totalExact, 2)}</strong>), utilizando el
                  valor oficial de la Unidad de Fomento de{" "}
                  <strong className="num">{formatCLP(uf.valor, 2)}</strong> publicado por el
                  Banco Central de Chile.
                  {mananaTotal !== undefined && ufSeries.manana
                    ? ` Para mañana (${formatDateShortCL(ufSeries.manana.fecha)}), ${label} UF equivaldrán a ${formatCLP(Math.round(mananaTotal))}.`
                    : ""}
                </p>
              </div>

              <SourceBadge meta={indicatorsEnv.meta} dataDate={uf.fecha} />

              {/* Comparison Strip */}
              <div className="grid-3" style={{ marginTop: "1.25rem" }}>
                <div className="card">
                  <span className="section-kicker">Equivalente Hoy</span>
                  <div className="num" style={{ fontSize: "1.45rem", fontWeight: 700, color: "var(--color-forest)" }}>
                    {formatCLP(totalRounded)}
                  </div>
                  <span className="small muted">Exacto: {formatCLP(totalExact, 2)}</span>
                </div>

                <div className="card">
                  <span className="section-kicker">Variación Diaria</span>
                  <div className={`num ${diffDay && diffDay >= 0 ? "delta-up" : "delta-down"}`} style={{ fontSize: "1.35rem", fontWeight: 700 }}>
                    {diffDay !== undefined ? formatDelta(diffDay, "CLP", 0) : "—"}
                  </div>
                  <span className="small muted">
                    vs {ufSeries.anterior ? formatDateShortCL(ufSeries.anterior.fecha) : "ayer"}
                  </span>
                </div>

                <div className="card">
                  <span className="section-kicker">Variación 30 Días</span>
                  <div className={`num ${diff30 && diff30 >= 0 ? "delta-up" : "delta-down"}`} style={{ fontSize: "1.35rem", fontWeight: 700 }}>
                    {diff30 !== undefined ? formatDelta(diff30, "CLP", 0) : "—"}
                  </div>
                  <span className="small muted">
                    {ufSeries.variacion30DiasPct !== undefined
                      ? formatPercent(ufSeries.variacion30DiasPct, 2, true)
                      : "último mes"}
                  </span>
                </div>
              </div>

              <AdSlot placement="below-answer" />

              {/* Contextual Practical Breakdown Table */}
              <div style={{ marginTop: "1.5rem" }}>
                <div className="section-header">
                  <h2>
                    {isPropertyScale
                      ? `Referencia Hipotecaria y Compra de Propiedad (${label} UF)`
                      : `Contexto Mensual, Arriendo y Ahorro (${label} UF)`}
                  </h2>
                </div>

                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Referencia Financiera</th>
                        <th>Detalle</th>
                        <th className="align-right">Monto Estimado (CLP)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Valor total de {label} UF hoy</td>
                        <td>{label} UF × {formatCLP(uf.valor, 2)}</td>
                        <td className="align-right num"><strong>{formatCLP(totalRounded)}</strong></td>
                      </tr>
                      <tr>
                        <td>Equivalente en Dólares Observados (USD)</td>
                        <td>Dólar hoy: {formatCLP(indicatorsEnv.data.dolar.valor, 2)}</td>
                        <td className="align-right num">
                          US${formatNumberCL(totalExact / indicatorsEnv.data.dolar.valor, 2)}
                        </td>
                      </tr>
                      <tr>
                        <td>Equivalente en UTM vigentes</td>
                        <td>UTM hoy: {formatCLP(indicatorsEnv.data.utm.valor, 0)}</td>
                        <td className="align-right num">
                          {formatNumberCL(totalExact / indicatorsEnv.data.utm.valor, 2)} UTM
                        </td>
                      </tr>
                      {isPropertyScale ? (
                        <>
                          <tr className="row-highlight">
                            <td>Pie referencial (20%)</td>
                            <td>{formatNumberCL(monto * 0.2, 1)} UF</td>
                            <td className="align-right num">{formatCLP(pie20)}</td>
                          </tr>
                          <tr>
                            <td>Crédito hipotecario (80% financiamiento)</td>
                            <td>{formatNumberCL(monto * 0.8, 1)} UF</td>
                            <td className="align-right num">{formatCLP(credito80)}</td>
                          </tr>
                          <tr>
                            <td>Dividendo estimado a 20 años (tasa ref. 4,8% anual)</td>
                            <td>Solo capital e interés (sin seguros)</td>
                            <td className="align-right num">{formatCLP(div20Anios)} / mes</td>
                          </tr>
                          <tr>
                            <td>Dividendo estimado a 25 años (tasa ref. 4,8% anual)</td>
                            <td>Solo capital e interés (sin seguros)</td>
                            <td className="align-right num">{formatCLP(div25Anios)} / mes</td>
                          </tr>
                          <tr>
                            <td>Dividendo estimado a 30 años (tasa ref. 4,8% anual)</td>
                            <td>Solo capital e interés (sin seguros)</td>
                            <td className="align-right num">{formatCLP(div30Anios)} / mes</td>
                          </tr>
                        </>
                      ) : (
                        <>
                          <tr className="row-highlight">
                            <td>Costo anual si es arriendo o cuota mensual (×12)</td>
                            <td>{formatNumberCL(monto * 12, 2)} UF al año</td>
                            <td className="align-right num">{formatCLP(Math.round(totalExact * 12))}</td>
                          </tr>
                          <tr>
                            <td>Valor diario proporcional (÷30 días)</td>
                            <td>Referencia de prorrateo mensual</td>
                            <td className="align-right num">{formatCLP(Math.round(totalExact / 30))}</td>
                          </tr>
                          <tr>
                            <td>Con reajuste estimado de IPC +4% anual</td>
                            <td>Proyección referencial a 12 meses</td>
                            <td className="align-right num">{formatCLP(Math.round(totalExact * 1.04))}</td>
                          </tr>
                        </>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Interactive Converter prefilled */}
              <div style={{ marginTop: "1.75rem" }}>
                <QuickUfConverter
                  ufValor={uf.valor}
                  ufFecha={uf.fecha}
                  initialUf={monto}
                />
              </div>

              <AdSlot placement="in-content" />

              {/* Multipliers Table */}
              <div style={{ marginTop: "1.75rem" }}>
                <div className="section-header">
                  <h2>Tabla de Equivalencias Cercanas a {label} UF</h2>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Monto en UF</th>
                        <th className="align-right">Pesos Chilenos (CLP)</th>
                        <th className="align-right">Dólares (USD ref.)</th>
                        <th className="align-right">Enlace</th>
                      </tr>
                    </thead>
                    <tbody>
                      {nearbyAmounts.map((m) => {
                        const clpVal = Math.round(m * uf.valor);
                        const usdVal = (m * uf.valor) / indicatorsEnv.data.dolar.valor;
                        return (
                          <tr key={m}>
                            <td className="num"><strong>{formatNumberCL(m, 0)} UF</strong></td>
                            <td className="align-right num">{formatCLP(clpVal)}</td>
                            <td className="align-right num">US${formatNumberCL(usdVal, 2)}</td>
                            <td className="align-right">
                              <Link href={`/uf/${m}`}>Ver {formatNumberCL(m, 0)} UF →</Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* FAQs */}
              <div style={{ marginTop: "1.75rem" }}>
                <div className="section-header">
                  <h2>Preguntas Frecuentes ({label} UF)</h2>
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

            <aside className="sidebar-sticky">
              <div className="card">
                <span className="section-kicker">Conversiones Populares</span>
                <h3>Otros Montos en UF</h3>
                <div className="preset-links">
                  {POPULAR_UF_AMOUNTS.slice(0, 30).map((m) => (
                    <Link
                      key={m}
                      href={`/uf/${m}`}
                      className={`preset-link ${m === monto ? "preset-link-active" : ""}`}
                    >
                      {formatNumberCL(m, 0)} UF
                    </Link>
                  ))}
                </div>
              </div>

              <div className="card">
                <span className="section-kicker">Calculadoras Relacionadas</span>
                <ul style={{ paddingLeft: "1.1rem", margin: 0, display: "grid", gap: "0.45rem" }}>
                  <li><Link href="/indicador/uf">Valor UF Hoy e Historial 2026</Link></li>
                  <li><Link href="/calculadoras/reajuste-arriendo">Reajuste de Arriendo en UF</Link></li>
                  <li><Link href="/calculadoras/sueldo-liquido">Sueldo Líquido (topes en UF)</Link></li>
                  <li><Link href="/calculadoras/finiquito">Finiquito (tope 90 UF)</Link></li>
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
