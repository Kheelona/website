/**
 * The Microsoft Merchant Center product feed "Khelu India" (India, INR, feed label IN): the approved words, served as one
 * TSV at /feeds/microsoft-shopping.tsv (src/app/feeds/microsoft-shopping.tsv/route.ts, src/lib/feeds/microsoft-shopping.ts;
 * D080, growth team card K-248).
 *
 * - Source of the words: the growth team's approved feed file output/2026-W49/content/merchant-center/05-microsoft-product-data.tsv
 *   (the founder approved the feed on 2026-12-08; the content approvals are the growth decision
 *   2026-12-08-weekly-round-followups). Each text cell below is copied from that file byte for byte, never retyped, and
 *   test/fixtures/feeds/microsoft-shopping-approved.tsv is the same file: the test fails if a word here drifts from it.
 * - Two cells are not words and are not here: `price` (the live headline amount, as the Product schema's Offer carries it,
 *   so it follows the offer mode: src/lib/offer/offer.ts `headlinePaise`) and `availability_date` (the delivery date the
 *   Product schema's availabilityStarts carries, DELIVERY_SCHEMA_DATE). The builder computes both from the offer.
 * - A copy change is an edit here and in the fixture together, after the growth team's approval (D080). No cell may hold a
 *   tab, a line break or a double quote (the builder throws), so a later edit can never break the TSV.
 */

/** The 14 columns in the feed's header order. The builder writes the header and every row in this order. */
export const MICROSOFT_SHOPPING_COLUMNS = [
  "id",
  "title",
  "description",
  "link",
  "canonical_link",
  "image_link",
  "availability",
  "availability_date",
  "price",
  "brand",
  "identifier_exists",
  "condition",
  "google_product_category",
  "product_type",
] as const;

export type MicrosoftShoppingColumn = (typeof MICROSOFT_SHOPPING_COLUMNS)[number];

/** The cells that are words, one per column; the two computed columns (`price`, `availability_date`) are not here. */
export type MicrosoftShoppingCell = Exclude<MicrosoftShoppingColumn, "availability_date" | "price">;

export const microsoftShoppingCells = {
  id: "KHELU-01",
  title: "Khelu by Kheelona: screen-free plush rabbit AI toy, ages 3 to 7",
  description: "Khelu by Kheelona is a screen-free plush rabbit AI toy that answers a child's questions, then asks one back. Khelu is for children aged 3 to 7. No screen, no camera, and it can't browse the internet. The microphone turns on only when someone presses the wake-up button, and a light shows whenever it's listening. It switches itself off after a couple of minutes of quiet. It doesn't move. AI mode (home Wi-Fi), Story mode (offline), Bluetooth speaker mode. Story mode: stories, poems and jingles. No Wi-Fi, no screen. Speaks English, Hindi, Kannada and 7 more Indian languages. A free parent app on iPhone and Android: parents can read every conversation, word for word, a few minutes after it ends.",
  link: "https://kheelona.com/products/khelu?utm_source=bing&utm_medium=free_listing&utm_campaign=microsoft_shopping_free",
  canonical_link: "https://kheelona.com/products/khelu",
  image_link: "https://kheelona.com/media/kheelu-front.jpg",
  availability: "preorder",
  brand: "Kheelona",
  identifier_exists: "no",
  condition: "new",
  google_product_category: "1259",
  product_type: "Toys > Plush toys > AI toys",
} as const satisfies Record<MicrosoftShoppingCell, string>;
