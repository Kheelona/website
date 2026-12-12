/** The approved store mockup's form as D077 (phone first, founder, 2026-12-02) changed it, and as K-272 (D081) changes it again:
 *  the name, email and child's age fields go (the email, the name and the age are asked after paying, on /thanks); and, from the
 *  founder's round 3 of 12 December 2026, the consent tick goes too. Acceptance is by paying: the button reads "Pay {amount} →"
 *  (the arrow is decoration) and the sentence beside it ends "By paying you accept the pre-order terms and the refund policy."
 *  around the two live links. What is left (the number, the pay button, the price sentence) is still held to the approved design. */
export function phoneFirstMockup<T extends Element>(root: T): T {
  root
    .querySelectorAll('input[name="parentName"], input[name="email"], input[name="childAge"]')
    .forEach((field) => field.closest(".kh-field")!.remove());
  root.querySelector(".kh-check.mk-consent")?.remove();
  // The demo's example in the empty number field (round 3): "98765 43210".
  root.querySelector('input[name="phone"]')?.setAttribute("placeholder", "98765 43210");
  const label = root.querySelector('button[type="submit"] > span');
  if (label) label.innerHTML = 'Pay <span data-src="TOKEN_PRICE">₹499</span> <span class="ks-pay-arrow" aria-hidden="true">→</span>';
  const sentence = root.querySelector(".mk-price");
  if (sentence) {
    const note = '<span class="kh-sr"> (opens in a new tab)</span>';
    sentence.insertAdjacentHTML(
      "beforeend",
      ` By paying you accept the <a href="terms.html" target="_blank" rel="noopener noreferrer">pre-order terms${note}</a> and the <a href="refund.html" target="_blank" rel="noopener noreferrer">refund policy${note}</a>.`,
    );
  }
  return root;
}
