export interface FormatVNDOptions {
  /** Currency symbol placed after the number. Default "₫". */
  symbol?: "₫" | "đ" | "VND" | "none" | undefined;
}

const SYMBOLS: readonly string[] = ["₫", "đ", "VND", "none"];

// Linear in the number of digits: slice from the front in steps of 3.
function group(digits: string): string {
  const first = digits.length % 3 || 3;
  const parts = [digits.slice(0, first)];
  for (let i = first; i < digits.length; i += 3) parts.push(digits.slice(i, i + 3));
  return parts.join(".");
}

/**
 * Formats an amount as Vietnamese dong: "1.234.567 ₫".
 * Fractions are rounded half away from zero; no decimals are printed.
 * Throws TypeError for wrong types, RangeError for numbers that cannot be
 * represented exactly (NaN, ±Infinity, |n| > Number.MAX_SAFE_INTEGER).
 */
export function formatVND(amount: number | bigint, options?: FormatVNDOptions): string {
  const symbol = options?.symbol === undefined ? "₫" : options.symbol;
  if (typeof symbol !== "string" || !SYMBOLS.includes(symbol)) {
    throw new TypeError("formatVND: unsupported symbol option");
  }

  let negative: boolean;
  let digits: string;
  if (typeof amount === "bigint") {
    negative = amount < 0n;
    digits = (negative ? -amount : amount).toString();
  } else if (typeof amount === "number") {
    if (!Number.isFinite(amount)) throw new RangeError("formatVND: amount must be a finite number");
    const abs = Math.abs(amount);
    if (abs > Number.MAX_SAFE_INTEGER) {
      throw new RangeError("formatVND: amount exceeds Number.MAX_SAFE_INTEGER");
    }
    // abs - trunc(abs) is exact for doubles, so this is a true half-away-from-zero.
    const whole = Math.trunc(abs);
    digits = String(abs - whole >= 0.5 ? whole + 1 : whole);
    negative = amount < 0;
  } else {
    throw new TypeError("formatVND: amount must be a number or bigint");
  }

  const body = group(digits);
  const signed = negative && digits !== "0" ? `-${body}` : body;
  return symbol === "none" ? signed : `${signed} ${symbol}`;
}
