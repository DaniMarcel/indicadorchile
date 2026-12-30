import { SITE_NAME, SITE_URL } from "@/lib/config/site";
import type { FaqItem } from "@/lib/data/types";

export interface BreadcrumbItem {
  name: string;
  href: string;
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.href.startsWith("http")
        ? item.href
        : `${SITE_URL}${item.href === "/" ? "" : item.href}`,
    })),
  };
}

export function buildFaqJsonLd(faqs: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildDatasetJsonLd(params: {
  name: string;
  description: string;
  url: string;
  dateModified: string;
  creatorName: string;
  creatorUrl: string;
  temporalCoverage?: string;
  distributionUrl?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: params.name,
    description: params.description,
    url: params.url.startsWith("http") ? params.url : `${SITE_URL}${params.url}`,
    inLanguage: "es-CL",
    isAccessibleForFree: true,
    dateModified: params.dateModified,
    temporalCoverage: params.temporalCoverage ?? "2026",
    spatialCoverage: {
      "@type": "Place",
      name: "Chile",
    },
    creator: {
      "@type": "Organization",
      name: params.creatorName,
      url: params.creatorUrl,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    ...(params.distributionUrl
      ? {
          distribution: {
            "@type": "DataDownload",
            encodingFormat: "application/json",
            contentUrl: params.distributionUrl,
          },
        }
      : {}),
  };
}

export function buildSoftwareAppJsonLd(params: {
  name: string;
  description: string;
  url: string;
  dateModified?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: params.name,
    description: params.description,
    url: params.url.startsWith("http") ? params.url : `${SITE_URL}${params.url}`,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    inLanguage: "es-CL",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "CLP",
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    ...(params.dateModified ? { dateModified: params.dateModified } : {}),
  };
}

export function buildWebsiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: "es-CL",
    description:
      "Indicadores económicos diarios de Chile (UF, UTM, Dólar, Euro, IPC, TPM, Cobre) y calculadoras laborales y tributarias actualizadas 2027.",
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };
}
