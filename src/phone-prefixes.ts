/**
 * Mobile network prefixes accepted by normalizeVNPhone: the two digits that
 * follow the leading 0 of a 10-digit Vietnamese mobile number.
 *
 * VERIFICATION STATUS (checked 2026-12-10). Update this block with every change.
 *
 * Verified against Decision 798/QĐ-BTTTT of 25/05/2018 (Ministry of Information
 * and Communications, "Kế hoạch chuyển đổi mã mạng", 11 -> 10 digit conversion,
 * 21 old -> new code pairs). Read via the Ministry page
 * https://mic.gov.vn/ke-hoach-chuyen-doi-ma-mang-197137259.htm (search snippet
 * only: Vinaphone 83/84/85/81/82 and MobiFone 70/79/77/76/78) and the full
 * table on the mirror https://luatvietnam.vn/thong-tin/quyet-dinh-798-qd-btttt-2018-ke-hoach-chuyen-thue-bao-11-so-sang-10-so-163661-d1.html
 * (not an official site):
 *   Viettel      162..169 -> 32..39
 *   MobiFone     120,121,122,126,128 -> 70,79,77,76,78
 *   VinaPhone    123,124,125,127,129 -> 83,84,85,81,82
 *   Vietnamobile 186,188 -> 56,58
 *   Gmobile      199 -> 59
 *
 * NOT verified against any official document in this check (kept from the
 * design spec VN-KIT-01, which wrote them from memory): 52, 55, 86, 87, 88, 89
 * and 90..99. They are 10-digit codes that already existed or were allocated
 * outside Decision 798, so that decision does not list them. The numbering
 * plan currently in force (the Telecommunications Law 2023 framework and the
 * Cục Viễn thông numbering plan) was not read: official pages were not reachable
 * from this environment. Re-check before relying on this list.
 *
 * Prefixes allocated after the check date are rejected until this list is
 * updated.
 */
export const MOBILE_PREFIXES: readonly string[] = [
  // Verified (Decision 798/QĐ-BTTTT)
  "32", "33", "34", "35", "36", "37", "38", "39",
  "56", "58", "59",
  "70", "76", "77", "78", "79",
  "81", "82", "83", "84", "85",
  // Not verified against an official source (from spec VN-KIT-01)
  "52", "55",
  "86", "87", "88", "89",
  "90", "91", "92", "93", "94", "95", "96", "97", "98", "99",
];
