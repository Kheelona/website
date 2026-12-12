"use client";

import { useId } from "react";
import { CHILD_AGES } from "../lib/validate";

/**
 * The child's age on /thanks (K-272, D081, round 3 of 12 December 2026): six buttons, 3 · 4 · 5 · 6 · 7 · 7+, the PR #81 demo's chips
 * (a radio group in a fieldset; there is no "Other" and no answer under three), with the line "Khelu is for children aged 3+." under
 * them. Exactly one is required; the refusal line is the demo's ("Please choose your child’s age."). The value is text, "3" to "7" or
 * "7+", under the name `childAge`. It is held by the form's own state and the page's `ph-no-capture` container: nothing here
 * reads, stores or sends it anywhere else (no browser storage, no tracker).
 */
export function AgeChoice({
  legend,
  hint,
  error,
  defaultValue,
  onChoose,
}: {
  legend: string;
  hint: string;
  error?: string;
  /** The order's value, checked only if it is one of the six. */
  defaultValue?: string;
  /** Told when a button is chosen, so the form can clear its refusal. */
  onChoose?: () => void;
}) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const checked = (CHILD_AGES as readonly string[]).includes(defaultValue ?? "") ? defaultValue : undefined;
  return (
    <fieldset className={error ? "ks-age ks-age--error" : "ks-age"} aria-describedby={error ? `${hintId} ${errorId}` : hintId}>
      <legend className="ks-age__legend">{legend}</legend>
      <div className="ks-age__chips">
        {CHILD_AGES.map((age, i) => (
          <label key={age} className="ks-age__chip">
            <input
              type="radio"
              name="childAge"
              value={age}
              defaultChecked={age === checked}
              required={i === 0}
              aria-invalid={error && i === 0 ? true : undefined}
              onChange={onChoose}
            />
            <span>{age}</span>
          </label>
        ))}
      </div>
      <p className="kh-field__hint ks-age__hint" id={hintId}>
        {hint}
      </p>
      {error ? (
        <p className="kh-field__error ks-age__error" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
