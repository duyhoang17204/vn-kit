import { describe, expect, it } from "vitest";
import { formatVND } from "../src/index";

describe("formatVND", () => {
  it.each([
    [0, "0 ₫"],
    [999, "999 ₫"],
    [1000, "1.000 ₫"],
    [1234567, "1.234.567 ₫"],
    [-1234567, "-1.234.567 ₫"],
    [1234.5, "1.235 ₫"],
    [-1234.5, "-1.235 ₫"],
    [2.5, "3 ₫"],
    [-2.5, "-3 ₫"],
    [0.4, "0 ₫"],
    [-0.4, "0 ₫"],
    [-0, "0 ₫"],
    [12345678901, "12.345.678.901 ₫"],
    [0.49999999999999994, "0 ₫"],
    [Number.MAX_SAFE_INTEGER, "9.007.199.254.740.991 ₫"],
    [-Number.MAX_SAFE_INTEGER, "-9.007.199.254.740.991 ₫"],
    [1000n, "1.000 ₫"],
    [-1000n, "-1.000 ₫"],
    [0n, "0 ₫"],
    [123456789012345678901234567890n, "123.456.789.012.345.678.901.234.567.890 ₫"],
  ])("formats %s as %s", (input, expected) => {
    expect(formatVND(input)).toBe(expected);
  });

  it("uses one regular space (U+0020) before the symbol", () => {
    expect(formatVND(1000)).toBe("1.000 ₫");
    expect(formatVND(1000).charCodeAt(5)).toBe(0x20);
  });

  it("supports the symbol option", () => {
    expect(formatVND(1000, { symbol: "đ" })).toBe("1.000 đ");
    expect(formatVND(1000, { symbol: "VND" })).toBe("1.000 VND");
    expect(formatVND(1000, { symbol: "none" })).toBe("1.000");
    expect(formatVND(-0.4, { symbol: "none" })).toBe("0");
    expect(formatVND(1000, {})).toBe("1.000 ₫");
    expect(formatVND(1000, { symbol: undefined })).toBe("1.000 ₫");
  });

  it("throws TypeError for a null symbol instead of using the default", () => {
    expect(() => formatVND(1000, { symbol: null as never })).toThrow(TypeError);
  });

  it("groups exactly like the original regex implementation", () => {
    const reference = (digits: string) => digits.replace(/\B(?=(?:[0-9]{3})+$)/g, ".");
    const samples: bigint[] = [];
    for (let length = 1; length <= 40; length++) {
      samples.push(BigInt("9".repeat(length)), BigInt("1" + "0".repeat(length - 1)));
      samples.push(BigInt(Array.from({ length }, (_, i) => String((i * 7 + 3) % 10)).join("")));
    }
    for (const value of samples) {
      for (const signed of [value, -value]) {
        const abs = signed < 0n ? -signed : signed;
        const expected = (signed < 0n ? "-" : "") + reference(abs.toString()) + " \u20ab";
        expect(formatVND(signed)).toBe(expected);
      }
    }
    // Random-looking numbers through the number path as well.
    let seed = 12345;
    for (let i = 0; i < 2000; i++) {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      const value = Math.floor((seed / 2147483648) * 10 ** (1 + (i % 15)));
      expect(formatVND(value)).toBe(reference(String(value)) + " \u20ab");
    }
  });

  it("formats very long bigints in linear time", () => {
    for (const digits of [100000, 200000]) {
      const value = BigInt("7" + "1234567890".repeat(digits / 10).slice(1));
      const started = Date.now();
      const out = formatVND(value);
      const elapsed = Date.now() - started;
      expect(out.endsWith(" \u20ab")).toBe(true);
      expect(out.replace(/[. \u20ab]/g, "")).toHaveLength(digits);
      expect(out.split(".").slice(1).every((part) => part.length === 3 || part.endsWith(" \u20ab"))).toBe(true);
      expect(elapsed, `${digits} digits took ${elapsed} ms`).toBeLessThan(2000);
    }
  });

  it("throws RangeError for numbers it cannot represent", () => {
    for (const bad of [NaN, Infinity, -Infinity, 2 ** 53, -(2 ** 53)]) {
      expect(() => formatVND(bad)).toThrow(RangeError);
    }
  });

  it("throws TypeError for wrong types and bad options", () => {
    for (const bad of ["1000", null, undefined, {}, true]) {
      expect(() => formatVND(bad as never)).toThrow(TypeError);
    }
    expect(() => formatVND(1000, { symbol: "USD" as never })).toThrow(TypeError);
    expect(() => formatVND(1000, { symbol: 5 as never })).toThrow(TypeError);
  });

  it("never puts the input value in an error message", () => {
    const inputs: unknown[] = [NaN, Infinity, 2 ** 53, "123456789", null, undefined];
    for (const bad of inputs) {
      try {
        formatVND(bad as never);
        expect.unreachable();
      } catch (error) {
        const message = (error as Error).message;
        expect(message).not.toContain("123456789");
        expect(message).not.toContain(String(2 ** 53));
        expect(message).not.toMatch(/NaN|Infinity|null|undefined/);
      }
    }
    try {
      formatVND(1000, { symbol: "USD-SECRET" as never });
      expect.unreachable();
    } catch (error) {
      expect((error as Error).message).not.toContain("USD-SECRET");
    }
  });
});
