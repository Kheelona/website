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
  // Phones: the FAQ starts closed so every question fits on one screen.
  if (phone()) document.querySelectorAll("#faq details[open]").forEach((d) => d.removeAttribute("open"));
  // The page's <head> has already switched on .motion (so the first paint matches the animated layout); without GSAP or
  // with reduced motion, the static layout takes over.
  if (reduced || !window.gsap) { root.classList.remove("motion"); root.classList.add("reduced"); initStatic(); return; }
  root.classList.add("motion"); window.__khMotion = true;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true }); // the phone's address bar showing/hiding never re-measures the page

  /* ---------- Khelu's real voice: the firmware's recorded cue lines + the device's own earcon tones ---------- */
  const Sound = (() => {
    let ctx = null, out = null, an = null, data = null, cur = null, muted = false; const cache = {};
    const ready = () => !!ctx && !muted;
    const unlock = () => {
      if (ctx) { if (ctx.state === "suspended") ctx.resume().catch(() => {}); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC(); an = ctx.createAnalyser(); an.fftSize = 256; data = new Uint8Array(an.frequencyBinCount); out = ctx.createGain(); out.gain.value = 0.8; out.connect(an); an.connect(ctx.destination);
      document.dispatchEvent(new CustomEvent("khelu:sound"));
    };
    const load = (n) => cache[n] || (cache[n] = fetch(`/assets/audio/voice/${n}.m4a`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject())).then((b) => ctx.decodeAudioData(b)));
    const stop = () => { try { cur && cur.stop(); } catch (e) {} cur = null; };
    const play = async (n) => { if (!ready()) return 0; try { const buf = await load(n); stop(); const src = ctx.createBufferSource(); src.buffer = buf; src.connect(out); src.start(); cur = src; src.onended = () => { if (cur === src) cur = null; }; return buf.duration; } catch (e) { return 0; } };
    const sfx = async (file, rate = 1) => { if (!ready()) return; try { const buf = await (cache[file] || (cache[file] = fetch(`/assets/audio/${file}.m4a`).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)))); const src = ctx.createBufferSource(); src.buffer = buf; src.playbackRate.value = rate; src.connect(out); src.start(); } catch (e) {} };
    // The toy's procedural earcons (firmware cue_tones): conversation start = a short A5 blip; end = E5 → C5.
    const tone = (freqs, len = 0.12) => { if (!ready()) return; let t = ctx.currentTime; freqs.forEach((f) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.25, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02); t += len * 0.85; }); };
    const level = () => { if (!an || !cur) return 0; an.getByteTimeDomainData(data); let m = 0; for (let i = 0; i < data.length; i++) m = Math.max(m, Math.abs(data[i] - 128)); return m / 128; };
    const setMuted = (m) => { muted = m; if (m) stop(); };
    let vol = 0.8; const nudge = (d) => { vol = Math.max(0.45, Math.min(1, +(vol + d).toFixed(2))); if (out) out.gain.setTargetAtTime(vol, ctx.currentTime, 0.05); return vol; };
    const playing = () => !!cur;
    // Browsers only allow sound after a tap or key press, so the first one anywhere switches Khelu's voice on. On touch
    // screens that's a tap ("click"), never the touch that starts a scroll: making the audio context there stalled the
    // first swipe, and a scroll doesn't count as a tap, so the voice stayed silent.
    const firstEvs = fine ? ["pointerdown", "keydown"] : ["click", "keydown"];
    const first = (e) => { if (e.target && e.target.closest && e.target.closest("[data-sound]")) return; firstEvs.forEach((ev) => removeEventListener(ev, first)); unlock(); };
    // Only the home page speaks (every consumer of Sound is in its `if (HOME)` block). Creating the AudioContext inside the
    // first tap cost 85-100 ms of that tap on a throttled phone (C4 PR 2), so the other pages never create one.
    if (document.getElementById("hero")) firstEvs.forEach((ev) => addEventListener(ev, first, { passive: true }));
    return { unlock, play, sfx, tone, level, stop, setMuted, nudge, playing, get on() { return ready(); }, get started() { return !!ctx; }, get muted() { return muted; } };
  })();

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
  /* ---------- 1 · Hero: headline → "Meet Khelu" → hundreds of questions ---------- */
  (() => {
    if (flat) return; // phones: the hero is its opening screen (headline, offer, Khelu); the "Meet Khelu" and "hundreds of questions" beats stay hidden
    const track = $("#hero"); const A = $("[data-hero-a]"), B = $("[data-hero-b]"), C = $("[data-hero-caption]"); const stage = $(".hero__stage", track); const field = $("[data-qfield]");
    const colors = ["#f59ab8", "#f2a65a", "#e9b84a", "#5fbfa6", "#5aa9ee", "#9d86ee"]; const qs = [];
    for (let i = 0; i < 24; i++) {
      const outer = document.createElement("span"); outer.className = "qmark"; const a = (i / 24) * Math.PI * 2 + Math.random() * 0.3; const r = 0.3 + Math.random() * 0.18;
      outer.style.left = 50 + Math.cos(a) * r * 100 + "%"; outer.style.top = 50 + Math.sin(a) * r * 80 + "%"; outer.style.setProperty("--c", colors[i % 6]);
      const inner = document.createElement("span"); inner.textContent = "?"; inner.style.display = "inline-block"; inner.style.transform = `rotate(${(Math.random() - 0.5) * 40}deg)`;
      outer.appendChild(inner); field.appendChild(outer); qs.push({ outer, inner, a });
    }
    const Q = qs.map((q) => q.outer);
    end(gsap.timeline({ scrollTrigger: { trigger: track, start: "top top", end: "bottom bottom", scrub: 0.6 } })
      .to(A, { y: -50, opacity: 0, duration: 0.14 }, 0.1)
      .to('[data-waves="hero"]', { opacity: 0, duration: 0.14 }, 0.1)
      .fromTo(B, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.14 }, 0.2)
      .to(stage, { scale: 1.06, duration: 0.3, ease: "power1.inOut" }, 0.15)
      .to(B, { y: -40, opacity: 0, duration: 0.12 }, 0.5)
      .fromTo(Q, { opacity: 0, scale: 0.2, x: (i) => -Math.cos(qs[i].a) * 140 * R(), y: (i) => -Math.sin(qs[i].a) * 140 * R() }, { opacity: 1, scale: 1, x: 0, y: 0, stagger: { each: 0.008, from: "random" }, ease: pop(1.6), duration: 0.2 }, 0.52)
      .fromTo(C, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.12 }, 0.6)
      .to(Q, { y: (i) => (-30 - (i % 5) * 14) * R(), duration: 0.3, ease: "none" }, 0.72));
    if (fine) {
      const movers = qs.map((q) => ({ el: q.inner, x: gsap.quickTo(q.inner, "x", { duration: 0.6, ease: "power3" }), y: gsap.quickTo(q.inner, "y", { duration: 0.6, ease: "power3" }) }));
      track.addEventListener("pointermove", perFrame((e) => { const rad = 160 * R(); movers.forEach((m) => { const r = m.el.getBoundingClientRect(); const dx = r.left + r.width / 2 - e.clientX, dy = r.top + r.height / 2 - e.clientY; const d = Math.hypot(dx, dy); const f = d < rad ? (rad - d) / rad : 0; m.x((dx / (d || 1)) * f * 70 * R()); m.y((dy / (d || 1)) * f * 70 * R()); }); }), { passive: true });
    }
  })();

  /* ---------- Statement: words fill in as you read (dim state only near the section). Phones (`flat`): no scrub, the heading stays in its complete state ---------- */
  if (!flat) $$("[data-words]").forEach((p) => {
    const wrap = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) { const f = document.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach((w) => { if (!w.trim()) return f.append(w); const s = document.createElement("span"); s.className = "w"; s.textContent = w; f.append(s); }); n.replaceWith(f); }
      else if (n.nodeType === 1) wrap(n);
    });
    wrap(p);
    gsap.fromTo($$(".w", p), { opacity: 0.18 }, { opacity: 1, stagger: 0.15, ease: "none", immediateRender: false, scrollTrigger: { trigger: p, start: "top bottom", end: "bottom 50%", scrub: 0.5 } });
  });

  /* ---------- 2 · Try it: zoom into the tummy, then the real buttons are clickable ---------- */
  (() => {
    const track = $("#how"); const stage = $(".stage", track); const k = $("[data-try-kheelu]"); const body = $(".kheelu__body", k);
    const ripples = $$(".kheelu__ripple", k); const steps = $$("[data-steps] li"); const demo = $("[data-demo]"); const say = $("[data-demo-say]");
    const listen = gsap.timeline({ repeat: -1, paused: true });
    ripples.forEach((r, i) => listen.fromTo(r, { scale: 0.6, opacity: 0.85 }, { scale: 1.9, opacity: 0, duration: 1.6, ease: "power1.out" }, i * 0.5));
    const zoom = () => { const s = phone() ? 2.2 : 2.6; const H = k.offsetHeight; const cy = k.offsetTop + H / 2; const target = phone() ? stage.offsetHeight * 0.36 : stage.offsetHeight * 0.5; const cx = k.offsetLeft + k.offsetWidth / 2; const tx = phone() ? 0 : Math.min(stage.offsetWidth * 0.16, 260 * R()); return { s, y: target - cy - 0.118 * H * s, x: tx + (stage.offsetWidth / 2 - cx) }; };
    let live = false, greet = () => {};
    const setLive = (on) => { if (on === live) return; live = on; if (on) greet(); demo.classList.toggle("is-live", on); stage.classList.toggle("demo-on", on); $$(".ctrl", k).forEach((c) => (c.tabIndex = on && !flat ? 0 : -1)); }; // phones (flat): the on-body hotspots stay aria-hidden and out of the tab order; the demo's list has the same buttons with names
    if (!flat) end(gsap.timeline({ scrollTrigger: { trigger: track, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true, onUpdate: (st) => {
      const p = st.progress; steps.forEach((s, j) => s.classList.toggle("is-on", p > [0.33, 0.41, 0.49][j]));
      p > 0.49 && p < 0.9 ? listen.play() : listen.pause(); setLive(p > 0.56 && p < 0.86);
    } } })
      .fromTo("[data-nochips] span", { opacity: 0, y: 20 }, { opacity: 1, y: 0, stagger: 0.03, duration: 0.07 }, 0.02)
      .to("[data-nochips] span", { opacity: 0, y: -16, stagger: 0.02, duration: 0.05 }, 0.15)
      .to("[data-try-copy]", { opacity: 0, y: -30, duration: 0.05 }, 0.18)
      .to(k, { scale: () => zoom().s, y: () => zoom().y, x: () => zoom().x, ease: "power2.inOut", duration: 0.12 }, 0.2)
      .to("[data-steps]", { opacity: 1, duration: 0.04 }, 0.3)
      .to("[data-steps]", { opacity: 0, duration: 0.04 }, 0.55)
      .fromTo(demo, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.05 }, 0.56)
      .to(demo, { opacity: 0, y: -16, duration: 0.06, ease: "power1.in" }, 0.84)
      .to(k, { scale: 1, y: 0, x: 0, ease: "sine.inOut", duration: 0.15 }, 0.85));

    // Each button does what it does on the real Khelu, in Khelu's own voice (assets/audio/voice, tools/voice-lines.json).
    const LINES = {
      hello: "Hello, my friend! I’m so happy to talk with you. What would you like to learn today?",
      "power-on": "Power on!", bye: "Bye bye!",
      "story-1": "Once upon a time, a little rabbit named Khelu found a shiny pebble by the river…",
      "story-2": "A tiny cloud wanted to be a rainbow. So it waited for the sun, and, splash! It painted the whole sky.",
      "story-3": "A sleepy moon forgot to go home. The stars giggled, and tucked it in behind the hills.",
      "story-4": "A little seed was scared of the dark soil. Then the rain whispered, “Grow!”, and up it popped, saying hello to the sun.",
    };
    const SHORT = ["story-2", "story-3", "story-4"];
    let on = true, talking = false, telling = false, idx = -1, greeted = false;
    // Phones: the card is in the page's flow, so its bubble never gets shorter than it has been (the typing dots would otherwise pull everything below it up for a moment, and iOS has no scroll anchoring to hide that).
    const say1 = (text) => { if (flat) { const bub = say.parentElement; bub.style.minHeight = Math.max(parseFloat(bub.style.minHeight) || 0, bub.getBoundingClientRect().height) + "px"; } say.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>'; gsap.delayedCall(0.5, () => { say.textContent = text; }); };
    const voice = (id) => { say1(LINES[id]); Sound.play(id); };
    const burst = () => { gsap.fromTo(ripples, { scale: 0.6, opacity: 0.9 }, { scale: 2, opacity: 0, duration: 1.1, stagger: 0.18, ease: "power1.out" }); gsap.fromTo(body, { scale: 1 }, { scale: 1.015, yoyo: true, repeat: 1, duration: 0.15 }); };
    // Whatever is pressed, on Khelu or in the list, lights up in both places.
    const mark = (c) => {
      $$(".demo__list button").forEach((b) => b.classList.toggle("is-on", b.dataset.ctrl === c));
      $$(".ctrl", k).forEach((b) => { b.classList.toggle("is-on", b.dataset.ctrl === c); if (b.dataset.ctrl === c) { b.classList.remove("is-press"); void b.offsetWidth; b.classList.add("is-press"); } });
    };
    const act = (c) => {
      Sound.unlock(); syncSound(); mark(c);
      if (c === "power") {
        on = !on; talking = telling = false; Sound.stop();
        gsap.to($(".kheelu__img", k), { filter: on ? "brightness(1)" : "brightness(0.8)", duration: 0.4 });
        if (on) { burst(); return voice("power-on"); } return voice("bye");
      }
      if (!on) { Sound.tone([392], 0.16); return say1("I’m switched off. Press Power to wake me."); }
      burst();
      if (c === "wake") {
        talking = !talking; telling = false; Sound.stop();
        if (talking) { Sound.tone([880]); gsap.delayedCall(0.2, () => Sound.play("hello")); return say1(LINES.hello); }
        Sound.tone([659, 523]); return say1("Okay! Press me again when you want to talk.");
      }
      if (c === "play") {
        talking = false; Sound.stop();
        if (telling) { telling = false; return say1("Story paused. Press the story button to hear it again."); }
        telling = true; return voice("story-1");
      }
      if (c === "next" || c === "prev") { talking = false; telling = true; idx = (idx + (c === "next" ? 1 : SHORT.length - 1)) % SHORT.length; Sound.stop(); return voice(SHORT[idx]); }
      if (c === "up" || c === "down") { const v = Sound.nudge(c === "up" ? 0.1 : -0.1); Sound.sfx("tick", 1); return say1(`${c === "up" ? "A little louder" : "A little quieter"}. Volume ${Math.round(v * 100)}%.`); }
    };
    // When the buttons come alive (with sound on), Khelu says hello in its own voice.
    greet = () => { if (greeted || !on || !Sound.on) return; greeted = true; burst(); voice("hello"); };
    const soundBtn = $("[data-sound]"), soundLabel = $("[data-sound-label]");
    const syncSound = () => { if (!soundBtn) return; soundBtn.setAttribute("aria-pressed", String(Sound.on)); soundLabel.textContent = Sound.on ? "Sound on" : "Tap for sound"; };
    soundBtn && soundBtn.addEventListener("click", () => { if (!Sound.started) { Sound.setMuted(false); Sound.unlock(); } else Sound.setMuted(!Sound.muted); syncSound(); if (Sound.on && live) greet(); });
    document.addEventListener("khelu:sound", () => { syncSound(); if (live) greet(); });
    $$("[data-ctrl]", track).forEach((b) => b.addEventListener("click", () => act(b.dataset.ctrl)));
    if (flat) {
      // Phones: the demo's live moment in an ordinary section: Khelu's tummy zoomed inside a window, the buttons live, the speaker listening.
      const win = $(".try__stage", track);
      const place = () => { const z = 1.9, H = k.offsetHeight, cy = k.offsetTop + H / 2; gsap.set(k, { scale: z, x: 0, y: win.offsetHeight * 0.5 - cy - 0.118 * H * z }); };
      place(); onResize(place); ScrollTrigger.addEventListener("refresh", place);
      listen.play(); setLive(true);
    }
  })();

  /* ---------- 3 · Why is the sky blue: Khelu sits in the sky and talks it through, step by step; then your child answers ---------- */
  (() => {
    const track = $("#asks"); const stage = $(".stage", track); const sky = $("[data-sky]", track); const k = $(".kheelu", sky); const ripples = $$(".kheelu__ripple", k);
    const say = $("[data-say]", track), sayText = $("[data-say-text]", track), sayLabel = $("[data-say-label]", track);
    const child = $("[data-child]", track), childText = $("[data-child-text]", track), childLabel = $("[data-child-label]", track);
    const steps = $$("[data-talk-steps] li", track), done = $("[data-talk-done]", track);
    const beam = $("[data-beam]", sky), bands = $$("[data-bands] path", sky), zig = $("[data-zig]", sky), clouds = $$("[data-clouds] path", sky), air = $("[data-air]", sky);
    const sun = $("[data-sun]", sky), sunCore = $("[data-sun-core]", sky), sunset = $("[data-sunset]", sky);
    // Step 0: your child asks. 1–3: Khelu explains. 4: Khelu asks back, and your child answers with a tap.
    const LINES = [
      null,
      { label: "Khelu", text: "Sunlight looks white, but it’s every colour mixed together.", bub: "--p-butter" },
      { label: "Khelu", text: "When it hits the air, the blue light bounces around the most.", bub: "--p-sky" },
      { label: "Khelu", text: "So everywhere you look, you see blue!", bub: "--p-mint" },
      { label: "Khelu asks back", text: "What colour do you think the sky turns at sunset?", bub: "--p-lilac" },
    ];
    const AT = [0.04, 0.15, 0.36, 0.56, 0.74];
    // Tiny air particles for the blue light to bounce off; they drift away from the pointer.
    const dots = [];
    for (let i = 0; i < 26; i++) { const c = document.createElementNS("http://www.w3.org/2000/svg", "circle"); const x = 290 + ((i * 53) % 330), y = 60 + ((i * 97) % 250); c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", 4 + (i % 4) * 1.6); c.setAttribute("fill", "#ffffff"); c.setAttribute("stroke", "#bcd6ee"); c.setAttribute("stroke-width", "1.5"); air.appendChild(c); dots.push({ c, x, y, qx: gsap.quickTo(c, "x", { duration: 0.6, ease: "power3" }), qy: gsap.quickTo(c, "y", { duration: 0.6, ease: "power3" }) }); }
    [beam, ...bands, zig].forEach((p) => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
    gsap.set(dots.map((d) => d.c), { opacity: 0, scale: 0, transformOrigin: "50% 50%" }); gsap.set(clouds, { opacity: 0, x: 90 });

    // The scene itself is scrubbed by the scroll (phones: played once, over ~9 s, when the section comes into view).
    const scene = end(gsap.timeline(flat ? { paused: true } : { scrollTrigger: { trigger: track, start: "top top", end: "bottom bottom", scrub: 0.6 } })
      .fromTo(sky, { scale: 0.94, opacity: 0.6 }, { scale: 1, opacity: 1, duration: 0.06, ease: "power2.out" }, 0)
      .to(beam, { strokeDashoffset: 0, duration: 0.05, ease: "none" }, 0.15)
      .to(bands, { strokeDashoffset: 0, duration: 0.12, stagger: 0.012, ease: "power1.out" }, 0.19)
      .to(dots.map((d) => d.c), { opacity: 1, scale: 1, duration: 0.05, stagger: 0.002, ease: pop(2) }, 0.36)
      .to(bands.filter((b) => !b.hasAttribute("data-blue")), { opacity: 0.12, duration: 0.06 }, 0.38)
      .to(zig, { strokeDashoffset: 0, duration: 0.12, ease: "none" }, 0.4)
      .to(dots.map((d) => d.c), { attr: { fill: "#cfe6fb", stroke: "#7fbcef" }, duration: 0.08, stagger: 0.002 }, 0.42)
      .to("[data-bluesky]", { opacity: 1, duration: 0.1 }, 0.56)
      .to([zig, beam, ...bands], { opacity: 0, duration: 0.08 }, 0.58)
      .to(dots.map((d) => d.c), { opacity: 0.35, duration: 0.08 }, 0.6)
      .to(clouds, { opacity: 0.95, x: 0, duration: 0.12, stagger: 0.03, ease: "power2.out" }, 0.58));

    // Khelu's lines pop out of Khelu (not scrubbed: each line arrives with a bounce and sound ripples from the tummy).
    let step = -2, answered = false, said = 0;
    const speak = () => { gsap.fromTo(ripples, { scale: 0.6, opacity: 0.9 }, { scale: 2, opacity: 0, duration: 1.1, stagger: 0.18, ease: "power1.out" }); hop(k, 10); };
    const line = (label, text, bub) => {
      sayLabel.textContent = label; say.style.setProperty("--bub", `var(${bub})`);
      sayText.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>'; const id = ++said;
      gsap.fromTo(say, { opacity: 0, y: 14, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: pop(1.8), overwrite: true });
      gsap.delayedCall(0.5, () => { if (id === said) { sayText.textContent = text; speak(); } });
    };
    const toSunset = (on) => { gsap.to(sunset, { opacity: on ? 1 : 0, duration: on ? 1.8 : 0.6, ease: "sine.inOut" }); gsap.to(sun, { y: on ? 250 : 0, x: on ? (phone() ? 90 : 200) : 0, duration: on ? 2.2 : 0.6, ease: "sine.inOut" }); gsap.to(sunCore, { attr: { fill: on ? "#ff8a4c" : "#ffc861" }, duration: 1.6 }); gsap.to(clouds, { fill: on ? "#ffd9d0" : "#ffffff", duration: 1.6 }); };
    const ask = () => { answered = false; child.classList.remove("is-answered"); child.classList.add("is-asking"); childLabel.textContent = "Your turn"; childText.textContent = "Tap an answer for your child:"; done.classList.remove("is-on"); toSunset(false); };
    const answer = (c) => {
      answered = true; child.classList.remove("is-asking"); child.classList.add("is-answered"); childLabel.textContent = "Your child"; childText.textContent = `${c}!`;
      gsap.fromTo(child, { scale: 0.94 }, { scale: 1, duration: 0.4, ease: pop(2) });
      toSunset(true); done.classList.add("is-on");
      if (c === "Orange") return gsap.delayedCall(0.5, () => line("Khelu", "Yes! At sunset, light travels through lots more air. The blue bounces away, so the oranges and reds reach your eyes.", "--p-peach"));
      gsap.delayedCall(0.5, () => line("Khelu", `${c}? Ooh, good guess! Let’s watch the sun go down and see…`, "--p-pink"));
      gsap.delayedCall(3.2, () => { if (answered && step === 4) line("Khelu", "Look, it turns orange! At sunset, the blue bounces away, so the oranges and reds reach your eyes.", "--p-peach"); });
    };
    const go = (n) => {
      if (n === step) return; const prev = step; step = n;
      steps.forEach((li, i) => { li.classList.toggle("is-on", i + 1 === n); li.classList.toggle("is-done", i + 1 < n); });
      if (n < 0) { gsap.to([child, say], { opacity: 0, y: 10, duration: 0.3, overwrite: true }); return; }
      if (prev < 0) gsap.fromTo(child, { opacity: 0, y: 14, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: pop(1.8), overwrite: true });
      if (n < 4) { answered = false; child.classList.remove("is-asking", "is-answered"); childLabel.textContent = "Your child"; childText.textContent = "Why is the sky blue?"; done.classList.remove("is-on"); if (prev === 4) toSunset(false); }
      if (n === 0) { said++; gsap.to(say, { opacity: 0, y: 10, duration: 0.25, overwrite: true }); return; } // Khelu listens while your child asks
      const L = LINES[n]; line(L.label, L.text, L.bub);
      if (n === 4) ask();
    };
    const stepAt = (p) => { let n = -1; AT.forEach((t, i) => { if (p >= t) n = i; }); return n; };
    if (flat) { scene.timeScale(1 / 9).eventCallback("onUpdate", () => go(stepAt(scene.progress()))); ScrollTrigger.create({ trigger: stage, start: "top 70%", once: true, onEnter: () => scene.play() }); }
    else ScrollTrigger.create({ trigger: track, start: "top top", end: "bottom bottom", onUpdate: (st) => go(stepAt(st.progress)), onLeaveBack: () => go(-1) });
    $$("[data-answer]", child).forEach((b) => b.addEventListener("click", () => answer(b.dataset.answer)));
    $("[data-again]", child).addEventListener("click", () => { ask(); line(LINES[4].label, LINES[4].text, LINES[4].bub); });
    // The step list jumps to that point of the conversation.
    $$("[data-goto]", track).forEach((b) => b.addEventListener("click", () => { const i = +b.dataset.goto; scrollToY(track.offsetTop + (track.offsetHeight - stage.offsetHeight) * (AT[i] + 0.03)); }));
    if (fine) sky.addEventListener("pointermove", perFrame((e) => {
      const r = sky.getBoundingClientRect(); const s = Math.max(640 / r.width, 480 / r.height); // viewBox units per pixel (slice)
      const px = (e.clientX - r.left) * s, py = 480 - (r.bottom - e.clientY) * s; // xMinYMax slice
      dots.forEach((d) => { const dx = d.x - px, dy = d.y - py, dist = Math.hypot(dx, dy) || 1, f = Math.max(0, 1 - dist / 120) * 34; d.qx((dx / dist) * f); d.qy((dy / dist) * f); });
    }), { passive: true });
    sky.addEventListener("pointerleave", () => dots.forEach((d) => { d.qx(0); d.qy(0); }));
  })();

  /* ---------- 4 · A day at home: rooms change around Khelu as it speaks ---------- */
  (() => {
    const track = $("#day"); const scenes = $$(".scene", track); const dots = $$("[data-home-progress] i", track);
    const time = $("[data-home-time]"), line = $("[data-home-line]"), mode = $("[data-home-mode]"), say = $("[data-home-say]"), bubble = $("[data-home-bubble]");
    const k = $("[data-home-kheelu]"); const ripples = $$(".kheelu__ripple", k); gsap.set($("[data-ring]", k), { opacity: 1 });
    const DAY = [
      ["7:40 am · Breakfast", "The first <span class=\"mark mark--butter\">why</span> of the day.", "AI mode · on home Wi‑Fi", "What do you think makes toast crunchy?"],
      ["4:15 pm · After school", "It remembers <span class=\"mark mark--sky\">yesterday.</span>", "Picks up where you stopped", "Shall we find out how rockets land?"],
      ["6:30 pm · While you cook", "Something to think about. <span class=\"mark mark--mint\">Not a cartoon.</span>", "AI mode · on home Wi‑Fi", "How many spoons can you count?"],
      ["Sunday · At Nani’s", "Stories and jingles. <span class=\"mark mark--pink\">No Wi‑Fi.</span>", "Story mode · works offline", "Once upon a time, a little rabbit asked the moon a question…"],
      ["8:30 pm · Bedtime", "One last story. <span class=\"mark mark--lilac\">Lights low.</span>", "Story mode · works offline", "Goodnight! What shall we dream about?"],
    ];
    const talk = gsap.timeline({ repeat: -1 }); ripples.forEach((r, i) => talk.fromTo(r, { scale: 0.6, opacity: 0.8 }, { scale: 1.8, opacity: 0, duration: 1.4, ease: "power1.out" }, i * 0.7));
    // The room is never still: soft light motes rise, the scene breathes slowly and leans away from the pointer.
    const motes = $("[data-motes]", track); const MC = ["#ffffff", "#fff1c4", "#ffe6d3", "#dcedfc", "#ebe4fd"];
    for (let i = 0; i < 16; i++) { const m = document.createElement("i"); m.className = "mote"; m.style.left = 4 + ((i * 37) % 92) + "%"; m.style.setProperty("--s", 0.375 + (i % 4) * 0.25 + "rem"); m.style.setProperty("--c", MC[i % 5]); m.style.setProperty("--d", 8 + (i % 5) * 2 + "s"); m.style.setProperty("--delay", -i * 0.9 + "s"); m.style.setProperty("--dx", ((i % 3) - 1) * 3 + "rem"); motes.appendChild(m); }
    const room = $(".home__scenes", track);
    const drift = gsap.to(room, { scale: 1.05, duration: 9, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true });
    if (fine) { const px = gsap.quickTo(room, "x", { duration: 1.2, ease: "power3" }), py = gsap.quickTo(room, "y", { duration: 1.2, ease: "power3" });
      track.addEventListener("pointermove", perFrame((e) => { px(-(e.clientX / innerWidth - 0.5) * 24); py(-(e.clientY / innerHeight - 0.5) * 14); }), { passive: true }); }
    let cur = 0, copyTl = null, bubTl = null;
    const show = (i) => {
      if (i === cur) return; const dir = i > cur ? 1 : -1; const prev = cur; cur = i;
      // A fast scroll can pass several rooms at once: every room except the new one fades out, and the copy and bubble
      // timelines of a room already passed are dropped, so nothing flickers between two lines.
      scenes.forEach((sc, j) => { if (j !== i && (j === prev || gsap.getProperty(sc, "opacity") > 0)) gsap.to(sc, { opacity: 0, scale: 1.04, xPercent: 0, duration: 0.7, ease: "power2.inOut", overwrite: "auto" }); });
      gsap.fromTo(scenes[i], { opacity: 0, scale: 1.06, xPercent: (soft ? 1.5 : 3) * dir }, { opacity: 1, scale: 1, xPercent: 0, duration: soft ? 1 : 0.9, ease: "power3.out", overwrite: "auto" });
      if (soft) hop(k, 22);
      else gsap.timeline().to(k, { y: -38 * R(), duration: 0.25, ease: "power2.out", overwrite: "auto" }).to(k, { y: 0, duration: 0.45, ease: "bounce.out" });
      const [t, l, m, s] = DAY[i];
      if (copyTl) copyTl.kill(); if (bubTl) bubTl.kill();
      copyTl = gsap.timeline().to([time, line, mode], { opacity: 0, y: -12, duration: 0.2, stagger: 0.03 }).add(() => { time.textContent = t; line.innerHTML = l; mode.textContent = m; }).to([time, line, mode], { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: "power3.out" });
      bubTl = gsap.timeline().to(bubble, { opacity: 0, scale: 0.85, duration: 0.18, transformOrigin: "10% 100%" }).add(() => { say.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>'; }).to(bubble, { opacity: 1, scale: 1, duration: 0.35, ease: pop(2) }).add(() => { say.textContent = s; }, "+=0.5");
      dots.forEach((d, j) => d.classList.toggle("is-on", j === i));
    };
    const dayOn = (st) => { st.isActive ? talk.play() : talk.pause(); st.isActive ? drift.play() : drift.pause(); };
    if (flat) { ScrollTrigger.create({ trigger: track, start: "top bottom", end: "bottom top", onToggle: dayOn }); cycle($(".stage", track), DAY.length, 3800, show); } // phones: the five moments take turns while the section is on screen
    else ScrollTrigger.create({ trigger: track, start: "top top", end: "bottom bottom", onUpdate: (st) => show(Math.min(DAY.length - 1, Math.floor(st.progress * DAY.length * 0.999))), onToggle: dayOn });
  })();

  /* ---------- 5 · Languages: one greeting at a time, big, in its own script; the list follows the scroll ---------- */
  (() => {
    const track = $("#languages"); const stage = $(".stage", track); const words = $$(".lg__word", track); const items = $$(".lg__list li", track); const list = $(".lg__list", track);
    const cap = $("[data-lg-caption]", track); const k = $(".lg__khelu .kheelu", track); const ripples = $$(".kheelu__ripple", k);
    const L = [["Hello", "English", "#ffe6d3", "#e5793d"], ["Namaste", "Hindi", "#fff1c4", "#c98e0c"], ["Nomoskar", "Bengali", "#d8f2e7", "#1f9d6b"], ["Namaskaram", "Telugu", "#dcedfc", "#3b8fd9"],
      ["Vanakkam", "Tamil", "#fde4ee", "#d9578a"], ["Namaskara", "Kannada", "#ebe4fd", "#7c62e0"]];
    let cur = -1;
    const show = (i) => {
      if (i === cur) return; const prev = cur; cur = i; const [say, name, glow, ink] = L[i];
      stage.style.setProperty("--lgc", glow); stage.style.setProperty("--lgw", ink);
      items.forEach((li, j) => li.classList.toggle("is-on", j === i));
      // Phones: no blur on the big word (an animated filter on large text is costly on a phone GPU).
      const blur = (v) => (fine ? { filter: `blur(${v}px)` } : {});
      if (prev >= 0) gsap.to(words[prev], { opacity: 0, y: -28, ...blur(6), duration: 0.35, ease: "power2.in", overwrite: true });
      gsap.fromTo(words[i], { opacity: 0, y: 36, ...blur(6) }, { opacity: 1, y: 0, ...blur(0), duration: 0.6, delay: prev >= 0 ? 0.15 : 0, ease: "power3.out", overwrite: true });
      cap.textContent = `${say} · ${name}`;
      gsap.fromTo(ripples, { scale: 0.6, opacity: 0.85 }, { scale: 1.9, opacity: 0, duration: 1.1, stagger: 0.16, ease: "power1.out" });
      hop(k, 12);
      if (phone()) { const b = items[i]; list.scrollTo({ left: b.offsetLeft - list.clientWidth / 2 + b.offsetWidth / 2, behavior: "smooth" }); }
    };
    gsap.set(words, { opacity: 0 }); show(0);
    const auto = flat ? cycle(stage, L.length, 2600, show) : null; // phones: the greetings take turns while the section is on screen, until one is tapped
    if (!flat) ScrollTrigger.create({ trigger: track, start: "top top", end: "bottom bottom", onUpdate: (st) => show(Math.min(L.length - 1, Math.floor(st.progress * L.length * 0.999))) });
    // (The stage itself also carries a bare data-lg, so on laptops a tap anywhere in it runs this handler for greeting 0; phones listen to the buttons only.)
    $$(flat ? "button[data-lg]" : "[data-lg]", track).forEach((b) => b.addEventListener("click", () => { const i = +b.dataset.lg; show(i); if (flat) auto.picked(i); else scrollToY(track.offsetTop + (track.offsetHeight - stage.offsetHeight) * ((i + 0.5) / L.length)); }));
  })();

  /* ---------- 6 · Memory: a paper rocket carries yesterday's question to today's card ---------- */
  (() => {
    const board = $("[data-memory]"); const path = $("[data-mem-path]", board); const svg = path.ownerSVGElement; const ns = "http://www.w3.org/2000/svg"; const rocket = $("[data-rocket]", board);
    const defs = document.createElementNS(ns, "defs"), cp = document.createElementNS(ns, "clipPath"), rect = document.createElementNS(ns, "rect"); cp.id = "memclip";
    rect.setAttribute("x", 0); rect.setAttribute("y", -50); rect.setAttribute("height", 500); rect.setAttribute("width", 0); cp.appendChild(rect); defs.appendChild(cp); svg.prepend(defs); path.setAttribute("clip-path", "url(#memclip)");
    const [y, t] = $$(".mem-card", board); const len = path.getTotalLength(); const fly = { p: 0 }; let rocketW = 0; // measured once per resize
    const place = () => {
      const W = board.clientWidth / 640, H = board.clientHeight / 360; const at = path.getPointAtLength(fly.p * len), ahead = path.getPointAtLength(Math.min(len, fly.p * len + 2));
      const ang = Math.atan2((ahead.y - at.y) * H, (ahead.x - at.x) * W) * 180 / Math.PI;
      rect.setAttribute("width", at.x); const rw = rocketW || (rocketW = rocket.getBoundingClientRect().width);
      gsap.set(rocket, { x: at.x * W - rw / 2, y: at.y * H - rw * 0.35, rotation: ang + 13, opacity: fly.p > 0.005 && fly.p < 0.985 ? 1 : 0, transformOrigin: "50% 50%" });
    };
    gsap.timeline({ scrollTrigger: { trigger: board, start: "top 85%", end: "bottom 45%", scrub: 0.8 } })
      .from(y, { opacity: 0, y: 30, duration: 0.2 })
      .to(fly, { p: 1, duration: 0.6, ease: "sine.inOut", onUpdate: place }, ">")
      .from(t, { opacity: 0, y: 30, scale: 0.94, duration: 0.2 }, ">-0.08")
      .fromTo(t, { rotation: -2 }, { rotation: 0, duration: 0.1, ease: pop(3) }, ">-0.05");
    onResize(() => { rocketW = 0; place(); }); place();
  })();

  /* ---------- 7 · Bedtime stars ---------- */
  const sky = $("[data-stars]"); for (let i = 0; i < 34; i++) { const s = document.createElement("i"); s.className = "star"; s.style.left = Math.random() * 100 + "%"; s.style.top = Math.random() * 100 + "%"; s.style.animationDelay = Math.random() * 3 + "s"; sky.appendChild(s); }
  const notes = $("[data-notes]"); ["♪", "✦", "♫", "☾", "♪", "✦"].forEach((g, i) => { const n = document.createElement("i"); n.className = "note-float"; n.textContent = g; n.style.left = 40 + ((i * 7) % 22) + "%"; n.style.animationDelay = i * 0.85 + "s"; n.style.setProperty("--dx", (i % 2 ? 1 : -1) * (1 + (i % 3)) + "rem"); notes.appendChild(n); });

  /* ---------- 8 · Parent app: the v1.0.5 screens as a deck; the first one's learning stats pop out ---------- */
  (() => {
    const track = $("#app"); const stage = $(".stage", track); const items = $$("[data-app-list] li", track); const cards = $$(".appcard", track); const chips = $$("[data-app-chips] span", track); const blob = $("[data-app-blob]", track);
    const BLOB = ["#ffe6d3", "#dcedfc", "#ebe4fd"]; let cur = -1;
    const go = (i) => {
      if (i === cur) return; cur = i;
      items.forEach((it, j) => it.classList.toggle("is-on", j === i)); blob.style.background = BLOB[i];
      cards.forEach((c, j) => { const d = (j - i + cards.length) % cards.length; // 0 = front, then behind
        gsap.to(c, { x: d * 1.25 * 16 * R(), y: -d * 1.1 * 16 * R(), rotation: d === 0 ? 0 : d === 1 ? 4 : -4, scale: 1 - d * 0.06, opacity: d === 0 ? 1 : 0.55 - d * 0.15, zIndex: 10 - d, duration: 0.7, ease: "power3.out", overwrite: "auto" }); });
      gsap.to(chips, i === 0 ? { opacity: 1, y: 0, scale: 1, stagger: 0.08, duration: 0.5, delay: 0.25, ease: pop(2), overwrite: "auto" } : { opacity: 0, y: 10, scale: 0.9, duration: 0.25, overwrite: "auto" });
    };
    gsap.set(chips, { y: 14, scale: 0.9 }); go(0);
    const auto = flat ? cycle(stage, items.length, 4200, go) : null; // phones: the three screens take turns while the section is on screen, until one is tapped
    if (!flat) ScrollTrigger.create({ trigger: track, start: "top top", end: "bottom bottom", onUpdate: (st) => go(Math.min(items.length - 1, Math.floor(st.progress * items.length * 0.999))) });
    $$("[data-app]", track).forEach((b) => b.addEventListener("click", () => { const i = +b.dataset.app; go(i); if (flat) auto.picked(i); else scrollToY(track.offsetTop + (track.offsetHeight - stage.offsetHeight) * ((i + 0.5) / items.length)); }));
  })();

  /* ---------- 9 · Safety: cards stack; the one underneath settles back ---------- */
  (() => {
    const cards = $$("[data-stack] .scard");
    cards.forEach((c, i) => {
      gsap.from($(".scard__ico", c), { scale: 0.4, rotation: -20, opacity: 0, duration: 0.7, ease: pop(2), scrollTrigger: { trigger: c, start: "top 85%", once: true } });
      // The card underneath only settles back (scale): its words stay at full contrast while any of them still shows.
      if (i < cards.length - 1) gsap.to(c, { scale: 0.95, ease: "none", scrollTrigger: { trigger: cards[i + 1], start: "top 85%", end: "top 30%", scrub: true } });
    });
  })();

  /* ---------- Privacy: every promise in one list; the active one opens and is shown on the privacy centre ---------- */
  (() => {
    const track = $("#privacy"); if (!track) return; const stage = $(".stage", track);
    const items = $$("[data-pv] li", track), tags = $$("[data-pv-tags] .pv__tag", track), hl = $("[data-pv-hl]", track);
    // Rows on app-privacy-centre.webp (% from top, height; the app's banner is cropped out): keep chats, (none), (tags
    // instead), keep chats + voice, download + delete.
    const ROWS = [[31.6, 16], null, null, [31.6, 30], [61.1, 27.4]];
    let cur = -1;
    const go = (i) => {
      if (i === cur) return; cur = i;
      items.forEach((el, j) => el.classList.toggle("is-on", j === i));
      tags.forEach((t) => t.classList.toggle("is-on", +t.dataset.step === i));
      const r = ROWS[i]; hl.classList.toggle("is-red", i === 4);
      if (r) gsap.to(hl, { top: r[0] + "%", height: r[1] + "%", opacity: 1, duration: 0.6, ease: "power3.out", overwrite: "auto" }); else gsap.to(hl, { opacity: 0, duration: 0.3, overwrite: "auto" });
    };
    go(0);
    const auto = flat ? cycle(stage, items.length, 4200, go) : null; // phones: every promise is shown; the highlight on the privacy centre moves along, until one is tapped
    if (!flat) ScrollTrigger.create({ trigger: track, start: "top top", end: "bottom bottom", onUpdate: (st) => go(Math.min(items.length - 1, Math.floor(st.progress * items.length * 0.999))) });
    $$("[data-pv-go]", track).forEach((b) => b.addEventListener("click", () => { const i = +b.dataset.pvGo; go(i); if (flat) auto.picked(i); else scrollToY(track.offsetTop + (track.offsetHeight - stage.offsetHeight) * ((i + 0.5) / items.length)); }));
    gsap.from($(".pv__badge", track), { scale: 0.4, rotation: -25, opacity: 0, duration: 0.8, ease: pop(2.2), scrollTrigger: { trigger: track, start: "top 70%", once: true } });
    gsap.from($(".pv__card", track), { y: 80, rotation: 3, scrollTrigger: { trigger: track, start: "top bottom", end: "top top", scrub: 0.6 } });
  })();


  /* ---------- Backed by: cards rise in, one after another ---------- */
  (() => { const cards = $$("[data-backed] .backed__card"); if (cards.length) gsap.from(cards, { y: 40, opacity: 0, stagger: 0.1, duration: 0.8, ease: "power3.out", onComplete: glide(cards), scrollTrigger: { trigger: "[data-backed]", start: "top 85%", once: true } }); })();

  /* ---------- Real families: scroll moves the reel sideways; the card in the middle grows and plays ----------
     Laptops and tablets: the page's scroll moves the reel, and so does a sideways swipe on it (a trackpad's two-finger swipe, a mouse's
     shift+wheel, a finger on a touch screen). The swipe is turned into the page scroll that moves the reel that far, so the two never
     disagree and the bar follows. Phones (`flat`): the reel is an ordinary sideways swipe list (its own scroll).
     No flicker (2026-11-27): the middle card's preview starts only once the reel settles on it (a fast swipe used to start and stop a
     video on every card it passed), a preview fades in over its poster on its first decoded frame (a video with no frame yet can paint
     black on phones), and on phones the cards no longer rescale on every scroll frame (site.css sets the middle card's size). */
  (() => {
    const track = $("#films"); const reel = $("[data-reel]", track); if (!reel) return;
    const items = $$(".reel__item", reel); const bar = $("[data-reel-bar]", track);
    const dist = () => Math.max(0, reel.scrollWidth - innerWidth);
    let playing = null, best = null, centres = [], left0 = 0, st = null, settle = 0;
    // Each card's centre is measured once per layout, so the reel never reads layout while it moves: the distance to
    // the middle comes from the reel's own x. (A card's centre doesn't move when it scales, so its current scale is fine.)
    // Phones (`flat`): x is minus the reel's scrollLeft.
    const rx = () => (flat ? -reel.scrollLeft : gsap.getProperty(reel, "x"));
    const measure = () => { const r = reel.getBoundingClientRect(); left0 = r.left - (flat ? 0 : rx()); centres = items.map((it) => { const b = it.getBoundingClientRect(); return b.left + b.width / 2 - r.left + (flat ? reel.scrollLeft : 0); }); };
    // A preview shows (site.css: .is-on) once its first frame is decoded; until then the poster underneath stays in view.
    // Safari insurance: a hidden video may never get a frame callback, so the clock moving past 0 (a frame was decoded) and,
    // last of all, 0.6 s after "playing" also show it. A video that never plays (iPhone Low Power Mode) leaves the poster.
    $$("video", reel).forEach((v) => {
      const on = () => v.classList.add("is-on");
      v.addEventListener("playing", () => { if (v.classList.contains("is-on")) return; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(on); setTimeout(() => { if (!v.paused) on(); }, 600); });
      v.addEventListener("timeupdate", () => { if (v.currentTime > 0) on(); });
    });
    // The loops are small: the card in the middle and its neighbours load ahead, so a film is ready when it arrives.
    const load = (it) => { const v = it && it.matches(".film") ? $("video", it) : null; if (v && !v.src) { v.preload = "auto"; v.src = v.dataset.loop; } return v; };
    const play = (v) => { if (v !== playing && playing) playing.pause(); playing = v; if (v) v.play().catch(() => {}); };
    // The preview starts when the middle card has stayed the middle one for a moment.
    const playSoon = () => { clearTimeout(settle); settle = setTimeout(() => { if (st && st.isActive && best) play(load(best)); }, 220); };
    const focus = () => {
      const mid = innerWidth / 2, x = rx(); let next = null, bestD = 1e9;
      items.forEach((it, j) => { const d = Math.abs(left0 + x + centres[j] - mid); if (!flat) gsap.set(it, { scale: 0.86 + 0.14 * Math.max(0, 1 - d / (innerWidth * 0.6)) }); if (d < bestD) { bestD = d; next = it; } });
      if (next === best) return; best = next;
      items.forEach((it) => it.classList.toggle("is-center", it === best));
      if (!st || !st.isActive) return; // only the reel on screen plays
      const j = items.indexOf(best); load(items[j - 1]); load(items[j + 1]); load(items[j + 2]);
      if (playing && !best.contains(playing)) { playing.pause(); playing = null; }
      playSoon();
    };
    const onToggle = (s) => { if (s.isActive) { best = null; focus(); } else { clearTimeout(settle); play(null); } };
    if (flat) {
      // Phones: swiping the reel itself moves the bar and the middle card; the page's own scroll only starts and stops the preview while the section is on screen.
      let raf = 0; const move = () => { raf = 0; const m = reel.scrollWidth - reel.clientWidth; bar.style.transform = `scaleX(${m > 0 ? reel.scrollLeft / m : 0})`; focus(); };
      reel.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(move); }, { passive: true });
      st = ScrollTrigger.create({ trigger: track, start: "top bottom", end: "bottom top", onToggle });
    } else {
      st = gsap.to(reel, { x: () => -dist(), ease: "none", onUpdate() { bar.style.transform = `scaleX(${this.progress()})`; focus(); },
        scrollTrigger: { trigger: track, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true, onToggle } }).scrollTrigger;
      // Sideways swipes. `ratio`: page scroll per pixel of reel travel; the page is held inside the films while the swipe moves the reel.
      const ratio = () => { const d = dist(); return d > 0 ? (st.end - st.start) / d : 0; };
      // 1px inside the pin: at exactly st.start or st.end ScrollTrigger counts the films as not active, which stopped the preview and the swipes.
      const clamp = (y) => Math.min(st.end - 1, Math.max(st.start + 1, y));
      const go = (y) => (lenis ? lenis.scrollTo(clamp(y), { programmatic: false }) : scrollTo(0, clamp(y)));
      // Trackpad two-finger swipe (and shift+wheel): a mostly-sideways wheel over the films moves the reel. It is kept from the page
      // (and from the browser's swipe-back gesture) only while the films are pinned on screen.
      track.addEventListener("wheel", (e) => {
        if (e.ctrlKey || !st.isActive || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
        e.preventDefault(); e.stopPropagation();
        go((lenis ? lenis.targetScroll : scrollY) + e.deltaX * (e.deltaMode === 1 ? 16 : 1) * ratio());
      }, { passive: false });
      // A finger or pen dragged sideways on the reel (site.css gives the reel touch-action: pan-y, so up/down still scrolls the page
      // natively): the reel follows the finger and glides on after it lifts.
      let id = null, sx = 0, sy = 0, s0 = 0, lock = 0, vx = 0, lx = 0, lt = 0, glide = 0, dragged = false;
      const stopGlide = () => { cancelAnimationFrame(glide); glide = 0; };
      // Only while the films are pinned: a sideways drag above or below the pin would otherwise snap the page to the pin's edge.
      reel.addEventListener("pointerdown", (e) => { dragged = false; if (e.pointerType === "mouse" || !st.isActive) return; stopGlide(); id = e.pointerId; sx = lx = e.clientX; sy = e.clientY; s0 = scrollY; lock = 0; vx = 0; lt = e.timeStamp; });
      reel.addEventListener("pointermove", (e) => {
        if (e.pointerId !== id) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (!lock) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; lock = Math.abs(dx) > Math.abs(dy) ? 1 : 2; if (lock === 1) dragged = true; }
        if (lock !== 1) return;
        const dt = Math.max(1, e.timeStamp - lt); vx = 0.7 * ((e.clientX - lx) / dt) + 0.3 * vx; lx = e.clientX; lt = e.timeStamp;
        scrollTo(0, clamp(s0 - dx * ratio()));
      });
      const lift = (e) => {
        if (e.pointerId !== id) return; id = null; if (lock !== 1) return;
        let v = vx * ratio(), last = performance.now(); // page px per ms
        const step = (t) => { const dt = Math.min(32, t - last); last = t; v *= Math.pow(0.996, dt); if (Math.abs(v) < 0.03) { glide = 0; return; } scrollTo(0, clamp(scrollY - v * dt)); glide = requestAnimationFrame(step); };
        if (Math.abs(v) > 0.1) glide = requestAnimationFrame(step);
      };
      reel.addEventListener("pointerup", lift); reel.addEventListener("pointercancel", lift);
      // Any other input stops the glide: a finger, a wheel or trackpad scroll, a click, a key.
      addEventListener("touchstart", stopGlide, { passive: true }); addEventListener("wheel", stopGlide, { passive: true, capture: true }); addEventListener("pointerdown", stopGlide, true); addEventListener("keydown", stopGlide);
      reel.addEventListener("click", (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true); // a drag never opens a film
    }
    // The first film starts loading a screen before the reel arrives.
    ScrollTrigger.create({ trigger: track, start: "top 200%", once: true, onEnter: () => load(items.find((it) => it.matches(".film"))) });
    measure(); focus(); onResize(() => requestAnimationFrame(() => { measure(); focus(); })); ScrollTrigger.addEventListener("refresh", () => { measure(); best = null; focus(); });
  })();

  /* ---------- Films: preview on hover (touch: in view) ----------
     Not the reel's films: the reel plays its middle card itself, and cards sliding under a resting pointer used to start and stop
     previews many times a second while scrolling (flicker on laptops). */
  const startLoop = (v) => { if (!v.src) v.src = v.dataset.loop; v.play().catch(() => {}); };
  if (fine) $$(".film__play").forEach((f) => { if (f.closest("[data-reel]")) return; const v = $("video", f); f.addEventListener("pointerenter", () => startLoop(v)); f.addEventListener("pointerleave", () => v.pause()); });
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
    if (!bar || !("IntersectionObserver" in window)) return;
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
  function initStatic() {
    document.querySelectorAll(".scene").forEach((s, i) => { s.style.opacity = i === 0 ? 1 : 0; });
    document.getElementById("wa").classList.add("is-on");
  }
})();
