import { pinMatchesState } from "@/lib/address/pin-state";
import { INDIAN_STATES } from "./india";

/** Validation for the pre-order form (§8.25-h).
 *
 *  Pure functions, no dependency, and the SAME functions run in the browser and
 *  in the route handler. That is the point: a client check is a courtesy to the
 *  parent and a server check is the only one that counts, and when they are two
 *  different implementations they drift until the form accepts something the
 *  server rejects with no explanation.
 *
 *  Messages are written to be read by a tired parent on a phone, so each one
 *  says what to do rather than what went wrong. */

/** The longest age answer we store. Named here because the route handler caps
 *  the incoming string at the same number, and two different numbers would mean
 *  the server silently trimming something the form accepted. */
export const CHILD_AGE_MAX = 20;

export type ContactInput = {
  parentName: string;
  phone: string;
  email: string;
  childAge: string;
  /** The single required tick: terms, refunds, and order updates on WhatsApp. */
  accepted: boolean;
};

export type AddressInput = {
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
};

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

/** Indian mobile numbers are ten digits starting 6 to 9. People type them with
 *  +91, with 0, and with spaces, and refusing those would be us being difficult
 *  about a number we can read perfectly well. */
export function normalisePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  const local = digits.startsWith("91") && digits.length === 12
    ? digits.slice(2)
    : digits.startsWith("0") && digits.length === 11
      ? digits.slice(1)
      : digits;
  return /^[6-9]\d{9}$/.test(local) ? local : null;
}

/** Deliberately permissive: the job of an email check on a form is to catch a
 *  typo, and the only real test of an address is whether our email arrives. A
 *  stricter regex rejects valid addresses and teaches nobody anything. */
function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(value.trim());
}

/** What a phone leaves in an email address: an invisible character from a paste,
 *  a space the keyboard put beside the @ or a dot, a full stop at the end. None
 *  of it is something the parent meant, so it goes before the check, the request
 *  and the payment window, and they all see the same address (D078). Lower case,
 *  as the route has always stored it. Running it twice changes nothing. */
export function normaliseEmail(raw: string): string {
  return raw
    .replace(/[\u00AD\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/g, "")
    .trim()
    .replace(/\s*([@.])\s*/g, "$1")
    .replace(/\.+$/, "")
    .toLowerCase();
}

/** Why an email address is refused, as one of four fixed codes (D079). A closed
 *  union on purpose: the form reports the code to its analytics and a typed
 *  string can never be one, so the address itself cannot leave through it. */
export type EmailRefusal = "email_empty" | "email_space" | "email_at" | "email_format";

/** One line per reason, because a parent who is told only that we need an email
 *  address reads it as "the box is empty" and taps again (D078). The empty line
 *  is the one it always was. */
const EMAIL_MESSAGES: Record<EmailRefusal, string> = {
  email_empty: "We need an email address, so we can send your confirmation.",
  email_space: "Please remove the space from your email address.",
  email_at: "An email address has one @ in it, like name@gmail.com.",
  email_format: "Please check your email address. It should look like name@gmail.com.",
};

/** Why the check refuses an address, as a fixed code (D079); null when it accepts
 *  it. The first matching reason wins, and the message above and the code the form
 *  reports come from this one place, so they cannot drift apart. */
export function emailRefusal(value: string): EmailRefusal | null {
  if (looksLikeEmail(value)) return null;
  const email = value.trim();
  if (email === "") return "email_empty";
  if (/\s/.test(email)) return "email_space";
  if (email.split("@").length !== 2) return "email_at";
  return "email_format";
}

export function validateContact(input: ContactInput): FieldErrors<ContactInput> {
  const errors: FieldErrors<ContactInput> = {};

  const name = input.parentName.trim();
  if (name.length < 2) errors.parentName = "We need a name to put on the order.";
  else if (name.length > 80) errors.parentName = "That is longer than we can fit on a label.";

  if (!normalisePhone(input.phone)) {
    errors.phone = "We need a 10 digit Indian mobile number, the one you use on WhatsApp.";
  }

  const emailReason = emailRefusal(input.email);
  if (emailReason) errors.email = EMAIL_MESSAGES[emailReason];

  /* Free text since 2026-08-23 (founder call). This was a six-option dropdown,
     and a dropdown was the wrong control for it: a parent whose child is two and
     a half, or who is buying for two children, had no honest option to pick, and
     the picker cost a tap and a scroll on a phone for a fact we use only to plan
     production. Whatever they type is more use to us than the nearest option.
     Permissive for the same reason as the email check above: the job here is to
     notice an empty field, not to argue with how somebody writes an age. */
  const age = input.childAge.trim();
  if (age.length < 1) {
    errors.childAge = "Tell us your child's age, so we send you the right thing.";
  } else if (age.length > CHILD_AGE_MAX) {
    errors.childAge = "Just the age is enough, like 3, or 2 and 5 for two children.";
  }

  if (!input.accepted) {
    errors.accepted = "Please tick the box to accept the pre-order terms.";
  }

  return errors;
}

/** PHONE FIRST (D077, founder, 2026-12-02; D081, round 3 of 12 December): before the payment the store asks for the WhatsApp
 *  number and nothing else. There is NO tick: the parent accepts the pre-order terms and the refund policy by paying, as the
 *  line under the button says ("By paying you accept…"), and the server records the time of that press (create-order). The
 *  email, the name, the child's age and the address come after paying, on /thanks. The message is the live one, word for word. */
export type PhoneStartInput = Pick<ContactInput, "phone">;

export function validatePhoneStart(input: PhoneStartInput): FieldErrors<PhoneStartInput> {
  const errors: FieldErrors<PhoneStartInput> = {};
  if (!normalisePhone(input.phone)) {
    errors.phone = "We need a 10 digit Indian mobile number, the one you use on WhatsApp.";
  }
  return errors;
}

/** The six answers to "Your child's age" on /thanks (D081, round 3: buttons, stored as text). 7+ is for a child past seven; there
 *  is no "Other" and no answer under three (Khelu is for children aged 3+). The legacy full-form `validateContact` keeps its
 *  free-text rule for the old open pages. */
export const CHILD_AGES = ["3", "4", "5", "6", "7", "7+"] as const;
export type ChildAge = (typeof CHILD_AGES)[number];
export const CHILD_AGE_REFUSAL = "Please choose your child’s age.";

/** The details asked after payment, beside the address (D077, D081): the name and the child's age, and the email while the
 *  order has none. The email is asked once, here, because Razorpay's window does not ask it. The caller runs
 *  `normaliseEmail` first (D078), and the reasons and their lines are the store's own four (D078, D079). */
export type DetailsInput = { parentName: string; childAge: string; email: string };

export function validateDetails(input: DetailsInput, needEmail: boolean): FieldErrors<DetailsInput> {
  const errors: FieldErrors<DetailsInput> = {};
  const name = input.parentName.trim();
  if (name.length < 2) errors.parentName = "We need a name to put on the order.";
  else if (name.length > 80) errors.parentName = "That is longer than we can fit on a label.";
  if (!(CHILD_AGES as readonly string[]).includes(input.childAge)) errors.childAge = CHILD_AGE_REFUSAL;
  if (needEmail || input.email.trim()) {
    const emailReason = emailRefusal(input.email);
    if (emailReason) errors.email = EMAIL_MESSAGES[emailReason];
  }
  return errors;
}

export function validateAddress(input: AddressInput): FieldErrors<AddressInput> {
  const errors: FieldErrors<AddressInput> = {};

  /* Anything typed is enough for the house and street, and for the city. This
     is asked after the parent has paid, so a stricter bar can only ever leave
     a paid order with no address (K-165). A house called "10" was refused when
     the minimum was five characters (K-182). An address that looks odd can be
     checked with the parent later; one that was never saved cannot (D072). */
  const line1 = input.line1.trim();
  if (line1.length < 1) errors.line1 = "We need the flat or house and the street.";
  else if (line1.length > 120) errors.line1 = "Please shorten this a little.";

  if (input.line2.trim().length > 120) errors.line2 = "Please shorten this a little.";

  const city = input.city.trim();
  if (city.length < 1) errors.city = "Which city or town?";
  else if (city.length > 60) errors.city = "Please shorten this a little.";

  if (!(INDIAN_STATES as readonly string[]).includes(input.state)) {
    errors.state = "Pick your state from the list.";
  }

  /* An Indian PIN code is six digits and never starts with 0. Catching that
     here saves a parcel from going to a sorting office that does not exist. */
  if (!/^[1-9]\d{5}$/.test(input.pincode.trim())) {
    errors.pincode = "A PIN code is six digits, and never starts with a zero.";
  } else if (!errors.state && !pinMatchesState(input.pincode, input.state)) {
    /* A well-formed PIN whose first three digits belong to another state is
       nearly always a mistyped digit or the wrong state in the list, and either
       one sends the parcel to the wrong sorting office. The table behind this
       (src/lib/address/pin-state.ts) is deliberately generous: a prefix it does
       not know always passes, and a prefix shared by several states accepts all
       of them, so a parent who has paid is never blocked by a gap in our list
       (D072). Only the format message above wins over this one, and nothing is
       said about the PIN while the state itself is still invalid. */
    errors.pincode = "This PIN code belongs to a different state. Please check your PIN code and state.";
  }

  return errors;
}

export function hasErrors<T>(errors: FieldErrors<T>): boolean {
  return Object.keys(errors).length > 0;
}
