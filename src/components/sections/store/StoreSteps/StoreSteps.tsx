import clsx from "clsx";
import { storeRedesign } from "@/content/en-IN/store/store-redesign";

export interface StoreStepsProps {
  /** The step the parent is on: 1 the phone, 2 the payment, 3 the delivery details; "done" when all three are complete. */
  readonly current: 1 | 2 | 3 | "done";
  /** What the second step names: the amount of the order, formatted by the page ("₹499"). */
  readonly amount: string;
}

/**
 * The checkout's step bar (K-272, D081; spec section 5 rows 16 and 17; the demo's `.costeps`): Phone, Pay and the amount,
 * Delivery. The current step is marked for assistive technology (`aria-current="step"`) and by colour and weight; a
 * finished step shows a tick. The colours are the redesign's darker green (4.5:1 on white, which the demo's #1f9d6b
 * was not). Server component.
 */
export function StoreSteps({ current, amount }: StoreStepsProps) {
  const copy = storeRedesign.steps;
  const names = [copy.phone, `${copy.pay} ${amount}`, copy.delivery];
  return (
    <ol className="ks-rd-steps" aria-label={copy.label}>
      {names.map((name, index) => {
        const step = index + 1;
        const done = current === "done" || step < current;
        const now = current === step;
        return (
          <li key={name} className={clsx(done && "is-done", now && "is-now")} aria-current={now ? "step" : undefined}>
            <i aria-hidden="true">{done ? "" : step}</i>
            <span>{name}</span>
          </li>
        );
      })}
    </ol>
  );
}
