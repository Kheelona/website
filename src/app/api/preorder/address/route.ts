import { storeEnv } from "@/lib/store/env";
import { db, type PreorderRow } from "@/lib/store/db";
import { verifyAddressToken } from "@/lib/store/signing";
import { isOrderRef } from "@/lib/store/order-ref";
import { rateLimit, clientKey } from "@/lib/store/rate-limit";
import { json, str, NOT_CONFIGURED } from "@/lib/store/http";
import { validateAddress, validateDetails, normaliseEmail, hasErrors } from "@/features/preorder/lib/validate";
import { sendLateAck } from "@/lib/store/fulfil";

/** Attach or change a delivery address (§8.25-n).
 *
 *  Reached twice: straight after payment, and from the link in the
 *  acknowledgement email weeks later. Both are the same operation, which is why
 *  there is one route rather than a "confirm" and an "edit".
 *
 *  AUTHORISATION IS THE SIGNED TOKEN, and nothing else. There are no accounts
 *  here, so the token is what proves the person editing this order is the person
 *  who paid for it. It is bound to one order reference and it expires, so a
 *  forwarded email cannot be used to point somebody else's Kheelu at a new house
 *  forever. An address is a family's home: this is the one route where getting
 *  authorisation slightly wrong is a safety problem, not a billing one. */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const env = storeEnv();
  if (!env) return json(503, NOT_CONFIGURED);

  const limit = rateLimit(`address:${clientKey(request)}`);
  if (!limit.allowed) {
    return json(429, { error: "too-many", message: "Give it a minute and try again." });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return json(400, { error: "bad-request", message: "We could not read that." });

  const orderRef = str(body.orderRef, 20);
  const token = str(body.token, 80);

  if (!isOrderRef(orderRef) || !verifyAddressToken(env.signingSecret, orderRef, token)) {
    /* One message for "wrong order", "bad signature" and "expired", on purpose:
       a caller poking at this must not learn which order references exist. */
    return json(403, {
      error: "forbidden",
      message:
        "This link cannot be used any more. Message us on WhatsApp and we will add your address for you.",
    });
  }

  const address = {
    line1: str(body.line1, 120).trim(),
    line2: str(body.line2, 120).trim(),
    city: str(body.city, 60).trim(),
    state: str(body.state, 60).trim(),
    pincode: str(body.pincode, 10).trim(),
  };

  /* PHONE FIRST (D077, founder, 2026-12-02; the 11 December flow, D081): the name and the child's age are asked here,
     after paying, with the address, and so is the email (Razorpay's window does not ask it). Sent together by the
     /thanks form; a request without them (an older page) is an address alone, exactly as before. The email is asked
     while the order has none, so it is checked then, with the store's own clean-up and four reasons (D078); it is
     written only to an order that has none, so this link can never move a confirmation to a different inbox. */
  const withDetails = typeof body.parentName === "string";
  const details = {
    parentName: str(body.parentName, 80).trim(),
    childAge: str(body.childAge, 20).trim(),
    email: normaliseEmail(str(body.email, 160)),
  };
  let needEmail = false;
  if (withDetails) {
    const { data: held } = await db(env)
      .from("preorders")
      .select("email")
      .eq("order_ref", orderRef)
      .in("status", ["created", "paid"])
      .maybeSingle();
    needEmail = !!held && !(held as Pick<PreorderRow, "email">).email;
  }
  const errors = {
    ...(withDetails ? validateDetails(details, needEmail) : {}),
    ...validateAddress(address),
  };
  if (hasErrors(errors)) return json(422, { error: "invalid", errors });

  /* Allowed while 'created' as well as 'paid': a parent can reach /thanks
     before the webhook has landed, and making them wait for a queue they cannot
     see would be a strange thing to do to someone who has just paid us. */
  const { data, error } = await db(env)
    .from("preorders")
    .update(withDetails ? { address, parent_name: details.parentName, child_age: details.childAge } : { address })
    .eq("order_ref", orderRef)
    .in("status", ["created", "paid"])
    .select("order_ref")
    .maybeSingle();

  if (data && withDetails && details.email) {
    const { data: emailed, error: emailError } = await db(env)
      .from("preorders")
      .update({ email: details.email })
      .eq("order_ref", orderRef)
      .eq("email", "")
      .select("*")
      .maybeSingle();
    if (emailError) console.error("[address] email update failed", emailError);
    /* A paid order that only now has an email never had its confirmation: it goes now, once. */
    else if (emailed && (emailed as PreorderRow).status === "paid") await sendLateAck(env, emailed as PreorderRow);
  }

  if (error) {
    console.error("[address] update failed", error);
    return json(500, {
      error: "server",
      message: "Something broke on our side. Message us on WhatsApp and we will sort it out.",
    });
  }

  if (!data) {
    return json(409, {
      error: "not-editable",
      message:
        "This order cannot be changed here any more. Message us on WhatsApp and we will help.",
    });
  }

  return json(200, { ok: true });
}
