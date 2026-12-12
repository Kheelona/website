import { storeEnv } from "@/lib/store/env";
import { CAMPAIGN_KEYS, readCampaignCookie } from "@/lib/campaign";
import { db } from "@/lib/store/db";
import { resolveTier, tierRefusalMessage, FULL_TIER } from "@/lib/store/tiers";
import { createRazorpayOrder } from "@/lib/store/razorpay";
import { newOrderRef } from "@/lib/store/order-ref";
import { signAddressToken, ADDRESS_TOKEN_TTL_MS } from "@/lib/store/signing";
import { rateLimit, clientKey } from "@/lib/store/rate-limit";
import { json, str, NOT_CONFIGURED } from "@/lib/store/http";
import { readFbAttrib } from "@/lib/store/meta-capi";
import { withOpenAiAttrib } from "@/lib/ads/openai-capi";
import { readPhSessionId } from "@/lib/tracking/ph-session-id";
import {
  validateContact,
  validatePhoneStart,
  normalisePhone,
  hasErrors,
  CHILD_AGE_MAX,
} from "@/features/preorder/lib/validate";

/** Start a pre-order (§8.25-l).
 *
 *  THE ONE RULE: the amount is decided here, from our own tier table. The client
 *  says which tier it wants and never how much that costs. Every other mistake
 *  in this file can be corrected afterwards; a client-supplied price cannot be
 *  un-charged.
 *
 *  Order of operations, which matters more than it looks:
 *    1. resolve the tier (server-side price, cap and expiry checked)
 *    2. validate the parent's details (since D077 only the phone: the store asks nothing else before paying)
 *    3. insert OUR row first, status 'created'
 *    4. then create the gateway order and attach its id
 *
 *  Our row first, deliberately. If step 4 fails we hold a lead we can follow up;
 *  if it were the other way round we would hold a Razorpay order that could be
 *  paid with no local record of who paid it, which is the one failure here with
 *  no clean recovery. */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const env = storeEnv();
  if (!env) return json(503, NOT_CONFIGURED);

  const limit = rateLimit(`create-order:${clientKey(request)}`);
  if (!limit.allowed) {
    return json(
      429,
      { error: "too-many", message: "That was a lot of tries. Give it a minute and start again." },
      { "retry-after": String(limit.retryAfterSeconds) },
    );
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return json(400, { error: "bad-request", message: "We could not read that." });

  const tierResult = await resolveTier(env, {
    tier: str(body.tier, 64) || null,
    signature: str(body.signature, 64) || null,
  });
  if (!tierResult.ok) {
    return json(409, {
      error: tierResult.reason,
      message: tierRefusalMessage(tierResult.reason),
    });
  }

  const contact = {
    parentName: str(body.parentName, 80).trim(),
    phone: str(body.phone, 20),
    email: str(body.email, 160).trim().toLowerCase(),
    childAge: str(body.childAge, CHILD_AGE_MAX),
    accepted: body.accepted === true,
  };
  /* PHONE FIRST (D077, founder, 2026-12-02; D081, round 3 of 12 December). The store asks only the WhatsApp number before the
     payment, and there is NO tick: the parent accepts the pre-order terms and the refund policy by paying, under the line
     beside the button ("By paying you accept…"). So the phone-only body carries no `accepted` and validatePhoneStart checks
     the phone alone; acceptance is recorded below, at the time of this request, which is the time the parent pressed Pay.
     Razorpay's window is set not to ask the email, so the email, the name and the child's age are asked after paying, with
     the address, on /thanks (if a payment ever does carry an email, markPaid reads it back and writes it only to an empty
     email). The three columns are `not null`, so they start empty, not null: no migration. A page from before the switch
     still sends the full form (and its tick): that body is checked exactly as it always was, `accepted === true` included
     (validateContact), and stored whole, so a deploy mid-checkout loses nothing. */
  const full = Boolean(contact.parentName || contact.email || contact.childAge);
  const errors = full ? validateContact(contact) : validatePhoneStart(contact);
  if (hasErrors(errors)) return json(422, { error: "invalid", errors });

  const client = db(env);
  const orderRef = newOrderRef();

  const { data: row, error: insertError } = await client
    .from("preorders")
    .insert({
      order_ref: orderRef,
      tier: tierResult.tier.id,
      amount_paise: tierResult.tier.amountPaise,
      /* A full-payment order never owes a balance, and 'none' is what keeps it
         out of the balance-due ops query — by data, not by a human remembering
         to filter (§8.26). Token and event orders keep the due→link_sent→paid
         lifecycle. */
      balance_status: tierResult.tier.id === FULL_TIER ? "none" : "due",
      parent_name: full ? contact.parentName : "",
      // stored normalised: one shape in the table means one shape in a WhatsApp
      // export, and a support search that actually finds people
      phone: normalisePhone(contact.phone)!,
      email: full ? contact.email : "",
      child_age: full ? contact.childAge : "",
      /* Acceptance, as a fact WITH A TIME (the difference between "they agreed" and "they agreed, on this date, to this
         version"). Phone-only order (D081): `terms_accepted_at` is the time the parent pressed Pay under "By paying you
         accept…" (this request), and `wa_consent` is true because the number was given in the Indian WhatsApp number field,
         whose hint says it is for messages about the order. A legacy full-form order recorded the same two fields from its
         tick (validateContact refused the request without it). No migration and no column renamed. */
      wa_consent: true,
      terms_accepted_at: new Date().toISOString(),
      /* The campaign REMEMBERED AT LANDING wins over whatever the store URL
         carried (§8.40-f). On a real journey the store URL carries nothing: the
         ad tagged kheelona.com and the CTA that crossed hosts dropped the query
         string, which is why every tagged click used to record null here. The
         cookie was set by the proxy on the tagged landing and is the only thing
         that still knows. The body stays as the fallback, for an ad pointed
         straight at the store host. */
      utm: readCampaignCookie(request) ?? readUtm(body.utm),
      /* Meta attribution, captured HERE and nowhere else (§8.30-l). This is the
         only moment we hold both the order and the customer's own request: the
         Razorpay webhook that later reports the purchase server-side is called
         by Razorpay, so it has none of this. Read entirely from the request the
         browser already sent, so the client gained no new say in it. */
      /* OpenAI's ad click and browser reference ride in the same JSONB under `oai_` keys (F6, D069): no new column,
         so no migration to ship ahead of the code. Meta's reader picks only its own four keys. */
      fb_attrib: withOpenAiAttrib(readFbAttrib(request), request),
      /* PostHog's device id, so the SERVER-sent purchase_confirmed event can
         join this person's funnel (§8.40). Same reasoning as fb_attrib above,
         from the other direction: the webhook knows the payment is real but has
         no idea whose browser it belongs to, and this is the last moment anyone
         does. */
      ph_distinct_id: readPhDistinctId(body.phDistinctId),
      /* PostHog's SESSION id, so purchase_confirmed can carry $session_id and PostHog attributes the sale to the visit's own
         entry referrer, landing path, click ids and UTMs (D075, K-124b). Read on the server from the PostHog cookie the
         browser already sent, validated hard (UUID-shaped, at most 64 characters), null otherwise, and never a reason to
         refuse an order. Migration 0005 adds the column and is applied by hand BEFORE this deploys. */
      ph_session_id: readPhSessionId(request),
    })
    .select("id, order_ref")
    .single();

  if (insertError || !row) {
    console.error("[create-order] insert failed", insertError);
    return json(500, {
      error: "server",
      message: "Something broke on our side, and it is not your fault. Try again in a moment.",
    });
  }

  try {
    const rzpOrder = await createRazorpayOrder(env, {
      amountPaise: tierResult.tier.amountPaise,
      orderRef,
      notes: { tier: tierResult.tier.id },
    });

    await client
      .from("preorders")
      .update({ rzp_order_id: rzpOrder.id })
      .eq("order_ref", orderRef);

    return json(200, {
      orderRef,
      razorpayOrderId: rzpOrder.id,
      keyId: env.razorpayKeyId,
      amountPaise: tierResult.tier.amountPaise,
      tierLabel: tierResult.tier.label,
      /* Handed to the browser so it can reach its own confirmation page. The
         token is bound to this order reference and expires, so giving it to the
         person who just created the order gives away nothing: it is the same
         token that will arrive in their email. */
      addressToken: signAddressToken(
        env.signingSecret,
        orderRef,
        Date.now() + ADDRESS_TOKEN_TTL_MS,
      ),
      /* Phone first (D077, D081): only the number. */
      prefill: full
        ? { name: contact.parentName, email: contact.email, contact: normalisePhone(contact.phone) }
        : { contact: normalisePhone(contact.phone) },
    });
  } catch (error) {
    /* The row stays 'created'. That is not a wasted write: it is a parent who
       tried to pay us, with a working phone number and email, which is exactly
       who to follow up. */
    console.error("[create-order] razorpay failed", error);
    return json(502, {
      error: "gateway",
      message:
        "Our payment provider did not answer. Nothing has been charged. Please try again in a minute.",
    });
  }
}

/** UTM parameters, captured silently rather than asked for. Only the five
 *  standard keys, only short values: this is a marketing breadcrumb, not a
 *  place for a client to store whatever it likes in our database. */
/** PostHog's anonymous device id, captured in the browser (§8.40, 2026-09-20).
 *
 *  It is what lets the SERVER-sent `purchase_confirmed` event join the same
 *  person's funnel: the Razorpay webhook is the only place a payment is known to
 *  be real, and it has neither a session nor a cookie to infer identity from, so
 *  if this is not stored at order time it cannot be recovered afterwards.
 *
 *  Validated for the same reason `readUtm` below is: the client is not trusted
 *  to put arbitrary strings in our database. A device id is a short opaque
 *  token, so anything long, empty or not a string is refused outright rather
 *  than truncated — a half-stored id would stitch the event to the wrong person,
 *  which is worse than not stitching it at all. */
function readPhDistinctId(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const id = value.trim();
  if (!id || id.length > 100) return null;
  return id;
}

function readUtm(value: unknown): Record<string, string> | null {
  if (!value || typeof value !== "object") return null;
  const source = value as Record<string, unknown>;
  const out: Record<string, string> = {};
  for (const key of CAMPAIGN_KEYS) {
    const v = source[key];
    if (typeof v === "string" && v.trim()) out[key] = v.trim().slice(0, 120);
  }
  return Object.keys(out).length ? out : null;
}
