import type { SlotText } from "@/components/sections/store/ConfirmationHead/slot-text";
import { filmsStrip } from "../films";
import { navigation } from "../navigation";

/**
 * The words of the store redesign (K-272, D081; spec section 5): the product card, the step bar, the phone step's heading, the
 * films, the kheelona.com footer and the /thanks done state. A words-only module (the pieces are server components, but
 * the films island and the phone step's neighbours read from here too). Every string is either live (store or site; the
 * source is named where it is not obvious) or on the founder's word-for-word list (marked NEW), and every amount is a
 * `{price:…}` token the page fills from the offer.
 *
 * The age is written "3+" only (the founder's wording, 10 December 2026; approved-claims AC-2): the eyebrow below is the
 * one place the short form "Ages 3+" appears, and `STORE_AGE_BAND` ("Ages 3 to 7") stays for the event pages.
 */

/** NEW (✍ row 5): the live "Khelu by Kheelona" and the approved short form of the age. */
export const STORE_EYEBROW = "Khelu by Kheelona · Ages 3+";

export const storeRedesign = {
  product: {
    eyebrow: STORE_EYEBROW,
    /** Live (kheelona.com home): the H1, with the last word highlighted. */
    title: { lead: "Bring Khelu ", mark: "home." },
    sticker: "First 500",
    total: "in total",
    /** The split rows (live offer card), in token mode only. */
    split: [
      { label: "Today, refundable", price: "token" },
      { label: "Before delivery", price: "balance" },
    ],
    /** Token mode only (live, kheelona.com home). */
    cap: "{price:headline} for the first 500 units. {price:full} after that.",
    /** Live (kheelona.com home and product; the store's own delivery line first, "Delivery included anywhere in India"). */
    perks: [
      "{delivery}. Pre-orders go out first.",
      "In the box: Khelu, a charger and a quick-start card",
      "Delivery included anywhere in India",
      "6 months of Kheelona+ included. Nothing renews without you.",
      "Made in India",
    ],
  },
  /** NEW (✍ rows 16, 17): the step bar; the middle step reads "Pay" and the amount the order is for. */
  steps: { label: "Checkout steps", phone: "Phone", pay: "Pay", delivery: "Delivery" },
  /** NEW (✍ rows 18, 19). */
  phone: {
    heading: "Pre-order now",
    lead: "That’s all we need to reserve yours. Delivery details come after you pay.",
    /** NEW (✍, round 3 of 12 December; the demo's words, amounts as tokens): the fine print under the pay button. The acceptance
     *  sentence ("By paying you accept the pre-order terms and the refund policy.") follows it, from preorder-form.ts. */
    fine: {
      token: "{price:token} today, refundable until dispatch. {price:headline} in total (incl. GST).",
      full: "{price:full} (incl. GST), paid in full when you order. Until we dispatch your Khelu, all of it is refundable.",
    },
    /** NEW (✍, round 3): the demo's check-mark row under the fine print; three items, no links. */
    checks: ["Full refund until dispatch · 7-day returns", "6-month warranty", "UPI, card or net banking"],
  },
  films: {
    /** Live (kheelona.com product; D057). */
    eyebrow: "Seven films",
    heading: { lead: "Real children, ", mark: "real families." },
    lead: "Press play on any of them.",
    consent: "Shared with each family’s written consent.",
    previous: "Previous film",
    next: "Next film",
    of: filmsStrip.of,
    viewer: {
      label: "Films",
      mute: "Mute",
      soundOn: "Sound on",
      close: "Close films",
      hint: "Swipe up for the next film",
      order: "Pre-order Khelu",
    },
  },
  /** The kheelona.com footer (live, redesign/pages/_shell/footer.html), without "We make AI toys that develop brains." */
  footer: {
    navLabel: "Footer",
    cta: "Pre-order Khelu",
    /* The Khelu column is typed here: navigation.ts still spells it "Kheelu" for the unserved Next pages (V71 renamed the
       live site's). The Read and Help columns and the grievance link are the one source, navigation.ts. */
    columns: [
      {
        label: "Khelu",
        links: [
          { label: "Meet Khelu", href: "/products/khelu" },
          { label: "Safety", href: "/safety" },
          { label: "Setup", href: "/setup" },
        ],
      },
      ...(["read", "help"] as const).map((id) => {
        const column = navigation.footer.columns.find((c) => c.id === id)!;
        return { label: column.title, links: column.links };
      }),
    ],
    word: "kheelona",
  },
  /** /thanks while the details are asked (✍, round 3 of 12 December; the demo's words): the paid banner and the step's heading. */
  paid: {
    head: [{ slot: "amount" }, " paid. Your Khelu is reserved."] as SlotText<"amount">,
    order: "Order",
  },
  details: { heading: "Where should we send it?" },
  /** /thanks, the done state (✍, round 3; the demo's layout with our true facts): "All set, {first name}.", the lede (the
   *  confirmation goes by email only), the summary rows and the two buttons. */
  done: {
    heading: { lead: "All set, ", tail: ".", bare: "All set." },
    lede: ["Khelu is reserved for you. Your confirmation is on its way to ", { slot: "email" }, "."] as SlotText<"email">,
    rows: {
      order: "Order",
      paid: "Paid today",
      paidNote: "refundable until dispatch",
      balance: "Before delivery",
      balanceNote: "by a payment link on WhatsApp and by email",
      address: "Delivering to",
      when: "When",
    },
  },
} as const;
