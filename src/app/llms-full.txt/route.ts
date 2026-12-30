import {
  AFP_CHILE_2027,
  RETENCION_HONORARIOS_SCHEDULE,
  STATUTORY_PARAMS_2027,
} from "@/lib/calculators/chile2027";
import { SITE_NAME, SITE_URL } from "@/lib/config/site";
import { formatCLP, formatIndicatorValue, formatPercent } from "@/lib/data/format";
import {
  INDICATOR_META,
  INDICATOR_SLUGS,
  getAllIndicators,
  getIndicatorSeries,
} from "@/lib/data/indicators";

export const revalidate = 3600;

export async function GET() {
  const [indicatorsEnv, ufSeriesEnv] = await Promise.all([
    getAllIndicators(),
    getIndicatorSeries("uf"),
  ]);

  const ind = indicatorsEnv.data;
  const ufSeries = ufSeriesEnv.data;

  const indicatorLines = INDICATOR_SLUGS.map((slug) => {
    const item = ind[slug];
    const meta = INDICATOR_META[slug];
    return `- **${meta.nombre}** (\`${slug}\`): ${formatIndicatorValue(item.valor, item.unidad, meta.decimales)} | Fecha: ${item.fecha} | Fuente: ${meta.institucion} | URL: ${SITE_URL}/indicador/${slug}`;
  }).join("\n");

  const afpLines = AFP_CHILE_2027.map(
    (a) =>
      `- ${a.nombre}: 10,00% obligatorio + ${formatPercent(a.comisionPct, 2)} comisión = ${formatPercent(a.totalPct, 2)} total`
  ).join("\n");

  const boletaLines = RETENCION_HONORARIOS_SCHEDULE.filter((r) => r.year >= 2024)
    .map((r) => `- ${r.year}: ${r.label} (${r.lawNote})`)
    .join("\n");

  const content = `# ${SITE_NAME} — Resumen Completo de Datos Vigentes (Chile)

Generado: ${indicatorsEnv.meta.fetchedAt}
Estado de fuente: ${indicatorsEnv.meta.isFallback ? "Respaldo verificado" : "En vivo"}
Fuente institucional: ${indicatorsEnv.meta.sourceName}
URL canónica: ${SITE_URL}

## 1. Indicadores Económicos Oficiales de Chile
${indicatorLines}
${ufSeries.manana ? `- **UF Mañana (${ufSeries.manana.fecha})**: ${formatCLP(ufSeries.manana.valor, 2)} CLP` : ""}

## 2. Conversiones Rápidas de UF a Pesos Chilenos (${ind.uf.fecha})
- 1 UF = ${formatCLP(ind.uf.valor, 2)} CLP
- 10 UF = ${formatCLP(Math.round(ind.uf.valor * 10))} CLP
- 100 UF = ${formatCLP(Math.round(ind.uf.valor * 100))} CLP
- 1.000 UF = ${formatCLP(Math.round(ind.uf.valor * 1000))} CLP
- 2.500 UF = ${formatCLP(Math.round(ind.uf.valor * 2500))} CLP
- 5.000 UF = ${formatCLP(Math.round(ind.uf.valor * 5000))} CLP

## 3. Retención Boleta de Honorarios Chile (Ley 21.133)
${boletaLines}

Fórmulas 2027 (tasa 16,0%):
- Bruto -> Líquido: \`liquido = bruto - Math.round(bruto * 0.16)\`
- Líquido -> Bruto: \`bruto = Math.round(liquido / 0.84)\`

## 4. Comisiones AFP Chile Vigentes y Topes Legales
${afpLines}
- Salud legal obligatoria: 7,0% (Fonasa o base mínima Isapre)
- Seguro de Cesantía (AFC): 0,6% trabajador indefinido / 0,0% plazo fijo
- Tope imponible AFP y Salud referencial: ${STATUTORY_PARAMS_2027.topeImponibleAfpUf} UF (${formatCLP(Math.round(STATUTORY_PARAMS_2027.topeImponibleAfpUf * ind.uf.valor))})
- Tope imponible AFC referencial: ${STATUTORY_PARAMS_2027.topeImponibleAfcUf} UF (${formatCLP(Math.round(STATUTORY_PARAMS_2027.topeImponibleAfcUf * ind.uf.valor))})
- Tope indemnización finiquito (Art. 172): 90 UF (${formatCLP(Math.round(90 * ind.uf.valor))}) y 11 años

## 5. Endpoints Públicos JSON
- GET ${SITE_URL}/api/v1/indicadores
- GET ${SITE_URL}/api/v1/uf
- GET ${SITE_URL}/api/v1/uf?monto=100

## Descargo de Responsabilidad
${SITE_NAME} es un portal independiente de datos abiertos no afiliado al Gobierno de Chile. Los cálculos tienen fines estrictamente informativos y no constituyen asesoría tributaria ni financiera.
`;

  return new Response(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
