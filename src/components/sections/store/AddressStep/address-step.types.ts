import type { RichTextString } from "@/content/types";

/** The address step's heading and line (store-confirmation.html fold 3): one pair with no address yet, one once saved. */
export interface AddressStepCopy {
  readonly heading: RichTextString;
  /** The line under the heading; the details state prints none (K-272, D081): its one lead is the form's reassurance. */
  readonly intro?: RichTextString;
}

/** The address form's words (src/features/preorder/components/AddressForm.tsx, restyled in task 5.16): the five
 *  labels by field name, the state list's first option, the button and its busy label, the reassurance under it,
 *  and the saved state. Plain text: the form is a client island and prints them as they are. */
export interface AddressFormCopy {
  readonly labels: {
    /** Phone first (D077, D081): the details asked after paying, above the address. */
    readonly parentName: string;
    readonly childAge: string;
    readonly email: string;
    readonly line1: string;
    readonly line2: string;
    readonly pincode: string;
    readonly city: string;
    readonly state: string;
  };
  readonly hints: { readonly childAge: string; readonly email: string };
  readonly statePlaceholder: string;
  readonly save: string;
  readonly saving: string;
  readonly reassurance: string;
  /** The reassurance while the order has no email yet (D081): the founder's call to take the details, on the WhatsApp
   *  number. The words before the number, and after it. */
  readonly reassuranceNoEmail: { readonly before: string; readonly after: string };
  /** The email, once the order has one, is shown and not asked again (D081): the line under it, with the WhatsApp link
   *  in the middle. */
  readonly emailKnown: { readonly before: string; readonly link: string; readonly after: string };
  /** The done screen's two buttons (D081, round 3): the form opened again, and the way back to the marketing site. */
  readonly done: { readonly change: string; readonly back: string };
  readonly saved: {
    readonly title: string;
    /** The words before the WhatsApp link, the link's words, and the words after it. */
    readonly before: string;
    readonly link: string;
    readonly after: string;
    readonly change: string;
  };
}
