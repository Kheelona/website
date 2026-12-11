/** The approved store mockup's form as D077 (phone first, founder, 2026-12-02) changed it, and as K-272 (D081, the 11
 *  December flow) keeps it: the name, email and child's age fields go (the email, the name and the age are asked after
 *  paying, on /thanks). The consent tick stays, with its live words, so the comparisons that use this still hold the
 *  rest of the form (the number, the tick, the pay button) to the approved design. */
export function phoneFirstMockup<T extends Element>(root: T): T {
  root
    .querySelectorAll('input[name="parentName"], input[name="email"], input[name="childAge"]')
    .forEach((field) => field.closest(".kh-field")!.remove());
  return root;
}
