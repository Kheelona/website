/* Kheelona redesign v3: the motion layer.
 * Chapters are CSS sticky "tracks"; ScrollTrigger progress scrubs a timeline per chapter.
 * Transform/opacity only. Reduced motion → everything static. Pointer effects on fine pointers only.
 * Phones (home page, `flat`): the chapters are not pinned tracks; each shows its complete state in an ordinary one-screen section
 * (site.css "C3" block), with its own controls working, and anything that was scroll-driven plays by time while it is on screen.
 * Sizes in JS scale with the root font size (rem), so a 4K TV gets the same composition as a laptop. */
(() => {
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  // rem scale, read once per resize (getComputedStyle in a pointer or scroll handler would force a style recalc)
  // Phones and tablets: the address bar showing or hiding mid-scroll fires "resize" with only the height changed. Nothing
  // here depends on that height (stages are 100svh), so on touch screens re-measuring waits for a real width change.
  const onResize = (fn) => { let w = innerWidth; addEventListener("resize", () => { if (!fine && innerWidth === w) return; w = innerWidth; fn(); }); };
  let remScale = parseFloat(getComputedStyle(root).fontSize) / 16 || 1;
  onResize(() => { remScale = parseFloat(getComputedStyle(root).fontSize) / 16 || 1; });
  const R = () => remScale;
  // One pointer update per frame, however fast the pointer reports (120 Hz+ mice and pens).
  const perFrame = (fn) => { let ev = null, raf = 0; return (e) => { ev = e; if (!raf) raf = requestAnimationFrame(() => { raf = 0; fn(ev); }); }; };
  const phone = () => innerWidth < 700;
  // Touch screens get calm motion: things glide and settle (no overshoot or bounce), and Khelu's hops are smaller.
  const soft = !fine;
  const pop = (n) => (soft ? "power3.out" : `back.out(${n})`);
  // Khelu hops when it speaks; a new hop replaces one still running (a fast scroll never stacks them into a shake).
  const hop = (el, h) => gsap.fromTo(el, { y: 0 }, { y: -h * (soft ? 0.6 : 1) * R(), duration: soft ? 0.3 : 0.18, yoyo: true, repeat: 1, ease: soft ? "sine.inOut" : "power2.out", overwrite: "auto" });
  let lenis = null; // desktop smooth scroll (started below); declared here because the films viewer, set up first, uses it
  // Phone home page (K-178 / C3, D070): chapters are ordinary one-screen sections instead of pinned scroll tracks. Same query and
  // same marker (the home page's body.page--home) and same query as the "C3" block in site.css, so the layout and this code always
  // agree. Crossing 700px (a phone turned sideways) reloads once, after the films viewer is closed, so the other layout starts clean.
  const FLAT_MQ = matchMedia("(max-width: 699px)");
  const home = document.body.classList.contains("page--home");
  const flat = home && FLAT_MQ.matches;
  if (home && FLAT_MQ.addEventListener) FLAT_MQ.addEventListener("change", () => {
    if (root.classList.contains("reels-open")) document.addEventListener("khelu:reels", (e) => { if (!e.detail) location.reload(); });
    else location.reload();
  });
  // Two lazy images now sit within a few screens of the top (the demo's tummy, the offer's Khelu). Chrome would fetch them during the
  // first load, ahead of anything the visitor has scrolled to, so site.css keeps them display:none (never fetched) until the visitor
  // scrolls near: the tummy as soon as the page moves, the offer's Khelu one screen before it. Same first-load requests as before C3.
  if (flat && "IntersectionObserver" in window) $$("#how .kheelu__img, #offer .kheelu__img").forEach((img) => {
    const near = new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { img.classList.add("is-near"); o.disconnect(); } }), { rootMargin: img.closest("#how") ? "0px" : "0px 0px 100% 0px" });
    near.observe(img.closest(".kheelu"));
  });
  // C3b: the films come right after the demo, so their first poster is within Chrome's lazy-load distance too: same hold, released for all of them one
  // screen before the section arrives. (The section is observed, not a poster: WebKit's observer ignores the margin for a target inside the sideways reel.)
  const filmsSec = $("#films");
  if (flat && filmsSec && "IntersectionObserver" in window) new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { $$(".film__play img", filmsSec).forEach((i) => i.classList.add("is-near")); o.disconnect(); } }), { rootMargin: "0px 0px 100% 0px" }).observe(filmsSec);
  // Phone chapters that used to follow the scroll cycle by time instead, only while on screen, and stop for good once the visitor taps one.
  const cycle = (el, n, ms, set, from = 0) => {
    let i = from, timer = 0, stopped = false;
    const stop = () => { clearInterval(timer); timer = 0; };
    const run = () => { if (!timer && !stopped) timer = setInterval(() => { i = (i + 1) % n; set(i); }, ms); };
    new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? run() : stop())), { threshold: 0.4 }).observe(el);
    return { picked: (j) => { i = j; stopped = true; stop(); } };
  };

  initModal();
  initBar();
  initDayRail();
  initRise();
  initOrderBy();
  // Phones: the FAQ starts closed so every question fits on one screen.
  if (phone()) document.querySelectorAll("#faq details[open]").forEach((d) => d.removeAttribute("open"));
  // The page's <head> has already switched on .motion (so the first paint matches the animated layout); without GSAP or
  // with reduced motion, the static layout takes over.
  if (reduced || !window.gsap) { root.classList.remove("motion"); root.classList.add("reduced"); initStatic(); return; }
  root.classList.add("motion"); window.__khMotion = true;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true }); // the phone's address bar showing/hiding never re-measures the page

  /* (Khelu's recorded voice and earcons for the demo were removed with the demo, D105; no sound on the site since D100.) */

  /* ---------- Voice waves: the launch film's "vocal rays", out of the speaker in Khelu's tummy (hero only).
     Centred on the light ring from the layout box (not the tilted/breathing transform), slow, and they bend
     softly away from the pointer with eased-in strength, so nothing snaps. ---------- */
  const makeWaves = (canvas, khelu) => {
    const c2 = canvas.getContext("2d"); let W = 0, H = 0, dpr = 1, raf = 0, t = 0, pull = 0, last = 0, hidden = false;
    const m = { x: 0, y: 0, tx: 0, ty: 0, in: false };
    // Khelu's layout box is measured on resize, not read on every frame.
    const kb = { w: 0, h: 0, l: 0, t: 0 };
    const measure = () => { kb.w = khelu.offsetWidth; kb.h = khelu.offsetHeight; kb.l = khelu.offsetLeft; kb.t = khelu.offsetTop; };
    // Pixel budget (~3 MP): a 5K or 4K screen draws the soft lines at a lower resolution instead of 15 MP a frame.
    // Only a real size change reallocates the canvas (that clears it, so the waves would blink).
    const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; dpr = Math.max(0.75, Math.min(fine ? 2 : 1.5, devicePixelRatio || 1, Math.sqrt(3e6 / Math.max(1, W * H)))); const cw = Math.round(W * dpr), ch = Math.round(H * dpr); if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; } measure(); };
    const STEP = fine ? 3 : 5; // touch screens: fewer points per line (the waves are soft, so it reads the same)
    const COLS = ["255,170,60", "90,169,238", "157,134,238", "95,191,166"];
    const frame = (now) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now;
      t += dt; // the same speed at 60, 90 or 120 Hz
      // Once the hero has faded the waves out, stop drawing them (the canvas stays on screen while the hero is pinned).
      if (gsap.getProperty(canvas, "opacity") < 0.01) { if (!hidden) { c2.clearRect(0, 0, canvas.width, canvas.height); hidden = true; } raf = requestAnimationFrame(frame); return; }
      hidden = false;
      pull += ((m.in ? 1 : 0) - pull) * 0.04;            // strength eases in and out
      m.x += (m.tx - m.x) * 0.07; m.y += (m.ty - m.y) * 0.07; // the bend follows the pointer slowly
      c2.setTransform(dpr, 0, 0, dpr, 0, 0); c2.clearRect(0, 0, W, H);
      const kw = kb.w, kh = kb.h; if (!kw) { measure(); raf = requestAnimationFrame(frame); return; }
      const cx = kb.l + kw * 0.513, cy = kb.t + kh * 0.618;   // the light ring's centre
      const inner = kw * 0.17, reach = Math.min(cx - 8, W - cx - 8, kw * 1.9), unit = Math.max(0.8, kw / 400);
      const sigma = 90 * unit;
      c2.lineCap = "round"; c2.lineJoin = "round";
      COLS.forEach((col, i) => {
        const a = (13 + i * 6) * unit, f = (0.014 + i * 0.004) / unit, sp = 0.9 + i * 0.22;
        [-1, 1].forEach((side) => {
          const g = c2.createLinearGradient(cx + side * inner, 0, cx + side * reach, 0);
          g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.18, `rgba(${col},0.85)`); g.addColorStop(0.7, `rgba(${col},0.5)`); g.addColorStop(1, `rgba(${col},0)`);
          c2.strokeStyle = g; c2.lineWidth = (2.4 - i * 0.3) * unit; c2.beginPath();
          for (let d = inner; d <= reach; d += STEP) {
            const k = (d - inner) / (reach - inner), env = Math.sin(Math.PI * Math.min(1, k * 1.1));
            const x = cx + side * d; let y = cy + env * a * Math.sin(d * f - t * sp + i * 1.3) + (i - 1.5) * 2.5 * unit;
            if (pull > 0.001) { const dx = x - m.x, dy = y - m.y; const p = Math.exp(-(dx * dx) / (2 * sigma * sigma) - (dy * dy) / (2 * (sigma * 0.8) ** 2)) * pull; y += dy * p * 0.9 + Math.sin(dx * 0.025 - t * 1.6) * p * 5 * unit; }
            d === inner ? c2.moveTo(x, y) : c2.lineTo(x, y);
          }
          c2.stroke();
        });
      });
      raf = requestAnimationFrame(frame);
    };
    size(); onResize(size); document.addEventListener("khelu:refresh", measure);
    new IntersectionObserver((es) => es.forEach((e) => { cancelAnimationFrame(raf); last = 0; if (e.isIntersecting) { size(); raf = requestAnimationFrame(frame); } })).observe(canvas);
    if (fine) {
      const zone = canvas.closest(".stage");
      zone.addEventListener("pointermove", perFrame((e) => { const r = canvas.getBoundingClientRect(); const sx = W / r.width || 1; m.tx = (e.clientX - r.left) * sx; m.ty = (e.clientY - r.top) * sx; if (!m.in) { m.x = m.tx; m.y = m.ty; } m.in = true; }), { passive: true });
      zone.addEventListener("pointerleave", () => { m.in = false; });
    }
  };
  const heroWaves = $('[data-waves="hero"]'); if (heroWaves) makeWaves(heroWaves, $("#hero [data-kheelu]"));

  const end = (tl) => tl.to({}, { duration: 0.001 }, 0.999); // every chapter timeline spans exactly 0→1

  /* ---------- Smooth scroll (desktop) ---------- */
  if (fine && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.8 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  if (lenis) document.addEventListener("khelu:reels", (e) => (e.detail ? lenis.stop() : lenis.start()));
  const scrollToY = (y) => (lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: "smooth" }));
  $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => { const t = $(a.getAttribute("href")); if (!t) return; e.preventDefault(); scrollToY(t.getBoundingClientRect().top + scrollY - 90 * R()); }));
  // One Skip button for the whole page: it jumps past whichever section you're in (hidden in the footer; not on phones, where nothing is pinned).
  if (!flat) (() => {
    const btn = $("#skip"); if (!btn) return; const secs = $$("main > section"); let cur = null, box = [];
    // Section positions are measured when ScrollTrigger re-measures the page, then compared with scrollY (no layout reads while scrolling).
    const measure = () => { const y = scrollY; box = secs.map((x) => { const r = x.getBoundingClientRect(); return { x, top: r.top + y, bottom: r.bottom + y }; }); };
    const pick = () => { const y = scrollY, mid = y + innerHeight * 0.45; const b = box.find((s) => s.top <= mid && s.bottom > mid); cur = b ? b.x : null; btn.classList.toggle("is-on", !!b && b.bottom - y > innerHeight * 0.9); };
    ScrollTrigger.addEventListener("refresh", () => { measure(); pick(); });
    ScrollTrigger.create({ start: 0, end: "max", onUpdate: pick }); onResize(() => { measure(); pick(); }); measure(); pick();
    btn.addEventListener("click", () => { if (!cur) return; const next = cur.nextElementSibling; scrollToY(next ? next.getBoundingClientRect().top + scrollY : cur.offsetTop + cur.offsetHeight); });
  })();

  /* ---------- Living Khelu ---------- */
  const live = new Set(); // the Khelus on screen (their eyes follow the pointer)
  $$("[data-kheelu]").forEach((k) => {
    const body = $(".kheelu__body", k); const lids = $$(".kheelu__lid", k);
    const idle = gsap.timeline({ repeat: -1, yoyo: true, paused: true }).to(body, { scaleY: 1.014, scaleX: 0.996, y: -4, rotation: 0.8, duration: 2.2, ease: "sine.inOut" });
    let timer;
    const blink = () => { gsap.timeline().to(lids, { scaleY: 1, duration: 0.07 }).to(lids, { scaleY: 0, duration: 0.12 }); timer = setTimeout(blink, 2600 + Math.random() * 3200); };
    ScrollTrigger.create({ trigger: k, start: "top bottom", end: "bottom top", onToggle: (s) => { clearTimeout(timer); k.classList.toggle("is-live", s.isActive); if (s.isActive) { live.add(k); idle.play(); timer = setTimeout(blink, 900); } else { live.delete(k); idle.pause(); } } });
  });

  /* ---------- Nav: solid once scrolled, hides on the way down ----------
     It changes only after a deliberate run of scroll in one direction (a thumb's small wobble or the end of a fling
     doesn't make it flicker in and out). */
  const nav = $("#nav"); let navY = 0, navRun = 0, navHidden = false;
  ScrollTrigger.create({ start: 0, end: "max", onUpdate: (s) => {
    const y = s.scroll(), d = y - navY; navY = y; nav.classList.toggle("is-solid", y > 20);
    navRun = Math.sign(d) === Math.sign(navRun) ? navRun + d : d;
    const hide = y > 600 && (navHidden ? navRun > -24 * R() : navRun > 24 * R());
    if (hide !== navHidden) { navHidden = hide; nav.classList.toggle("is-hidden", hide); }
  } });

  /* ---------- Reveals ---------- */
  // Some revealed elements have their own CSS transform transition (hover lifts): it's switched off while GSAP moves
  // them, or both would chase the same value every frame and the rise would stutter.
  const glide = (els) => { gsap.set(els, { transition: "none" }); return () => gsap.set(els, { clearProps: "transition" }); };
  ScrollTrigger.batch(".reveal", { start: "top 88%", once: true, onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, onComplete: glide(els) }) });

  /* ---------- Footer: the rainbow ears ripple along the card's top, the wordmark rises and follows the pointer ---------- */
  (() => {
    const foot = $("[data-footer]"); if (!foot) return;
    const wave = $$("[data-footer-wave] path", foot), letters = $$("[data-footer-word] span", foot), word = $("[data-footer-word]", foot);
    gsap.fromTo(letters, { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.05, ease: "power3.out", scrollTrigger: { trigger: word, start: "top bottom", end: "bottom bottom", scrub: 0.8 } });
    let t = 0, on = false;
    const draw = () => { if (!on) return; t += 0.012; wave.forEach((p, i) => { let d = ""; for (let x = 0; x <= 1440; x += 40) { const y = 14 + i * 6 + Math.sin(x / 170 + t + i * 0.35) * 5 + Math.sin(x / 61 - t * 1.3) * 1.5; d += (x ? " L" : "M") + x + " " + y.toFixed(1); } p.setAttribute("d", d); }); };
    ScrollTrigger.create({ trigger: foot, start: "top bottom", end: "bottom top", onToggle: (st) => { on = st.isActive; } });
    gsap.ticker.add(draw); on = true; draw(); on = false;
    if (fine) foot.addEventListener("pointermove", (e) => word.style.setProperty("--wx", (e.clientX / innerWidth) * 100 + "%"));
  })();

  /* ---------- Home only: the chapters below exist on index.html; the other pages share everything else ---------- */
  const HOME = !!$("#hero");
  if (HOME) {
  /* ---------- 1 · Hero: a plain section since D097 (21 Dec 2026), no scroll timeline. ---------- */
  /* (D105, 22 Dec 2026: the chapters between the closing card and the offer were removed from Home, with their code:
     the statement, Try it, Why is the sky blue, A day at home, Memory, Bedtime, Parent app, Safety cards, Privacy.) */

  /* ---------- 5 · Languages: one greeting at a time, big, in its own script; the list follows the scroll ---------- */
  (() => {
    const track = $("#languages"); const stage = $("[data-lg-stage]", track); const words = $$(".lg__word", track); const list = $(".lg__list", track);
    // Phones (D104): the list runs as a banner. One copy of the list follows the original (hidden from screen readers, out
    // of the tab order) and --run is one copy's width, so the CSS loop is seamless.
    const run = flat && !!list;
    if (run) {
      const orig = [...list.children];
      orig.forEach((li) => { const c = li.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.querySelector("button").tabIndex = -1; list.appendChild(c); });
      const setRun = () => { const w = list.children[orig.length].offsetLeft - list.children[0].offsetLeft; list.style.setProperty("--run", `${w}px`); list.style.setProperty("--dur", `${Math.round(w / 34)}s`); };
      setRun(); onResize(setRun); list.classList.add("is-run");
    }
    const items = $$(".lg__list li", track);
    const cap = $("[data-lg-caption]", track); const k = $(".lg__khelu .kheelu", track); const ripples = $$(".kheelu__ripple", k);
    const L = [["Hello", "English", "#ffe6d3", "#e5793d"], ["Namaste", "Hindi", "#fff1c4", "#c98e0c"], ["Namaskar", "Marathi", "#dcedfc", "#3b8fd9"], ["Nomoskar", "Bengali", "#d8f2e7", "#1f9d6b"],
      ["Namaste", "Gujarati", "#ebe4fd", "#7c62e0"], ["Sat Sri Akal", "Punjabi", "#ffe6d3", "#e5793d"], ["Vanakkam", "Tamil", "#fde4ee", "#d9578a"], ["Namaskaram", "Telugu", "#dcedfc", "#3b8fd9"],
      ["Namaskara", "Kannada", "#ebe4fd", "#7c62e0"]];
    let cur = -1;
    const show = (i) => {
      if (i === cur) return; const prev = cur; cur = i; const [say, name, glow, ink] = L[i];
      stage.style.setProperty("--lgc", glow); stage.style.setProperty("--lgw", ink);
      items.forEach((li) => li.classList.toggle("is-on", +li.firstElementChild.dataset.lg === i));
      // Phones: no blur on the big word (an animated filter on large text is costly on a phone GPU).
      const blur = (v) => (fine ? { filter: `blur(${v}px)` } : {});
      if (prev >= 0) gsap.to(words[prev], { opacity: 0, y: -28, ...blur(6), duration: 0.35, ease: "power2.in", overwrite: true });
      gsap.fromTo(words[i], { opacity: 0, y: 36, ...blur(6) }, { opacity: 1, y: 0, ...blur(0), duration: 0.6, delay: prev >= 0 ? 0.15 : 0, ease: "power3.out", overwrite: true });
      cap.textContent = `${say} · ${name}`;
      gsap.fromTo(ripples, { scale: 0.6, opacity: 0.85 }, { scale: 1.9, opacity: 0, duration: 1.1, stagger: 0.16, ease: "power1.out" });
      hop(k, 12);
      if (phone() && !run) { const b = items[i]; list.scrollTo({ left: b.offsetLeft - list.clientWidth / 2 + b.offsetWidth / 2, behavior: "smooth" }); }
    };
    gsap.set(words, { opacity: 0 }); show(0);
    // Every screen (D106, 22 Dec 2026): the greetings take turns while the section is on screen, until one is tapped. The
    // section is no longer pinned to the scroll, so the page scrolls past it like any other.
    const auto = cycle(stage, L.length, 2600, show);
    $$("button[data-lg]", track).forEach((b) => b.addEventListener("click", () => { const i = +b.dataset.lg; show(i); auto.picked(i); }));
  })();

  /* ---------- Backed by: cards rise in, one after another ---------- */
  (() => { const cards = $$("[data-backed] .backed__card"); if (cards.length) gsap.from(cards, { y: 40, opacity: 0, stagger: 0.1, duration: 0.8, ease: "power3.out", onComplete: glide(cards), scrollTrigger: { trigger: "[data-backed]", start: "top 85%", once: true } }); })();

  /* (The scroll-driven "Real families" reel was removed from Home with its section, D100; its code went on 22 Dec, D105.) */

  /* ---------- Films: preview on hover (touch: in view) ---------- */
  const startLoop = (v) => { if (!v.src) v.src = v.dataset.loop; v.play().catch(() => {}); };
  if (fine) $$(".film__play").forEach((f) => { const v = $("video", f); f.addEventListener("pointerenter", () => startLoop(v)); f.addEventListener("pointerleave", () => v.pause()); });
  else { const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? startLoop(e.target) : e.target.pause())), { threshold: 0.6 }); $$(".film__play video").forEach((v) => { if (!v.closest("[data-reel]")) io.observe(v); }); }

  }

  /* ---------- CTA bar + WhatsApp: the bar's button reports "hero" in the hero, "sticky-bar" after ---------- */
  const heroCta = $("#hero-cta"), wa = $("#wa");
  if (HOME) ScrollTrigger.create({ trigger: "#hero", start: "bottom 60%", onEnter: () => { heroCta.dataset.phCaptureAttributeCta = "sticky-bar"; wa.classList.add("is-on"); }, onLeaveBack: () => { heroCta.dataset.phCaptureAttributeCta = "hero"; wa.classList.remove("is-on"); } });
  else { if (heroCta) heroCta.dataset.phCaptureAttributeCta = "sticky-bar"; if (wa) wa.classList.add("is-on"); }

  /* ---------- Pointer layer ---------- */
  if (fine) {
    const cur = $("#cursor"); const cx = gsap.quickTo(cur, "x", { duration: 0.25, ease: "power3" }), cy = gsap.quickTo(cur, "y", { duration: 0.25, ease: "power3" });
    addEventListener("pointermove", (e) => { cur.classList.add("is-live"); cx(e.clientX); cy(e.clientY); }, { passive: true });
    document.addEventListener("pointerover", (e) => { const t = e.target.closest("a, button, summary, .chip, .mode, [data-drag]"); cur.className = "cursor is-live"; cur.textContent = ""; if (!t) return;
      if (t.matches("[data-drag]")) { cur.classList.add("is-drag"); cur.textContent = "DRAG"; } else cur.classList.add("is-link"); });
    $$("[data-magnetic]").forEach((b) => { let r = null; b.addEventListener("pointerenter", () => { r = null; }); b.addEventListener("pointermove", perFrame((e) => { if (!r) { b.style.setProperty("--mx", "0rem"); b.style.setProperty("--my", "0rem"); r = b.getBoundingClientRect(); } b.style.setProperty("--mx", (e.clientX - r.left - r.width / 2) * 0.25 + "px"); b.style.setProperty("--my", (e.clientY - r.top - r.height / 2) * 0.35 + "px"); }), { passive: true }); b.addEventListener("pointerleave", () => { r = null; b.style.setProperty("--mx", "0rem"); b.style.setProperty("--my", "0rem"); }); });
    $$("[data-tilt]").forEach((w) => { const k = $(".kheelu", w); if (!k) return; const rx = gsap.quickTo(k, "rotationY", { duration: 0.8, ease: "power3" }), ry = gsap.quickTo(k, "rotationX", { duration: 0.8, ease: "power3" });
      w.addEventListener("pointermove", perFrame((e) => { const r = w.getBoundingClientRect(); rx(((e.clientX - r.left) / r.width - 0.5) * 18); ry(-((e.clientY - r.top) / r.height - 0.5) * 10); }), { passive: true }); w.addEventListener("pointerleave", () => { rx(0); ry(0); }); });
    // Eye glints follow the pointer: set on the Khelus on screen only (a custom property on <html> would restyle the whole page).
    addEventListener("pointermove", perFrame((e) => { const gx = (e.clientX / innerWidth - 0.5) * 6 + "px", gy = (e.clientY / innerHeight - 0.5) * 6 + "px"; live.forEach((k) => { k.style.setProperty("--gx", gx); k.style.setProperty("--gy", gy); }); }), { passive: true });
    $$("[data-drag]").forEach((r) => { let down = false, sx = 0, sl = 0, moved = false; r.addEventListener("pointerdown", (e) => { down = true; moved = false; sx = e.clientX; sl = r.scrollLeft; }); addEventListener("pointerup", () => (down = false)); r.addEventListener("pointermove", (e) => { if (!down) return; const d = e.clientX - sx; if (Math.abs(d) > 5) moved = true; r.scrollLeft = sl - d; }); r.addEventListener("click", (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); } }, true); });
  }
  addEventListener("load", () => ScrollTrigger.refresh());
  ScrollTrigger.addEventListener("refresh", () => document.dispatchEvent(new Event("khelu:refresh")));
  // Infinite CSS loops (stars, motes, mode icons, footer light) pause while their section is off screen.
  if ("IntersectionObserver" in window) { const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("is-off", !e.isIntersecting)), { rootMargin: "200px 0px" }); $$("main > section, main > header, footer").forEach((x) => io.observe(x)); }
  let rw = innerWidth; addEventListener("resize", () => { if (Math.abs(innerWidth - rw) > 80) { rw = innerWidth; ScrollTrigger.refresh(); } });

  /* ---------- Films viewer (shared with the static fallback) ----------
     Tapping any film opens it full screen, playing with sound, like a reel: swipe up (or scroll, or press ↓) for the
     next film, which plays as it arrives; a film that ends waits on its last frame (see below). Every [data-video] on the
     page is in the list, in page order. One <video> element is moved from slide to slide: phones only allow sound on
     an element a tap has started, so the first tap unlocks the voice for every film after it. Tap pauses; Back, Esc
     or × closes. Opening remembers the page's scroll position and closing puts the page back there (home and product page, any device).
     Pre-order Khelu stays in reach (K-180 / C5, D070): the page's own bar button sits in a strip of its own under the picture (so it covers no
     face, subtitle or caption), and when a film ends the viewer holds on it (no silent move to the next film) with that button and the footer's
     price line beside it. */
  function initModal() {
    const modal = document.getElementById("modal"); if (!modal) return;
    const track = modal.querySelector("[data-reels-track]"), count = modal.querySelector("[data-reels-count]"), hint = modal.querySelector("[data-reels-hint]");
    const muteBtn = modal.querySelector("[data-reels-mute]");
    const video = document.createElement("video"); video.playsInline = true; video.setAttribute("playsinline", ""); video.preload = "auto";
    // The list: every film trigger on the page, once each, with its poster, title and line.
    const films = []; const seen = new Map();
    document.querySelectorAll("[data-video]").forEach((b) => {
      const src = b.dataset.video; if (!seen.has(src)) {
        const card = b.closest(".film, .reel__expert, [data-film]") || b;
        const img = b.querySelector("img") || card.querySelector("img");
        const title = card.querySelector("h3"), line = card.querySelector("h3 ~ p, p");
        seen.set(src, films.length);
        films.push({ src, poster: img ? img.currentSrc || img.src : "", title: title ? title.textContent.trim() : b.getAttribute("aria-label") || "", line: line ? line.textContent.trim() : "" });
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
    // Pre-order Khelu inside the viewer (the full-screen dialog covers the page's bar): the bar's own button (label, arrow, link) and the footer's
    // price line, copied from the page so no wording lives here. PostHog reports its taps as cta=film-viewer. The link has its real href from the
    // moment it exists (a crawler or Lighthouse reads the page with the viewer closed: an <a> without href fails "links are crawlable").
    const orderSrc = document.querySelector(".ctabar a.btn--primary"), priceSrc = document.querySelector(".footer__cta .price-line");
    let order = null;
    if (orderSrc) {
      const cta = document.createElement("div"); cta.className = "reels__cta";
      order = document.createElement("a"); order.className = "reels__order"; order.href = orderSrc.href; order.innerHTML = orderSrc.innerHTML; order.dataset.phCaptureAttributeCta = "film-viewer"; cta.appendChild(order);
      if (priceSrc) { const p = document.createElement("p"); p.className = "reels__price"; p.innerHTML = priceSrc.innerHTML; cta.appendChild(p); }
      modal.appendChild(cta); modal.classList.add("has-order");
    }
    let cur = -1, isOpen = false, resume = [], swiped = false, opener = null, savedY = 0, oldRestore = null, restoreRaf = 0;
    const go = (i) => { if (i < 0 || i >= slides.length) return; track.scrollTo({ top: slides[i].offsetTop, behavior: reduced ? "auto" : "smooth" }); };
    const activate = (i) => {
      if (i === cur || !isOpen) return; if (cur >= 0 && i !== cur) swiped = true; cur = i;
      slides.forEach((s, j) => s.classList.toggle("is-on", j === i)); slides[i].classList.remove("is-paused");
      slides[i].insertBefore(video, slides[i].querySelector(".reels__cap"));
      video.src = films[i].src; video.currentTime = 0; video.play().catch(() => slides[i].classList.add("is-paused"));
      count.textContent = `${i + 1} / ${films.length}`; modal.classList.toggle("is-last", i === slides.length - 1);
      if (swiped) hint.classList.add("is-gone");
      const nxt = films[i + 1]; if (nxt) { const l = document.createElement("link"); l.rel = "prefetch"; l.href = nxt.src; l.as = "video"; document.head.appendChild(l); } // the next film starts loading
    };
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) activate(+e.target.dataset.i); }), { root: track, threshold: 0.6 });
    slides.forEach((s) => io.observe(s));
    video.addEventListener("timeupdate", () => { const b = slides[cur] && slides[cur].querySelector(".reels__bar b"); if (b && video.duration) b.style.transform = `scaleX(${video.currentTime / video.duration})`; });
    // A film that ends is held on its last frame with the button and the price line (CSS .is-end); a swipe or ↓ goes on to the next film, a tap plays it again.
    video.addEventListener("ended", () => modal.classList.add("is-end"));
    video.addEventListener("play", () => modal.classList.remove("is-end"));
    track.addEventListener("click", (e) => { const s = e.target.closest(".reels__slide"); if (!s || +s.dataset.i !== cur) return; if (video.paused) { video.play().catch(() => {}); s.classList.remove("is-paused"); } else { video.pause(); s.classList.add("is-paused"); } });
    const syncMute = () => { muteBtn.setAttribute("aria-pressed", String(video.muted)); muteBtn.setAttribute("aria-label", video.muted ? "Sound on" : "Mute"); };
    muteBtn.addEventListener("click", () => { video.muted = !video.muted; syncMute(); });
    modal.querySelectorAll("[data-reels-step]").forEach((b) => b.addEventListener("click", () => go(cur + +b.dataset.reelsStep)));
    modal.addEventListener("keydown", (e) => { if (e.key === "ArrowDown" || e.key === "PageDown") { e.preventDefault(); go(cur + 1); } if (e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); go(cur - 1); } });
    function open(i, from) {
      if (isOpen) return; isOpen = true; cur = -1; swiped = false; hint.classList.remove("is-gone");
      // The page keeps its place: remember it, and stop the browser restoring a scroll position of its own when Back closes the films.
      opener = from; savedY = scrollY; cancelAnimationFrame(restoreRaf);
      if (order) order.href = orderSrc.href; // the bar's link as it is now
      if ("scrollRestoration" in history) { if (oldRestore === null) oldRestore = history.scrollRestoration; history.scrollRestoration = "manual"; }
      // Films already playing on the page (the reel's previews) pause underneath and carry on afterwards.
      resume = [...document.querySelectorAll("video")].filter((v) => v !== video && !v.paused); resume.forEach((v) => v.pause());
      root.classList.add("reels-open"); modal.showModal(); document.dispatchEvent(new CustomEvent("khelu:reels", { detail: true }));
      track.scrollTop = slides[i].offsetTop; activate(i); // played inside the tap, so it may play with sound
      history.pushState({ reels: true }, ""); // the phone's Back button closes the films, not the page
    }
    const shut = () => { if (!isOpen) return; isOpen = false; video.pause(); video.removeAttribute("src"); video.load(); cur = -1; modal.classList.remove("is-end", "is-last"); if (modal.open) modal.close(); root.classList.remove("reels-open"); resume.forEach((v) => v.play().catch(() => {})); document.dispatchEvent(new CustomEvent("khelu:reels", { detail: false }));
      // Closing never moves the page: back to the remembered place at once (Lenis has just restarted), the film that opened the viewer focused without scrolling, then the browser's own scroll restoration returns.
      if (lenis) lenis.scrollTo(savedY, { immediate: true }); else scrollTo({ top: savedY, behavior: "instant" });
      if (opener) opener.focus({ preventScroll: true });
      if (oldRestore !== null) restoreRaf = requestAnimationFrame(() => { history.scrollRestoration = oldRestore; oldRestore = null; });
    };
    const close = () => { if (history.state && history.state.reels) history.back(); else shut(); };
    addEventListener("popstate", shut);
    // Pre-order from inside the viewer: close the viewer first (Back pops its history entry, the page returns to its place), then go to the store, so the store's
    // Back button returns to this page where the visitor was, not to a top-of-page copy with a dead viewer entry. A click another handler has already taken over
    // (the tracking shell holds the first tap until PostHog is ready, then clicks again) or one that opens a new tab is left alone.
    if (order) order.addEventListener("click", (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !isOpen || !(history.state && history.state.reels)) return;
      e.preventDefault();
      const href = order.href, leave = () => { clearTimeout(t); location.assign(href); };
      const t = setTimeout(leave, 600); // Back never arrived: go anyway
      addEventListener("popstate", () => requestAnimationFrame(() => requestAnimationFrame(leave)), { once: true });
      history.back();
    });
    modal.querySelector("[data-close]").addEventListener("click", close);
    modal.addEventListener("cancel", (e) => { e.preventDefault(); close(); }); // Esc
    syncMute();
  }
  /* ---------- Bottom bar: it steps aside (slides down) while an in-page Pre-order button or the footer is on screen, so
     one view never shows two main Pre-order buttons and the bar never covers the footer; WhatsApp hides in the footer. A
     button marked data-cta-secondary (a ghost-style duplicate, product page) is not one the bar steps aside for: the bar
     stays the one main button. No layout reads: IntersectionObserver only. Runs with reduced motion too (the slide is
     then a fade-free jump). ---------- */
  function initBar() {
    const bar = document.querySelector(".ctabar"), wa = document.getElementById("wa"), foot = document.querySelector("[data-footer]");
    if (!bar) return;
    /* The bar starts hidden in the HTML (is-aside + inert), so it never flashes on load before this decides (the
       founder, 22 Dec); the observer's first report shows it only when no main Pre-order button is in view. */
    if (!("IntersectionObserver" in window)) { bar.classList.remove("is-aside"); bar.inert = false; return; }
    const targets = [...document.querySelectorAll('main a[href^="https://store.kheelona.com"]:not([data-cta-secondary])')];
    if (foot) targets.push(foot);
    const seen = new Set();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      const aside = seen.size > 0;
      bar.classList.toggle("is-aside", aside); bar.inert = aside;
      if (wa && foot) wa.classList.toggle("is-foot", seen.has(foot));
    }, { rootMargin: "0px 0px -6% 0px" });
    targets.forEach((t) => io.observe(t));
  }
  /* ---------- A day with Khelu (D098): the card rail's arrows (700px and up) and dots (phones). The rail scrolls
     natively (swipe, trackpad, keyboard); the arrows move one card, and the dots and the arrows' disabled state follow
     the scroll. Runs with reduced motion too (the move is then a jump). ---------- */
  /* Sideways rails on Home (no GSAP needed): arrows step one card, and the dots or the "1 of 7" count follow the scroll.
     The day cards (D098) and the family films (D100); the films' silent loops play while a film is fully in view on
     touch screens (laptops preview on hover, below), never with reduced motion. */
  function initRail({ rail, prev, next, dots = [], count = null }) {
    if (!rail) return;
    const cards = [...rail.children];
    const step = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : rail.clientWidth);
    const go = (d) => rail.scrollBy({ left: d * step(), behavior: reduced ? "auto" : "smooth" });
    if (prev) prev.addEventListener("click", () => go(-1));
    if (next) next.addEventListener("click", () => go(1));
    let raf = 0;
    const sync = () => {
      raf = 0;
      const x = rail.scrollLeft, end = rail.scrollWidth - rail.clientWidth - 2;
      const i = x >= end ? cards.length - 1 : Math.round(x / step());
      dots.forEach((d, j) => d.classList.toggle("is-on", j === i));
      if (count) count.textContent = `${Math.min(cards.length, i + 1)} of ${cards.length}`;
      if (prev) prev.disabled = x <= 2;
      if (next) next.disabled = x >= end;
    };
    rail.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(sync); }, { passive: true });
    addEventListener("resize", () => { if (!raf) raf = requestAnimationFrame(sync); }, { passive: true });
    sync();
  }
  /* "Order by" (D097 on Home's hero; every page since D107, 22 Dec 2026): two days from today in India time, in every
     [data-order-by] that the page's own script has not set yet. Until then the line keeps its place, hidden (.orderby). */
  function initOrderBy() {
    const els = $$("[data-order-by]:not(.is-set)"); if (!els.length) return;
    try {
      const d = new Date(Date.now() + 1728e5), iso = d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }), txt = d.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
      els.forEach((e) => { const t = $("time", e); if (t) { t.dateTime = iso; t.textContent = txt; } e.classList.add("is-set"); });
    } catch (err) {}
  }
  /* Home safety card (D103): the Privacy centre phone rises a little (up to 2.25rem) while the card crosses the window,
     a slight scroll-linked movement. Only while on screen; never with reduced motion. */
  function initRise() {
    const el = $("[data-rise]"); if (!el || reduced || !("IntersectionObserver" in window)) return;
    const card = el.parentElement; let on = false, raf = 0;
    const set = () => { raf = 0; const r = card.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height))); el.style.setProperty("--rise", `${(-36 * p * R()).toFixed(1)}px`); };
    const queue = () => { if (on && !raf) raf = requestAnimationFrame(set); };
    new IntersectionObserver(([e]) => { on = e.isIntersecting; queue(); }).observe(card);
    addEventListener("scroll", queue, { passive: true }); set();
  }
  function initDayRail() {
    initRail({ rail: $("[data-dayk-rail]"), prev: $("[data-dayk-prev]"), next: $("[data-dayk-next]"), dots: $$(".dayk__dots i") });
    const films = $("[data-watch-rail]");
    initRail({ rail: films, prev: $("[data-watch-prev]"), next: $("[data-watch-next]"), count: $("[data-watch-count]") });
    if (films && !reduced && !fine && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target; if (e.intersectionRatio > 0.8) { if (!v.src) v.src = v.dataset.loop; v.play().catch(() => {}); } else v.pause(); }), { threshold: [0, 0.8] });
      $$("video", films).forEach((v) => io.observe(v));
    }
  }
  function initStatic() {
    document.querySelectorAll(".scene").forEach((s, i) => { s.style.opacity = i === 0 ? 1 : 0; });
    document.getElementById("wa").classList.add("is-on");
  }
})();
