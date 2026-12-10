import { describe, expect, it } from "vitest";
import { removeVietnameseDiacritics as strip } from "../src/index";

describe("removeVietnameseDiacritics", () => {
  it.each([
    ["", ""],
    ["Việt Nam", "Viet Nam"],
    ["đ", "d"],
    ["Đ", "D"],
    ["Đường Đồng Khởi", "Duong Dong Khoi"],
    ["ĐÀ NẴNG", "DA NANG"],
    ["Nguyễn Thị Minh Khai", "Nguyen Thi Minh Khai"],
    ["Tiếng Việt: ươ ơ ư", "Tieng Viet: uo o u"],
    ["ABC abc 123", "ABC abc 123"],
    ["Hà Nội, 2024!", "Ha Noi, 2024!"],
    ["😀 Hà", "😀 Ha"],
  ])("%j -> %j", (input, expected) => {
    expect(strip(input)).toBe(expected);
  });

  it("handles decomposed (NFD) input", () => {
    const nfd = "Việt".normalize("NFD");
    expect(nfd).not.toBe("Việt".normalize("NFC"));
    expect(strip(nfd)).toBe("Viet");
    expect(strip(nfd)).toBe(strip(nfd).normalize("NFC"));
  });

  it("gives the same result for NFC and NFD", () => {
    const text = "Hà Nội";
    expect(strip(text.normalize("NFC"))).toBe("Ha Noi");
    expect(strip(text.normalize("NFD"))).toBe("Ha Noi");
  });

  it("returns NFC output", () => {
    const result = strip("Đường Đồng Khởi Nguyễn".normalize("NFD"));
    expect(result).toBe(result.normalize("NFC"));
  });

  it("strips every combining mark, not only Vietnamese ones", () => {
    expect(strip("é ñ")).toBe("e n");
    expect(strip("́")).toBe("");
  });

  it("throws TypeError for non-strings", () => {
    for (const bad of [123, null, undefined, {}, ["a"]]) {
      expect(() => strip(bad as never)).toThrow(TypeError);
    }
  });
});
