import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import postcss from "postcss";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PayRecoveryNotice } from "@/features/preorder/components/PayRecoveryNotice";
import { PreorderForm } from "@/features/preorder/components/PreorderForm";
import { readRepoFile } from "./e2e/support/repo";

/**
 * K-272 (D081, round 3 of 12 December): the payment states in the PR #81 demo's look, with the live words. Closed, would not open and
 * provider error are one soft, centred box (`ks-pay-bad`): the first sentence bold on its own line, the rest under it, no icon, still
 * role=alert; the Pay button below stays the retry. "Your payment is still open." is the banner's layout (`ks-pay-open`) with
 * "Continue paying" as the primary button and "Start again" as the ghost one, still the `.kh-alert[role=status]` the pay bar watches. While
 * the order is set up the button keeps its live label and gains the DS spinner, decoration only. Presentation: no word is new.
 */

const startCheckout = vi.hoisted(() => vi.fn());
vi.mock("@/features/preorder/lib/checkout", () => ({ startCheckout }));

const css = postcss.parse(readRepoFile("src/components/sections/store/StoreRedesign/store-redesign.css"));
function declared(selector: string): Record<string, string> {
  const out: Record<string, string> = {};
  css.walkRules((rule) => {
    if (rule.parent?.type !== "root" || rule.selector !== selector) return;
    rule.walkDecls((decl) => {
      out[decl.prop] = decl.value;
    });
  });
  return out;
}

beforeEach(() => {
  sessionStorage.clear();
  startCheckout.mockReset();
  Element.prototype.scrollIntoView = vi.fn() as unknown as typeof Element.prototype.scrollIntoView;
});
afterEach(() => vi.unstubAllGlobals());

const phone = () => screen.getByLabelText("Indian WhatsApp number");
const created = { orderRef: "KH-A2B3-C4D5", razorpayOrderId: "o", keyId: "k", amountPaise: 49_900, addressToken: "t" };

async function pay(user: ReturnType<typeof userEvent.setup>) {
  await user.type(phone(), "9876543210");
  await user.click(screen.getByRole("button", { name: /^Pay / }));
}

describe("the failure box", () => {
  it("closed window: the live words, the first sentence bold on its own line, the rest under it, role alert, no new words", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(created), { status: 200 })));
    startCheckout.mockImplementation(async (options: { onDismiss: () => void }) => {
      options.onDismiss();
      return true;
    });
    const user = userEvent.setup();
    render(<PreorderForm tier="launch" amountLabel="₹499" />);
    await pay(user);
    const box = await screen.findByRole("alert");
    expect(box).toHaveClass("kh-alert", "kh-alert--danger", "ks-pay-bad");
    expect(box.querySelector(".kh-alert__title")!.textContent).toBe("You closed the payment window, and nothing was charged.");
    expect(box.querySelector(".kh-alert__body")!.textContent).toBe("Your details are still here when you want to finish.");
    expect(box.textContent).toBe("You closed the payment window, and nothing was charged.Your details are still here when you want to finish.");
    expect(screen.getByRole("button", { name: /^Pay ₹499/ })).not.toBeDisabled(); // the button stays the retry
  });

  it.each([
    [
      "The payment window would not open, which usually means a blocked script or a shaky connection. Nothing was charged. Try again, or message us on WhatsApp and we will take it from there.",
      "The payment window would not open, which usually means a blocked script or a shaky connection.",
      "Nothing was charged. Try again, or message us on WhatsApp and we will take it from there.",
    ],
    ["We could not reach our payment provider. Nothing was charged. Please try again in a moment.", "We could not reach our payment provider.", "Nothing was charged. Please try again in a moment."],
    ["Pre-order pricing has closed.", "Pre-order pricing has closed.", null],
  ])("%j splits into a bold head and the rest", async (message, head, rest) => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ message }), { status: 409 })));
    const user = userEvent.setup();
    render(<PreorderForm tier="launch" amountLabel="₹499" />);
    await pay(user);
    const box = await screen.findByRole("alert");
    expect(box.querySelector(".kh-alert__title")!.textContent).toBe(head);
    expect(box.querySelector(".kh-alert__body")?.textContent ?? null).toBe(rest);
  });

  it("the box is a soft, centred card with no icon, bold head (the stylesheet)", () => {
    expect(declared(".ks-pay-bad")).toMatchObject({ "text-align": "center", "border-radius": "1.125rem" });
    expect(declared(".ks-pay-bad .kh-alert__icon")).toEqual({ display: "none" });
    expect(declared(".ks-pay-bad .kh-alert__title")["font-weight"]).toBe("700");
  });
});

describe("the busy button", () => {
  it("keeps its live label and gains the DS spinner before it, hidden from assistive technology", async () => {
    let finish: (r: Response) => void = () => {};
    vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>((resolve) => (finish = resolve))));
    startCheckout.mockResolvedValue(true);
    const user = userEvent.setup();
    render(<PreorderForm tier="launch" amountLabel="₹499" />);
    expect(document.querySelector(".kh-spinner")).toBeNull();
    await pay(user);
    const busy = screen.getByRole("button", { name: "Setting up your payment…" });
    expect(busy).toBeDisabled();
    expect(busy.firstElementChild).toHaveClass("kh-spinner-wrap");
    expect(busy.firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(busy.querySelector("svg.kh-spinner")).not.toBeNull();
    expect(busy.textContent).toBe("Setting up your payment…");
    await act(async () => finish(new Response(JSON.stringify(created), { status: 200 })));
    await waitFor(() => expect(startCheckout).toHaveBeenCalled());
  });

  it("adds no looping animation of its own: the stylesheet has no keyframes or animation for it (the spinner is the design system's)", () => {
    const own: string[] = [];
    css.walkAtRules("keyframes", (rule) => {
      if (/spin|pay/.test(rule.params)) own.push(rule.params);
    });
    css.walkDecls(/^animation/, (decl) => {
      if (/ks-pay|spinner/.test((decl.parent as postcss.Rule).selector ?? "")) own.push(decl.prop);
    });
    expect(own).toEqual([]);
  });
});

describe("the payment is still open", () => {
  it("is the status box with the live line bold, Continue paying primary and Start again ghost, same words", async () => {
    const onContinue = vi.fn();
    const onStartAgain = vi.fn();
    const user = userEvent.setup();
    const { container } = render(<PayRecoveryNotice onContinue={onContinue} onStartAgain={onStartAgain} />);
    const box = container.querySelector(".kh-alert")!;
    expect(box).toHaveAttribute("role", "status"); // the pay bar reads `.kh-alert[role="status"]`
    expect(box).toHaveClass("ks-pay-open");
    expect(box.querySelector(".kh-alert__title")!.textContent).toBe("Your payment is still open.");
    const go = screen.getByRole("button", { name: "Continue paying" });
    const again = screen.getByRole("button", { name: "Start again" });
    expect(go).toHaveClass("kh-btn--primary");
    expect(again).toHaveClass("kh-btn--ghost");
    await user.click(go);
    await user.click(again);
    expect(onContinue).toHaveBeenCalledTimes(1);
    expect(onStartAgain).toHaveBeenCalledTimes(1);
    expect(declared(".ks-pay-open")).toMatchObject({ background: "#ffe6d3" });
  });
});
