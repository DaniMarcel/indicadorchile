import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/config/site";
import { buildBreadcrumbJsonLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: `Política de Privacidad — ${SITE_NAME} (Ley 19.628 y Ley 21.719)`,
  description: `Política de privacidad, uso de cookies, Google AdSense, Consent Mode v2 y protección de datos personales en Chile (Ley 19.628 y Ley 21.719) de ${SITE_NAME}.`,
  path: "/privacidad",
});

export default function PrivacidadPage() {
  const breadcrumbs = [
    { name: "Inicio", href: "/" },
    { name: "Política de Privacidad", href: "/privacidad" },
  ];

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <section className="section">
        <div className="container" style={{ maxWidth: "820px" }}>
          <Breadcrumbs items={breadcrumbs} />
          <span className="section-kicker">
            Protección de Datos Chile · Ley 19.628 y Ley 21.719
          </span>
          <h1>Política de Privacidad</h1>
          <p className="small muted">Última actualización: 30 de diciembre de 2026</p>

          <h2>1. Alcance y Compromiso Legal en Chile</h2>
          <p>
            En <strong>{SITE_NAME}</strong> respetamos la privacidad de quienes consultan
            nuestros indicadores económicos y calculadoras. Nuestro tratamiento de datos se rige
            por la legislación chilena vigente sobre protección de la vida privada (
            <strong>Ley N° 19.628</strong>) y adopta de forma proactiva los principios de
            transparencia, finalidad, proporcionalidad y derechos ARCO+ incorporados por la{" "}
            <strong>Ley N° 21.719</strong> (Agencia de Protección de Datos Personales) y sus
            normas complementarias.
          </p>

          <h2>2. Datos Ingresados en Calculadoras</h2>
          <p>
            Todos los cálculos realizados en nuestras herramientas interactivas (Conversor UF,
            Boleta de Honorarios, Sueldo Líquido, Finiquito, Reajuste de Arriendo y Conversor de
            Divisas) se ejecutan <strong>localmente en tu navegador</strong>. No solicitamos
            RUT, nombre, número de cuenta ni almacenamos en servidores los montos de sueldos o
            honorarios que ingresas en los formularios.
          </p>

          <h2>3. Cookies, Analítica y Publicidad (Google AdSense)</h2>
          <p>
            Para financiar la operación gratuita del portal, {SITE_NAME} puede utilizar servicios
            de terceros como <strong>Google AdSense</strong> y <strong>Google Analytics</strong>{" "}
            cuando se encuentran habilitados. Estos proveedores pueden utilizar cookies o
            identificadores técnicos para medir tráfico agregado y mostrar anuncios relevantes o
            no personalizados.
          </p>
          <p>
            Implementamos <strong>Google Consent Mode v2</strong> por defecto para respetar las
            preferencias de consentimiento en el Espacio Económico Europeo (EEE), Reino Unido y
            Suiza, así como la normativa aplicable en Chile. Puedes administrar o desactivar la
            publicidad personalizada en cualquier momento en{" "}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Configuración de anuncios de Google
            </a>{" "}
            o desde las opciones de cookies de tu navegador.
          </p>

          <h2>4. Registros Técnicos y Seguridad</h2>
          <p>
            Nuestra infraestructura de alojamiento (Vercel) puede registrar temporalmente datos
            técnicos estándar de conexión (como dirección IP anonimizada/agregada, tipo de
            navegador y ruta solicitada) con el exclusivo fin de garantizar seguridad,
            prevención de abuso y disponibilidad del servicio.
          </p>

          <h2>5. Derechos de los Titulares (ARCO+)</h2>
          <p>
            Conforme a la Ley 19.628 y la Ley 21.719, puedes ejercer en todo momento tus
            derechos de acceso, rectificación, supresión, oposición y portabilidad escribiendo a{" "}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
        </div>
      </section>
    </>
  );
}
