import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { HUB_URL, SITE_NAME } from "@/lib/config/site";
import { buildBreadcrumbJsonLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: `Acerca de ${SITE_NAME} — Misión e Independencia Editorial`,
  description: `Conoce la misión, independencia editorial y metodología de datos abiertos de ${SITE_NAME}, portal chileno de indicadores económicos y calculadoras laborales 2027.`,
  path: "/acerca",
});

export default function AcercaPage() {
  const breadcrumbs = [
    { name: "Inicio", href: "/" },
    { name: "Acerca de", href: "/acerca" },
  ];

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <section className="section">
        <div className="container" style={{ maxWidth: "820px" }}>
          <Breadcrumbs items={breadcrumbs} />
          <span className="section-kicker">Transparencia Editorial · Datos Abiertos Chile</span>
          <h1>Acerca de {SITE_NAME}</h1>

          <div className="answer-capsule">
            <p>
              <strong>{SITE_NAME}</strong> es un boletín digital independiente dedicado a
              presentar de forma clara, rápida y verificable los indicadores económicos diarios
              de Chile (UF, UTM, Dólar Observado, Euro, IPC, TPM y Libra de Cobre) junto con
              calculadoras laborales y tributarias actualizadas a la normativa vigente 2027.
            </p>
          </div>

          <h2>Nuestra Misión</h2>
          <p>
            Cada día, millones de personas, pymes, trabajadores independientes y profesionales
            en Chile necesitan consultar el valor exacto de la UF, verificar la retención de sus
            boletas de honorarios (que sube al 16,0% desde el 1 de enero de 2027 según la Ley
            21.133) o estimar su sueldo líquido y finiquito. Nuestro objetivo es eliminar la
            fricción y entregar cifras exactas con sus fórmulas abiertas y fuentes oficiales
            siempre visibles.
          </p>

          <h2>Independencia y No Afiliación Gubernamental</h2>
          <p>
            {SITE_NAME} es un proyecto privado e independiente perteneciente a la red de datos
            abiertos{" "}
            <a href={HUB_URL} target="_blank" rel="noopener noreferrer">
              OpenDataChile
            </a>
            . <strong>No estamos afiliados, patrocinados ni representamos</strong> al Gobierno
            de Chile, al Banco Central de Chile, al Servicio de Impuestos Internos (SII), al
            Instituto Nacional de Estadísticas (INE) ni a la Dirección del Trabajo.
          </p>

          <h2>Compromiso de Calidad y Exactitud</h2>
          <p>
            Todos los indicadores se obtienen desde fuentes públicas oficiales y espejos
            verificados con revalidación periódica y respaldos auditados. Puedes revisar el
            detalle técnico de cada proveedor y su frecuencia de actualización en nuestra página
            de <Link href="/fuentes">Fuentes Oficiales y Metodología</Link>.
          </p>

          <div className="notice-box" style={{ marginTop: "1.5rem" }}>
            <p>
              <strong>Alcance informativo:</strong> El contenido y las calculadoras de{" "}
              {SITE_NAME} tienen fines exclusivamente informativos y educacionales; no
              constituyen asesoría financiera, contable, tributaria ni jurídica.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
