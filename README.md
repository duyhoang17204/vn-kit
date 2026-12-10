# vn-kit

Small, dependency-free TypeScript helpers for Vietnamese data: VND formatting, diacritics removal, URL slugs, mobile phone normalization and CCCD format checks.

- Six functions, ESM and CommonJS builds, bundled type declarations.
- No runtime dependencies.
- Runs on Node.js 18 or later.

> **Status: not published to npm.** `npm install vn-kit` does not work yet. Install from a local tarball, as described below.

> **Format checks only.** `isValidVNPhone` and `isValidCCCDFormat` check the shape of a string. They do not prove that a number or a person exists. See [Format checks only](#format-checks-only).

## Install

The package is not on the npm registry. Build a tarball from a clone of this repository and install that file.

```sh
git clone https://github.com/duyhoang17204/vn-kit.git
cd vn-kit
npm ci
npm pack
```

`npm pack` runs from the repository root and writes `vn-kit-0.1.0.tgz` there. In your own project, install it by absolute path.

```sh
npm install /absolute/path/to/vn-kit-0.1.0.tgz
```

Installing straight from GitHub (`npm install github:duyhoang17204/vn-kit`) is not supported: the build output `dist/` is not committed and the package has no `prepare` script, so a GitHub install would contain no code.

## Usage

### ESM

```js
import {
  formatVND,
  removeVietnameseDiacritics,
  slugifyVietnamese,
  normalizeVNPhone,
  isValidVNPhone,
  isValidCCCDFormat,
} from "vn-kit";

console.log(formatVND(1234567));
console.log(slugifyVietnamese("Đặc sản Hà Nội"));
console.log(normalizeVNPhone("0912345678"));
```

```text
1.234.567 ₫
dac-san-ha-noi
+84912345678
```

### CommonJS

```js
const { formatVND, slugifyVietnamese, normalizeVNPhone, isValidCCCDFormat } = require("vn-kit");

console.log(formatVND(1234567), slugifyVietnamese("Đặc sản Hà Nội"), normalizeVNPhone("0912345678"), isValidCCCDFormat("001234567890"));
```

```text
1.234.567 ₫ dac-san-ha-noi +84912345678 true
```

## API

### `formatVND(amount, options?)`

```ts
function formatVND(amount: number | bigint, options?: { symbol?: "₫" | "đ" | "VND" | "none" }): string;
```

Formats an amount as Vietnamese dong with `.` as the thousands separator. The default symbol is `₫`, placed after the number and a space. Fractions are rounded half away from zero and no decimals are printed. A negative sign is kept unless the rounded result is zero.

| Call | Result |
| --- | --- |
| `formatVND(1234567)` | `1.234.567 ₫` |
| `formatVND(1234567, { symbol: "VND" })` | `1.234.567 VND` |
| `formatVND(1234567, { symbol: "đ" })` | `1.234.567 đ` |
| `formatVND(1234567, { symbol: "none" })` | `1.234.567` |
| `formatVND(-50000)` | `-50.000 ₫` |
| `formatVND(0.5)`, `formatVND(1234.5)`, `formatVND(-0.4)` | `1 ₫`, `1.235 ₫`, `0 ₫` |
| `formatVND(12345678901234567890n)` | `12.345.678.901.234.567.890 ₫` |

Errors are thrown, not returned:

| Input | Error |
| --- | --- |
| `NaN` or `±Infinity` | `RangeError: formatVND: amount must be a finite number` |
| A number larger than `Number.MAX_SAFE_INTEGER` in absolute value | `RangeError: formatVND: amount exceeds Number.MAX_SAFE_INTEGER` |
| Anything that is not a number or bigint, such as `"1000"` | `TypeError: formatVND: amount must be a number or bigint` |
| An unknown `symbol`, such as `"USD"` | `TypeError: formatVND: unsupported symbol option` |

Use a `bigint` for amounts above `Number.MAX_SAFE_INTEGER`.

Options: leaving out `options`, or passing `symbol: undefined`, uses the default `₫`. `symbol: null` is not the same as leaving it out: it throws the `TypeError` for an unsupported symbol.

```js
formatVND(1000, { symbol: undefined }); // "1.000 ₫"
formatVND(1000, { symbol: null });      // TypeError: formatVND: unsupported symbol option
```

### `removeVietnameseDiacritics(input)`

```ts
function removeVietnameseDiacritics(input: string): string;
```

Removes diacritics and maps `đ` to `d` and `Đ` to `D`. Case, spaces, punctuation, digits and emoji are kept. Composed (NFC) and decomposed (NFD) input give the same result.

```js
removeVietnameseDiacritics("Đường Nguyễn Huệ, Thành phố Hồ Chí Minh");
removeVietnameseDiacritics("Tiếng Việt".normalize("NFD")) === "Tieng Viet";
removeVietnameseDiacritics("café ñ");
```

```text
Duong Nguyen Hue, Thanh pho Ho Chi Minh
true
cafe n
```

It removes every combining mark, not only Vietnamese ones, so `é` becomes `e` and `ñ` becomes `n`.

A non-string input throws `TypeError: removeVietnameseDiacritics: input must be a string`.

### `slugifyVietnamese(input, options?)`

```ts
function slugifyVietnamese(input: string, options?: { separator?: "-" | "_" }): string;
```

Builds a URL slug: diacritics removed (including `đ`/`Đ`), lower case, apostrophes (`'`, `’`, `ʼ`) dropped, every run of characters outside `a-z` and `0-9` replaced by one separator, and leading and trailing separators trimmed. The default separator is `-`.

| Call | Result |
| --- | --- |
| `slugifyVietnamese("  Đặc sản Hà Nội: Phở bò & bún chả!  ")` | `dac-san-ha-noi-pho-bo-bun-cha` |
| `slugifyVietnamese("Đặc sản Hà Nội", { separator: "_" })` | `dac_san_ha_noi` |
| `slugifyVietnamese("Bạn có khỏe không?")` | `ban-co-khoe-khong` |
| `slugifyVietnamese("O'Reilly’s Việt")` | `oreillys-viet` |
| `slugifyVietnamese("日本語 🎉")` | `""` (empty string) |

After diacritics are removed, every character outside `a-z` and `0-9` is dropped, not transliterated. That includes non-Latin scripts, emoji, and Latin letters that have no Vietnamese-style decomposition, such as `ß`, `Æ`, `Ø` and `Ł`. If nothing is left, the result is an empty string, so check for that before using the slug as a URL part.

| Call | Result |
| --- | --- |
| `slugifyVietnamese("Straße")` | `stra-e` (`ß` is dropped and splits the word) |
| `slugifyVietnamese("Æsop Øre Łódź")` | `sop-re-odz` |
| `slugifyVietnamese("Müller café")` | `muller-cafe` (accents that decompose are removed) |

Options: leaving out `options`, or passing `separator: undefined`, uses the default `-`. `separator: null` throws the `TypeError` below.

```js
slugifyVietnamese("Đặc sản", { separator: undefined }); // "dac-san"
slugifyVietnamese("x", { separator: null });            // TypeError: slugifyVietnamese: separator must be '-' or '_'
```

Errors:

| Input | Error |
| --- | --- |
| `separator` other than `"-"` or `"_"` | `TypeError: slugifyVietnamese: separator must be '-' or '_'` |
| A non-string `input` | `TypeError: slugifyVietnamese: input must be a string` |

### `normalizeVNPhone(input)`

```ts
function normalizeVNPhone(input: string): string | null;
```

Returns a Vietnamese mobile number in E.164 form (`+84` followed by 9 digits), or `null` if the input is not an accepted mobile number. It never throws, and a non-string input returns `null`.

| Input | Result |
| --- | --- |
| `"0912345678"` | `"+84912345678"` |
| `"84912345678"` | `"+84912345678"` |
| `"+84 912 345 678"` | `"+84912345678"` |
| `"091.234.5678"` | `"+84912345678"` |
| `"091-234-5678"` | `"+84912345678"` |
| `"0123456789"` (prefix `12` is not accepted) | `null` |
| `"0084912345678"` | `null` |
| `"(091) 2345678"` | `null` |
| `"02838251234"` (landline) | `null` |
| `"09123456"` (too short) | `null` |
| `null` | `null` |

See [Supported phone prefixes](#supported-phone-prefixes) for exactly what is accepted.

### `isValidVNPhone(input)`

```ts
function isValidVNPhone(input: string): boolean;
```

Returns `true` when `normalizeVNPhone(input)` is not `null`. It never throws. Format and prefix only; see [Format checks only](#format-checks-only).

```js
isValidVNPhone("0912345678"); // true
isValidVNPhone("0123456789"); // false
isValidVNPhone(null);         // false
```

### `isValidCCCDFormat(input)`

```ts
function isValidCCCDFormat(input: string): boolean;
```

Returns `true` only for a string of exactly 12 ASCII digits. Leading zeros are kept and nothing is trimmed. It never throws, and a non-string input returns `false`.

| Input | Result |
| --- | --- |
| `"001234567890"` | `true` |
| `"123456789012"` | `true` |
| `"12345678901"` (11 digits) | `false` |
| `"1234567890123"` (13 digits) | `false` |
| `" 001234567890"` (leading space) | `false` |
| `"００１２３４５６７８９０"` (full-width digits) | `false` |
| `"00123456789a"` | `false` |
| `123456789012` (a number, not a string) | `false` |

## Format checks only

`isValidVNPhone` and `isValidCCCDFormat` only check the format of a string. A `true` result means the string has an accepted shape. It does not mean anything about the real world.

- They do not verify that a phone number is assigned, active or reachable, or who owns it.
- They do not verify that a citizen identification number belongs to a real person.
- `isValidCCCDFormat` does not read or check the province code, the gender and century digit, the birth year or any other part of the number. Any 12 digits pass, including `000000000000`.
- Neither function contacts a network or a database.

To confirm that a phone number is reachable or that a person exists, you need a verification step outside this library, such as an SMS code or a lawful identity check.

## Supported phone prefixes

`normalizeVNPhone` and `isValidVNPhone` accept only 10-digit mobile numbers: a leading `0`, a two-digit network prefix and seven more digits.

Accepted prefixes, after the leading `0`:

| Pattern | Prefixes |
| --- | --- |
| `3[2-9]` | 32, 33, 34, 35, 36, 37, 38, 39 |
| `5[25689]` | 52, 55, 56, 58, 59 |
| `7[06-9]` | 70, 76, 77, 78, 79 |
| `8[1-9]` | 81, 82, 83, 84, 85, 86, 87, 88, 89 |
| `9[0-9]` | 90, 91, 92, 93, 94, 95, 96, 97, 98, 99 |

Accepted input forms: `0…`, `84…` and `+84…`, with spaces, tabs, non-breaking spaces, dots and hyphens in any position. The result is always `+84` followed by the nine digits.

Rejected input forms: `0084…`, brackets or parentheses, any other character, a number with the wrong length, landlines (for example `028…`), and prefixes not in the table.

**Prefix 75 is not in the list.** Numbers such as `0751234567` and `+84751234567` return `null` and `false`. The Cục Viễn thông (Authority of Telecommunications) announced an auction of mobile network code 75 on 07/10/2026, with the auction session on 15/10/2026. The result could not be verified, so `075x` numbers are treated as invalid until an official source confirms the allocation.

The list is a fixed snapshot. It can be missing prefixes that were allocated before the check date of 2026-12-10, as well as ones allocated after it. Those numbers are rejected until the list is updated.

### Verification status of the prefix list

Checked on 2026-12-10. The list is **only partly verified**.

**21 prefixes cross-checked: 32–39, 56, 58, 59, 70, 76–79, 81–85.** They match the 21 old-to-new code pairs in Decision 798/QĐ-BTTTT of 25/05/2018 of the Ministry of Information and Communications (the plan that converted 11-digit mobile numbers to 10 digits):

| Network at the time | Old code → new prefix |
| --- | --- |
| Viettel | 162–169 → 32–39 |
| MobiFone | 120, 121, 122, 126, 128 → 70, 79, 77, 76, 78 |
| VinaPhone | 123, 124, 125, 127, 129 → 83, 84, 85, 81, 82 |
| Vietnamobile | 186, 188 → 56, 58 |
| Gmobile | 199 → 59 |

The full table was read on a non-official mirror (luatvietnam.vn). The Ministry's own page was seen only as a search snippet that covered the VinaPhone and MobiFone rows. The decision lists conversion pairs from 2018. It does not prove that these prefixes are the allocation in force today.

**16 prefixes not verified: 52, 55, 86, 87, 88, 89 and 90–99.** They come from the project design notes, not from an official document. Decision 798 does not list them, because they already existed as 10-digit codes or were allocated later. The numbering plan currently in force was not read, because the official pages could not be reached when this was checked. Do not rely on these 16 prefixes until they are checked against an official source.

The same status is recorded in `src/phone-prefixes.ts`.

## TypeScript types

Type declarations ship with the package for both ESM and CommonJS, with no `@types` package needed. The package also exports the option types `FormatVNDOptions` and `SlugifyOptions`.

```ts
import { formatVND, normalizeVNPhone, type FormatVNDOptions, type SlugifyOptions } from "vn-kit";

const options: FormatVNDOptions = { symbol: "VND" };
const slugOptions: SlugifyOptions = { separator: "_" };
const phone: string | null = normalizeVNPhone("0912345678");
const price: string = formatVND(1n, options);
```

This compiles with `strict` under `moduleResolution: "node16"`. Wrong calls are rejected at compile time:

```text
error TS2345: Argument of type 'string' is not assignable to parameter of type 'number | bigint'.
error TS2322: Type '"USD"' is not assignable to type '"none" | "₫" | "đ" | "VND" | undefined'.
error TS2322: Type 'boolean' is not assignable to type 'string'.
```

## Roadmap

Planned, not implemented:

- **Provinces and cities.** There is no province or city list yet. It will be added only after the data is verified against an official source, with its effective date and a data version recorded in the package.

## Development

Use Node.js 22 to develop and run the tests. The package itself supports Node.js 18 and later.

```sh
npm ci
npm test
npm run typecheck
npm run build
npm run check:package
```

| Script | What it does |
| --- | --- |
| `npm test` | Runs the Vitest suite with coverage. |
| `npm run typecheck` | Runs `tsc --noEmit`. |
| `npm run build` | Builds ESM, CommonJS and type declarations into `dist/` with tsup. |
| `npm run check:package` | Runs `publint` and `attw` on the packed package. |

The tests run on Node.js 22. Node.js 18 and 20 were only used to import the packed tarball and run the examples above; the test suite was not run on them.

## License

MIT. See `LICENSE`.
