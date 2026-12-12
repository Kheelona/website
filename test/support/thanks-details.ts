/** The built details step with the redesign's own additions taken away, so it can be held to the approved mockup's fold 3
 *  (mockup/pages/store-confirmation.html, `section#address`) as before (K-272, D081; wiki/qa/deviations.md V74; the founder's
 *  round 3 of 12 December 2026). What is taken away, each by its own name: the name, the email (a field, or the read-only line)
 *  and the child's age (six buttons), none of which the mockup has; the form's own lead (the mockup ends with it; the
 *  deviation is `K272_STORE.thanksFold3.reassuranceMovedUp`); the arrow the button carries; and the three-column row the PIN
 *  code, the city and the state share from 560 px, put back as the mockup's pair followed by the state on its own line.
 *  Nothing else is touched, and no money string is involved. */
export function withoutDetailsStep<T extends Element>(root: T): T {
  const copy = root.cloneNode(true) as T;
  copy.querySelectorAll('input[name="parentName"], input[name="email"], .ks-addr__email').forEach((field) => (field.closest(".kh-field") ?? field).remove());
  copy.querySelectorAll(".ks-age").forEach((age) => age.remove());
  copy.querySelectorAll(".ks-rd-grid2").forEach((row) => row.remove());
  const row = copy.querySelector(".ks-rd-grid3");
  if (row) {
    const state = row.lastElementChild!;
    row.after(state);
    row.className = "ks-addr__pair";
  }
  copy.querySelectorAll('button[type="submit"] [aria-hidden="true"]').forEach((arrow) => arrow.remove());
  const button = copy.querySelector('button[type="submit"] > span');
  if (button) button.textContent = (button.textContent ?? "").trim();
  copy.querySelector("form > p.ks-thanks__intro")?.remove();
  return copy;
}
