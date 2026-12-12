import { preload } from "react-dom";

/** The two faces the store redesign's stylesheet declares (store-redesign.css, @font-face; font-display: swap). */
export const REDESIGN_FONT_FILES: readonly string[] = [
  "/redesign-fonts/glory-var-latin.woff2",
  "/redesign-fonts/instrument-sans-var-latin.woff2",
];

/**
 * Preloads the redesign's two fonts on the two redesigned routes only (store `/` and `/thanks`; K-272, D081). The body
 * font there is Instrument Sans (`body:has(.ks-rd)`), so without a preload the swap from the fallback reflowed the
 * consent label (CLS 0.028 in the gate); with it the layout is final at first paint. A component that renders nothing,
 * so React's `preload()` reaches the server render and puts each `<link rel="preload" as="font">` in the head once, as
 * the root layout does for the design system's three faces (which it leaves as they were). Not in the layout, so no
 * other page (the event pages included) fetches 60 KB it never uses.
 */
export function RedesignFontPreloads() {
  for (const href of REDESIGN_FONT_FILES) preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return null;
}
