import type { StaticImageData } from "next/image";
import logoFile from "@ds/assets/Logo/kheelona-logo.svg";
import { ICON_ARROW_RIGHT } from "@/assets/icons.generated";
import { Glyph } from "@/components/ui/Icon/Glyph";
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

/**
 * The kheelona.com footer on the store (K-272, D081; spec section 5 rows 42 to 46; redesign/pages/_shell/footer.html),
 * WITHOUT "We make AI toys that develop brains." (the founder, 11 December: removed on the store only). The logo, the
 * "Pre-order Khelu" button, which scrolls to the checkout on this page, and the offer's price line; the Khelu, Read and
 * Help columns, every link absolute to the marketing site of this build (MARKETING_ORIGIN, so beta links to beta); the
 * legal line, the address, WhatsApp, the email and the grievance officer; and the big "kheelona" word, decoration only.
 * Rendered at PAGE level on the store's first page, above the payments line and the store footer, never in StoreShell:
 * the store layout's rendered contract pins exactly five policy links (checkout-jsx-contract, store-layout.json), and
 * this footer carries six more matching paths. Never on /thanks: its button would offer a second purchase to someone who
 * has paid. The wave and the drifting bubbles of the site's footer are a still gradient here (CSS only). Server component.
 */
export function SiteFooter({ offer, checkoutId = "checkout" }: SiteFooterProps) {
  const copy = storeRedesign.footer;
  const { src, width } = logoImage(logoFile as string | StaticImageData, LOGO_HEIGHT);
  return (
    <footer className="ks-rd-foot">
      <div className="ks-rd-foot__card">
        <div className="ks-rd-foot__wave" aria-hidden="true" />
        <div className="ks-rd-wrap ks-rd-foot__in">
          <div className="ks-rd-foot__pitch">
            {/* A DS SVG as a plain <img>, as the DS Logo renders it (architecture §10). */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="ks-rd-foot__logo" src={src} alt={navigation.labels.logo} width={width} height={LOGO_HEIGHT} loading="lazy" />
            <div className="ks-rd-foot__cta">
              <a className="ks-rd-btn" href={`#${checkoutId}`}>
                {copy.cta} <Glyph d={ICON_ARROW_RIGHT} />
              </a>
              <RichText as="p" className="ks-rd-foot__price" text={offer.priceLine} offer={offer} />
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
          {copy.word}
        </p>
      </div>
    </footer>
  );
}
