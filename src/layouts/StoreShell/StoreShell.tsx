import type { ReactNode } from "react";
import { SkipLink } from "@/components/chrome/SkipLink/SkipLink";
import { StoreFooter } from "@/components/chrome/StoreFooter/StoreFooter";
import { StoreHeader } from "@/components/chrome/StoreHeader/StoreHeader";
import { whatsAppChatUrl } from "@/components/chrome/WhatsAppFloat/WhatsAppFloat";
import { MotionController } from "@/components/ui/MotionController/MotionController.client";
import { RichText } from "@/components/ui/RichText/RichText";
import { buildLoadsPostHog } from "@/config/analytics-env";
import { MARKETING_ORIGIN, SITE_ENV } from "@/config/env";
import { navigation } from "@/content/en-IN/navigation";
import { seller } from "@/content/en-IN/seller";
import { storeRedesign } from "@/content/en-IN/store/store-redesign";
import { storeArrivalScript } from "@/lib/tracking/beacon";
import { TestModeStrip } from "./TestModeStrip";
import { ThanksCleanup } from "./ThanksCleanup.client";

/**
 * The store host's shell (architecture §16.1; structure §3.1), rendered by src/app/store/layout.tsx around the store
 * page, /thanks, the event and partner pages and the store's not-found page: the skip link, the store header (whose store
 * this is, and a person to reach), the page in `<main id="main">`, and the store footer (the policy links on the
 * marketing site of this build, `MARKETING_ORIGIN`, so beta links to beta; the seller, the grievance officer and the
 * copyright), as mockup/store.html composes them; then the motion observer (`MotionController`, D049 pick 1A: the store
 * page reveals its films, store.html:134; it renders nothing and moves nothing with reduced motion). No site navigation
 * and no buy bar, by design; each store page renders its own WhatsApp bubble with its own text (D050: a layout cannot
 * know its page). `body.ks-has-float` is the root layout's.
 *
 * Held back from the footer: the payments line with its chargeback link (store.md fold 7, D042). The store layout's
 * rendered contract (test/guards/fixtures/checkout-contract/store-layout.json, never edited) lists exactly five policy
 * links, and refund#chargeback would be a sixth. The line renders as the last line of the store page's `main` instead
 * (task 5.15; wiki/qa/deviations.md V1). `StoreFooter` still takes it as `payments`.
 *
 * Every word comes from content: the logo link's name and the new-tab note from `navigation.labels` (task 3.6), the
 * seller's lines from seller.ts. The store prints no GSTIN and no number (D063 items 2-3, D064 item 11; task Q2.3): the
 * header's help line and the footer's contact line are WhatsApp (and the email), the grievance line the D032 line
 * without the number (`seller.grievance.footerLine`).
 *
 * First in the shell, before the skip link, sits one inline script (D070 / B7c, K-174: `storeArrivalScript`,
 * src/lib/tracking/beacon.ts). It reports `store_arrived` to PostHog by beacon while the HTML is still being parsed, so a
 * visitor who leaves before hydration is still counted. It renders nothing, runs only on the store hosts that are PostHog
 * hosts, never on /thanks, and carries no query parameter but the campaign keys. The CSP allows inline scripts today.
 * It is written on a production or beta build only (K-187, `buildLoadsPostHog`): a development or preview build has no such
 * script, whatever hostname it is opened under, and no `/ingest` rewrite for it to reach (next.config.ts).
 *
 * On a beta build only (`SITE_ENV === "beta"`, the test store, betastore.kheelona.com, which takes Razorpay Test Mode
 * payments), `TestModeStrip` sits right after the skip link and above the header: "TEST MODE: no real payments" (D071
 * (K-182), T2). The skip link stays first in tab order. On production, preview and development the strip is not rendered:
 * no markup, and no client code for it.
 *
 * The header also carries the PR #81 demo's "Secure checkout" and "Help on WhatsApp" button (D084), shown in place of the
 * help line only where the redesign is (the store page and /thanks; store-redesign.css), hidden on every other store page.
 *
 * Last, `ThanksCleanup` (D070 / B2, K-172): on /thanks only, it forgets the payment and the typed details this tab kept
 * for the pre-order form (`kh_preorder_pending`, `kh_preorder_draft`). It renders nothing.
 */
export function StoreShell({ children }: { children: ReactNode }) {
  const { labels } = navigation;
  return (
    <>
      {buildLoadsPostHog(SITE_ENV) ? <script dangerouslySetInnerHTML={{ __html: storeArrivalScript() }} /> : null}
      <SkipLink label={labels.skip} />
      {SITE_ENV === "beta" ? <TestModeStrip /> : null}
      <StoreHeader
        logo={{ alt: labels.logo, href: MARKETING_ORIGIN, linkLabel: labels.storeLogoLink }}
        help={{ lead: seller.storeHelp.lead, contact: <RichText text={seller.storeHelp.contact} /> }}
        secure={storeRedesign.header.secure}
        chat={{ label: storeRedesign.header.help, href: whatsAppChatUrl(seller.support.whatsapp, seller.chat.texts.store) }}
      />
      <main id="main">{children}</main>
      <StoreFooter
        policies={{
          label: labels.policies,
          newTabNote: labels.newTabNote,
          links: navigation.policies.map((link) => ({ label: link.label, href: `${MARKETING_ORIGIN}${link.href}` })),
        }}
        seller={{
          entity: seller.legalName,
          address: seller.addressLine,
          contact: <RichText text={seller.support.footerLine} />,
        }}
        grievance={
          <>
            <RichText text={seller.grievance.footerLine.lead} /> <RichText text={seller.grievance.footerLine.text} />
          </>
        }
        copyright={<RichText text={seller.copyright} />}
      />
      <MotionController />
      <ThanksCleanup />
    </>
  );
}
