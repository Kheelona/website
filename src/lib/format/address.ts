import type { PreorderAddress } from "@/lib/store/db";

/**
 * The delivery address as one line for the done state's "Your delivery address" row (K-272, D081): the house and street,
 * the landmark when there is one, the city, then the state and the PIN code. Presentation only; the order keeps the
 * fields as they were saved.
 */
export function addressText(address: PreorderAddress): string {
  const lines = [address.line1, address.line2, address.city].filter((part) => Boolean(part) && part.trim() !== "");
  return `${lines.join(", ")}, ${address.state} ${address.pincode}`;
}
