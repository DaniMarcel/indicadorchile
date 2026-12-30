import { REVALIDATE_SECONDS } from "@/lib/config/site";
import type { DataEnvelope } from "./types";

export interface FetchWithFallbackOptions<T> {
  url: string;
  sourceName: string;
  sourceUrl: string;
  apiSource: string;
  fallbackData: T;
  fallbackDate: string;
  validate: (payload: unknown) => payload is T;
  ttlSeconds?: number;
  timeoutMs?: number;
}

/**
 * 3-tier resilient fetcher for Chilean government/open-data APIs:
 * 1. Live fetch with Next.js ISR (`next.revalidate`), 5s timeout, 1 fast retry (400ms),
 *    and strict schema guard rejecting HTML error pages or empty payloads.
 * 2. Next.js ISR stale cache at runtime on Vercel.
 * 3. Bundled verified JSON snapshot fallback so builds and cold starts never fail.
 */
export async function fetchWithFallback<T>(
  options: FetchWithFallbackOptions<T>
): Promise<DataEnvelope<T>> {
  const ttlSeconds = options.ttlSeconds ?? REVALIDATE_SECONDS;
  const timeoutMs = options.timeoutMs ?? 5000;

  for (let attempt = 0; attempt <= 1; attempt++) {
    try {
      const response = await fetch(options.url, {
        headers: {
          Accept: "application/json",
          "User-Agent": "IndicadorChile/1.0 (+https://indicadorchile.vercel.app)",
        },
        next: { revalidate: ttlSeconds },
        signal: AbortSignal.timeout(timeoutMs),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const contentType = response.headers.get("content-type") || "";
      const text = await response.text();
      if (contentType.includes("text/html") || text.trim().startsWith("<")) {
        throw new Error("Received HTML maintenance/error payload");
      }

      const parsed: unknown = JSON.parse(text);
      if (!options.validate(parsed)) {
        throw new Error("Payload failed strict schema validation");
      }

      return {
        data: parsed,
        meta: {
          sourceName: options.sourceName,
          sourceUrl: options.sourceUrl,
          apiSource: options.apiSource,
          fetchedAt: new Date().toISOString(),
          isFallback: false,
          ttlSeconds,
        },
      };
    } catch {
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 400));
      }
    }
  }

  return {
    data: options.fallbackData,
    meta: {
      sourceName: options.sourceName,
      sourceUrl: options.sourceUrl,
      apiSource: options.apiSource,
      fetchedAt: options.fallbackDate,
      isFallback: true,
      ttlSeconds,
    },
  };
}
