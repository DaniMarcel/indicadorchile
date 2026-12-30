import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { SITE_NAME } from "@/lib/config/site";
import { buildBreadcrumbJsonLd } from "@/lib/seo/jsonld";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: `Términos de Uso y Descargo de Responsabilidad — ${SITE_NAME}`,
  description: `Términos y condiciones de uso de ${SITE_NAME}. Aviso explícito de uso informativo referencial, no asesoría tributaria ni financiera y atribución de fuentes públicas.`,
  path: "/terminos",
});

export default function TerminosPage() {
  const breadcrumbs = [
    { name: "Inicio", href: "/" },
    { name: "Términos de Uso", href: "/terminos" },
  ];

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(breadcrumbs)} />
      <section className="section">
        <div className="container" style={{ maxWidth: "820px" }}>
          <Breadcrumbs items={breadcrumbs} />
          <span className="section-kicker">Condiciones de Uso y Descargo YMYL</span>
          <h1>Términos de Uso</h1>
          <p className="small muted">Última actualización: 30 de diciembre de 2026</p>

          <div className="notice-box" style={{ marginBottom: "1.5rem" }}>
            <p>
              <strong>Aviso esencial (No constituye asesoría):</strong> Toda la información,
              tablas de indicadores económicos y resultados de calculadoras disponibles en{" "}
              <strong>{SITE_NAME}</strong> tienen carácter estrictamente informativo y
              referencial. <strong>No constituyen asesoría financiera, de inversión, contable,
              tributaria ni laboral</strong>.
            </p>
          </div>

          <h2>1. Aceptación de los Términos</h2>
          <p>
            Al acceder y utilizar {SITE_NAME}, aceptas estos Términos de Uso. Si no estás de
            acuerdo con alguna disposición, te recomendamos abstenerte de utilizar el sitio.
          </p>

          <h2>2. Exactitud de Datos y Fuentes Oficiales</h2>
          <p>
            Los indicadores económicos (UF, UTM, Dólar Observado, Euro, IPC, TPM, Libra de
            Cobre, IMACEC y Tasa de Desempleo) se obtienen de registros públicos emitidos por el
            Banco Central de Chile, SII, INE y Cochilco a través de APIs de datos abiertos. Si
            bien aplicamos validaciones automáticas y respaldos verificados, pueden existir
            desfases horarios o cambios normativos posteriores. Antes de firmar contratos,
            emitir documentos tributarios o realizar operaciones financieras relevantes, verifica
            siempre los valores oficiales directamente en{" "}
            <a href="https://www.bcentral.cl" target="_blank" rel="noopener noreferrer">
              bcentral.cl
            </a>
            ,{" "}
            <a href="https://www.sii.cl" target="_blank" rel="noopener noreferrer">
              sii.cl
            </a>{" "}
            o{" "}
            <a href="https://www.ine.gob.cl" target="_blank" rel="noopener noreferrer">
              ine.gob.cl
            </a>
            .
          </p>

          <h2>3. Limitación de Responsabilidad</h2>
          <p>
            {SITE_NAME} y sus responsables no asumen responsabilidad por decisiones económicas,
            tributarias, contractuales o laborales adoptadas con base en los cálculos o cifras
            mostradas en el portal, ni por eventuales interrupciones temporales de los servicios
            de terceros que proveen datos públicos.
          </p>

          <h2>4. Uso de la API Pública y Atribución</h2>
          <p>
            Los endpoints públicos JSON (<code>/api/v1/indicadores</code> y{" "}
            <code>/api/v1/uf</code>) y los archivos <code>/llms.txt</code> y{" "}
            <code>/llms-full.txt</code> se ofrecen para uso informativo y consulta automatizada
            razonable, solicitando citar a las instituciones oficiales emisoras y a {SITE_NAME}.
          </p>
        </div>
      </section>
    </>
  );
}
