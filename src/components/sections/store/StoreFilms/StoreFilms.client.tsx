"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ICON_ARROW_RIGHT, ICON_CARET_DOWN, ICON_CARET_LEFT, ICON_CARET_RIGHT, ICON_CARET_UP, ICON_PLAY, ICON_SPEAKER_HIGH, ICON_X } from "@/assets/icons.generated";
import { Glyph } from "@/components/ui/Icon/Glyph";

/* The store's films: a rail and a full-screen viewer (K-272, D081; spec section 5 rows 33 to 39; section 1 S5). A React port
 * of the three pieces of the PR #81 demo (store-demo/store-films.js, themselves trimmed copies of redesign/assets/js
 * product.js and main.js `initModal`), without Lenis, GSAP or any dependency:
 *   1. the rail: native scroll-snap, "1 of 7", Previous and Next (shown on fine pointers by the CSS), and a silent
 *      preview loop on a tile only while it is mostly on screen. A `<video>` exists nowhere at rest: one is mounted
 *      per tile in view, and never at all with `prefers-reduced-motion: reduce`;
 *   2. the viewer: tap a film and it plays full screen with sound; swipe, the arrows or the keys for the next; Back, Esc
 *      or "Close films" shut it and the page is exactly where it was (the B1 / D070 scroll contract: remember scrollY,
 *      `history.scrollRestoration = "manual"` before `pushState`, restore instantly on close, give the opener focus
 *      without scrolling, put scrollRestoration back the next frame). Its "Pre-order Khelu" closes the viewer and
 *      scrolls to the checkout. The dialog is the browser's `<dialog>` (focus trap, Esc, inert page);
 *   3. nothing else: no tracker is called from here and nothing is stored.
 * The films, their titles, captions and lengths are content (films.ts), read by the server part and handed in. */

export interface StoreFilm {
  readonly id: string;
  readonly title: string;
  readonly caption: string;
  readonly length: string;
  /** "Play film: {title}, {length}". */
  readonly playLabel: string;
  readonly poster: { readonly src: string; readonly width: number; readonly height: number };
  /** The film itself (shown full screen, with sound). */
  readonly video: string;
  /** A short silent loop of it, mounted only while the tile is mostly on screen. */
  readonly loop: string;
}

export interface StoreFilmsLabels {
  readonly previous: string;
  readonly next: string;
  readonly of: string;
  readonly consent: string;
  readonly viewer: {
    readonly label: string;
    readonly mute: string;
    readonly soundOn: string;
    readonly close: string;
    readonly hint: string;
    readonly order: string;
  };
}

export interface StoreFilmsIslandProps {
  readonly films: readonly StoreFilm[];
  readonly labels: StoreFilmsLabels;
  /** The section's heading block (eyebrow, h2, lead), rendered by the server part beside the rail's controls. */
  readonly head: ReactNode;
  /** The offer's price line as plain words ("₹499 today, refundable. ₹4,999 in total."), shown beside the viewer's button
   *  once a film has ended. */
  readonly price: string;
  /** Where the viewer's "Pre-order Khelu" goes: the checkout's id. */
  readonly checkoutId: string;
}

const POSTER_SIZES = "(max-width: 899px) 62vw, 260px";
const VIEWER_POSTER_SIZES = "(max-width: 640px) 100vw, 360px";

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
const behaviour = (): ScrollBehavior => (reducedMotion() ? "auto" : "smooth");

export function StoreFilmsIsland({ films, labels, head, price, checkoutId }: StoreFilmsIslandProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ index: 0, atStart: true, atEnd: false });
  const [looping, setLooping] = useState<ReadonlySet<string>>(() => new Set());

  /* 1 · The rail: the position line and the arrows follow the scroll. */
  const tileStep = useCallback(() => {
    const rail = railRef.current;
    const tiles = rail ? Array.from(rail.children) : [];
    const [first, second] = tiles as HTMLElement[];
    return first && second ? second.offsetLeft - first.offsetLeft : (rail?.clientWidth ?? 0);
  }, []);
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const update = () => {
      const max = rail.scrollWidth - rail.clientWidth;
      const step = tileStep() || 1;
      const index = max > 4 && rail.scrollLeft >= max - 4 ? films.length - 1 : Math.round(rail.scrollLeft / step);
      setPosition((now) => {
        const next = { index: Math.min(index, films.length - 1), atStart: rail.scrollLeft < 4, atEnd: rail.scrollLeft > max - 4 };
        return now.index === next.index && now.atStart === next.atStart && now.atEnd === next.atEnd ? now : next;
      });
    };
    rail.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      rail.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [films.length, tileStep]);
  const step = (direction: 1 | -1) => railRef.current?.scrollBy({ left: direction * tileStep(), behavior: behaviour() });

  /* Silent previews: a tile that is mostly on screen mounts its loop; one that is not unmounts it. Never with reduced motion. */
  useEffect(() => {
    const rail = railRef.current;
    if (!rail || reducedMotion() || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        setLooping((now) => {
          const next = new Set(now);
          for (const entry of entries) {
            const id = (entry.target as HTMLElement).dataset.film ?? "";
            if (entry.intersectionRatio > 0.8) next.add(id);
            else next.delete(id);
          }
          return next.size === now.size && [...next].every((id) => now.has(id)) ? now : next;
        });
      },
      { threshold: [0, 0.8], root: null },
    );
    for (const tile of Array.from(rail.children)) io.observe(tile);
    return () => io.disconnect();
  }, []);

  /* 2 · The viewer. State lives in refs (it is DOM and history work, not rendering); the open function is kept in a ref the
     tiles call. */
  const dialogRef = useRef<HTMLDialogElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const muteRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef<(index: number, from: HTMLElement) => void>(() => {});

  useEffect(() => {
    const dialog = dialogRef.current;
    const track = trackRef.current;
    const count = countRef.current;
    const hint = hintRef.current;
    const mute = muteRef.current;
    if (!dialog || !track || !count || !hint || !mute) return;
    const slides = Array.from(track.children) as HTMLElement[];
    const root = document.documentElement;
    const video = document.createElement("video");
    video.playsInline = true;
    video.setAttribute("playsinline", "");
    video.preload = "auto";
    let current = -1;
    let isOpen = false;
    let swiped = false;
    let opener: HTMLElement | null = null;
    let savedY = 0;
    let restoration: ScrollRestoration = "auto";
    let resume: HTMLVideoElement[] = [];

    const go = (index: number) => {
      if (index >= 0 && index < slides.length) track.scrollTo({ top: slides[index].offsetTop, behavior: behaviour() });
    };
    const syncMute = () => {
      mute.setAttribute("aria-pressed", String(video.muted));
      mute.setAttribute("aria-label", video.muted ? labels.viewer.soundOn : labels.viewer.mute);
    };
    const activate = (index: number) => {
      if (index === current || !isOpen) return;
      if (current >= 0) swiped = true;
      current = index;
      slides.forEach((slide, j) => slide.classList.toggle("is-on", j === index));
      slides[index].classList.remove("is-paused");
      slides[index].insertBefore(video, slides[index].querySelector(".ks-rd-reels__cap"));
      video.src = films[index].video;
      video.currentTime = 0;
      video.play()?.catch(() => slides[index].classList.add("is-paused"));
      count.textContent = `${index + 1} / ${films.length}`;
      dialog.classList.toggle("is-last", index === slides.length - 1);
      if (swiped) hint.classList.add("is-gone");
    };
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && activate(Number((e.target as HTMLElement).dataset.i))), { root: track, threshold: 0.6 });
    slides.forEach((slide) => io.observe(slide));

    const onTime = () => {
      const bar = slides[current]?.querySelector<HTMLElement>(".ks-rd-reels__bar b");
      if (bar && video.duration) bar.style.transform = `scaleX(${video.currentTime / video.duration})`;
    };
    const onEnded = () => dialog.classList.add("is-end");
    const onPlay = () => dialog.classList.remove("is-end");
    video.addEventListener("timeupdate", onTime);
    video.addEventListener("ended", onEnded);
    video.addEventListener("play", onPlay);

    const onTrackClick = (event: MouseEvent) => {
      const slide = (event.target as Element).closest<HTMLElement>(".ks-rd-reels__slide");
      if (!slide || Number(slide.dataset.i) !== current) return;
      if (video.paused) {
        video.play()?.catch(() => {});
        slide.classList.remove("is-paused");
      } else {
        video.pause();
        slide.classList.add("is-paused");
      }
    };
    track.addEventListener("click", onTrackClick);
    const onMute = () => {
      video.muted = !video.muted;
      syncMute();
    };
    mute.addEventListener("click", onMute);
    const stepButtons = Array.from(dialog.querySelectorAll<HTMLElement>("[data-step]"));
    const onStep = (event: Event) => go(current + Number((event.currentTarget as HTMLElement).dataset.step));
    stepButtons.forEach((button) => button.addEventListener("click", onStep));
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowDown" || event.key === "PageDown") {
        event.preventDefault();
        go(current + 1);
      }
      if (event.key === "ArrowUp" || event.key === "PageUp") {
        event.preventDefault();
        go(current - 1);
      }
    };
    dialog.addEventListener("keydown", onKey);

    const shut = () => {
      if (!isOpen) return;
      isOpen = false;
      video.pause();
      video.removeAttribute("src");
      video.load();
      video.remove();
      current = -1;
      dialog.classList.remove("is-end", "is-last");
      if (dialog.open) dialog.close();
      root.classList.remove("reels-open");
      resume.forEach((v) => v.play()?.catch(() => {}));
      // The page is exactly where it was: restored instantly, the opener refocused without scrolling.
      window.scrollTo({ top: savedY, behavior: "instant" });
      opener?.focus({ preventScroll: true });
      requestAnimationFrame(() => {
        history.scrollRestoration = restoration;
      });
    };
    const close = () => {
      if (history.state && history.state.reels) history.back();
      else shut();
    };
    const open = (index: number, from: HTMLElement) => {
      if (isOpen) return;
      isOpen = true;
      current = -1;
      swiped = false;
      hint.classList.remove("is-gone");
      opener = from;
      savedY = window.scrollY;
      resume = Array.from(document.querySelectorAll("video")).filter((v) => v !== video && !v.paused);
      resume.forEach((v) => v.pause());
      root.classList.add("reels-open");
      restoration = history.scrollRestoration;
      history.scrollRestoration = "manual";
      dialog.showModal();
      track.scrollTop = slides[index].offsetTop;
      activate(index); // inside the tap, so it may play with sound
      history.pushState({ reels: true }, ""); // the phone's Back button closes the films, not the page
    };
    openRef.current = open;

    const onPop = () => shut();
    window.addEventListener("popstate", onPop);
    const onCancel = (event: Event) => {
      event.preventDefault();
      close();
    };
    dialog.addEventListener("cancel", onCancel); // Esc
    const closeButton = dialog.querySelector<HTMLElement>("[data-close]");
    closeButton?.addEventListener("click", close);
    const order = dialog.querySelector<HTMLAnchorElement>("[data-order]");
    const toCheckout = () => {
      const target = document.getElementById(checkoutId);
      target?.scrollIntoView({ behavior: behaviour(), block: "start" });
      target?.focus({ preventScroll: true });
    };
    const onOrder = (event: Event) => {
      event.preventDefault();
      if (history.state && history.state.reels) {
        window.addEventListener("popstate", () => requestAnimationFrame(toCheckout), { once: true });
        history.back();
      } else {
        shut();
        toCheckout();
      }
    };
    order?.addEventListener("click", onOrder);
    syncMute();

    return () => {
      openRef.current = () => {};
      io.disconnect();
      video.removeEventListener("timeupdate", onTime);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("play", onPlay);
      track.removeEventListener("click", onTrackClick);
      mute.removeEventListener("click", onMute);
      stepButtons.forEach((button) => button.removeEventListener("click", onStep));
      dialog.removeEventListener("keydown", onKey);
      dialog.removeEventListener("cancel", onCancel);
      closeButton?.removeEventListener("click", close);
      order?.removeEventListener("click", onOrder);
      window.removeEventListener("popstate", onPop);
      if (isOpen) {
        video.pause();
        root.classList.remove("reels-open");
      }
    };
  }, [films, labels, checkoutId]);

  const counter = `${position.index + 1} ${labels.of} ${films.length}`;
  return (
    <>
      <div className="ks-rd-films__head">
        {head}
        <div className="ks-rd-rail__nav">
          <span className="ks-rd-rail__count" aria-live="polite">
            {counter}
          </span>
          <button type="button" className="ks-rd-rail__btn" aria-label={labels.previous} disabled={position.atStart} onClick={() => step(-1)}>
            <Glyph d={ICON_CARET_LEFT} />
          </button>
          <button type="button" className="ks-rd-rail__btn" aria-label={labels.next} disabled={position.atEnd} onClick={() => step(1)}>
            <Glyph d={ICON_CARET_RIGHT} />
          </button>
        </div>
      </div>
      <div className="ks-rd-rail" ref={railRef}>
        {films.map((film, index) => (
          <div className="ks-rd-film" id={film.id} key={film.id} data-film={film.id}>
            <button type="button" className="ks-rd-film__play" aria-label={film.playLabel} onClick={(event) => openRef.current(index, event.currentTarget)}>
              <Image src={film.poster.src} alt="" width={432} height={768} sizes={POSTER_SIZES} loading="lazy" />
              {looping.has(film.id) ? <video muted loop playsInline autoPlay preload="none" src={film.loop} tabIndex={-1} aria-hidden="true" /> : null}
              <span className="ks-rd-film__len" aria-hidden="true">
                {film.length}
              </span>
              <span className="ks-rd-film__icon" aria-hidden="true">
                <Glyph d={ICON_PLAY} />
              </span>
            </button>
            <h3>{film.title}</h3>
            <p>{film.caption}</p>
          </div>
        ))}
      </div>
      <p className="ks-rd-films__consent">{labels.consent}</p>

      <dialog className="ks-rd-reels has-order" ref={dialogRef} aria-label={labels.viewer.label}>
        <div className="ks-rd-reels__track" ref={trackRef}>
          {films.map((film, index) => (
            <section className="ks-rd-reels__slide" key={film.id} data-i={index} aria-label={`${film.title} (${index + 1} ${labels.of} ${films.length})`}>
              <Image className="ks-rd-reels__poster" src={film.poster.src} alt="" width={film.poster.width} height={film.poster.height} sizes={VIEWER_POSTER_SIZES} loading="lazy" />
              <div className="ks-rd-reels__cap">
                <h3>{film.title}</h3>
                <p>{film.caption}</p>
              </div>
              <i className="ks-rd-reels__bar">
                <b />
              </i>
            </section>
          ))}
        </div>
        <div className="ks-rd-reels__top">
          <span className="ks-rd-reels__count" ref={countRef} />
          <button type="button" className="ks-rd-reels__btn" ref={muteRef} aria-pressed="false" aria-label={labels.viewer.mute}>
            <Glyph d={ICON_SPEAKER_HIGH} className="ks-rd-reels__speaker" />
          </button>
          <button type="button" className="ks-rd-reels__btn" aria-label={labels.viewer.close} data-close>
            <Glyph d={ICON_X} />
          </button>
        </div>
        <div className="ks-rd-reels__nav">
          <button type="button" className="ks-rd-reels__btn" data-step="-1" aria-label={labels.previous}>
            <Glyph d={ICON_CARET_UP} />
          </button>
          <button type="button" className="ks-rd-reels__btn" data-step="1" aria-label={labels.next}>
            <Glyph d={ICON_CARET_DOWN} />
          </button>
        </div>
        <p className="ks-rd-reels__hint" ref={hintRef} aria-hidden="true">
          <span>↑</span> {labels.viewer.hint}
        </p>
        <div className="ks-rd-reels__cta">
          <a className="ks-rd-reels__order" href={`#${checkoutId}`} data-order>
            {labels.viewer.order} <Glyph d={ICON_ARROW_RIGHT} />
          </a>
          <p className="ks-rd-reels__price">{price}</p>
        </div>
      </dialog>
    </>
  );
}
