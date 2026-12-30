import { HUB_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/config/site";

export const revalidate = 3600;

export function GET() {
  const content = `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

## Indicadores Económicos Oficiales de Chile
- [Valor UF Hoy e Historial](${SITE_URL}/indicador/uf): Unidad de Fomento diaria oficial (Banco Central de Chile).
- [Valor UTM Hoy](${SITE_URL}/indicador/utm): Unidad Tributaria Mensual (SII).
- [Dólar Observado Hoy](${SITE_URL}/indicador/dolar): Tipo de cambio oficial diario CLP/USD (Banco Central).
- [Euro en Chile](${SITE_URL}/indicador/euro): Paridad oficial EUR/CLP.
- [IPC Chile](${SITE_URL}/indicador/ipc): Variación mensual del Índice de Precios al Consumidor (INE).
- [Tasa de Política Monetaria (TPM)](${SITE_URL}/indicador/tpm): Tasa de referencia anual del Banco Central.
- [Libra de Cobre](${SITE_URL}/indicador/libra_cobre): Precio internacional del cobre (Cochilco / LME).
- [IMACEC](${SITE_URL}/indicador/imacec): Indicador Mensual de Actividad Económica.
- [Tasa de Desempleo](${SITE_URL}/indicador/tasa_desempleo): Tasa de desocupación nacional (INE).
- [Divisas Mundiales en CLP](${SITE_URL}/divisas): 58 monedas internacionales frente al peso chileno.

## Calculadoras Laborales y Tributarias Chile 2027
- [Conversor UF a Pesos (ejemplo 100 UF)](${SITE_URL}/uf/100): Soporta cualquier monto positivo en \`/uf/{monto}\`.
- [Calculadora Boleta de Honorarios 2027 (16,0%)](${SITE_URL}/calculadoras/boleta-honorarios): Ley 21.133 (2026: 15,25% -> 2027: 16,0% -> 2028: 17,0%).
- [Calculadora Sueldo Bruto a Líquido 2027](${SITE_URL}/calculadoras/sueldo-liquido): 7 AFP vigentes, Fonasa/Isapre, AFC e Impuesto Único SII en UTM.
- [Calculadora de Finiquito Laboral](${SITE_URL}/calculadoras/finiquito): Art. 159, 160 y 161, tope 11 años / 90 UF y vacaciones proporcionales.
- [Calculadora de Reajuste de Arriendo](${SITE_URL}/calculadoras/reajuste-arriendo): Reajuste por IPC acumulado y contratos en UF.

## Endpoints JSON y Datos Completos
- [Resumen Completo para LLMs](${SITE_URL}/llms-full.txt): Valores vigentes, tablas 2027 y atribución de fuentes.
- [API JSON Indicadores](${SITE_URL}/api/v1/indicadores): JSON público con CORS habilitado.
- [API JSON UF y Conversor](${SITE_URL}/api/v1/uf): Valor UF hoy, serie reciente y parámetro \`?monto=100\`.
- [Fuentes Oficiales](${SITE_URL}/fuentes): Metodología y atribución institucional.
- [Portal Maestro OpenDataChile](${HUB_URL}): Ecosistema de datos abiertos de Chile.
`;

  return new Response(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
