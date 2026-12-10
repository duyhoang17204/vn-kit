// Compiled by `npm run typecheck` (tsc --noEmit); not executed.
import {
  formatVND,
  isValidCCCDFormat,
  isValidVNPhone,
  normalizeVNPhone,
  removeVietnameseDiacritics,
  slugifyVietnamese,
  type FormatVNDOptions,
  type SlugifyOptions,
} from "../src/index";

const a: string = formatVND(1234567);
const b: string = formatVND(10n, { symbol: "VND" });
const c: string = removeVietnameseDiacritics("Hà Nội");
const d: string = slugifyVietnamese("Hà Nội", { separator: "_" });
const e: string | null = normalizeVNPhone("0912345678");
const f: boolean = isValidVNPhone("0912345678");
const g: boolean = isValidCCCDFormat("012345678901");
const o1: FormatVNDOptions = { symbol: "none" };
const o2: SlugifyOptions = { separator: "-" };

// Explicit undefined is accepted even with exactOptionalPropertyTypes (see tsconfig.json).
const o3: FormatVNDOptions = { symbol: undefined };
const o4: SlugifyOptions = { separator: undefined };
const h: string = formatVND(1, { symbol: undefined });
const i: string = slugifyVietnamese("a", { separator: undefined });

// @ts-expect-error null is not a valid symbol
formatVND(1, { symbol: null });
// @ts-expect-error null is not a valid separator
slugifyVietnamese("a", { separator: null });
// @ts-expect-error amount must be a number or bigint
formatVND("1");
// @ts-expect-error unknown symbol
formatVND(1, { symbol: "USD" });
// @ts-expect-error unknown separator
slugifyVietnamese("a", { separator: "." });

export { a, b, c, d, e, f, g, h, i, o1, o2, o3, o4 };
