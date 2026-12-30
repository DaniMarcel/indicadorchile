const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "https://indicadorchile.vercel.app");

export const SITE_URL = rawSiteUrl.replace(/\/+$/, "");

export const SITE_NAME = "IndicadorChile";
export const SITE_TAGLINE =
  "Indicadores económicos diarios de Chile y calculadoras laborales y tributarias 2027";
export const SITE_DESCRIPTION =
  "Valor oficial de la UF hoy, UTM, Dólar Observado, Euro, IPC, TPM y Libra de Cobre en Chile con fuentes del Banco Central, SII e INE, más calculadoras actualizadas 2027 de boleta de honorarios (16%), sueldo líquido, finiquito y reajuste de arriendo.";

export const ADSENSE_ID = (process.env.NEXT_PUBLIC_ADSENSE_ID || "").trim();
export const GA_ID = (process.env.NEXT_PUBLIC_GA_ID || "").trim();
export const HUB_URL = (
  process.env.NEXT_PUBLIC_HUB_URL || "https://opendatachile.vercel.app"
).replace(/\/+$/, "");

export const CONTACT_EMAIL = "contacto@indicadorchile.cl";
export const REVALIDATE_SECONDS = 3600;

export function getAdsensePublisherId(): string | null {
  if (!ADSENSE_ID) return null;
  if (ADSENSE_ID.startsWith("ca-pub-")) {
    return ADSENSE_ID.slice(3);
  }
  if (ADSENSE_ID.startsWith("pub-")) {
    return ADSENSE_ID;
  }
  return null;
}
