import { Alert } from "@/components/ui/Alert/Alert";
import { payRecoveryCopy } from "@/content/en-IN/store/pay-recovery";

/** "Your payment is still open." with the two things a parent can do about it (D070 / B2, K-172): finish paying the
 *  order they already started, or forget it and use the form. A DS info Alert (role=status, announced politely) in the
 *  form's own column, above the pay button; shown only when the server says the order this tab started is still unpaid.
 *  In the demo's status-box look (D081, round 3: the `.paid` banner's layout, icon and bold line, in a peach tint, with
 *  "Continue paying" as the primary button and "Start again" as the ghost one; store-redesign.css, `ks-pay-open`).
 *  Presentation only: what the buttons do lives in PreorderForm, and the role and the `.kh-alert` class stay (the pay bar
 *  reads them). */
export function PayRecoveryNotice({ onContinue, onStartAgain }: { onContinue: (event: React.MouseEvent<HTMLButtonElement>) => void; onStartAgain: () => void }) {
  return (
    <Alert
      className="ks-pay-open"
      title={payRecoveryCopy.notice}
      action={
        <div className="ks-inapp__action">
          <button type="button" className="kh-btn kh-btn--primary kh-btn--s" onClick={onContinue}>
            {payRecoveryCopy.continue}
          </button>
          <button type="button" className="kh-btn kh-btn--ghost kh-btn--s" onClick={onStartAgain}>
            {payRecoveryCopy.startAgain}
          </button>
        </div>
      }
    />
  );
}
