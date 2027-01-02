"use client";

import { useEffect, useRef } from "react";
import { HOSTS } from "@/config/env";
import { metaProduct } from "@/lib/ads/meta-product";
import { fbTrack, whenFbqReady } from "@/lib/fbq";

/** This tab's note that its AddToCart has been sent. */
const SENT_KEY = "kh_meta_atc";

/** Takes this tab's one AddToCart, or says it is gone. True only when the key was free and is now ours.
 *
 *  Any failure counts as "not ours": `window.sessionStorage` itself throws where a browser blocks site data, and so can
 *  `getItem` and `setItem` (quota, a private mode). Sending without the note would make the event repeat on every load,
 *  so a browser that refuses storage sends nothing. */
function takeVisit(): boolean {
  try {
    const storage = window.sessionStorage;
    if (storage.getItem(SENT_KEY)) return false;
    storage.setItem(SENT_KEY, "1");
    return true;
  } catch {
    return false;
  }
}

/** Where every link to the store is a Pre-order link. The store itself is not here: coming from /thanks is not a start. */
const OUR_SITE_HOSTS: readonly string[] = [HOSTS.production.marketing, `www.${HOSTS.production.marketing}`];

/** Did the parent come here from kheelona.com? The browser names the page before this one (its origin is enough); an
 *  advertisement, an app or a typed address names another host or nothing. Reading it is all that happens to it. */
function cameFromOurSite(): boolean {
  try {
    return OUR_SITE_HOSTS.includes(new URL(document.referrer).hostname);
  } catch {
    return false; // empty, or not an address
  }
}

/** Reports a Meta `AddToCart` for Khelu, once per tab visit, when a pre-order is started on the store's front page (D118;
 *  what counts as a start: D119, the founder, 2027-01-02). It renders nothing.
 *
 *  ⚑ IT MEANS "A PRE-ORDER WAS STARTED", one of two ways, whichever comes first:
 *   1. the parent came from kheelona.com, where every link to this page is a Pre-order link: sent as the page opens;
 *   2. from anywhere else, the first thing typed in the form (the moment `preorder_form_started` marks for GA4 and PostHog).
 *  Opening the page is NOT a start. Until D119 it was, and an advertisement that linked straight here made each of its
 *  clicks an "Add to cart".
 *
 *  There is no cart: the store sells one toy, and the sale is the ₹499 reservation. This is the step between ViewContent
 *  (the product page) and InitiateCheckout (the pay button). Read Meta's "Add to cart" column as "started a pre-order",
 *  never as baskets or sales.
 *
 *  Mounted by the store's front page and nowhere else (test/guards/tracking-parity.test.ts scans for it), so it is not on
 *  /thanks, /pay/*, /e/<event> (which has its own page and the same form) or the not-configured page.
 *
 *  THE FORM IS HEARD FROM THE DOCUMENT, not by a handler in PreorderForm: that file is frozen and shared with the event
 *  pages. Only the fact that something was typed is used; what was typed is never read, and never sent.
 *
 *  ONCE PER TAB VISIT, from a key in this tab's sessionStorage, claimed at the moment of sending. A React ref cannot do
 *  this: it dies with a reload, with the trip to Razorpay and back, and with a visit to /thanks and back, and each would
 *  count the same parent again. sessionStorage survives all three (same tab, same origin) and ends with the tab, so a
 *  new visit in a new tab counts, and it needs no cookie and no expiry rule. The key holds only "1": nothing personal.
 *  Claiming it inside the fbq callback, not at mount, means a page left before the Pixel is ready has not used up the
 *  visit.
 *
 *  It waits for `fbq` for the reason ViewContentTracker does, and takes the first render's value the same way (the
 *  offer's headline: 4999 in token mode, 7999 in full mode). The ref is set when the send is taken, not at mount, so
 *  Strict Mode's second effect run in development waits again instead of finding the first run's cancelled wait spent.
 *  The payload is ViewContent's, key for key, and carries no eventID. */
export function AddToCartTracker({ valuePaise }: { valuePaise: number }) {
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;

    const send = () =>
      whenFbqReady(() => {
        if (!takeVisit()) return;
        sent.current = true;
        fbTrack("AddToCart", {
          content_name: "Khelu",
          ...metaProduct(),
          value: valuePaise / 100,
          currency: "INR",
        });
      });

    if (cameFromOurSite()) return send();

    let cancelWait = () => {};
    const stopListening = () => document.removeEventListener("input", onInput, true);
    function onInput(event: Event) {
      if (!(event.target instanceof Element) || !event.target.closest("form")) return;
      stopListening();
      cancelWait = send();
    }
    document.addEventListener("input", onInput, true);
    return () => {
      stopListening();
      cancelWait();
    };
    /* `[]` as in ViewContentTracker: the value at first render is this visit's value. Re-running on a new `valuePaise`
       would clear the wait for fbq. */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
