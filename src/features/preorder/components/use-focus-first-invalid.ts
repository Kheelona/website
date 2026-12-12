"use client";

import { useEffect, useState } from "react";

/**
 * Takes the reader to the first refused field, AFTER the refusal has been drawn (K-272, D081, round 3). A form that looks for
 * `[aria-invalid='true']` in the same handler that sets its errors looks too early: React has not rendered them yet, so the
 * first refusal found nothing and the page stayed where it was (the K-240 pattern; later refusals only worked because the
 * errors from the first were already there). The handler calls the returned function once it has set its errors; the effect runs
 * after that render, moves focus to the field and scrolls it to the middle of the screen.
 */
export function useFocusFirstInvalid(): () => void {
  const [refusals, setRefusals] = useState(0);
  useEffect(() => {
    if (refusals === 0) return;
    const first = document.querySelector<HTMLElement>("[aria-invalid='true']");
    first?.focus({ preventScroll: true });
    first?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [refusals]);
  return () => setRefusals((count) => count + 1);
}
