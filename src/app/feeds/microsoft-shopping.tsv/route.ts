import { microsoftShoppingFeed } from "@/lib/feeds/microsoft-shopping";
import { getOffer } from "@/lib/offer/get-offer";

/** `/feeds/microsoft-shopping.tsv`: the Microsoft Merchant Center product feed "Khelu India", fetched on Microsoft's daily
 *  schedule instead of a hand upload that expires after 30 days (D080, growth team card K-248). The approved words are in
 *  src/content/en-IN/feeds/microsoft-shopping.ts; the price and the availability date follow the live offer
 *  (src/lib/feeds/microsoft-shopping.ts). Prerendered and revalidated within the offer window (ADR-005), as `/pricing.md`
 *  and the pages are, so a sell-out moves the feed's price with every page's price. A merchant-only file: not linked, not in
 *  the sitemap, and `noindex`. */
export const dynamic = "force-static";
export const revalidate = 300;

export async function GET() {
  return new Response(microsoftShoppingFeed(await getOffer()), {
    headers: { "content-type": "text/tab-separated-values; charset=utf-8", "x-robots-tag": "noindex" },
  });
}
