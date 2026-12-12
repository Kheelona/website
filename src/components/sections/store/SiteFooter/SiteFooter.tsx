import type { StaticImageData } from "next/image";
import { Fragment } from "react";
import logoFile from "@ds/assets/Logo/kheelona-logo.svg";
import { RichText } from "@/components/ui/RichText/RichText";
import { logoImage } from "@/components/ui/Logo/Logo";
import { MARKETING_ORIGIN } from "@/config/env";
import { SUPPORT_WHATSAPP_HREF } from "@/config/site";
import { navigation } from "@/content/en-IN/navigation";
import { storeRedesign } from "@/content/en-IN/store/store-redesign";
import type { Offer } from "@/content/types";

export interface SiteFooterProps {
  /** The store's offer: the price line under the button is the offer's own for the live mode. */
  readonly offer: Offer;
  /** What "Pre-order Khelu" scrolls to: the checkout. */
  readonly checkoutId?: string;
}

/** The footer's logo: the DS file at the redesign footer's 40 px. */
const LOGO_HEIGHT = 40;

/** The site's wave is six stroked paths, top to bottom (redesign/pages/_shell/footer.html); their six colours are the stylesheet's. */
const WAVE_PATHS = 6;

/** One wave path as redesign/assets/js/main.js draws it (`draw`), at rest (t = 0): x from 0 to 1440 in steps of 40,
 *  y to one decimal. The site's script moves it; here it is written by the server and never moves. */
function wavePath(i: number): string {
  let d = "";
  for (let x = 0; x <= 1440; x += 40) {
    const y = 14 + i * 6 + Math.sin(x / 170 + i * 0.35) * 5 + Math.sin(x / 61) * 1.5;
    d += `${x ? " L" : "M"}${x} ${y.toFixed(1)}`;
  }
  return d;
}

const WAVES = Array.from({ length: WAVE_PATHS }, (_, i) => wavePath(i));

/** The offer's price line as the site's footer prints it: two lines, split after the first sentence ("₹499 today,
 *  refundable." / "₹4,999 in total."). The full price's line is one sentence and stays one line. */
function priceLines(line: string): readonly string[] {
  const at = line.indexOf(". ");
  return at < 0 ? [line] : [line.slice(0, at + 1), line.slice(at + 2)];
}

/**
 * The kheelona.com footer on the store (K-272, D081; spec section 5 rows 42 to 46; redesign/pages/_shell/footer.html),
 * WITHOUT "We make AI toys that develop brains." (the founder, 11 December: removed on the store only). The wave (six
 * stroked paths, written here at rest), the five soft bubbles, the logo, the "Pre-order Khelu" button, which scrolls to
 * the checkout on this page, and the offer's price line in two lines; the Khelu, Read and Help columns, every link
 * absolute to the marketing site of this build (MARKETING_ORIGIN, so beta links to beta); the legal line, the address,
 * WhatsApp, the email and the grievance officer; and the big "kheelona" word in eight letters, decoration only.
 * Rendered at PAGE level on the store's first page, above the payments line and the store footer, never in StoreShell:
 * the store layout's rendered contract pins exactly five policy links (checkout-jsx-contract, store-layout.json), and
 * this footer carries six more matching paths. Never on /thanks: its button would offer a second purchase to someone who
 * has paid. No script and no animation: what the site moves is still here (store-redesign.css). Server component.
 */
export function SiteFooter({ offer, checkoutId = "checkout" }: SiteFooterProps) {
  const copy = storeRedesign.footer;
  const { src, width } = logoImage(logoFile as string | StaticImageData, LOGO_HEIGHT);
  return (
    <footer className="ks-rd-foot">
      <div className="ks-rd-foot__card">
        {/* The wave: six stroked paths drawn at rest by the server (the site's script moves them); no script here. */}
        <svg className="ks-rd-foot__wave" aria-hidden="true" viewBox="0 0 1440 60" preserveAspectRatio="none">
          {WAVES.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </svg>
        <div className="ks-rd-foot__bubbles" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="ks-rd-wrap ks-rd-foot__in">
          <div className="ks-rd-foot__pitch">
            {/* A DS SVG as a plain <img>, as the DS Logo renders it (architecture §10). */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="ks-rd-foot__logo" src={src} alt={navigation.labels.logo} width={width} height={LOGO_HEIGHT} loading="lazy" />
            <div className="ks-rd-foot__cta">
              <a className="ks-rd-btn" href={`#${checkoutId}`}>
                {copy.cta}{" "}
                <span className="ks-rd-foot__arrow" aria-hidden="true">
                  →
                </span>
              </a>
              <p className="ks-rd-foot__price">
                {priceLines(offer.priceLine).map((line, i) => (
                  <Fragment key={line}>
                    {i > 0 && (
                      <>
                        {" "}
                        <br />
                      </>
                    )}
                    <RichText text={line} offer={offer} />
                  </Fragment>
                ))}
              </p>
            </div>
          </div>
          <nav className="ks-rd-foot__cols" aria-label={copy.navLabel}>
            {copy.columns.map((column) => (
              <div key={column.label}>
                <p className="ks-rd-foot__label">{column.label}</p>
                <ul>
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <a href={`${MARKETING_ORIGIN}${link.href}`}>{link.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="ks-rd-wrap ks-rd-foot__legal">
          <span>
            {copy.legal}
            <br />
            <small>{copy.address}</small>
          </span>
          <span className="ks-rd-foot__reach">
            <a href={SUPPORT_WHATSAPP_HREF} rel="noopener">
              {copy.reach.whatsapp}
            </a>{" "}
            · <a href={`mailto:${copy.reach.email}`}>{copy.reach.email}</a> ·{" "}
            <a href={`${MARKETING_ORIGIN}${copy.reach.grievance.href}`}>{copy.reach.grievance.label}</a>
          </span>
        </div>
        <p className="ks-rd-foot__word" aria-hidden="true">
          {Array.from(copy.word, (letter, i) => (
            <span key={i}>{letter}</span>
          ))}
        </p>
      </div>
    </footer>
  );
}
