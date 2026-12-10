import { MOBILE_PREFIXES } from "./phone-prefixes";

const PREFIXES = new Set(MOBILE_PREFIXES);
// Separators removed anywhere: space, tab, NBSP, dot, hyphen.
const SEPARATORS = /[ \t\u00a0.-]/g;
const SHAPE = /^(?:\+84|84|0)([0-9]{2})([0-9]{7})$/;

/**
 * Normalizes a Vietnamese mobile number to E.164 ("+84912345678"), or returns
 * null. Never throws. Checks format and prefix only.
 */
export function normalizeVNPhone(input: string): string | null {
  if (typeof input !== "string") return null;
  const match = SHAPE.exec(input.replace(SEPARATORS, ""));
  if (match === null) return null;
  const [, prefix, rest] = match;
  if (prefix === undefined || rest === undefined || !PREFIXES.has(prefix)) return null;
  return `+84${prefix}${rest}`;
}

/**
 * True when normalizeVNPhone(input) is not null. Format and prefix only: it does
 * not check that the number exists, is active or who owns it. Never throws.
 */
export function isValidVNPhone(input: string): boolean {
  return normalizeVNPhone(input) !== null;
}
