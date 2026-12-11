import type { SlotText } from "@/components/sections/store/ConfirmationHead/slot-text";
import { filmsStrip } from "../films";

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
    columns: [
      {
        label: "Khelu",
        links: [
          { label: "Meet Khelu", href: "/products/khelu" },
          { label: "Safety", href: "/safety" },
          { label: "Setup", href: "/setup" },
        ],
      },
      {
        label: "Read",
        links: [
          { label: "Stories", href: "/stories" },
          { label: "Choosing an AI toy", href: "/ai-toys-for-kids-in-india" },
          { label: "Team", href: "/team" },
        ],
      },
      {
        label: "Help",
        links: [
          { label: "Contact", href: "/contact" },
          { label: "Shipping", href: "/shipping" },
          { label: "Refunds", href: "/refund" },
          { label: "Terms", href: "/terms" },
          { label: "Privacy", href: "/privacy" },
        ],
      },
    ],
    legal: "© 2026 Kheelona Robotics Private Limited · Made in India",
    address: "5th Floor, No 51 (Old Site No 1), Kokarya Business Synergy Center, 5th Main, 5th Block Jayanagar, Bengaluru 560041, Karnataka, India",
    reach: { whatsapp: "WhatsApp", email: "hello@kheelona.com", grievance: { label: "Grievance officer", href: "/contact#grievance" } },
    word: "kheelona",
  },
  /** /thanks, the done state: NEW (✍ row 64), "All set, {first name}."; the lede is live (rows 51 and 65); the address row's
   *  term is the live address step's heading. */
  done: {
    heading: { lead: "All set, ", tail: ".", bare: "All set." },
    lede: ["Your Khelu is reserved. Your confirmation is on its way to ", { slot: "email" }, "."] as SlotText<"email">,
    addressRow: "Your delivery address",
  },
} as const;
