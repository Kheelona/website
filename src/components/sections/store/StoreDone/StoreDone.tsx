import type { ReactNode } from "react";
import { ICON_CHECK } from "@/assets/icons.generated";
import { Glyph } from "@/components/ui/Icon/Glyph";
import { storeRedesign } from "@/content/en-IN/store/store-redesign";
import { fillSlots } from "../ConfirmationHead/slot-text";

/** One row of the summary: its term, its value and, under the value, a small line. */
export interface DoneRow {
  readonly term: string;
  readonly value: ReactNode;
  readonly note?: string;
}

export interface StoreDoneProps {
  /** The parent's first name, capitalised (lib/format/name.ts). */
  readonly firstName: string;
  /** The email the confirmation goes to, from the order row. */
  readonly email: string;
  /** The summary rows, in order (the page derives them from the order row). */
  readonly rows: readonly DoneRow[];
  /** The h1's id. */
  readonly id?: string;
}

/**
 * The top of the done state of /thanks (K-272, D081, round 3 of 12 December; the demo's `.done` pane with our true facts): a green
 * tick, "All set, {first name}.", the lede ("Khelu is reserved for you. Your confirmation is on its way to {email}.") and the
 * summary: Order, Paid today, Before delivery, Delivering to, When. Drawn on the server and handed to AddressForm as its
 * `summary`, which prints it with the two buttons ("Change details", "Back to kheelona.com") and swaps it for the form when
 * "Change details" is pressed. Shown once the order is paid and has its email, name, child's age and address. The name, the email and
 * the address are the order's own, printed as text inside the page's `ph-no-capture ph-mask` container. Server component.
 */
export function StoreDone({ firstName, email, rows, id = "thanks-title" }: StoreDoneProps) {
  const copy = storeRedesign.done;
  return (
    <>
      <span className="ks-rd-done__badge" aria-hidden="true">
        <Glyph d={ICON_CHECK} />
      </span>
      <h1 className="ks-rd-pane__title" id={id}>
        {firstName ? `${copy.heading.lead}${firstName}${copy.heading.tail}` : copy.heading.bare}
      </h1>
      <p className="ks-rd-pane__lead">{fillSlots(copy.lede, { email })}</p>
      <dl className="ks-rd-sum">
        {rows.map((row) => (
          <div key={row.term}>
            <dt>{row.term}</dt>
            <dd>
              {row.value}
              {row.note ? <small>{row.note}</small> : null}
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}
