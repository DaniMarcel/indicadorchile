import { NextResponse } from "next/server";
import { SITE_NAME, SITE_URL } from "@/lib/config/site";
import { getAllIndicators } from "@/lib/data/indicators";

export const revalidate = 3600;

export async function GET() {
  const { data, meta } = await getAllIndicators();

  return NextResponse.json(
    {
      portal: SITE_NAME,
      url: SITE_URL,
      updatedAt: meta.fetchedAt,
      source: {
        name: meta.sourceName,
        url: meta.sourceUrl,
        apiSource: meta.apiSource,
        isFallback: meta.isFallback,
      },
      data,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        "Access-Control-Allow-Origin": "*",
      },
    }
  );
}
