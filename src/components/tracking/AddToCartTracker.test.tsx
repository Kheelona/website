import { StrictMode } from "react";
import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { AddToCartTracker } from "./AddToCartTracker";
import { metaProduct } from "@/lib/ads/meta-product";
import { FULL_AMOUNT_PAISE, LAUNCH_AMOUNT_PAISE } from "@/config/site";

/* D118 (the founder, 2026-12-29): Meta's AddToCart means "the pre-order page was opened", once per tab visit. The visit is
   claimed in this tab's sessionStorage ("kh_meta_atc") at the moment of sending, so a page left before the Pixel is ready has
   not used it up, and a browser that refuses storage sends nothing. */

const KEY = "kh_meta_atc";

beforeEach(() => {
  window.sessionStorage.clear();
});

afterEach(() => {
  delete window.fbq;
  vi.useRealTimers();
  vi.restoreAllMocks();
  window.sessionStorage.clear();
});

const sent = (fbq: ReturnType<typeof vi.fn>) => fbq.mock.calls.filter((call) => call[0] === "track" && call[1] === "AddToCart");

describe("AddToCartTracker", () => {
  it("renders nothing", () => {
    const { container } = render(<AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("reports AddToCart for Kheelu when the pixel is present: ViewContent's payload, key for key, in rupees, no eventID", () => {
    const fbq = vi.fn();
    window.fbq = fbq;
    render(<AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />);

    expect(fbq).toHaveBeenCalledTimes(1);
    expect(fbq).toHaveBeenCalledWith(
      "track",
      "AddToCart",
      {
        content_name: "Kheelu",
        content_ids: metaProduct().content_ids,
        content_type: metaProduct().content_type,
        value: 4999,
        currency: "INR",
      },
      undefined,
    );
    const params = fbq.mock.calls[0][2] as Record<string, unknown>;
    expect(Object.keys(params)).toEqual(["content_name", "content_ids", "content_type", "value", "currency"]);
    expect(fbq.mock.calls[0][3]).toBeUndefined();
  });

  it("takes the product from metaProduct(), not from a typed copy", () => {
    const fbq = vi.fn();
    window.fbq = fbq;
    render(<AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />);
    const params = fbq.mock.calls[0][2] as Record<string, unknown>;
    expect(params.content_ids).toEqual(metaProduct().content_ids);
    expect(params.content_type).toBe(metaProduct().content_type);
    const src = readFileSync(join(process.cwd(), "src/components/tracking/AddToCartTracker.tsx"), "utf8");
    expect(src).toContain("@/lib/ads/meta-product");
    expect(src).not.toContain('"lumi"');
  });

  it("claims the visit in this tab's sessionStorage as it sends", () => {
    window.fbq = vi.fn();
    expect(window.sessionStorage.getItem(KEY)).toBeNull();
    render(<AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />);
    expect(window.sessionStorage.getItem(KEY)).toBe("1");
  });

  it("full mode: the value is the offer's headline passed in, 7999, in rupees", () => {
    const fbq = vi.fn();
    window.fbq = fbq;
    render(<AddToCartTracker valuePaise={FULL_AMOUNT_PAISE} />);
    expect(fbq).toHaveBeenCalledTimes(1);
    expect(fbq.mock.calls[0][2]).toEqual({
      content_name: "Kheelu",
      content_ids: metaProduct().content_ids,
      content_type: metaProduct().content_type,
      value: 7999,
      currency: "INR",
    });
  });

  it("waits for the pixel: nothing is sent, and the visit is not claimed, until fbq arrives; then exactly one send", () => {
    vi.useFakeTimers();
    render(<AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />);
    vi.advanceTimersByTime(600);
    expect(window.sessionStorage.getItem(KEY)).toBeNull();

    const fbq = vi.fn();
    window.fbq = fbq;
    vi.advanceTimersByTime(1_000);
    expect(sent(fbq)).toHaveLength(1);
    expect((sent(fbq)[0][2] as Record<string, unknown>).value).toBe(4999);
    expect(window.sessionStorage.getItem(KEY)).toBe("1");

    vi.advanceTimersByTime(30_000);
    expect(sent(fbq)).toHaveLength(1);
  });

  it("a pixel that never arrives sends nothing and leaves the visit unclaimed, so a later visit in this tab can still count", () => {
    vi.useFakeTimers();
    const { unmount } = render(<AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />);
    vi.advanceTimersByTime(60_000);
    expect(window.sessionStorage.getItem(KEY)).toBeNull();
    unmount();

    const fbq = vi.fn();
    window.fbq = fbq;
    render(<AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />);
    expect(sent(fbq)).toHaveLength(1);
  });

  it("a page left before the pixel is ready has not used up the visit", () => {
    vi.useFakeTimers();
    const { unmount } = render(<AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />);
    vi.advanceTimersByTime(400);
    unmount();
    const fbq = vi.fn();
    window.fbq = fbq;
    vi.advanceTimersByTime(5_000);
    expect(sent(fbq)).toHaveLength(0);
    expect(window.sessionStorage.getItem(KEY)).toBeNull();
  });

  it("a re-render, with the same value or a new one, sends nothing more", () => {
    const fbq = vi.fn();
    window.fbq = fbq;
    const { rerender } = render(<AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />);
    rerender(<AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />);
    rerender(<AddToCartTracker valuePaise={FULL_AMOUNT_PAISE} />);
    expect(sent(fbq)).toHaveLength(1);
    expect((sent(fbq)[0][2] as Record<string, unknown>).value).toBe(4999);
  });

  it("still sends once, with the first value, when valuePaise changes before fbq arrives (the page view's value, as ViewContent's)", () => {
    vi.useFakeTimers();
    const { rerender } = render(<AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />);
    rerender(<AddToCartTracker valuePaise={FULL_AMOUNT_PAISE} />);
    const fbq = vi.fn();
    window.fbq = fbq;
    vi.advanceTimersByTime(1_000);
    expect(sent(fbq)).toHaveLength(1);
    expect((sent(fbq)[0][2] as Record<string, unknown>).value).toBe(LAUNCH_AMOUNT_PAISE / 100);
  });

  it("unmount and mount again in the same tab (a reload, or a trip to /thanks and back) sends nothing more", () => {
    const fbq = vi.fn();
    window.fbq = fbq;
    const first = render(<AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />);
    expect(sent(fbq)).toHaveLength(1);
    first.unmount();
    render(<AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />);
    render(<AddToCartTracker valuePaise={FULL_AMOUNT_PAISE} />);
    expect(sent(fbq)).toHaveLength(1);
  });

  it("a new tab (empty sessionStorage) counts again", () => {
    const fbq = vi.fn();
    window.fbq = fbq;
    render(<AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />).unmount();
    window.sessionStorage.clear(); // what a new tab starts with
    render(<AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />);
    expect(sent(fbq)).toHaveLength(2);
  });

  describe("Strict Mode, which runs the effect twice in development", () => {
    it("pixel present: one send", () => {
      const fbq = vi.fn();
      window.fbq = fbq;
      render(
        <StrictMode>
          <AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />
        </StrictMode>,
      );
      expect(sent(fbq)).toHaveLength(1);
    });

    it("pixel late: still one send, not none and not two", () => {
      vi.useFakeTimers();
      render(
        <StrictMode>
          <AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />
        </StrictMode>,
      );
      const fbq = vi.fn();
      window.fbq = fbq;
      vi.advanceTimersByTime(1_000);
      expect(sent(fbq)).toHaveLength(1);
    });
  });

  describe("storage", () => {
    it("a visit already claimed in this tab sends nothing", () => {
      window.sessionStorage.setItem(KEY, "1");
      const fbq = vi.fn();
      window.fbq = fbq;
      render(<AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />);
      expect(fbq).not.toHaveBeenCalled();
    });

    it("storage the browser refuses to hand over (the getter throws): no send, no exception", () => {
      vi.spyOn(window, "sessionStorage", "get").mockImplementation(() => {
        throw new DOMException("The operation is insecure.", "SecurityError");
      });
      const fbq = vi.fn();
      window.fbq = fbq;
      expect(() => render(<AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />)).not.toThrow();
      expect(fbq).not.toHaveBeenCalled();
    });

    it("a read that throws: no send, no exception", () => {
      vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
        throw new DOMException("The operation is insecure.", "SecurityError");
      });
      const fbq = vi.fn();
      window.fbq = fbq;
      expect(() => render(<AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />)).not.toThrow();
      expect(fbq).not.toHaveBeenCalled();
    });

    it("a write that throws (quota, a private mode that refuses it): no send, no exception, and never a second try", () => {
      vi.useFakeTimers();
      const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new DOMException("The quota has been exceeded.", "QuotaExceededError");
      });
      const fbq = vi.fn();
      window.fbq = fbq;
      expect(() => render(<AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />)).not.toThrow();
      act(() => {
        vi.advanceTimersByTime(30_000);
      });
      expect(fbq).not.toHaveBeenCalled();
      expect(setItem).toHaveBeenCalledTimes(1);
    });

    it("a refusal that comes after the pixel arrives late is still no send, no exception", () => {
      vi.useFakeTimers();
      vi.spyOn(window, "sessionStorage", "get").mockImplementation(() => {
        throw new DOMException("The operation is insecure.", "SecurityError");
      });
      render(<AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />);
      const fbq = vi.fn();
      window.fbq = fbq;
      expect(() => vi.advanceTimersByTime(1_000)).not.toThrow();
      expect(fbq).not.toHaveBeenCalled();
    });
  });

  /* The claim must sit inside the fbq callback. A claim made at mount would use the visit up for a page left before the
     pixel was ready, and a send made at mount would be dropped on production (the pixel arrives after hydration). Both
     are caught by the timing tests above; the source pins the shape. */
  it("waits for the pixel rather than calling fbTrack straight from mount", () => {
    const src = readFileSync(join(process.cwd(), "src/components/tracking/AddToCartTracker.tsx"), "utf8");
    expect(src).toContain("whenFbqReady");
  });

  it("takes only the offer's headline in paise, with no default", () => {
    expectTypeOf<Parameters<typeof AddToCartTracker>[0]>().toEqualTypeOf<{ valuePaise: number }>();
  });
});
