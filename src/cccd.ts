const CCCD = /^[0-9]{12}$/;

/**
 * True only for a string of exactly 12 ASCII digits (leading zeros kept; no
 * trimming). Format only: it does not check the structure or check digit, nor
 * that the number belongs to a real person. Never throws.
 */
export function isValidCCCDFormat(input: string): boolean {
  return typeof input === "string" && CCCD.test(input);
}
