/* Product page (/products/kheelu). Loads after main.min.js and pages.js.
 * Works without motion: tabs, the four-step stage, the film rail. With motion: headings rise word by word as they
 * scroll in, the films preview on hover (in view on touch), the languages light up in turn, gentle parallax.
 * Transform/opacity only; prefers-reduced-motion → final states, no loops. */
(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches || !window.gsap;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Folds (details in full, comparison, modes): plain <details>, closed; the heading block is the summary ----------
     Native open and close need no script. This only (1) opens a fold when a link or the address points inside it (main.js's
     smooth-scroll click handler measures its target, so a capture listener opens the fold first), and (2) re-measures the
     scroll triggers below once a fold has opened or closed, after the paint, so the tap itself never waits for it. */
  const folds = $$(".pdp-fold, .pdp-faq__more");
  if (folds.length) {
    const byHash = (h) => { try { return document.getElementById(decodeURIComponent(h.slice(1))); } catch { return null; } };
    const openFor = (el) => { const d = el && el.closest(".pdp-fold, .pdp-faq__more"); if (d && !d.open) { d.open = true; return true; } return false; };
    document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest('a[href^="#"]'); if (a && a.hash.length > 1) openFor(byHash(a.hash)); }, true);
    if (location.hash.length > 1) openFor(byHash(location.hash));
    addEventListener("hashchange", () => { const t = byHash(location.hash); if (openFor(t)) requestAnimationFrame(() => t.scrollIntoView()); });
    let pending = 0;
    const remeasure = () => { if (!window.ScrollTrigger || pending) return; pending = setTimeout(() => (window.requestIdleCallback || setTimeout)(() => { pending = 0; ScrollTrigger.refresh(); }, { timeout: 600 }), 300); };
    folds.forEach((d) => d.addEventListener("toggle", remeasure));
  }

  /* ---------- Example conversations: three tabs, one chat (roving tabindex, arrow keys) ---------- */
  const tabs = $("[data-tabs]");
  if (tabs) {
    const btns = $$('[role="tab"]', tabs);
    const pill = document.createElement("i"); pill.className = "pdp-tabs__pill"; pill.setAttribute("aria-hidden", "true"); tabs.prepend(pill);
    let cur = btns[0];
    const place = () => { const s = tabs.style; s.setProperty("--px", cur.offsetLeft + "px"); s.setProperty("--pw", cur.offsetWidth + "px"); s.setProperty("--py", cur.offsetTop + "px"); s.setProperty("--ph", cur.offsetHeight + "px"); };
    const select = (b, opts = {}) => {
      cur = b;
      btns.forEach((x) => { const on = x === b; x.setAttribute("aria-selected", String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute("aria-controls")).hidden = !on; });
      place();
      if (opts.focus) b.focus();
      if (opts.animate && !reduced) gsap.fromTo($$(".pdp-msg", document.getElementById(b.getAttribute("aria-controls"))), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out", stagger: 0.22 });
    };
    btns.forEach((b, i) => {
      b.addEventListener("click", () => b !== cur && select(b, { animate: true }));
      b.addEventListener("keydown", (e) => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (e.key === "Home" || e.key === "End") { e.preventDefault(); select(btns[e.key === "Home" ? 0 : btns.length - 1], { focus: true, animate: true }); return; }
        if (!d) return; e.preventDefault(); select(btns[(i + d + btns.length) % btns.length], { focus: true, animate: true });
      });
    });
    pill.style.transition = "none"; select(cur); requestAnimationFrame(() => (pill.style.transition = ""));
    addEventListener("resize", place); document.fonts?.ready.then(place);
    // The first chat plays in once, when it scrolls into view.
    if (!reduced) { const first = $$(".pdp-msg", $("[data-chat] [role='tabpanel']:not([hidden])")); gsap.set(first, { opacity: 0, y: 18 }); ScrollTrigger.create({ trigger: "[data-chat]", start: "top 75%", once: true, onEnter: () => gsap.to(first, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.35 }) }); }
  }

  /* ---------- Four steps: whichever step crosses the middle of the window drives Khelu's stage ---------- */
  const stage = $("[data-stage]"); const steps = $$("[data-steps-list] > li");
  if (stage && steps.length && "IntersectionObserver" in window) {
    const set = (n) => { if (stage.dataset.state === n) return; stage.dataset.state = n; steps.forEach((li) => li.classList.toggle("is-on", li.dataset.step === n)); };
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && set(e.target.dataset.step)), { rootMargin: "-48% 0px -48% 0px" });
    steps.forEach((li) => io.observe(li));
  }

  /* ---------- Films: arrows, a counter, and previews ---------- */
  const rail = $("[data-rail-track]");
  if (rail) {
    const films = $$(".film", rail); const count = $("[data-rail-count]"); const [prev, next] = $$("[data-rail]");
    const stepW = () => (films[1] ? films[1].offsetLeft - films[0].offsetLeft : rail.clientWidth);
    $$("[data-rail]").forEach((b) => b.addEventListener("click", () => rail.scrollBy({ left: +b.dataset.rail * stepW(), behavior: reduced ? "auto" : "smooth" })));
    const upd = () => {
      const max = rail.scrollWidth - rail.clientWidth; const i = max > 4 && rail.scrollLeft >= max - 4 ? films.length - 1 : Math.round(rail.scrollLeft / stepW());
      count.textContent = `${Math.min(films.length, i + 1)} of ${films.length}`;
      prev.disabled = rail.scrollLeft < 4; next.disabled = rail.scrollLeft > max - 4;
    };
    rail.addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd();
    if (!reduced) {
      const loop = (v) => { if (!v.src) v.src = v.dataset.loop; v.play().catch(() => {}); };
      if (fine) films.forEach((f) => { const p = $(".film__play", f), v = $("video", f); p.addEventListener("pointerenter", () => loop(v)); p.addEventListener("pointerleave", () => v.pause()); });
      else { const io = new IntersectionObserver((es) => es.forEach((e) => (e.intersectionRatio > 0.8 ? loop(e.target) : e.target.pause())), { threshold: [0, 0.8] }); $$("video", rail).forEach((v) => io.observe(v)); }
    }
  }

  /* ---------- Gallery (D086): a native swipe row; the counter, dots, arrows and thumbnails follow the photo in view ----------
     Works without motion and without GSAP. A film slide plays its silent 6 s loop only while it is the photo in view (never
     with reduced motion); "Watch the film" opens that film in the page's own viewer by pressing its card in #films, so the
     viewer's list, order and titles stay the films section's. */
  const gal = $("[data-gal]");
  if (gal) {
    const track = $("[data-gal-track]", gal), slides = $$(".pdp-gal__slide", track);
    const count = $("[data-gal-count]", gal), dots = $$(".pdp-gal__dots i", gal), thumbs = $$("[data-gal-to]", gal);
    const [prev, next] = $$("[data-gal-step]", gal);
    let cur = 0, inView = false;
    const stepW = () => (slides[1] ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth);
    const go = (i) => { i = Math.max(0, Math.min(slides.length - 1, i)); track.scrollTo({ left: slides[i].offsetLeft - slides[0].offsetLeft, behavior: reduced ? "auto" : "smooth" }); };
    const play = () => slides.forEach((s, i) => {
      const v = $("video", s); if (!v) return;
      if (i === cur && inView && !reduced) { if (!v.src) v.src = v.dataset.galLoop; v.play().then(() => v.classList.add("is-on")).catch(() => {}); }
      else if (v.src) { v.pause(); v.classList.remove("is-on"); }
    });
    const upd = () => {
      const max = track.scrollWidth - track.clientWidth;
      const i = max > 4 && track.scrollLeft >= max - 4 ? slides.length - 1 : Math.round(track.scrollLeft / stepW());
      if (prev) { prev.disabled = track.scrollLeft < 4; next.disabled = track.scrollLeft > max - 4; }
      if (i === cur && count.dataset.ready) return;
      cur = i; count.dataset.ready = "1"; count.textContent = `${i + 1} / ${slides.length}`;
      dots.forEach((d, j) => d.classList.toggle("is-on", j === i));
      thumbs.forEach((t, j) => (j === i ? t.setAttribute("aria-current", "true") : t.removeAttribute("aria-current")));
      play();
    };
    track.addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd);
    $$("[data-gal-step]", gal).forEach((b) => b.addEventListener("click", () => go(cur + +b.dataset.galStep)));
    thumbs.forEach((t) => t.addEventListener("click", () => go(+t.dataset.galTo)));
    track.addEventListener("keydown", (e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); go(cur + d); } });
    $$("[data-gal-film]", gal).forEach((b) => b.addEventListener("click", () => { const f = document.querySelector(`#${b.dataset.galFilm} [data-video]`); if (f) f.click(); }));
    if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { inView = e.isIntersecting; play(); }, { threshold: 0.5 }).observe(track);
    upd();
    // Skip and WhatsApp step aside while any of the page's own Pre-order buttons is on screen (top box and section buttons).
    const ctas = $$(".pdp-bb__cta, .pdp-cta .btn");
    if (ctas.length && "IntersectionObserver" in window) {
      const seen = new Set();
      const io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))); document.documentElement.classList.toggle("pdp-cta-in", seen.size > 0); }, { rootMargin: "0px 0px -4% 0px" });
      ctas.forEach((c) => io.observe(c));
    }
  }

  /* ---------- Phones (owner, 14 Dec 2026, D096): the Skip button waits until the comparison table, and the WhatsApp
     "Have questions?" bubble until the films. ----------
     Skip: hidden on phones until the comparison reaches the middle of the screen; from there on it works as before.
     Bubble (QA 13 Dec): folded away wherever it would sit on reviews, tables or answers; the round WhatsApp button itself
     always stays. Phones show it beside the films and beside the FAQ; wider screens at the top and beside the FAQ.
     No motion needed, so this runs with reduced motion too. */
  const html = document.documentElement, phoneMQ = matchMedia("(max-width: 699px)");
  const compareSec = $("#compare"), filmsSec = $("#films"), faqSec = $("#faq"), think = $(".wa__think");
  let nearFilms = false, nearFaq = false, raf = 0;
  const gate = () => {
    raf = 0;
    const phone = phoneMQ.matches;
    html.classList.toggle("pdp-pre-compare", phone && !!compareSec && compareSec.getBoundingClientRect().top > innerHeight * 0.45);
    if (think) html.classList.toggle("wa-quiet", !(nearFaq || (phone ? nearFilms : scrollY < innerHeight * 0.5)));
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(gate); };
  if ("IntersectionObserver" in window) {
    const near = { rootMargin: "-30% 0px -30% 0px" };
    if (think && filmsSec) new IntersectionObserver(([e]) => { nearFilms = e.isIntersecting; queue(); }, near).observe(filmsSec);
    if (think && faqSec) new IntersectionObserver(([e]) => { nearFaq = e.isIntersecting; queue(); }, near).observe(faqSec);
  }
  addEventListener("scroll", queue, { passive: true }); addEventListener("resize", queue); gate();

  if (reduced) return;

  /* ---------- Headings with [data-psplit]: words rise in as the heading scrolls into view ---------- */
  $$("[data-psplit]").forEach((h) => {
    const walk = (n) => [...n.childNodes].forEach((c) => {
      if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach((w) => { if (!w) return; if (/^\s+$/.test(w)) f.append(w); else { const s = document.createElement("span"); s.className = "psw"; s.textContent = w; f.append(s); } }); c.replaceWith(f); }
      else if (c.nodeType === 1) { if (c.classList.contains("mark")) c.classList.add("psw"); else walk(c); }
    });
    walk(h);
    gsap.to($$(".psw", h), { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.05, scrollTrigger: { trigger: h, start: "top 88%", once: true } });
  });

  /* ---------- Photos drift inside their frames; the privacy centre rises into its card ---------- */
  $$("[data-parallax]").forEach((img) => gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: 0.5 } }));
  const phone = $(".pdp-safe__phone img");
  if (phone) gsap.fromTo(phone, { yPercent: 28 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".pdp-safe__card", start: "top bottom", end: "center 60%", scrub: 0.6 } });

  /* ---------- Compare: Khelu's ticks pop in, row by row ---------- */
  const ticks = $$("[data-ticks] .v");
  // QA 13 Dec: 25 marks at 0.12s each left the last rows empty for ~3s; the whole table now fills in under a second.
  if (ticks.length) gsap.from(ticks, { scale: 0.6, opacity: 0, duration: 0.45, ease: "back.out(2)", stagger: { each: 0.03 }, scrollTrigger: { trigger: "[data-ticks]", start: "top 85%", once: true } });

  /* ---------- Languages: each one lights up in turn while the card is on screen ---------- */
  const langs = $$("[data-langs] li");
  if (langs.length && "IntersectionObserver" in window) {
    let i = 0, t = 0;
    const tick = () => { langs.forEach((l, j) => l.classList.toggle("is-on", j === i)); i = (i + 1) % langs.length; };
    new IntersectionObserver(([e]) => { clearInterval(t); if (e.isIntersecting) { tick(); t = setInterval(tick, 1300); } }, { threshold: 0.4 }).observe($("[data-langs]"));
  }
})();
