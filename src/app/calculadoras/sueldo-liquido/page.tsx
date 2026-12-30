import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SueldoCalculator } from "@/components/calculators/SueldoCalculator";
import { JsonLd } from "@/components/JsonLd";
import { SourceBadge } from "@/components/SourceBadge";
import {
  AFP_CHILE_2027,
  IMPUESTO_UNICO_TRAMOS_UTM,
  STATUTORY_PARAMS_2027,
} from "@/lib/calculators/chile2027";
import { formatCLP, formatNumberCL, formatPercent } from "@/lib/data/format";
import { POPULAR_SUELDO_AMOUNTS, getAllIndicators } from "@/lib/data/indicators";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildSoftwareAppJsonLd,
} from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Calculadora Sueldo Líquido Chile 2027 — AFP, Fonasa/Isapre e Impuesto Único",
  description:
    "Calcula tu sueldo líquido desde sueldo bruto en Chile 2027 con UF y UTM vigentes, las 7 AFP (UNO, Modelo, PlanVital, Hábitat, Capital, Cuprum, ProVida), Fonasa o Isapre, AFC y tabla SII.",
  path: "/calculadoras/sueldo-liquido",
  keywords: [
    "calculadora sueldo liquido chile 2027",
    "sueldo bruto a liquido chile",
    "comisiones afp chile 2027",
    "tabla impuesto unico segunda categoria utm",
  ],
});

export default async function SueldoLiquidoPage() {
  const indicatorsEnv = await getAllIndicators();
  const { uf, utm } = indicatorsEnv.data;

  const breadcrumbs = [
    { name: "Inicio", href: "/" },
    { name: "Calculadoras", href: "/calculadoras" },
    { name: "Sueldo Líquido 2027", href: "/calculadoras/sueldo-liquido" },
  ];

  const faqs = [
    {
      question: "¿Qué descuentos legales se aplican al sueldo bruto en Chile?",
      answer:
        "Todo trabajador dependiente en Chile descuenta de su renta imponible: 10% obligatorio de pensión más la comisión de su AFP (entre 0,46% en AFP UNO y 1,45% en ProVida), 7% obligatorio de salud (Fonasa o plan Isapre en UF), 0,6% de Seguro de Cesantía (solo contrato indefinido) e Impuesto Único de Segunda Categoría si la base tributable supera 13,5 UTM.",
    },
    {
      question: "¿Cuál es el tramo exento del Impuesto Único de Segunda Categoría hoy?",
      answer: `Con la UTM vigente en ${formatCLP(utm.valor, 0)}, las rentas tributables mensuales hasta 13,5 UTM (${formatCLP(Math.round(13.5 * utm.valor))}) están exentas de Impuesto Único de Segunda Categoría.`,
    },
    {
      question: "¿El Seguro de Invalidez y Sobrevivencia (SIS) se descuenta al trabajador?",
      answer:
        "No. Para trabajadores dependientes, el SIS (aproximadamente 1,49%) es financiado íntegramente por el empleador y no se rebaja del sueldo líquido.",
    },
  ];

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd
        data={buildSoftwareAppJsonLd({
          name: "Calculadora de Sueldo Bruto a Líquido Chile 2027",
          description:
            "Simulador gratuito de liquidación de sueldo mensual en Chile con las 7 AFP vigentes, salud Fonasa/Isapre, AFC, gratificación legal y tabla oficial del SII en UTM.",
          url: "/calculadoras/sueldo-liquido",
          dateModified: uf.fecha,
        })}
      />
      <JsonLd data={buildFaqJsonLd(faqs)} />

      <section className="section">
        <div className="container">
          <Breadcrumbs items={breadcrumbs} />
          <span className="section-kicker">
            Liquidación Laboral Chile 2027 · UF {formatCLP(uf.valor, 2)} · UTM {formatCLP(utm.valor, 0)}
          </span>
          <h1>Calculadora de Sueldo Bruto a Líquido Chile 2027</h1>

          <div className="answer-capsule">
            <p>
              Calcula tu liquidación de sueldo mensual en Chile con la{" "}
              <strong>UF vigente ({formatCLP(uf.valor, 2)})</strong> y la{" "}
              <strong>UTM oficial ({formatCLP(utm.valor, 0)})</strong>. Incluye comisiones de
              las <strong>7 AFP chilenas</strong>, tope imponible previsional referencial (
              {formatNumberCL(STATUTORY_PARAMS_2027.topeImponibleAfpUf, 1)} UF ={" "}
              {formatCLP(Math.round(STATUTORY_PARAMS_2027.topeImponibleAfpUf * uf.valor))}),
              Fonasa 7% o plan Isapre en UF, Seguro de Cesantía e Impuesto Único SII.
            </p>
          </div>

          <SourceBadge meta={indicatorsEnv.meta} dataDate={uf.fecha} />

          <div style={{ marginTop: "1.35rem" }}>
            <SueldoCalculator ufClp={uf.valor} utmClp={utm.valor} initialSueldoBase={1200000} />
          </div>

          <AdSlot placement="below-answer" />

          {/* 7 AFP Commissions Table */}
          <div className="grid-2" style={{ marginTop: "2rem" }}>
            <div>
              <div className="section-header">
                <h2>Comisiones AFP Chile Vigentes</h2>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Administradora</th>
                      <th className="align-right">Obligatorio</th>
                      <th className="align-right">Comisión</th>
                      <th className="align-right">Total Descuento</th>
                    </tr>
                  </thead>
                  <tbody>
                    {AFP_CHILE_2027.map((afp) => (
                      <tr key={afp.id}>
                        <td><strong>{afp.nombre}</strong></td>
                        <td className="align-right num">10,00%</td>
                        <td className="align-right num">{formatPercent(afp.comisionPct, 2)}</td>
                        <td className="align-right num"><strong>{formatPercent(afp.totalPct, 2)}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <div className="section-header">
                <h2>Tabla Impuesto Único SII (UTM hoy)</h2>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Tramo (UTM)</th>
                      <th>Equivalente Hoy (CLP)</th>
                      <th className="align-right">Factor</th>
                      <th className="align-right">Rebaja (UTM)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {IMPUESTO_UNICO_TRAMOS_UTM.map((t) => {
                      const desdeClp = Math.round(t.desdeUtm * utm.valor);
                      const hastaClp = t.hastaUtm ? Math.round(t.hastaUtm * utm.valor) : null;
                      return (
                        <tr key={t.desdeUtm}>
                          <td className="num">
                            {formatNumberCL(t.desdeUtm, 1)} –{" "}
                            {t.hastaUtm ? formatNumberCL(t.hastaUtm, 1) : "más"}
                          </td>
                          <td className="num small">
                            {formatCLP(desdeClp)} – {hastaClp ? formatCLP(hastaClp) : "y más"}
                          </td>
                          <td className="align-right num"><strong>{t.etiqueta}</strong></td>
                          <td className="align-right num">{formatNumberCL(t.rebajaUtm, 2)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <AdSlot placement="in-content" />

          {/* Preset Salaries */}
          <div style={{ marginTop: "2rem" }}>
            <div className="section-header">
              <h2>Simulaciones Precalculadas por Sueldo Bruto</h2>
            </div>
            <div className="preset-links">
              {POPULAR_SUELDO_AMOUNTS.map((s) => (
                <Link key={s} href={`/sueldo-liquido/${s}`} className="preset-link">
                  Sueldo {formatCLP(s)}
                </Link>
              ))}
            </div>
          </div>

          {/* FAQs */}
          <div style={{ marginTop: "2rem" }}>
            <div className="section-header">
              <h2>Preguntas Frecuentes sobre Sueldo Líquido</h2>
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
