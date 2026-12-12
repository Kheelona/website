import {
  LAUNCH_PRICE,
  LAUNCH_AMOUNT_PAISE,
  SHIP_DATE_TEXT,
  STORE_URL,
  LEGAL_ENTITY,
  GSTIN,
  REGISTERED_ADDRESS_LINE,
  SUPPORT_WHATSAPP_DISPLAY,
  SUPPORT_WHATSAPP_HREF,
  CONTACT_EMAIL,
  KHEELONA_PLUS_SHORT,
  formatInr,
} from "@/config/site";
import type { Email } from "./send";
import type { PreorderRow } from "@/lib/store/db";
import { deliveryLine } from "@/lib/offer/delivery-line";
import { DELIVERY_TEXT } from "@/content/en-IN/delivery";

/** The two emails the store sends (§8.25-i).
 *
 *  In the repo, as plain functions, not in a vendor's template editor. Three
 *  reasons, all of which have bitten this project before: the voice lint has to
 *  be able to read them, the price constants have to be the same ones the site
 *  renders, and a change to what we promise a parent has to arrive through a
 *  reviewable diff rather than someone's browser tab.
 *
 *  HTML is deliberately dull. Email clients in India are Gmail, Outlook and the
 *  Apple client, and the way to look correct in all three is tables-free inline
 *  styles, one column, real text, and no images that must load. A parent
 *  checking their inbox on a bus should get a readable receipt, not a layout. */

const INK = "#2b2118";
const MUTED = "#6b5d50";
const RULE = "#e8ded2";

function layout(bodyHtml: string): string {
  return `<div style="margin:0;padding:24px 16px;background:#faf6f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${INK};line-height:1.6">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid ${RULE};border-radius:14px;padding:28px">
    ${bodyHtml}
    <hr style="border:none;border-top:1px solid ${RULE};margin:28px 0 16px">
    <p style="margin:0;font-size:13px;color:${MUTED}">
      ${LEGAL_ENTITY}<br>
      ${REGISTERED_ADDRESS_LINE}<br>
      GSTIN ${GSTIN}
    </p>
    <p style="margin:12px 0 0;font-size:13px;color:${MUTED}">
      Questions? WhatsApp or call <a href="${SUPPORT_WHATSAPP_HREF}" style="color:${INK}">${SUPPORT_WHATSAPP_DISPLAY}</a>,
      or write to <a href="mailto:${CONTACT_EMAIL}" style="color:${INK}">${CONTACT_EMAIL}</a>.
    </p>
  </div>
</div>`;
}

function p(text: string): string {
  return `<p style="margin:0 0 14px;font-size:16px">${text}</p>`;
}

/** Anything a customer typed, on its way into HTML.
 *
 *  Four values in these two emails come from a form: the parent's name, the
 *  child's age (free text since 2026-08-23, so no longer one of six known
 *  strings), the delivery address, and the UTM blob the browser sent. The
 *  audience is that one parent plus us, so this is not much of a scripting
 *  worry. It is a correctness one, and it is the kind that only shows up on a
 *  real customer: a bare `&` in "Sneha & Raj" is invalid HTML that some clients
 *  mangle, and one stray `<` in any of these swallows the rest of the receipt.
 *  Escaped once at the boundary rather than trusting the next edit to remember.
 *  The plain-text half of each email is left exactly as typed, which is what
 *  plain text is for. */
function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** The name to greet someone by.
 *
 *  People type their own name in lower case constantly, and the first real
 *  receipt this store ever sent opened with "Thank you, shweta." Capitalising
 *  the first letter fixes that; the REST of the name is left exactly as typed,
 *  because title-casing is where this kind of helper starts mangling
 *  d'Souza, van der Berg and every name that is not a English first name. */
function greetingName(fullName: string): string {
  const first = fullName.trim().split(/\s+/)[0] ?? "";
  return first.charAt(0).toUpperCase() + first.slice(1);
}

/** Phone first (D077): a paid order may not have a name yet (it is asked after paying), so the greeting has a nameless
 *  form rather than "Thank you, ." */
function thanks(firstName: string): string {
  return firstName ? `Thank you, ${firstName}.` : "Thank you.";
}

export type AckInput = {
  order: Pick<PreorderRow, "order_ref" | "parent_name" | "amount_paise" | "address" | "tier" | "created_at">;
  /** Present when the order still has no delivery address. */
  addressUrl?: string;
};

/** The acknowledgement a parent gets the moment their payment clears.
 *
 *  It answers, in this order, the four questions a person actually has after
 *  paying a stranger on the internet: did it work, what did I just pay for,
 *  what do I owe and when, and how do I undo this. The refund promise is in the
 *  email and not only on a policy page, because the email is the thing they
 *  still have in six weeks. */
export function preorderAckEmail(input: AckInput): Email {
  const { order } = input;
  const paid = formatInr(order.amount_paise);
  const firstName = greetingName(order.parent_name);
  const needsAddress = !order.address;
  /* Branched on the ROW's tier, never on the store's current mode (§8.26): a
     full-payment order owes nothing and must never be promised a balance link,
     while a token order's email stays byte-for-byte what it always was. */
  const paidInFull = order.tier === "full";
  /* The balance is what the ₹4,999 price still needs AFTER this order's own
     token, derived from the row: ₹499 orders keep reading ₹4,500 to the byte,
     and a ₹99 event token honestly reads ₹4,900 rather than parroting the
     public figure (2026-08-23, the Ideabaaz page). */
  const balanceDue = formatInr(Math.max(0, LAUNCH_AMOUNT_PAISE - order.amount_paise));
  /* The delivery row is the /thanks card's, by the ROW's created_at (F12, D054 item 1; D023): an order made before
     10 October 2026 (IST) keeps the date it was sold with, every later one reads the mid-November line. */
  const delivery = deliveryLine(order.created_at, {
    early: { term: "Ships from", value: SHIP_DATE_TEXT },
    current: { term: "Delivery", value: DELIVERY_TEXT },
  });

  const addressBlock = needsAddress
    ? p(
        `<strong>One thing left.</strong> We do not have your delivery address yet. ` +
          `<a href="${input.addressUrl}" style="color:${INK}"><strong>Add it here</strong></a>, ` +
          `and it takes under a minute.`,
      )
    : p(
        `We have your delivery address. You can change it any time before dispatch, just tell us.`,
      );

  const html = layout(
    `<p style="margin:0 0 6px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#b54a0d;font-weight:700">Pre-order confirmed</p>
     <h1 style="margin:0 0 18px;font-size:26px;line-height:1.2">Your Khelu is reserved.</h1>
     ${p(`${thanks(esc(firstName))} We have your ${paid}, and your place in the queue is held from the moment you paid.`)}
     <div style="border:1px solid ${RULE};border-radius:12px;padding:16px;margin:0 0 18px">
       <p style="margin:0 0 8px;font-size:15px"><strong>Order number</strong> ${order.order_ref}</p>
       <p style="margin:0 0 8px;font-size:15px"><strong>Paid today</strong> ${paid}</p>
       <p style="margin:0 0 8px;font-size:15px"><strong>Due before delivery</strong> ${paidInFull ? "Nothing. You have paid in full" : `${balanceDue}, of the ${LAUNCH_PRICE} price (incl. GST)`}</p>
       <p style="margin:0;font-size:15px"><strong>${delivery.term}</strong> ${delivery.value}</p>
     </div>
     ${addressBlock}
     ${
       paidInFull
         ? p(
             `That was the whole price. There is nothing more to pay and no link to wait for, nothing is charged automatically, and we do not keep your card.`,
           )
         : p(
             `When your Khelu is ready to leave for you, we send a payment link for the ${balanceDue} balance on WhatsApp and by email. Nothing is charged automatically, and we do not keep your card.`,
           )
     }
     ${p(`Changed your mind? Message us any time before your Khelu is dispatched and we refund the ${paid} in full. No fee, and no reason needed.`)}
     ${p(`<span style="color:${MUTED}">${KHEELONA_PLUS_SHORT}</span>`)}`,
  );

  const text = [
    "Your Khelu is reserved.",
    "",
    `${thanks(firstName)} We have your ${paid}, and your place in the queue is held from the moment you paid.`,
    "",
    `Order number: ${order.order_ref}`,
    `Paid today: ${paid}`,
    paidInFull
      ? "Due before delivery: Nothing. You have paid in full."
      : `Due before delivery: ${balanceDue}, of the ${LAUNCH_PRICE} price (incl. GST)`,
    `${delivery.term}: ${delivery.value}`,
    "",
    needsAddress
      ? `One thing left: we do not have your delivery address yet. Add it here: ${input.addressUrl}`
      : "We have your delivery address. You can change it any time before dispatch.",
    "",
    paidInFull
      ? "That was the whole price. There is nothing more to pay and no link to wait for, and nothing is charged automatically."
      : `When your Khelu is ready to leave for you, we send a payment link for the ${balanceDue} balance on WhatsApp and by email. Nothing is charged automatically.`,
    "",
    `Changed your mind? Message us any time before your Khelu is dispatched and we refund the ${paid} in full.`,
    "",
    `${LEGAL_ENTITY}, ${REGISTERED_ADDRESS_LINE}. GSTIN ${GSTIN}.`,
    `WhatsApp or call ${SUPPORT_WHATSAPP_DISPLAY}, or write to ${CONTACT_EMAIL}.`,
  ].join("\n");

  return {
    to: "",
    subject: `Your Khelu is reserved (${order.order_ref})`,
    html,
    text,
    replyTo: CONTACT_EMAIL ?? undefined,
  };
}

/** The internal alert. Written for a phone lock screen: everything needed to
 *  know whether to act is in the subject line. */
export function internalAlertEmail(order: PreorderRow): Email {
  /* Phone first (D077): at the moment of payment the name, the child's age and sometimes the email are not asked yet
     (they come after paying, on /thanks), so the alert says so instead of printing blanks, and names the order by its
     WhatsApp number. */
  const later = "not given yet";
  const who = order.parent_name || order.phone;
  const rows: [string, string][] = [
    ["Order", order.order_ref],
    ["Tier", order.tier],
    ["Paid", formatInr(order.amount_paise)],
    ["Parent", order.parent_name || later],
    ["WhatsApp", order.phone],
    ["Email", order.email || later],
    ["Child's age", order.child_age || later],
    [
      "Address",
      order.address
        ? `${order.address.line1}, ${order.address.line2}, ${order.address.city}, ${order.address.state} ${order.address.pincode}`
        : "NOT GIVEN YET",
    ],
    ["Source", order.utm ? JSON.stringify(order.utm) : "direct"],
  ];

  const html = layout(
    `<h1 style="margin:0 0 18px;font-size:22px">New pre-order: ${esc(who)}</h1>
     ${rows
       .map(
         ([k, v]) =>
           `<p style="margin:0 0 6px;font-size:15px"><strong>${k}:</strong> ${esc(v)}</p>`,
       )
       .join("")}
     <p style="margin:18px 0 0;font-size:14px;color:${MUTED}">Store: ${STORE_URL}</p>`,
  );

  return {
    to: "",
    subject: `New pre-order ${order.order_ref}: ${who}, ${formatInr(order.amount_paise)}`,
    html,
    text: rows.map(([k, v]) => `${k}: ${v}`).join("\n"),
  };
}
