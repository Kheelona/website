import { StrictMode } from "react";
import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { AddToCartTracker } from "./AddToCartTracker";
import { metaProduct } from "@/lib/ads/meta-product";
import { FULL_AMOUNT_PAISE, LAUNCH_AMOUNT_PAISE } from "@/config/site";

/* D119 (the founder, 2027-01-02): Meta's AddToCart means "a pre-order was started": the parent came by a Pre-order link on
   kheelona.com, or began to fill in the form. Opening the page straight from an advertisement is not a start (D118 counted it).
   Still once per tab visit (D118): the visit is claimed in this tab's sessionStorage ("kh_meta_atc") at the moment of sending,
   so a page left before the Pixel is ready has not used it up, and a browser that refuses storage sends nothing. */

const KEY = "kh_meta_atc";
const OUR_SITE = "https://kheelona.com/";

/** The page this one was opened from, as the browser reports it ("" when it says nothing). */
const arriveFrom = (referrer: string) => {
  Object.defineProperty(document, "referrer", { configurable: true, get: () => referrer });
};

/* Most tests here are about the send itself, so they arrive by a Pre-order link; "what counts" below sets its own. */
beforeEach(() => {
  window.sessionStorage.clear();
  arriveFrom(OUR_SITE);
});

afterEach(() => {
  delete (document as unknown as { referrer?: string }).referrer; // back to the prototype's own getter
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

  it("reports AddToCart for Khelu when the pixel is present: ViewContent's payload, key for key, in rupees, no eventID", () => {
    const fbq = vi.fn();
    window.fbq = fbq;
    render(<AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />);

    expect(fbq).toHaveBeenCalledTimes(1);
    expect(fbq).toHaveBeenCalledWith(
      "track",
      "AddToCart",
      {
        content_name: "Khelu",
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
      content_name: "Khelu",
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

  describe("what counts as starting a pre-order (D119)", () => {
    /** The store page's shape: the checkout form, a control outside any form, and the tracker. */
    const page = (
      <div>
        <form>
          <input aria-label="phone" />
          <input aria-label="name" />
        </form>
        <input aria-label="outside" />
        <AddToCartTracker valuePaise={LAUNCH_AMOUNT_PAISE} />
      </div>
    );
    const pixel = () => {
      const fbq = vi.fn();
      window.fbq = fbq;
      return fbq;
    };
    const type = (view: ReturnType<typeof render>, label: string, value = "9") =>
      fireEvent.input(view.getByLabelText(label), { target: { value } });

    it.each([
      ["the home page", "https://kheelona.com/"],
      ["the product page (only the origin crosses hosts, but a full address reads the same)", "https://kheelona.com/products/khelu"],
      ["the www host", "https://www.kheelona.com/"],
    ])("arriving from our own site counts at once: %s", (_label, referrer) => {
      arriveFrom(referrer);
      const fbq = pixel();
      render(page);
      expect(sent(fbq)).toHaveLength(1);
    });

    it.each([
      ["Facebook", "https://l.facebook.com/"],
      ["Instagram", "https://l.instagram.com/"],
      ["an app that says nothing", ""],
      ["a search", "https://www.google.com/"],
      ["the store itself", "https://store.kheelona.com/thanks"],
      ["a host that only looks like ours", "https://kheelona.com.example.net/"],
      ["a host that only ends like ours", "https://notkheelona.com/"],
      ["something that is not an address", "about:client"],
    ])("opening the page is not a start when the parent came from %s: nothing is sent and the visit is not claimed", (_label, referrer) => {
      vi.useFakeTimers();
      arriveFrom(referrer);
      const fbq = pixel();
      expect(() => render(page)).not.toThrow();
      vi.advanceTimersByTime(30_000);
      expect(fbq).not.toHaveBeenCalled();
      expect(window.sessionStorage.getItem(KEY)).toBeNull();
    });

    it("the first thing typed in the form is a start, once, with the same payload", () => {
      arriveFrom("https://l.facebook.com/");
      const fbq = pixel();
      const view = render(page);
      type(view, "phone");
      type(view, "phone", "98");
      type(view, "name", "A");
      expect(sent(fbq)).toHaveLength(1);
      expect(sent(fbq)[0]).toEqual([
        "track",
        "AddToCart",
        { content_name: "Khelu", ...metaProduct(), value: 4999, currency: "INR" },
        undefined,
      ]);
      expect(window.sessionStorage.getItem(KEY)).toBe("1");
    });

    it("never tells Meta what was typed", () => {
      arriveFrom("");
      const fbq = pixel();
      type(render(page), "phone", "9876543210");
      expect(sent(fbq)).toHaveLength(1);
      expect(JSON.stringify(fbq.mock.calls)).not.toContain("9876543210");
    });

    it("typing outside a form, and tapping or focusing a field without typing, are not a start", () => {
      arriveFrom("");
      const fbq = pixel();
      const view = render(page);
      type(view, "outside");
      fireEvent.click(view.getByLabelText("phone"));
      fireEvent.focus(view.getByLabelText("phone"));
      expect(fbq).not.toHaveBeenCalled();
      type(view, "phone"); // and the form still counts afterwards
      expect(sent(fbq)).toHaveLength(1);
    });

    it("typing after arriving from our own site adds nothing: one start per visit", () => {
      const fbq = pixel();
      type(render(page), "phone");
      expect(sent(fbq)).toHaveLength(1);
    });

    it("an ad visit that later comes back by a Pre-order link in the same tab counts then", () => {
      arriveFrom("https://l.facebook.com/");
      const fbq = pixel();
      render(page).unmount();
      expect(fbq).not.toHaveBeenCalled();
      arriveFrom(OUR_SITE);
      render(page);
      expect(sent(fbq)).toHaveLength(1);
    });

    it("typing before the pixel is ready is kept, and sent once when it arrives", () => {
      vi.useFakeTimers();
      arriveFrom("");
      const view = render(page);
      type(view, "phone");
      type(view, "phone", "98");
      expect(window.sessionStorage.getItem(KEY)).toBeNull();
      const fbq = pixel();
      vi.advanceTimersByTime(1_000);
      expect(sent(fbq)).toHaveLength(1);
    });

    it("a page that is gone listens no more, and a send still waiting for the pixel goes with it", () => {
      vi.useFakeTimers();
      arriveFrom("");
      const view = render(page);
      type(view, "phone");
      view.unmount();
      const fbq = pixel();
      vi.advanceTimersByTime(5_000);
      const other = render(
        <form>
          <input aria-label="phone" />
        </form>,
      );
      type(other, "phone");
      expect(fbq).not.toHaveBeenCalled();
    });

    it("Strict Mode's second effect run still gives one send for the first thing typed", () => {
      arriveFrom("");
      const fbq = pixel();
      const view = render(<StrictMode>{page}</StrictMode>);
      expect(fbq).not.toHaveBeenCalled();
      type(view, "phone");
      type(view, "phone", "98");
      expect(sent(fbq)).toHaveLength(1);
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
