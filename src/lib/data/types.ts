export type IndicatorSlug =
  | "uf"
  | "utm"
  | "dolar"
  | "euro"
  | "ipc"
  | "tpm"
  | "libra_cobre"
  | "imacec"
  | "tasa_desempleo";

export type IndicatorUnit = "CLP" | "USD" | "PCT";

export interface SourceMeta {
  sourceName: string;
  sourceUrl: string;
  apiSource: string;
  fetchedAt: string;
  isFallback: boolean;
  ttlSeconds: number;
}

export interface DataEnvelope<T> {
  data: T;
  meta: SourceMeta;
}

export interface IndicatorValue {
  slug: IndicatorSlug;
  codigo: string;
  nombre: string;
  nombreCorto: string;
  unidad: IndicatorUnit;
  unidadTexto: string;
  valor: number;
  fecha: string; // YYYY-MM-DD
  valorAnterior?: number;
  fechaAnterior?: string;
  variacionAbsoluta?: number;
  variacionPorcentual?: number;
  institucion: string;
  institucionUrl: string;
  frecuencia: string;
}

export interface SeriesPoint {
  fecha: string; // YYYY-MM-DD
  valor: number;
}

export interface IndicatorSeriesData {
  slug: IndicatorSlug;
  anio: number;
  unidad: IndicatorUnit;
  serie: SeriesPoint[]; // sorted newest-first
  min: SeriesPoint;
  max: SeriesPoint;
  promedio: number;
  actual: SeriesPoint;
  anterior?: SeriesPoint;
  variacionAbsoluta?: number;
  variacionPorcentual?: number;
  hace30Dias?: SeriesPoint;
  variacion30DiasAbs?: number;
  variacion30DiasPct?: number;
  manana?: SeriesPoint;
}

export interface CurrencyRate {
  codigo: string;
  nombre: string;
  valor: number; // CLP per 1 unit of foreign currency
}

export interface IndicatorEditorialMeta {
  slug: IndicatorSlug;
  nombre: string;
  nombreCorto: string;
  unidad: IndicatorUnit;
  unidadTexto: string;
  decimales: number;
  institucion: string;
  institucionUrl: string;
  frecuencia: string;
  resumen: string;
  paraQueSirve: string;
  metodologia: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}
