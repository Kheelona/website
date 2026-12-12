import {
  MICROSOFT_SHOPPING_COLUMNS,
  microsoftShoppingCells,
  type MicrosoftShoppingColumn,
} from "@/content/en-IN/feeds/microsoft-shopping";
import type { Offer } from "@/content/types";

/**
 * The Microsoft Merchant Center product feed as one TSV (D080, growth team card K-248): a header line and one data line, tab
 * separated, LF line ends, a final LF, UTF-8. The words are the approved ones (src/content/en-IN/feeds/microsoft-shopping.ts);
 * two cells follow the offer instead of being typed:
 *
 * - `price`: the headline amount in the live mode, `offer.headlinePaise` (LAUNCH while a token reserves one of the capped
 *   units, FULL after: src/lib/offer/offer.ts), as rupees with two decimals, a space and the currency code (digits, ".00", " INR"). It is the
 *   amount the Product schema's Offer carries (src/lib/site-pages/offer-swap.ts), never a typed number.
 * - `availability_date`: left empty since D082 (the founder, 12 Dec 2026: no delivery date anywhere, "Lot 1 deliveries will
 *   start soon"). It carried the retired schema date ("2026-12-15T00:00+0530") until then; when a dated start is decided
 *   again it comes back here, at midnight India time, ISO 8601 with the offset. `availability` stays `preorder` in both
 *   modes, as the Product schema says PreOrder in both.
 */

/** A cell the TSV cannot carry as it is: a tab, a line break or a double quote would split or quote it. */
const BREAKS_TSV = /[\t\r\n"]/;

/** The feed's two computed cells for this offer. `availability_date` is empty: no delivery date is promised (D082). */
function computedCells(offer: Offer): Record<"availability_date" | "price", string> {
  return {
    availability_date: "",
    price: `${(offer.headlinePaise / 100).toFixed(2)} INR`,
  };
}

/** The feed for the live offer. Throws when a cell would break the TSV, so a later copy edit never ships a broken feed. */
export function microsoftShoppingFeed(offer: Offer): string {
  const cells = { ...microsoftShoppingCells, ...computedCells(offer) };
  const row = MICROSOFT_SHOPPING_COLUMNS.map((column: MicrosoftShoppingColumn) => {
    const cell = cells[column];
    if (BREAKS_TSV.test(cell)) {
      throw new Error(`Microsoft Shopping feed: the ${column} cell holds a tab, a line break or a double quote`);
    }
    return cell;
  });
  return `${MICROSOFT_SHOPPING_COLUMNS.join("\t")}\n${row.join("\t")}\n`;
}
