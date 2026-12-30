import { getAdsensePublisherId } from "@/lib/config/site";

export function GET() {
  const pubId = getAdsensePublisherId();
  const body = pubId
    ? `google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`
    : "# ads.txt — Configure NEXT_PUBLIC_ADSENSE_ID=ca-pub-XXXXXXXXXXXXXXXX to enable Google AdSense\n";

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
