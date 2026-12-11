import { films } from "@/content/en-IN/films";
import { storeRedesign } from "@/content/en-IN/store/store-redesign";
import type { Offer } from "@/content/types";
import { toPlainText } from "@/lib/content/plain-text";
import { StoreFilmsIsland, type StoreFilm } from "./StoreFilms.client";

export interface StoreFilmsProps {
  /** The store's offer: its price line is what the viewer shows beside "Pre-order Khelu" once a film has ended. */
  readonly offer: Offer;
  /** The id the viewer's "Pre-order Khelu" scrolls to. */
  readonly checkoutId: string;
}

/** Where the silent previews live: the redesign's seven short loops (redesign/assets/video), served from public/. */
const LOOPS = "/video/loops";

/** The seven films as the island takes them: titles, captions and lengths exactly as live (films.ts), the posters and the
 *  films at their live addresses under /video/moments/. */
const storeFilms: readonly StoreFilm[] = films.map((film) => {
  const { poster } = film;
  /* Every film's poster is a path with its own size (films.ts `film()`); a static import would not be a path the island can
     hand next/image as a plain string. */
  if (!("width" in poster) || typeof poster.src !== "string") throw new Error(`StoreFilms: the poster of ${film.id} must be a sized path`);
  return {
    id: film.id,
    title: film.chip,
    caption: film.caption,
    length: film.duration,
    playLabel: `Play film: ${film.chip}, ${film.duration}`,
    poster: { src: poster.src, width: poster.width, height: poster.height },
    video: film.video,
    loop: `${LOOPS}/${film.id}-loop.mp4`,
  };
});

/**
 * The seven films (K-272, D081; spec section 5 rows 33 to 39; section 1 S5): eyebrow, heading and lead (live words), then
 * the rail and the full-screen viewer, which are the client island (`StoreFilms.client.tsx`, native scroll-snap, no
 * dependency). This server part draws the section and its heading block and hands the island the films from `films.ts`,
 * the one source of the seven. No `<video>` is in the HTML: a silent loop mounts per tile only while it is on screen, and the
 * film itself only when the viewer opens. Server component.
 */
export function StoreFilms({ offer, checkoutId }: StoreFilmsProps) {
  const copy = storeRedesign.films;
  return (
    <section className="ks-rd-films" id="films" aria-labelledby="ks-rd-films-title">
      <div className="ks-rd-wrap">
        <StoreFilmsIsland
          films={storeFilms}
          labels={{ previous: copy.previous, next: copy.next, of: copy.of, consent: copy.consent, viewer: copy.viewer }}
          price={toPlainText(offer.priceLine, offer)}
          checkoutId={checkoutId}
          head={
            <div className="ks-rd-shead">
              <p className="ks-rd-eyebrow">{copy.eyebrow}</p>
              <h2 className="ks-rd-h2" id="ks-rd-films-title">
                {copy.heading.lead}
                <span className="ks-rd-mark ks-rd-mark--mint">{copy.heading.mark}</span>
              </h2>
              <p className="ks-rd-lead">{copy.lead}</p>
            </div>
          }
        />
      </div>
    </section>
  );
}
