export function solve(text: string): number {
  let maxArea = 0;

  const redTiles = text
    .split("\n")
    .filter(Boolean)
    .map((v) => v.split(",").map(Number));

  for (let i = 0; i < redTiles.length; i++) {
    for (let j = i + 1; j < redTiles.length; j++) {
      const a = redTiles[i];
      const b = redTiles[j];

      const width = Math.abs(a[0] - b[0]) + 1;
      const height = Math.abs(a[1] - b[1]) + 1;
      const area = width * height;
      maxArea = Math.max(area, maxArea);
    }
  }
  return maxArea;
}

import { join } from "node:path";

if (import.meta.main) {
  const results = [];
  const files = [
    "input.test", //
    "input", //
  ];
  for (const file of files) {
    const path = join(import.meta.dir, file);
    const text = await Bun.file(path).text();
    results.push(solve(text));
  }
  console.log("Solving input.test: ", results[0]);
  console.log("Solving input     : ", results[1]);
}
