import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { CONTACT_EMAIL, HUB_URL, SITE_NAME } from "@/lib/config/site";
import { buildBreadcrumbJsonLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: `Contacto — ${SITE_NAME}`,
  description: `Canales de contacto editorial y técnico de ${SITE_NAME} para reportar correcciones de datos, consultas sobre nuestra API pública o sugerencias de calculadoras.`,
  path: "/contacto",
});

export default function ContactoPage() {
  const breadcrumbs = [
    { name: "Inicio", href: "/" },
    { name: "Contacto", href: "/contacto" },
  ];

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <section className="section">
        <div className="container" style={{ maxWidth: "820px" }}>
          <Breadcrumbs items={breadcrumbs} />
          <span className="section-kicker">Atención Editorial y Soporte de Datos</span>
          <h1>Contacto</h1>

          <div className="answer-capsule">
            <p>
              Si detectaste una discrepancia en alguna cifra, deseas reportar un cambio legal en
              parámetros tributarios/laborales de Chile o tienes consultas sobre nuestros
              endpoints públicos de datos abiertos, puedes escribirnos directamente por correo
              electrónico.
            </p>
          </div>

          <div className="grid-2" style={{ marginTop: "1.5rem" }}>
            <div className="card">
              <span className="section-kicker">Correo Editorial y Correcciones</span>
              <h2>Correo Electrónico</h2>
              <p>
                Escríbenos a{" "}
                <a href={`mailto:${CONTACT_EMAIL}`} className="num">
                  <strong>{CONTACT_EMAIL}</strong>
                </a>
                .
              </p>
              <p className="small muted" style={{ marginBottom: 0 }}>
                Tiempo habitual de respuesta: 24 a 48 horas hábiles (horario de Santiago de
                Chile).
              </p>
            </div>

            <div className="card">
              <span className="section-kicker">Código Abierto y Red de Datos</span>
              <h2>Red OpenDataChile</h2>
              <p>
                {SITE_NAME} forma parte del ecosistema abierto{" "}
                <a href={HUB_URL} target="_blank" rel="noopener noreferrer">
                  OpenDataChile
                </a>
                .
              </p>
              <p className="small muted" style={{ marginBottom: 0 }}>
                También puedes consultar nuestras{" "}
                <Link href="/fuentes">Fuentes Oficiales</Link> o los endpoints públicos{" "}
                <Link href="/api/v1/indicadores">/api/v1/indicadores</Link>.
              </p>
            </div>
          </div>

          <div className="notice-box" style={{ marginTop: "1.5rem" }}>
            <p>
              <strong>Importante:</strong> No brindamos asesoría tributaria ni laboral
              personalizada ni gestionamos trámites ante el SII, Banco Central o Dirección del
              Trabajo. Para consultas sobre tu situación particular, acude directamente a los
              organismos oficiales (sii.cl, dt.gob.cl, bcentral.cl).
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
