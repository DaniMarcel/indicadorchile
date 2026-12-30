import { NextRequest, NextResponse } from "next/server";
import { SITE_NAME, SITE_URL } from "@/lib/config/site";
import { getAllIndicators, getIndicatorSeries } from "@/lib/data/indicators";

export const revalidate = 3600;

export async function GET(request: NextRequest) {
  const [indicatorsEnv, ufSeriesEnv] = await Promise.all([
    getAllIndicators(),
    getIndicatorSeries("uf"),
  ]);

  const uf = indicatorsEnv.data.uf;
  const series = ufSeriesEnv.data;

  const montoParam = request.nextUrl.searchParams.get("monto");
  let conversion: {
    uf: number;
    clpExacto: number;
    clpRedondeado: number;
  } | null = null;

  if (montoParam !== null) {
    const parsed = Number.parseFloat(montoParam.replace(",", "."));
    if (Number.isFinite(parsed) && parsed > 0 && parsed <= 100_000_000) {
      conversion = {
        uf: parsed,
        clpExacto: Number((parsed * uf.valor).toFixed(2)),
        clpRedondeado: Math.round(parsed * uf.valor),
      };
    }
  }

  return NextResponse.json(
    {
      portal: SITE_NAME,
      url: `${SITE_URL}/indicador/uf`,
      updatedAt: ufSeriesEnv.meta.fetchedAt,
      source: {
        name: ufSeriesEnv.meta.sourceName,
        url: ufSeriesEnv.meta.sourceUrl,
        isFallback: ufSeriesEnv.meta.isFallback,
      },
      data: {
        hoy: {
          fecha: uf.fecha,
          valor: uf.valor,
          unidad: "CLP",
        },
        manana: series.manana ?? null,
        variacionDiaria: series.variacionAbsoluta ?? null,
        variacion30Dias: series.variacion30DiasAbs ?? null,
        ...(conversion ? { conversion } : {}),
        ultimos30Dias: series.serie.filter((p) => p.fecha <= uf.fecha).slice(0, 30),
      },
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        "Access-Control-Allow-Origin": "*",
      },
    }
  );
}
