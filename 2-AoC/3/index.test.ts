import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { solve } from "./index.ts";

describe("day 3", () => {
  it("solves the sample input", () => {
    const text = readFileSync(join(__dirname, "input.test"), "utf8");
    expect(solve(text)).toBe(98 + 89 + 78 + 92);
  });
});
