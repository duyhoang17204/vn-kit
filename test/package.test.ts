import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(__dirname, "..");
const names = [
  "formatVND",
  "removeVietnameseDiacritics",
  "slugifyVietnamese",
  "normalizeVNPhone",
  "isValidVNPhone",
  "isValidCCCDFormat",
];

// These tests use the built package, so they run after `npm run build`.
describe.skipIf(!existsSync(join(root, "dist", "index.cjs")))("built package", () => {
  it("exposes the six functions from ESM and CJS", () => {
    const dir = mkdtempSync(join(tmpdir(), "vn-kit-"));
    try {
      const cjs = join(dir, "check.cjs");
      writeFileSync(cjs, `const m = require(${JSON.stringify(join(root, "dist", "index.cjs"))});
console.log(JSON.stringify(Object.keys(m).sort().map((k) => [k, typeof m[k]])));`);
      const esm = join(dir, "check.mjs");
      writeFileSync(esm, `import * as m from ${JSON.stringify(join(root, "dist", "index.js"))};
console.log(JSON.stringify(Object.keys(m).sort().map((k) => [k, typeof m[k]])));`);
      const expected = JSON.stringify(names.slice().sort().map((k) => [k, "function"]));
      expect(execFileSync(process.execPath, [cjs], { encoding: "utf8" }).trim()).toBe(expected);
      expect(execFileSync(process.execPath, [esm], { encoding: "utf8" }).trim()).toBe(expected);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("ships all four output files", () => {
    for (const file of ["index.js", "index.cjs", "index.d.ts", "index.d.cts"]) {
      expect(existsSync(join(root, "dist", file)), file).toBe(true);
    }
  });
});
