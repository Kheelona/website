import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { REDESIGN_FONT_FILES } from "@/components/sections/store/StoreRedesign/RedesignFontPreloads";
import type { StoreEnv } from "@/lib/store/env";
import { signAddressToken } from "@/lib/store/signing";
import { formatThanksSession } from "@/lib/store/thanks-session";
import { fakeClient, fakeEnv, type RecordedCall } from "./helpers/fake-supabase";

/**
 * K-272 (D081), the gate's CLS fix on /thanks: the page a paying parent lands on preloads the redesign's two fonts, each once,
 * as the store page does (held in src/app/store/page.test.tsx). Its own file because src/app/store/thanks/page.test.tsx is a
 * frozen checkout test (checkout-freeze: literal-only patches); the event page's test holds that no other route does.
 */

const REF = "KH-A2B3-C4D5";
let results: Record<string, { data?: unknown; error?: unknown; count?: number }> = {};
let cookieValue: string | undefined;

vi.mock("@/lib/store/db", () => ({ db: () => fakeClient(results, [] as RecordedCall[]) }));
vi.mock("@/lib/store/env", () => ({ storeEnv: () => fakeEnv as StoreEnv }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (name: string) => (cookieValue ? { name, value: cookieValue } : undefined) }),
}));

const { default: ThanksPage } = await import("@/app/store/thanks/page");

beforeEach(() => {
  const token = signAddressToken(fakeEnv.signingSecret, REF, Date.now() + 3_600_000);
  cookieValue = formatThanksSession(REF, token)!;
  results = {
    "preorders.select": {
      data: { order_ref: REF, tier: "launch", amount_paise: 49_900, status: "paid", email: "parent@example.com", address: null },
    },
  };
});

describe("/thanks: the redesign's fonts", () => {
  it("preloads both faces, each once, as fonts from this site", async () => {
    const html = renderToStaticMarkup(await ThanksPage());
    const fonts = html.match(/<link rel="preload"[^>]*as="font"[^>]*>/g) ?? [];
    expect(fonts).toHaveLength(REDESIGN_FONT_FILES.length);
    for (const href of REDESIGN_FONT_FILES) {
      const link = fonts.filter((tag) => tag.includes(`href="${href}"`));
      expect(link, href).toHaveLength(1);
      expect(link[0]).toContain('type="font/woff2"');
      expect(link[0]).toContain('crossorigin=""');
    }
  });
});
