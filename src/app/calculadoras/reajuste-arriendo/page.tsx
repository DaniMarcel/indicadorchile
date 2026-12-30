import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ArriendoCalculator } from "@/components/calculators/ArriendoCalculator";
import { JsonLd } from "@/components/JsonLd";
import { SourceBadge } from "@/components/SourceBadge";
import { formatCLP, formatDateLongCL, formatPercent } from "@/lib/data/format";
import { getAllIndicators, getIndicatorSeries } from "@/lib/data/indicators";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildSoftwareAppJsonLd,
} from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Calculadora de Reajuste de Arriendo Chile (IPC y UF Hoy)",
  description:
    "Calcula el reajuste de tu arriendo en Chile según variación acumulada del IPC (INE) o valor oficial de la UF del Banco Central. Incluye impacto mensual y anual.",
  path: "/calculadoras/reajuste-arriendo",
  keywords: [
    "calculadora reajuste arriendo ipc chile",
    "reajuste arriendo uf chile",
    "como calcular reajuste de arriendo por ipc ine",
  ],
});

export default async function ReajusteArriendoPage() {
  const [indicatorsEnv, ufSeriesEnv] = await Promise.all([
    getAllIndicators(),
    getIndicatorSeries("uf"),
  ]);

  const { uf, ipc } = indicatorsEnv.data;
  const ufHace30 = ufSeriesEnv.data.hace30Dias?.valor ?? uf.valor;

  const breadcrumbs = [
    { name: "Inicio", href: "/" },
    { name: "Calculadoras", href: "/calculadoras" },
    { name: "Reajuste de Arriendo", href: "/calculadoras/reajuste-arriendo" },
  ];

  const faqs = [
    {
      question: "¿Cómo se calcula el reajuste de arriendo por IPC en Chile?",
      answer:
        "Se multiplica el valor actual del arriendo por (1 + porcentaje de IPC acumulado del período pactado en el contrato, habitualmente 6 o 12 meses). Por ejemplo, un arriendo de $500.000 con 4,5% de IPC acumulado sube a $522.500 (+$22.500).",
    },
    {
      question: "¿Qué diferencia hay entre pactar un arriendo en pesos con IPC vs en UF?",
      answer:
        "Un arriendo en pesos con reajuste semestral o anual por IPC mantiene el mismo monto en pesos durante 6 o 12 meses y luego salta en un solo ajuste. Un arriendo pactado en UF varía mes a mes según el valor diario de la UF del día de pago.",
    },
  ];

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <JsonLd
        data={buildSoftwareAppJsonLd({
          name: "Calculadora de Reajuste de Arriendo Chile (IPC y UF)",
          description:
            "Herramienta gratuita para actualizar arriendos en Chile mediante variación de IPC (INE) o valor oficial de la UF.",
          url: "/calculadoras/reajuste-arriendo",
          dateModified: uf.fecha,
        })}
      />
      <JsonLd data={buildFaqJsonLd(faqs)} />

      <section className="section">
        <div className="container">
          <Breadcrumbs items={breadcrumbs} />
          <span className="section-kicker">
            Contratos de Arriendo Chile · UF {formatCLP(uf.valor, 2)} · Último IPC {formatPercent(ipc.valor, 2)}
          </span>
          <h1>Calculadora de Reajuste de Arriendo en Chile (IPC y UF)</h1>

          <div className="answer-capsule">
            <p>
              Actualiza tu canon de arriendo mensual utilizando el{" "}
              <strong>IPC acumulado oficial del INE</strong> (último dato mensual publicado:{" "}
              <strong className="num">{formatPercent(ipc.valor, 2)}</strong> al{" "}
              {formatDateLongCL(ipc.fecha)}) o el valor oficial de la{" "}
              <strong>UF hoy ({formatCLP(uf.valor, 2)})</strong> para contratos pactados en
              Unidades de Fomento.
            </p>
          </div>

          <SourceBadge meta={indicatorsEnv.meta} dataDate={uf.fecha} />

          <div style={{ marginTop: "1.35rem" }}>
            <ArriendoCalculator
              ufActual={uf.valor}
              ufHace30Dias={ufHace30}
              ipcUltimoMensual={ipc.valor}
            />
          </div>

          <AdSlot placement="below-answer" />

          <div style={{ marginTop: "2rem" }} className="card">
            <h2>Enlaces útiles para arrendadores y arrendatarios</h2>
            <div className="preset-links">
              <Link href="/indicador/ipc" className="preset-link">Serie IPC Chile</Link>
              <Link href="/indicador/uf" className="preset-link">Historial UF 2026</Link>
              <Link href="/uf/10" className="preset-link">10 UF a pesos</Link>
              <Link href="/uf/15" className="preset-link">15 UF a pesos</Link>
              <Link href="/uf/20" className="preset-link">20 UF a pesos</Link>
              <Link href="/uf/25" className="preset-link">25 UF a pesos</Link>
              <Link href="/uf/30" className="preset-link">30 UF a pesos</Link>
            </div>
          </div>

          <div style={{ marginTop: "2rem" }}>
            <div className="section-header">
              <h2>Preguntas Frecuentes sobre Reajuste de Arriendo</h2>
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
