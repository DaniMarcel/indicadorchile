import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config/site";
import {
  INDICATOR_SLUGS,
  POPULAR_BOLETA_AMOUNTS,
  POPULAR_SUELDO_AMOUNTS,
  POPULAR_UF_AMOUNTS,
  getCurrencies,
} from "@/lib/data/indicators";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const { data: currencies } = await getCurrencies();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/calculadoras`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/calculadoras/boleta-honorarios`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${SITE_URL}/calculadoras/sueldo-liquido`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${SITE_URL}/calculadoras/finiquito`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE_URL}/calculadoras/reajuste-arriendo`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE_URL}/divisas`, lastModified: now, changeFrequency: "daily", priority: 0.85 },
    { url: `${SITE_URL}/fuentes`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/acerca`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/contacto`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/privacidad`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/terminos`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
  ];

  const indicatorRoutes: MetadataRoute.Sitemap = INDICATOR_SLUGS.map((slug) => ({
    url: `${SITE_URL}/indicador/${slug}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: slug === "uf" || slug === "dolar" || slug === "utm" ? 0.95 : 0.85,
  }));

  const ufRoutes: MetadataRoute.Sitemap = POPULAR_UF_AMOUNTS.map((monto) => ({
    url: `${SITE_URL}/uf/${monto}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const boletaRoutes: MetadataRoute.Sitemap = POPULAR_BOLETA_AMOUNTS.map((monto) => ({
    url: `${SITE_URL}/boleta-honorarios/${monto}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const sueldoRoutes: MetadataRoute.Sitemap = POPULAR_SUELDO_AMOUNTS.map((monto) => ({
    url: `${SITE_URL}/sueldo-liquido/${monto}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const currencyRoutes: MetadataRoute.Sitemap = currencies.map((c) => ({
    url: `${SITE_URL}/divisas/${c.codigo.toLowerCase()}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  return [
    ...staticRoutes,
    ...indicatorRoutes,
    ...ufRoutes,
    ...boletaRoutes,
    ...sueldoRoutes,
    ...currencyRoutes,
  ];
}
