import { removeVietnameseDiacritics } from "./diacritics";

export interface SlugifyOptions {
  /** Joining character. Default "-". */
  separator?: "-" | "_" | undefined;
}

/**
 * Builds a URL slug: diacritics removed, lower case, apostrophes dropped, every
 * run of characters outside [a-z0-9] becomes one separator, ends are trimmed.
 * Non-Latin text and emoji are dropped; if nothing is left the result is "".
 */
export function slugifyVietnamese(input: string, options?: SlugifyOptions): string {
  const separator = options?.separator === undefined ? "-" : options.separator;
  if (separator !== "-" && separator !== "_") {
    throw new TypeError("slugifyVietnamese: separator must be '-' or '_'");
  }
  if (typeof input !== "string") {
    throw new TypeError("slugifyVietnamese: input must be a string");
  }
  const joined = removeVietnameseDiacritics(input)
    .toLowerCase()
    .replace(/['\u2019\u02bc]/g, "")
    .replace(/[^a-z0-9]+/g, separator);
  const start = joined.startsWith(separator) ? 1 : 0;
  const end = joined.length > start && joined.endsWith(separator) ? joined.length - 1 : joined.length;
  return joined.slice(start, end);
}
