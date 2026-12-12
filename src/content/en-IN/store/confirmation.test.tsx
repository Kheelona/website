import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ICON_PATHS, type IconName } from "@/assets/icons.generated";
import { MARKETING_ORIGIN, STORE_ORIGIN } from "@/config/env";
import { SHIP_DATE_TEXT } from "@/config/site";
import { fillSlots, fillSteps } from "@/components/sections/store/ConfirmationHead/slot-text";
import { toPlainText } from "@/lib/content/plain-text";
import { signAddressToken } from "@/lib/store/signing";
import { formatThanksSession } from "@/lib/store/thanks-session";
import { fakeClient, fakeEnv } from "../../../../test/helpers/fake-supabase";
import { K272_STORE } from "../../../../test/e2e/support/deviations";
import { withoutDetailsStep } from "../../../../test/support/thanks-details";
import { withDeliveryDate, withStoreName } from "../../../../test/e2e/support/mockup-text";
import { readRepoFile, tagText } from "../../../../test/e2e/support/repo";
import { withSellerFacts } from "../../../../test/e2e/support/seller-facts";
import { readNameAsBuilt, skeleton, words } from "../../../../test/support/mockup-compare";
import { DELIVERY_TEXT } from "../delivery";
import { navigation } from "../navigation";
import { DEFAULT_OG } from "../organization";
import { RETURN_DAYS } from "../policies";
import { seller } from "../seller";
import { addressForm } from "./address-form";
import { confirmation } from "./confirmation";
import { storeNotFound } from "./event-page";
import { storePage } from "./store-page";

/* The /thanks words (task 5.16; structure §5 row store-confirmation.html; wiki/site/pages/store-confirmation.md). The
 * paid state of a token order is the approved mockup (mockup/store-confirmation.html, D046): every word of its five
 * folds equals the module's, with the mockup's sample values in the slots (its two placeholders are sample data: the
 * real page prints the order row's number and email). The other states are the live page's words, as the copy page
 * says ("as live"): each sentence is checked against the page at the freeze tag. Shared facts are read, never retyped:
 * the help lines from seller.ts, the return window from policies.ts, the delivery lines from delivery.ts and config. */

const mockup = new DOMParser().parseFromString(readRepoFile("mockup/store-confirmation.html"), "text/html");
/* The mockup keeps Gate A's "Kheelu"; /thanks prints "Khelu" (V71, D070 / C1). */
readNameAsBuilt(mockup);
const main = mockup.querySelector("main")!;
const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
const fold = (labelledBy: string) => {
  const el = main.querySelector(`[aria-labelledby="${labelledBy}"]`);
  if (!el) throw new Error(`mockup/store-confirmation.html has no fold labelled by #${labelledBy}`);
  return el;
};
const text = (root: Element, selector: string, index = 0) => {
  const el = root.querySelectorAll(selector)[index];
  if (!el) throw new Error(`no ${selector} (#${index}) in the fold`);
  return norm(el.textContent);
};
/** A mockup icon (inlined SVG) as its DS name, read from its path data. */
function iconOf(svg: Element | null): IconName | undefined {
  const d = svg?.querySelector("path")?.getAttribute("d");
  return d ? (Object.keys(ICON_PATHS) as IconName[]).find((name) => ICON_PATHS[name] === d) : undefined;
}
/** The mockup's sample values: its two placeholders and the token order's amounts. */
const SAMPLE = {
  email: text(fold("thanks-title"), ".mk-placeholder"),
  orderRef: text(fold("order-title"), ".mk-placeholder"),
  amount: "₹499",
  balance: "₹4,500",
  price: "₹4,999",
};
/** The live page at the freeze tag, white space collapsed: where the other states' words come from. It says "Kheelu", as
 *  the mockup does; /thanks prints "Khelu" (V71, D070 / C1), so it is read as the build's name. */
const live = withStoreName(norm(tagText("src/app/store/thanks/page.tsx")));

describe("/thanks meta", () => {
  it("is the copy page's title and description, with the site's default share card", () => {
    const meta = JSON.parse(/^<!--page (\{.*\}) -->/.exec(readRepoFile("mockup/pages/store-confirmation.html"))![1]) as {
      title: string;
      description: string;
    };
    expect(confirmation.meta.title).toBe(withStoreName(meta.title));
    expect(confirmation.meta.description).toBe(withStoreName(meta.description));
    expect(confirmation.meta.og).toBe(DEFAULT_OG);
  });

  /* CMO review C m5 (task 7.1c): the tab said "reserved" on every state, so a parent whose payment failed could read it.
     The copy page gives a title per state (store-confirmation.md, At a glance): "reserved" only once the payment is
     confirmed. */
  it("names the tab per state: the paid state's title is the mockup's, every other state's the copy page's", () => {
    const glance = readRepoFile("wiki/site/pages/store-confirmation.md");
    const row = (label: RegExp) => {
      const m = new RegExp(`^\\|\\s*${label.source} \\((\\d+) characters\\)[^|]*\\|\\s*(.+?)\\s*\\|\\s*$`, "m").exec(glance);
      if (!m) throw new Error(`store-confirmation.md has no "${label.source}" row`);
      expect(m[2].length, label.source).toBe(Number(m[1]));
      return withStoreName(m[2]);
    };
    expect(confirmation.titles.paid).toBe(row(/Title, paid state/));
    expect(confirmation.titles.paid).toBe(confirmation.meta.title);
    expect(confirmation.titles.other).toBe(row(/Title, every other state/));
    expect(confirmation.titles.other).toBe("Your Khelu pre-order · Kheelona");
    expect(confirmation.titles.other).not.toMatch(/reserved/i);
  });
});

describe("fold 1, the paid head", () => {
  const head = fold("thanks-title");

  it("says it worked, with the mockup's icon, eyebrow and h1", () => {
    expect(confirmation.head.paid.icon).toBe(iconOf(head.querySelector(".kh-eyebrow svg")));
    expect(confirmation.head.paid.eyebrow).toBe(text(head, ".kh-eyebrow"));
    expect(confirmation.head.paid.heading).toBe(text(head, "h1"));
  });

  it("puts the amount paid and the email in the lede's two slots", () => {
    expect(fillSlots(confirmation.head.paid.lede, SAMPLE)).toBe(text(head, ".mk-thanks__lede"));
  });
});

describe("fold 2, the order card", () => {
  const card = fold("order-title");
  /* The frozen mockup (D046) keeps the old delivery line; the build prints D068's (deviations.md V69). */
  const rows = Array.from(card.querySelectorAll("dl > div")).map((row) => [norm(row.querySelector("dt")?.textContent), withDeliveryDate(norm(row.querySelector("dd")?.textContent))]);

  it("has the mockup's heading and four rows, the balance and the price in their slots", () => {
    const { order } = confirmation;
    expect(order.heading).toBe(text(card, "h2"));
    expect([
      [order.number, SAMPLE.orderRef],
      [order.paid, SAMPLE.amount],
      [order.due.term, fillSlots(order.due.balance, SAMPLE)],
      [order.delivery.current.term, order.delivery.current.value],
    ]).toEqual(rows);
  });

  it("reads the delivery lines from their one source: D023 for new orders, the date sold before 10 October (N9)", () => {
    expect(confirmation.order.delivery.current.value).toBe(DELIVERY_TEXT);
    expect(confirmation.order.delivery.early).toEqual({ term: "Ships from", value: SHIP_DATE_TEXT });
    expect(live).toContain('<Row label="Ships from" value={SHIP_DATE_TEXT} />');
  });

  it("tells a full-payment order it owes nothing, in the live words", () => {
    expect(live).toContain(`value="${confirmation.order.due.nothing}"`);
  });
});

describe("fold 3, the address step", () => {
  const step = fold("address-title");

  it("asks where it should go, as the mockup", () => {
    expect(confirmation.address.empty.heading).toBe(text(step, "h2"));
    expect(confirmation.address.empty.intro).toBe(text(step, ".mk-thanks__intro"));
  });

  it("labels the form, its state list, its button and its reassurance as the mockup", () => {
    const labels = Array.from(step.querySelectorAll("label")).map((l) => [l.getAttribute("for"), norm(l.textContent)]);
    /* Phone first (D077, founder, 2026-12-02): the name, the child's age and (when missing) the email are asked above
       the address; they are not in the mockup, which predates the decision. The address labels stay the mockup's. */
    const { parentName, childAge, email, ...address } = addressForm.labels;
    expect([parentName, childAge, email]).toEqual(["Your name", "Your child’s age", "Email"]);
    expect(Object.entries(address)).toEqual(labels);
    expect(addressForm.statePlaceholder).toBe(norm(step.querySelector('option[value=""]')?.textContent));
    /* D081 (deviations V74): the button reads "Save and finish" (the founder's word); the mockup's is the old one. */
    expect(text(step, 'button[type="submit"]')).toBe(K272_STORE.thanksFold3.save.mockup);
    expect(addressForm.save).toBe(K272_STORE.thanksFold3.save.build);
    /* Round 3 (V74): the lead's words are the demo's with our call-back line; the mockup's trailing line is what it was. */
    expect(text(step, "form > p")).toBe(K272_STORE.thanksFold3.reassurance.mockup);
    expect(addressForm.reassurance).toBe(K272_STORE.thanksFold3.reassurance.build);
  });

  it("keeps the live page's saved state and the form's own live words", () => {
    expect(live).toContain(`"${confirmation.address.saved.heading}"`);
    expect(live).toContain(`"${confirmation.address.saved.intro}"`);
    const form = norm(tagText("src/features/preorder/components/AddressForm.tsx"));
    const { saved } = addressForm;
    expect(form).toContain(`${saved.title} </p>`);
    expect(form).toContain(`${saved.before}{" "}`.replace(": {", ":{"));
    expect(form).toContain(`> ${saved.link} </a>{" "} ${saved.after.trim()}`);
    expect(form).toContain(`> ${saved.change} </button>`);
    expect(form).toContain(`"${addressForm.saving}"`);
  });
});

describe("fold 4, what happens next", () => {
  const next = fold("next-title");

  it("lists the mockup's three steps for a token order, the balance in step 2's slot", () => {
    expect(confirmation.next.heading.title).toBe(text(next, "h2"));
    const steps = Array.from(next.querySelectorAll("li")).map((li) => ({
      tone: /kh-tone-(\w+)/.exec(li.className)?.[1],
      title: norm(li.querySelector("h3")?.textContent),
      body: norm(li.querySelector("p")?.textContent),
    }));
    expect(fillSteps(confirmation.next.token, SAMPLE)).toEqual(steps);
  });

  it("gives a full-payment order the copy page's step 2, and nothing to fill", () => {
    const [, two] = confirmation.next.full;
    expect(two.title).toBe("Nothing more to pay");
    expect(two.body).toEqual(["You have paid in full, so there is no balance link to wait for."]);
    expect(confirmation.next.full.map((s) => s.title)).toEqual(["Check your email", "Nothing more to pay", "Track your delivery"]);
  });
});

describe("fold 5, help and changing your mind", () => {
  const help = fold("help-title");

  it("has the mockup's heading, help line (the call off, D063 item 2), undo paragraph and refund link words", () => {
    expect(confirmation.help.heading).toBe(text(help, "h2"));
    expect(toPlainText(confirmation.help.contact)).toBe(text(withSellerFacts(help), ".mk-help"));
    expect(confirmation.help.undo).toBe(text(help, "p.kh-body.mk-muted"));
    expect(confirmation.help.refund.label).toBe(text(help, ".kh-btn--ghost"));
    expect(confirmation.help.refund.href).toBe("/refund");
  });

  it("builds the help line on the support line and the return window on the policy, never retyped", () => {
    expect(confirmation.help.contact.startsWith(seller.support.message)).toBe(true);
    expect(confirmation.help.contact).toContain(`(mailto:${seller.support.email})`);
    expect(confirmation.help.undo).toContain(`within ${RETURN_DAYS} days`);
  });
});

describe("the other states, in the live page's words", () => {
  it("confirming: the eyebrow, h1 and lede of a payment not yet confirmed", () => {
    const { created } = confirmation.head;
    expect(live).toContain(`"${created.eyebrow}"`);
    expect(live).toContain(`"${created.heading}"`);
    expect(live).toContain(fillSlots(created.lede, {}));
  });

  it("link needed: the eyebrow, h1, lede, and the help line, WhatsApp since D063 took the call off (D032, D063 item 2)", () => {
    const { linkNeeded } = confirmation.head;
    expect(live).toContain(`> ${linkNeeded.eyebrow} </p>`);
    expect(live).toContain(`> ${linkNeeded.heading} </h1>`);
    expect(live).toContain(fillSlots(linkNeeded.lede, {}));
    expect(confirmation.linkNeededHelp.lead).toBe("Cannot find the email?");
    expect(confirmation.linkNeededHelp.contact).toBe(`${seller.support.message} and a person will pull up your order and add your address for you.`);
    expect(live).toContain("and a person will pull up your order and add your address for you.");
  });

  it("cannot open: the live title and body for a signed link whose order will not load", () => {
    expect(live).toContain(`title="${confirmation.cannotOpen.title}"`);
    expect(live).toContain(`body="${confirmation.cannotOpen.body}"`);
  });

  /* CMO review C m4 (task 7.1c): a parent who has paid and cannot see their order got only a small muted WhatsApp link.
     The copy page gives a secondary WhatsApp button, then the call line (store-confirmation.md, Other states), every word
     an approved one: the store's not-switched-on button, the D032 help line's call, this state's live tail. D063 item 2
     (task Q2.3) took the number off the store: the line under the button offers the email in the call's place. */
  it("cannot open: a WhatsApp button, then the email line, each from its one source (store-confirmation.md, Other states; D063)", () => {
    const { cannotOpen } = confirmation;
    expect(cannotOpen.action).toBe("Message us on WhatsApp");
    expect(cannotOpen.action).toBe(storePage.notConfigured.action);
    expect(toPlainText(cannotOpen.call)).toBe(`Or email ${seller.support.email} with your order number and a person will find it.`);
    expect(cannotOpen.call).toContain(`(mailto:${seller.support.email})`);
    expect(cannotOpen.call).not.toMatch(/tel:|91875 46483/);
    expect(cannotOpen.call.endsWith(storeNotFound.panel.help.tail)).toBe(true);
    const page = readRepoFile("wiki/site/pages/store-confirmation.md");
    const rowLine = page.split("\n").find((l) => l.startsWith("| Signed link, order will not load"))!;
    expect(rowLine).toContain(`**[${cannotOpen.action}]**`);
    /* The approved line, which D063 changes only in the call's place. */
    const approved = `Or [call ${seller.support.phone}] with your order number and a person will find it.`;
    expect(rowLine).toContain(approved);
    expect(toPlainText(cannotOpen.call)).toBe(approved.replace(`[call ${seller.support.phone}]`, `email ${seller.support.email}`));
  });

  it("names the paid and confirming states with an icon each (check-circle as the mockup, a clock while confirming)", () => {
    expect(confirmation.head.created.icon).toBe("clock");
    expect(confirmation.head.linkNeeded.icon).toBe("envelope-simple");
  });
});

/* ── The page: src/app/store/thanks/page.tsx renders these words (task 5.16) ─────────────────────────────────────────
 * The route, as the frozen page test drives it (a signed cookie, a stand-in for the order query), rendered whole:
 * the paid state equals the mockup's main fold for fold, every value from the order row, and the states the mockup
 * does not show keep their order data inside the PostHog privacy container (ADR-013; the rendered contract itself is
 * test/guards/checkout-jsx-contract.test.tsx's). */

let results: Record<string, { data?: unknown }> = {};
let cookieValue: string | undefined;
vi.mock("@/lib/store/db", () => ({ db: () => fakeClient(results) }));
vi.mock("@/lib/store/env", () => ({ storeEnv: () => fakeEnv }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (name: string) => (cookieValue ? { name, value: cookieValue } : undefined) }),
}));

const REF = "KH-A2B3-C4D5";
const AFTER_CUTOFF = "2026-10-12T10:23:45.123456+00:00";
const liveSession = () => formatThanksSession(REF, signAddressToken(fakeEnv.signingSecret, REF, Date.now() + 3_600_000))!;
function order(over: Record<string, unknown> = {}) {
  results["preorders.select"] = {
    data: {
      order_ref: REF,
      tier: "launch",
      amount_paise: 49_900,
      status: "paid",
      email: "parent@example.com",
      parent_name: "Priya Menon",
      child_age: "4",
      address: null,
      created_at: AFTER_CUTOFF,
      ...over,
    },
  };
}
async function page() {
  const { default: ThanksPage } = await import("@/app/store/thanks/page");
  return render(await ThanksPage());
}
/** The mockup's main as this build prints it on the store: placeholders and value markers are sample data, the fields'
 *  ids the DS Field's own, the refund page the marketing site's, and the help line without the call (D063 item 2; task
 *  Q2.3; seller-facts.ts). */
function mockupMain(): Element {
  const copy = withSellerFacts(main.firstElementChild!);
  copy.querySelectorAll("input[id], select[id]").forEach((field) => field.removeAttribute("id"));
  copy.querySelector('a[href="refund.html"]')!.setAttribute("href", `${MARKETING_ORIGIN}/refund`);
  return copy;
}
const SKELETON = { unwrap: "[data-src], .mk-placeholder" };

/** The mockup's main as the redesigned page may differ from it (D081, deviations V74): the details step prints ONE lead under
 *  its heading (the form's reassurance), so the mockup's intro line and its trailing reassurance both go, and its button
 *  reads "Save and finish". Nothing else of the mockup is touched, and no money string. */
function approvedMain(): Element {
  const copy = mockupMain();
  /* Round 3 (V74): the green banner replaces the mockup's head (its eyebrow, h1 and lede), and the details step's heading is the
     page's h1, "Where should we send it?"; both are compared on their own below, and the order card keeps its place. */
  copy.querySelector('section[aria-labelledby="thanks-title"]')?.remove();
  copy.querySelector("section#address > h2")?.remove();
  copy.querySelector(".mk-thanks__intro")?.remove();
  copy.querySelector("section#address form > p:last-child")?.remove();
  const button = copy.querySelector('section#address button[type="submit"]')!;
  expect(norm(button.textContent)).toBe(K272_STORE.thanksFold3.save.mockup);
  (button.querySelector("span") ?? button).textContent = K272_STORE.thanksFold3.save.build;
  return copy;
}
/** The built column with only the redesign's wrapping taken away (V74): the step bar, the card around the head and the
 *  details, the banner's wrapper and its "Order number · phone" line, the form's own lead (the mockup's reassurance moved
 *  up), and the order card put back where the mockup has it, between the head and the details. */
function asMockupLayout(column: Element): Element {
  const built = column.cloneNode(true) as Element;
  built.querySelector("ol.ks-rd-steps")!.remove();
  built.querySelector("aside.ks-rd-prod")!.remove(); // the product card beside the card from 900 px (round 3): not in the mockup
  built.querySelector(".ks-rd-paid")!.remove();
  built.querySelector("section#address > h1")!.remove();
  for (const wrapper of Array.from(built.querySelectorAll(".ks-rd-co"))) wrapper.replaceWith(...Array.from(wrapper.childNodes));
  const card = built.querySelector("section.ks-order")!;
  built.querySelector("section#address")!.before(card);
  return built;
}
const bubble = (container: HTMLElement) => container.querySelector<HTMLAnchorElement>("a.ks-wa");

describe("/thanks, the page", () => {
  beforeEach(() => {
    results = {};
    cookieValue = liveSession();
  });
  afterEach(() => cleanup());

  it("paid, token, no address: the column equals the mockup's main, the order's values where its samples are", async () => {
    order({ order_ref: SAMPLE.orderRef, email: SAMPLE.email });
    const { container } = await page();
    const column = container.querySelector(".ph-no-capture.ph-mask")!;
    expect(column.className).toBe("ph-no-capture ph-mask kh-section ks-thanks");
    /* D077, D081: the details fields above the address (and the age buttons, the row, the arrow) are not in the mockup (see
       "labels the form" above); the rest of the column is compared as it always was. */
    const built = withoutDetailsStep(asMockupLayout(column));
    built.querySelectorAll("input[id], select[id]").forEach((field) => field.removeAttribute("id"));
    expect(skeleton(built, SKELETON)).toBe(skeleton(approvedMain(), SKELETON));
    expect(words(built, { skip: "option" })).toBe(withDeliveryDate(words(approvedMain(), { skip: "option" })));
  });

  it("renders the /thanks WhatsApp bubble outside the column, carrying ph-no-capture (D050)", async () => {
    order();
    const { container } = await page();
    const link = bubble(container)!;
    expect(link.className).toBe("kh-iconbtn kh-iconbtn--l ks-wa ph-no-capture");
    expect(link.getAttribute("href")).toBe(`${seller.support.whatsapp}?text=${encodeURIComponent(seller.chat.texts.thanks)}`);
    expect(link.closest(".ph-mask")).toBeNull();
  });

  it("prints the order's own amounts: a ₹99 event token owes ₹4,900, in the card and in step 2", async () => {
    order({ tier: "ideabaaz-99", amount_paise: 9_900 });
    await page();
    expect(screen.getByText("₹4,900, of the ₹4,999 price (incl. GST)")).toBeInTheDocument();
    expect(screen.getByText(/we send a payment link for the ₹4,900 balance/)).toBeInTheDocument();
    // the banner states the amount from the order row (round 3: the demo's "₹99 paid. Your Khelu is reserved.")
    expect(screen.getByText("₹99 paid. Your Khelu is reserved.")).toBeInTheDocument();
  });

  it("a full-payment order owes nothing and has nothing more to pay", async () => {
    order({ tier: "full", amount_paise: 799_900 });
    await page();
    expect(screen.getByText("Nothing. You have paid in full")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Nothing more to pay" })).toBeInTheDocument();
    expect(screen.queryByText(/balance on WhatsApp/)).toBeNull();
  });

  it("keeps an order placed before 10 October on its date, and gives a later one the D023 line (N9, F12)", async () => {
    order({ created_at: "2026-09-20T08:00:00+00:00" });
    let view = await page();
    let rows = within(view.container.querySelector("dl")!).getAllByRole("definition").map((dd) => dd.textContent);
    expect(view.container.querySelectorAll("dt")[3].textContent).toBe("Ships from");
    expect(rows[3]).toBe(SHIP_DATE_TEXT);
    cleanup();
    order();
    view = await page();
    rows = within(view.container.querySelector("dl")!).getAllByRole("definition").map((dd) => dd.textContent);
    expect(view.container.querySelectorAll("dt")[3].textContent).toBe("Delivery");
    expect(rows[3]).toBe(DELIVERY_TEXT);
  });

  it("confirming: its own head, the order card and the address step still shown", async () => {
    order({ status: "created" });
    await page();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Thank you. We are confirming it now.");
    expect(screen.getByRole("region", { name: "Your order" })).toBeInTheDocument();
    // Round 3: the demo's heading in every state (the call-back line stays in the form).
    expect(screen.getByRole("region", { name: "Where should we send it?" })).toBeInTheDocument();
  });

  it("an address on the order, with everything else: the done screen, its summary rows, the live delivery line and the two buttons", async () => {
    order({ address: { line1: "12 Test Road", line2: "", city: "Bengaluru", state: "Karnataka", pincode: "560076" } });
    const { container } = await page();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("All set, Priya.");
    const rows = Array.from(container.querySelectorAll(".ks-rd-sum > div")).map((row) => [row.querySelector("dt")!.textContent, row.querySelector("dd")!.textContent]);
    expect(rows.at(-2)).toEqual(["Delivering to", "12 Test Road, Bengaluru, Karnataka 560076"]);
    expect(rows.at(-1)).toEqual(["When", DELIVERY_TEXT]);
    expect(screen.getByRole("button", { name: "Change details" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to kheelona.com" })).toBeInTheDocument();
    expect(screen.queryByText("We have your address.")).toBeNull();
  });

  it("an unconfirmed order with all its details keeps the live saved-address step: its heading and card", async () => {
    order({ status: "created", address: { line1: "12 Test Road", line2: "", city: "Bengaluru", state: "Karnataka", pincode: "560076" } });
    await page();
    expect(screen.getByRole("region", { name: "Your delivery address" })).toBeInTheDocument();
    expect(screen.getByText("We have your address.")).toBeInTheDocument();
  });

  it("link needed: its head and the help line (WhatsApp, no call: D063 item 2), the bubble, and no order data", async () => {
    cookieValue = undefined;
    order();
    const { container } = await page();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("We need your link again.");
    expect(screen.getByRole("link", { name: "Message us on WhatsApp" })).toHaveAttribute("href", seller.support.whatsapp);
    expect(container.querySelector('a[href^="tel:"]')).toBeNull();
    expect(container.textContent).toContain("Cannot find the email?");
    expect(container.textContent).not.toContain(REF);
    expect(container.querySelector(".ph-mask")).toBeNull();
    expect(bubble(container)).not.toBeNull();
  });

  it("cannot open: the store's not-found panel with the module's words, and the bubble", async () => {
    results["preorders.select"] = { data: null };
    const { container } = await page();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(confirmation.cannotOpen.title);
    expect(container.textContent).toContain(confirmation.cannotOpen.body);
    expect(bubble(container)).not.toBeNull();
  });

  /* CMO review C m4 (task 7.1c; store-confirmation.md, Other states): the reader may have paid, so a secondary WhatsApp
     button (never orange, never a button to buy again), then the line under it, by email since D063 item 2 took the
     number off the store (task Q2.3). The panel sits outside the order's container, so it carries ph-no-capture itself,
     as the bubble and the payments line do: /thanks keeps zero autocapture events (tracking inventory row 18). */
  it("cannot open: a secondary WhatsApp button, then the email line with its mailto: link, all inside ph-no-capture", async () => {
    results["preorders.select"] = { data: null };
    const { container } = await page();
    const panel = container.querySelector("section[aria-labelledby]")!;
    expect(panel.classList.contains("ph-no-capture")).toBe(true);
    const button = within(panel as HTMLElement).getByRole("link", { name: confirmation.cannotOpen.action });
    expect(button).toHaveAttribute("href", seller.support.whatsapp);
    expect(button.className).toMatch(/\bkh-btn--secondary\b/);
    expect(panel.querySelector(".kh-btn--cta, .kh-btn--primary")).toBeNull();
    expect(within(panel as HTMLElement).queryByRole("link", { name: /pre-order/i })).toBeNull();
    const line = panel.querySelector("p.ks-store-closed")!;
    expect(line.textContent).toBe(toPlainText(confirmation.cannotOpen.call));
    expect(within(line as HTMLElement).getByRole("link", { name: seller.support.email })).toHaveAttribute("href", `mailto:${seller.support.email}`);
    expect(panel.querySelector('a[href^="tel:"]')).toBeNull();
    // The old muted line is gone: the button is the WhatsApp option now.
    expect(container.textContent).not.toContain("Message us on WhatsApp with your order number");
    expect(container.textContent).not.toContain(REF);
  });

  /* CMO review C m5 (task 7.1c; store-confirmation.md, At a glance): the tab says "reserved" only once the payment is
     confirmed. Next renders no title of its own on this route (its metadata title is null), so each state's <title>,
     which React hoists into <head>, is the page's only one. */
  const tabTitle = () => Array.from(document.head.querySelectorAll("title")).map((t) => t.textContent);
  it.each([
    ["paid", () => order(), confirmation.titles.paid],
    ["confirming", () => order({ status: "created" }), confirmation.titles.other],
    [
      "link needed",
      () => {
        cookieValue = undefined;
      },
      confirmation.titles.other,
    ],
    [
      "cannot open",
      () => {
        results["preorders.select"] = { data: null };
      },
      confirmation.titles.other,
    ],
  ])("%s: the tab title is the state's own, and the only one", async (_state, arrange, title) => {
    arrange();
    await page();
    expect(tabTitle()).toEqual([title]);
    cleanup();
    expect(tabTitle()).toEqual([]);
  });

  /* Task 4.8 item 2 (wiki/qa/deviations.md V1, extended to /thanks): the store footer the mockup prints the payments line
     in is the store layout's, whose policy links are a frozen contract, so /thanks closes its main with the line, as the
     store page does, in every state (the footer it stands in for shows on every state). It sits outside the order's
     privacy container and carries ph-no-capture itself, as the bubble does, so the page keeps zero autocapture events. */
  const states: Record<string, () => void> = {
    paid: () => order(),
    confirming: () => order({ status: "created" }),
    "link needed": () => {
      cookieValue = undefined;
    },
    "cannot open": () => {
      results["preorders.select"] = { data: null };
    },
  };
  it.each(Object.keys(states))("%s: the payments line is the last line before the bubble, outside the order's container", async (state) => {
    states[state]();
    const { container } = await page();
    const blocks = Array.from(container.querySelector(".ks-rd")!.children);
    expect(blocks.at(-1)!.matches("a.ks-wa")).toBe(true);
    const line = blocks.at(-2)!;
    expect(line.className).toBe("ks-store-payments ph-no-capture");
    expect(line.textContent).toBe(`${confirmation.payments.text} ${confirmation.payments.link.label}${navigation.labels.newTabNote}`);
    expect(line.querySelector("a")!.getAttribute("href")).toBe(`${MARKETING_ORIGIN}${confirmation.payments.link.href}`);
    expect(line.closest(".ph-mask")).toBeNull();
  });

  it("sets its description and share card through pageMeta: no robots (the store layout's noindex stands), the canonical on the store host as the store page's; the title is each state's own", async () => {
    const { metadata } = await import("@/app/store/thanks/page");
    // null, not absent: the store layout's "Pre-order Kheelu" would otherwise print a second <title> beside the state's.
    expect(metadata.title).toBeNull();
    expect(metadata.description).toBe(confirmation.meta.description);
    expect(metadata).not.toHaveProperty("robots");
    expect(metadata.alternates).toEqual({ canonical: `${STORE_ORIGIN}/thanks` });
    expect(metadata.openGraph).toMatchObject({
      title: confirmation.meta.title,
      description: confirmation.meta.description,
      url: `${STORE_ORIGIN}/thanks`,
      images: [{ url: DEFAULT_OG.image, alt: DEFAULT_OG.alt }],
    });
    expect(metadata.twitter).toMatchObject({ card: "summary_large_image", title: confirmation.meta.title, description: confirmation.meta.description });
  });
});
