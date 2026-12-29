/**
 * The product Meta's events are about (D118, the founder, 2026-12-29).
 *
 * Meta matches an event to a catalogue item by `content_ids`, so every Meta event that is about Kheelu carries the same
 * ID and the `product` content type: ViewContent, AddToCart, InitiateCheckout, Purchase, and the Conversions API's
 * Purchase (in `custom_data`). The ID is the one Meta has had since the tag, `lumi`, the product's pre-rename id; it is
 * kept as it is, because it is what the existing ViewContent events already say (tracking inventory §4). A catalogue item
 * has to carry this same ID, or no event will match it; nothing in this repo creates one.
 *
 * Pure, no Node and no DOM import, so the browser events (AddToCartTracker, src/features/preorder/lib/analytics.ts) and the
 * server event (src/lib/store/meta-capi.ts) read the same one. Callers spread `metaProduct()` after the keys they already
 * send, so nothing sent before moves.
 *
 * A FUNCTION, NOT A SHARED OBJECT: every call returns a new object with a new array. Meta's script (fbevents.js) is
 * third-party code that may edit the parameters it is handed, and a payload must never be able to change the next one,
 * so no array is shared and none is frozen (a frozen array could make that script throw, which ViewContent's plain array
 * never does).
 *
 * ViewContent keeps its own two copies of the ID (ViewContentTracker.tsx, frozen under a reviewed patch, and the marketing
 * pages' tracking-shell.ts); test/meta-product-id.test.ts ties both to this ID instead of editing them.
 */
export const META_PRODUCT_ID = "lumi";

/** `content_ids` and `content_type`, in that order, as a fresh object to spread into a Meta event's parameters. */
export function metaProduct(): { content_ids: string[]; content_type: string } {
  return { content_ids: [META_PRODUCT_ID], content_type: "product" };
}
