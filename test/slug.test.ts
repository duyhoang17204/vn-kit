import { describe, expect, it } from "vitest";
import { slugifyVietnamese as slug } from "../src/index";

describe("slugifyVietnamese", () => {
  it.each([
    ["", ""],
    ["   ", ""],
    ["Xin chào Việt Nam", "xin-chao-viet-nam"],
    ["Đại học Bách Khoa Hà Nội", "dai-hoc-bach-khoa-ha-noi"],
    ["Đ", "d"],
    ["  Hà   Nội  ", "ha-noi"],
    ["Hà Nội — Thủ đô!", "ha-noi-thu-do"],
    ["Cà phê/Trà sữa (2024)", "ca-phe-tra-sua-2024"],
    ["---abc---", "abc"],
    ["a__b", "a-b"],
    ["it's", "its"],
    ["it’s", "its"],
    ["itʼs", "its"],
    ["C++ & C#", "c-c"],
    ["!!!", ""],
    ["你好", ""],
    ["😀", ""],
    ["Phở 24h", "pho-24h"],
    ["Việt Nam".normalize("NFD"), "viet-nam"],
    ["İstanbul", "istanbul"],
  ])("%j -> %j", (input, expected) => {
    expect(slug(input)).toBe(expected);
  });

  it("supports the underscore separator", () => {
    expect(slug("Hà Nội", { separator: "_" })).toBe("ha_noi");
    expect(slug("--a b--", { separator: "_" })).toBe("a_b");
    expect(slug("Hà Nội", { separator: "-" })).toBe("ha-noi");
    expect(slug("", { separator: "_" })).toBe("");
  });

  it("is idempotent", () => {
    for (const input of [
      "Xin chào Việt Nam",
      "Đại học Bách Khoa Hà Nội",
      "Hà Nội — Thủ đô!",
      "Cà phê/Trà sữa (2024)",
      "it's",
    ]) {
      const once = slug(input);
      expect(slug(once)).toBe(once);
    }
  });

  it("throws TypeError for a null separator instead of using the default", () => {
    expect(() => slug("a b", { separator: null as never })).toThrow(TypeError);
  });

  it("throws TypeError for a bad separator or a non-string input", () => {
    expect(() => slug("a b", { separator: "." as never })).toThrow(TypeError);
    for (const bad of [123, null, undefined, {}]) {
      expect(() => slug(bad as never)).toThrow(TypeError);
    }
  });
});
