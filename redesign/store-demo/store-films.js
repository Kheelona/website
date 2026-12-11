/* Demo store: the Meet Khelu films and the main site's footer, without the site's motion bundle (main.min.js brings smooth
 * scroll, the cursor and page-specific code a checkout doesn't want). Three pieces, each a trimmed copy of the site's own:
 *   1. the film rail (assets/js/pages/product.js): arrows, "1 of 7", silent loops while a card is on screen;
 *   2. the films viewer (assets/js/main.js initModal): tap a film, it plays full screen with sound; swipe or ↓ for the next;
 *      Back, Esc or × closes and the page stays where it was. Its Pre-order button closes the viewer and goes to the checkout;
 *   3. the footer's rainbow wave (main.js footer block), drawn only while the footer is on screen.
 * Reduced motion: no loops, no wave animation (drawn once, still). */
(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;

  /* 1 · Film rail */
  const rail = $("[data-rail-track]");
  if (rail) {
    const films = $$(".film", rail), count = $("[data-rail-count]"), [prev, next] = $$("[data-rail]");
    const stepW = () => (films[1] ? films[1].offsetLeft - films[0].offsetLeft : rail.clientWidth);
    $$("[data-rail]").forEach((b) => b.addEventListener("click", () => rail.scrollBy({ left: +b.dataset.rail * stepW(), behavior: reduced ? "auto" : "smooth" })));
    const upd = () => {
      const max = rail.scrollWidth - rail.clientWidth;
      const i = max > 4 && rail.scrollLeft >= max - 4 ? films.length - 1 : Math.round(rail.scrollLeft / stepW());
      if (count) count.textContent = `${Math.min(i + 1, films.length)} of ${films.length}`;
      if (prev) prev.disabled = rail.scrollLeft < 4;
      if (next) next.disabled = rail.scrollLeft > max - 4;
    };
    rail.addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd();
    // Silent preview loops, only while a card is mostly on screen (they load on first sight, never with the page).
    if (!reduced && "IntersectionObserver" in window) {
      const loop = (v) => { if (!v.src && v.dataset.loop) v.src = v.dataset.loop; v.play().catch(() => {}); };
      const io = new IntersectionObserver((es) => es.forEach((e) => (e.intersectionRatio > 0.8 ? loop(e.target) : e.target.pause())), { threshold: [0, 0.8] });
      $$("video", rail).forEach((v) => io.observe(v));
    }
  }

  /* 2 · Films viewer */
  (() => {
    const modal = document.getElementById("modal"); if (!modal) return;
    const track = $("[data-reels-track]", modal), count = $("[data-reels-count]", modal), hint = $("[data-reels-hint]", modal), muteBtn = $("[data-reels-mute]", modal);
    const video = document.createElement("video"); video.playsInline = true; video.setAttribute("playsinline", ""); video.preload = "auto";
    const films = [], seen = new Map();
    $$("[data-video]").forEach((b) => {
      const src = b.dataset.video;
      if (!seen.has(src)) {
        const card = b.closest(".film") || b, img = b.querySelector("img"), title = card.querySelector("h3"), line = card.querySelector("h3 ~ p");
        seen.set(src, films.length);
        films.push({ src, poster: img ? img.currentSrc || img.src : "", title: title ? title.textContent.trim() : "", line: line ? line.textContent.trim() : "" });
      }
      b.addEventListener("click", () => open(seen.get(src), b));
    });
    if (!films.length) return;
    const slides = films.map((f, i) => {
      const s = document.createElement("section"); s.className = "reels__slide"; s.dataset.i = i; s.setAttribute("aria-label", `${f.title} (${i + 1} of ${films.length})`);
      s.innerHTML = `${f.poster ? `<img class="reels__poster" src="${f.poster}" alt="" decoding="async">` : ""}<div class="reels__cap"><h3></h3><p></p></div><i class="reels__bar"><b></b></i>`;
      s.querySelector("h3").textContent = f.title; s.querySelector("p").textContent = f.line;
      track.appendChild(s); return s;
    });
    // Pre-order inside the viewer, as on the site, with the footer's price line; here it closes the viewer and goes to the checkout.
    const cta = document.createElement("div"); cta.className = "reels__cta";
    const order = document.createElement("a"); order.className = "reels__order"; order.href = "#checkout"; order.innerHTML = 'Pre-order Khelu <span class="arrow" aria-hidden="true">→</span>'; cta.appendChild(order);
    const priceSrc = $(".footer__cta .price-line"); if (priceSrc) { const p = document.createElement("p"); p.className = "reels__price"; p.innerHTML = priceSrc.innerHTML; cta.appendChild(p); }
    modal.appendChild(cta); modal.classList.add("has-order");

    let cur = -1, isOpen = false, swiped = false, opener = null, savedY = 0, resume = [];
    const go = (i) => { if (i >= 0 && i < slides.length) track.scrollTo({ top: slides[i].offsetTop, behavior: reduced ? "auto" : "smooth" }); };
    const activate = (i) => {
      if (i === cur || !isOpen) return; if (cur >= 0) swiped = true; cur = i;
      slides.forEach((s, j) => s.classList.toggle("is-on", j === i)); slides[i].classList.remove("is-paused");
      slides[i].insertBefore(video, slides[i].querySelector(".reels__cap"));
      video.src = films[i].src; video.currentTime = 0; video.play().catch(() => slides[i].classList.add("is-paused"));
      count.textContent = `${i + 1} / ${films.length}`; modal.classList.toggle("is-last", i === slides.length - 1);
      if (swiped) hint.classList.add("is-gone");
      const nxt = films[i + 1]; if (nxt) { const l = document.createElement("link"); l.rel = "prefetch"; l.href = nxt.src; l.as = "video"; document.head.appendChild(l); }
    };
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) activate(+e.target.dataset.i); }), { root: track, threshold: 0.6 });
    slides.forEach((s) => io.observe(s));
    video.addEventListener("timeupdate", () => { const b = slides[cur] && slides[cur].querySelector(".reels__bar b"); if (b && video.duration) b.style.transform = `scaleX(${video.currentTime / video.duration})`; });
    video.addEventListener("ended", () => modal.classList.add("is-end"));
    video.addEventListener("play", () => modal.classList.remove("is-end"));
    track.addEventListener("click", (e) => { const s = e.target.closest(".reels__slide"); if (!s || +s.dataset.i !== cur) return; if (video.paused) { video.play().catch(() => {}); s.classList.remove("is-paused"); } else { video.pause(); s.classList.add("is-paused"); } });
    const syncMute = () => { muteBtn.setAttribute("aria-pressed", String(video.muted)); muteBtn.setAttribute("aria-label", video.muted ? "Sound on" : "Mute"); };
    muteBtn.addEventListener("click", () => { video.muted = !video.muted; syncMute(); });
    $$("[data-reels-step]", modal).forEach((b) => b.addEventListener("click", () => go(cur + +b.dataset.reelsStep)));
    modal.addEventListener("keydown", (e) => { if (e.key === "ArrowDown" || e.key === "PageDown") { e.preventDefault(); go(cur + 1); } if (e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); go(cur - 1); } });
    function open(i, from) {
      if (isOpen) return; isOpen = true; cur = -1; swiped = false; hint.classList.remove("is-gone");
      opener = from; savedY = scrollY;
      resume = $$("video").filter((v) => v !== video && !v.paused); resume.forEach((v) => v.pause());
      root.classList.add("reels-open"); modal.showModal();
      track.scrollTop = slides[i].offsetTop; activate(i); // inside the tap, so it may play with sound
      history.pushState({ reels: true }, ""); // the phone's Back button closes the films, not the page
    }
    const shut = () => {
      if (!isOpen) return; isOpen = false; video.pause(); video.removeAttribute("src"); video.load(); cur = -1;
      modal.classList.remove("is-end", "is-last"); if (modal.open) modal.close(); root.classList.remove("reels-open");
      resume.forEach((v) => v.play().catch(() => {}));
      scrollTo({ top: savedY, behavior: "instant" }); if (opener) opener.focus({ preventScroll: true });
    };
    const close = () => { if (history.state && history.state.reels) history.back(); else shut(); };
    addEventListener("popstate", shut);
    order.addEventListener("click", (e) => {
      e.preventDefault();
      const toCheckout = () => { const c = document.getElementById("checkout"); c.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }); c.focus({ preventScroll: true }); };
      if (history.state && history.state.reels) { addEventListener("popstate", () => requestAnimationFrame(toCheckout), { once: true }); history.back(); }
      else { shut(); toCheckout(); }
    });
    $("[data-close]", modal).addEventListener("click", close);
    modal.addEventListener("cancel", (e) => { e.preventDefault(); close(); }); // Esc
    syncMute();
  })();

  /* 3 · Footer: the rainbow ears ripple along the card's top while it is on screen */
  (() => {
    const foot = $("[data-footer]"); if (!foot) return;
    const wave = $$("[data-footer-wave] path", foot);
    let t = 0, on = false, raf = 0;
    const draw = () => {
      wave.forEach((p, i) => { let d = ""; for (let x = 0; x <= 1440; x += 40) { const y = 14 + i * 6 + Math.sin(x / 170 + t + i * 0.35) * 5 + Math.sin(x / 61 - t * 1.3) * 1.5; d += (x ? " L" : "M") + x + " " + y.toFixed(1); } p.setAttribute("d", d); });
    };
    const tick = () => { if (!on) return; t += 0.012; draw(); raf = requestAnimationFrame(tick); };
    draw();
    if (reduced || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(tick); }).observe(foot);
  })();
})();
