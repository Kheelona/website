import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { REDESIGN_FONT_FILES, RedesignFontPreloads } from "./RedesignFontPreloads";

/** K-272 (D081): the redesign's two fonts, preloaded by the two redesigned routes. The routes' own tests hold that each page
 *  emits them; this holds what the component itself emits. */
describe("RedesignFontPreloads", () => {
  it("names the two files the stylesheet declares, Glory and Instrument Sans", () => {
    expect(REDESIGN_FONT_FILES).toEqual(["/redesign-fonts/glory-var-latin.woff2", "/redesign-fonts/instrument-sans-var-latin.woff2"]);
  });

  it("renders nothing itself and gives React one font preload per file: type font/woff2, anonymous CORS", () => {
    const html = renderToStaticMarkup(<RedesignFontPreloads />);
    const links = html.match(/<link [^>]*>/g) ?? [];
    expect(links).toHaveLength(2);
    expect(html.replace(/<link [^>]*>/g, "")).toBe("");
    for (const [i, href] of REDESIGN_FONT_FILES.entries()) {
      expect(links[i]).toContain('rel="preload"');
      expect(links[i]).toContain(`href="${href}"`);
      expect(links[i]).toContain('as="font"');
      expect(links[i]).toContain('type="font/woff2"');
      expect(links[i]).toContain('crossorigin=""');
    }
  });
});
