import type { ReactNode } from "react";
import { ICON_CHECK } from "@/assets/icons.generated";
import { Glyph } from "@/components/ui/Icon/Glyph";
import { storeRedesign } from "@/content/en-IN/store/store-redesign";
import { fillSlots } from "../ConfirmationHead/slot-text";

export interface StoreDoneProps {
  /** The parent's first name, capitalised (lib/format/name.ts). */
  readonly firstName: string;
  /** The email the confirmation goes to, from the order row. */
  readonly email: string;
  /** What follows the heading: the order card and the saved address (the page wires both). */
  readonly children: ReactNode;
  /** The h1's id, which names the section. */
  readonly id?: string;
}

/**
 * The done state of /thanks (K-272, D081; spec section 1 S4; the demo's `.done` pane): a green tick, "All set, {first name}.",
 * the live lede ("Your Khelu is reserved. Your confirmation is on its way to {email}."), then the order summary and the
 * saved address the page hands in. Shown once the order is paid and has its email, name, child's age and address. The
 * name and the email are the order's own, printed as text, inside the page's `ph-no-capture ph-mask` container. Server
 * component.
 */
export function StoreDone({ firstName, email, children, id = "thanks-title" }: StoreDoneProps) {
  const copy = storeRedesign.done;
  return (
    <section className="ks-rd-done" aria-labelledby={id}>
      <span className="ks-rd-done__badge" aria-hidden="true">
        <Glyph d={ICON_CHECK} />
      </span>
      <h1 className="ks-rd-pane__title" id={id}>
        {firstName ? `${copy.heading.lead}${firstName}${copy.heading.tail}` : copy.heading.bare}
      </h1>
      <p className="ks-rd-pane__lead">{fillSlots(copy.lede, { email })}</p>
      {children}
    </section>
  );
}
