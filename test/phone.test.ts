import { describe, expect, it } from "vitest";
import { isValidVNPhone, normalizeVNPhone } from "../src/index";
import { MOBILE_PREFIXES } from "../src/phone-prefixes";

describe("normalizeVNPhone / isValidVNPhone: valid", () => {
  it.each([
    ["0912345678", "+84912345678"],
    ["84912345678", "+84912345678"],
    ["+84912345678", "+84912345678"],
    ["0912 345 678", "+84912345678"],
    ["0912.345.678", "+84912345678"],
    ["0912-345-678", "+84912345678"],
    ["+84 912 345 678", "+84912345678"],
    [" 0912345678 ", "+84912345678"],
    // Spec case 9 used 0312345678, but 031 is not in the prefix table (case 18 rejects it).
    ["0321234567", "+84321234567"],
    ["0521234567", "+84521234567"],
    ["0701234567", "+84701234567"],
    ["0881234567", "+84881234567"],
    ["0991234567", "+84991234567"],
    ["+84-912-345-678", "+84912345678"],
    ["0912\t345 678", "+84912345678"],
  ])("%j -> %j", (input, expected) => {
    expect(normalizeVNPhone(input)).toBe(expected);
    expect(isValidVNPhone(input)).toBe(true);
  });
});

describe("normalizeVNPhone / isValidVNPhone: invalid", () => {
  it.each([
    "",
    "0123456789",
    "0412345678",
    "0612345678",
    "0212345678",
    "02412345678",
    "0511234567",
    "0541234567",
    "0721234567",
    "0801234567",
    "0301234567",
    "0311234567",
    "091234567",
    "09123456789",
    "+8491234567",
    "+840912345678",
    "0084912345678",
    "+85912345678",
    "09123abc78",
    "++84912345678",
    "84+912345678",
    "(0912) 345 678",
    "0912 345 678 9",
    "０９１２３４５６７８",
    "0912345678\n",
    "+84 (0)912345678",
    "0162345678",
    "01621234567",
  ])("%j is rejected", (input) => {
    expect(normalizeVNPhone(input)).toBeNull();
    expect(isValidVNPhone(input)).toBe(false);
  });

  it("does not throw for non-strings", () => {
    for (const bad of [912345678, null, undefined, {}, [], true, Symbol("x")]) {
      expect(normalizeVNPhone(bad as never)).toBeNull();
      expect(isValidVNPhone(bad as never)).toBe(false);
    }
  });

  it("handles a very long input quickly", () => {
    const long = "0912" + " ".repeat(200000) + "345678" + "9".repeat(100000);
    const started = Date.now();
    expect(normalizeVNPhone(long)).toBeNull();
    expect(Date.now() - started).toBeLessThan(1000);
  });
});

describe("phone prefix list", () => {
  it("has 37 unique two-digit prefixes", () => {
    expect(new Set(MOBILE_PREFIXES).size).toBe(MOBILE_PREFIXES.length);
    expect(MOBILE_PREFIXES).toHaveLength(37);
    for (const prefix of MOBILE_PREFIXES) expect(prefix).toMatch(/^[0-9]{2}$/);
  });

  it("matches the ranges of the design spec", () => {
    const pattern = /^(3[2-9]|5[25689]|7[06-9]|8[1-9]|9[0-9])$/;
    for (let n = 0; n < 100; n++) {
      const prefix = String(n).padStart(2, "0");
      expect(MOBILE_PREFIXES.includes(prefix), prefix).toBe(pattern.test(prefix));
    }
  });
});
