import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { QuickUfConverter } from "@/components/calculators/QuickUfConverter";
import { JsonLd } from "@/components/JsonLd";
import { SourceBadge } from "@/components/SourceBadge";
import { SparklineChart } from "@/components/SparklineChart";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/config/site";
import {
  formatCLP,
  formatDateLongCL,
  formatDateShortCL,
  formatDelta,
  formatIndicatorValue,
  formatNumberCL,
  formatPercent,
  formatUSD,
} from "@/lib/data/format";
import {
  INDICATOR_META,
  POPULAR_BOLETA_AMOUNTS,
  POPULAR_SUELDO_AMOUNTS,
  POPULAR_UF_AMOUNTS,
  getAllIndicators,
  getIndicatorSeries,
} from "@/lib/data/indicators";
import { buildDatasetJsonLd, buildFaqJsonLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";
import styles from "./page.module.css";

export const revalidate = 3600;

export async function generateMetadata() {
  const { data: indicators } = await getAllIndicators();
  const ufStr = formatCLP(indicators.uf.valor, 2);
  const usdStr = formatCLP(indicators.dolar.valor, 2);
  return buildMetadata({
    title: `UF Hoy (${ufStr}), Dólar (${usdStr}), UTM y Calculadoras Chile 2027`,
    description: SITE_DESCRIPTION,
    path: "/",
    keywords: [
      "valor uf hoy chile",
      "dolar observado hoy",
      "valor utm hoy",
      "calculadora boleta honorarios 2027 16%",
      "calculadora sueldo liquido chile 2027",
      "ipc chile",
      "indicadores economicos chile banco central",
    ],
  });
}

export default async function HomePage() {
  const [indicatorsEnv, ufSeriesEnv, dolarSeriesEnv, euroSeriesEnv, cobreSeriesEnv, utmSeriesEnv] =
    await Promise.all([
      getAllIndicators(),
      getIndicatorSeries("uf"),
      getIndicatorSeries("dolar"),
      getIndicatorSeries("euro"),
      getIndicatorSeries("libra_cobre"),
      getIndicatorSeries("utm"),
    ]);

  const ind = indicatorsEnv.data;
  const ufSeries = ufSeriesEnv.data;
  const dolarSeries = dolarSeriesEnv.data;
  const euroSeries = euroSeriesEnv.data;
  const cobreSeries = cobreSeriesEnv.data;
  const utmSeries = utmSeriesEnv.data;

  // Build 30-day aligned UF & Dólar comparison table
  const dolarByDate = new Map(dolarSeries.serie.map((p) => [p.fecha, p.valor]));
  const euroByDate = new Map(euroSeries.serie.map((p) => [p.fecha, p.valor]));
  const last30Uf = ufSeries.serie
    .filter((p) => p.fecha <= ind.uf.fecha)
    .slice(0, 30);

  const featuredCards = [
    {
      slug: "utm" as const,
      value: formatCLP(ind.utm.valor, 0),
      date: formatDateShortCL(ind.utm.fecha),
      delta: utmSeries.variacionAbsoluta,
      deltaText: `${formatDelta(utmSeries.variacionAbsoluta, "CLP", 0)} vs mes ant.`,
      series: utmSeries.serie.slice(0, 12),
    },
    {
      slug: "dolar" as const,
      value: formatCLP(ind.dolar.valor, 2),
      date: formatDateShortCL(ind.dolar.fecha),
      delta: dolarSeries.variacionAbsoluta,
      deltaText: `${formatDelta(dolarSeries.variacionAbsoluta, "CLP", 2)} (${formatPercent(dolarSeries.variacionPorcentual ?? 0, 2, true)})`,
      series: dolarSeries.serie.slice(0, 30),
    },
    {
      slug: "euro" as const,
      value: formatCLP(ind.euro.valor, 2),
      date: formatDateShortCL(ind.euro.fecha),
      delta: euroSeries.variacionAbsoluta,
      deltaText: `${formatDelta(euroSeries.variacionAbsoluta, "CLP", 2)} (${formatPercent(euroSeries.variacionPorcentual ?? 0, 2, true)})`,
      series: euroSeries.serie.slice(0, 30),
    },
    {
      slug: "ipc" as const,
      value: formatPercent(ind.ipc.valor, 2),
      date: formatDateShortCL(ind.ipc.fecha),
      delta: ind.ipc.valor,
      deltaText: "Variación mensual oficial INE",
      series: [],
    },
    {
      slug: "tpm" as const,
      value: formatPercent(ind.tpm.valor, 2),
      date: formatDateShortCL(ind.tpm.fecha),
      delta: 0,
      deltaText: "Tasa anual Banco Central",
      series: [],
    },
    {
      slug: "libra_cobre" as const,
      value: formatUSD(ind.libra_cobre.valor, 2),
      date: formatDateShortCL(ind.libra_cobre.fecha),
      delta: cobreSeries.variacionAbsoluta,
      deltaText: `${formatDelta(cobreSeries.variacionAbsoluta, "USD", 2)} / lb LME`,
      series: cobreSeries.serie.slice(0, 30),
    },
  ];

  const homeFaqs = [
    {
      question: `¿Cuál es el valor de la UF hoy (${formatDateLongCL(ind.uf.fecha)}) en Chile?`,
      answer: `Al ${formatDateLongCL(ind.uf.fecha)}, el valor oficial de la Unidad de Fomento (UF) en Chile es de ${formatCLP(ind.uf.valor, 2)} CLP según el Banco Central de Chile.${ufSeries.manana ? ` Para mañana (${formatDateLongCL(ufSeries.manana.fecha)}), el valor publicado es de ${formatCLP(ufSeries.manana.valor, 2)} CLP.` : ""}`,
    },
    {
      question: "¿Cuál es la retención de la boleta de honorarios en Chile en 2027?",
      answer:
        "A partir del 1 de enero de 2027, la retención obligatoria para boletas de honorarios en Chile sube de 15,25% (2026) a 16,0% conforme al calendario gradual de la Ley 21.133, llegando al tope de 17,0% en 2028.",
    },
    {
      question: `¿Cuánto vale el Dólar Observado y la UTM hoy en Chile?`,
      answer: `El Dólar Observado oficial del Banco Central se ubica en ${formatCLP(ind.dolar.valor, 2)} CLP (${formatDateLongCL(ind.dolar.fecha)}) y la Unidad Tributaria Mensual (UTM) vigente publicada por el SII es de ${formatCLP(ind.utm.valor, 0)} CLP.`,
    },
    {
      question: "¿Con qué frecuencia se actualizan los indicadores en IndicadorChile?",
      answer:
        "Los datos se sincronizan automáticamente con los registros oficiales del Banco Central de Chile, Servicio de Impuestos Internos (SII) e Instituto Nacional de Estadísticas (INE) mediante revalidación horaria y respaldo verificado.",
    },
  ];

  return (
    <>
      <JsonLd
        data={buildDatasetJsonLd({
          name: "Indicadores Económicos Diarios de Chile (UF, UTM, Dólar, Euro, IPC, TPM, Cobre)",
          description: SITE_DESCRIPTION,
          url: "/",
          dateModified: ind.uf.fecha,
          creatorName: "Banco Central de Chile, SII e INE",
          creatorUrl: "https://www.bcentral.cl",
          distributionUrl: "/api/v1/indicadores",
        })}
      />
      <JsonLd data={buildFaqJsonLd(homeFaqs)} />

      {/* HERO SECTION */}
      <section className={styles.heroSection}>
        <div className="container">
          <div className={styles.heroGrid}>
            <div>
              <span className="section-kicker">
                Boletín Diario · {formatDateLongCL(ind.uf.fecha)}
              </span>
              <h1 className={styles.heroTitle}>
                Indicadores Económicos de Chile Hoy
              </h1>

              <div className={styles.heroUfCard}>
                <div className={styles.heroUfTop}>
                  <span className={styles.heroUfLabel}>Unidad de Fomento (UF) Hoy</span>
                  <span className={styles.heroUfDate}>
                    <time dateTime={ind.uf.fecha}>{formatDateLongCL(ind.uf.fecha)}</time>
                  </span>
                </div>
                <div className={styles.heroUfValue}>{formatCLP(ind.uf.valor, 2)}</div>
                <div className={styles.heroUfMeta}>
                  {ufSeries.variacionAbsoluta !== undefined && (
                    <span>
                      Variación diaria:{" "}
                      <strong>
                        {formatDelta(ufSeries.variacionAbsoluta, "CLP", 2)} (
                        {formatPercent(ufSeries.variacionPorcentual ?? 0, 3, true)})
                      </strong>
                    </span>
                  )}
                  {ufSeries.manana && (
                    <span>
                      UF mañana ({formatDateShortCL(ufSeries.manana.fecha)}):{" "}
                      <strong>{formatCLP(ufSeries.manana.valor, 2)}</strong>
                    </span>
                  )}
                  {ufSeries.variacion30DiasAbs !== undefined && (
                    <span>
                      Últimos 30 días:{" "}
                      <strong>
                        {formatDelta(ufSeries.variacion30DiasAbs, "CLP", 2)} (
                        {formatPercent(ufSeries.variacion30DiasPct ?? 0, 2, true)})
                      </strong>
                    </span>
                  )}
                </div>
              </div>

              <div className="answer-capsule">
                <p>
                  Al <strong>{formatDateLongCL(ind.uf.fecha)}</strong>, el valor oficial de la{" "}
                  <strong>UF en Chile es {formatCLP(ind.uf.valor, 2)}</strong>, el{" "}
                  <strong>Dólar Observado marca {formatCLP(ind.dolar.valor, 2)}</strong>, la{" "}
                  <strong>UTM vigente es {formatCLP(ind.utm.valor, 0)}</strong>, el{" "}
                  <strong>Euro cotiza en {formatCLP(ind.euro.valor, 2)}</strong>, el último{" "}
                  <strong>IPC mensual (INE) es {formatPercent(ind.ipc.valor, 2)}</strong> y la{" "}
                  <strong>TPM se mantiene en {formatPercent(ind.tpm.valor, 2)}</strong>.
                </p>
              </div>

              <SourceBadge meta={indicatorsEnv.meta} dataDate={ind.uf.fecha} />
            </div>

            <div>
              <QuickUfConverter
                ufValor={ind.uf.valor}
                ufFecha={ind.uf.fecha}
                initialUf={10}
                compact
              />
            </div>
          </div>

          {/* 6 CORE INDICATORS GRID */}
          <div className={styles.kpiGrid}>
            {featuredCards.map((item) => {
              const meta = INDICATOR_META[item.slug];
              return (
                <Link
                  key={item.slug}
                  href={`/indicador/${item.slug}`}
                  className={styles.indicatorCard}
                >
                  <div>
                    <div className={styles.indicatorHead}>
                      <span className={styles.indicatorName}>{meta.nombre}</span>
                      <span className={styles.indicatorDate}>{item.date}</span>
                    </div>
                    <div className={styles.indicatorValue}>{item.value}</div>
                  </div>

                  {item.series.length >= 2 && (
                    <SparklineChart
                      points={item.series}
                      unit={meta.unidad}
                      decimals={meta.decimales}
                      label={`Tendencia reciente de ${meta.nombre}`}
                      variant="compact"
                    />
                  )}

                  <div className={styles.indicatorFoot}>
                    <span
                      className={
                        item.delta && item.delta > 0
                          ? "delta-up"
                          : item.delta && item.delta < 0
                            ? "delta-down"
                            : "delta-flat"
                      }
                    >
                      {item.deltaText}
                    </span>
                    <span>Ver serie →</span>
                  </div>
                </Link>
              );
            })}
          </div>

          <AdSlot placement="below-answer" />
        </div>
      </section>

      {/* 2027 CALCULATOR HUB */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-kicker">Normativa Tributaria y Laboral Chile 2027</span>
              <h2>Calculadoras Financieras y Laborales Actualizadas</h2>
            </div>
            <Link href="/calculadoras" className="btn btn-secondary">
              Ver todas las calculadoras
            </Link>
          </div>

          <div className="grid-4">
            <article className={styles.calcCard}>
              <div>
                <span className="section-kicker">Vigencia 1 enero 2027 · Ley 21.133</span>
                <h3>Boleta de Honorarios 16,0%</h3>
                <p>
                  Calcula monto bruto y líquido con el alza de retención desde 15,25% (2026) a
                  16,0% (2027) y revisa la diferencia anual.
                </p>
              </div>
              <Link href="/calculadoras/boleta-honorarios" className="btn btn-primary">
                Calcular boleta 2027
              </Link>
            </article>

            <article className={styles.calcCard}>
              <div>
                <span className="section-kicker">AFP · Salud · Impuesto Único UTM</span>
                <h3>Sueldo Bruto a Líquido</h3>
                <p>
                  Desglose completo con las 7 AFP vigentes, Fonasa o Isapre en UF, Seguro de
                  Cesantía, gratificación legal y tramos SII.
                </p>
              </div>
              <Link href="/calculadoras/sueldo-liquido" className="btn btn-primary">
                Calcular sueldo líquido
              </Link>
            </article>

            <article className={styles.calcCard}>
              <div>
                <span className="section-kicker">Código del Trabajo · Tope 90 UF</span>
                <h3>Calculadora de Finiquito</h3>
                <p>
                  Estima indemnización por años de servicio (tope 11 años / 90 UF), mes de
                  aviso previo y vacaciones proporcionales.
                </p>
              </div>
              <Link href="/calculadoras/finiquito" className="btn btn-primary">
                Calcular finiquito
              </Link>
            </article>

            <article className={styles.calcCard}>
              <div>
                <span className="section-kicker">Arriendos Chile · IPC y UF</span>
                <h3>Reajuste de Arriendo</h3>
                <p>
                  Actualiza contratos de arriendo pactados por variación acumulada de IPC o
                  indexados directamente en UF hoy.
                </p>
              </div>
              <Link href="/calculadoras/reajuste-arriendo" className="btn btn-primary">
                Calcular reajuste
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* LIVE 30-DAY COMPARISON TABLE */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-kicker">Serie Oficial Reciente</span>
              <h2>Evolución 30 Días: UF, Dólar Observado y Euro</h2>
            </div>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              <Link href="/indicador/uf" className="btn btn-secondary">
                Historial UF 2026
              </Link>
              <Link href="/indicador/dolar" className="btn btn-secondary">
                Historial Dólar 2026
              </Link>
              <Link href="/divisas" className="btn btn-secondary">
                58 Divisas Mundiales
              </Link>
            </div>
          </div>

          <div className="grid-2" style={{ marginBottom: "1.35rem" }}>
            <div>
              <h3 style={{ marginBottom: "0.5rem" }}>Curva UF últimos 30 días (CLP)</h3>
              <SparklineChart
                points={last30Uf}
                unit="CLP"
                decimals={2}
                label="Evolución de la UF en los últimos 30 días en pesos chilenos"
                variant="detailed"
              />
            </div>
            <div>
              <h3 style={{ marginBottom: "0.5rem" }}>Curva Dólar Observado reciente (CLP)</h3>
              <SparklineChart
                points={dolarSeries.serie.slice(0, 30)}
                unit="CLP"
                decimals={2}
                label="Evolución del Dólar Observado en los últimos 30 días hábiles"
                variant="detailed"
              />
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th className="align-right">UF (CLP)</th>
                  <th className="align-right">Var. Diaria UF</th>
                  <th className="align-right">Dólar Observado (CLP)</th>
                  <th className="align-right">Euro (CLP)</th>
                </tr>
              </thead>
              <tbody>
                {last30Uf.map((row, idx) => {
                  const prev = last30Uf[idx + 1];
                  const ufDiff = prev ? row.valor - prev.valor : undefined;
                  const dolarVal = dolarByDate.get(row.fecha);
                  const euroVal = euroByDate.get(row.fecha);
                  return (
                    <tr key={row.fecha}>
                      <td>
                        <time dateTime={row.fecha}>{formatDateShortCL(row.fecha)}</time>
                      </td>
                      <td className="align-right num">
                        <strong>{formatCLP(row.valor, 2)}</strong>
                      </td>
                      <td
                        className={`align-right num ${
                          ufDiff && ufDiff > 0
                            ? "delta-up"
                            : ufDiff && ufDiff < 0
                              ? "delta-down"
                              : "delta-flat"
                        }`}
                      >
                        {ufDiff !== undefined ? formatDelta(ufDiff, "CLP", 2) : "—"}
                      </td>
                      <td className="align-right num">
                        {dolarVal !== undefined ? formatCLP(dolarVal, 2) : "Feriado / Fin de semana"}
                      </td>
                      <td className="align-right num">
                        {euroVal !== undefined ? formatCLP(euroVal, 2) : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <AdSlot placement="in-content" />
        </div>
      </section>

      {/* PROGRAMMATIC QUICK ACCESS LINKS */}
      <section className="section">
        <div className="container">
          <div className="grid-3">
            <div className="card">
              <span className="section-kicker">Conversiones Exactas UF → CLP</span>
              <h3>Montos Populares en UF</h3>
              <p className="small muted">
                Consulta tablas con valor en pesos, arriendo y referencia hipotecaria:
              </p>
              <div className="preset-links">
                {POPULAR_UF_AMOUNTS.slice(0, 24).map((m) => (
                  <Link key={m} href={`/uf/${m}`} className="preset-link">
                    {formatNumberCL(m, 0)} UF
                  </Link>
                ))}
              </div>
            </div>

            <div className="card">
              <span className="section-kicker">Boletas Honorarios 2027 (16%)</span>
              <h3>Montos Frecuentes de Boletas</h3>
              <p className="small muted">
                Compara cuánto emitir en SII con la tasa de retención 2027 vs 2026:
              </p>
              <div className="preset-links">
                {POPULAR_BOLETA_AMOUNTS.slice(0, 16).map((m) => (
                  <Link key={m} href={`/boleta-honorarios/${m}`} className="preset-link">
                    {formatCLP(m)}
                  </Link>
                ))}
              </div>
            </div>

            <div className="card">
              <span className="section-kicker">Liquidación 2027 · 7 AFP</span>
              <h3>Sueldos Brutos Frecuentes</h3>
              <p className="small muted">
                Revisa sueldo líquido estimado, AFP, salud e Impuesto Único por tramo:
              </p>
              <div className="preset-links">
                {POPULAR_SUELDO_AMOUNTS.slice(0, 16).map((m) => (
                  <Link key={m} href={`/sueldo-liquido/${m}`} className="preset-link">
                    {formatCLP(m)}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* OTHER MACRO INDICATORS + FAQ */}
      <section className="section">
        <div className="container">
          <div className="grid-2">
            <div>
              <div className="section-header">
                <h2>Otros Indicadores Macroeconómicos</h2>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Indicador</th>
                      <th>Valor Oficial</th>
                      <th>Fecha</th>
                      <th>Fuente</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(["imacec", "tasa_desempleo", "tpm", "ipc", "libra_cobre"] as const).map(
                      (slug) => {
                        const item = ind[slug];
                        const meta = INDICATOR_META[slug];
                        return (
                          <tr key={slug}>
                            <td>
                              <Link href={`/indicador/${slug}`}>
                                <strong>{meta.nombre}</strong>
                              </Link>
                            </td>
                            <td className="num">
                              {formatIndicatorValue(item.valor, item.unidad, meta.decimales)}
                            </td>
                            <td>{formatDateShortCL(item.fecha)}</td>
                            <td className="small muted">{meta.institucion}</td>
                          </tr>
                        );
                      }
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <div className="section-header">
                <h2>Preguntas Frecuentes ({SITE_NAME})</h2>
              </div>
              <div className="faq-list">
                {homeFaqs.map((faq) => (
                  <article key={faq.question} className="faq-item">
                    <h3>{faq.question}</h3>
                    <p>{faq.answer}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>

          <AdSlot placement="pre-footer" />
        </div>
      </section>
    </>
  );
}
