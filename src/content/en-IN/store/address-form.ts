import type { AddressFormCopy } from "@/components/sections/store/AddressStep/address-step.types";

/**
 * The address form's words (/thanks fold 3; mockup/store-confirmation.html; task 5.16, moved here by task 4.8). A
 * words-only module: the form is a client island and imports this alone, and this imports nothing but its type, so the
 * seller facts and the organisation node the confirmation page reads (confirmation.ts) stay out of the browser bundle
 * (client-words.test.ts). The handler's own failure lines stay where the frozen logic has them.
 */
export const addressForm = {
  labels: {
    parentName: "Your name",
    childAge: "Your child’s age",
    email: "Email",
    line1: "Flat or house, and street",
    line2: "Landmark or area (optional)",
    pincode: "PIN code",
    city: "City or town",
    state: "State",
  },
  hints: {
    /* NEW words (K-272, D081 round 3: the age is six buttons, so the example is gone): "3+", never "3 to 7", in an edited string. */
    childAge: "Khelu is for children aged 3+.",
    /* The live hint (preorder-form.ts), not #67's "We send…". */
    email: "We email your confirmation here.",
  },
  statePlaceholder: "Choose your state",
  /* NEW words (K-272, D081; founder sign-off list, row 62): the form asks the email, the name and the age too, so it saves "and finish"; "Saving…" is live. */
  save: "Save and finish",
  saving: "Saving…",
  reassurance:
    "Your order is already safe. This can wait if you’re in the middle of something: the link in your email brings you straight back here.",
  /* NEW words (K-272, D081, founder's sign-off list): the email is asked here, once, so a paid order often has none yet,
     and then there is no link in an email to come back by. The founder calls the WhatsApp number instead. */
  reassuranceNoEmail: {
    before: "Your order is already safe. This can wait if you’re in the middle of something: we’ll call you on ",
    after: " to take these details.",
  },
  /* NEW words (K-272, D081): the order already has an email (Razorpay handed one over, or it was saved before), so it is
     shown, never asked again, and a change is a person-to-person job. */
  emailKnown: {
    before: "To change this email, ",
    link: "message us on WhatsApp",
    after: ".",
  },
  /* NEW words (K-272, D081, round 3; the demo's two buttons), on the done screen. */
  done: { change: "Change details", back: "Back to kheelona.com" },
  saved: {
    title: "We have your address.",
    before: "That is everything we need. You can change it any time before dispatch: ",
    link: "message us on WhatsApp",
    after: " and we will update it.",
    change: "Change it here instead",
  },
} as const satisfies AddressFormCopy;
