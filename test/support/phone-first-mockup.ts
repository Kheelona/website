/** The approved store mockup's form as D077 (phone first, founder, 2026-12-02) changed it: the name, email and child's
 *  age fields go (Razorpay's window asks the email; the name and the age are asked after paying, on /thanks), and the
 *  consent tick becomes a sentence in a muted paragraph with the same two links. Everything else stays the mockup's,
 *  so the comparisons that use this still hold the rest of the form to the approved design. */
export function phoneFirstMockup<T extends Element>(root: T): T {
  root
    .querySelectorAll('input[name="parentName"], input[name="email"], input[name="childAge"]')
    .forEach((field) => field.closest(".kh-field")!.remove());
  const check = root.querySelector(".kh-check")!;
  const p = root.ownerDocument.createElement("p");
  p.className = "kh-body-s ks-muted ks-consent"; // ks-consent: the pay bar keeps clear of it (StorePayBar)
  p.innerHTML = check
    .querySelector(".kh-check__text > span")!
    .innerHTML.replace("I accept the", "By paying, you accept the")
    .replace(", and I am happy to hear about my own order on WhatsApp.", ", and we will message you about your order on WhatsApp.");
  check.replaceWith(p);
  return root;
}
