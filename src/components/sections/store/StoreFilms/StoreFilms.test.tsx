import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { films } from "@/content/en-IN/films";
import { buildOffer } from "@/lib/offer/offer";
import { StoreFilms } from "./StoreFilms";

/* StoreFilms (K-272, D081; spec section 5 rows 33 to 39; section 1 S5): the rail and the full-screen viewer, from films.ts.
   jsdom has no layout, no scrolling and an incomplete <dialog>, so the browser's parts are stood in for and what is
   asserted is this component's own behaviour: what it draws, what it mounts and when, and the viewer's open and close. */

const offer = buildOffer("token");
const callbacks: IntersectionObserverCallback[] = [];
let reduced = false;
let scrollTo: ReturnType<typeof vi.fn>;
let hadDialog = true;

class CapturingObserver {
  constructor(callback: IntersectionObserverCallback) {
    callbacks.push(callback);
  }
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  takeRecords = () => [];
}

beforeEach(() => {
  callbacks.length = 0;
  reduced = false;
  vi.stubGlobal("IntersectionObserver", CapturingObserver);
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: reduced && query.includes("reduce"), media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  scrollTo = vi.fn();
  vi.stubGlobal("scrollTo", scrollTo);
  Element.prototype.scrollTo = vi.fn() as unknown as typeof Element.prototype.scrollTo;
  Element.prototype.scrollBy = vi.fn() as unknown as typeof Element.prototype.scrollBy;
  Element.prototype.scrollIntoView = vi.fn() as unknown as typeof Element.prototype.scrollIntoView;
  hadDialog = "showModal" in HTMLDialogElement.prototype;
  HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  });
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    this.removeAttribute("open");
  });
  HTMLMediaElement.prototype.play = vi.fn(() => Promise.resolve()) as unknown as typeof HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.pause = vi.fn();
  HTMLMediaElement.prototype.load = vi.fn();
});

afterEach(() => {
  document.documentElement.className = "";
  vi.unstubAllGlobals();
  if (!hadDialog) delete (HTMLDialogElement.prototype as { showModal?: unknown }).showModal;
});

const tiles = (container: HTMLElement) => Array.from(container.querySelectorAll<HTMLElement>(".ks-rd-film"));
const dialog = (container: HTMLElement) => container.querySelector("dialog")!;

describe("the rail", () => {
  it("shows the seven films from films.ts, in order, with their titles, captions, lengths and play labels", () => {
    const { container } = render(<StoreFilms offer={offer} checkoutId="checkout" />);
    expect(tiles(container)).toHaveLength(7);
    tiles(container).forEach((tile, i) => {
      const film = films[i];
      expect(tile.id).toBe(film.id);
      expect(tile.querySelector("h3")!.textContent).toBe(film.chip);
      expect(tile.querySelector("p")!.textContent).toBe(film.caption);
      expect(tile.querySelector(".ks-rd-film__len")!.textContent).toBe(film.duration);
      expect(within(tile).getByRole("button", { name: `Play film: ${film.chip}, ${film.duration}` })).toBeInTheDocument();
      const img = tile.querySelector("img")!;
      expect(img.getAttribute("loading")).toBe("lazy");
      expect(img).toHaveAttribute("width");
      expect(img).toHaveAttribute("height");
    });
    expect(films.map((f) => f.chip)).toEqual(["Learning by asking", "Real families", "In a parent’s words", "A mother joins in", "Counting out loud", "Two languages", "A father’s view"]);
  });

  it("names the section, with its live words and the consent line", () => {
    const { container } = render(<StoreFilms offer={offer} checkoutId="checkout" />);
    expect(screen.getByRole("region", { name: "Real children, real families." })).toBeInTheDocument();
    expect(container.querySelector(".ks-rd-eyebrow")!.textContent).toBe("Seven films");
    expect(container.querySelector(".ks-rd-lead")!.textContent).toBe("Watch the children do the thinking. Then hear from two of their parents.");
    expect(container.querySelector(".ks-rd-films__consent")!.textContent).toBe("Shared with each family’s written consent.");
  });

  it("counts the films, 1 of 7 first, with Previous disabled and Next ready while there is more to scroll to", () => {
    // jsdom lays nothing out: give the rail a width wider than its box, as seven tiles are on every screen up to a wide one.
    const widths = { scrollWidth: 2000, clientWidth: 400 };
    for (const [name, value] of Object.entries(widths)) Object.defineProperty(HTMLElement.prototype, name, { configurable: true, get: () => value });
    const { container } = render(<StoreFilms offer={offer} checkoutId="checkout" />);
    for (const name of Object.keys(widths)) delete (HTMLElement.prototype as unknown as Record<string, unknown>)[name];
    expect(container.querySelector(".ks-rd-rail__count")!.textContent).toBe("1 of 7");
    expect(screen.getByRole("button", { name: "Previous film" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next film" })).toBeEnabled();
  });

  it("has no <video> in the HTML or at rest, and no film is fetched", () => {
    const { container } = render(<StoreFilms offer={offer} checkoutId="checkout" />);
    expect(container.querySelector(".ks-rd-rail video")).toBeNull();
    expect(container.querySelector("dialog video")).toBeNull();
  });
});

describe("the silent previews", () => {
  /** The rail's observer is the first one the component makes; the viewer's is the second. */
  const see = (tile: Element, ratio: number) => {
    act(() => callbacks[0]([{ target: tile, intersectionRatio: ratio, isIntersecting: ratio > 0 } as unknown as IntersectionObserverEntry], {} as IntersectionObserver));
  };

  it("mounts one muted looping video per tile that is mostly on screen, and takes it away when the tile leaves", () => {
    const { container } = render(<StoreFilms offer={offer} checkoutId="checkout" />);
    const [first, second] = tiles(container);
    see(first, 0.9);
    const video = first.querySelector("video")!;
    expect(video).not.toBeNull();
    expect(video.getAttribute("src")).toBe(`/video/loops/${films[0].id}-loop.mp4`);
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.getAttribute("aria-hidden")).toBe("true");
    expect(second.querySelector("video")).toBeNull();
    see(first, 0.2);
    expect(first.querySelector("video")).toBeNull();
  });

  it("never mounts a loop with reduced motion", () => {
    reduced = true;
    const { container } = render(<StoreFilms offer={offer} checkoutId="checkout" />);
    expect(callbacks.length).toBe(1); // only the viewer's observer exists
    expect(container.querySelector(".ks-rd-rail video")).toBeNull();
  });
});

describe("the viewer", () => {
  it("is a closed dialog named Films with one slide per film, each carrying its title, caption and position", () => {
    const { container } = render(<StoreFilms offer={offer} checkoutId="checkout" />);
    const viewer = dialog(container);
    expect(viewer).not.toHaveAttribute("open");
    expect(viewer.getAttribute("aria-label")).toBe("Films");
    const slides = Array.from(viewer.querySelectorAll(".ks-rd-reels__slide"));
    expect(slides.map((s) => s.getAttribute("aria-label"))).toEqual(films.map((f, i) => `${f.chip} (${i + 1} of 7)`));
    expect(slides.map((s) => s.querySelector(".ks-rd-reels__cap p")!.textContent)).toEqual(films.map((f) => f.caption));
    expect(within(viewer).getByRole("button", { name: "Close films", hidden: true })).toBeInTheDocument();
    expect(within(viewer).getByRole("button", { name: "Mute", hidden: true })).toBeInTheDocument();
    expect(viewer.querySelector(".ks-rd-reels__hint")!.textContent).toBe("↑ Swipe up for the next film");
  });

  it("opens on the film tapped: the page is locked, a history entry is pushed, the film plays with sound", async () => {
    const user = userEvent.setup();
    const push = vi.spyOn(history, "pushState");
    const { container } = render(<StoreFilms offer={offer} checkoutId="checkout" />);
    await user.click(within(tiles(container)[2]).getByRole("button"));
    const viewer = dialog(container);
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledTimes(1);
    expect(viewer).toHaveAttribute("open");
    expect(document.documentElement.classList.contains("reels-open")).toBe(true);
    expect(push).toHaveBeenCalledWith({ reels: true }, "");
    const video = viewer.querySelector("video")!;
    expect(video.getAttribute("src")).toBe(films[2].video);
    expect(video.muted).toBe(false); // a film the parent asked for plays with sound
    expect(viewer.querySelector(".ks-rd-reels__count")!.textContent).toBe("3 / 7");
    expect(video.closest(".ks-rd-reels__slide")!.getAttribute("data-i")).toBe("2");
  });

  it("Close films shuts it: the page is where it was, the tile has focus, the lock is off", async () => {
    const user = userEvent.setup();
    const { container } = render(<StoreFilms offer={offer} checkoutId="checkout" />);
    const opener = within(tiles(container)[1]).getByRole("button");
    await user.click(opener);
    await user.click(within(dialog(container)).getByRole("button", { name: "Close films", hidden: true }));
    await waitFor(() => expect(dialog(container)).not.toHaveAttribute("open"));
    expect(document.documentElement.classList.contains("reels-open")).toBe(false);
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "instant" });
    expect(document.activeElement).toBe(opener);
    expect(dialog(container).querySelector("video")).toBeNull();
  });

  it("Esc (the dialog's cancel) closes it the same way, and does not leave the page", async () => {
    const user = userEvent.setup();
    const { container } = render(<StoreFilms offer={offer} checkoutId="checkout" />);
    await user.click(within(tiles(container)[0]).getByRole("button"));
    const cancel = new Event("cancel", { cancelable: true });
    act(() => {
      dialog(container).dispatchEvent(cancel);
    });
    expect(cancel.defaultPrevented).toBe(true);
    await waitFor(() => expect(dialog(container)).not.toHaveAttribute("open"));
  });

  it("the mute button flips between Mute and Sound on", async () => {
    const user = userEvent.setup();
    const { container } = render(<StoreFilms offer={offer} checkoutId="checkout" />);
    await user.click(within(tiles(container)[0]).getByRole("button"));
    const mute = within(dialog(container)).getByRole("button", { name: "Mute", hidden: true });
    await user.click(mute);
    expect(mute).toHaveAttribute("aria-pressed", "true");
    expect(mute).toHaveAttribute("aria-label", "Sound on");
    await user.click(mute);
    expect(mute).toHaveAttribute("aria-label", "Mute");
  });

  it("Pre-order Khelu closes the viewer and brings the checkout into view, focused", async () => {
    const user = userEvent.setup();
    const checkout = document.createElement("section");
    checkout.id = "checkout";
    checkout.tabIndex = -1;
    document.body.appendChild(checkout);
    const { container } = render(<StoreFilms offer={offer} checkoutId="checkout" />);
    await user.click(within(tiles(container)[0]).getByRole("button"));
    const order = within(dialog(container)).getByRole("link", { name: /Pre-order Khelu/, hidden: true });
    expect(order).toHaveAttribute("href", "#checkout");
    await user.click(order);
    await waitFor(() => expect(Element.prototype.scrollIntoView).toHaveBeenCalled());
    expect(dialog(container)).not.toHaveAttribute("open");
    expect(document.activeElement).toBe(checkout);
    checkout.remove();
  });

  it("shows the offer's price line beside the button, for when a film has ended", () => {
    const { container } = render(<StoreFilms offer={offer} checkoutId="checkout" />);
    expect(container.querySelector(".ks-rd-reels__price")!.textContent).toBe("₹499 today, refundable. ₹4,999 in total.");
  });

  it("the film's own Next and Previous scroll the track by one slide", async () => {
    const user = userEvent.setup();
    const { container } = render(<StoreFilms offer={offer} checkoutId="checkout" />);
    await user.click(within(tiles(container)[0]).getByRole("button"));
    fireEvent.click(within(dialog(container)).getByRole("button", { name: "Next film", hidden: true }));
    expect(Element.prototype.scrollTo).toHaveBeenCalled();
  });
});
