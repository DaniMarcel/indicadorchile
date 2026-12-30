import { fetchWithFallback } from "./fetcher";
import {
  formatCLP,
  formatDateLongCL,
  formatIndicatorValue,
  formatNumberCL,
  formatPercent,
  toIsoDate,
} from "./format";
import type {
  CurrencyRate,
  DataEnvelope,
  FaqItem,
  IndicatorEditorialMeta,
  IndicatorSeriesData,
  IndicatorSlug,
  IndicatorValue,
  SeriesPoint,
} from "./types";

import mindicadorLatestSnap from "./snapshots/mindicador-latest.json";
import boostrIndicatorsSnap from "./snapshots/boostr-indicators.json";
import gaelMonedasSnap from "./snapshots/gael-monedas.json";
import seriesUfSnap from "./snapshots/series-uf-2026.json";
import seriesDolarSnap from "./snapshots/series-dolar-2026.json";
import seriesUtmSnap from "./snapshots/series-utm-2026.json";
import seriesEuroSnap from "./snapshots/series-euro-2026.json";
import seriesTpmSnap from "./snapshots/series-tpm-2026.json";
import seriesCobreSnap from "./snapshots/series-libra_cobre-2026.json";
import seriesImacecSnap from "./snapshots/series-imacec-2026.json";
import seriesDesempleoSnap from "./snapshots/series-tasa_desempleo-2026.json";
import seriesIpcSnap from "./snapshots/series-ipc-2025.json";
import snapshotMeta from "./snapshots/meta.json";

export const INDICATOR_SLUGS: IndicatorSlug[] = [
  "uf",
  "utm",
  "dolar",
  "euro",
  "ipc",
  "tpm",
  "libra_cobre",
  "imacec",
  "tasa_desempleo",
];

export const INDICATOR_META: Record<IndicatorSlug, IndicatorEditorialMeta> = {
  uf: {
    slug: "uf",
    nombre: "Unidad de Fomento (UF)",
    nombreCorto: "UF",
    unidad: "CLP",
    unidadTexto: "Pesos chilenos",
    decimales: 2,
    institucion: "Banco Central de Chile",
    institucionUrl: "https://www.bcentral.cl/web/banco-central/areas/estadisticas/indicadores-diarios",
    frecuencia: "Diaria (se reajusta del día 10 al día 9 del mes siguiente según IPC)",
    resumen:
      "La Unidad de Fomento (UF) es la principal unidad de cuenta reajustable de Chile, indexada a la variación mensual del IPC informada por el INE.",
    paraQueSirve:
      "Se utiliza en créditos hipotecarios, arriendos, contratos de construcción, planes de Isapre, seguros, ahorros previsionales y topes imponibles legales.",
    metodologia:
      "El Banco Central de Chile calcula el valor diario de la UF aplicando la tasa de variación mensual del IPC del mes calendario anterior en forma geométrica entre el día 10 de cada mes y el día 9 del mes siguiente.",
  },
  utm: {
    slug: "utm",
    nombre: "Unidad Tributaria Mensual (UTM)",
    nombreCorto: "UTM",
    unidad: "CLP",
    unidadTexto: "Pesos chilenos",
    decimales: 0,
    institucion: "Servicio de Impuestos Internos (SII)",
    institucionUrl: "https://www.sii.cl/valores_y_fechas/utm/utm2026.htm",
    frecuencia: "Mensual (se actualiza el día 1 de cada mes)",
    resumen:
      "La Unidad Tributaria Mensual (UTM) es la unidad monetaria tributaria utilizada en Chile para determinar tramos de impuestos, multas y aranceles fiscales.",
    paraQueSirve:
      "Define los tramos del Impuesto Único de Segunda Categoría, Impuesto Global Complementario, multas de tránsito, patentes municipales y trámites ante el SII.",
    metodologia:
      "El SII publica cada mes el valor oficial de la UTM reajustado conforme a la variación del IPC informada por el INE con dos meses de rezago.",
  },
  dolar: {
    slug: "dolar",
    nombre: "Dólar Observado",
    nombreCorto: "Dólar",
    unidad: "CLP",
    unidadTexto: "Pesos chilenos",
    decimales: 2,
    institucion: "Banco Central de Chile",
    institucionUrl: "https://www.bcentral.cl/web/banco-central/areas/estadisticas/indicadores-diarios",
    frecuencia: "Días hábiles bancarios",
    resumen:
      "El Dólar Observado es el tipo de cambio oficial promedio ponderado de las operaciones interbancarias en Chile publicado diariamente por el Banco Central.",
    paraQueSirve:
      "Es la referencia tributaria, aduanera y contable en Chile para facturación en moneda extranjera, importaciones, exportaciones y valoración de activos en USD.",
    metodologia:
      "Se calcula como el promedio ponderado de las transacciones del dólar de Estados Unidos realizadas en el Mercado Cambiario Formal durante el día hábil bancario inmediatamente anterior.",
  },
  euro: {
    slug: "euro",
    nombre: "Euro",
    nombreCorto: "Euro",
    unidad: "CLP",
    unidadTexto: "Pesos chilenos",
    decimales: 2,
    institucion: "Banco Central de Chile",
    institucionUrl: "https://www.bcentral.cl/web/banco-central/areas/estadisticas/indicadores-diarios",
    frecuencia: "Días hábiles bancarios",
    resumen:
      "Paridad diaria oficial del Euro expresada en pesos chilenos según las paridades referenciales publicadas por el Banco Central de Chile.",
    paraQueSirve:
      "Sirve de referencia para operaciones comerciales con la Zona Euro, pagos internacionales, viajes a Europa y registros contables en Chile.",
    metodologia:
      "Resulta de cruzar el Dólar Observado de Chile con la paridad internacional USD/EUR registrada en mercados internacionales a las 09:30 horas de Santiago.",
  },
  ipc: {
    slug: "ipc",
    nombre: "Índice de Precios al Consumidor (IPC)",
    nombreCorto: "IPC",
    unidad: "PCT",
    unidadTexto: "Variación mensual (%)",
    decimales: 2,
    institucion: "Instituto Nacional de Estadísticas (INE)",
    institucionUrl: "https://www.ine.gob.cl/estadisticas/economia/indices-de-precio-e-inflacion/indice-de-precios-al-consumidor",
    frecuencia: "Mensual (se publica alrededor del día 8 de cada mes)",
    resumen:
      "El IPC mide la variación mensual de los precios de una canasta representativa de bienes y servicios consumidos por los hogares urbanos en Chile.",
    paraQueSirve:
      "Determina el reajuste diario de la UF, la variación de la UTM, el reajuste de arriendos y remuneraciones pactadas en IPC, y guía las decisiones de política monetaria.",
    metodologia:
      "El INE releva precios mensualmente en las principales zonas urbanas del país con canasta base 2023=100, publicando la variación mensual, acumulada y a 12 meses.",
  },
  tpm: {
    slug: "tpm",
    nombre: "Tasa de Política Monetaria (TPM)",
    nombreCorto: "TPM",
    unidad: "PCT",
    unidadTexto: "Porcentaje anual (%)",
    decimales: 2,
    institucion: "Banco Central de Chile",
    institucionUrl: "https://www.bcentral.cl/areas/politica-monetaria/reunion-de-politica-monetaria",
    frecuencia: "Definida en 8 Reuniones de Política Monetaria al año",
    resumen:
      "La TPM es la tasa de interés de referencia que fija el Consejo del Banco Central de Chile para conducir la inflación hacia la meta de 3% anual.",
    paraQueSirve:
      "Influye directamente en las tasas de depósitos a plazo, créditos de consumo, créditos comerciales y el costo de financiamiento interbancario.",
    metodologia:
      "El Consejo del Banco Central decide el nivel de la TPM en reuniones programadas (RPM) evaluando la evolución de la inflación, actividad económica y escenario externo.",
  },
  libra_cobre: {
    slug: "libra_cobre",
    nombre: "Precio de la Libra de Cobre",
    nombreCorto: "Cobre",
    unidad: "USD",
    unidadTexto: "Dólares por libra (US$/lb)",
    decimales: 2,
    institucion: "Comisión Chilena del Cobre (Cochilco) / LME",
    institucionUrl: "https://www.cochilco.cl/Paginas/Estadisticas/Bases%20de%20Datos/Precio-de-los-Metales.aspx",
    frecuencia: "Días hábiles bursátiles (Bolsa de Metales de Londres)",
    resumen:
      "Cotización internacional diaria de la libra de cobre refinado grado A transado en la Bolsa de Metales de Londres (LME), principal producto de exportación de Chile.",
    paraQueSirve:
      "Impacta los ingresos fiscales de Chile, la balanza comercial, las expectativas del tipo de cambio CLP/USD y los aportes de Codelco y la gran minería.",
    metodologia:
      "Corresponde al precio settlement diario de la Bolsa de Metales de Londres expresado en dólares estadounidenses por libra, compilado por Cochilco y el Banco Central.",
  },
  imacec: {
    slug: "imacec",
    nombre: "IMACEC (Actividad Económica)",
    nombreCorto: "IMACEC",
    unidad: "PCT",
    unidadTexto: "Variación interanual (%)",
    decimales: 2,
    institucion: "Banco Central de Chile",
    institucionUrl: "https://www.bcentral.cl/web/banco-central/areas/estadisticas/imacec",
    frecuencia: "Mensual (se publica el primer día hábil del mes subsiguiente)",
    resumen:
      "El Indicador Mensual de Actividad Económica (IMACEC) resume la actividad de los distintos sectores de la economía chilena en un mes determinado.",
    paraQueSirve:
      "Funciona como aproximación mensual al crecimiento del Producto Interno Bruto (PIB) de Chile, orientando inversiones y proyecciones macroeconómicas.",
    metodologia:
      "El Banco Central pondera el valor agregado de bienes (minería, industria), comercio y servicios a precios del año anterior, informando la variación en 12 meses.",
  },
  tasa_desempleo: {
    slug: "tasa_desempleo",
    nombre: "Tasa de Desocupación Nacional",
    nombreCorto: "Desempleo",
    unidad: "PCT",
    unidadTexto: "Porcentaje fuerza laboral (%)",
    decimales: 2,
    institucion: "Instituto Nacional de Estadísticas (INE)",
    institucionUrl: "https://www.ine.gob.cl/estadisticas/sociales/mercado-laboral/ocupacion-y-desocupacion",
    frecuencia: "Mensual (trimestre móvil publicado a fin de mes)",
    resumen:
      "Porcentaje de la fuerza de trabajo nacional que se encuentra desocupada activamente buscando empleo según la Encuesta Nacional de Empleo (ENE).",
    paraQueSirve:
      "Es el indicador oficial del estado del mercado laboral chileno para políticas públicas, análisis sectoriales y negociaciones salariales.",
    metodologia:
      "El INE estima la tasa de desocupación por trimestres móviles a partir de una muestra representativa de hogares en todas las regiones del país.",
  },
};

export const POPULAR_UF_AMOUNTS: number[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
  12, 15, 18, 20, 25, 30, 35, 40, 45, 50,
  60, 70, 75, 80, 85, 90, 100, 120, 150, 180,
  200, 250, 300, 350, 400, 450, 500, 600, 700, 750,
  800, 900, 1000, 1100, 1200, 1250, 1300, 1400, 1500, 1600,
  1700, 1800, 1900, 2000, 2200, 2500, 2750, 3000, 3200, 3500,
  3800, 4000, 4200, 4500, 5000, 5500, 6000, 6500, 7000, 7500,
  8000, 8500, 9000, 10000, 12000, 15000, 20000, 25000, 30000, 50000,
];

export const POPULAR_BOLETA_AMOUNTS: number[] = [
  50000, 100000, 150000, 200000, 250000, 300000, 400000, 500000,
  600000, 700000, 750000, 800000, 900000, 1000000, 1200000, 1500000,
  1800000, 2000000, 2500000, 3000000, 4000000, 5000000, 8000000, 10000000,
];

export const POPULAR_SUELDO_AMOUNTS: number[] = [
  539000, 600000, 650000, 700000, 750000, 800000, 850000, 900000,
  1000000, 1100000, 1200000, 1300000, 1400000, 1500000, 1600000, 1800000,
  2000000, 2200000, 2500000, 2800000, 3000000, 3500000, 4000000, 4500000, 5000000,
];

const FEATURED_FX_ORDER = [
  "USD", "EUR", "GBP", "BRL", "ARS", "PEN", "COP", "MXN", "JPY", "CNY", "CHF", "CAD", "AUD", "UYU",
];

interface MindicadorEntry {
  codigo: string;
  nombre: string;
  unidad_medida: string;
  fecha: string;
  valor: number;
}

interface MindicadorLatestPayload {
  fecha: string;
  uf: MindicadorEntry;
  utm: MindicadorEntry;
  dolar: MindicadorEntry;
  euro: MindicadorEntry;
  ipc: MindicadorEntry;
  tpm: MindicadorEntry;
  libra_cobre: MindicadorEntry;
  imacec: MindicadorEntry;
  tasa_desempleo: MindicadorEntry;
}

interface BoostrEconomyPayload {
  status: string;
  data: {
    dolar?: { date: string; value: number };
    uf?: { date: string; value: number };
    euro?: { date: string; value: number };
    utm?: { date: string; value: number };
    ipc?: { date: string; value: number };
  };
}

interface MindicadorSeriesPayload {
  codigo: string;
  nombre: string;
  unidad_medida: string;
  serie: Array<{ fecha: string; valor: number }>;
}

interface GaelRawItem {
  Codigo: string;
  Nombre: string;
  Valor: string | number;
}

function isMindicadorLatest(payload: unknown): payload is MindicadorLatestPayload {
  if (!payload || typeof payload !== "object") return false;
  const p = payload as Record<string, unknown>;
  const uf = p.uf as Record<string, unknown> | undefined;
  const dolar = p.dolar as Record<string, unknown> | undefined;
  const utm = p.utm as Record<string, unknown> | undefined;
  return (
    typeof uf?.valor === "number" &&
    typeof dolar?.valor === "number" &&
    typeof utm?.valor === "number"
  );
}

function isBoostrEconomy(payload: unknown): payload is BoostrEconomyPayload {
  if (!payload || typeof payload !== "object") return false;
  const p = payload as Record<string, unknown>;
  const data = p.data as Record<string, unknown> | undefined;
  return p.status === "success" && Boolean(data && typeof data === "object" && data.uf);
}

function isMindicadorSeries(payload: unknown): payload is MindicadorSeriesPayload {
  if (!payload || typeof payload !== "object") return false;
  const p = payload as Record<string, unknown>;
  return Array.isArray(p.serie) && p.serie.length > 0;
}

function isGaelRawArray(payload: unknown): payload is GaelRawItem[] {
  return Array.isArray(payload) && payload.length >= 30;
}

function parseGaelDecimal(raw: string | number): number {
  if (typeof raw === "number") return raw;
  const normalized = String(raw).trim().replace(/\./g, "").replace(",", ".");
  return Number.parseFloat(normalized);
}

const SERIES_SNAPSHOTS: Record<IndicatorSlug, { year: number; payload: MindicadorSeriesPayload }> = {
  uf: { year: 2026, payload: seriesUfSnap as MindicadorSeriesPayload },
  dolar: { year: 2026, payload: seriesDolarSnap as MindicadorSeriesPayload },
  utm: { year: 2026, payload: seriesUtmSnap as MindicadorSeriesPayload },
  euro: { year: 2026, payload: seriesEuroSnap as MindicadorSeriesPayload },
  tpm: { year: 2026, payload: seriesTpmSnap as MindicadorSeriesPayload },
  libra_cobre: { year: 2026, payload: seriesCobreSnap as MindicadorSeriesPayload },
  imacec: { year: 2026, payload: seriesImacecSnap as MindicadorSeriesPayload },
  tasa_desempleo: { year: 2026, payload: seriesDesempleoSnap as MindicadorSeriesPayload },
  ipc: { year: 2025, payload: seriesIpcSnap as MindicadorSeriesPayload },
};

export async function getAllIndicators(): Promise<
  DataEnvelope<Record<IndicatorSlug, IndicatorValue>>
> {
  const [mindicadorEnv, boostrEnv] = await Promise.all([
    fetchWithFallback<MindicadorLatestPayload>({
      url: "https://mindicador.cl/api",
      sourceName: "Banco Central de Chile / INE / SII (vía mindicador.cl + Boostr)",
      sourceUrl: "https://www.bcentral.cl/web/banco-central/areas/estadisticas/indicadores-diarios",
      apiSource: "https://mindicador.cl/api",
      fallbackData: mindicadorLatestSnap as MindicadorLatestPayload,
      fallbackDate: snapshotMeta.updatedAt,
      validate: isMindicadorLatest,
    }),
    fetchWithFallback<BoostrEconomyPayload>({
      url: "https://api.boostr.cl/economy/indicators.json",
      sourceName: "Banco Central de Chile / INE (vía Boostr)",
      sourceUrl: "https://api.boostr.cl/economy/indicators.json",
      apiSource: "https://api.boostr.cl/economy/indicators.json",
      fallbackData: boostrIndicatorsSnap as BoostrEconomyPayload,
      fallbackDate: snapshotMeta.updatedAt,
      validate: isBoostrEconomy,
    }),
  ]);

  const m = mindicadorEnv.data;
  const b = boostrEnv.data.data;

  const mapIndicator = (slug: IndicatorSlug): IndicatorValue => {
    const meta = INDICATOR_META[slug];
    const mItem = m[slug];
    let valor = mItem?.valor ?? 0;
    let fecha = toIsoDate(mItem?.fecha ?? m.fecha);

    // Prefer Boostr when newer (critical for IPC where mindicador stalled at Dec 2025)
    const bMap: Partial<Record<IndicatorSlug, { date: string; value: number } | undefined>> = {
      uf: b.uf,
      dolar: b.dolar,
      euro: b.euro,
      utm: b.utm,
      ipc: b.ipc,
    };
    const bItem = bMap[slug];
    if (bItem && typeof bItem.value === "number" && toIsoDate(bItem.date) > fecha) {
      valor = bItem.value;
      fecha = toIsoDate(bItem.date);
    }

    return {
      slug,
      codigo: slug,
      nombre: meta.nombre,
      nombreCorto: meta.nombreCorto,
      unidad: meta.unidad,
      unidadTexto: meta.unidadTexto,
      valor,
      fecha,
      institucion: meta.institucion,
      institucionUrl: meta.institucionUrl,
      frecuencia: meta.frecuencia,
    };
  };

  const result = {} as Record<IndicatorSlug, IndicatorValue>;
  for (const slug of INDICATOR_SLUGS) {
    result[slug] = mapIndicator(slug);
  }

  return {
    data: result,
    meta: {
      sourceName: "Banco Central de Chile, SII e INE",
      sourceUrl: "https://www.bcentral.cl/web/banco-central/areas/estadisticas/indicadores-diarios",
      apiSource: "mindicador.cl + api.boostr.cl",
      fetchedAt: mindicadorEnv.meta.isFallback && boostrEnv.meta.isFallback
        ? snapshotMeta.updatedAt
        : mindicadorEnv.meta.fetchedAt,
      isFallback: mindicadorEnv.meta.isFallback && boostrEnv.meta.isFallback,
      ttlSeconds: mindicadorEnv.meta.ttlSeconds,
    },
  };
}

export async function getIndicatorSeries(
  slug: IndicatorSlug,
  todayIsoOverride?: string
): Promise<DataEnvelope<IndicatorSeriesData>> {
  const meta = INDICATOR_META[slug];
  const snapEntry = SERIES_SNAPSHOTS[slug];
  const year = snapEntry.year;

  const seriesEnv = await fetchWithFallback<MindicadorSeriesPayload>({
    url: `https://mindicador.cl/api/${slug}/${year}`,
    sourceName: meta.institucion,
    sourceUrl: meta.institucionUrl,
    apiSource: `https://mindicador.cl/api/${slug}/${year}`,
    fallbackData: snapEntry.payload,
    fallbackDate: snapshotMeta.updatedAt,
    validate: isMindicadorSeries,
  });

  const normalized: SeriesPoint[] = seriesEnv.data.serie
    .map((pt) => ({ fecha: toIsoDate(pt.fecha), valor: Number(pt.valor) }))
    .filter((pt) => Number.isFinite(pt.valor))
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  // For IPC, prepend live Boostr IPC point if newer than mindicador 2025 series
  if (slug === "ipc") {
    const boostrEnv = await fetchWithFallback<BoostrEconomyPayload>({
      url: "https://api.boostr.cl/economy/indicators.json",
      sourceName: "INE (vía Boostr)",
      sourceUrl: meta.institucionUrl,
      apiSource: "https://api.boostr.cl/economy/indicators.json",
      fallbackData: boostrIndicatorsSnap as BoostrEconomyPayload,
      fallbackDate: snapshotMeta.updatedAt,
      validate: isBoostrEconomy,
    });
    const liveIpc = boostrEnv.data.data.ipc;
    if (liveIpc && typeof liveIpc.value === "number") {
      const ipcDate = toIsoDate(liveIpc.date);
      if (!normalized.some((p) => p.fecha === ipcDate)) {
        normalized.unshift({ fecha: ipcDate, valor: liveIpc.value });
      }
    }
  }

  // Handle UF future published day ("mañana"): mindicador/uf/2026 may contain tomorrow's value
  const referenceDate =
    todayIsoOverride ??
    toIsoDate(mindicadorLatestSnap.uf.fecha);

  let manana: SeriesPoint | undefined;
  let actualIndex = 0;
  if (slug === "uf" && normalized.length > 1) {
    const foundTodayIdx = normalized.findIndex((p) => p.fecha <= referenceDate);
    if (foundTodayIdx > 0) {
      manana = normalized[foundTodayIdx - 1];
      actualIndex = foundTodayIdx;
    }
  }

  const actual = normalized[actualIndex] ?? normalized[0];
  const anterior = normalized[actualIndex + 1];
  const variacionAbsoluta =
    anterior !== undefined ? Number((actual.valor - anterior.valor).toFixed(4)) : undefined;
  const variacionPorcentual =
    anterior !== undefined && anterior.valor !== 0
      ? Number((((actual.valor - anterior.valor) / anterior.valor) * 100).toFixed(3))
      : undefined;

  const idx30 = Math.min(normalized.length - 1, actualIndex + (slug === "uf" ? 30 : Math.min(20, normalized.length - 1)));
  const hace30Dias = normalized[idx30];
  const variacion30DiasAbs =
    hace30Dias ? Number((actual.valor - hace30Dias.valor).toFixed(4)) : undefined;
  const variacion30DiasPct =
    hace30Dias && hace30Dias.valor !== 0
      ? Number((((actual.valor - hace30Dias.valor) / hace30Dias.valor) * 100).toFixed(2))
      : undefined;

  let min = normalized[0];
  let max = normalized[0];
  let sum = 0;
  for (const pt of normalized) {
    if (pt.valor < min.valor) min = pt;
    if (pt.valor > max.valor) max = pt;
    sum += pt.valor;
  }

  return {
    data: {
      slug,
      anio: year,
      unidad: meta.unidad,
      serie: normalized,
      min,
      max,
      promedio: Number((sum / normalized.length).toFixed(meta.decimales)),
      actual,
      anterior,
      variacionAbsoluta,
      variacionPorcentual,
      hace30Dias,
      variacion30DiasAbs,
      variacion30DiasPct,
      manana,
    },
    meta: seriesEnv.meta,
  };
}

export async function getCurrencies(): Promise<DataEnvelope<CurrencyRate[]>> {
  const fallbackRaw: GaelRawItem[] = gaelMonedasSnap.currencies.map((c) => ({
    Codigo: c.codigo,
    Nombre: c.nombre,
    Valor: c.valor,
  }));

  const env = await fetchWithFallback<GaelRawItem[]>({
    url: "https://api.gael.cloud/general/public/monedas",
    sourceName: "Banco Central de Chile — Paridades Internacionales (vía Gael Cloud)",
    sourceUrl: "https://www.bcentral.cl/web/banco-central/areas/estadisticas/indicadores-diarios",
    apiSource: "https://api.gael.cloud/general/public/monedas",
    fallbackData: fallbackRaw,
    fallbackDate: gaelMonedasSnap.fetchedAt,
    validate: isGaelRawArray,
  });

  const excluded = new Set(["UF", "UTM", "IVP"]);
  const cleaned: CurrencyRate[] = env.data
    .map((item) => ({
      codigo: String(item.Codigo || "").trim().toUpperCase(),
      nombre: String(item.Nombre || "").trim().replace(/\s+/g, " "),
      valor: parseGaelDecimal(item.Valor),
    }))
    .filter((c) => c.codigo && !excluded.has(c.codigo) && Number.isFinite(c.valor) && c.valor > 0);

  cleaned.sort((a, b) => {
    const ia = FEATURED_FX_ORDER.indexOf(a.codigo);
    const ib = FEATURED_FX_ORDER.indexOf(b.codigo);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.nombre.localeCompare(b.nombre, "es-CL");
  });

  return {
    data: cleaned,
    meta: env.meta,
  };
}

export function isIndicatorSlug(value: string): value is IndicatorSlug {
  return (INDICATOR_SLUGS as string[]).includes(value);
}

export function parseUfMontoSlug(raw: string): number | null {
  const normalized = raw.trim().replace(",", ".").replace(/^-+|-+$/g, "");
  // Allow formats like "100", "2500", "1.5" or "1-5"
  const candidate = /^\d+-\d+$/.test(normalized)
    ? normalized.replace("-", ".")
    : normalized;
  if (!/^\d+(\.\d{1,4})?$/.test(candidate)) return null;
  const num = Number.parseFloat(candidate);
  if (!Number.isFinite(num) || num <= 0 || num > 10_000_000) return null;
  return num;
}

export function parseClpMontoSlug(raw: string): number | null {
  const clean = raw.trim().replace(/[.,]/g, "");
  if (!/^\d+$/.test(clean)) return null;
  const num = Number.parseInt(clean, 10);
  if (!Number.isFinite(num) || num < 1000 || num > 500_000_000) return null;
  return num;
}

export function buildIndicatorFaqs(
  indicator: IndicatorValue,
  series: IndicatorSeriesData
): FaqItem[] {
  const meta = INDICATOR_META[indicator.slug];
  const valStr = formatIndicatorValue(indicator.valor, indicator.unidad, meta.decimales);
  const dateStr = formatDateLongCL(indicator.fecha);
  const minStr = formatIndicatorValue(series.min.valor, indicator.unidad, meta.decimales);
  const maxStr = formatIndicatorValue(series.max.valor, indicator.unidad, meta.decimales);

  const faqs: FaqItem[] = [
    {
      question: `¿Cuál es el valor de ${meta.nombre} hoy en Chile?`,
      answer: `Al ${dateStr}, el valor oficial de ${meta.nombre} en Chile es de ${valStr} (${meta.unidadTexto}), publicado por ${meta.institucion}.`,
    },
    {
      question: `¿Cuál ha sido el valor mínimo y máximo de ${meta.nombreCorto} en ${series.anio}?`,
      answer: `En los registros de ${series.anio}, ${meta.nombreCorto} alcanzó un mínimo de ${minStr} el ${formatDateLongCL(series.min.fecha)} y un máximo de ${maxStr} el ${formatDateLongCL(series.max.fecha)}, con un promedio anual de ${formatIndicatorValue(series.promedio, indicator.unidad, meta.decimales)}.`,
    },
    {
      question: `¿Para qué se utiliza ${meta.nombreCorto} y cada cuánto se actualiza?`,
      answer: `${meta.paraQueSirve} Su frecuencia de actualización es: ${meta.frecuencia}.`,
    },
  ];

  if (indicator.slug === "uf" && series.manana) {
    faqs.splice(1, 0, {
      question: `¿Cuál es el valor de la UF para mañana (${formatDateLongCL(series.manana.fecha)})?`,
      answer: `Según el calendario oficial publicado por el Banco Central de Chile, el valor de la UF para el ${formatDateLongCL(series.manana.fecha)} es de ${formatCLP(series.manana.valor, 2)}, lo que representa una variación de ${formatCLP(series.manana.valor - series.actual.valor, 2)} respecto a hoy.`,
    });
  }

  if (indicator.slug === "uf") {
    faqs.push({
      question: `¿Cuánto es 100 UF y 1.000 UF en pesos chilenos hoy?`,
      answer: `Con la UF de hoy (${valStr}), 100 UF equivalen a ${formatCLP(Math.round(indicator.valor * 100), 0)} CLP y 1.000 UF equivalen a ${formatCLP(Math.round(indicator.valor * 1000), 0)} CLP.`,
    });
  }

  if (indicator.slug === "ipc") {
    faqs.push({
      question: "¿Cómo afecta el IPC mensual al valor de la UF y los arriendos?",
      answer: `Un IPC mensual de ${formatPercent(indicator.valor, 2)} se traspasa en forma proporcional a la UF durante el periodo entre el día 10 del mes de publicación y el día 9 del mes siguiente, y también se usa para el reajuste de arriendos pactados por IPC.`,
    });
  }

  return faqs;
}

export function getSnapshotMeta() {
  return snapshotMeta;
}

export function formatUfAmountLabel(monto: number): string {
  return Number.isInteger(monto) ? formatNumberCL(monto, 0) : formatNumberCL(monto, 2);
}
