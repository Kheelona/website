"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { clsx } from "clsx";
import { Alert } from "@/components/ui/Alert/Alert";
import { Field } from "@/components/ui/Field/Field";
import { checkoutPrices, checkoutWords } from "@/components/sections/store/StoreDetails/checkout-words";
import type { PreorderFormCopy } from "@/components/sections/store/StoreDetails/store-details.types";
import { BALANCE_PRICE } from "@/config/site";
import { MARKETING_ORIGIN } from "@/config/env";
import { preorderFormCopy } from "@/content/en-IN/store/preorder-form";
import {
  validatePhoneStart,
  normalisePhone,
  hasErrors,
  type PhoneStartInput,
  type FieldErrors,
} from "../lib/validate";
import { startCheckout } from "../lib/checkout";
import { preorderAnalytics } from "../lib/analytics";
import { phDistinctId } from "@/lib/posthog";
import { CAMPAIGN_KEYS } from "@/lib/campaign";
import { track } from "@/lib/tracking/track";
import { watchPaymentWindow, type PaymentWindowWatch } from "@/lib/tracking/payment-window";
import { clearFormDraft, useFormDraft } from "./form-draft";
import {
  clearPending,
  confirmThenGoToThanks,
  savePending,
  usePendingPayment,
} from "./pending-payment";
import { PayRecoveryNotice } from "./PayRecoveryNotice";
import { payReturnUrl, prefersRedirectCheckout } from "./redirect-checkout";

/** The pre-order form (§8.25-s).
 *
 *  PHONE FIRST SINCE D077 (founder, 2026-12-02), AS DECIDED ON 12 DECEMBER (D081, round 3): one field, the WhatsApp number,
 *  and the pay button. There is NO tick: the parent accepts the pre-order terms and the refund policy by paying, as the line
 *  beside the button says ("By paying you accept the pre-order terms and the refund policy"), and the server records the time
 *  of the press. Razorpay's window asks the phone and the payment, never the email; the email, the name and the child's age
 *  are asked after paying, with the address (AddressForm, on /thanks). The rest of this note is the history.
 *
 *  Four fields and one tick, which is the whole of it. The founder's call, and
 *  the right one: every extra field costs completions, and the two things we
 *  might have asked (the child's name, the home language) are things we can ask
 *  later on WhatsApp, when a parent is already a customer rather than a visitor.
 *
 *  The address comes AFTER payment, on the confirmation step. That order is
 *  deliberate: a parent typing a house number has not yet decided anything, and
 *  a parent who abandons here still leaves us a name, a number and an email, so
 *  an abandoned payment is a lead rather than nothing.
 *
 *  Validation runs here for kindness and on the server for truth, using the SAME
 *  functions (../lib/validate). Never the amount: this component never sends a
 *  price, it sends a tier, and the server decides what that costs.
 *
 *  RESTYLED ON THE DESIGN SYSTEM (task 5.15; ADR-013: markup, classes, copy and
 *  presentation imports only). The fields are the DS Field and Checkbox, the
 *  failure line a DS danger Alert above the pay button, the pay button the DS
 *  chilli button (its labels unchanged, still a plain <button> with no cta
 *  attribute). The words come from content (content/en-IN/store/preorder-form.ts),
 *  their amounts from the labels the server formatted for this tier. Beside the
 *  button, in the form's own block, the price sentence carries the refund promise;
 *  the store page hands in the rest (`beside`: the trust row, the payment window
 *  line, a person to reach), which a client island cannot draw itself. Every
 *  handler, field attribute and request below is the tag's
 *  (test/guards/checkout-signature.test.ts, checkout-jsx-contract.test.tsx),
 *  plus two measurement additions for B11 (task 6.2): a refused submit reports
 *  its field names, and the tier rides along to the payment window's events. */
export function PreorderForm({
  tier,
  signature,
  amountLabel,
  mode = "token",
  balanceLabel = BALANCE_PRICE,
  copy = preorderFormCopy,
  beside,
}: {
  tier: string;
  signature?: string;
  /** What the parent is about to pay, already formatted by the server. */
  amountLabel: string;
  /** Display only, decided by the server with the tier (§8.26): "token" keeps
   *  the token-and-balance caption, "full" says the payment is the whole
   *  price. No amount crosses the client boundary because of this prop — it
   *  changes sentences, never numbers. Event pages always pass "token": an
   *  event token is a token, whatever the public mode is. */
  mode?: "token" | "full";
  /** The balance the caption states, formatted by the server. Defaults to the
   *  public ₹4,500; event pages pass ₹4,999 minus the token actually paid, so
   *  a ₹99 booking honestly reads ₹4,900 (2026-08-23). A label, not a charge:
   *  the server still prices the order from the tier alone. */
  balanceLabel?: string;
  /** The form's words: the store's by default (store.md fold 3). Presentation
   *  only: labels, hints, the consent row's words and the price sentence. */
  copy?: PreorderFormCopy;
  /** Server-rendered lines after the price sentence, inside the form's block:
   *  the store's trust row, payment window line and help line (PayBeside). */
  beside?: ReactNode;
}) {
  const [errors, setErrors] = useState<FieldErrors<PhoneStartInput>>({});
  const [state, setState] = useState<"idle" | "working" | "paying">("idle");
  const [failure, setFailure] = useState<string | null>(null);

  /* The phone stays in THIS tab (sessionStorage, 30 minutes) so a parent who leaves to pay in a UPI app finds it still
     filled in (D070 / B3; ./form-draft.ts). It is the only draftable field the form has now (D081), and the name and
     email slots of the draft stay empty. */
  const draftRef = useFormDraft();

  /* A payment this tab started and left (an in-app browser, a UPI app) is asked after once, on arrival: paid goes to the
     confirmation page, still open is offered back as Continue paying or Start again (D070 / B2; ./pending-payment.ts). */
  const recovery = usePendingPayment(tier, () => setState("idle"));

  /* A parent who leaves the page with the payment sheet open (a UPI app, a locked phone) is reported once, by beacon,
     from the moment the sheet is up until it is paid, dismissed or this form goes (D070 / B7c; the explicit close is
     still `preorder_dismissed`, below, unchanged). */
  const sheetWatch = useRef<PaymentWindowWatch | null>(null);
  useEffect(() => () => sheetWatch.current?.close(), []);

  /* Fired once per mount, on the first change to any field (§8.40). A ref
     rather than state on purpose: this must not re-render the form a parent is
     typing into, and it must survive StrictMode's double-invoke in development
     the same way ViewContentTracker's does.

     `onChange` on the <form>, not a handler per field: change events bubble, so
     one listener covers every field there is now and every field anyone adds
     later. A per-field list would be right today and wrong at the next edit. */
  const started = useRef(false);
  function onFirstChange() {
    if (started.current) return;
    started.current = true;
    preorderAnalytics.formStarted(tier);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFailure(null);

    const form = new FormData(event.currentTarget);
    const contact: PhoneStartInput = {
      phone: String(form.get("phone") ?? ""),
    };

    const found = validatePhoneStart(contact);
    setErrors(found);
    if (hasErrors(found)) {
      /* Move the reader to the first problem. Without this, an error above the
         fold on a phone is an invisible error, and the parent taps the button
         again wondering why nothing happens. */
      const first = document.querySelector<HTMLElement>("[aria-invalid='true']");
      first?.focus({ preventScroll: true });
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      /* Which fields sent the parent back, by name only and never what was
         typed: to GA4 and PostHog through the dispatcher, never Meta (B11,
         task 6.2; architecture §8.2). There is no email field before paying any more (D081), so no
         email_reason here: it is sent where an email can be refused, by AddressForm on /thanks (D079). */
      track("preorder_form_rejected", { tier, fields: Object.keys(found).join(",") });
      return;
    }

    setState("working");
    preorderAnalytics.start(tier);

    try {
      const response = await fetch("/api/preorder/create-order", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...contact,
          tier,
          signature,
          utm: readUtm(),
          /* So the SERVER-sent purchase_confirmed event can join this person's
             funnel (§8.40). The webhook knows a payment is real but has no idea
             whose browser it came from, and this is the last moment anyone
             does. Null when PostHog is absent, which the server accepts. */
          phDistinctId: phDistinctId(),
        }),
      });
      const data = (await response.json()) as CreateOrderResponse;

      if (!response.ok) {
        if (data.errors) setErrors(data.errors);
        setFailure(data.message ?? "We could not start that. Please try again.");
        setState("idle");
        return;
      }

      setState("paying");
      preorderAnalytics.beginCheckout(data.amountPaise!, tier);
      /* Remember which order this tab is paying, with nothing personal in it, before the window opens (D070 / B2). */
      savePending({ orderRef: data.orderRef!, rzpOrderId: data.razorpayOrderId!, tier });
      recovery.dismiss();

      const sheet = watchPaymentWindow(tier);
      sheetWatch.current = sheet;
      const opened = await startCheckout({
        keyId: data.keyId!,
        razorpayOrderId: data.razorpayOrderId!,
        amountPaise: data.amountPaise!,
        orderRef: data.orderRef!,
        prefill: data.prefill ?? {},
        tier,
        /* In-app browsers pay by redirect, to our own /pay/return (D070 / B2); every other browser gets no URL and
           keeps the window and its handler. The current origin, never a fixed host. */
        callbackUrl: prefersRedirectCheckout(navigator.userAgent) ? payReturnUrl(window.location.origin) : undefined,
        onDismiss: () => {
          sheet.close();
          clearPending();
          preorderAnalytics.dismissed(tier);
          setState("idle");
          setFailure(
            "You closed the payment window, and nothing was charged. Your details are still here when you want to finish.",
          );
        },
        onPaid: (paid) => {
          sheet.close();
          preorderAnalytics.purchase(data.orderRef!, data.amountPaise!, tier);
          /* Paid: the saved phone has done its job (D070 / B3), and so has the saved payment (B2). */
          clearFormDraft();
          clearPending();
          /* Confirm in the background and move on. The parent should not wait on
             our bookkeeping, and the webhook covers us if this request never
             lands. `keepalive` because the navigation just below would otherwise
             cancel this request (iOS logged "TypeError: Load failed" and only the
             webhook confirmed the order): it lets the request finish after the
             page is gone (D070 / B4). */
          void fetch("/api/preorder/confirm", {
            method: "POST",
            keepalive: true,
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              razorpayOrderId: paid.razorpay_order_id,
              razorpayPaymentId: paid.razorpay_payment_id,
              razorpaySignature: paid.razorpay_signature,
            }),
          });
          window.location.assign(
            `/thanks?ref=${encodeURIComponent(data.orderRef!)}&t=${encodeURIComponent(
              data.addressToken!,
            )}`,
          );
        },
      });

      if (opened) sheet.opened();
      if (!opened) {
        clearPending();
        setState("idle");
        setFailure(
          "The payment window would not open, which usually means a blocked script or a shaky connection. Nothing was charged. Try again, or message us on WhatsApp and we will take it from there.",
        );
      }
    } catch {
      clearPending();
      setState("idle");
      setFailure(
        "We could not reach our payment provider. Nothing was charged. Please try again in a moment.",
      );
    }
  }

  /* Continue paying (D070 / B2): open Razorpay again for the order this tab already started, never a new one. The phone
     comes from the form's own field (B3 puts it back), and the events are those of a normal open, bar
     the start of a checkout, which already happened. The notice is only hidden while the window is up (the form is
     busy), so a window that will not open, or one that is closed again, leaves the parent with the same choice: the
     order is still open. It goes when the payment is made or the parent starts again. */
  async function onContinue(event: React.MouseEvent<HTMLButtonElement>) {
    const resume = recovery.open;
    if (!resume) return;
    const typed = new FormData(event.currentTarget.form ?? undefined);
    setFailure(null);
    setState("paying");

    const sheet = watchPaymentWindow(tier);
    sheetWatch.current = sheet;
    try {
      const opened = await startCheckout({
        keyId: resume.keyId,
        razorpayOrderId: resume.rzpOrderId,
        amountPaise: resume.amountPaise,
        orderRef: resume.orderRef,
        /* Phone first (D077, D081): only the number. Razorpay's window is set not to ask the email; it is asked on /thanks. */
        prefill: { contact: normalisePhone(String(typed.get("phone") ?? "")) },
        tier,
        callbackUrl: prefersRedirectCheckout(navigator.userAgent) ? payReturnUrl(window.location.origin) : undefined,
        onDismiss: () => {
          sheet.close();
          preorderAnalytics.dismissed(tier);
          setState("idle");
        },
        onPaid: (paid) => {
          sheet.close();
          preorderAnalytics.purchase(resume.orderRef, resume.amountPaise, tier);
          clearFormDraft();
          clearPending();
          recovery.dismiss();
          void confirmThenGoToThanks(paid, resume);
        },
      });
      if (opened) {
        sheet.opened();
      } else {
        sheet.close();
        setState("idle");
      }
    } catch {
      sheet.close();
      setState("idle");
    }
  }

  const busy = state !== "idle";

  return (
    <form ref={draftRef} onSubmit={onSubmit} onChange={onFirstChange} noValidate className="ks-form">
      {/* The +91 is decoration (the tel-in variant): the value is what the parent
          types, and the shared validator still accepts +91, 0 and spaces. */}
      <Field
        label={copy.labels.phone}
        variant="tel-in"
        name="phone"
        type="tel"
        inputMode="tel"
        required
        autoComplete="tel"
        placeholder={copy.placeholders.phone}
        hint={copy.hints.phone[mode]}
        error={errors.phone}
      />
      {failure ? (
        /* A DS danger Alert (role=alert) so it is announced, and not only for a
           screen reader: a parent whose payment sheet vanished needs to be told
           nothing was charged, in those words. In the demo's look (D081, round 3): centred in a soft box, the first
           sentence bold on its own line and the rest under it, no icon (store-redesign.css, `ks-pay-bad`). The words are
           the live ones, split at the first sentence end. */
        <Alert tone="danger" className="ks-pay-bad" title={failureParts(failure).head}>
          {failureParts(failure).rest ? <p>{failureParts(failure).rest}</p> : null}
        </Alert>
      ) : null}

      {recovery.open && !busy ? <PayRecoveryNotice onContinue={onContinue} onStartAgain={recovery.startAgain} /> : null}

      <button
        type="submit"
        disabled={busy}
        className={clsx("kh-btn kh-btn--cta kh-btn--l kh-btn--block", busy && "kh-btn--loading")}
      >
        {busy ? (
          /* The DS spinner (its own animation, in design-system/) before the live busy label: the demo's busy cue. Decoration only. */
          <span className="kh-spinner-wrap" aria-hidden="true">
            <svg className="kh-spinner" viewBox="0 0 24 24" width={18} height={18} focusable="false">
              <circle className="kh-spinner__track" cx={12} cy={12} r={9.5} />
              <circle className="kh-spinner__arc" cx={12} cy={12} r={9.5} />
            </svg>
          </span>
        ) : null}
        <span>
          {state === "idle" ? (
            <>
              {`Pay ${amountLabel} `}
              <span className="ks-pay-arrow" aria-hidden="true">
                →
              </span>
            </>
          ) : null}
          {state === "working" ? "Setting up your payment…" : null}
          {state === "paying" ? "Opening the payment window…" : null}
        </span>
      </button>

      <div className="ks-beside ks-pay-beside">
        {/* The sentence that carries the refund promise, then the acceptance by paying (D081, round 3: no tick). */}
        <p className="kh-body-s ks-price">
          {checkoutWords(copy.price[mode], checkoutPrices(mode, amountLabel, balanceLabel))} {copy.consent.lead}{" "}
          <PolicyLink href="/terms" note={copy.newTabNote}>
            {copy.consent.terms}
          </PolicyLink>{" "}
          {copy.consent.join}{" "}
          <PolicyLink href="/refund" note={copy.newTabNote}>
            {copy.consent.refund}
          </PolicyLink>
          {copy.consent.tail}
        </p>
        {beside}
      </div>
    </form>
  );
}

/** A failure line split at its first sentence end: the bold head and the rest, the same words (the demo's payment-failed box). */
function failureParts(message: string): { head: string; rest: string } {
  const end = message.indexOf(". ");
  return end < 0 ? { head: message, rest: "" } : { head: message.slice(0, end + 1), rest: message.slice(end + 2) };
}

function PolicyLink({ href, note, children }: { href: string; note: string; children: React.ReactNode }) {
  /* Absolute to the marketing site on purpose: the policies are canonical there
     (founder's call), the store must not host a second copy competing with them
     in search, and a new tab keeps a half-filled form intact. MARKETING_ORIGIN is
     kheelona.com on production and the beta site on beta, as for the store
     footer's policy links (task 3.1). */
  return (
    <Link
      href={`${MARKETING_ORIGIN}${href}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
      <span className="kh-sr">{note}</span>
    </Link>
  );
}

type CreateOrderResponse = {
  orderRef?: string;
  razorpayOrderId?: string;
  keyId?: string;
  amountPaise?: number;
  addressToken?: string;
  prefill?: { name?: string; email?: string; contact?: string | null };
  message?: string;
  errors?: FieldErrors<PhoneStartInput>;
};

/** The campaign carried by the store URL, which on most real journeys is
 *  nothing at all.
 *
 *  🔴 THE CROSS-HOST CASE IS HANDLED ON THE SERVER, NOT HERE (§8.40-f). Ads tag
 *  `kheelona.com` and the CTA that crosses to `store.kheelona.com` carries no
 *  query string, so this function finds a campaign only when an ad pointed
 *  straight at the store host. `create-order` PREFERS the `kh_utm` cookie that
 *  `src/proxy.ts` set on the tagged landing, and falls back to what this sends.
 *
 *  A first version of the fix read the campaign back out of PostHog's session
 *  here instead. It did not work and was removed rather than left looking as if
 *  it did: PostHog keeps the entry URL in `$client_session_props` and derives
 *  `utm_*` from it only when building event properties, while
 *  `getSessionProperty()` reads a bucket that never holds campaign data. The
 *  tests passed because they mocked that getter (§8.38-i). */
function readUtm(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const out: Record<string, string> = {};
  for (const key of CAMPAIGN_KEYS) {
    const value = params.get(key);
    if (value) out[key] = value;
  }
  return out;
}
