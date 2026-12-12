import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StoreFilms } from "@/components/sections/store/StoreFilms/StoreFilms";
import { films } from "@/content/en-IN/films";
import { buildOffer } from "@/lib/offer/offer";
import { ROOT, readRepoFile } from "./e2e/support/repo";

/**
 * K-272 (D081; spec section 5 rows 33 to 39, section 8): the store's films. The interaction (open, next, close, Esc, mute, Pre-order
 * Khelu, focus and scroll restored) is held beside the component, in StoreFilms.test.tsx; this file holds what the page owes
 * around it: the seven tiles ARE films.ts (one source, nothing retyped), every file the page can ask for exists and is the size
 * the budget assumed, no <video> exists at rest, and with reduced motion no silent loop is ever started, however much of a tile
 * is on screen.
 */

const offer = buildOffer("token");
const observers: IntersectionObserverCallback[] = [];
let reduced = false;

beforeEach(() => {
  observers.length = 0;
  reduced = false;
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: IntersectionObserverCallback) {
        observers.push(callback);
      }
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
      takeRecords = () => [];
    },
  );
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: reduced && query.includes("reduce"), media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
});
afterEach(() => vi.unstubAllGlobals());

describe("the seven tiles are films.ts", () => {
  it("in its order, with its titles, captions, lengths and poster paths, and no <video> at rest", () => {
    const { container } = render(<StoreFilms offer={offer} checkoutId="checkout" />);
    const tiles = Array.from(container.querySelectorAll(".ks-rd-film"));
    expect(tiles.map((t) => t.id)).toEqual(films.map((f) => f.id));
    expect(tiles.map((t) => t.querySelector("h3")!.textContent)).toEqual(films.map((f) => f.chip));
    expect(tiles.map((t) => t.querySelector("p")!.textContent)).toEqual(films.map((f) => f.caption));
    expect(tiles.map((t) => t.querySelector(".ks-rd-film__len")!.textContent)).toEqual(films.map((f) => f.duration));
    // D084: the site's posters (redesign/assets/img/poster-<id>.webp), not the films' first frames.
    tiles.forEach((t, i) => expect(t.querySelector("img")!.getAttribute("src")).toMatch(new RegExp(`poster-${films[i]!.id}\\.webp`)));
    expect(container.querySelector("video")).toBeNull();
  });

  it("the viewer's slides are the same seven, in the same order", () => {
    const { container } = render(<StoreFilms offer={offer} checkoutId="checkout" />);
    const slides = Array.from(container.querySelectorAll(".ks-rd-reels__slide"));
    expect(slides.map((s) => s.querySelector("h3")!.textContent)).toEqual(films.map((f) => f.chip));
    slides.forEach((s, i) => expect(s.querySelector("img")!.getAttribute("src")).toMatch(new RegExp(`poster-${films[i]!.id}\\.webp`)));
  });
});

describe("with reduced motion no loop is ever started", () => {
  const see = (tile: Element, ratio: number) =>
    act(() => observers.forEach((cb) => cb([{ target: tile, intersectionRatio: ratio, isIntersecting: true } as unknown as IntersectionObserverEntry], {} as IntersectionObserver)));

  it("a tile fully on screen mounts a silent loop in the ordinary case...", () => {
    const { container } = render(<StoreFilms offer={offer} checkoutId="checkout" />);
    see(container.querySelector(".ks-rd-film")!, 1);
    expect(container.querySelectorAll(".ks-rd-rail video")).toHaveLength(1);
  });

  it("...and none with prefers-reduced-motion, whatever is on screen", () => {
    reduced = true;
    const { container } = render(<StoreFilms offer={offer} checkoutId="checkout" />);
    for (const tile of Array.from(container.querySelectorAll(".ks-rd-film"))) see(tile, 1);
    expect(container.querySelectorAll("video")).toHaveLength(0);
    expect(container.querySelectorAll("[src$='-loop.mp4']")).toHaveLength(0);
  });
});

describe("the files the page can ask for exist, at the size the budget assumed", () => {
  const file = (path: string) => join(ROOT, path);

  it.each(films.map((f) => f.id))("%s: the poster, the film and its loop are in public/", (id) => {
    for (const path of [`public/video/moments/${id}.jpg`, `public/video/moments/${id}.mp4`, `public/video/loops/${id}-loop.mp4`]) {
      expect(existsSync(file(path)), path).toBe(true);
    }
  });

  it("the seven loops are the redesign's own, byte for byte, and about 1.2 MB in all (fetched only for a tile on screen)", () => {
    let total = 0;
    for (const f of films) {
      const mine = readFileSync(file(`public/video/loops/${f.id}-loop.mp4`));
      const origin = readFileSync(file(`redesign/assets/video/${f.id}-loop.mp4`));
      expect(mine.equals(origin), f.id).toBe(true);
      expect(mine.length, f.id).toBeLessThan(300_000);
      total += mine.length;
    }
    expect(total).toBeLessThan(1_300_000);
  });

  it("the two redesign fonts are in public/redesign-fonts and the stylesheet swaps them in (font-display: swap), and only the two redesigned routes preload them", () => {
    for (const name of ["glory-var-latin.woff2", "instrument-sans-var-latin.woff2"]) {
      expect(statSync(file(`public/redesign-fonts/${name}`)).size, name).toBeGreaterThan(20_000);
      expect(readFileSync(file(`public/redesign-fonts/${name}`)).equals(readFileSync(file(`redesign/assets/fonts/${name}`))), name).toBe(true);
    }
    const css = readRepoFile("src/components/sections/store/StoreRedesign/store-redesign.css");
    const faces = css.match(/@font-face[^}]+}/g) ?? [];
    const webFonts = faces.filter((face) => /font-family: "(?:Glory|Instrument Sans)";/.test(face));
    expect(webFonts).toHaveLength(2);
    for (const face of webFonts) {
      expect(face).toContain("font-display: swap");
      expect(face).toMatch(/url\("\/redesign-fonts\//);
    }
    expect(readRepoFile("src/app/layout.tsx")).not.toContain("redesign-fonts");
    /* The preloads (K-272, D081; the gate's CLS fix; each page's test holds that it emits them) are the two pages' own, never the root layout's: store `/` and /thanks render
       <RedesignFontPreloads />, no other route file does, and the component names exactly the two files the stylesheet declares. */
    const preloader = readRepoFile("src/components/sections/store/StoreRedesign/RedesignFontPreloads.tsx");
    for (const name of ["glory-var-latin.woff2", "instrument-sans-var-latin.woff2"]) expect(preloader, name).toContain(`/redesign-fonts/${name}`);
    expect(readRepoFile("src/app/store/page.tsx")).toContain("<RedesignFontPreloads />");
    expect(readRepoFile("src/app/store/thanks/page.tsx")).toContain("<RedesignFontPreloads />");
    for (const other of ["src/app/layout.tsx", "src/app/store/layout.tsx", "src/app/store/e/[event]/page.tsx"]) {
      expect(readRepoFile(other), other).not.toMatch(/RedesignFontPreloads|redesign-fonts/);
    }
  });
});
