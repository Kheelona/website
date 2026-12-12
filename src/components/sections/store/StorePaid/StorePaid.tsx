import { ICON_CHECK } from "@/assets/icons.generated";
import { Glyph } from "@/components/ui/Icon/Glyph";
import { storeRedesign } from "@/content/en-IN/store/store-redesign";
import { fillSlots } from "../ConfirmationHead/slot-text";

export interface StorePaidProps {
  /** What was paid, formatted from the order row. */
  readonly amount: string;
  /** The order reference, from the row. */
  readonly orderRef: string;
  /** The WhatsApp number, already grouped for reading ("+91 98765 43210"). */
  readonly phone: string;
}

/**
 * The green banner at the top of /thanks once the payment has landed (K-272, D081, round 3 of 12 December; the demo's `.paid`):
 * a tick, "{amount} paid. Your Khelu is reserved." and, under it, "Order {order number} · {+91 grouped phone}". The amount, the
 * reference and the number are the order row's own. It names no email and makes no promise: what happens next is under it. A role
 * `status` region, so it is announced once. Server component.
 */
export function StorePaid({ amount, orderRef, phone }: StorePaidProps) {
  const copy = storeRedesign.paid;
  return (
    <div className="ks-rd-paid" role="status">
      <span className="ks-rd-paid__tick" aria-hidden="true">
        <Glyph d={ICON_CHECK} />
      </span>
      <div>
        <b>{fillSlots(copy.head, { amount })}</b>
        <span className="ks-rd-paid__meta">
          {copy.order} {orderRef} · {phone}
        </span>
      </div>
    </div>
  );
}
