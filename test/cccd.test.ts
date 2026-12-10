import { describe, expect, it } from "vitest";
import { isValidCCCDFormat } from "../src/index";

describe("isValidCCCDFormat", () => {
  it.each(["012345678901", "001234567890", "123456789012", "000000000000"])("%j is valid", (input) => {
    expect(isValidCCCDFormat(input)).toBe(true);
  });

  it.each([
    "",
    "01234567890",
    "0123456789012",
    "01234567890a",
    " 012345678901",
    "012345678901 ",
    "012345678901\n",
    "012 345 678 901",
    "012-345-678-901",
    "０１２３４５６７８９０１２",
    "123456789",
  ])("%j is invalid", (input) => {
    expect(isValidCCCDFormat(input)).toBe(false);
  });

  it("returns false without throwing for non-strings", () => {
    for (const bad of [12345678901, 123456789012, null, undefined, {}, []]) {
      expect(isValidCCCDFormat(bad as never)).toBe(false);
    }
  });
});
