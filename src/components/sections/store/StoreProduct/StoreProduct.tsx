import { Photo } from "@/components/ui/Photo/Photo";
import { RichText } from "@/components/ui/RichText/RichText";
import type { ImageRef, Offer } from "@/content/types";
import { storeRedesign } from "@/content/en-IN/store/store-redesign";

export interface StoreProductProps {
  /** The store's offer for the live mode: the price, the split rows and the delivery line all come from it. */
  readonly offer: Offer;
  /** The store's own picture of Khelu (store-page.ts `top.image`: the DS front photo and its alt text). */
  readonly image: ImageRef;
  /** The card beside /thanks' card (K-272, D081, round 3): shown from 900 px only, its title an h2 (the page's h1 is the order's),
   *  and its picture lazy, so a phone never fetches it. The store page's own card leaves this off (its picture is the LCP). */
  readonly aside?: boolean;
}

/** Khelu's picture: a 120 px strip on phones, the card's 240 px from 900 px. */
const IMAGE_SIZES = "(max-width: 899px) 120px, 240px";

/**
 * What you are buying (K-272, D081; spec section 1 S0, section 5 rows 4 to 15; the PR #81 demo's `.prod` card): the picture,
 * the eyebrow, the page's one h1, the price and, in token mode, the split rows; in full mode the full price's own sentence
 * instead; then the perks. In token mode the later price stands struck through after the price (D084, the founder on
 * 12 December 2026: the DS later-price style with a red line, named "Later price" for screen readers; no "in total" and no
 * cap line). In full mode the price stands alone: there is nothing to strike. On a phone the card is a compact strip above the checkout (picture,
 * eyebrow, h1 and the price; the rows and the perks wait for 900 px); from 900 px it is the sticky left column.
 * Every amount is a `{price:…}` token filled from the offer the server priced; the delivery line is the offer's own,
 * so it follows the store's delivery source (D054). The picture is the page's LCP: eager, fetchpriority high, a small
 * `sizes`. Server component.
 */
export function StoreProduct({ offer, image, aside = false }: StoreProductProps) {
  const copy = storeRedesign.product;
  const token = offer.mode === "token";
  const Title = aside ? "h2" : "h1";
  return (
    <aside className={aside ? "ks-rd-prod ks-rd-prod--aside" : "ks-rd-prod"} aria-labelledby="ks-rd-prod-title">
      <div className="ks-rd-prod__pic">
        <Photo bare lcp={!aside} image={image} sizes={IMAGE_SIZES} className="ks-rd-prod__img" />
        {token ? (
          <span className="ks-rd-sticker" aria-hidden="true">
            {copy.sticker}
            <b>{offer.prices.headline}</b>
          </span>
        ) : null}
      </div>
      <div className="ks-rd-prod__text">
        <p className="ks-rd-eyebrow">{copy.eyebrow}</p>
        <Title className="ks-rd-prod__title" id="ks-rd-prod-title">
          {copy.title.lead}
          <span className="ks-rd-mark">{copy.title.mark}</span>
        </Title>
        <p className="ks-rd-price">
          <b>{offer.prices.headline}</b>
          {token ? (
            <>
              {" "}
              <s className="ks-rd-was">
                <span className="kh-sr">{copy.later} </span>
                {offer.prices.full}
              </s>
            </>
          ) : null}
        </p>
        {token ? (
          <ul className="ks-rd-split">
            {copy.split.map((row) => (
              <li key={row.label}>
                <span>{row.label}</span>
                <b>{offer.prices[row.price]}</b>
              </li>
            ))}
          </ul>
        ) : (
          <RichText as="p" className="ks-rd-fullline" text={offer.sentence} offer={offer} />
        )}
      </div>
      <ul className="ks-rd-perks">
        {copy.perks.map((perk) => (
          <li key={perk}>
            <RichText text={perk} offer={offer} />
          </li>
        ))}
      </ul>
    </aside>
  );
}
