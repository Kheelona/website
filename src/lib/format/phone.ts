/**
 * How a parent reads an Indian mobile number back (D081): "+91 98765 43210", from the ten digits the order stores
 * (`normalisePhone`). Presentation only: the stored value, the request bodies and the team alert keep the ten digits.
 * Anything that is not ten digits comes back as it was, so a number this does not know is never changed or dropped.
 */
export function groupedPhone(stored: string): string {
  return /^\d{10}$/.test(stored) ? `+91 ${stored.slice(0, 5)} ${stored.slice(5)}` : stored;
}
