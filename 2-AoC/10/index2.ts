export function solve(text: string): number {}

import { join } from "node:path";

if (import.meta.main) {
  const results = [];
  const files = [
    "input.test", //
    // "input", //
  ];
  for (const file of files) {
    const path = join(import.meta.dir, file);
    const text = await Bun.file(path).text();
    results.push(solve(text));
  }
  console.log("Solving input.test: ", results[0]);
  console.log("Solving input     : ", results[1]);
}
