/**
 * Removes Vietnamese diacritics, including đ -> d and Đ -> D.
 * Case, spaces, punctuation, digits and emoji are kept. NFC and NFD input give
 * the same NFC output. Note: it strips every combining mark, not only
 * Vietnamese ones (é -> e, ñ -> n).
 */
export function removeVietnameseDiacritics(input: string): string {
  if (typeof input !== "string") {
    throw new TypeError("removeVietnameseDiacritics: input must be a string");
  }
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\u0111/g, "d")
    .replace(/\u0110/g, "D")
    .normalize("NFC");
}
