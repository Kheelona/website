"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Alert } from "@/components/ui/Alert/Alert";
import { Card } from "@/components/ui/Card/Card";
import { Field } from "@/components/ui/Field/Field";
import { Select } from "@/components/ui/Select/Select";
import { MARKETING_ORIGIN } from "@/config/env";
import { SUPPORT_WHATSAPP_HREF } from "@/config/site";
import { addressForm as copy } from "@/content/en-IN/store/address-form";
import { INDIAN_STATES } from "../lib/india";
import {
  validateAddress,
  validateDetails,
  emailRefusal,
  normaliseEmail,
  hasErrors,
  type AddressInput,
  type DetailsInput,
  type FieldErrors,
} from "../lib/validate";
import { preorderAnalytics } from "../lib/analytics";
import { AgeChoice } from "./AgeChoice";
import { useFocusFirstInvalid } from "./use-focus-first-invalid";
import { groupedPhone } from "@/lib/format/phone";
import { track } from "@/lib/tracking/track";

/** Where the Kheelu goes (§8.25-t).
 *
 *  Shown after payment, and reachable weeks later from the link in the
 *  acknowledgement email, which is the same component either way. The parent has
 *  already paid by the time they see this, so the tone is different from the
 *  form before it: nothing here is a gate, and saying so out loud is what stops
 *  someone abandoning a house number and then worrying about their money.
 *
 *  State is a select, not a text field: a courier reads this value, and
 *  "Karnatka" costs a phone call later.
 *
 *  RESTYLED IN TASK 5.16 (ADR-013: markup, classes, copy and presentation
 *  imports only; everything above the JSX is as it was at the freeze tag). The
 *  look is the approved /thanks fold 3 (mockup/pages/store-confirmation.html):
 *  the DS Field and Select (client-safe, so this island never ships the icon
 *  map), the PIN code and city side by side from 720 px (`ks-addr__pair`), and
 *  the DS PRIMARY button, not Chilli: saving an address is an everyday action
 *  ("Chilli means buying", DS Button README). A failure is a DS danger Alert;
 *  the saved state a DS card. The words come from content
 *  (src/content/en-IN/store/address-form.ts, words only); the handler's own
 *  failure lines stay where the frozen logic has them. Layout classes are
 *  styled by the AddressStep section around the form.
 *
 *  PHONE FIRST (D077, founder, 2026-12-02; the 11 December flow, D081): the store asks only the phone (and the tick)
 *  before paying, and Razorpay's window is set not to ask the email, so this is where the email, the parent's name and
 *  the child's age are asked, above the address. All of it is saved together by /api/preorder/address with the same
 *  signed token. The email is a field only while the order has none; once it has one (Razorpay handed it over, or it
 *  was saved) it is shown, never asked again and never re-sent: a change is a message to us on WhatsApp, so a
 *  forwarded link can never move a confirmation to another inbox. An order that has all four details and its address
 *  opens on the saved card, as before. A refused save reports its field names (and the email's reason code, never
 *  the address) as `preorder_form_rejected`, as the store form does (D079, K-242; Q6). */
export function AddressForm({
  orderRef,
  token,
  tier,
  phone,
  existing,
  details,
  summary,
  editHeading,
}: {
  orderRef: string;
  token: string;
  /** The order's tier, for the refusal event (the order's, not the page's). */
  tier: string;
  /** The order's WhatsApp number, for the reassurance while there is no email yet (the founder calls it). */
  phone: string;
  existing?: AddressInput | null;
  /** The order's details as they are now: empty strings until the parent gives them here (D077, D081). */
  details?: DetailsInput;
  /** The done screen's top, drawn by the server (the tick, "All set, {first name}.", the lede and the summary rows), given only
   *  when the order is complete (D081, round 3). While the form is saved this prints it with the two buttons under it; "Change
   *  details" opens the form again, prefilled, under `editHeading`. Without it the saved state is the small card. */
  summary?: ReactNode;
  /** The heading over the form when it is opened from the done screen (the details step's own heading). */
  editHeading?: string;
}) {
  const router = useRouter();
  const known = details ?? { parentName: "", childAge: "", email: "" };
  /* The email the order holds: from the page, or the one this form has just saved (the route writes it only where the
     order has none, and from then on it is read-only here too). */
  const [orderEmail, setOrderEmail] = useState(known.email);
  const needEmail = !orderEmail;
  const complete = Boolean(existing && known.parentName && known.childAge && known.email);
  const [errors, setErrors] = useState<FieldErrors<AddressInput & DetailsInput>>({});
  const [state, setState] = useState<"idle" | "saving" | "saved">(complete ? "saved" : "idle");
  const [failure, setFailure] = useState<string | null>(null);
  const focusFirstInvalid = useFocusFirstInvalid();

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFailure(null);

    const form = new FormData(event.currentTarget);
    const address: AddressInput = {
      line1: String(form.get("line1") ?? ""),
      line2: String(form.get("line2") ?? ""),
      city: String(form.get("city") ?? ""),
      state: String(form.get("state") ?? ""),
      /* "560 041" is how a PIN is often written; the spaces go before the check and the request (the field allows 7). */
      pincode: String(form.get("pincode") ?? "").replace(/\s+/g, ""),
    };

    const typed: DetailsInput = {
      parentName: String(form.get("parentName") ?? ""),
      childAge: String(form.get("childAge") ?? ""),
      email: needEmail ? normaliseEmail(String(form.get("email") ?? "")) : "",
    };
    const found = { ...validateDetails(typed, needEmail), ...validateAddress(address) };
    setErrors(found);
    if (hasErrors(found)) {
      /* Names only, never what was typed: to GA4 and PostHog through the dispatcher, never Meta (D079). The email's one
         of four fixed codes only when the email is among the refused fields. */
      track("preorder_form_rejected", { tier, fields: Object.keys(found).join(","), email_reason: found.email ? (emailRefusal(typed.email) ?? undefined) : undefined });
      /* After the errors are drawn, never before (use-focus-first-invalid.ts). */
      focusFirstInvalid();
      return;
    }

    setState("saving");
    try {
      const response = await fetch("/api/preorder/address", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ orderRef, token, ...typed, ...address }),
      });
      const data = (await response.json()) as { message?: string; errors?: FieldErrors<AddressInput & DetailsInput> };

      if (!response.ok) {
        if (data.errors) setErrors(data.errors);
        setFailure(data.message ?? "We could not save that. Please try again.");
        setState("idle");
        return;
      }

      preorderAnalytics.addressSaved(orderRef);
      if (typed.email) setOrderEmail(typed.email);
      setState("saved");
      /* Saved: the server page is read again, so /thanks moves on to its done screen (K-272, D081; spec S4: the step bar
         done, "All set, {first name}." and the order card) without a reload. The saved card above is the state until that
         lands, and stays if it never does: a refresh that fails must not read as a failed save. */
      try {
        router.refresh();
      } catch {
        /* the saved card stays */
      }
    } catch {
      setState("idle");
      setFailure(
        "We could not reach our server. Your order is safe. Try again, or send us the address on WhatsApp.",
      );
    }
  }

  if (state === "saved" && summary) {
    return (
      <div className="ks-rd-done">
        {summary}
        <div className="ks-rd-done__row">
          <button type="button" onClick={() => setState("idle")} className="kh-btn kh-btn--secondary">
            <span>{copy.done.change}</span>
          </button>
          <a className="ks-rd-btn" href={MARKETING_ORIGIN}>
            {copy.done.back}{" "}
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    );
  }

  if (state === "saved") {
    return (
      <Card
        as="div"
        className="ks-addr__saved"
        title={copy.saved.title}
        body={
          <>
            {copy.saved.before}
            <a href={SUPPORT_WHATSAPP_HREF}>{copy.saved.link}</a>
            {copy.saved.after}
          </>
        }
      >
        <button type="button" onClick={() => setState("idle")} className="kh-btn kh-btn--secondary">
          <span>{copy.saved.change}</span>
        </button>
      </Card>
    );
  }

  return (
    <>
      {summary && editHeading ? <h1 className="ks-rd-pane__title">{editHeading}</h1> : null}
      <form onSubmit={onSubmit} noValidate className="ks-form ks-addr">
        {/* The one lead under the step's heading (D081): the order is safe, and how the details still reach us. With no email
            yet the founder calls the WhatsApp number, shown grouped; with one, the link in its email brings the parent back. */}
        <p className="kh-body ks-thanks__intro">
          {needEmail ? (
            <>
              {copy.reassuranceNoEmail.before}
              {groupedPhone(phone)}
              {copy.reassuranceNoEmail.after}
            </>
          ) : (
            copy.reassurance
          )}
        </p>
        {/* The demo's order and grid (D081, round 3): the name and the email side by side from 560 px, then the child's age, the
            address, and the PIN, the city and the state in one row from 560 px. */}
        <div className="ks-rd-grid2">
          <Field
            label={copy.labels.parentName}
            name="parentName"
            required
            autoComplete="name"
            defaultValue={known.parentName}
            maxLength={80}
            error={errors.parentName}
          />
          {needEmail ? (
            <Field
              label={copy.labels.email}
              name="email"
              type="email"
              inputMode="email"
              required
              autoComplete="email"
              hint={copy.hints.email}
              error={errors.email}
            />
          ) : (
            <div className="kh-field ks-addr__email">
              <p className="kh-field__label">{copy.labels.email}</p>
              <p className="kh-body">{orderEmail}</p>
              <p className="kh-body-s ks-muted">
                {copy.emailKnown.before}
                <a href={SUPPORT_WHATSAPP_HREF}>{copy.emailKnown.link}</a>
                {copy.emailKnown.after}
              </p>
            </div>
          )}
        </div>
        <AgeChoice
          legend={copy.labels.childAge}
          hint={copy.hints.childAge}
          error={errors.childAge}
          defaultValue={known.childAge}
          onChoose={() => setErrors((now) => ({ ...now, childAge: undefined }))}
        />
        <Field
          label={copy.labels.line1}
          name="line1"
          required
          autoComplete="address-line1"
          defaultValue={existing?.line1}
          maxLength={120}
          error={errors.line1}
        />
        <Field
          label={copy.labels.line2}
          name="line2"
          autoComplete="address-line2"
          defaultValue={existing?.line2}
          maxLength={120}
          error={errors.line2}
        />
        <div className="ks-rd-grid3">
          <Field
            label={copy.labels.pincode}
            name="pincode"
            inputMode="numeric"
            required
            autoComplete="postal-code"
            defaultValue={existing?.pincode}
            maxLength={7}
            error={errors.pincode}
          />
          <Field
            label={copy.labels.city}
            name="city"
            required
            autoComplete="address-level2"
            defaultValue={existing?.city}
            maxLength={60}
            error={errors.city}
          />
          {/* address-level1 lets iPhone and Android autofill pick the state from a saved address (D077: autofill on every
              field the store asks; the options are the plain state names autofill matches against). */}
          <Select
            label={copy.labels.state}
            name="state"
            required
            autoComplete="address-level1"
            options={INDIAN_STATES}
            defaultValue={existing?.state}
            error={errors.state}
            placeholder={copy.statePlaceholder}
          />
        </div>

        {failure ? (
          <Alert tone="danger">
            <p>{failure}</p>
          </Alert>
        ) : null}

        <button type="submit" disabled={state === "saving"} className="kh-btn kh-btn--primary kh-btn--l kh-btn--block">
          <span>
            {state === "saving" ? (
              copy.saving
            ) : (
              <>
                {copy.save}{" "}
                <span aria-hidden="true">→</span>
              </>
            )}
          </span>
        </button>
      </form>
    </>
  );
}
