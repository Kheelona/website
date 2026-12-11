/**
 * The first word of a parent's name, capitalised, for "All set, Priya." (K-272, D081). Presentation only: the order keeps the
 * name as typed. An empty name gives an empty string, so the caller can leave the greeting out.
 */
export function firstName(fullName: string): string {
  const [first = ""] = fullName.trim().split(/\s+/);
  return first.charAt(0).toUpperCase() + first.slice(1);
}
