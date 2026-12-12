import { storeRedesign } from "@/content/en-IN/store/store-redesign";

/**
 * The check-mark row under the pay button's fine print (K-272, D081, round 3: the PR #81 demo's `.trust` row): three short
 * promises, no links, no amounts. It replaces the store's earlier trust row with its links, the payment-window line and
 * the "Rather talk to a person?" line, which the demo does not have in the card (the payments line and the legal block
 * keep the rest). The pre-order form renders it inside its own block (a client island never draws server content, so
 * the page hands it in). Server component.
 */
export function StoreChecks() {
  return (
    <ul className="ks-rd-checks">
      {storeRedesign.phone.checks.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
