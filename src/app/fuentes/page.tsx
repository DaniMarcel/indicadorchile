import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { SITE_NAME } from "@/lib/config/site";
import { formatDateLongCL } from "@/lib/data/format";
import { getAllIndicators, getCurrencies, getSnapshotMeta } from "@/lib/data/indicators";
import { buildBreadcrumbJsonLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: `Fuentes Oficiales y Metodología — ${SITE_NAME}`,
  description: `Registro transparente de todas las instituciones oficiales, APIs públicas de Chile, frecuencia de actualización y tablas legales 2027 utilizadas por ${SITE_NAME}.`,
  path: "/fuentes",
});

export default async function FuentesPage() {
  const [indicatorsEnv, currenciesEnv] = await Promise.all([
    getAllIndicators(),
    getCurrencies(),
  ]);
  const snapMeta = getSnapshotMeta();

  const breadcrumbs = [
    { name: "Inicio", href: "/" },
    { name: "Fuentes Oficiales", href: "/fuentes" },
  ];

  const sources = [
    {
      institucion: "Banco Central de Chile (vía mindicador.cl)",
      indicadores: "UF, Dólar Observado, Euro, TPM, IMACEC y series históricas 2026",
      endpoint: "https://mindicador.cl/api",
      oficial: "https://www.bcentral.cl/web/banco-central/areas/estadisticas/indicadores-diarios",
      cadencia: "Revalidación cada 1 hora (publicación oficial diaria)",
    },
    {
      institucion: "Instituto Nacional de Estadísticas (INE) & SII (vía Boostr Economy)",
      indicadores: "IPC mensual vigente y redundancia de UF, Dólar, Euro y UTM",
      endpoint: "https://api.boostr.cl/economy/indicators.json",
      oficial: "https://www.ine.gob.cl",
      cadencia: "Revalidación cada 1 hora (IPC mensual día ~8 de cada mes)",
    },
    {
      institucion: "Paridades Internacionales (vía Gael Cloud Monedas)",
      indicadores: `${currenciesEnv.data.length} divisas internacionales frente al Peso Chileno (solo pares FX; nunca usado para UF/UTM)`,
      endpoint: "https://api.gael.cloud/general/public/monedas",
      oficial: "https://www.bcentral.cl",
      cadencia: "Revalidación cada 1 hora",
    },
    {
      institucion: "Servicio de Impuestos Internos (SII) — Ley 21.133 & Impuesto Único",
      indicadores: "Calendario de retención boletas de honorarios (2026: 15,25%, 2027: 16,0%, 2028: 17,0%) y tabla de tramos Impuesto Único en UTM",
      endpoint: "Tablas legales versionadas en código fuente",
      oficial: "https://www.sii.cl",
      cadencia: "Actualización normativa anual o ante reforma legal",
    },
    {
      institucion: "Superintendencia de Pensiones & Dirección del Trabajo",
      indicadores: "Comisiones vigentes de las 7 AFP de Chile, Seguro de Cesantía (AFC), topes imponibles UF y reglas de finiquito (Art. 159/160/161)",
      endpoint: "Parámetros legales versionados (editables por el usuario)",
      oficial: "https://www.spensiones.cl",
      cadencia: "Actualización ante cambios de comisiones o topes UF anuales",
    },
  ];

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <section className="section">
        <div className="container">
          <Breadcrumbs items={breadcrumbs} />
          <span className="section-kicker">Trazabilidad y Datos Abiertos</span>
          <h1>Fuentes Oficiales y Metodología</h1>

          <div className="answer-capsule">
            <p>
              <strong>{SITE_NAME}</strong> utiliza arquitectura de 3 niveles (consulta en vivo
              con caché ISR horaria + validación estricta de esquema + respaldo verificado
              empaquetado en repositorio) para garantizar disponibilidad continua incluso ante
              intermitencias de servidores externos. Última verificación de respaldo:{" "}
              <strong>{formatDateLongCL(snapMeta.updatedAt)}</strong>. Estado actual:{" "}
              <strong>
                {indicatorsEnv.meta.isFallback ? "Respaldo verificado" : "Conexión en vivo"}
              </strong>
              .
            </p>
          </div>

          <div className="table-wrap" style={{ marginTop: "1.5rem" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Institución / Proveedor</th>
                  <th>Datos Cubiertos</th>
                  <th>Frecuencia</th>
                  <th>Sitio Oficial</th>
                </tr>
              </thead>
              <tbody>
                {sources.map((s) => (
                  <tr key={s.institucion}>
                    <td><strong>{s.institucion}</strong></td>
                    <td>{s.indicadores}</td>
                    <td className="small muted">{s.cadencia}</td>
                    <td>
                      <a href={s.oficial} target="_blank" rel="noopener noreferrer">
                        Visitar fuente →
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card" style={{ marginTop: "1.75rem" }}>
            <h2>Acceso Programático Abierto (API JSON y LLMs)</h2>
            <p>
              Ponemos a disposición de desarrolladores, periodistas e investigadores endpoints
              públicos con cabeceras CORS habilitadas y atribución completa:
            </p>
            <ul style={{ marginBottom: 0, display: "grid", gap: "0.45rem" }}>
              <li>
                <Link href="/api/v1/indicadores"><code>/api/v1/indicadores</code></Link> —
                Resumen JSON de los 9 indicadores principales + metadatos de fuente.
              </li>
              <li>
                <Link href="/api/v1/uf"><code>/api/v1/uf</code></Link> — Valor UF hoy, mañana,
                serie reciente y conversión con parámetro opcional <code>?monto=100</code>.
              </li>
              <li>
                <Link href="/llms.txt"><code>/llms.txt</code></Link> y{" "}
                <Link href="/llms-full.txt"><code>/llms-full.txt</code></Link> — Índices
                estructurados en Markdown para agentes de IA y buscadores generativos.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
