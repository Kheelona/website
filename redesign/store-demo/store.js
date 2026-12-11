/* Demo store flow: 1 phone → 2 pay (dummy, stands in for Razorpay) → 3 delivery details → done.
   Nothing leaves the browser: the order is kept in this browser's storage so a reload after paying lands back on
   the details step, as the real link on WhatsApp would. "Start over" clears it. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const KEY = "kh-store-demo";
  const STATES = ["Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
    "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand",
    "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha",
    "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];

  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode: the flow still works, it just won't survive a reload */ } };
  let S = load() || { step: "phone" };

  const phoneForm = $('[data-pane="phone"]'), detailsForm = $('[data-pane="details"]'), done = $('[data-pane="done"]');
  const dialog = $(".pay");
  const stateSel = $("#state");
  STATES.forEach((s) => stateSel.add(new Option(s, s)));

  /* ---------- helpers ---------- */
  const digits = (v) => v.replace(/\D/g, "");
  // Accept "98765 43210", "+91 98765-43210", "098765 43210": keep the 10-digit national number.
  const national = (v) => { let d = digits(v); if (d.length === 12 && d.startsWith("91")) d = d.slice(2); if (d.length === 11 && d.startsWith("0")) d = d.slice(1); return d; };
  const prettyPhone = (d) => `+91 ${d.slice(0, 5)} ${d.slice(5)}`;
  const setErr = (input, msg) => { const f = input.closest(".field"); f.classList.toggle("is-bad", !!msg); const e = $(".err", f); if (e) e.textContent = msg || ""; return !msg; };
  const orderId = () => "KH-DEMO-" + Math.random().toString(36).slice(2, 7).toUpperCase();

  /* ---------- render ---------- */
  const order = ["phone", "pay", "details", "done"];
  function render(focus) {
    const at = order.indexOf(S.step === "done" ? "done" : S.step);
    $$("[data-step-dot]").forEach((li) => {
      const i = order.indexOf(li.dataset.stepDot);
      li.classList.toggle("is-done", i < at); li.classList.toggle("is-now", i === at);
      if (i === at) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
    $(".costeps").hidden = S.step === "phone"; // the steps appear only after paying
    phoneForm.hidden = S.step !== "phone"; detailsForm.hidden = S.step !== "details"; done.hidden = S.step !== "done";
    $$("[data-order]").forEach((el) => (el.textContent = S.order || ""));
    $$("[data-phone-show]").forEach((el) => (el.textContent = S.phone ? prettyPhone(S.phone) : ""));
    if (S.phone) $("#phone").value = prettyPhone(S.phone).slice(4);
    if (S.step === "details" && S.details) fill(S.details);
    if (S.step === "done") {
      const d = S.details;
      $("[data-first-name]").textContent = d.name.split(/\s+/)[0];
      $("[data-address]").textContent = [d.line1, d.line2, `${d.city} ${d.pin}`, d.state].filter(Boolean).join(", ");
    }
    if (focus) {
      const target = S.step === "done" ? $(".pane__title", done) : $("#checkout");
      target.focus({ preventScroll: true });
      if (innerWidth < 900) $("#checkout").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    }
  }
  function fill(d) {
    ["name", "email", "line1", "line2", "pin", "city", "state"].forEach((k) => { if (d[k] != null) detailsForm.elements[k].value = d[k]; });
    const r = $$('input[name="age"]', detailsForm).find((x) => x.value === d.age); if (r) r.checked = true;
  }

  /* ---------- 1 · phone ---------- */
  const phoneIn = $("#phone");
  phoneIn.addEventListener("input", () => {
    // Group as the parent types: 98765 43210
    const d = national(phoneIn.value).slice(0, 10);
    const shown = d.length > 5 ? `${d.slice(0, 5)} ${d.slice(5)}` : d;
    if (phoneIn.value !== shown && !/^\+|^0/.test(phoneIn.value)) phoneIn.value = shown;
    if (phoneIn.closest(".field").classList.contains("is-bad")) checkPhone();
  });
  function checkPhone() {
    const d = national(phoneIn.value);
    if (!d) return setErr(phoneIn, "Please enter your WhatsApp number.");
    if (d.length !== 10) return setErr(phoneIn, "That’s " + d.length + " digits. An Indian mobile number has 10.");
    if (!/^[6-9]/.test(d)) return setErr(phoneIn, "Indian mobile numbers start with 6, 7, 8 or 9.");
    return setErr(phoneIn, "");
  }
  phoneForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!checkPhone()) { phoneIn.focus(); return; }
    S.phone = national(phoneIn.value); save();
    openPay();
  });

  /* ---------- 2 · dummy payment ---------- */
  const payState = (name) => $$("[data-pay-state]", dialog).forEach((el) => (el.hidden = el.dataset.payState !== name));
  let busy = 0;
  function openPay() {
    $$("[data-phone-show]").forEach((el) => (el.textContent = prettyPhone(S.phone)));
    payState("choose");
    $$("[data-step-dot]").forEach((li) => { li.classList.toggle("is-now", li.dataset.stepDot === "pay"); li.classList.toggle("is-done", li.dataset.stepDot === "phone"); });
    dialog.showModal();
    $("[data-pay-go]", dialog).focus();
  }
  function closePay() { if (busy) return; dialog.close(); }
  dialog.addEventListener("close", () => { if (S.step === "phone") render(); });
  dialog.addEventListener("cancel", (e) => { if (busy) e.preventDefault(); });
  dialog.addEventListener("click", (e) => { if (e.target === dialog) closePay(); }); // tap outside the sheet
  $("[data-pay-close]", dialog).addEventListener("click", closePay);
  function pay(ok) {
    if (busy) return;
    payState("busy"); $(".pay__x", dialog).hidden = true;
    busy = setTimeout(() => {
      busy = 0; $(".pay__x", dialog).hidden = false;
      if (!ok) { payState("bad"); $("[data-pay-retry]", dialog).focus(); return; }
      payState("ok");
      S.method = ($('input[name="method"]:checked', dialog) || {}).value || "UPI";
      S.order = orderId(); S.paidAt = new Date().toISOString(); S.step = "details"; save();
      setTimeout(() => { dialog.close(); render(true); $("#name").focus({ preventScroll: true }); }, 900);
    }, 1600);
  }
  $("[data-pay-go]", dialog).addEventListener("click", () => pay(true));
  $("[data-pay-fail]", dialog).addEventListener("click", () => pay(false));
  $("[data-pay-retry]", dialog).addEventListener("click", () => payState("choose"));

  /* ---------- 3 · details ---------- */
  const rules = {
    name: (v) => (v.trim().length < 2 ? "Please tell us your name." : ""),
    email: (v) => (!v.trim() ? "Please enter your email." : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "That email doesn’t look right. Please check it."),
    line1: (v) => (v.trim().length < 5 ? "Please add your flat or house number and street." : ""),
    pin: (v) => (!/^\d{6}$/.test(v) ? "A PIN code has 6 digits." : /^0/.test(v) ? "Indian PIN codes don’t start with 0." : ""),
    city: (v) => (v.trim().length < 2 ? "Please add your city or town." : ""),
    state: (v) => (!v ? "Please choose your state." : ""),
  };
  const pinIn = $("#pin");
  pinIn.addEventListener("input", () => { pinIn.value = digits(pinIn.value).slice(0, 6); });
  Object.keys(rules).forEach((k) => {
    const el = detailsForm.elements[k];
    el.addEventListener("blur", () => { if (el.value) setErr(el, rules[k](el.value)); });
    el.addEventListener("input", () => { if (el.closest(".field").classList.contains("is-bad")) setErr(el, rules[k](el.value)); });
  });
  const ageBox = $("[data-age]").closest(".field");
  $$('input[name="age"]').forEach((r) => r.addEventListener("change", () => { ageBox.classList.remove("is-bad"); $(".err", ageBox).textContent = ""; }));
  // Keep what's typed if the parent leaves and comes back
  detailsForm.addEventListener("input", () => { S.details = read(); save(); });
  function read() { const f = detailsForm.elements; const a = $('input[name="age"]:checked', detailsForm); return { name: f.name.value.trim(), email: f.email.value.trim(), age: a ? a.value : "", line1: f.line1.value.trim(), line2: f.line2.value.trim(), pin: f.pin.value, city: f.city.value.trim(), state: f.state.value }; }
  detailsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    let first = null;
    Object.keys(rules).forEach((k) => { const el = detailsForm.elements[k]; if (!setErr(el, rules[k](el.value)) && !first) first = el; });
    if (!$('input[name="age"]:checked', detailsForm)) { ageBox.classList.add("is-bad"); $(".err", ageBox).textContent = "Please choose your child’s age."; first = first || $('input[name="age"]', detailsForm); }
    if (first) { first.focus(); return; }
    const btn = $(".co__cta", detailsForm); btn.disabled = true; btn.firstChild.textContent = "Saving… ";
    setTimeout(() => { btn.disabled = false; btn.firstChild.textContent = "Save and finish "; S.details = read(); S.step = "done"; save(); render(true); }, 700);
  });

  /* ---------- done ---------- */
  $("[data-edit]").addEventListener("click", () => { S.step = "details"; save(); render(true); $("#name").focus({ preventScroll: true }); });
  $("[data-reset]").addEventListener("click", () => {
    try { localStorage.removeItem(KEY); } catch { /* nothing stored */ }
    S = { step: "phone" }; phoneForm.reset(); detailsForm.reset();
    $$(".field.is-bad").forEach((f) => f.classList.remove("is-bad")); $$(".err").forEach((e) => (e.textContent = ""));
    if (dialog.open) dialog.close();
    render(); scrollTo({ top: 0 }); phoneIn.focus({ preventScroll: true });
  });

  render();
})();
