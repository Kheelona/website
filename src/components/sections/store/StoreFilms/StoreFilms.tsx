import type { StaticImageData } from "next/image";
import posterFirstConversations from "../../../../../redesign/assets/img/poster-first-conversations.webp";
import posterLearningByAsking from "../../../../../redesign/assets/img/poster-learning-by-asking.webp";
import posterAFatherSpeaks from "../../../../../redesign/assets/img/poster-a-father-speaks.webp";
import posterAMotherJoinsIn from "../../../../../redesign/assets/img/poster-a-mother-joins-in.webp";
import posterAParentSpeaks from "../../../../../redesign/assets/img/poster-a-parent-speaks.webp";
import posterAStoryInTwoLanguages from "../../../../../redesign/assets/img/poster-a-story-in-two-languages.webp";
import posterCountingOutLoud from "../../../../../redesign/assets/img/poster-counting-out-loud.webp";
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
/** D084: the store's films show the posters kheelona.com's product page shows (the PR #81 demo's: redesign/assets/img/
 *  poster-*.webp, 432 x 768), not the films' first frames. Imported, so each is a hashed path with its size. */
const POSTERS: Readonly<Record<string, StaticImageData>> = {
  "learning-by-asking": posterLearningByAsking,
  "first-conversations": posterFirstConversations,
  "a-parent-speaks": posterAParentSpeaks,
  "a-mother-joins-in": posterAMotherJoinsIn,
  "counting-out-loud": posterCountingOutLoud,
  "a-story-in-two-languages": posterAStoryInTwoLanguages,
  "a-father-speaks": posterAFatherSpeaks,
};

/** Every poster is 432 x 768 (the site's own files); a test's asset import can be a bare path, so the size is stated here. */
const POSTER_SIZE = { width: 432, height: 768 } as const;

const storeFilms: readonly StoreFilm[] = films.map((film) => {
  const imported: StaticImageData | string | undefined = POSTERS[film.id];
  if (!imported) throw new Error(`StoreFilms: no poster for ${film.id}`);
  const poster = typeof imported === "string" ? { src: imported, ...POSTER_SIZE } : imported;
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
